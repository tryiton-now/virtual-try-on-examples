import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { TryItOn, TryItOnError } from "tryiton";

import { lookId, lookImage, LOOKS, type Look } from "@/lib/looks";

/** The API key stays on the server. Never import this file from a client component. */
export function getClient() {
  const apiKey = process.env.TRYITON_API_KEY;
  if (!apiKey) throw new TryItOnError("Add TRYITON_API_KEY to .env.local.", { status: 500, errorName: "MissingApiKey" });

  return new TryItOn({ apiKey, baseUrl: process.env.NEXT_PUBLIC_TRYITON_API_BASE });
}

/** The photo as a data URL, so the demo works on localhost. With public photos, pass their URL instead. */
async function lookPhoto(look: Look) {
  const file = await readFile(join(process.cwd(), "public", lookImage(look)));

  return `data:image/jpeg;base64,${file.toString("base64")}`;
}

/** References that nobody uses for 30 days are deleted. Uploading a photo again is free and returns the same id. */
const REFRESH_MS = 24 * 60 * 60 * 1000;

let uploaded: { at: number; references: Promise<Record<string, string>> } | undefined;

/** Upload the photo of every look, once a day, and return the reference ids by look id. */
export function uploadReferences() {
  if (uploaded && Date.now() - uploaded.at < REFRESH_MS) return uploaded.references;

  const references = Promise.all(
    LOOKS.map(async (look) => {
      const reference = await getClient().uploadLiveReference({ image: await lookPhoto(look) });

      return [lookId(look), reference.id] as const;
    }),
  )
    .then((entries): Record<string, string> => Object.fromEntries(entries))
    .catch((error) => {
      uploaded = undefined;
      throw error;
    });
  uploaded = { at: Date.now(), references };

  return references;
}

export function errorResponse(error: unknown) {
  if (error instanceof TryItOnError) return Response.json({ error: error.message }, { status: error.status || 502 });

  console.error(error);
  return Response.json({ error: "Something went wrong." }, { status: 500 });
}
