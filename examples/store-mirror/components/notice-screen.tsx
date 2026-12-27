import type { LucideIcon } from "lucide-react";

/** A short message in the middle of the mirror. */
export function NoticeScreen({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div role="status" className="absolute inset-0 grid animate-in place-items-center duration-700 fade-in">
      <div className="glass flex flex-col items-center gap-[5cqw] rounded-[10cqw] px-[14cqw] py-[12cqw]">
        <Icon className="size-[14cqw]" strokeWidth={1.25} />
        <p className="text-[7cqw] leading-none font-medium tracking-tight">{text}</p>
      </div>
    </div>
  );
}
