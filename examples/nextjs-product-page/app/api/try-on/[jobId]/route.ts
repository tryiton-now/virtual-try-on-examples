import { errorResponse, getClient } from "@/lib/tryiton";

/** The browser polls this until the job is done. */
export async function GET(_request: Request, { params }: RouteContext<"/api/try-on/[jobId]">) {
  try {
    const { jobId } = await params;
    const { status, output } = await getClient().getStatus(jobId);

    return Response.json({ status, image: output?.[0] ?? null });
  } catch (error) {
    return errorResponse(error);
  }
}
