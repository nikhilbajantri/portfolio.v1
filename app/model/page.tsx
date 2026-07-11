"use client";

import dynamic from "next/dynamic";

const ModelInspect = dynamic(() => import("@/components/three/ModelInspect"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 grid place-items-center">
      <p className="font-mono text-xs tracking-[0.25em] text-white/40">loading model…</p>
    </div>
  ),
});

/** Phase 2 inspection page — full switch, assembled, orbit to inspect. */
export default function ModelPage() {
  return (
    <main className="bg-blueprint relative min-h-screen">
      <ModelInspect />
      <p className="pointer-events-none fixed left-5 top-5 z-10 font-mono text-[11px] tracking-[0.2em] text-white/45">
        MODEL-13 / ASSEMBLED / DRAG TO ORBIT
      </p>
    </main>
  );
}
