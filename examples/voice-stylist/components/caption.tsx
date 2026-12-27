import { cn } from "@/lib/utils";

interface CaptionProps {
  said: string;
  reply: string;
  thinking: boolean;
}

/** What the shopper said, then what the stylist did about it. */
export function Caption({ said, reply, thinking }: CaptionProps) {
  if (!said) return null;

  return (
    // A finished answer fades out after a while, so it doesn't stay in front of the shopper.
    <div key={reply} className={cn("glass-dark flex max-w-[min(26rem,calc(100vw-2rem))] flex-col gap-1 rounded-[1.75rem] px-6 py-3.5 max-lg:items-center max-lg:text-center", reply && "animate-linger")}>
      <p className="text-sm text-balance text-white/70">{said}</p>
      <p role="status" className="text-lg leading-snug font-medium text-balance empty:hidden">
        {thinking ? <Dots /> : reply}
      </p>
    </div>
  );
}

const Dots = () => (
  <span aria-label="Thinking" className="flex h-[1.375em] items-center gap-1.5">
    {[0, 1, 2].map((i) => (
      <span key={i} className="size-1.5 animate-pulse rounded-full bg-white" style={{ animationDelay: `${i * 180}ms` }} />
    ))}
  </span>
);
