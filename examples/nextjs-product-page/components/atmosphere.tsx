import Image from "next/image";

import { cn } from "@/lib/utils";

/** The current photo, blurred until only its colors are left. This is what the glass picks up. */
export function Atmosphere({ images, active }: { images: string[]; active: string }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      {images.map((image) => (
        <Image
          key={image}
          src={image}
          alt=""
          fill
          sizes="256px"
          className={cn(
            "scale-150 object-cover blur-[90px] saturate-200 transition-opacity duration-1000",
            image === active ? "opacity-70" : "opacity-0",
          )}
        />
      ))}
      <div className="absolute inset-0 bg-white/35" />
    </div>
  );
}
