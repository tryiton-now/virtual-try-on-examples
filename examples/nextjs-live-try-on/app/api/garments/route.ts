import { connection } from "next/server";

import { errorResponse, prepareGarments } from "@/lib/tryiton";

/** Garment ids by product id. */
export async function GET() {
  await connection(); // Run per request, not at build time.

  try {
    return Response.json(await prepareGarments());
  } catch (error) {
    return errorResponse(error);
  }
}
