"use client";

import { ArrowUp, Mic, MicOff } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const IDEAS = ["Pick a dress for tonight", "Something casual", "Add a jacket", "Save this look", "Go back"];
const IDEA_MS = 4000;

interface CommandBarProps {
  voice: { supported: boolean; listening: boolean; start: () => void; stop: () => void };
  onSay: (text: string) => void;
}

/** Talk or type. */
export function CommandBar({ voice, onSay }: CommandBarProps) {
  const [text, setText] = useState("");
  const idea = useIdea();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    onSay(text.trim());
    setText("");
  };

  return (
    <form onSubmit={submit} className="glass-dark flex h-14 w-[min(26rem,calc(100vw-2rem))] items-center gap-1 rounded-full p-1.5">
      {voice.supported && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={voice.listening ? "Mute" : "Talk"}
          aria-pressed={voice.listening}
          onClick={voice.listening ? voice.stop : voice.start}
          className={cn("relative size-11 rounded-full hover:bg-white/15 hover:text-white", voice.listening && "bg-white text-neutral-900 hover:bg-white/90 hover:text-neutral-900")}
        >
          {voice.listening && <span aria-hidden className="absolute inset-0 animate-listen rounded-full bg-white" />}
          {voice.listening ? <Mic className="relative size-5" /> : <MicOff className="size-5" />}
        </Button>
      )}
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={300}
        enterKeyHint="send"
        aria-label="Tell the stylist"
        placeholder={idea}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-white/65"
      />
      {text.trim() && (
        <Button type="submit" size="icon" aria-label="Send" className="size-11 animate-in rounded-full bg-white text-neutral-900 fade-in zoom-in-75 hover:bg-white/90">
          <ArrowUp className="size-5" />
        </Button>
      )}
    </form>
  );
}

/** What you can say, one idea at a time. */
function useIdea() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % IDEAS.length), IDEA_MS);

    return () => clearInterval(timer);
  }, []);

  return IDEAS[index];
}
