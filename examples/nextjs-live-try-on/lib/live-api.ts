import type { LiveStartResponse } from "tryiton-live";

/** Only set this to test against another TryItOn environment. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_TRYITON_API_BASE;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Something went wrong.");

  return body;
}

let garments: Promise<Record<string, string>> | undefined;

/** Garment ids by product id. Loaded once per page. */
export function loadGarments() {
  garments ??= request<Record<string, string>>("/api/garments").catch((error) => {
    garments = undefined;
    throw error;
  });

  return garments;
}

export async function startSession(productId: string) {
  const garmentId = (await loadGarments())[productId];

  return request<LiveStartResponse>("/api/live-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ garmentId }),
  });
}
