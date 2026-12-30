import Image from "next/image";
import type { ReactNode } from "react";

interface SalonProps {
  /** What the glass shows. */
  glass: ReactNode;
  /** What stands on the shelf and hangs on the wall. */
  children: ReactNode;
}

/**
 * The room: a photo of a salon wall with a hole where the mirror glass is. The glass lies behind the photo, so the real
 * brass frame covers its edges. All sizes are in cqh, percent of the photo's height, measured from the middle.
 */
export function Salon({ glass, children }: SalonProps) {
  return (
    <main className="grid h-dvh touch-manipulation place-items-center overflow-hidden bg-[#1c0c0c] select-none">
      <div className="relative h-[min(100dvh,178dvw)] w-screen [container-type:size]">
        <div className="absolute top-[7.6cqh] left-1/2 h-[72.6cqh] w-[45.6cqh] -translate-x-1/2 overflow-hidden rounded-t-full bg-[#120a09]">
          {glass}
          {/* Real glass: darker towards the frame, warm light from the lamps, one soft reflection. */}
          <div className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_0_0_3cqh_0.4cqh_rgb(20_6_2/0.55)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(112deg,transparent_18%,rgb(255_236_214/0.13)_27%,rgb(255_236_214/0.05)_34%,transparent_35%,transparent_39%,rgb(255_236_214/0.07)_40%,transparent_46%)]" />
        </div>

        <Image
          src="/salon/scene.webp"
          alt=""
          width={3168}
          height={1344}
          preload
          unoptimized
          draggable={false}
          className="pointer-events-none absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
        />

        {children}
      </div>
    </main>
  );
}
