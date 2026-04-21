import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { resendWaiver } from "../api/waiverApi";

export default function ResendForm() {
  const { token } = useParams<{ token: string }>();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await resendWaiver(token!, email.trim());
      setSent(true);
    } catch (err) {
      setError((err as Error).message ?? "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="page">
        <div className="card" style={{ textAlign: "center" }}>
          <div className="success-icon">✉</div>
          <h2 style={{ color: "var(--color-primary)" }}>Check Your Inbox</h2>
          <p style={{ color: "var(--color-muted)" }}>
            A new copy of your signed waiver with a fresh 7-day view link has been sent to <strong>{email}</strong>.
          </p>
          <Link to="/" className="btn btn-secondary" style={{ display: "inline-block", width: "auto", padding: "10px 24px", marginTop: 8 }}>
            Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <h1>View Link Expired</h1>
          <p>Your 7-day view link has expired. Enter your email to receive a fresh copy.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="error-banner">{error}</div>}

          <div className="field">
            <label>Email address</label>
            <input
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(null); }}
              placeholder="The email used when signing"
              autoComplete="email"
              className={error ? "error" : ""}
            />
          </div>

          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? "Sending…" : "Resend My Waiver"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center" }}>
          <Link to="/" style={{ fontSize: 13, color: "var(--color-muted)" }}>
            Sign a new waiver instead
          </Link>
        </div>
      </div>
    </div>
  );
}
