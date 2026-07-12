"use client";

import { Canvas } from "@react-three/fiber";
import Scene from "@/components/three/Scene";
import { useIsMobile } from "@/lib/hooks";

/** fixed full-viewport canvas at z-0; DOM sections scroll above it */
export default function Experience() {
  const isMobile = useIsMobile();
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={isMobile ? 1 : [1, 1.5]}
        camera={{ fov: 38, near: 0.1, far: 80, position: [5.6, 2.4, 4.5] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
