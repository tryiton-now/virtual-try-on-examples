# Virtual Try-On API Examples for Next.js

Open source examples that add AI virtual try-on to an online store or a physical one. Shoppers see clothes on their own
photo, or live on their webcam with real-time virtual try-on. Built with the [TryItOn API](https://docs.tryiton.now),
Next.js, React, TypeScript, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com).

Five examples, from a simple "Try it on" button to an AI stylist you talk to. Each one runs on its own, so copy the one
you need.

| | Example | Use case | Integration style |
|---|---|---|---|
| <img src=".github/assets/product-page.webp" width="240" alt="Next.js product page with a virtual try-on button"> | [**Product page**](examples/nextjs-product-page) | "Try it on" button for ecommerce | Simple. Two API routes, photo in and photo out |
| <img src=".github/assets/live-try-on.webp" width="240" alt="Live virtual try-on in the webcam with a garment picker"> | [**Live try-on**](examples/nextjs-live-try-on) | Virtual fitting room in the webcam | Real time. Switch clothes while the video runs |
| <img src=".github/assets/store-mirror.webp" width="120" alt="Smart mirror in a fashion store, a shopper tries on a sweater with live virtual try-on"> | [**Store mirror**](examples/store-mirror) | Smart mirror or kiosk in a store | Unattended. One turn per shopper, restarts on its own |
| <img src=".github/assets/salon-mirror.webp" width="240" alt="AI salon mirror with a brass frame, a client tries on a rose pixie cut with live hairstyle try-on"> | [**Salon mirror**](examples/salon-mirror) | Live hairstyle and hair color try-on in a salon | Unattended. A photo and a prompt per look |
| <img src=".github/assets/voice-stylist.webp" width="240" alt="AI stylist picks a red dress by voice and shows it in live virtual try-on"> | [**Voice stylist**](examples/voice-stylist) | AI stylist that picks full outfits | Advanced. Speech, an LLM and live outfits |

---

## Prerequisites

