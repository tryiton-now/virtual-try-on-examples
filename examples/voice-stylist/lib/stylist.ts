import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

import { PRODUCTS, type Slot } from "@/lib/products";

const MODEL = "claude-haiku-5-5";

const piece = (...slots: Slot[]) => z.enum(PRODUCTS.filter(({ slot }) => slots.includes(slot)).map(({ id }) => id));

// The shape of a look is part of the schema, so the model can't choose two tops or a jacket over a dress.
const Dress = z.object({ kind: z.literal("dress"), dress: piece("dress") });
const Separates = z.object({
  kind: z.literal("separates"),
  top: piece("top"),
  bottom: piece("bottom"),
  extra: piece("shoes", "scarf").nullable(),
});

const Answer = z.object({
  action: z.enum(["wear", "undo", "save", "none"]),
  look: z.union([Dress, Separates]).nullable(),
  reply: z.string(),
});

export interface StylistAnswer {
  action: z.infer<typeof Answer>["action"];
  /** Product ids. Only for "wear". */
  pieces: string[];
  reply: string;
}

export interface StylistRequest {
  said: string;
  /** Product ids, as worn now. */
  wearing: string[];
  /** What the shopper said before, oldest first. */
  before: string[];
}

const SYSTEM = `You are the stylist inside a live mirror. The shopper sees themselves on video and talks to you. You choose what they wear from this wardrobe, and the mirror shows it right away.

Wardrobe (id | place | description):
${PRODUCTS.map(({ id, slot, description }) => `${id} | ${slot} | ${description}`).join("\n")}

Actions:
- wear: change the look. "look" is the complete new look, not only what changed.
- undo: they want the look from before ("go back", "the last one was better").
- save: they want to keep this look ("save this", "I love it, keep it").
- none: nothing to change, for example small talk, unclear speech, or something the wardrobe doesn't have.

A look is a dress on its own, or a top and a bottom with one extra: shoes or the scarf, or null for none.

How to choose:
- Keep what they wear unless they ask for something else. "Another jacket" swaps the jacket for a different one. "How about white?" swaps the piece they talked about last for a white one. "Something casual" is a new look.
- A jacket is a top: it comes with a white t-shirt under it and takes the place of the top they wear. Keep the bottom and the extra.
- With a top and a bottom there is room for one extra. The one they just asked for takes the place of the one they have.
- Nothing goes with a dress. If they wear one and want a jacket, shoes or the scarf, change to a top and a bottom with it.
- If they ask for a full look, choose pieces that go together in color and occasion.
- The words come from speech recognition, so read past small mistakes.

"reply" is what the mirror shows: one short, warm sentence of at most 8 words, no emoji. Say what changed, or why nothing did, and only name pieces that are in "look". For undo, name no pieces: you don't know the look from before. For every action except wear, "look" is null.`;

let client: Anthropic | undefined;

/** Kept between requests, so only the first one waits for a new connection. */
const getClient = () => (client ??= new Anthropic({ timeout: 10_000, maxRetries: 1 }));

/** What the shopper wants, as pieces from the wardrobe. */
export async function askStylist({ said, wearing, before }: StylistRequest): Promise<StylistAnswer> {
  const response = await getClient().messages.parse({
    model: MODEL,
    max_tokens: 1024,
    // The shopper is waiting, and the choice is small. Thinking doubles the wait.
    thinking: { type: "disabled" },
    // The wardrobe is the same on every request, so it's read from the cache.
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: JSON.stringify({ wearing, before, said }) }],
    output_config: { effort: "low", format: zodOutputFormat(Answer) },
  });

  if (response.stop_reason !== "end_turn" || !response.parsed_output)
    return { action: "none", pieces: [], reply: "Sorry, say that again?" };

  const { action, look, reply } = response.parsed_output;
  const places = look?.kind === "dress" ? [look.dress] : [look?.top, look?.bottom, look?.extra];
  const pieces = places.filter((id) => id != null);

  return { action, pieces, reply };
}
