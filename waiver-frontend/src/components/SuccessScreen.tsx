import { useLocation, Link } from "react-router-dom";

export default function SuccessScreen() {
  const { state } = useLocation() as { state: { view_url?: string } | null };
  const viewUrl = state?.view_url;

  return (
    <div className="page">
      <div className="card" style={{ textAlign: "center" }}>
        <div className="success-icon">✓</div>
        <h1 style={{ fontSize: 22, color: "var(--color-primary)", marginBottom: 8 }}>
          Waiver Submitted
        </h1>
        <p style={{ color: "var(--color-muted)", fontSize: 15, marginBottom: 24 }}>
          Your signed waiver has been received. A copy has been sent to your email address.
        </p>

        {viewUrl && (
          <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 14, marginBottom: 12 }}>
              You can also view your waiver online for the next 7 days:
            </p>
            <a
              href={viewUrl}
              className="btn"
              style={{ display: "inline-block", width: "auto", padding: "12px 28px" }}
            >
              View Your Waiver
            </a>
          </div>
        )}

        <Link
          to="/"
          className="btn btn-secondary"
          style={{ display: "inline-block", width: "auto", padding: "10px 24px", marginTop: 8 }}
        >
          Sign Another Waiver
        </Link>
      </div>
    </div>
  );
}
