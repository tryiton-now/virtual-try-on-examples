# AI Hairstyle Mirror for Hair Salons

> A salon mirror for a touch screen on the wall. Clients see themselves live with a new haircut and hair color, before
> anyone picks up the scissors.

A virtual hairstyle try-on that runs in a salon with nobody at the controls. The client taps, sees a new cut on their
own head, switches cuts and colors and compares with before. If the stream drops, it restarts on its own. For clothes,
see the [store mirror](../store-mirror).

The screen looks like a real salon station. The live video is the glass of the mirror. The haircuts are prints on the
shelf, and the colors are strands of hair that hang under it.

<img src="../../.github/assets/salon-mirror.webp" width="720" alt="AI salon mirror with a brass frame, a client tries on a rose pixie cut with live hairstyle try-on">

---

## Quick start

### 1. Install dependencies

```bash
cd examples/salon-mirror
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

Open [localhost:3000](http://localhost:3000). It works upright and in landscape: a wider screen shows more of the salon.

---

## How it works

```
Waiting      shows your haircuts, camera off
   ↓ tap
Live         90-second turn, the client switches cuts and colors
   ↓ time is up
Goodbye      4 seconds, camera off
   ↓
Waiting      ready for the next client
```

It uses [realtime editing](https://docs.tryiton.now/docs/guides/realtime-editing-quickstart): each look is a photo plus a
short prompt. The first look takes about 7 seconds to appear, and until then clients see
themselves as they are. Every change after that takes about 4 seconds. The name of the look is written on the mirror, and
a line draws itself under it while the client waits.

### Why every color has its own photo

The stream follows the photo more than the words. With a brunette photo and "make it blonde" in the prompt, only the
lengths got lighter and the roots stayed dark. With a blonde photo, the color was right from the roots. So each cut has
one photo per color.

---

## Key files

| File | Purpose |
|---|---|
| `lib/looks.ts` | The cuts, the colors and the prompt |
| `hooks/use-mirror.ts` | One turn per client, look changes, restarts and the way back to waiting |
| `components/salon.tsx` | The salon photo, with the live video behind the mirror glass |
| `components/shelf.tsx` | The prints and the hair strands |
| `lib/camera.ts` | Opens the camera upright |
| `app/api/live-session/route.ts` | Starts a session for this mirror |
| `scripts/make-photos.mjs` | Makes the photo of every look |

---

## Customization

### Add your own cuts and colors

1. Add the cut or the color to `lib/looks.ts`. Put the length in the description, it keeps short cuts short:

   ```ts
   { id: "buzz-cut", name: "Buzz Cut", description: "a very short buzz cut, the same length all over" },
   ```

2. Add it to `scripts/make-photos.mjs`, then make the missing photos. Each one costs 1 credit:

   ```bash
   npm run photos
   ```

You can also use photos of your salon's own work. Save them as `public/looks/<cut>-<color>.jpg`: one person, facing the
camera, with all of the hair in view. Ask the person in the photo first.

A new color also needs a picture of its hair strand: `public/salon/hair-<color>.webp`, with a transparent background.

### Use your own salon

Replace `public/salon/scene.webp` with a photo of your own mirror. Cut out the glass so it is transparent. If your mirror
has another size or shape, change the glass box in `components/salon.tsx`.

The people in the waiting mirror are `public/salon/client-<cut>-<color>.webp`, listed at the top of
`components/mirror.tsx`.

### Change the timing

| Setting | File | Default |
|---|---|---|
| `MAX_SECONDS` | `app/api/live-session/route.ts` | 90 seconds per turn, up to 18 credits |
| `GOODBYE_MS` | `hooks/use-mirror.ts` | 4 seconds |
| `REST_MS` | `hooks/use-mirror.ts` | 5 minutes |

---

## Good to know

- **No camera?** The mirror says so. Allow the camera in the browser and it is ready again, or tap to try again.
- **It's a preview, not a promise.** On clients with long hair, a bob can leave a few strands below the chin.
- **Light matters.** Hair color looks most natural in even light from the front.

## Set it up in the salon

You need a touch screen, a webcam and a computer that runs Chrome.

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
| `TRYITON_API_KEY` | Yes | Uploads the photos and starts live sessions |
| `MIRROR_ID` | One per screen | Tells your mirrors apart. `mirror-1` in the example file |
