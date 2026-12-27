import { cn } from "@/lib/utils";

/** Seconds left, as a ring that runs out. */
export function TimeRing({ seconds, total, className }: { seconds: number; total: number; className?: string }) {
  return (
    <div role="timer" aria-label={`${seconds} seconds left`} className={cn("relative grid size-11 place-items-center text-sm font-medium tabular-nums", className)}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="22" cy="22" r="20" pathLength={1} className="fill-none stroke-white/25" strokeWidth="2" />
        <circle
          cx="22"
          cy="22"
          r="20"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - Math.min(1, seconds / total)}
          strokeLinecap="round"
          className="fill-none stroke-white transition-[stroke-dashoffset] duration-1000 ease-linear"
          strokeWidth="2"
        />
      </svg>
      {seconds}
    </div>
  );
}
