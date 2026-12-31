"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onTick: () => void) => {
  const timer = setInterval(onTick, 250);
  return () => clearInterval(timer);
};
const currentSecond = () => Math.floor(Date.now() / 1000);

/** The current time to the second. Null while the server renders, so the two never disagree. */
export function useNow(): Date | null {
  const second = useSyncExternalStore(subscribe, currentSecond, () => 0);
  return second === 0 ? null : new Date(second * 1000);
}
