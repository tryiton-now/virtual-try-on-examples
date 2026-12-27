import { findProduct, type Product, type Slot } from "@/lib/products";

/** A live outfit holds up to three garments. */
export const MAX_PIECES = 3;

export const STARTER_LOOK = ["breton-top", "blue-jeans"];

// What matters most in a look comes first. It's also what stays when there is no room for everything.
const SLOT_ORDER: Slot[] = ["dress", "top", "bottom", "shoes", "scarf"];

// A dress is worn on its own: on live video, shoes and a scarf hold up with a top and a bottom, but not with a dress.
const clashes = (a: Slot, b: Slot) => a === b || a === "dress" || b === "dress";

/**
 * Turn any list of product ids into a look that can be worn: known pieces, one per place on the body, three at most.
 * Earlier ids win, so put the piece that was just asked for first.
 */
export function fitLook(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];

  const pieces: Product[] = [];
  for (const id of ids) {
    const product = findProduct(id);
    if (product && pieces.length < MAX_PIECES && !pieces.some((piece) => clashes(piece.slot, product.slot))) pieces.push(product);
  }

  return pieces.sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)).map(({ id }) => id);
}

/** Put a piece on, or take it off if it's worn. A look keeps at least one piece. */
export function togglePiece(look: string[], id: string) {
  if (!look.includes(id)) return fitLook([id, ...look]);

  return look.length > 1 ? look.filter((piece) => piece !== id) : look;
}

export const sameLook = (a: string[], b: string[]) => a.join() === b.join();
