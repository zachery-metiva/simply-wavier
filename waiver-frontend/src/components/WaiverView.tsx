import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { fetchWaiverByToken } from "../api/waiverApi";
import type { WaiverRecord } from "../types/waiver";
import { formatDate, calculateAge } from "../utils/dateHelpers";

export default function WaiverView() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [waiver, setWaiver] = useState<WaiverRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!token) return;

    fetchWaiverByToken(token)
      .then(setWaiver)
      .catch((err: Error & { status?: number; expired?: boolean }) => {
        if (err.expired) {
          navigate(`/waiver/${token}/expired`, { replace: true });
        } else {
          setNotFound(true);
        }
      })
      .finally(() => setLoading(false));
  }, [token, navigate]);

  if (loading) {
    return (
      <div className="page">
        <div className="card" style={{ textAlign: "center", color: "var(--color-muted)" }}>
          Loading waiver…
        </div>
      </div>
    );
  }

  if (notFound || !waiver) {
    return (
      <div className="page">
        <div className="card" style={{ textAlign: "center" }}>
          <h2 style={{ color: "var(--color-primary)" }}>Waiver Not Found</h2>
          <p style={{ color: "var(--color-muted)" }}>
            This waiver link is invalid or has been removed.
          </p>
          <Link to="/" className="btn" style={{ display: "inline-block", width: "auto", padding: "10px 24px" }}>
            Sign a New Waiver
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <h1>Simply Waiver</h1>
          <p>Signed on {formatDate(waiver.signed_date)}</p>
        </div>

        <p className="section-title">Signee</p>
        <div className="info-row"><span className="info-label">Name</span><span className="info-value">{waiver.first_name} {waiver.last_name}</span></div>
        <div className="info-row"><span className="info-label">Date of birth</span><span className="info-value">{formatDate(waiver.date_of_birth)} (age {calculateAge(waiver.date_of_birth)})</span></div>
        <div className="info-row"><span className="info-label">Date signed</span><span className="info-value">{formatDate(waiver.signed_date)}</span></div>

        <div style={{ marginTop: 16, marginBottom: 24 }}>
          <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Signature</p>
          {waiver.signature_data
            ? <img src={waiver.signature_data} alt="Signee signature" className="signature-img" />
            : <span style={{ color: "var(--color-muted)", fontSize: 13 }}>Not available</span>
          }
        </div>

        {waiver.is_minor && (
          <>
            <hr className="section-divider" />
            <p className="section-title">Parent / Guardian</p>
            <div className="info-row"><span className="info-label">Name</span><span className="info-value">{waiver.guardian_first_name} {waiver.guardian_last_name}</span></div>
            <div className="info-row"><span className="info-label">Date of birth</span><span className="info-value">{waiver.guardian_date_of_birth ? `${formatDate(waiver.guardian_date_of_birth)} (age ${calculateAge(waiver.guardian_date_of_birth)})` : "—"}</span></div>
            <div className="info-row"><span className="info-label">Date signed</span><span className="info-value">{waiver.guardian_signed_date ? formatDate(waiver.guardian_signed_date) : "—"}</span></div>

            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Guardian Signature</p>
              {waiver.guardian_signature_data
                ? <img src={waiver.guardian_signature_data} alt="Guardian signature" className="signature-img" />
                : <span style={{ color: "var(--color-muted)", fontSize: 13 }}>Not available</span>
              }
            </div>
          </>
        )}

        <div style={{ marginTop: 32, textAlign: "center" }}>
          <Link to="/" className="btn btn-secondary" style={{ display: "inline-block", width: "auto", padding: "10px 24px" }}>
            Sign Another Waiver
          </Link>
        </div>
      </div>
    </div>
  );
}
