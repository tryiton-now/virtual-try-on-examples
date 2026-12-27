import { errorResponse, getClient, prepareGarments } from "@/lib/tryiton";

/** One shopper's turn. It also caps the cost when someone walks away. */
const MAX_SECONDS = 60;

/** Start a live session. It costs credits while it runs, so only let your mirrors reach this app. */
export async function POST(request: Request) {
  try {
    const { garmentId } = await request.json();
    if (!Object.values(await prepareGarments()).includes(garmentId))
      return Response.json({ error: "Unknown garment." }, { status: 404 });

    const session = await getClient().startLiveSession({
      garmentId,
      endUserId: process.env.MIRROR_ID || "mirror-1", // A fixed id: each mirror has one stream at a time.
      providers: ["primary", "backup"],
      maxSeconds: MAX_SECONDS,
    });

    // Holds no API key: only the credentials of this one session.
    return Response.json(session);
  } catch (error) {
    return errorResponse(error);
  }
}
