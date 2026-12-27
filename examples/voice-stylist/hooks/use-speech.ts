"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** The part of the browser's speech recognition used here. TypeScript doesn't ship it. */
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}

type RecognitionWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

const recognitionClass = () => (window as RecognitionWindow).SpeechRecognition ?? (window as RecognitionWindow).webkitSpeechRecognition;

const ERRORS: Record<string, string> = {
  "not-allowed": "Allow the microphone to talk to the mirror.",
  "service-not-allowed": "Voice is off in this browser. You can type instead.",
  "audio-capture": "We can't find a microphone. You can type instead.",
  network: "Voice isn't available right now. You can type instead.",
};

const RESTART_MS = 250;

/** Listens until told to stop. `hearing` is the sentence so far, `onSentence` gets it when it's finished. */
export function useSpeech({ onSentence, onMessage }: { onSentence: (text: string) => void; onMessage: (message: string) => void }) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => Boolean(recognitionClass()),
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [hearing, setHearing] = useState("");
  const recognition = useRef<Recognition | null>(null);

  const stop = useCallback(() => {
    const current = recognition.current;
    recognition.current = null;
    current?.abort();
    setListening(false);
    setHearing("");
  }, []);

  const start = useCallback(() => {
    const Recognizer = recognitionClass();
    if (!Recognizer || recognition.current) return;

    const next = new Recognizer();
    next.lang = navigator.language || "en-US";
    next.continuous = true;
    next.interimResults = true;
    next.onresult = ({ resultIndex, results }) => {
      let unfinished = "";
      for (let i = resultIndex; i < results.length; i += 1) {
        const text = results[i][0].transcript.trim();
        if (!results[i].isFinal) unfinished += `${text} `;
        else if (text) onSentence(text);
      }
      setHearing(unfinished.trim());
    };
    next.onerror = ({ error }) => {
      // Anything else, such as silence, just ends it, and it starts again below.
      if (!ERRORS[error] || recognition.current !== next) return;
      onMessage(ERRORS[error]);
      stop();
    };
    // Browsers end it after a while. Keep listening until the shopper turns it off.
    next.onend = () => setTimeout(() => recognition.current === next && next.start(), RESTART_MS);

    recognition.current = next;
    next.start();
    setListening(true);
  }, [onMessage, onSentence, stop]);

  useEffect(() => () => recognition.current?.abort(), []);

  return { supported, listening, hearing, start, stop };
}
