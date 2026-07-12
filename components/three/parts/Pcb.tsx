"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import { RoundedBoxGeometry } from "three-stdlib";
import {
  createGhostMaterial,
  useDispose,
  useRegisterPart,
  type PartProps,
} from "@/components/three/partRegistry";
import { getRoughnessNoise, ROUGHNESS_NOISE_MEAN } from "@/components/three/textures";
import { ACCENT } from "@/lib/theme";

const TRACES: Array<{ size: [number, number, number]; pos: [number, number, number] }> = [
  { size: [1.2, 0.016, 0.05], pos: [-0.6, 0.068, 0.9] },
  { size: [0.05, 0.016, 1.5], pos: [0.9, 0.068, -0.2] },
  { size: [1.8, 0.016, 0.05], pos: [0.2, 0.068, -1.05] },
  { size: [0.05, 0.016, 0.9], pos: [-1.1, 0.068, 0.35] },
];

export default function Pcb({ registry }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const boardGeo = useMemo(() => new RoundedBoxGeometry(3.2, 0.12, 3.2, 2, 0.02), []);
  const traceGeos = useMemo(() => TRACES.map((t) => new THREE.BoxGeometry(...t.size)), []);

  const boardMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0A1210",
        roughness: 0.7 / ROUGHNESS_NOISE_MEAN,
        roughnessMap: getRoughnessNoise(),
        metalness: 0.1,
        emissive: ACCENT,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const copperMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6E5A3A",
        roughness: 0.4,
        metalness: 0.8,
        emissive: ACCENT,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const ghost = useMemo(() => createGhostMaterial(0.8), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(() => [boardMat, copperMat], [boardMat, copperMat]);

  useDispose(
    useMemo(
      () => [boardGeo, ...traceGeos, boardMat, copperMat, ghost],
      [boardGeo, traceGeos, boardMat, copperMat, ghost],
    ),
  );
  useRegisterPart(registry, "pcb", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={boardGeo} material={boardMat} renderOrder={1} />
        <mesh geometry={boardGeo} material={ghost} renderOrder={2} />
        {TRACES.map((t, i) => (
          <mesh key={i} geometry={traceGeos[i]} material={copperMat} position={t.pos} renderOrder={1} />
        ))}
      </group>
    </group>
  );
}
