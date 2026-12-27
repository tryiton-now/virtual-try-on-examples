"use client";

import { useCallback, useRef, useState } from "react";

const POLL_INTERVAL_MS = 2000;
const TIMEOUT_MS = 3 * 60 * 1000;

export type TryOn = { status: "working" } | { status: "done"; image: string };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Something went wrong.");

  return body;
}

async function runTryOn(photo: string, productId: string) {
  const { jobId } = await request<{ jobId: string }>("/api/try-on", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ photo, productId }),
  });

  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    await wait(POLL_INTERVAL_MS);
    const job = await request<{ status: string; image: string | null }>(`/api/try-on/${jobId}`);
    if (job.status === "completed" && job.image) return job.image;
    if (job.status === "failed") throw new Error("That didn't work. Try another photo.");
  }

  throw new Error("This is taking too long. Please try again.");
}

/** One photo, and the try-on of every product the shopper asked for with it. */
export function useTryOn({ onError }: { onError: (message: string) => void }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [tryOns, setTryOns] = useState<Record<string, TryOn>>({});
  // Results of an old photo must not show up after the shopper picked a new one.
  const currentPhoto = useRef<string | null>(null);

  const start = useCallback(
    async (productId: string, withPhoto: string) => {
      if (currentPhoto.current !== withPhoto) {
        currentPhoto.current = withPhoto;
        setPhoto(withPhoto);
        setTryOns({});
      }
      setTryOns((all) => ({ ...all, [productId]: { status: "working" } }));

      try {
        const image = await runTryOn(withPhoto, productId);
        if (currentPhoto.current === withPhoto) setTryOns((all) => ({ ...all, [productId]: { status: "done", image } }));
      } catch (error) {
        if (currentPhoto.current !== withPhoto) return;
        setTryOns((all) => Object.fromEntries(Object.entries(all).filter(([id]) => id !== productId)));
        onError(error instanceof Error ? error.message : "Something went wrong.");
      }
    },
    [onError],
  );

  return { photo, tryOns, start };
}
