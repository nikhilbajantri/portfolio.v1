"use client";

import * as THREE from "three";
import { useMemo, useRef } from "react";
import {
  createGhostMaterial,
  useDispose,
  useRegisterPart,
  type PartProps,
} from "@/components/three/partRegistry";
import { ACCENT } from "@/lib/protoStates";

const BASE_HEIGHT = 0.14;

/** MX-style "+" cross, extruded upward, sitting on top of the base disc */
function createCrossGeometry(width = 0.52, arm = 0.16, depth = 0.34) {
  const half = width / 2;
  const a = arm / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-a, -half);
  shape.lineTo(a, -half);
  shape.lineTo(a, -a);
  shape.lineTo(half, -a);
  shape.lineTo(half, a);
  shape.lineTo(a, a);
  shape.lineTo(a, half);
  shape.lineTo(-a, half);
  shape.lineTo(-a, a);
  shape.lineTo(-half, a);
  shape.lineTo(-half, -a);
  shape.lineTo(-a, -a);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2); // extrude along +Y
  geo.translate(0, BASE_HEIGHT, 0);
  return geo;
}

export default function Stem({ registry }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  const crossGeo = useMemo(() => createCrossGeometry(), []);
  const baseGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.3, 0.34, BASE_HEIGHT, 24);
    geo.translate(0, BASE_HEIGHT / 2, 0);
    return geo;
  }, []);

  // THE only accent-colored part
  const solid = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: ACCENT,
        roughness: 0.35,
        metalness: 0.08,
        clearcoat: 0.4,
        clearcoatRoughness: 0.35,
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

  useDispose(useMemo(() => [crossGeo, baseGeo, solid, ghost], [crossGeo, baseGeo, solid, ghost]));
  useRegisterPart(registry, "stem", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={crossGeo} material={solid} renderOrder={1} />
        <mesh geometry={baseGeo} material={solid} renderOrder={1} />
        <mesh geometry={crossGeo} material={ghost} renderOrder={2} />
        <mesh geometry={baseGeo} material={ghost} renderOrder={2} />
      </group>
    </group>
  );
}
