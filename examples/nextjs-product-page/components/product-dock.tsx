import Image from "next/image";

import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

interface ProductDockProps {
  products: Product[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function ProductDock({ products, activeId, onSelect, className }: ProductDockProps) {
  return (
    <div role="group" aria-label="Products" className={cn("flex gap-1.5", className)}>
      {products.map((product) => (
        <button
          key={product.id}
          type="button"
          aria-label={product.name}
          aria-pressed={product.id === activeId}
          onClick={() => onSelect(product.id)}
          className="relative h-18 w-14 overflow-hidden rounded-[1.375rem] opacity-65 outline-none transition duration-300 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-foreground aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-foreground"
        >
          <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />
        </button>
      ))}
    </div>
  );
}
