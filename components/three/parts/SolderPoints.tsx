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

/** one solder blob — KeyModel renders two with ids solderL / solderR */
export function SolderPoint({ registry, id }: PartProps & { id: string }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.075, 16, 12);
    geo.scale(1, 0.65, 1);
    return geo;
  }, []);
  const solid = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#DFE3E8",
        metalness: 1.0,
        roughness: 0.22,
        emissive: ACCENT,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const ghost = useMemo(() => createGhostMaterial(), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(() => [solid], [solid]);

  useDispose(useMemo(() => [geometry, solid, ghost], [geometry, solid, ghost]));
  useRegisterPart(registry, id, group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={geometry} material={solid} renderOrder={1} />
        <mesh geometry={geometry} material={ghost} renderOrder={2} />
      </group>
    </group>
  );
}
