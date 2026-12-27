import type { Category } from "tryiton";

export type Slot = "dress" | "top" | "bottom" | "shoes" | "scarf";

export interface Product {
  id: string;
  name: string;
  slot: Slot;
  /** What the stylist knows about it, and how the try-on names it. */
  description: string;
  category: Category;
  subcategory?: string;
}

/** The demo wardrobe. In a real shop, read this from your database. */
export const PRODUCTS: Product[] = [
  { id: "black-dress", name: "Black Dress", slot: "dress", description: "black long-sleeve maxi dress", category: "clothing", subcategory: "dresses" },
  { id: "white-dress", name: "White Dress", slot: "dress", description: "white tiered cotton maxi dress with short puff sleeves", category: "clothing", subcategory: "dresses" },
  { id: "red-dress", name: "Red Dress", slot: "dress", description: "red knee-length wrap dress", category: "clothing", subcategory: "dresses" },
  { id: "yellow-dress", name: "Yellow Dress", slot: "dress", description: "sunny yellow midi dress with a full skirt", category: "clothing", subcategory: "dresses" },
  { id: "white-tee", name: "White Tee", slot: "top", description: "plain white cotton t-shirt", category: "clothing", subcategory: "tops" },
  { id: "breton-top", name: "Breton Top", slot: "top", description: "navy and white striped long-sleeve top", category: "clothing", subcategory: "tops" },
  { id: "blue-shirt", name: "Blue Shirt", slot: "top", description: "light blue oxford button-down shirt", category: "clothing", subcategory: "tops" },
  { id: "cobalt-knit", name: "Cobalt Knit", slot: "top", description: "chunky cobalt blue knit sweater", category: "clothing", subcategory: "tops" },
  { id: "olive-trousers", name: "Olive Trousers", slot: "bottom", description: "olive green wide-leg pleated trousers", category: "clothing", subcategory: "bottoms" },
  { id: "blue-jeans", name: "Blue Jeans", slot: "bottom", description: "light blue straight-leg jeans", category: "clothing", subcategory: "bottoms" },
  { id: "black-trousers", name: "Black Trousers", slot: "bottom", description: "black tailored trousers", category: "clothing", subcategory: "bottoms" },
  { id: "emerald-skirt", name: "Emerald Skirt", slot: "bottom", description: "emerald green satin midi skirt", category: "clothing", subcategory: "bottoms" },
  { id: "grey-hoodie", name: "Grey Hoodie", slot: "top", description: "heather grey cotton hoodie", category: "clothing", subcategory: "tops" },
  // The jackets are photographed over a white t-shirt, so each one is a whole top. Two layered garments don't hold up on live video.
  { id: "black-bomber", name: "Black Bomber", slot: "top", description: "black satin bomber jacket, open over a white t-shirt", category: "clothing", subcategory: "tops" },
  { id: "camel-blazer", name: "Camel Blazer", slot: "top", description: "oversized camel wool blazer, open over a white t-shirt", category: "clothing", subcategory: "tops" },
  { id: "denim-jacket", name: "Denim Jacket", slot: "top", description: "blue denim trucker jacket, open over a white t-shirt", category: "clothing", subcategory: "tops" },
  { id: "white-sneakers", name: "White Sneakers", slot: "shoes", description: "white leather sneakers", category: "footwear" },
  { id: "black-boots", name: "Black Boots", slot: "shoes", description: "black leather ankle boots", category: "footwear" },
  { id: "tan-loafers", name: "Tan Loafers", slot: "shoes", description: "tan suede loafers", category: "footwear" },
  { id: "silk-scarf", name: "Silk Scarf", slot: "scarf", description: "red and cream silk neck scarf", category: "accessories", subcategory: "scarves" },
];

export const imageOf = (id: string) => `/products/${id}.jpg`;

export const findProduct = (id: unknown) => PRODUCTS.find((product) => product.id === id);
