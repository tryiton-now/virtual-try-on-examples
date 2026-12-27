import { Video } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

interface WardrobeProps {
  products: Product[];
  activeId: string;
  onSelect: (id: string) => void;
  onStart: () => void;
}

/** Pick a garment, then go live. The active one opens up, like pulling it off the rail. */
export function Wardrobe({ products, activeId, onSelect, onStart }: WardrobeProps) {
  return (
    <div className="flex h-[min(76dvh,42rem)] w-full max-w-5xl animate-in gap-2 px-3 duration-500 fade-in sm:gap-3 sm:px-8">
      {products.map((product) => {
        const active = product.id === activeId;

        return (
          <div
            key={product.id}
            className={cn(
              "relative min-w-0 basis-0 overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-40px_rgb(0_0_0/0.45)] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:rounded-[2.25rem]",
              active ? "grow-[6] sm:grow-[3.2]" : "grow",
            )}
          >
            <Image src={product.image} alt="" fill preload sizes="(min-width: 640px) 520px, 80vw" className={cn("object-cover transition duration-700", !active && "opacity-80")} />

            {active ? (
              <div className="glass absolute inset-x-3 bottom-3 flex animate-in flex-col gap-3 rounded-[1.375rem] p-2 pt-4 duration-700 fade-in sm:inset-x-4 sm:bottom-4 sm:flex-row sm:items-center sm:justify-between sm:pt-2 sm:pl-5">
                <h1 className="truncate text-center text-lg font-medium tracking-tight">{product.name}</h1>
                <Button onClick={onStart} className="h-12 gap-2 rounded-2xl px-5 text-[0.9375rem]">
                  <Video />
                  Go live
                </Button>
              </div>
            ) : (
              <button
                type="button"
                aria-label={product.name}
                onClick={() => onSelect(product.id)}
                className="absolute inset-0 rounded-[inherit] outline-none ring-inset transition hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-foreground"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
