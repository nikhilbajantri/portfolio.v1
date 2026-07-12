"use client";

import { useEffect, useState } from "react";
import { playThock } from "@/lib/thock";
import { soundPref } from "@/lib/soundPref";

/** mono corner toggle — off by default, persisted, keyboard-focusable */
export default function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(soundPref.get());
    return soundPref.subscribe(setOn);
  }, []);

  return (
    <button
      type="button"
      className="pointer-events-auto fixed bottom-5 right-5 z-20 font-mono text-[11px] tracking-[0.2em] text-white/40 hover:text-white/70"
      aria-pressed={on}
      onClick={() => {
        const next = !soundPref.get();
        soundPref.set(next);
        if (next) playThock(0.5); // audible confirmation, inside the gesture
      }}
    >
      [sound: {on ? "on" : "off"}]
    </button>
  );
}
