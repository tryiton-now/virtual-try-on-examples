import { Pointer } from "lucide-react";
import Image from "next/image";

import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

/** What the mirror shows when nobody is there. The whole screen is the button. */
export function AttractScreen({ products, active, onStart }: { products: Product[]; active: Product; onStart: () => void }) {
  return (
    <button type="button" onClick={onStart} aria-label={`Try on the ${active.name}`} className="absolute inset-0 size-full animate-in text-left outline-none duration-700 fade-in">
      {products.map((product) => (
        <Image
          key={product.id}
          src={product.image}
          alt=""
          fill
          preload
          sizes="100vh"
          className={cn("object-cover transition-[opacity,scale] duration-[1400ms]", product.id === active.id ? "scale-100 opacity-100" : "scale-105 opacity-0")}
        />
      ))}

      <span className="glass absolute inset-x-[5cqw] bottom-[5cqw] flex items-center justify-between gap-[4cqw] rounded-[8cqw] p-[5cqw] pl-[7cqw]">
        <span className="space-y-[1cqw]">
          <span className="block text-[8.5cqw] leading-none font-medium tracking-tight">Try it on</span>
          <span className="block text-[4cqw] text-foreground/60">{active.name}</span>
        </span>
        <span className="relative grid size-[18cqw] shrink-0 place-items-center rounded-full bg-foreground text-background">
          <span className="absolute inset-0 rounded-full bg-foreground/40 motion-safe:animate-ping motion-safe:[animation-duration:2.4s]" />
          <Pointer className="relative size-[7.5cqw]" strokeWidth={1.75} />
        </span>
      </span>
    </button>
  );
}
