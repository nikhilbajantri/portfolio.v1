"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "@/lib/gsapSetup";
import {
  CAMERA_KEYS,
  KEYCAP_CHOREO,
  PRESS,
  PROTO_PARTS,
  SETTLE,
  SPRING_HEIGHT,
  type ProtoPartId,
} from "@/lib/protoStates";
import { GHOST_BASE_OPACITY, type PartRegistry } from "@/components/three/partRegistry";
import type { PressProxy } from "@/components/three/usePressAnimation";

type PartProxy = {
  px: number;
  py: number;
  pz: number;
  rx: number;
  ry: number;
  rz: number;
  ghost: number; // 1 -> 0
  solid: number; // 0 -> 1
  drift: number; // 1 -> 0 (idle wobble amplitude)
  squash: number; // spring landing compression
};

type Options = {
  registry: RefObject<PartRegistry>;
  rootRef: RefObject<THREE.Group | null>;
  shadowRef: RefObject<THREE.MeshBasicMaterial | null>;
  pressProxy: PressProxy;
  press: () => void;
  /** raw scroll progress, readable by interaction handlers */
  progressRef: RefObject<number>;
};

const PART_IDS = Object.keys(PROTO_PARTS) as ProtoPartId[];

function explodedProxy(id: ProtoPartId): PartProxy {
  const s = PROTO_PARTS[id];
  return {
    px: s.explodedPos[0],
    py: s.explodedPos[1],
    pz: s.explodedPos[2],
    rx: s.explodedRot[0],
    ry: s.explodedRot[1],
    rz: s.explodedRot[2],
    ghost: 1,
    solid: 0,
    drift: 1,
    squash: 1,
  };
}

/**
 * Core Phase 0 hook. ONE master GSAP timeline, ScrollTrigger scrub: 1.
 * GSAP animates plain proxy objects; useFrame reads the proxies and writes
 * to the meshes — GSAP and R3F never touch the same objects.
 */
