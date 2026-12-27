"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { imageOf, PRODUCTS } from "@/lib/products";

/** The whole wardrobe, in a row on phones and beside the shopper on wide screens. What is worn lights up. */
export function Rail({ look, onToggle }: { look: string[]; onToggle: (id: string) => void }) {
  const rail = useRef<HTMLDivElement>(null);

  // On small screens the rail scrolls, so bring the new look into view.
  useEffect(() => {
    rail.current?.querySelector(`[data-id="${look[0]}"]`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [look]);

  return (
    <div ref={rail} role="group" aria-label="Wardrobe" className="flex max-w-full gap-1.5 overflow-x-auto px-4 pt-3 pb-1 [scrollbar-width:none] lg:glass-dark lg:absolute lg:top-1/2 lg:right-6 lg:grid lg:-translate-y-1/2 lg:grid-cols-2 lg:gap-2 lg:rounded-[1.75rem] lg:p-2.5">
      {PRODUCTS.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          data-id={id}
          aria-label={name}
          aria-pressed={look.includes(id)}
          onClick={() => onToggle(id)}
          className="relative h-16 w-12 shrink-0 overflow-hidden rounded-[0.875rem] bg-white opacity-45 outline-none transition duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:opacity-90 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-white aria-pressed:-translate-y-2 aria-pressed:opacity-100 lg:h-[min(4.25rem,calc(10dvh-1.55rem))] lg:w-13 lg:rounded-[1.125rem] lg:aria-pressed:translate-y-0 lg:aria-pressed:scale-108 lg:aria-pressed:shadow-[0_0_0_2px_white,0_10px_24px_-6px_rgb(0_0_0/0.7)]"
        >
          <Image src={imageOf(id)} alt="" fill sizes="64px" className="object-cover" />
        </button>
      ))}
    </div>
  );
}
