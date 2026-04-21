import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWaiverForm } from "../../hooks/useWaiverForm";
import SignerFields from "./SignerFields";
import GuardianFields from "./GuardianFields";
import SignatureCanvas from "./SignatureCanvas";
import { submitWaiver } from "../../api/waiverApi";

export default function WaiverForm() {
  const navigate = useNavigate();
  const { data, update, errors, isMinor, validate } = useWaiverForm();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function handleSigneeSign(dataUrl: string) {
    update("signature_data", dataUrl);
  }

  function handleGuardianSign(dataUrl: string) {
    update("guardian_signature_data", dataUrl);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const signeeEmpty   = !data.signature_data;
    const guardianEmpty = isMinor && !data.guardian_signature_data;

    if (!validate(signeeEmpty, guardianEmpty)) return;

    setSubmitting(true);
    try {
      const result = await submitWaiver(data);
      navigate("/success", { state: { view_url: result.view_url } });
    } catch (err) {
      setServerError((err as Error).message ?? "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="card-header">
          <h1>Simply Waiver</h1>
          <p>Please complete all required fields and sign below.</p>
        </div>

        {serverError && <div className="error-banner">{serverError}</div>}

        <SignerFields
          data={data}
          errors={errors}
          onChange={update}
        />

        <SignatureCanvas
          label="Your signature"
          error={errors.signature_data}
          onSign={handleSigneeSign}
        />

        {isMinor && (
          <>
            <hr className="section-divider" />
            <GuardianFields
              data={data}
              errors={errors}
              onChange={update}
              onGuardianSign={handleGuardianSign}
            />
          </>
        )}

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit Waiver"}
        </button>
      </form>
    </div>
  );
}
