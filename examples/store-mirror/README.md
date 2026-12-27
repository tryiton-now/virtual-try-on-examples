# Smart Mirror Virtual Try-On for Retail Stores

> A digital mirror for a portrait touch screen. Shoppers walk up, tap and see themselves in your clothes, live.

A virtual try-on mirror that runs in a store with nobody at the controls. It shows your products until someone taps,
gives them a one-minute turn and goes back to waiting. If the stream drops, it restarts on its own. For the web version,
see [live try-on](../nextjs-live-try-on).

<img src="../../.github/assets/store-mirror.webp" width="320" alt="Smart mirror in a fashion store, a shopper tries on a sweater with live virtual try-on">

---

## Quick start

### 1. Install dependencies

```bash
cd examples/store-mirror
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

Open [localhost:3000](http://localhost:3000). On a landscape screen you see a portrait preview.

---

## How it works

```
Waiting      shows your products, camera off
   ↓ tap
Live         one-minute turn, the shopper switches clothes
   ↓ time is up
Goodbye      4 seconds, camera off
   ↓
Waiting      ready for the next shopper
```

If the stream drops during a turn, `tryiton-live` asks your server for a new session and carries on. If that keeps
failing, or the credits run out, the mirror rests for 5 minutes and tries again.

---

## Key files

| File | Purpose |
|---|---|
| `hooks/use-mirror.ts` | One turn per shopper, restarts and the way back to waiting |
| `hooks/use-wake-lock.ts` | Keeps the screen on |
| `app/api/live-session/route.ts` | Starts a session for this mirror |
| `lib/products.ts` | The demo catalog |

---

## Customization

### Add your own products

Put the photo in `public/products` and add the product to `lib/products.ts`:

```ts
{
  id: "blazer",
  name: "Camel Blazer",
  price: 189,
  image: "/products/blazer.jpg",
  category: "clothing",
  subcategory: "tops",
},
```

### Change the timing

| Setting | File | Default |
|---|---|---|
| `MAX_SECONDS` | `app/api/live-session/route.ts` | 60 seconds per turn |
| `GOODBYE_MS` | `hooks/use-mirror.ts` | 4 seconds |
| `REST_MS` | `hooks/use-mirror.ts` | 5 minutes |

---

## Set it up in the store

You need a portrait touch screen, a webcam and a computer that runs Chrome.

1. Give each screen its own `MIRROR_ID`, so it runs one stream at a time.
2. Start the browser in kiosk mode with the camera allowed:

   ```bash
   chrome --kiosk --use-fake-ui-for-media-stream https://mirror.example.com
   ```

3. Only let your mirrors reach the app, because each turn costs credits.
4. Put up a short notice about the camera. It's only on during a turn.

More in the [kiosk and store mirror guide](https://docs.tryiton.now/docs/guides/live-tryon-kiosk).

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `TRYITON_API_KEY` | Yes | Prepares garments and starts live sessions |
| `MIRROR_ID` | One per screen | Tells your mirrors apart. `mirror-1` in the example file |
