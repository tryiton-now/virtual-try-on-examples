"use client";

import { Check, LoaderCircle } from "lucide-react";
import Image from "next/image";

import { StreamVideo } from "@/components/stream-video";
import { TimeRing } from "@/components/time-ring";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

interface MirrorStageProps {
  live: boolean;
  camera: MediaStream | null;
  stream: MediaStream | null;
  time: { left: number; total: number };
  products: Product[];
  activeId: string;
  onSelect: (id: string) => void;
  onDone: () => void;
}

/** The mirror itself. Frosted while it connects or reconnects, clear when it's live. */
export function MirrorStage({ live, camera, stream, time, products, activeId, onSelect, onDone }: MirrorStageProps) {
  return (
    <div className="absolute inset-0 animate-in overflow-hidden bg-neutral-900 duration-700 fade-in">
      <StreamVideo stream={camera} />
      <StreamVideo stream={stream} className={cn("transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")} />
      <div className={cn("absolute inset-0 bg-white/15 backdrop-blur-3xl transition-opacity duration-1000", live && "pointer-events-none opacity-0")} />

      {live ? (
        <>
          {/* Tells shoppers that the video is AI-modified, as the EU AI Act asks for. */}
          <span className="glass-dark absolute top-[4cqw] left-[4cqw] rounded-full px-[3.5cqw] py-[1.75cqw] text-[3cqw] font-medium">AI-modified video</span>

          <TimeRing seconds={time.left} total={time.total} className="glass-dark absolute top-[4cqw] right-[4cqw] size-[13cqw] rounded-full text-[4.5cqw]" />

          <div role="group" aria-label="Garments" className="glass-dark absolute top-1/2 right-[4cqw] flex -translate-y-1/2 animate-in flex-col gap-[2cqw] rounded-[6.5cqw] p-[2cqw] duration-700 fade-in slide-in-from-right-8">
            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                aria-label={product.name}
                aria-pressed={product.id === activeId}
                onClick={() => onSelect(product.id)}
                className="relative h-[20cqw] w-[15cqw] overflow-hidden rounded-[4.5cqw] opacity-70 outline-none transition duration-300 aria-pressed:opacity-100 aria-pressed:ring-[0.7cqw] aria-pressed:ring-white"
              >
                <Image src={product.image} alt="" fill sizes="20vh" className="object-cover" />
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            onClick={onDone}
            className="glass absolute bottom-[5cqw] left-1/2 h-[14cqw] -translate-x-1/2 gap-[2.5cqw] rounded-full px-[8cqw] text-[4.8cqw] active:not-aria-[haspopup]:translate-y-0 hover:bg-white/80 [&_svg:not([class*='size-'])]:size-[5.5cqw]"
          >
            <Check />
            Done
          </Button>
        </>
      ) : (
        <div role="status" className="absolute inset-0 grid place-items-center">
          <span className="glass-dark grid size-[26cqw] place-items-center rounded-full">
            <LoaderCircle className="size-[10cqw] animate-spin" strokeWidth={1.5} />
            <span className="sr-only">One moment</span>
          </span>
        </div>
      )}
    </div>
  );
}
