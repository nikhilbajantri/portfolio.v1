"use client";

import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { RoundedBoxGeometry } from "three-stdlib";
import { useDispose } from "@/components/three/partRegistry";
import {
  createEnterStabGeometry,
  createStabSteelMaterial,
} from "@/components/three/parts/StabilizerWire";
import { BOARD, CAP_W, GHOST_CAP_BASE_Y, GHOST_KEYS } from "@/lib/keyboardLayout";
import { REVEAL } from "@/lib/revealStates";

export type GhostKeyboardHandles = {
  mesh: THREE.InstancedMesh | null;
  plate: THREE.LineSegments | null;
  plateMat: THREE.LineBasicMaterial | null;
  /** the hero ENTER's stabilizer — real steel, fades in with the reveal */
  stab: THREE.Mesh | null;
  stabMat: THREE.MeshStandardMaterial | null;
};

/**
 * Shared per-instance state between the typing playground (writes) and the
 * reveal's color loop (reads glow). `active` counts keys currently animating
 * so the color loop knows when to rewrite instance colors.
 */
export type PlaygroundChannel = {
  travel: Float32Array;
  glow: Float32Array;
  active: number;
};

export const createPlaygroundChannel = (): PlaygroundChannel => ({
  travel: new Float32Array(GHOST_KEYS.length),
  glow: new Float32Array(GHOST_KEYS.length),
  active: 0,
});

/**
 * Low-poly ghost keycap (Phase 0 lesson: dense wireframes read as blobs, so
 * the ghosts do NOT reuse the hero cap's high-segment geometry). Tapered,
 * no dish, base at y=0.
 */
function createGhostCapGeometry() {
  const height = 0.55;
  const geo = new RoundedBoxGeometry(CAP_W, height, CAP_W, 1, 0.06);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const taper = 0.17; // match the hero cap's silhouette
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + height / 2) / height;
    const s = 1 - taper * t;
    pos.setXYZ(i, pos.getX(i) * s, y, pos.getZ(i) * s);
  }
  pos.needsUpdate = true;
  geo.translate(0, height / 2, 0);
  return geo;
}

/**
 * The entire reveal adds 2 draw calls: 1 InstancedMesh for all ghost caps
 * (per-instance "opacity" = instance color brightness under additive
 * blending — black instances contribute exactly nothing), 1 LineSegments
 * case outline. Instance colors are animated from useReveal's proxy.
 */
export default function GhostKeyboard({ handles }: { handles: RefObject<GhostKeyboardHandles> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const plateRef = useRef<THREE.LineSegments>(null);
  const plateMatRef = useRef<THREE.LineBasicMaterial>(null);
  const stabRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => createGhostCapGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#ffffff", // brightness comes from instanceColor * accent
        wireframe: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        depthWrite: false,
      }),
    [],
  );
  const plateGeo = useMemo(
    () =>
      new THREE.EdgesGeometry(new THREE.BoxGeometry(BOARD.width + 0.8, 0.24, BOARD.depth + 0.8)),
    [],
  );
  const stabGeo = useMemo(() => createEnterStabGeometry(), []);
  const stabMat = useMemo(() => createStabSteelMaterial(), []);

  useDispose(
    useMemo(
      () => [geometry, material, plateGeo, stabGeo, stabMat],
      [geometry, material, plateGeo, stabGeo, stabMat],
    ),
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const black = new THREE.Color(0, 0, 0);
    GHOST_KEYS.forEach((k, i) => {
      q.setFromEuler(e.set(...k.restRot)); // seeded ±1° imperfection
      m.compose(
        new THREE.Vector3(k.x, GHOST_CAP_BASE_Y, k.z),
        q,
        new THREE.Vector3(k.sx, 1, 1),
      );
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, black); // invisible until the reveal fades them in
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    material.needsUpdate = true; // instanceColor buffer was just created

    handles.current.mesh = mesh;
    handles.current.plate = plateRef.current;
    handles.current.plateMat = plateMatRef.current;
    handles.current.stab = stabRef.current;
    handles.current.stabMat = stabMat;
    const h = handles.current;
    return () => {
      h.mesh = null;
      h.plate = null;
      h.plateMat = null;
      h.stab = null;
      h.stabMat = null;
    };
  }, [handles, material, stabMat]);

  return (
    <>
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, GHOST_KEYS.length]}
        frustumCulled={false}
        visible={false}
        renderOrder={3}
      />
      {/* hero ENTER's stabilizer, mounted at the 2.25u slot ends */}
      <mesh ref={stabRef} geometry={stabGeo} material={stabMat} visible={false} renderOrder={1} />
      <lineSegments
        ref={plateRef}
        geometry={plateGeo}
        position={[BOARD.centerX, REVEAL.plateY, BOARD.centerZ]}
        renderOrder={3}
        visible={false}
      >
        <lineBasicMaterial
          ref={plateMatRef}
          color="#FF6B35"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          depthWrite={false}
        />
      </lineSegments>
    </>
  );
}
