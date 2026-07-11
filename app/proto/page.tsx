"use client";

import dynamic from "next/dynamic";
import LenisProvider from "@/components/LenisProvider";

const ProtoExperience = dynamic(
  () => import("@/components/three/proto/ProtoExperience"),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-0 grid place-items-center">
        <p className="font-mono text-xs tracking-[0.25em] text-white/40">
          nikhil — full-stack — assembling…
        </p>
      </div>
    ),
  },
);

const STAGES = [
  { at: "16%", label: "01 / spring — 7 coils, brushed steel" },
  { at: "42%", label: "02 / stem — the accent part" },
  { at: "64%", label: "03 / keycap — descends, hovers, seats" },
  { at: "90%", label: "04 / the press — auto, click, or ⏎" },
];

export default function ProtoPage() {
  return (
    <LenisProvider>
      <main className="bg-blueprint relative min-h-screen">
        <ProtoExperience />

        {/* fixed HUD */}
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between p-5 font-mono text-[11px] tracking-[0.2em] text-white/45">
          <p>PROTO-00 / SWITCH ASSEMBLY</p>
          <p>
            <span id="proto-progress">000</span>%
          </p>
        </div>
        <p className="pointer-events-none fixed bottom-5 left-5 z-20 font-mono text-[11px] tracking-[0.2em] text-white/35">
          scroll to assemble
        </p>

        {/* scroll track — the ScrollTrigger measures this */}
        <div id="proto-scroll" className="relative z-10 h-[500vh]">
          {STAGES.map((s) => (
            <p
              key={s.label}
              className="absolute left-5 font-mono text-[11px] tracking-[0.2em] text-white/30"
              style={{ top: s.at }}
            >
              {s.label}
            </p>
          ))}
          <p className="absolute bottom-[6vh] w-full text-center font-mono text-xs tracking-[0.3em] text-white/50">
            press <span className="text-accent">ENTER</span>
          </p>
        </div>
      </main>
    </LenisProvider>
  );
}
