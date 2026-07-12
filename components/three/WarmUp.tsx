"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

/**
 * The canvas mounts on first user input — the most jank-visible moment
 * possible — so every shader must be compiled BEFORE the canvas fades up:
 * compileAsync covers every material in the graph (visible or not, including
 * the instanced ghost keyboard), then a few real frames run the composer
 * passes so their programs and render targets are warm too. Only then does
 * onReady fire and the container fade in.
 */
export default function WarmUp({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const compiled = useRef(false);
  const frames = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await gl.compileAsync(scene, camera);
      } catch {
        try {
          gl.compile(scene, camera);
        } catch {
          // a compile failure shouldn't block the site from appearing
        }
      }
      if (!cancelled) compiled.current = true;
    })();
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);

  useFrame(() => {
    if (done.current || !compiled.current) return;
    frames.current += 1;
    if (frames.current >= 5) {
      done.current = true;
      onReady();
    }
  });

  return null;
}
