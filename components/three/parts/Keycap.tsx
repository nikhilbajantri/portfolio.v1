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
import { CAP } from "@/lib/capSpec";

/**
 * Cherry-profile-ish parametric cap: tight edge bevels (CAP.bevel, not blob
 * rounding), tapered sides, and a CYLINDRICAL dish carved into the top face
 * (axis along X, like a real row profile). Base sits at y=0.
 */
export function createKeycapGeometry() {
  const { width, height, taper, dish, bevel } = CAP;
  const geo = new RoundedBoxGeometry(width, height, width, 4, bevel);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const halfTop = (width / 2) * (1 - taper);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const tY = (y + height / 2) / height; // 0 bottom -> 1 top
    const s = 1 - taper * tY;
    const nx = x * s;
    const nz = z * s;
    // cylindrical dish: depth varies with z only, full width along x
    const topness = THREE.MathUtils.smoothstep(tY, 0.62, 1);
    const profile = 1 - Math.min(1, (nz / halfTop) ** 2);
    const ny = y - dish * topness * profile;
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
        roughness: 0.6 / ROUGHNESS_NOISE_MEAN,
        roughnessMap: getRoughnessNoise(),
        metalness: 0.06,
        clearcoat: 0.2,
        clearcoatRoughness: 0.4,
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
