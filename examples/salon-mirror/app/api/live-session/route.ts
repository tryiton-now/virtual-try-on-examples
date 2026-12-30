import { findColor, findCut, lookId, lookPrompt } from "@/lib/looks";
import { errorResponse, getClient, uploadReferences } from "@/lib/tryiton";

/** One client's turn. It also caps the cost when someone walks away. */
const MAX_SECONDS = 90;

/** Start a live session. It costs credits while it runs, so only let your mirrors reach this app. */
export async function POST(request: Request) {
  try {
    const { cutId, colorId } = await request.json();
    const look = { cutId, colorId };
    if (!findCut(cutId) || !findColor(colorId)) return Response.json({ error: "Unknown look." }, { status: 404 });

    const references = await uploadReferences();
    const session = await getClient().startLiveSession({
      prompt: lookPrompt(look),
      images: [references[lookId(look)]],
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
