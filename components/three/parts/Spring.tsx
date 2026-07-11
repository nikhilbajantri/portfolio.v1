"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import {
  createGhostMaterial,
  useDispose,
  useRegisterPart,
  type PartProps,
} from "@/components/three/partRegistry";
import { SPRING_HEIGHT } from "@/lib/protoStates";

/** 7-coil helix, base at y=0 so scaling the inner group compresses downward */
export function createSpringGeometry(
  coils = 7,
  radius = 0.22,
  height = SPRING_HEIGHT,
  tubeRadius = 0.028,
) {
  const points: THREE.Vector3[] = [];
  const steps = coils * 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * coils * Math.PI * 2;
    points.push(
      new THREE.Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius),
    );
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), steps, tubeRadius, 10, false);
}

export default function Spring({ registry }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const geometry = useMemo(() => createSpringGeometry(), []);
  const solid = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9ced6",
        metalness: 1.0,
        roughness: 0.35,
        emissive: "#FF6B35",
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const ghost = useMemo(() => createGhostMaterial(0.4), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(() => [solid], [solid]);

  useDispose(useMemo(() => [geometry, solid, ghost], [geometry, solid, ghost]));
  useRegisterPart(registry, "spring", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={geometry} material={solid} renderOrder={1} />
        <mesh geometry={geometry} material={ghost} renderOrder={2} />
      </group>
    </group>
  );
}
