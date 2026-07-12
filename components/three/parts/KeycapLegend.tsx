"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { useDispose } from "@/components/three/partRegistry";
import { capTopY } from "@/lib/capSpec";

/**
 * The legend on the keycap's dished top. The plane is curved to match the
 * cylindrical dish so it hugs the surface. Rendered as a child of the
 * keycap's inner group; its material (a CanvasTexture from useLegend) is
 * registered with the keycap's solid materials so opacity stays in sync.
 */
function createLegendGeometry() {
  const geo = new THREE.PlaneGeometry(0.95, 0.95, 1, 16);
  geo.rotateX(-Math.PI / 2); // lie flat in XZ, segments along Z
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, capTopY(pos.getZ(i)) + 0.006);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export default function KeycapLegend({ material }: { material: THREE.Material }) {
  const geometry = useMemo(() => createLegendGeometry(), []);
  useDispose(useMemo(() => [geometry], [geometry]));
  return <mesh geometry={geometry} material={material} renderOrder={2} />;
}
