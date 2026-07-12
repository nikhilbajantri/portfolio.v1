"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import SvgFallback from "@/components/SvgFallback";
import { CONTENT } from "@/lib/content";

/**
 * three is the bundle heavyweight — lazy-load the whole canvas, ssr: false.
 * Loading state: the blueprint grid (page background) + typed-style name.
 * No WebGL -> flat SVG exploded-view fallback, canvas never mounts.
 */
const Experience = dynamic(() => import("@/components/three/Experience"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-0 grid place-items-center">
      <p className="font-mono text-xs tracking-[0.25em] text-white/40">
        {CONTENT.heroAnnotation}
      </p>
    </div>
  ),
});

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function ExperienceLoader() {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [engaged, setEngaged] = useState(false);
  useEffect(() => setWebgl(webglAvailable()), []);

  // Mount the heavy canvas on the first user input (imperceptible: any
  // mouse-move/scroll/keypress), with an idle fallback. Keeps three.js's
  // parse + shader compilation out of the initial-load main-thread window.
  useEffect(() => {
    const events = ["pointermove", "pointerdown", "wheel", "touchstart", "keydown", "scroll"];
    const arm = () => {
      setEngaged(true);
      cleanup();
    };
    const idle = window.setTimeout(arm, 8000);
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, arm));
      window.clearTimeout(idle);
    };
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    return cleanup;
  }, []);

  if (webgl === null) return null;
  if (!webgl) return <SvgFallback />;
  if (!engaged) {
    return (
      <div className="fixed inset-0 z-0 grid place-items-center">
        <p className="font-mono text-xs tracking-[0.25em] text-white/40">
          {CONTENT.heroAnnotation}
        </p>
      </div>
    );
  }
  return <Experience />;
}
