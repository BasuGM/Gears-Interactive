"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const snapshot = () => !window.matchMedia(query).matches;
const serverSnapshot = () => false;

function subscribe(notify: () => void) {
  const preference = window.matchMedia(query);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

export function useAutoplay() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
