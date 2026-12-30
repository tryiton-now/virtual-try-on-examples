"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { connectLiveTryOn, preloadLive, type LiveTryOnSession } from "tryiton-live";

import { openPortraitCamera } from "@/lib/camera";
import { API_BASE_URL, loadReferences, startSession } from "@/lib/live-api";
import { COLORS, CUTS, lookId, lookPrompt, type Look } from "@/lib/looks";

/**
 * idle: waiting for a client. connecting: also while a dropped stream restarts. goodbye: the turn is over.
 * no-camera: the camera is blocked or missing, until someone fixes it or taps. resting: it can't connect right now. Goes
 * back to idle later, or when someone taps.
 */
export type MirrorState = "idle" | "connecting" | "live" | "goodbye" | "no-camera" | "resting";

const GOODBYE_MS = 4000;
const REST_MS = 5 * 60 * 1000;
/** The API takes one prompt every 2 seconds. */
const PROMPT_GAP_MS = 2100;
/** How long a new look takes to show up in the video. Measured: the stream doesn't report it. */
export const LOOK_VISIBLE_MS = 4300;
/** How long the first look takes, from tap to video. */
export const FIRST_LOOK_MS = 8000;

const FIRST_LOOK: Look = { cutId: CUTS[0].id, colorId: COLORS[0].id };

const stopCamera = (camera: MediaStream) => camera.getTracks().forEach((track) => track.stop());
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Runs a mirror nobody watches: one session per client, restarts on its own, and always returns to idle. */
export function useMirror() {
  const [state, setState] = useState<MirrorState>("idle");
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [look, setLook] = useState(FIRST_LOOK);
  const [changing, setChanging] = useState(false);
  const session = useRef<LiveTryOnSession | null>(null);
  const turn = useRef<AbortController | null>(null);
  const references = useRef<Record<string, string>>({});
  // The look the client picked last, and the one on the stream. A restart comes back with the picked one.
  const picked = useRef(FIRST_LOOK);
  const shown = useRef(FIRST_LOOK);
  const lastPromptAt = useRef(0);
  const sending = useRef(false);
  const visibleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    preloadLive({ apiBaseUrl: API_BASE_URL });
    loadReferences().catch(console.error); // Uploads the photos early. Asked for again when a client starts.

    return () => turn.current?.abort();
  }, []);

  useEffect(() => () => void (camera && stopCamera(camera)), [camera]);

  // Goodbye and resting are passing states.
  useEffect(() => {
    if (state !== "goodbye" && state !== "resting") return;
    const timer = setTimeout(() => setState("idle"), state === "goodbye" ? GOODBYE_MS : REST_MS);

    return () => clearTimeout(timer);
  }, [state]);

  // Someone allowed the camera in the browser: ready again, without a tap. Browsers that can't tell wait for the tap.
  useEffect(() => {
    if (state !== "no-camera") return;
    const listening = new AbortController();
    navigator.permissions
      ?.query({ name: "camera" })
      .then((permission) => permission.addEventListener("change", () => permission.state !== "denied" && setState("idle"), { signal: listening.signal }))
      .catch(() => {});

    return () => listening.abort();
  }, [state]);

  const finish = useCallback((next: "goodbye" | "no-camera" | "resting") => {
    turn.current?.abort(); // Ends the session, and cancels a restart that is waiting.
    turn.current = null;
    session.current = null;
    clearTimeout(visibleTimer.current);
    setChanging(false);
    setCamera(null);
    setStream(null);
    setState(next);
  }, []);

  /** Sends the picked look to the stream. Taps that come in while it works are merged: only the last one is sent. */
  const sendPicked = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    clearTimeout(visibleTimer.current);
    setChanging(true);

    try {
      while (session.current && picked.current !== shown.current) {
        await sleep(lastPromptAt.current + PROMPT_GAP_MS - Date.now());
        const live = session.current;
        const next = picked.current;
        if (!live) break;

        lastPromptAt.current = Date.now();
        await live.setPrompt(lookPrompt(next), [references.current[lookId(next)]]);
        shown.current = next;
      }
    } catch (error) {
      console.error(error); // The client still sees the last look, and can tap again.
      if (session.current) setLook((picked.current = shown.current));
    } finally {
      sending.current = false;
      visibleTimer.current = setTimeout(() => setChanging(false), lastPromptAt.current + LOOK_VISIBLE_MS - Date.now());
    }
  }, []);

  /** Change the cut or the color on the running stream. Free, and without a reconnect. */
  const change = useCallback(
    (next: Partial<Look>) => {
      setLook((picked.current = { ...picked.current, ...next }));
      void sendPicked();
    },
    [sendPicked],
  );

  const start = useCallback(
    async (first: Look) => {
      const current = new AbortController();
      const { signal } = current;
      turn.current = current;
      setLook((picked.current = first));
      setState("connecting");

      // Each session starts with the look that is picked at that moment.
      const getStart = () => {
        shown.current = picked.current;
        lastPromptAt.current = Date.now();

        return startSession(picked.current);
      };

      try {
        // Camera first: a session holds a credit from the moment it starts.
        const nextCamera = await openPortraitCamera().catch(console.warn);
        if (!nextCamera) return signal.aborted ? undefined : finish("no-camera");
        if (signal.aborted) return stopCamera(nextCamera);
        setCamera(nextCamera);

        references.current = await loadReferences();
        const response = await getStart();
        const onLive = (live: LiveTryOnSession) => {
          session.current = live;
          setSecondsLeft(live.secondsLeft);
          setState("live");
        };

        await connectLiveTryOn(response, {
          camera: nextCamera,
          apiBaseUrl: API_BASE_URL,
          onStream: (next) => !signal.aborted && setStream(next),
          onSecondsLeft: (left) => !signal.aborted && setSecondsLeft(left),
          onEnd: ({ reason }) => {
            if (signal.aborted) return;
            session.current = null;
            if (reason === "out_of_credits" || reason === "budget") finish("resting");
            else if (reason !== "error" && reason !== "stale") finish("goodbye"); // The others restart.
          },
          autoRestart: {
            getStart,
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

  const stop = useCallback(() => finish("goodbye"), [finish]);

  return { state, camera, stream, secondsLeft, look, changing, start, change, stop };
}
