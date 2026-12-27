import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { TryItOn, TryItOnError } from "tryiton";

import { PRODUCTS, type Product } from "@/lib/products";

/** The API key stays on the server. Never import this file from a client component. */
export function getClient() {
  const apiKey = process.env.TRYITON_API_KEY;
  if (!apiKey) throw new TryItOnError("Add TRYITON_API_KEY to .env.local.", { status: 500, errorName: "MissingApiKey" });

  return new TryItOn({ apiKey, baseUrl: process.env.NEXT_PUBLIC_TRYITON_API_BASE });
}

/** The photo as a data URL, so the demo works on localhost. With public photos, pass their URL instead. */
async function productImage(product: Product) {
  const file = await readFile(join(process.cwd(), "public", product.image));

  return `data:image/jpeg;base64,${file.toString("base64")}`;
}

let prepared: Promise<Record<string, string>> | undefined;

/**
 * Prepare every product for live try-on and return the garment ids by product id. Free, and only needed once per
 * photo: a real shop does this at catalog sync and stores the garment id with the product.
 */
export function prepareGarments() {
  prepared ??= Promise.all(
    PRODUCTS.map(async (product) => {
      const garment = await getClient().prepareLiveGarment({
        garmentImage: await productImage(product),
        category: product.category,
        subcategory: product.subcategory,
      });

      return [product.id, garment.id] as const;
    }),
  )
    .then(Object.fromEntries)
    .catch((error) => {
      prepared = undefined;
      throw error;
    });

  return prepared!;
}

export function errorResponse(error: unknown) {
  if (error instanceof TryItOnError) return Response.json({ error: error.message }, { status: error.status || 502 });

  console.error(error);
  return Response.json({ error: "Something went wrong." }, { status: 500 });
}
