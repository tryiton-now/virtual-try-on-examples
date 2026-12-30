import type { LiveStartResponse } from "tryiton-live";

import type { Look } from "@/lib/looks";

/** Only set this to test against another TryItOn environment. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_TRYITON_API_BASE;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Something went wrong.");

  return body;
}

/** Reference ids by look id. */
export const loadReferences = () => request<Record<string, string>>("/api/references");

export const startSession = (look: Look) =>
  request<LiveStartResponse>("/api/live-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(look),
  });
