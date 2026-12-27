import { Mic, Video } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { imageOf, PRODUCTS } from "@/lib/products";
import { cn } from "@/lib/utils";

const half = PRODUCTS.length / 2;
// Every other piece per rail, so each one mixes dresses, shoes and the rest.
const RAILS = [PRODUCTS.filter((_, i) => i % 2 === 0), PRODUCTS.filter((_, i) => i % 2 === 1)];

/** The wardrobe drifts by behind the glass until the shopper steps in. */
export function Welcome({ voice, onStart }: { voice: boolean; onStart: () => void }) {
  const Icon = voice ? Mic : Video;

  return (
    <div className="relative grid h-dvh w-full animate-in place-items-center overflow-hidden duration-500 fade-in">
      <div aria-hidden className="absolute inset-0 flex flex-col justify-center gap-4 sm:gap-5">
        {RAILS.map((products, rail) => (
          <div key={rail} className={cn("flex w-max animate-drift", rail === 1 && "[animation-direction:reverse]")}>
            {[...products, ...products].map(({ id }, i) => (
              <div key={i} className="relative mr-4 h-[38dvh] w-[28.5dvh] overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_60px_-40px_rgb(0_0_0/0.4)] sm:mr-5">
                <Image src={imageOf(id)} alt="" fill sizes="320px" loading={i % half < 5 ? "eager" : "lazy"} className="object-cover" />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="glass relative flex flex-col items-center gap-6 rounded-[2.25rem] px-8 pt-9 pb-8 text-center sm:px-14 sm:pt-11 sm:pb-10">
        <h1 className="text-3xl font-medium tracking-tight text-balance sm:text-[2.5rem]">Say what to wear</h1>
        <Button onClick={onStart} className="h-13 gap-2.5 rounded-full px-7 text-base">
          <Icon />
          Start
        </Button>
      </div>
    </div>
  );
}
