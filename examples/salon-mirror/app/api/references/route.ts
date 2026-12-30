import { connection } from "next/server";

import { errorResponse, uploadReferences } from "@/lib/tryiton";

/** Reference ids by look id. The mirror needs them to change the look on a running stream. */
export async function GET() {
  await connection(); // Run per request, not at build time.

  try {
    return Response.json(await uploadReferences());
  } catch (error) {
    return errorResponse(error);
  }
}
