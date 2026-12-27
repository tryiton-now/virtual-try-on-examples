import { fitLook } from "@/lib/look";
import { errorResponse, prepareLook } from "@/lib/tryiton";

/** The garment id of a look, to switch the running stream to. */
export async function POST(request: Request) {
  try {
    const look = fitLook((await request.json()).look);
    if (!look.length) return Response.json({ error: "Unknown look." }, { status: 404 });

    return Response.json({ garmentId: await prepareLook(look) });
  } catch (error) {
    return errorResponse(error);
  }
}
