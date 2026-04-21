import type { WaiverFormData, WaiverRecord, AdminWaiverSummary } from "../types/waiver";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    const err = new Error(
      (json as { errors?: string[]; error?: string }).errors?.join(", ") ??
        (json as { error?: string }).error ??
        `HTTP ${res.status}`
    ) as Error & { status: number; expired?: boolean };
    err.status = res.status;
    if (res.status === 410) err.expired = true;
    throw err;
  }

  return res.json() as Promise<T>;
}

export function submitWaiver(data: WaiverFormData) {
  return request<{ id: number; status: string; view_url: string }>("/api/v1/waivers", {
    method: "POST",
    body: JSON.stringify({ waiver: data }),
  });
}

export function fetchWaiverByToken(token: string) {
  return request<WaiverRecord>(`/api/v1/waivers/${token}/view`);
}

export function resendWaiver(token: string, email: string) {
  return request<{ message: string }>(`/api/v1/waivers/${token}/resend`, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function fetchAdminWaivers(
  page: number,
  credentials: string,
  params?: { from?: string; to?: string }
) {
  const qs = new URLSearchParams({ page: String(page) });
  if (params?.from) qs.set("from", params.from);
  if (params?.to) qs.set("to", params.to);

  return request<{
    waivers: AdminWaiverSummary[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
  }>(`/api/v1/admin/waivers?${qs}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${credentials}`,
    },
  });
}

export function fetchAdminWaiver(id: number, credentials: string) {
  return request<WaiverRecord & { status: string; signee_email: string | null; guardian_email: string | null }>(
    `/api/v1/admin/waivers/${id}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${credentials}`,
      },
    }
  );
}
