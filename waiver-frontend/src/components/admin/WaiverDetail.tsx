import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { fetchAdminWaiver } from "../../api/waiverApi";
import type { WaiverRecord } from "../../types/waiver";
import { formatDate, calculateAge } from "../../utils/dateHelpers";

type FullWaiver = WaiverRecord & { status: string; signee_email: string | null; guardian_email: string | null };

function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === "") return null;
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

export default function WaiverDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const credentials = sessionStorage.getItem("admin_credentials") ?? "";

  const [waiver, setWaiver] = useState<FullWaiver | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!credentials) { navigate("/admin"); return; }

    fetchAdminWaiver(Number(id), credentials)
      .then((w) => setWaiver(w as FullWaiver))
      .catch((err: Error & { status?: number }) => {
        if (err.status === 401) { sessionStorage.removeItem("admin_credentials"); navigate("/admin"); }
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [id, credentials, navigate]);

  if (loading) return <div className="page"><div className="card">Loading…</div></div>;
  if (error || !waiver) return <div className="page"><div className="card error-banner">{error ?? "Not found"}</div></div>;

  return (
    <div className="page">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <Link to="/admin/waivers" style={{ fontSize: 13, color: "var(--color-muted)" }}>← Back to list</Link>
          <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600, background: waiver.status === "emailed" ? "#dcfce7" : "#fee2e2", color: waiver.status === "emailed" ? "#14532d" : "#991b1b" }}>
            {waiver.status}
          </span>
        </div>

        <div className="card-header">
          <h1>Waiver #{waiver.id}</h1>
          <p>Submitted {formatDate(waiver.created_at)}</p>
        </div>

        <p className="section-title">Signee</p>
        <Row label="Name" value={`${waiver.first_name} ${waiver.last_name}`} />
        <Row label="Date of birth" value={`${formatDate(waiver.date_of_birth)} (age ${calculateAge(waiver.date_of_birth)})`} />
        <Row label="Date signed" value={formatDate(waiver.signed_date)} />
        <Row label="Email" value={waiver.signee_email} />

        {waiver.signature_data && (
          <div style={{ marginTop: 12, marginBottom: 20 }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Signature</p>
            <img src={waiver.signature_data} alt="Signee signature" className="signature-img" />
          </div>
        )}

        {waiver.is_minor && (
          <>
            <hr className="section-divider" />
            <p className="section-title">Parent / Guardian</p>
            <Row label="Name" value={`${waiver.guardian_first_name ?? ""} ${waiver.guardian_last_name ?? ""}`.trim()} />
            <Row label="Date of birth" value={waiver.guardian_date_of_birth ? `${formatDate(waiver.guardian_date_of_birth)} (age ${calculateAge(waiver.guardian_date_of_birth)})` : null} />
            <Row label="Date signed" value={waiver.guardian_signed_date ? formatDate(waiver.guardian_signed_date) : null} />
            <Row label="Email" value={waiver.guardian_email} />
            {waiver.guardian_signature_data && (
              <div style={{ marginTop: 12 }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Guardian Signature</p>
                <img src={waiver.guardian_signature_data} alt="Guardian signature" className="signature-img" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
