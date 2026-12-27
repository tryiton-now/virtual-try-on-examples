"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { connectLiveTryOn, openCamera, preloadLive, type LiveTryOnSession } from "tryiton-live";

import { API_BASE_URL, loadGarments, startSession } from "@/lib/live-api";

/**
 * idle: waiting for a shopper. connecting: also while a dropped stream restarts. goodbye: the turn is over.
 * resting: it can't connect right now, and tries again later.
 */
export type MirrorState = "idle" | "connecting" | "live" | "goodbye" | "resting";

const GOODBYE_MS = 4000;
const REST_MS = 5 * 60 * 1000;

const stopCamera = (camera: MediaStream) => camera.getTracks().forEach((track) => track.stop());

/** Runs a mirror nobody watches: one session per shopper, restarts on its own, and always returns to idle. */
export function useMirror() {
  const [state, setState] = useState<MirrorState>("idle");
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [time, setTime] = useState({ left: 0, total: 1 });
  const session = useRef<LiveTryOnSession | null>(null);
  const turn = useRef<AbortController | null>(null);
  // The garment on screen, so a restart comes back with the same one.
  const garment = useRef("");

  useEffect(() => {
    preloadLive({ apiBaseUrl: API_BASE_URL });
    loadGarments().catch(console.error); // Tried again when a shopper starts.

    return () => turn.current?.abort();
  }, []);

  useEffect(() => () => void (camera && stopCamera(camera)), [camera]);

  // Goodbye and resting are passing states.
  useEffect(() => {
    if (state !== "goodbye" && state !== "resting") return;
    const timer = setTimeout(() => setState("idle"), state === "goodbye" ? GOODBYE_MS : REST_MS);

    return () => clearTimeout(timer);
  }, [state]);

  const finish = useCallback((next: "goodbye" | "resting") => {
    turn.current?.abort(); // Ends the session, and cancels a restart that is waiting.
    turn.current = null;
    session.current = null;
    setCamera(null);
    setStream(null);
    setState(next);
  }, []);

  const start = useCallback(
    async (productId: string) => {
      const current = new AbortController();
      const { signal } = current;
      turn.current = current;
      garment.current = productId;
      setState("connecting");

      try {
        // Camera first: a session holds a credit from the moment it starts.
        const nextCamera = await openCamera();
        if (signal.aborted) return stopCamera(nextCamera);
        setCamera(nextCamera);

        const response = await startSession(productId);
        const onLive = (live: LiveTryOnSession) => {
          session.current = live;
          setTime({ left: live.secondsLeft, total: response.maxSeconds });
          setState("live");
        };

        await connectLiveTryOn(response, {
          camera: nextCamera,
          apiBaseUrl: API_BASE_URL,
          onStream: (next) => !signal.aborted && setStream(next),
          onSecondsLeft: (left) => !signal.aborted && setTime({ left, total: response.maxSeconds }),
          onEnd: ({ reason }) => {
            if (signal.aborted) return;
            if (reason === "out_of_credits" || reason === "budget") finish("resting");
            else if (reason !== "error" && reason !== "stale") finish("goodbye"); // The others restart.
          },
          autoRestart: {
            getStart: () => startSession(garment.current),
            signal,
            onRestarting: () => setState("connecting"),
            onRestarted: onLive,
            onGiveUp: () => finish("resting"),
          },
        }).then(onLive, (error) => {
          // A stream that didn't connect restarts by itself. A missing camera doesn't.
          if (error?.code?.startsWith("camera_")) throw error;
        });
      } catch (error) {
        if (signal.aborted) return;
        console.error(error);
        finish("resting");
      }
    },
    [finish],
  );

  /** Change the garment on the running stream. Free, and without a reconnect. */
  const switchTo = useCallback(async (productId: string) => {
    garment.current = productId;
    try {
      await session.current?.switchGarment((await loadGarments())[productId]);
    } catch (error) {
      console.error(error); // The shopper still sees the last garment, and can tap again.
    }
  }, []);

  const stop = useCallback(() => finish("goodbye"), [finish]);

  return { state, camera, stream, time, start, switchTo, stop };
}
