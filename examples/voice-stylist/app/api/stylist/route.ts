import Anthropic from "@anthropic-ai/sdk";

import { fitLook } from "@/lib/look";
import { askStylist } from "@/lib/stylist";

const MAX_WORDS_LENGTH = 300;
const MAX_BEFORE = 6;

const isWords = (value: unknown): value is string => typeof value === "string" && value.trim() !== "" && value.length <= MAX_WORDS_LENGTH;

/** Words in, a look out. It calls a paid AI model, so require a login or a rate limit here before you go live. */
export async function POST(request: Request) {
  const { said, wearing, before } = await request.json().catch(() => ({}));
  if (!isWords(said)) return Response.json({ error: "Try a shorter sentence." }, { status: 400 });

  try {
    const { action, pieces, reply } = await askStylist({
      said,
      wearing: fitLook(wearing),
      before: Array.isArray(before) ? before.filter(isWords).slice(-MAX_BEFORE) : [],
    });
    // The model's answer is checked like any other input: only a look that can be worn leaves this route.
    const look = fitLook(pieces);

    return Response.json(action === "wear" && !look.length ? { action: "none", reply } : { action, reply, look });
  } catch (error) {
    console.error(error);
    const message = error instanceof Anthropic.AuthenticationError ? "Check ANTHROPIC_API_KEY in .env.local." : "The stylist isn't available right now.";

    return Response.json({ error: message }, { status: 502 });
  }
}
