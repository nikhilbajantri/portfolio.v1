"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import {
  createGhostMaterial,
  useDispose,
  useRegisterPart,
  type PartProps,
} from "@/components/three/partRegistry";
import { ACCENT } from "@/lib/theme";

/** thin steel wire bent into a wide U, seated in front of the housing */
function createWireGeometry() {
  const pts = [
    new THREE.Vector3(-0.85, 0.3, 0),
    new THREE.Vector3(-0.85, 0.12, 0),
    new THREE.Vector3(-0.7, 0.0, 0),
    new THREE.Vector3(0, 0.0, 0),
    new THREE.Vector3(0.7, 0.0, 0),
    new THREE.Vector3(0.85, 0.12, 0),
    new THREE.Vector3(0.85, 0.3, 0),
  ];
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.02, 8, false);
}

export default function StabilizerWire({ registry }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const geometry = useMemo(() => createWireGeometry(), []);
  const solid = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#C9CED6",
        metalness: 1.0,
        roughness: 0.35,
        emissive: ACCENT,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const ghost = useMemo(() => createGhostMaterial(0.5), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(() => [solid], [solid]);

  useDispose(useMemo(() => [geometry, solid, ghost], [geometry, solid, ghost]));
  useRegisterPart(registry, "stabWire", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={geometry} material={solid} renderOrder={1} />
        <mesh geometry={geometry} material={ghost} renderOrder={2} />
      </group>
    </group>
  );
}
