"use client";

import { Camera, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

import { StreamVideo } from "@/components/stream-video";
import { TimeRing } from "@/components/time-ring";
import { Button } from "@/components/ui/button";
import type { LiveState } from "@/hooks/use-live-try-on";
import type { Product } from "@/lib/products";
import { saveSnapshot } from "@/lib/snapshot";
import { cn } from "@/lib/utils";

interface LiveStageProps {
  state: LiveState;
  camera: MediaStream | null;
  stream: MediaStream | null;
  time: { left: number; total: number };
  products: Product[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

/** Full screen video. The frost clears when the try-on is live. */
export function LiveStage({ state, camera, stream, time, products, activeId, onSelect, onClose }: LiveStageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const live = state === "live";

  return (
    <div ref={stage} className="fixed inset-0 z-30 animate-in overflow-hidden bg-neutral-900 duration-500 fade-in">
      <StreamVideo stream={camera} />
      <StreamVideo stream={stream} className={cn("transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")} />
      <div className={cn("absolute inset-0 bg-white/10 backdrop-blur-2xl transition-opacity duration-1000", live && "pointer-events-none opacity-0")} />

      {!live && (
        <div role="status" className="absolute inset-0 grid place-items-center">
          <span className="glass-dark flex h-12 items-center gap-2.5 rounded-full px-5 text-[0.9375rem] font-medium">
            <LoaderCircle className="size-4.5 animate-spin" />
            Connecting
          </span>
        </div>
      )}

      {/* Tells shoppers that the video is AI-modified, as the EU AI Act asks for. */}
      {live && <span className="glass-dark absolute top-4 left-4 rounded-full px-3 py-1.5 text-xs font-medium sm:top-6 sm:left-6">AI-modified video</span>}

      <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6">
        {live && (
          <>
            <TimeRing seconds={time.left} total={time.total} className="glass-dark rounded-full" />
            <Button variant="ghost" size="icon" aria-label="Save a photo" onClick={() => stage.current && saveSnapshot(stage.current)} className="glass-dark size-11 rounded-full hover:bg-white/20 hover:text-white">
              <Camera className="size-4.5" />
            </Button>
          </>
        )}
        <Button variant="ghost" size="icon" aria-label="Stop" onClick={onClose} className="glass-dark size-11 rounded-full hover:bg-white/20 hover:text-white">
          <X className="size-4.5" />
        </Button>
      </div>

      <div
        role="group"
        aria-label="Garments"
        className={cn(
          "glass-dark absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2 rounded-[1.75rem] p-2 transition duration-700 sm:bottom-8",
          !live && "pointer-events-none translate-y-6 opacity-0",
        )}
      >
        {products.map((product) => (
          <button
            key={product.id}
            type="button"
            aria-label={product.name}
            aria-pressed={product.id === activeId}
            disabled={!live}
            onClick={() => onSelect(product.id)}
            className="relative h-20 w-16 overflow-hidden rounded-[1.25rem] opacity-70 outline-none transition duration-300 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-white aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-white"
          >
            <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
