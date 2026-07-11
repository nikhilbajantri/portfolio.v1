"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import Spring from "@/components/three/parts/Spring";
import Stem from "@/components/three/parts/Stem";
import Keycap from "@/components/three/parts/Keycap";
import { useDispose, type PartRegistry } from "@/components/three/partRegistry";
import { usePressAnimation } from "@/components/three/usePressAnimation";
import { useProtoAssembly } from "@/components/three/proto/useProtoAssembly";
import { PRESS } from "@/lib/protoStates";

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

export default function ProtoScene() {
  const registry = useRef<PartRegistry>(new Map());
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.MeshBasicMaterial>(null);
  const progressRef = useRef(0);

  const { pressProxy, press } = usePressAnimation();

  useProtoAssembly({ registry, rootRef, shadowRef, pressProxy, press, progressRef });

  // the physical Enter key presses the key once it's assembled
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === "Enter" && progressRef.current >= PRESS.liveAt) press();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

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

      <group ref={rootRef}>
        <Spring registry={registry} />
        <Stem registry={registry} />
        <group
          onClick={() => {
            if (progressRef.current >= PRESS.liveAt) press();
          }}
          onPointerOver={() => {
            if (progressRef.current >= PRESS.liveAt) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <Keycap registry={registry} />
        </group>
      </group>

      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <planeGeometry args={[5.5, 5.5]} />
        <meshBasicMaterial
          ref={shadowRef}
          map={shadowTexture}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
