"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Atmosphere } from "@/components/atmosphere";
import { PhotoDialog } from "@/components/photo-dialog";
import { ProductDock } from "@/components/product-dock";
import { ProductStage, type View } from "@/components/product-stage";
import { Button } from "@/components/ui/button";
import { useTryOn } from "@/hooks/use-try-on";
import { PRODUCTS } from "@/lib/products";

const SIZES = ["XS", "S", "M", "L", "XL"];

export function ProductPage() {
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [size, setSize] = useState("M");
  const [bag, setBag] = useState<string[]>([]);
  const [view, setView] = useState<View>("product");
  const [pickingPhoto, setPickingPhoto] = useState(false);

  const onError = useCallback((message: string) => toast.error(message), []);
  const { photo, tryOns, start } = useTryOn({ onError });

  const product = PRODUCTS.find(({ id }) => id === productId)!;
  const inBag = bag.includes(product.id);

  const tryOn = (withPhoto: string) => {
    setPickingPhoto(false);
    setView("you");
    void start(product.id, withPhoto);
  };

  return (
    <main className="relative flex min-h-dvh flex-col lg:h-dvh lg:items-center lg:justify-center">
      <Atmosphere images={PRODUCTS.map(({ image }) => image)} active={product.image} />

      <div className="glass fixed top-4 right-4 z-20 flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium tabular-nums lg:top-6 lg:right-6" aria-label={`${bag.length} items in your bag`}>
        <ShoppingBag className="size-4.5" />
        {bag.length}
      </div>

      <div className="contents lg:relative lg:block">
        <ProductStage
          product={product}
          photo={photo}
          tryOn={tryOns[product.id]}
          view={view}
          onViewChange={setView}
          onTryOn={() => (photo ? tryOn(photo) : setPickingPhoto(true))}
          onChangePhoto={() => setPickingPhoto(true)}
          className="h-[62dvh] w-full max-lg:shadow-none lg:aspect-3/4 lg:h-[min(84dvh,56rem)] lg:w-auto lg:rounded-[2.5rem]"
        />

        <ProductDock
          products={PRODUCTS}
          activeId={product.id}
          onSelect={setProductId}
          className="glass absolute top-1/2 -left-9 hidden -translate-y-1/2 flex-col rounded-[1.75rem] p-1.5 lg:flex"
        />

        <section className="glass relative z-10 mx-3 -mt-12 mb-3 flex flex-1 flex-col justify-between gap-5 rounded-[2rem] p-5 lg:absolute lg:top-1/2 lg:left-[calc(100%-4.5rem)] lg:m-0 lg:w-80 lg:-translate-y-1/2 lg:p-7">
          <div className="flex items-baseline justify-between gap-4 lg:flex-col lg:gap-1.5">
            <h1 className="text-2xl font-medium tracking-tight text-balance lg:text-3xl">{product.name}</h1>
            <p className="text-lg text-foreground/60 tabular-nums">${product.price}</p>
          </div>

          <ProductDock products={PRODUCTS} activeId={product.id} onSelect={setProductId} className="justify-between lg:hidden" />

          <div role="radiogroup" aria-label="Size" className="flex justify-between">
            {SIZES.map((option) => (
              <label
                key={option}
                className="grid size-11 cursor-pointer place-items-center rounded-full text-sm font-medium transition hover:bg-white/60 has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-foreground"
              >
                <input type="radio" name="size" value={option} checked={size === option} onChange={() => setSize(option)} className="sr-only" />
                {option}
              </label>
            ))}
          </div>

          <Button
            onClick={() => setBag((items) => (inBag ? items.filter((id) => id !== product.id) : [...items, product.id]))}
            className="h-13 rounded-full text-[0.9375rem]"
          >
            {inBag ? <Check /> : <ShoppingBag />}
            {inBag ? "In your bag" : "Add to bag"}
          </Button>
        </section>
      </div>

      <PhotoDialog open={pickingPhoto} onOpenChange={setPickingPhoto} onPhoto={tryOn} />
    </main>
  );
}
