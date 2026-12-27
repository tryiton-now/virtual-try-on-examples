"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Atmosphere } from "@/components/atmosphere";
import { LiveStage } from "@/components/live-stage";
import { Wardrobe } from "@/components/wardrobe";
import { useLiveTryOn } from "@/hooks/use-live-try-on";
import { PRODUCTS } from "@/lib/products";

export function LiveTryOn() {
  const [productId, setProductId] = useState(PRODUCTS[1].id);
  const onMessage = useCallback((message: string) => toast(message), []);
  const { state, camera, stream, time, start, switchTo, stop } = useLiveTryOn({ onMessage });

  const product = PRODUCTS.find(({ id }) => id === productId)!;

  return (
    <main className="grid min-h-dvh place-items-center">
      <Atmosphere images={PRODUCTS.map(({ image }) => image)} active={product.image} />

      {state === "idle" ? (
        <Wardrobe products={PRODUCTS} activeId={productId} onSelect={setProductId} onStart={() => start(productId)} />
      ) : (
        <LiveStage
          state={state}
          camera={camera}
          stream={stream}
          time={time}
          products={PRODUCTS}
          activeId={productId}
          onSelect={(id) => {
            setProductId(id);
            void switchTo(id);
          }}
          onClose={stop}
        />
      )}
    </main>
  );
}
