"use client";

import type * as THREE from "three";
import type { RefObject } from "react";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/**
 * Studio lighting shared by the site scene and /model:
 * - lightformer env map (no network fetch): top softbox + two long strips —
 *   the strips are what give the spring/wire elongated steel highlights
 * - cool rim light from behind-above so the black cap separates from the
 *   black background at every camera angle
 * - drei ContactShadows for grounding (no shadow maps)
 */
export default function SceneChrome({
  shadowsRef,
}: {
  /** the reveal fades the lone-switch grounding out (useReveal) */
  shadowsRef?: RefObject<THREE.Group | null>;
}) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 3]} intensity={1.15} />
      {/* rim */}
      <directionalLight position={[-3, 5, -6]} intensity={0.85} color="#8fb3d9" />
      <Environment resolution={128} frames={1} environmentIntensity={1.15}>
        {/* top softbox */}
        <Lightformer intensity={2.0} rotation-x={-Math.PI / 2} position={[0, 5, 0]} scale={[9, 9, 1]} />
        {/* long thin strips -> elongated highlights on metals */}
        <Lightformer intensity={1.5} rotation-y={Math.PI / 2} position={[-6, 2, 0]} scale={[7, 1.1, 1]} color="#dfe8f2" />
        <Lightformer intensity={1.0} rotation-y={-Math.PI / 2} position={[6, 1.5, -1]} scale={[6, 0.9, 1]} color="#ffe2cc" />
        {/* front fill + a specular ping */}
        <Lightformer intensity={0.5} rotation-y={Math.PI} position={[0, 1.5, 6]} scale={[7, 2.5, 1]} color="#c9d4e0" />
        <Lightformer form="ring" intensity={0.7} position={[3, 4, 4]} scale={[2.5, 2.5, 1]} />
      </Environment>
      <group ref={shadowsRef}>
        <ContactShadows
          position={[0, -0.43, 0]}
          opacity={0.5}
          scale={7.5}
          blur={2.2}
          far={2.6}
          resolution={256}
        />
      </group>
    </>
  );
}
