"use client";

import dynamic from "next/dynamic";
import { CONTENT } from "@/lib/content";

/**
 * three is the bundle heavyweight — lazy-load the whole canvas, ssr: false.
 * Loading state: the blueprint grid (page background) + typed-style name.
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

export default function ExperienceLoader() {
  return <Experience />;
}
