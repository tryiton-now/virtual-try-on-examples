import type { LiveStartResponse } from "tryiton-live";

/** Only set this to test against another TryItOn environment. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_TRYITON_API_BASE;

export interface StylistReply {
  action: "wear" | "undo" | "save" | "none";
  reply: string;
  look?: string[];
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Something went wrong.");

  return result;
}

const looks = new Map<string, Promise<string>>();

/** The garment id of a look. Asked for once per look, so going back to one is instant. */
export function loadLook(look: string[]) {
  const key = look.join();
  const known = looks.get(key);
  if (known) return known;

  const next = post<{ garmentId: string }>("/api/look", { look }).then(({ garmentId }) => garmentId);
  looks.set(key, next);
  next.catch(() => looks.delete(key));

  return next;
}

export const startSession = (look: string[]) => post<LiveStartResponse>("/api/live-session", { look });

export const askStylist = (request: { said: string; wearing: string[]; before: string[] }) => post<StylistReply>("/api/stylist", request);
