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

/** thin bent L-plate, gold-ish metal — KeyModel renders leafL / leafR */
function createLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.16, 0);
  shape.lineTo(0.16, 0.05);
  shape.lineTo(0.09, 0.05);
  shape.lineTo(0.09, 0.34);
  shape.lineTo(0, 0.34);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: false });
  geo.translate(-0.08, 0, -0.011);
  return geo;
}

export function LeafContact({ registry, id }: PartProps & { id: string }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const geometry = useMemo(() => createLeafGeometry(), []);
  const solid = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#D4AF5A",
        metalness: 1.0,
        roughness: 0.32,
        emissive: ACCENT,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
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
