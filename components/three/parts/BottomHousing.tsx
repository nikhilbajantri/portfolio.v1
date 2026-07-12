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

/** matte dark polycarbonate shared by both housings, micro-roughness varied */
export function createHousingMaterial() {
  return new THREE.MeshStandardMaterial({
    color: "#171A1F",
    roughness: 0.85 / ROUGHNESS_NOISE_MEAN,
    roughnessMap: getRoughnessNoise(),
    metalness: 0.05,
    emissive: ACCENT,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0,
  });
}

export default function BottomHousing({ registry }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  // base at local y=0
  const shellGeo = useMemo(() => {
    const geo = new RoundedBoxGeometry(1.6, 0.5, 1.6, 2, 0.04);
    geo.translate(0, 0.25, 0);
    return geo;
  }, []);
  // inset darker plate implies the cavity
  const insetGeo = useMemo(() => new THREE.BoxGeometry(1.15, 0.06, 1.15), []);

  const shellMat = useMemo(() => createHousingMaterial(), []);
  const insetMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#07080A",
        roughness: 1.0,
        metalness: 0,
        emissive: ACCENT,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
      }),
    [],
  );
  const ghost = useMemo(() => createGhostMaterial(), []);
  const ghosts = useMemo(() => [ghost], [ghost]);
  const solids = useMemo(() => [shellMat, insetMat], [shellMat, insetMat]);

  useDispose(
    useMemo(() => [shellGeo, insetGeo, shellMat, insetMat, ghost], [shellGeo, insetGeo, shellMat, insetMat, ghost]),
  );
  useRegisterPart(registry, "bottomHousing", group, inner, ghosts, solids);

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={shellGeo} material={shellMat} renderOrder={1} />
        <mesh geometry={shellGeo} material={ghost} renderOrder={2} />
        <mesh geometry={insetGeo} material={insetMat} position={[0, 0.478, 0]} renderOrder={1} />
      </group>
    </group>
  );
}
