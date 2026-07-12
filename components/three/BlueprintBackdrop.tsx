"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useDispose } from "@/components/three/partRegistry";

/**
 * Screen-space blueprint grid rendered INSIDE the canvas (fullscreen quad at
 * far depth, drawn first). The canvas is opaque: the EffectComposer mangles
 * semi-transparent output (the contact shadow turned into a gray slab when
 * composited over the DOM), so every blend — shadows, additive ghosts,
 * bloom — now lands on real in-canvas pixels. Matches the CSS .bg-blueprint
 * pattern: 24px minor / 120px major lines.
 */
const vertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uDpr;
  uniform vec3 uBg;   // #0D0F12 in linear working space
  uniform vec3 uLine; // rgb(126,143,161) in linear working space

  float gridLine(vec2 p, float stepPx) {
    vec2 m = mod(p, stepPx);
    return (m.x < 1.0 || m.y < 1.0) ? 1.0 : 0.0;
  }

  void main() {
    vec2 px = gl_FragCoord.xy / uDpr;
    vec3 c = uBg;
    c = mix(c, uLine, gridLine(px, 24.0) * 0.05);
    c = mix(c, uLine, gridLine(px, 120.0) * 0.09);
    gl_FragColor = vec4(c, 1.0);
    // behave like built-in materials both with and without the composer
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function BlueprintBackdrop() {
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          uDpr: { value: 1 },
          // THREE.Color converts sRGB hex into the linear working space
          uBg: { value: new THREE.Color("#0D0F12") },
          uLine: { value: new THREE.Color("rgb(126,143,161)") },
        },
        depthWrite: false,
        depthTest: false,
      }),
    [],
  );
  material.uniforms.uDpr.value = dpr;

  useDispose(useMemo(() => [geometry, material], [geometry, material]));

  return (
    <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={-10} />
  );
}
