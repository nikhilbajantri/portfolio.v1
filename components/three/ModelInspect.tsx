"use client";

import { useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { PartRegistry } from "@/components/three/partRegistry";
import KeyModel from "@/components/three/KeyModel";
import SceneChrome from "@/components/three/SceneChrome";
import { ASSEMBLY_PARTS, PART_IDS } from "@/lib/assemblyStates";

/** Phase 2 inspection rig: the full model, statically assembled, orbitable. */
function AssembledModel() {
  const registry = useRef<PartRegistry>(new Map());

  // parts register in child effects, which run before this parent effect
  useEffect(() => {
    for (const id of PART_IDS) {
      const h = registry.current.get(id);
      if (!h) continue;
      const s = ASSEMBLY_PARTS[id];
      h.group.position.set(...s.finalPos);
      h.group.rotation.set(...s.finalRot);
      for (const m of h.ghostMeshes) m.visible = false;
      for (const m of h.solidMeshes) m.visible = true;
      for (const m of h.solidMaterials) m.opacity = 1;
    }
  }, []);

  return <KeyModel registry={registry} />;
}

export default function ModelInspect() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 38, near: 0.1, far: 80, position: [4.2, 2.6, 4.2] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <SceneChrome shadowOpacity={0.8} />
        <AssembledModel />
        <OrbitControls target={[0, 0.5, 0]} enableDamping />
      </Canvas>
    </div>
  );
}
