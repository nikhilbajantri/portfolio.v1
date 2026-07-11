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

/**
 * Rounded box, tapered (wider at the bottom) with a subtly concave top —
 * vertex-warped so it reads as a real keycap, not a plain cube.
 * Base sits at y=0.
 */
export function createKeycapGeometry() {
  const width = 1.7;
  const height = 0.55;
  const depth = 1.7;
  const geo = new RoundedBoxGeometry(width, height, depth, 5, 0.09);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const taper = 0.28;
  const dishDepth = 0.05;
  const topHalf = (width / 2) * (1 - taper);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const tY = (y + height / 2) / height; // 0 bottom -> 1 top
    const s = 1 - taper * tY;
    const nx = x * s;
    const nz = z * s;
    const topness = THREE.MathUtils.smoothstep(tY, 0.7, 1);
    const radial = Math.min(1, (nx * nx + nz * nz) / (topHalf * topHalf));
    const ny = y - dishDepth * topness * (1 - radial);
    pos.setXYZ(i, nx, ny, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.translate(0, height / 2, 0);
  return geo;
}

export default function Keycap({
  registry,
  extraSolidMaterials,
  children,
}: PartProps & {
  /** e.g. the legend material — opacity syncs with the keycap's solidify */
  extraSolidMaterials?: THREE.Material[];
  children?: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const geometry = useMemo(() => createKeycapGeometry(), []);
  const solid = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#1a1d21",
        roughness: 0.6,
        metalness: 0.06,
        clearcoat: 0.3,
        clearcoatRoughness: 0.5,
        emissive: "#FF6B35",
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const ghost = useMemo(() => createGhostMaterial(), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(
    () => [solid, ...(extraSolidMaterials ?? [])],
    [solid, extraSolidMaterials],
  );

  useDispose(useMemo(() => [geometry, solid, ghost], [geometry, solid, ghost]));
  useRegisterPart(registry, "keycap", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={geometry} material={solid} renderOrder={1} />
        <mesh geometry={geometry} material={ghost} renderOrder={2} />
        {children}
      </group>
    </group>
  );
}
