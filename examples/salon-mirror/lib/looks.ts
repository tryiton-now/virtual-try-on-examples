export interface Cut {
  id: string;
  name: string;
  /** The cut in words, with its length. It keeps short cuts short. */
  description: string;
}

export interface Color {
  id: string;
  name: string;
}

/** What the client tries on. */
export interface Look {
  cutId: string;
  colorId: string;
}

/** The demo menu. Each cut has a photo in each color: public/looks/<cut>-<color>.jpg. `npm run photos` makes them. */
export const CUTS: Cut[] = [
  { id: "long-waves", name: "Long Waves", description: "long loose waves with curtain bangs, past the shoulders" },
  { id: "french-bob", name: "French Bob", description: "a chin-length bob with a full fringe, nothing below the chin" },
  { id: "wolf-cut", name: "Wolf Cut", description: "a shaggy layered wolf cut with a fringe, down to the collarbones" },
  { id: "long-curls", name: "Long Curls", description: "long tight spiral curls with a middle part, past the shoulders" },
  { id: "curly-bob", name: "Curly Bob", description: "a round curly bob with a curly fringe, nothing below the shoulders" },
  { id: "pixie", name: "Pixie", description: "a very short pixie cut with a side-swept fringe, ears and neck visible" },
];

export const COLORS: Color[] = [
  { id: "brunette", name: "Brunette" },
  { id: "honey", name: "Honey Blonde" },
  { id: "copper", name: "Copper" },
  { id: "rose", name: "Rose" },
];

export const LOOKS: Look[] = CUTS.flatMap((cut) => COLORS.map((color) => ({ cutId: cut.id, colorId: color.id })));

export const findCut = (id: unknown) => CUTS.find((cut) => cut.id === id);
export const findColor = (id: unknown) => COLORS.find((color) => color.id === id);

export const lookId = ({ cutId, colorId }: Look) => `${cutId}-${colorId}`;

/** Path in /public. The stream copies the hair from this photo. */
export const lookImage = (look: Look) => `/looks/${lookId(look)}.jpg`;

/**
 * The prompt for one look. `<Image1>` is its photo. The color has to be in the photo too: words alone only tint the
 * lengths, and the roots stay dark.
 */
export const lookPrompt = ({ cutId, colorId }: Look) =>
  `Change only the person's hair to ${findCut(cutId)?.description}. Match the person in <Image1>: same cut, length, ` +
  `parting, fringe, texture and hair color, ${findColor(colorId)?.name.toLowerCase()} from the roots to the ends. ` +
  "Keep the face, identity, expression, clothing, background, lighting and camera framing unchanged.";
