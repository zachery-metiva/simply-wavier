import type { WaiverFormData } from "../../types/waiver";
import type { FieldErrors } from "../../hooks/useWaiverForm";
import { calculateAge, maxDobDate } from "../../utils/dateHelpers";
import SignatureCanvas from "./SignatureCanvas";

interface Props {
  data: WaiverFormData;
  errors: FieldErrors;
  onChange: (field: keyof WaiverFormData, value: string) => void;
  onGuardianSign: (dataUrl: string) => void;
}

export default function GuardianFields({ data, errors, onChange, onGuardianSign }: Props) {
  const guardianAge = data.guardian_date_of_birth
    ? calculateAge(data.guardian_date_of_birth)
    : null;

  return (
    <div className="guardian-section">
      <p className="section-title">Parent / Guardian Information</p>
      <p style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 0, marginBottom: 16 }}>
        Because the signee is under 18, a parent or guardian must also sign.
      </p>

      <div className="field-row">
        <div className="field">
          <label>Guardian first name</label>
          <input
            type="text"
            value={data.guardian_first_name}
            onChange={(e) => onChange("guardian_first_name", e.target.value)}
            className={errors.guardian_first_name ? "error" : ""}
          />
          {errors.guardian_first_name && <div className="field-error">{errors.guardian_first_name}</div>}
        </div>
        <div className="field">
          <label>Guardian last name</label>
          <input
            type="text"
            value={data.guardian_last_name}
            onChange={(e) => onChange("guardian_last_name", e.target.value)}
            className={errors.guardian_last_name ? "error" : ""}
          />
          {errors.guardian_last_name && <div className="field-error">{errors.guardian_last_name}</div>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Guardian date of birth</label>
          <input
            type="date"
            value={data.guardian_date_of_birth}
            max={maxDobDate()}
            onChange={(e) => onChange("guardian_date_of_birth", e.target.value)}
            className={errors.guardian_date_of_birth ? "error" : ""}
          />
          {errors.guardian_date_of_birth && <div className="field-error">{errors.guardian_date_of_birth}</div>}
          {guardianAge !== null && !errors.guardian_date_of_birth && (
            <div className="field-hint">Age: {guardianAge}</div>
          )}
        </div>
        <div className="field">
          <label>Date signed</label>
          <input
            type="date"
            value={data.guardian_signed_date}
            onChange={(e) => onChange("guardian_signed_date", e.target.value)}
            className={errors.guardian_signed_date ? "error" : ""}
          />
          {errors.guardian_signed_date && <div className="field-error">{errors.guardian_signed_date}</div>}
        </div>
      </div>

      <div className="field">
        <label>
          Guardian email <span style={{ color: "var(--color-error)" }}>*</span>
        </label>
        <input
          type="email"
          inputMode="email"
          value={data.guardian_email}
          onChange={(e) => onChange("guardian_email", e.target.value)}
          className={errors.guardian_email ? "error" : ""}
          placeholder="The signed waiver will be sent here"
          autoComplete="email"
        />
        {errors.guardian_email && <div className="field-error">{errors.guardian_email}</div>}
      </div>

      <SignatureCanvas
        label="Guardian signature"
        error={errors.guardian_signature_data}
        onSign={onGuardianSign}
      />
    </div>
  );
}
