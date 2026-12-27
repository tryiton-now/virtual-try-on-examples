"use client";

import { useCallback, useRef, useState } from "react";

import { askStylist } from "@/lib/live-api";
import { sameLook, STARTER_LOOK, togglePiece } from "@/lib/look";

const REMEMBERED = 6;

interface StylistOptions {
  /** Put the look on the stream. False if it couldn't. */
  wear: (look: string[]) => Promise<boolean>;
  onSave: (look: string[]) => void;
  onMessage: (message: string) => void;
}

/** The conversation: what is worn, what was worn before, and who said what. */
export function useStylist({ wear, onSave, onMessage }: StylistOptions) {
  const [look, setLook] = useState(STARTER_LOOK);
  const [said, setSaid] = useState("");
  const [reply, setReply] = useState("");
  const [thinking, setThinking] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  // The same as the state, for sentences that are answered after the render they came from.
  const worn = useRef(STARTER_LOOK);
  const past = useRef<string[][]>([]);
  const before = useRef<string[]>([]);
  const queue = useRef(Promise.resolve());

  const show = useCallback(
    async (next: string[]) => {
      const previous = worn.current;
      worn.current = next;
      setLook(next);

      // Not on the stream, so don't show it as worn, unless something else is by now.
      if (!(await wear(next)) && worn.current === next) {
        worn.current = previous;
        setLook(previous);
      }
    },
    [wear],
  );

  const change = useCallback(
    (next: string[]) => {
      if (sameLook(next, worn.current)) return;
      past.current.push(worn.current);
      setCanGoBack(true);
      void show(next);
    },
    [show],
  );

  const goBack = useCallback(() => {
    const previous = past.current.pop();
    setCanGoBack(past.current.length > 0);
    if (previous) void show(previous);
  }, [show]);

  const save = useCallback(() => onSave(worn.current), [onSave]);

  const answer = useCallback(
    async (text: string) => {
      setSaid(text);
      setReply("");
      setThinking(true);

      try {
        const result = await askStylist({ said: text, wearing: worn.current, before: before.current });
        before.current = [...before.current, text].slice(-REMEMBERED);
        setReply(result.reply);
        if (result.action === "wear" && result.look) change(result.look);
        if (result.action === "undo") goBack();
        if (result.action === "save") save();
      } catch (error) {
        onMessage(error instanceof Error ? error.message : "Something went wrong.");
      } finally {
        setThinking(false);
      }
    },
    [change, goBack, onMessage, save],
  );

  /** One sentence at a time, so each one builds on the look the last one led to. */
  const say = useCallback(
    (text: string) => {
      queue.current = queue.current.then(() => answer(text));
    },
    [answer],
  );

  const toggle = useCallback((id: string) => change(togglePiece(worn.current, id)), [change]);

  return { look, said, reply, thinking, canGoBack, say, toggle, change, goBack, save };
}
