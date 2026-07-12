"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import type { PartRegistry } from "@/components/three/partRegistry";
import KeyModel from "@/components/three/KeyModel";
import SceneChrome from "@/components/three/SceneChrome";
import { useAssembly } from "@/components/three/useAssembly";
import { bus } from "@/lib/bus";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** conductor: registry + assembly scrub + DOM event wiring */
export default function Scene() {
  const registry = useRef<PartRegistry>(new Map());
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.MeshBasicMaterial>(null);
  const progressRef = useRef(0);
  const twitchRef = useRef({ frames: 0 });
  const reduced = usePrefersReducedMotion();

  useAssembly({ registry, rootRef, shadowRef, progressRef, twitchRef, reduced });

  // project cards entering the viewport twitch the stem
  useEffect(
    () =>
      bus.on("stem-twitch", () => {
        twitchRef.current.frames = 2;
      }),
    [],
  );

  return (
    <>
      <SceneChrome shadowRef={shadowRef} />
      <group ref={rootRef}>
        <KeyModel registry={registry} />
      </group>
    </>
  );
}
