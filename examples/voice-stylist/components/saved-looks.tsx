import Image from "next/image";

export interface SavedLook {
  look: string[];
  photo: string;
}

/** Looks the shopper kept. Tap one to wear it again. */
export function SavedLooks({ looks, onWear }: { looks: SavedLook[]; onWear: (look: string[]) => void }) {
  return (
    <div role="group" aria-label="Saved looks" className="flex flex-col gap-2.5">
      {looks.map(({ look, photo }) => (
        <button
          key={look.join()}
          type="button"
          aria-label="Wear this look again"
          onClick={() => onWear(look)}
          className="glass-dark relative h-28 w-21 animate-in overflow-hidden rounded-3xl outline-none transition duration-500 fade-in zoom-in-50 hover:scale-105 focus-visible:ring-2 focus-visible:ring-white max-sm:h-20 max-sm:w-15 max-sm:rounded-2xl"
        >
          <Image src={photo} alt="" fill unoptimized className="object-cover" />
        </button>
      ))}
    </div>
  );
}
