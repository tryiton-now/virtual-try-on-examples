import Image from "next/image";

import { imageOf } from "@/lib/products";
import { cn } from "@/lib/utils";

const COLORS = [
  { id: "cobalt-knit", className: "-top-1/4 -left-1/5" },
  { id: "red-dress", className: "-right-1/6 -bottom-1/3" },
  { id: "camel-blazer", className: "-top-1/3 right-0" },
  { id: "emerald-skirt", className: "-bottom-2/5 left-0" },
];

/** A few pieces, blurred until only their colors are left. This is what the glass picks up. */
export function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      {COLORS.map(({ id, className }) => (
        <div key={id} className={cn("absolute size-[70vmax] overflow-hidden rounded-full opacity-45 blur-[90px] saturate-150", className)}>
          <Image src={imageOf(id)} alt="" fill sizes="128px" className="scale-[2.6] object-cover" />
        </div>
      ))}
    </div>
  );
}
