"use client";

// Sound is OFF by default, persisted in localStorage, togglable from the UI.

const KEY = "sound";
let enabled: boolean | null = null;
const subs = new Set<(on: boolean) => void>();

export const soundPref = {
  get(): boolean {
    if (enabled === null) {
      enabled = typeof window !== "undefined" && window.localStorage.getItem(KEY) === "on";
    }
    return enabled;
  },
  set(on: boolean) {
    enabled = on;
    window.localStorage.setItem(KEY, on ? "on" : "off");
    subs.forEach((f) => f(on));
  },
  subscribe(f: (on: boolean) => void) {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
};
