# AI Stylist with Voice and Live Virtual Try-On

> Stand in front of the camera and say what to wear. An AI fashion stylist picks the outfit and you see it on you, live.

A personal stylist that listens. It chooses full outfits from a wardrobe of 20 pieces and remembers what you wore before.
For live try-on without the stylist, see [live try-on](../nextjs-live-try-on).

<img src="../../.github/assets/voice-stylist.webp" width="720" alt="AI stylist picks a red dress by voice and shows it in live virtual try-on">

Try saying:

- "I'm going out tonight, pick a dress."
- "How about white?"
- "Something casual."
- "Add a jacket."
- "Go back."
- "Save this look."

---

## Quick start

### 1. Install dependencies

```bash
cd examples/voice-stylist
npm install
```

### 2. Set your API keys

```bash
cp .env.example .env.local
```

Add your `TRYITON_API_KEY` to `.env.local`. [Create a key](https://tryiton.now/app/developer).

The stylist uses the [Claude API](https://platform.claude.com). Sign in, or set a key in `.env.local`:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

### 3. Start the dev server

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000) and allow the camera and the microphone. Browsers only open them on
`localhost` or HTTPS.

---

## How it works

```
"Pick a dress for tonight"
        ↓
Speech recognition        in the browser, no extra key
        ↓
POST /api/stylist         the LLM picks pieces from the wardrobe
        ↓
POST /api/look            two or three pieces become one live outfit
        ↓
switchGarment()           the outfit appears on the running stream
```

The stylist answers in a fixed shape, so it can only pick pieces that exist and go together:

```ts
const Dress = z.object({ kind: z.literal("dress"), dress: piece("dress") });
const Separates = z.object({
  kind: z.literal("separates"),
  top: piece("top"),
  bottom: piece("bottom"),
  extra: piece("shoes", "scarf").nullable(),
});
```

The server turns those pieces into one outfit:

```ts
const outfit = await client.prepareLiveOutfit({ garmentIds });
```

---

## Key files

| File | Purpose |
|---|---|
| `lib/products.ts` | The wardrobe, with the descriptions the stylist reads |
| `lib/stylist.ts` | Turns a sentence into a look |
| `lib/look.ts` | What can be worn together |
| `app/api/look/route.ts` | Prepares the look as a live outfit |
| `app/api/live-session/route.ts` | Starts a session for this shopper |
| `hooks/use-speech.ts` | The browser's speech recognition |
| `hooks/use-stylist.ts` | The conversation, with going back and saving |
| `hooks/use-live-try-on.ts` | Camera, stream and look changes |

---

## Customization

### Add your own clothes

Put the photo in `public/products`, named after the id, and add the piece to `lib/products.ts`:

```ts
{
  id: "linen-shirt",
  name: "Linen Shirt",
  slot: "top",
  description: "loose cream linen shirt with rolled sleeves",
  category: "clothing",
  subcategory: "tops",
},
```

The `description` does two jobs. The stylist chooses by it, and the live stream uses it to draw the piece. Name the
color, the material and the cut.

### Change the stylist

Its personality and rules are the `SYSTEM` prompt in `lib/stylist.ts`. To use another LLM, replace `askStylist` in the
same file.

### What works as a look

- A dress on its own, or a top and a bottom with shoes or a scarf.
- The jackets are photographed over a t-shirt, so each one counts as a top. Layering two separate garments doesn't hold
  up on live video.

---

## Before you go live

- **Protect the API routes.** A session costs 1 credit per 5 seconds and stops after 2 minutes (`MAX_SECONDS`). Changing
  looks is free. Every sentence is one small request to the LLM. See
  [live try-on billing](https://docs.tryiton.now/docs/concepts/live-tryon-billing).
- **Tell shoppers about the microphone.** Some browsers, such as Chrome, send the audio to their own speech service. Say
  so in your privacy policy.
- **Voice isn't in every browser.** Where it's missing, such as in Firefox, shoppers see only the text field.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `TRYITON_API_KEY` | Yes | Prepares outfits and starts live sessions |
| `ANTHROPIC_API_KEY` | Unless you signed in with `ant auth login` | The stylist |
