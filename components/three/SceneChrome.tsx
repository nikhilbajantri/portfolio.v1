"use client";

import * as THREE from "three";
import { useMemo, type RefObject } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { useDispose } from "@/components/three/partRegistry";

/** fake contact shadow — radial gradient, no shadow maps */
function createShadowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0, 0, 0, 0.6)");
  g.addColorStop(0.55, "rgba(0, 0, 0, 0.25)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** lights + env map + contact shadow, shared by the site scene and /model */
export default function SceneChrome({
  shadowRef,
  shadowOpacity = 0,
}: {
  shadowRef?: RefObject<THREE.MeshBasicMaterial | null>;
  shadowOpacity?: number;
}) {
  const shadowTexture = useMemo(() => createShadowTexture(), []);
  useDispose(useMemo(() => [shadowTexture], [shadowTexture]));

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 3]} intensity={1.3} />
      <directionalLight position={[-5, 2, -4]} intensity={0.45} color="#9db4d6" />
      {/* local lightformer env map (no network fetch) so metals read properly */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.1} rotation-x={-Math.PI / 2} position={[0, 4, 0]} scale={[8, 8, 1]} />
        <Lightformer intensity={0.7} rotation-y={Math.PI / 2} position={[-5, 1.5, 1]} scale={[5, 2.5, 1]} color="#cdd6e0" />
        <Lightformer intensity={0.45} rotation-y={-Math.PI / 2} position={[5, 1, -1]} scale={[5, 2, 1]} color="#ffd9c4" />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.45}>
        <planeGeometry args={[6.5, 6.5]} />
        <meshBasicMaterial
          ref={shadowRef}
          map={shadowTexture}
          transparent
          opacity={shadowOpacity}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
