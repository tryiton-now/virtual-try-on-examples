# Live Virtual Try-On in the Webcam

> A virtual fitting room for Next.js. Shoppers see themselves in the clothes in real time and switch with a click.

Real-time virtual try-on over WebRTC. The clothes follow the shopper's movements, and a new garment appears on the
running stream. For try-on from a photo, see the [product page](../nextjs-product-page). For full outfits, see the
[voice stylist](../voice-stylist).

<img src="../../.github/assets/live-try-on.webp" width="720" alt="Live virtual try-on in the webcam with a garment picker">

---

## Quick start

### 1. Install dependencies

```bash
cd examples/nextjs-live-try-on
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

Open [localhost:3000](http://localhost:3000) and allow the camera. Browsers only open it on `localhost` or HTTPS.

---

## How it works

```
GET /api/garments         prepares the products once
        ↓
openCamera()              asks the shopper for the camera
        ↓
POST /api/live-session    starts a session for this shopper
        ↓
connectLiveTryOn()        streams the webcam and shows the edited video
        ↓
switchGarment()           changes the clothes on the running stream
```

The browser needs only a few lines:

```ts
const camera = await openCamera();
const response = await startSession(productId); // POST /api/live-session

const live = await connectLiveTryOn(response, {
  camera,
  onStream: setStream,
  onSecondsLeft: (left) => setTime({ left, total: response.maxSeconds }),
  onEnd: ({ reason }) => reset(),
});

await live.switchGarment(garmentId);
```

---

## Key files

| File | Purpose |
|---|---|
| `app/api/garments/route.ts` | Prepares the products for live try-on |
| `app/api/live-session/route.ts` | Starts a session for this shopper |
| `hooks/use-live-try-on.ts` | Camera, stream, garment switches and the end |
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

The demo prepares its garments when the page loads. In a real shop, do it when you sync your catalog and store the
garment id with the product.

### Change the session length

A session stops after 2 minutes. Change `MAX_SECONDS` in `app/api/live-session/route.ts`.

### Adapt it to your stack

Your backend prepares garments and starts sessions, with any of the [SDKs](https://docs.tryiton.now/docs/sdks). The
browser part is [`tryiton-live`](https://www.npmjs.com/package/tryiton-live), which works with any framework or none.

---

## Before you go live

- **Protect `POST /api/live-session`.** A session costs 1 credit per 5 seconds. Add a login or a rate
  limit.
- **Use your own user ids** as `endUserId` if shoppers sign in. Each shopper gets one stream at a time.
- **Preparing and switching garments is free.** See
  [live try-on billing](https://docs.tryiton.now/docs/concepts/live-tryon-billing).
- **Tell shoppers about the camera.** The
  [camera and privacy guide](https://docs.tryiton.now/docs/guides/live-tryon-camera-privacy) has sample wording.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `TRYITON_API_KEY` | Yes | Prepares garments and starts live sessions |
