"use client";

import { LoaderCircle, Maximize2, Shirt, UserRoundPen } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import type { TryOn } from "@/hooks/use-try-on";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

export type View = "product" | "you";

interface ProductStageProps {
  product: Product;
  photo: string | null;
  tryOn: TryOn | undefined;
  view: View;
  onViewChange: (view: View) => void;
  onTryOn: () => void;
  onChangePhoto: () => void;
  className?: string;
}

/** The product photo. After a try-on, the same frame shows the shopper wearing it. */
export function ProductStage({ product, photo, tryOn, view, onViewChange, onTryOn, onChangePhoto, className }: ProductStageProps) {
  const working = tryOn?.status === "working";
  const result = tryOn?.status === "done" ? tryOn.image : null;
  const showsYou = view === "you" && !!tryOn;

  return (
    <div className={cn("relative overflow-hidden shadow-[0_40px_90px_-40px_rgb(0_0_0/0.4)]", className)}>
      <div className="absolute inset-0 max-lg:mask-b-from-80%">
        <Image key={product.image} src={product.image} alt={product.name} fill preload sizes="(min-width: 1024px) 60vh, 100vw" className="animate-in object-cover fade-in duration-700" />

        {showsYou && photo && (
          <Image src={photo} alt="" fill unoptimized className={cn("animate-in object-cover object-top fade-in duration-500 transition-[filter,scale]", working && "scale-105 blur-md")} />
        )}
        {showsYou && result && (
          <Image src={result} alt={`You wearing the ${product.name}`} fill unoptimized className="animate-in object-cover object-top fade-in duration-1000" />
        )}
        {working && <div className="animate-sheen absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-transparent via-white/45 to-transparent" />}
      </div>

      {result && showsYou && (
        <div className="absolute inset-x-4 top-4 flex items-center gap-2 max-lg:pr-20">
          <span className="glass mr-auto rounded-full px-3 py-1.5 text-xs font-medium">AI preview</span>
          <Button variant="ghost" size="icon-lg" aria-label="Change photo" onClick={onChangePhoto} className="glass rounded-full hover:bg-white/80">
            <UserRoundPen />
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Open full size"
            nativeButton={false}
            render={<a href={result} target="_blank" rel="noreferrer" />}
            className="glass rounded-full hover:bg-white/80"
          >
            <Maximize2 />
          </Button>
        </div>
      )}

      <div aria-live="polite" className="absolute inset-x-0 bottom-18 flex justify-center lg:bottom-6">
        {working ? (
          <span className="glass flex h-12 items-center gap-2.5 rounded-full px-5 text-[0.9375rem] font-medium">
            <LoaderCircle className="size-4.5 animate-spin" />
            Fitting
          </span>
        ) : result ? (
          <div role="group" aria-label="View" className="glass flex rounded-full p-1">
            {(["product", "you"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => onViewChange(option)}
                className="h-10 rounded-full px-5 text-[0.9375rem] font-medium capitalize outline-none transition focus-visible:ring-2 focus-visible:ring-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <Button variant="ghost" onClick={onTryOn} className="glass h-12 gap-2.5 rounded-full px-6 text-[0.9375rem] hover:bg-white/80 [&_svg:not([class*='size-'])]:size-4.5">
            <Shirt />
            Try it on
          </Button>
        )}
      </div>
    </div>
  );
}
