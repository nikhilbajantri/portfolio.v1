"use client";

import { useEffect, useRef, useState } from "react";
import TypeLine from "@/components/ui/TypeLine";
import { bus } from "@/lib/bus";
import { CONTENT } from "@/lib/content";

/**
 * The mono terminal line. Three states:
 * - hidden until the first press bottom-out ("name-type")
 * - resting: "> nikhil — assembled" (typed once)
 * - echo: "> {whatever the visitor types}" while the playground is active;
 *   fades back to resting after 4s idle
 * Also renders the one-time playground hint and an aria-live mirror.
 */
export default function NameTypeOverlay() {
  const [show, setShow] = useState(false);
  const [echo, setEcho] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const liveRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const offs = [
      bus.on("name-type", () => setShow(true)),
      bus.on("term-echo", (buffer) => {
        const text = typeof buffer === "string" ? buffer : null;
        setEcho(text);
        if (liveRef.current) liveRef.current.textContent = text ?? "";
      }),
      bus.on("playground-hint", (visible) => setHint(Boolean(visible))),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  if (!show && echo === null) return null;

  return (
    <div className="pointer-events-none fixed bottom-[12vh] left-1/2 z-20 -translate-x-1/2 text-center">
      {hint && (
        <p aria-hidden className="mb-3 font-mono text-[11px] tracking-[0.3em] text-white/30">
          [ type something ]
        </p>
      )}
      {echo !== null ? (
        <p aria-hidden className="font-mono text-sm tracking-[0.2em] text-white/70">
          {"> "}
          {echo}
          <span className="typeline-cursor">▍</span>
        </p>
      ) : (
        <TypeLine
          text={CONTENT.pressLine}
          speed={40}
          className="text-sm tracking-[0.2em] text-white/70"
        />
      )}
      {/* short-string mirror for screen readers */}
      <p ref={liveRef} aria-live="polite" className="sr-only" />
    </div>
  );
}
