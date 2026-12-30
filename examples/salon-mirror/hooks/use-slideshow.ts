"use client";

import { useEffect, useState } from "react";

/** The index of the current slide, moving on while it plays. */
export function useSlideshow(length: number, playing: boolean, intervalMs = 4500) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % length), intervalMs);

    return () => clearInterval(timer);
  }, [length, playing, intervalMs]);

  return [index, setIndex] as const;
}
