"use client";

import { CloudOff, Heart } from "lucide-react";

import { Atmosphere } from "@/components/atmosphere";
import { AttractScreen } from "@/components/attract-screen";
import { MirrorStage } from "@/components/mirror-stage";
import { NoticeScreen } from "@/components/notice-screen";
import { useMirror } from "@/hooks/use-mirror";
import { useSlideshow } from "@/hooks/use-slideshow";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { PRODUCTS } from "@/lib/products";

export function Mirror() {
  const { state, camera, stream, time, start, switchTo, stop } = useMirror();
  const [index, setIndex] = useSlideshow(PRODUCTS.length, state === "idle");
  useWakeLock();

  const product = PRODUCTS[index];

  return (
    <main className="grid h-dvh touch-manipulation place-items-center overflow-hidden select-none">
      <Atmosphere images={PRODUCTS.map(({ image }) => image)} active={product.image} />

      {/* Fills a portrait screen. On a landscape one, it shows a portrait preview. Sizes are in cqw, so it scales. */}
      <div className="@container relative h-full w-full overflow-hidden landscape:aspect-9/16 landscape:w-auto">
        {state === "idle" && <AttractScreen products={PRODUCTS} active={product} onStart={() => start(product.id)} />}

        {(state === "connecting" || state === "live") && (
          <MirrorStage
            live={state === "live"}
            camera={camera}
            stream={stream}
            time={time}
            products={PRODUCTS}
            activeId={product.id}
            onSelect={(id) => {
              setIndex(PRODUCTS.findIndex((item) => item.id === id));
              void switchTo(id);
            }}
            onDone={stop}
          />
        )}

        {state === "goodbye" && <NoticeScreen icon={Heart} text="Looks great" />}
        {state === "resting" && <NoticeScreen icon={CloudOff} text="Back soon" />}
      </div>
    </main>
  );
}
