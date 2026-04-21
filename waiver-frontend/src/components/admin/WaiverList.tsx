import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminWaivers } from "../../api/waiverApi";
import type { AdminWaiverSummary } from "../../types/waiver";

function formatDate(s: string) {
  return new Date(s).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default function WaiverList() {
  const navigate = useNavigate();
  const credentials = sessionStorage.getItem("admin_credentials") ?? "";

  const [waivers, setWaivers] = useState<AdminWaiverSummary[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!credentials) { navigate("/admin"); return; }

    setLoading(true);
    fetchAdminWaivers(page, credentials)
      .then((res) => {
        setWaivers(res.waivers);
        setPages(res.pages);
        setTotal(res.total);
      })
      .catch((err: Error & { status?: number }) => {
        if (err.status === 401) { sessionStorage.removeItem("admin_credentials"); navigate("/admin"); }
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [page, credentials, navigate]);

  if (loading) return <div className="page"><div className="card">Loading…</div></div>;
  if (error)   return <div className="page"><div className="card error-banner">{error}</div></div>;

  return (
    <div className="page" style={{ alignItems: "stretch", maxWidth: 900, margin: "0 auto", width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0 12px", width: "100%" }}>
        <h2 style={{ margin: 0, color: "var(--color-primary)", fontSize: 20 }}>
          Signed Waivers <span style={{ fontWeight: 400, color: "var(--color-muted)", fontSize: 14 }}>({total} total)</span>
        </h2>
        <button
          className="btn btn-secondary"
          style={{ width: "auto", padding: "8px 16px", fontSize: 13 }}
          onClick={() => { sessionStorage.removeItem("admin_credentials"); navigate("/admin"); }}
        >
          Sign Out
        </button>
      </div>

      <div className="card" style={{ maxWidth: "none", padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "var(--color-bg)" }}>
              {["Name", "Age", "Type", "Signed", "Status", ""].map((h) => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, borderBottom: "1.5px solid var(--color-border)", color: "var(--color-muted)", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {waivers.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: "32px 16px", textAlign: "center", color: "var(--color-muted)" }}>No waivers yet.</td>
              </tr>
            )}
            {waivers.map((w) => (
              <tr key={w.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                <td style={{ padding: "12px 16px" }}>{w.first_name} {w.last_name}</td>
                <td style={{ padding: "12px 16px" }}>{w.age}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: w.is_minor ? "#fef9c3" : "#dcfce7", color: w.is_minor ? "#713f12" : "#14532d" }}>
                    {w.is_minor ? "Minor" : "Adult"}
                  </span>
                </td>
                <td style={{ padding: "12px 16px", color: "var(--color-muted)" }}>{formatDate(w.signed_date)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: w.status === "emailed" ? "#dcfce7" : w.status === "failed" ? "#fee2e2" : "#f3f4f6", color: w.status === "emailed" ? "#14532d" : w.status === "failed" ? "#991b1b" : "#374151" }}>
                    {w.status}
                  </span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <Link to={`/admin/waivers/${w.id}`} style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: 13 }}>View →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
          <button className="btn btn-secondary" style={{ width: "auto", padding: "8px 16px" }} disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ alignSelf: "center", fontSize: 13, color: "var(--color-muted)" }}>Page {page} of {pages}</span>
          <button className="btn btn-secondary" style={{ width: "auto", padding: "8px 16px" }} disabled={page >= pages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
