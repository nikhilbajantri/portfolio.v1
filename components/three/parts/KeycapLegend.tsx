"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { useDispose } from "@/components/three/partRegistry";

/**
 * The legend plane on the keycap's dished top. Rendered as a child of the
 * keycap's inner group so it inherits every keycap transform; its material
 * (a CanvasTexture from useLegend) is registered with the keycap's solid
 * materials so opacity stays in sync during solidify.
 */
export default function KeycapLegend({ material }: { material: THREE.Material }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(1.0, 1.0), []);
  useDispose(useMemo(() => [geometry], [geometry]));
  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[0, 0.512, 0]}
      rotation-x={-Math.PI / 2}
      renderOrder={2}
    />
  );
}
