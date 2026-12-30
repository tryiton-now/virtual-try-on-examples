// Makes the photos in public/looks: every cut in every color, from one portrait, with the photo hairstyle API.
// 1 credit per photo. Skips the ones that exist, so you can delete a photo and run it again.
// npm run photos
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { TryItOn } from "tryiton";

const PORTRAIT = "scripts/portrait.jpg";
const OUT = "public/looks";

/** File name: a haircut from HAIRCUTS in the tryiton package. The ids match lib/looks.ts. */
const CUTS = {
  "long-waves": "LongWavyCurtainBangs",
  "french-bob": "FrenchBob",
  "wolf-cut": "WolfCut",
  "long-curls": "LongCurly",
  "curly-bob": "CurlyBob",
  pixie: "PixieCut",
};
/** File name: any color in words. */
const COLORS = {
  honey: "warm honey blonde, evenly colored from the roots",
  copper: "bright copper red, evenly colored from the roots",
  rose: "pastel rose pink, evenly colored from the roots",
};

const client = new TryItOn({ apiKey: process.env.TRYITON_API_KEY, baseUrl: process.env.NEXT_PUBLIC_TRYITON_API_BASE });

async function restyle(from, to, options) {
  if (existsSync(to)) return;
  const faceImage = `data:image/jpeg;base64,${await readFile(from, "base64")}`;
  const [url] = await client.waitForResult(await client.tryOnHairstyle({ faceImage, outputFormat: "jpeg", ...options }));
  await writeFile(to, Buffer.from(await (await fetch(url)).arrayBuffer()));
  console.log(to);
}

await mkdir(OUT, { recursive: true });
for (const [cut, haircut] of Object.entries(CUTS)) {
  // The colors start from the cut in brunette, so all four show the same hair.
  const brunette = `${OUT}/${cut}-brunette.jpg`;
  await restyle(PORTRAIT, brunette, { haircut });
  await Promise.all(
    Object.entries(COLORS).map(([color, hairColor]) => restyle(brunette, `${OUT}/${cut}-${color}.jpg`, { haircut, hairColor })),
  );
}
