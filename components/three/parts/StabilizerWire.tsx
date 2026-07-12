"use client";

import * as THREE from "three";

/**
 * The stabilizer wire belongs to a 2u+ key, so it lives ONLY in the reveal,
 * mounted at the ends of the 2.25u ENTER slot (a stab on a lone 1u switch
 * reads as a glitch). Steel U-wire: end hooks drop toward the plate outside
 * the hero housing footprint; the bar clears the housing top.
 */
export function createEnterStabGeometry(halfSpan = 1.79) {
  const pts = [
    new THREE.Vector3(-halfSpan, 0.34, 0),
    new THREE.Vector3(-halfSpan, 0.58, 0),
    new THREE.Vector3(-halfSpan + 0.28, 0.65, 0),
    new THREE.Vector3(0, 0.66, 0),
    new THREE.Vector3(halfSpan - 0.28, 0.65, 0),
    new THREE.Vector3(halfSpan, 0.58, 0),
    new THREE.Vector3(halfSpan, 0.34, 0),
  ];
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.02, 8, false);
}

export function createStabSteelMaterial() {
  return new THREE.MeshStandardMaterial({
    color: "#C9CED6",
    metalness: 1.0,
    roughness: 0.3,
    transparent: true,
    opacity: 0, // faded in with the reveal
  });
}
