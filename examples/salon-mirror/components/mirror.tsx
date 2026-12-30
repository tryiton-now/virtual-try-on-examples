"use client";

import Image from "next/image";
import { useState } from "react";

import { BrassButton } from "@/components/brass-button";
import { Salon } from "@/components/salon";
import { Shelf } from "@/components/shelf";
import { StreamVideo } from "@/components/stream-video";
import { Writing } from "@/components/writing";
import { FIRST_LOOK_MS, LOOK_VISIBLE_MS, useMirror } from "@/hooks/use-mirror";
import { useSlideshow } from "@/hooks/use-slideshow";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { findColor, findCut, lookId, type Look } from "@/lib/looks";
import { cn } from "@/lib/utils";

/** Who sits in front of the mirror while it waits: public/salon/client-<look>.webp. */
const CLIENTS: Look[] = [
  { cutId: "long-curls", colorId: "copper" },
  { cutId: "french-bob", colorId: "honey" },
  { cutId: "pixie", colorId: "rose" },
  { cutId: "long-waves", colorId: "brunette" },
];

/** The last seconds of a turn are written on the mirror. */
const COUNTDOWN_SECONDS = 10;

export function Mirror() {
  const { state, camera, stream, secondsLeft, look, changing, start, change, stop } = useMirror();
  const [index] = useSlideshow(CLIENTS.length, state === "idle");
  const [before, setBefore] = useState(false);
  const [pickedName, setPickedName] = useState("");
  useWakeLock();

  const idle = state === "idle";
  const live = state === "live";
  const canStart = idle || state === "no-camera" || state === "resting";
  const onMirror = idle ? CLIENTS[index] : look;

  const pick = (next: Partial<Look>) => {
    setBefore(false);
    setPickedName((findCut(next.cutId) ?? findColor(next.colorId))!.name);
    if (live) change(next);
    else void start({ ...onMirror, ...next });
  };

  return (
    <Salon
      glass={
        <>
          {CLIENTS.map((client) => (
            <Image
              key={lookId(client)}
              src={`/salon/client-${lookId(client)}.webp`}
              alt=""
              fill
              preload
              unoptimized
              className={cn("object-cover transition-opacity duration-[1400ms]", (idle || state === "goodbye") && client === CLIENTS[index] ? "opacity-100" : "opacity-0")}
            />
          ))}
          <StreamVideo stream={camera} className={camera ? undefined : "opacity-0"} />
          <StreamVideo stream={stream} className={cn("transition-opacity duration-500", live && !before ? "opacity-100" : "opacity-0")} />

          {/* Tells clients that the video is AI-modified, as the EU AI Act asks for. */}
          {live && (
            <span className="absolute top-[2.6cqh] left-1/2 -translate-x-1/2 text-[1.35cqh] font-medium whitespace-nowrap text-white/90 [text-shadow:0_0_0.6cqh_rgb(0_0_0/0.8)]">
              {before ? "Before" : "AI-modified video"}
            </span>
          )}

          {idle && <Writing text="Tap for a new look" className="bottom-[14.5cqh] text-[6cqh]" />}
          {state === "connecting" && <Writing text={findCut(look.cutId)!.name} waitMs={FIRST_LOOK_MS} className="bottom-[16cqh]" />}
          {live && changing && !before && <Writing key={lookId(look)} text={pickedName} waitMs={LOOK_VISIBLE_MS} className="bottom-[16cqh]" />}
          {live && !changing && secondsLeft <= COUNTDOWN_SECONDS && <Writing text={String(secondsLeft)} className="bottom-[14cqh] text-[13cqh]" />}
          {state === "goodbye" && <Writing text="Gorgeous!" className="bottom-[14cqh] text-[11cqh]" />}
          {state === "no-camera" && (
            <>
              <Writing text="I can't see you" className="bottom-[40cqh] text-[7cqh]" />
              <Writing text={"Allow the camera\nin your browser"} className="bottom-[27cqh] text-center text-[5.4cqh] leading-[0.8] whitespace-pre" />
            </>
          )}
          {state === "resting" && <Writing text="Back soon" className="bottom-[34cqh] text-[11cqh]" />}

          {canStart && <button type="button" aria-label={idle ? "Tap for a new look" : "Try again"} onClick={() => start(onMirror)} className="absolute inset-0 outline-none" />}
        </>
      }
    >
      <Shelf look={onMirror} disabled={!canStart && !live} onPick={pick} />

      {live && (
        <>
          <BrassButton aria-pressed={before} onClick={() => setBefore(!before)} className="left-[calc(50%-25.6cqh)]">
            {before ? "After" : "Before"}
          </BrassButton>
          <BrassButton onClick={stop} className="right-[calc(50%-25.6cqh)]">
            Done
          </BrassButton>
        </>
      )}
    </Salon>
  );
}
