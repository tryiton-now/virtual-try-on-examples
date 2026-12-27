import type { Category } from "tryiton";

export interface Product {
  id: string;
  name: string;
  price: number;
  /** Path in /public. */
  image: string;
  category: Category;
  subcategory?: string;
}

/** The demo catalog. In a real shop, read this from your database. */
export const PRODUCTS: Product[] = [
  { id: "bomber", name: "Olive Bomber", price: 89, image: "/products/bomber.jpg", category: "clothing", subcategory: "tops" },
  { id: "knit", name: "Heart Knit", price: 64, image: "/products/knit.jpg", category: "clothing", subcategory: "tops" },
  { id: "trench", name: "Red Trench", price: 149, image: "/products/trench.jpg", category: "clothing", subcategory: "tops" },
  { id: "dress", name: "Wrap Dress", price: 79, image: "/products/dress.jpg", category: "clothing", subcategory: "dresses" },
];

export const findProduct = (id: unknown) => PRODUCTS.find((product) => product.id === id);
