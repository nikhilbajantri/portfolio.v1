"use client";

import * as THREE from "three";
import { useEffect, type RefObject } from "react";
import { ACCENT } from "@/lib/protoStates";

/**
 * Every part is TWO mesh sets sharing geometry: an accent wireframe ghost and
 * the solid material mesh. The assembly hook crossfades their opacities via
 * the handles registered here — GSAP only ever touches plain proxy objects,
 * useFrame writes proxy state onto these handles.
 */
export type PartHandle = {
  /** outer group: position + rotation (drift, fly-in, press travel) */
  group: THREE.Group;
  /** inner group: scale, origin at the part's base (spring compression) */
  inner: THREE.Group;
  ghostMaterials: THREE.Material[];
  solidMaterials: THREE.Material[];
  ghostMeshes: THREE.Mesh[];
  solidMeshes: THREE.Mesh[];
};

export type PartRegistry = Map<string, PartHandle>;

export type PartProps = {
  registry: RefObject<PartRegistry>;
};

export const GHOST_BASE_OPACITY = 0.25;

/**
 * @param opacityScale per-part multiplier for very dense geometry (e.g. the
 * spring's tube wireframe stacks so many lines that full ghost opacity reads
 * as a solid blob). Read back by the assembly applier via userData.
 */
export function createGhostMaterial(opacityScale = 1) {
  const mat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    wireframe: true,
    transparent: true,
    opacity: GHOST_BASE_OPACITY * opacityScale,
    depthWrite: false,
    toneMapped: false,
  });
  mat.userData.opacityScale = opacityScale;
  return mat;
}

export function useRegisterPart(
  registry: RefObject<PartRegistry>,
  id: string,
  groupRef: RefObject<THREE.Group | null>,
  innerRef: RefObject<THREE.Group | null>,
  ghostMaterials: THREE.Material[],
  solidMaterials: THREE.Material[],
) {
  useEffect(() => {
    const group = groupRef.current;
    const inner = innerRef.current;
    if (!group || !inner) return;

    const ghostMeshes: THREE.Mesh[] = [];
    const solidMeshes: THREE.Mesh[] = [];
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (ghostMaterials.includes(obj.material as THREE.Material)) {
          ghostMeshes.push(obj);
        } else {
          solidMeshes.push(obj);
        }
      }
    });

    const reg = registry.current;
    reg.set(id, { group, inner, ghostMaterials, solidMaterials, ghostMeshes, solidMeshes });
    return () => {
      reg.delete(id);
    };
  }, [registry, id, groupRef, innerRef, ghostMaterials, solidMaterials]);
}

/** dispose geometries/materials on unmount (pass a useMemo'd array) */
export function useDispose(disposables: Array<{ dispose(): void }>) {
  useEffect(() => {
    return () => {
      for (const d of disposables) d.dispose();
    };
  }, [disposables]);
}
