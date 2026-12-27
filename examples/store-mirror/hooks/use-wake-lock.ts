"use client";

import { useEffect } from "react";

/** Keep the screen on. The browser drops the lock when the page is hidden, so ask again when it comes back. */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      lock = await navigator.wakeLock?.request("screen").catch(() => undefined); // Best effort: not every browser has it.
    };

    void request();
    document.addEventListener("visibilitychange", request);

    return () => {
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);
}
