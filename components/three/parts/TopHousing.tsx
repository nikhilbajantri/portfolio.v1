"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import {
  createGhostMaterial,
  useDispose,
  useRegisterPart,
  type PartProps,
} from "@/components/three/partRegistry";
import { createHousingMaterial } from "@/components/three/parts/BottomHousing";

/**
 * Box frame with a center opening for the stem — built from 4 boxes.
 * Outer 1.6, opening 0.95, height 0.3, base at local y=0.
 */
const WALL = (1.6 - 0.95) / 2; // 0.325
const OFFSET = 0.95 / 2 + WALL / 2; // 0.6375

const BOXES: Array<{ size: [number, number, number]; pos: [number, number, number] }> = [
  { size: [1.6, 0.3, WALL], pos: [0, 0.15, OFFSET] },
  { size: [1.6, 0.3, WALL], pos: [0, 0.15, -OFFSET] },
  { size: [WALL, 0.3, 0.95], pos: [OFFSET, 0.15, 0] },
  { size: [WALL, 0.3, 0.95], pos: [-OFFSET, 0.15, 0] },
];

export default function TopHousing({ registry }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const geos = useMemo(() => BOXES.map((b) => new THREE.BoxGeometry(...b.size)), []);
  const solid = useMemo(() => createHousingMaterial(), []);
  const ghost = useMemo(() => createGhostMaterial(), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(() => [solid], [solid]);

  useDispose(useMemo(() => [...geos, solid, ghost], [geos, solid, ghost]));
  useRegisterPart(registry, "topHousing", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        {BOXES.map((b, i) => (
          <group key={i} position={b.pos}>
            <mesh geometry={geos[i]} material={solid} renderOrder={1} />
            <mesh geometry={geos[i]} material={ghost} renderOrder={2} />
          </group>
        ))}
      </group>
    </group>
  );
}
