# Virtual Try-On for Ecommerce Product Pages

> A "Try it on" button for a Next.js product page. The shopper adds a photo and sees themselves in the product.

The simplest way to add virtual try-on to an online store: two API routes and one hook. The shopper adds a photo once,
then tries on any product with it. For real-time try-on in the webcam, see [live try-on](../nextjs-live-try-on).

<img src="../../.github/assets/product-page.webp" width="720" alt="Next.js product page with a virtual try-on button">

---

## Quick start

### 1. Install dependencies

```bash
cd examples/nextjs-product-page
npm install
```

### 2. Set your API key

```bash
cp .env.example .env.local
```

Add your `TRYITON_API_KEY` to `.env.local`. [Create a key](https://tryiton.now/app/developer).

### 3. Start the dev server

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000) and click "Try it on".

---

## How it works

```
Shopper adds a photo
        ↓
POST /api/try-on          checks the photo, starts the try-on, returns a job id
        ↓
GET /api/try-on/[jobId]   every 2 seconds, until the result is there
        ↓
The result replaces the product photo
```

The server starts the try-on:

```ts
const jobId = await getClient().tryOnFashion({
  modelImage: photo,
  garmentImage: await productImage(product),
  category: product.category,
  subcategory: product.subcategory,
  outputFormat: "jpeg",
});
```

---

## Key files

| File | Purpose |
|---|---|
| `app/api/try-on/route.ts` | Checks the photo and starts the try-on |
| `app/api/try-on/[jobId]/route.ts` | Returns the status and the result |
| `hooks/use-try-on.ts` | Starts, polls and keeps the results per product |
| `lib/products.ts` | The demo catalog |
| `lib/tryiton.ts` | The API client, only on the server |

---

## Customization

### Add your own products

Put the photo in `public/products` and add the product to `lib/products.ts`:

```ts
{
  id: "sneakers",
  name: "White Sneakers",
  price: 95,
  image: "/products/sneakers.jpg",
  category: "footwear",
},
```

A photo of the item alone on a plain background works best. If your photos are public, pass their URL as `garmentImage`
instead of reading the file.

### Adapt it to your stack

The browser never talks to the TryItOn API, so you can keep the interface and move the two routes to any backend. There
are [SDKs](https://docs.tryiton.now/docs/sdks) for Node.js, Python, Go, PHP and Ruby.

---

## Before you go live

- **Protect `POST /api/try-on`.** A try-on costs 1 credit. A failed one is free. Add a login or a rate limit.
- **Save the results you want to keep.** Result links expire after 72 hours.
- **Skip the polling if you like.** [Webhooks](https://docs.tryiton.now/docs/guides/webhooks) tell your server when a
  try-on is done.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `TRYITON_API_KEY` | Yes | Starts try-ons and reads their results |
