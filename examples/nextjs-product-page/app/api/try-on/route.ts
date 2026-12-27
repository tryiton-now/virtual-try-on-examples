import { errorResponse, getClient, productImage } from "@/lib/tryiton";
import { findProduct } from "@/lib/products";

const MAX_PHOTO_LENGTH = 8 * 1024 * 1024;
const PHOTO_PATTERN = /^data:image\/(jpeg|png|webp);base64,/;

/** Start a try-on. Each one costs a credit, so require a login or a rate limit here before you go live. */
export async function POST(request: Request) {
  try {
    const { photo, productId } = await request.json();

    const product = findProduct(productId);
    if (!product) return Response.json({ error: "Unknown product." }, { status: 404 });
    if (typeof photo !== "string" || photo.length > MAX_PHOTO_LENGTH || !PHOTO_PATTERN.test(photo))
      return Response.json({ error: "Please use a JPG, PNG or WebP photo." }, { status: 400 });

    const jobId = await getClient().tryOnFashion({
      modelImage: photo,
      garmentImage: await productImage(product),
      category: product.category,
      subcategory: product.subcategory,
      outputFormat: "jpeg",
    });

    return Response.json({ jobId });
  } catch (error) {
    return errorResponse(error);
  }
}
