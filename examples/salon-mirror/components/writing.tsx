import { cn } from "@/lib/utils";

interface WritingProps {
  text: string;
  /** Draws a line under the text that takes this long. For things the client waits for. */
  waitMs?: number;
  className?: string;
}

/** Chalk marker on the mirror, as salons do it. */
export function Writing({ text, waitMs, className }: WritingProps) {
  return (
    <span
      role="status"
      className={cn(
        "pointer-events-none absolute left-1/2 -translate-x-1/2 -rotate-3 animate-in font-marker text-[8.4cqh] leading-none whitespace-nowrap text-white/95 duration-500 fade-in [text-shadow:0_0_0.3cqh_rgb(255_255_255/0.5),0.2cqh_0.35cqh_0.5cqh_rgb(0_0_0/0.45)]",
        className,
      )}
    >
      {text}
      {waitMs && (
        <svg key={text} viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden className="absolute top-full left-0 mt-[0.6cqh] h-[1.2cqh] w-full overflow-visible">
          <path
            d="M2 8 C 40 3, 78 10, 118 5 S 180 4, 198 7"
            pathLength={1}
            strokeDasharray={1}
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ animationDuration: `${waitMs}ms` }}
            className="animate-draw fill-none stroke-white/90"
          />
        </svg>
      )}
    </span>
  );
}