- Node.js 20.9 or later
- A TryItOn account with credits and an [API key](https://tryiton.now/app/developer)
- For the voice stylist only: access to the [Claude API](https://platform.claude.com)

```bash
git clone https://github.com/tryiton-now/virtual-try-on-examples.git
cd virtual-try-on-examples/examples/nextjs-product-page

npm install
cp .env.example .env.local   # add your API key
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

> **Note:** Your API key stays on the server. The browser only gets a job id, or the credentials of one live session.

---

## Virtual try-on from a photo

Best for product pages. The shopper adds one photo and gets a picture of themselves in the product.

### Step 1: Start the try-on (server)

```ts
import { TryItOn } from "tryiton";

const client = new TryItOn({ apiKey: process.env.TRYITON_API_KEY! });

const jobId = await client.tryOnFashion({
  modelImage: photo, // the shopper: a public URL or a data URL
  garmentImage: "https://shop.example.com/bomber.jpg",
  category: "clothing",
  subcategory: "tops",
});
```

### Step 2: Get the result

```ts
const [image] = await client.waitForResult(jobId);
```

In a web app, return the `jobId` and let the browser poll your server. The
[product page](examples/nextjs-product-page) shows how.

---

## Real-time virtual try-on in the webcam

Best for fitting rooms, mirrors and styling. The shopper moves, and the clothes move with them.

### Step 1: Start a session (server)

```ts
const garment = await client.prepareLiveGarment({
  garmentImage: "https://shop.example.com/bomber.jpg",
  category: "clothing",
  subcategory: "tops",
});

const start = await client.startLiveSession({
  garmentId: garment.id,
  endUserId: shopperId, // one stream per shopper
  providers: ["primary", "backup"], // moves to the backup stream if the first one can't connect
  maxSeconds: 120,
});

return Response.json(start); // holds no API key
```

Prepare each product once, for example when you sync your catalog, and store the `garment.id` with it.

### Step 2: Connect the camera (browser)

```ts
import { attachStream, connectLiveTryOn, openCamera } from "tryiton-live";

const camera = await openCamera();
const start = await fetch("/api/live-session", { method: "POST" }).then((res) => res.json());

const live = await connectLiveTryOn(start, {
  camera,
  onStream: (stream) => attachStream(video, stream),
  disclosure: stage, // the element around the video, for the "AI-modified video" label
});
```

Open the camera first. A session holds a credit from the moment it starts, and the permission prompt can take a while.

### Step 3: Switch clothes

```ts
await live.switchGarment(otherGarmentId);
```

Switching is free and needs no reconnect.

### Full outfits

Combine two or three prepared garments, then switch to the outfit like to any garment.

```ts
const outfit = await client.prepareLiveOutfit({ garmentIds: [tee.id, jeans.id, sneakers.id] });
await live.switchGarment(outfit.id);
```

---

## Best practices

### Use clean product photos

| | Good | Avoid |
|---|---|---|
| **Product** | The item alone on a plain background, a flat lay or a ghost mannequin | A model in a full outfit, collages, text on the photo |
| **Shopper photo** | One person, facing the camera, well lit, with the body part in view | Group photos, crops that hide where the item goes |

More in the [image guidelines](https://docs.tryiton.now/docs/guides/image-guidelines).

### Send the category

The API can detect the item, but a photo that shows a shirt and trousers can be misread. Send `category` and
`subcategory` when you know them. For live try-on, a short `description` such as "chunky cobalt blue knit sweater" tells
the stream what the item is.

### Build outfits that hold up on live video

- Combine items from different places on the body: one top, one bottom, one pair of shoes.
- For a jacket, use a photo of it over a t-shirt. In our tests, a jacket and a top as two separate garments didn't hold.
- Show a dress on its own.

### Before you go live

- **Protect the API routes.** They spend your credits. Add a login or a rate limit.
- **Tell shoppers about the camera** before the browser asks, and link your privacy policy. The
  [camera and privacy guide](https://docs.tryiton.now/docs/guides/live-tryon-camera-privacy) has sample wording.
- **Keep the AI label.** The EU AI Act asks you to tell shoppers that the picture or video is AI-modified.
- **Go through the [checklist](https://docs.tryiton.now/docs/getting-started/go-live-checklist).**

---

## Architecture

```
Photo try-on

  Browser ── photo ──────────► Your server ── API key ──► TryItOn API
          ◄─ job id, result ──             ◄─ image ─────


Live try-on

  Browser ── start ──────────► Your server ── API key ──► TryItOn API
          ◄─ session ─────────             ◄─ session ───
     │
     └────── webcam video ───► Media network
          ◄─ edited video ────
```

The webcam video goes from the browser to the media network over WebRTC. It never passes through your server.

---

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `TRYITON_API_KEY` | All examples | Starts try-ons and live sessions. [Create a key](https://tryiton.now/app/developer) |
| `MIRROR_ID` | Store mirror, salon mirror | A different id for each screen |
| `ANTHROPIC_API_KEY` | Voice stylist, unless you signed in with `ant auth login` | The AI stylist that picks the clothes |

---

## FAQ

**How much does the virtual try-on API cost?** A photo try-on is 1 credit per image, and failed ones are free. Live
try-on is 1 credit per 5 seconds. See the
[price per second](https://docs.tryiton.now/docs/concepts/credits-and-pricing#volume-rates).

**Can I use it without Next.js?** Yes. There are [SDKs](https://docs.tryiton.now/docs/sdks) for Node.js, Python, Go, PHP
and Ruby, and a [REST API](https://docs.tryiton.now/docs/api-reference). In the browser,
[`tryiton-live`](https://www.npmjs.com/package/tryiton-live) works with any framework or none.

**What can shoppers try on?** Clothing, shoes and accessories. The API also has hairstyles and tattoos. See
[categories](https://docs.tryiton.now/docs/api-reference/fashion-tryon). The [salon mirror](examples/salon-mirror) shows
live hairstyles.

---

## Resources

- [Documentation](https://docs.tryiton.now)
- [Quickstart](https://docs.tryiton.now/docs/getting-started/quickstart)
- [Live try-on quickstart](https://docs.tryiton.now/docs/guides/live-tryon-quickstart)
- [Kiosk and store mirror guide](https://docs.tryiton.now/docs/guides/live-tryon-kiosk)
- [Get an API key](https://tryiton.now/app/developer)

## License

[MIT](LICENSE). The product photos and the people in the voice stylist, store mirror and salon mirror examples are
AI-generated and free to use.
