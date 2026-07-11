"use client";

import { Canvas } from "@react-three/fiber";
import ProtoScene from "@/components/three/proto/ProtoScene";

export default function ProtoExperience() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 38, near: 0.1, far: 40, position: [4.5, 1.9, 3.3] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ProtoScene />
      </Canvas>
    </div>
  );
}
