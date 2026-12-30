import Image from "next/image";

import { COLORS, CUTS, lookImage, type Look } from "@/lib/looks";

interface ShelfProps {
  look: Look;
  disabled: boolean;
  onPick: (next: Partial<Look>) => void;
}

/** How each print leans, so they look put there by hand. */
const TILTS = [-2.2, 1.4, -0.8, 1.9, -1.6, 1.1];

/** The haircuts as prints on the shelf, in the picked color. The colors as real hair on hooks under it. */
export function Shelf({ look, disabled, onPick }: ShelfProps) {
  return (
    <>
      <div role="group" aria-label="Haircuts" className="absolute top-[70.6cqh] left-1/2 flex -translate-x-1/2 gap-[1.1cqh]">
        {CUTS.map((cut, index) => (
          <button
            key={cut.id}
            type="button"
            disabled={disabled}
            aria-label={cut.name}
            aria-pressed={cut.id === look.cutId}
            onClick={() => onPick({ cutId: cut.id })}
            style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
            className="relative h-[11.9cqh] w-[8cqh] origin-bottom bg-[#f4efe8] p-[0.45cqh] pb-[1.3cqh] shadow-[0_0.2cqh_0.3cqh_rgb(0_0_0/0.5),0_0.9cqh_1.4cqh_-0.2cqh_rgb(0_0_0/0.65)] brightness-[0.86] outline-none transition duration-300 focus-visible:brightness-110 aria-pressed:-translate-y-[1.8cqh] aria-pressed:scale-110 aria-pressed:brightness-105"
          >
            <span className="relative block size-full overflow-hidden">
              <Image src={lookImage({ ...look, cutId: cut.id })} alt="" fill sizes="20vh" draggable={false} className="object-cover" />
            </span>
          </button>
        ))}
      </div>

      <div role="group" aria-label="Colors" className="absolute top-[86cqh] left-1/2 flex -translate-x-1/2">
        {COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            disabled={disabled}
            aria-label={color.name}
            aria-pressed={color.id === look.colorId}
            onClick={() => onPick({ colorId: color.id })}
            className="group grid h-[14cqh] w-[6.6cqh] origin-top place-items-start justify-center outline-none hover:animate-sway"
          >
            <Image
              src={`/salon/hair-${color.id}.webp`}
              alt=""
              width={220}
              height={742}
              unoptimized
              draggable={false}
              className="h-[11.6cqh] w-auto brightness-[0.8] drop-shadow-[0.4cqh_0.6cqh_0.5cqh_rgb(0_0_0/0.6)] transition-[height,filter] duration-300 group-focus-visible:brightness-110 group-aria-pressed:h-[13.6cqh] group-aria-pressed:brightness-110"
            />
          </button>
        ))}
      </div>
    </>
  );
}
