"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, TICK_MS);
  return () => clearInterval(id);
}

// The current time for countdowns, updated every 30 seconds. Null while
// rendering on the server, where "now" would be stale by the time it shows.
export function useNow() {
  return useSyncExternalStore(
    subscribe,
    // Rounded to the tick, so the value is stable between ticks.
    () => Math.floor(Date.now() / TICK_MS) * TICK_MS,
    () => null,
  );
}
