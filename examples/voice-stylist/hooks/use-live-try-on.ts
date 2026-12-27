"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { connectLiveTryOn, openCamera, preloadLive, type LiveTryOnSession } from "tryiton-live";

import { API_BASE_URL, loadLook, startSession } from "@/lib/live-api";
import { STARTER_LOOK } from "@/lib/look";

export type LiveState = "idle" | "connecting" | "live";

const messageOf = (error: unknown) => {
  const code = (error as { code?: string } | null)?.code;
  if (code === "camera_denied") return "Allow the camera to try it on.";
  if (code === "camera_unavailable") return "We can't find a camera.";
  if (code === "connect_failed") return "Couldn't connect. Please try again.";

  return error instanceof Error ? error.message : "Something went wrong.";
};

const END_MESSAGES: Record<string, string> = {
  time_limit: "Time's up. Start again any time.",
  out_of_credits: "Out of credits.",
  error: "The connection dropped. Please try again.",
};

/** One live session at a time: camera, stream, look changes and the end. */
export function useLiveTryOn({ onMessage }: { onMessage: (message: string) => void }) {
  const [state, setState] = useState<LiveState>("idle");
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [time, setTime] = useState({ left: 0, total: 1 });
  const session = useRef<LiveTryOnSession | null>(null);
  // Goes up on every start and stop, so callbacks of an old session are ignored.
  const run = useRef(0);
  const lastWear = useRef(0);

  useEffect(() => {
    preloadLive({ apiBaseUrl: API_BASE_URL });
    // Prepares the wardrobe before the shopper goes live.
    loadLook(STARTER_LOOK).catch((error) => onMessage(messageOf(error)));
  }, [onMessage]);

  const reset = useCallback(() => {
    run.current += 1;
    session.current = null;
    setState("idle");
    setStream(null);
    setCamera(null);
  }, []);

  // The camera light goes off as soon as the camera is no longer on screen.
  useEffect(() => () => camera?.getTracks().forEach((track) => track.stop()), [camera]);
  useEffect(() => () => void session.current?.end(), []);

  const start = useCallback(
    async (look: string[]) => {
      const current = ++run.current;
      const isCurrent = () => run.current === current;
      setState("connecting");

      try {
        // Camera first: a session holds a credit from the moment it starts.
        const nextCamera = await openCamera();
        if (!isCurrent()) return nextCamera.getTracks().forEach((track) => track.stop());
        setCamera(nextCamera);

        const response = await startSession(look);
        const live = await connectLiveTryOn(response, {
          camera: nextCamera,
          apiBaseUrl: API_BASE_URL,
          onStream: (next) => isCurrent() && setStream(next),
          onSecondsLeft: (left) => isCurrent() && setTime({ left, total: response.maxSeconds }),
          onEnd: ({ reason }) => {
            // Before it was live, the rejection below reports the error.
            if (!isCurrent() || !session.current) return;
            if (END_MESSAGES[reason]) onMessage(END_MESSAGES[reason]);
            reset();
          },
        });

        // The shopper left while it connected.
        if (!isCurrent()) return void live.end();
        session.current = live;
        setTime({ left: live.secondsLeft, total: response.maxSeconds });
        setState("live");
      } catch (error) {
        if (!isCurrent()) return;
        onMessage(messageOf(error));
        reset();
      }
    },
    [onMessage, reset],
  );

  /** Change the look on the running stream. Free, and without a reconnect. False if it couldn't. */
  const wear = useCallback(
    async (look: string[]) => {
      const request = ++lastWear.current;

      try {
        const garmentId = await loadLook(look);
        // The shopper already asked for something else.
        if (request === lastWear.current) await session.current?.switchGarment(garmentId);

        return true;
      } catch (error) {
        onMessage(messageOf(error));
        return false;
      }
    },
    [onMessage],
  );

  const stop = useCallback(() => {
    void session.current?.end();
    reset();
  }, [reset]);

  return { state, camera, stream, time, start, wear, stop };
}
