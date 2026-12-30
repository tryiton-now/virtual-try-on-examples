import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** A round brass push button on the wall, with its label engraved. */
export function BrassButton({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "absolute top-[88cqh] grid size-[9.6cqh] animate-in place-items-center rounded-full bg-[url(/salon/button.webp)] bg-cover text-[1.4cqh] font-semibold tracking-[0.04em] text-[#3b2a10] uppercase shadow-[0_0.6cqh_1.2cqh_rgb(0_0_0/0.65)] outline-none duration-700 fade-in [text-shadow:0_0.12cqh_0_rgb(255_240_200/0.65)] focus-visible:brightness-125 active:scale-[0.96] active:brightness-90",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
