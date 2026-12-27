import { cookies } from "next/headers";

import { fitLook } from "@/lib/look";
import { errorResponse, getClient, prepareLook } from "@/lib/tryiton";

const MAX_SECONDS = 120;

/** Start a live session. It costs credits while it runs, so require a login or a rate limit here before you go live. */
export async function POST(request: Request) {
  try {
    const look = fitLook((await request.json()).look);
    if (!look.length) return Response.json({ error: "Unknown look." }, { status: 404 });

    const session = await getClient().startLiveSession({
      garmentId: await prepareLook(look),
      endUserId: await shopperId(),
      providers: ["primary", "backup"],
      maxSeconds: MAX_SECONDS,
    });

    // Holds no API key: only the credentials of this one session.
    return Response.json(session);
  } catch (error) {
    return errorResponse(error);
  }
}

/** One stream per shopper: a new one ends the old one. Use your own user id if shoppers sign in. */
async function shopperId() {
  const store = await cookies();
  const id = store.get("shopper")?.value ?? crypto.randomUUID();
  store.set("shopper", id, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });

  return id;
}
