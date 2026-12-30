"use client";

import { useEffect, useRef } from "react";
import { attachStream } from "tryiton-live";

import { cn } from "@/lib/utils";

/** A live stream, flipped like a mirror. `attachStream` also makes it play on iOS. */
export function StreamVideo({ stream, className }: { stream: MediaStream | null; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!video.current || !stream) return;

    return attachStream(video.current, stream);
  }, [stream]);

  return <video ref={video} autoPlay playsInline muted className={cn("absolute inset-0 size-full -scale-x-100 object-cover", className)} />;
}
