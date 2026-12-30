"use client";

import { useSyncExternalStore } from "react";

// kept outside react so the lights stay off between the writing page and its posts
let lightsOff = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const toggleLights = () => {
  lightsOff = !lightsOff;
  listeners.forEach((listener) => listener());
};

export const useLightsOff = () =>
  useSyncExternalStore(
    subscribe,
    () => lightsOff,
    () => false,
  );