export function useProtoAssembly({
  registry,
  rootRef,
  shadowRef,
  pressProxy,
  press,
  progressRef,
}: Options) {
  const partsRef = useRef<Record<ProtoPartId, PartProxy> | null>(null);
  if (!partsRef.current) {
    partsRef.current = {
      spring: explodedProxy("spring"),
      stem: explodedProxy("stem"),
      keycap: explodedProxy("keycap"),
    };
  }
  const camRef = useRef({ ...CAMERA_KEYS[0] });
  const globalRef = useRef({ scale: 1 });
  const shadowProxyRef = useRef({ o: 0 });
  const autoFiredRef = useRef(false);

  const camera = useThree((s) => s.camera);

  useLayoutEffect(() => {
    const parts = partsRef.current!;
    // reset to load state so a strict-mode remount rebuilds from clean values
    for (const id of PART_IDS) Object.assign(parts[id], explodedProxy(id));
    Object.assign(camRef.current, CAMERA_KEYS[0]);
    globalRef.current.scale = 1;
    shadowProxyRef.current.o = 0;
    autoFiredRef.current = false;

    const progressEl = document.getElementById("proto-progress");
    const pad = { v: 0 };

    const tl = gsap.timeline({
      defaults: { overwrite: "auto" },
      scrollTrigger: {
        trigger: "#proto-scroll",
        start: "top top",
        end: "bottom bottom",
        scrub: 1, // the 1s smoothing lag is intentional
        onUpdate: (self) => {
          progressRef.current = self.progress;
          if (progressEl) {
            progressEl.textContent = String(Math.round(self.progress * 100)).padStart(3, "0");
          }
          if (self.progress >= PRESS.autoAt) {
            if (!autoFiredRef.current) {
              autoFiredRef.current = true;
              press();
            }
          } else if (self.progress < PRESS.rearmBelow) {
            autoFiredRef.current = false;
          }
        },
      },
    });

    for (const id of PART_IDS) {
      const s = PROTO_PARTS[id];
      const p = parts[id];
      const len = s.tEnd - s.tStart;

      tl.to(p, { drift: 0, duration: len * 0.3, ease: "power1.out" }, s.tStart);

      if (id === "keycap") {
        // slow descend -> hover plateau (solidify) -> seat
        const descendEnd = s.tStart + len * KEYCAP_CHOREO.descendPortion;
        const seatStart =
          s.tStart + len * (KEYCAP_CHOREO.descendPortion + KEYCAP_CHOREO.hoverPortion);
        tl.to(
          p,
          {
            px: s.finalPos[0],
            pz: s.finalPos[2],
            py: s.finalPos[1] + KEYCAP_CHOREO.hoverLift,
            rx: s.finalRot[0],
            ry: s.finalRot[1],
            rz: s.finalRot[2],
            duration: len * KEYCAP_CHOREO.descendPortion,
            ease: "power2.out",
          },
          s.tStart,
        );
        tl.to(
          p,
          { ghost: 0, solid: 1, duration: len * KEYCAP_CHOREO.hoverPortion, ease: "none" },
          descendEnd,
        );
        tl.to(
          p,
          { py: s.finalPos[1], duration: s.tEnd - seatStart, ease: "back.out(1.4)" },
          seatStart,
        );
      } else {
        tl.to(
          p,
          {
            px: s.finalPos[0],
            py: s.finalPos[1],
            pz: s.finalPos[2],
            rx: s.finalRot[0],
            ry: s.finalRot[1],
            rz: s.finalRot[2],
            duration: len * 0.8,
            ease: "expo.out",
          },
          s.tStart,
        );
        tl.to(
          p,
          { ghost: 0, solid: 1, duration: len * 0.35, ease: "none" },
          s.tStart + len * 0.5,
        );
      }
    }

    // the spring compresses ONCE as it lands
    const sd = PROTO_PARTS.spring;
    const springLand = sd.tStart + (sd.tEnd - sd.tStart) * 0.8;
    tl.to(parts.spring, { squash: 0.74, duration: 0.028, ease: "power2.in" }, springLand);
    tl.to(parts.spring, { squash: 1, duration: 0.05, ease: "back.out(2.5)" }, springLand + 0.028);

    // fake contact shadow fades in with the foundation
    tl.to(shadowProxyRef.current, { o: 1, duration: 0.12, ease: "none" }, 0.15);

    // tiny scale settle once the keycap is seated
    tl.to(globalRef.current, { scale: SETTLE.overshoot, duration: 0.012, ease: "power2.in" }, SETTLE.at);
    tl.to(
      globalRef.current,
      { scale: 1, duration: SETTLE.duration, ease: "back.out(1.4)" },
      SETTLE.at + 0.012,
    );

    // camera rig: tween between keys, always power2.inOut
    for (let i = 1; i < CAMERA_KEYS.length; i++) {
      const prev = CAMERA_KEYS[i - 1];
      const k = CAMERA_KEYS[i];
      tl.to(
        camRef.current,
        {
          theta: k.theta,
          dist: k.dist,
          height: k.height,
          targetY: k.targetY,
          duration: k.t - prev.t,
          ease: "power2.inOut",
        },
        prev.t,
      );
    }

    // pad timeline to exactly 1 so t-values map 1:1 onto scroll progress
    tl.set(pad, { v: 1 }, 1);

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
    // refs + press are stable; PROTO_PARTS is module data
  }, [press, progressRef]);

  useFrame(({ clock }) => {
    const parts = partsRef.current!;
    const reg = registry.current;
    const t = clock.elapsedTime;
    const travel = pressProxy.travel;

    for (const id of PART_IDS) {
      const h = reg.get(id);
      if (!h) continue;
      const s = PROTO_PARTS[id];
      const p = parts[id];
      const amp = s.driftAmp * p.drift;
      const seed = s.driftSeed;

      let y = p.py + Math.sin(t * 0.31 + seed * 2.1) * amp * 0.8;
      if (id !== "spring") y -= travel * PRESS.travel; // press rides stem + keycap down
      h.group.position.set(
        p.px + Math.sin(t * 0.42 + seed) * amp,
        y,
        p.pz + Math.cos(t * 0.37 + seed * 1.4) * amp,
      );
      h.group.rotation.set(
        p.rx + Math.sin(t * 0.23 + seed) * 0.45 * p.drift,
        p.ry + Math.sin(t * 0.29 + seed * 1.7) * 0.45 * p.drift,
        p.rz + Math.cos(t * 0.19 + seed * 0.6) * 0.45 * p.drift,
      );

      if (id === "spring") {
        h.inner.scale.y = p.squash * (1 - travel * (PRESS.travel / SPRING_HEIGHT));
      }

      for (const m of h.ghostMaterials) {
        m.opacity = GHOST_BASE_OPACITY * p.ghost * (m.userData.opacityScale ?? 1);
      }
      for (const m of h.solidMaterials) m.opacity = p.solid;
      const ghostVisible = p.ghost > 0.01;
      const solidVisible = p.solid > 0.01;
      for (const mesh of h.ghostMeshes) mesh.visible = ghostVisible;
      for (const mesh of h.solidMeshes) mesh.visible = solidVisible;
    }

    rootRef.current?.scale.setScalar(globalRef.current.scale);
    if (shadowRef.current) shadowRef.current.opacity = shadowProxyRef.current.o * 0.8;

    const cam = camRef.current;
    camera.position.set(Math.sin(cam.theta) * cam.dist, cam.height, Math.cos(cam.theta) * cam.dist);
    camera.lookAt(0, cam.targetY, 0);
  });
}
