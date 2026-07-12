"use client";

import { useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, SMAA } from "@react-three/postprocessing";
import BlueprintBackdrop from "@/components/three/BlueprintBackdrop";
import Scene from "@/components/three/Scene";
import WarmUp from "@/components/three/WarmUp";
import { CONTENT } from "@/lib/content";

/**
 * Fixed full-viewport canvas at z-0; DOM sections scroll above it.
 *
 * Post stack (desktop only): ONE EffectComposer — SMAA + low bloom with a
 * strict luminance threshold (only HDR values >1.1 bloom: the press-glow
 * kick, the lock pulse, the legend flash; plastics never reach it). The
 * vignette lives as a CSS overlay on the page: the canvas is
 * alpha-composited over the DOM blueprint grid, so a composer vignette
 * would only darken object pixels, not the frame. DoF: dropped by the perf
 * gate ordering (first to go), see the A6 report.
 *
 * The container stays at opacity 0 until WarmUp reports every shader
 * compiled, so the first-input mount never shows a compile hitch.
 */
export default function Experience() {
  // context-level options are decided synchronously at mount — a WebGL
  // context can't change antialias/dpr semantics after creation
  const [mobileAtMount] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches,
  );
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  const postEnabled = !mobileAtMount; // mobile: post off entirely, native AA

  return (
    <div
      className="fixed inset-0 z-0 transition-opacity duration-700"
      style={{ opacity: ready ? 1 : 0 }}
    >
      <Canvas
        dpr={mobileAtMount ? 1 : [1, 1.5]}
        camera={{ fov: 38, near: 0.1, far: 80, position: [5.6, 2.4, 4.5] }}
        gl={{
          antialias: !postEnabled,
          alpha: false, // opaque: the in-scene backdrop carries the grid
          powerPreference: "high-performance",
          stencil: false,
        }}
      >
        <BlueprintBackdrop />
        <Scene />
        {postEnabled && (
          <EffectComposer multisampling={0}>
            <SMAA />
            <Bloom
              mipmapBlur
              intensity={0.35}
              luminanceThreshold={1.1}
              luminanceSmoothing={0.15}
            />
          </EffectComposer>
        )}
        <WarmUp onReady={onReady} />
      </Canvas>
      {!ready && (
        <div className="absolute inset-0 grid place-items-center">
          <p className="font-mono text-xs tracking-[0.25em] text-white/40">
            {CONTENT.heroAnnotation}
          </p>
        </div>
      )}
    </div>
  );
}
