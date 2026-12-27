"use client";

import { Heart, LoaderCircle, Undo2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { toast } from "sonner";

import { Atmosphere } from "@/components/atmosphere";
import { Caption } from "@/components/caption";
import { CommandBar } from "@/components/command-bar";
import { Rail } from "@/components/rail";
import { SavedLooks, type SavedLook } from "@/components/saved-looks";
import { StreamVideo } from "@/components/stream-video";
import { TimeRing } from "@/components/time-ring";
import { Button } from "@/components/ui/button";
import { Welcome } from "@/components/welcome";
import { useLiveTryOn } from "@/hooks/use-live-try-on";
import { useSpeech } from "@/hooks/use-speech";
import { useStylist } from "@/hooks/use-stylist";
import { sameLook } from "@/lib/look";
import { takeSnapshot } from "@/lib/snapshot";
import { cn } from "@/lib/utils";

const MAX_SAVED = 3;

const onMessage = (message: string) => void toast(message);

export function VoiceStylist() {
  const stage = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<SavedLook[]>([]);

  const onSave = useCallback((look: string[]) => {
    const photo = stage.current && takeSnapshot(stage.current);
    if (photo) setSaved((looks) => [{ look, photo }, ...looks.filter((other) => !sameLook(other.look, look))].slice(0, MAX_SAVED));
  }, []);

  const { state, camera, stream, time, start, wear, stop } = useLiveTryOn({ onMessage });
  const stylist = useStylist({ wear, onSave, onMessage });
  const speech = useSpeech({ onSentence: stylist.say, onMessage });
  const live = state === "live";
  const { stop: stopListening } = speech;

  // The microphone goes off with the camera, whatever ended the session.
  const open = state !== "idle";
  useEffect(() => {
    if (open) return stopListening;
  }, [open, stopListening]);

  const goLive = () => {
    // In the click, because some browsers only open the microphone from one.
    if (speech.supported) speech.start();
    void start(stylist.look);
  };

  if (state === "idle")
    return (
      <main>
        <Atmosphere />
        <Welcome voice={speech.supported} onStart={goLive} />
      </main>
    );

  return (
    <main ref={stage} className="fixed inset-0 animate-in overflow-hidden bg-neutral-900 text-white duration-500 fade-in">
      <StreamVideo stream={camera} />
      <StreamVideo stream={stream} className={cn("transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")} />
      <div className={cn("absolute inset-0 bg-white/10 backdrop-blur-2xl transition-opacity duration-1000", live && "pointer-events-none opacity-0")} />

      {!live && (
        <div role="status" className="absolute inset-0 grid place-items-center">
          <span className="glass-dark flex h-12 items-center gap-2.5 rounded-full px-5 text-[0.9375rem] font-medium">
            <LoaderCircle className="size-4.5 animate-spin" />
            Connecting
          </span>
        </div>
      )}

      <div className="absolute top-4 left-4 flex flex-col items-start gap-3 sm:top-6 sm:left-6">
        {/* Tells shoppers that the video is AI-modified, as the EU AI Act asks for. */}
        {live && <span className="glass-dark rounded-full px-3 py-1.5 text-xs font-medium">AI-modified video</span>}
        {live && <SavedLooks looks={saved} onWear={stylist.change} />}
      </div>

      <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6">
        {live && (
          <>
            <TimeRing seconds={time.left} total={time.total} className="glass-dark rounded-full" />
            <GlassButton aria-label="Go back" disabled={!stylist.canGoBack} onClick={stylist.goBack}>
              <Undo2 className="size-4.5" />
            </GlassButton>
            <GlassButton aria-label="Save this look" onClick={stylist.save}>
              <Heart className={cn("size-4.5", saved.some(({ look }) => sameLook(look, stylist.look)) && "fill-current")} />
            </GlassButton>
          </>
        )}
        <GlassButton aria-label="Stop" onClick={stop}>
          <X className="size-4.5" />
        </GlassButton>
      </div>

      {live && (
        <>
          <div className="absolute inset-x-0 bottom-0 flex animate-in flex-col items-center gap-3 bg-gradient-to-t from-black/40 to-transparent pt-16 pb-24 duration-700 fade-in lg:right-auto lg:items-start lg:bg-none lg:p-6">
            <Caption said={speech.hearing || stylist.said} reply={speech.hearing ? "" : stylist.reply} thinking={!speech.hearing && stylist.thinking} />
            <CommandBar voice={speech} onSay={stylist.say} />
          </div>
          <div className="absolute inset-x-0 bottom-3 animate-in duration-700 fade-in lg:static">
            <Rail look={stylist.look} onToggle={stylist.toggle} />
          </div>
        </>
      )}
    </main>
  );
}

const GlassButton = ({ className, ...props }: ComponentProps<typeof Button>) => (
  <Button variant="ghost" size="icon" className={cn("glass-dark size-11 rounded-full hover:bg-white/20 hover:text-white disabled:opacity-40", className)} {...props} />
);
