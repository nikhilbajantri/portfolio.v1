"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap, ScrollTrigger } from "@/lib/gsapSetup";
import {
  ASSEMBLY_CAMERA,
  ASSEMBLY_PARTS,
  KEYCAP_CHOREO,
  LOCK,
  MOBILE_CAMERA,
  MOBILE_STEP_DURATION,
  MOBILE_STEPS,
  PART_IDS,
  type AssemblyPartId,
  type CameraKey,
} from "@/lib/assemblyStates";
import { PRESS, SPRING_HEIGHT } from "@/lib/protoStates";
import { GHOST_BASE_OPACITY, type PartRegistry } from "@/components/three/partRegistry";
import type { PressProxy } from "@/components/three/usePressAnimation";

type PartProxy = {
  px: number;
  py: number;
  pz: number;
  rx: number;
  ry: number;
  rz: number;
  ghost: number;
  solid: number;
  drift: number;
  squash: number;
};

export type CamProxy = CameraKey; // theta/dist/height/targetY (t unused at runtime)

type Options = {
  registry: RefObject<PartRegistry>;
  rootRef: RefObject<THREE.Group | null>;
  shadowRef: RefObject<THREE.MeshBasicMaterial | null>;
  /** raw scroll progress of the assembly track, for live/auto-press gating */
  progressRef: RefObject<number>;
  /** stem twitch: applier dips the stem while frames > 0 */
  twitchRef: RefObject<{ frames: number }>;
  pressProxy?: PressProxy;
  reduced: boolean;
  /** below lg: discrete IO-driven steps instead of scrub, fixed camera */
  isMobile: boolean;
};

function explodedProxy(id: AssemblyPartId): PartProxy {
  const s = ASSEMBLY_PARTS[id];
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

function finalProxy(id: AssemblyPartId): PartProxy {
  const s = ASSEMBLY_PARTS[id];
  return {
    px: s.finalPos[0],
    py: s.finalPos[1],
    pz: s.finalPos[2],
    rx: s.finalRot[0],
    ry: s.finalRot[1],
    rz: s.finalRot[2],
    ghost: 0,
    solid: 1,
    drift: 0,
    squash: 1,
  };
}

/**
 * The master timeline: ONE GSAP timeline, ScrollTrigger scrub: 1 over
 * #assembly-track. GSAP animates plain proxies; useFrame writes proxies to
 * the registered part handles. Returns the camera proxy so the Phase 4.5
 * reveal can blend on top of it.
 */
export function useAssembly({
  registry,
  rootRef,
  shadowRef,
  progressRef,
  twitchRef,
  pressProxy,
  reduced,
  isMobile,
}: Options) {
  const partsRef = useRef<Record<AssemblyPartId, PartProxy> | null>(null);
  if (!partsRef.current) {
    partsRef.current = Object.fromEntries(
      PART_IDS.map((id) => [id, explodedProxy(id)]),
    ) as Record<AssemblyPartId, PartProxy>;
  }
  const camRef = useRef<CamProxy>({ ...ASSEMBLY_CAMERA[0] });
  const globalRef = useRef({ scale: 1 });
  const shadowProxyRef = useRef({ o: 0 });
  const lockRef = useRef({ e: 0 });

  const camera = useThree((s) => s.camera);

  useLayoutEffect(() => {
    const parts = partsRef.current!;

    if (reduced) {
      // fully assembled, static, product-shot camera — site 100% usable
      for (const id of PART_IDS) Object.assign(parts[id], finalProxy(id));
      Object.assign(camRef.current, ASSEMBLY_CAMERA[ASSEMBLY_CAMERA.length - 1]);
      shadowProxyRef.current.o = 1;
      globalRef.current.scale = 1;
      progressRef.current = 1;
      return;
    }

    // reset to load state so a strict-mode remount rebuilds from clean values
    for (const id of PART_IDS) Object.assign(parts[id], explodedProxy(id));
    Object.assign(camRef.current, ASSEMBLY_CAMERA[0]);
    globalRef.current.scale = 1;
    shadowProxyRef.current.o = 0;
    lockRef.current.e = 0;

    const pad = { v: 0 };
    const tl = gsap.timeline({ defaults: { overwrite: "auto" }, paused: isMobile });

    for (const id of PART_IDS) {
      const s = ASSEMBLY_PARTS[id];
      const p = parts[id];
      const len = s.tEnd - s.tStart;

      tl.to(p, { drift: 0, duration: len * 0.3, ease: "power1.out" }, s.tStart);

      if (s.hover) {
        // keycap: slow descend -> hover plateau (solidify) -> seat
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
        tl.to(p, { ghost: 0, solid: 1, duration: len * 0.35, ease: "none" }, s.tStart + len * 0.5);
      }

      if (s.squashOnLand) {
        const land = s.tStart + len * 0.8;
        tl.to(p, { squash: 0.74, duration: 0.028, ease: "power2.in" }, land);
        tl.to(p, { squash: 1, duration: 0.05, ease: "back.out(2.5)" }, land + 0.028);
      }
    }

    // contact shadow with the foundation
    tl.to(shadowProxyRef.current, { o: 1, duration: 0.12, ease: "none" }, 0.17);

    // THE LOCK: emissive pulse along the seams, then the settle, then stillness
    tl.to(lockRef.current, { e: LOCK.pulsePeak, duration: LOCK.pulseRise, ease: "power2.in" }, LOCK.pulseAt);
    tl.to(lockRef.current, { e: 0, duration: LOCK.pulseFall, ease: "power2.out" }, LOCK.pulseAt + LOCK.pulseRise);
    tl.to(globalRef.current, { scale: LOCK.settleOvershoot, duration: 0.01, ease: "power2.in" }, LOCK.settleAt);
    tl.to(
      globalRef.current,
      { scale: 1, duration: LOCK.settleDuration, ease: "back.out(1.4)" },
      LOCK.settleAt + 0.01,
    );

    // camera rig — power2.inOut everywhere
    for (let i = 1; i < ASSEMBLY_CAMERA.length; i++) {
      const prev = ASSEMBLY_CAMERA[i - 1];
      const k = ASSEMBLY_CAMERA[i];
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

    if (isMobile) {
      // discrete steps: section entries tween the master timeline forward
      const cleanups: Array<() => void> = [];
      MOBILE_STEPS.forEach((step) => {
        const el = document.querySelector(step.selector);
        if (!el) return;
        const io = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting && tl.progress() < step.progress - 0.001) {
              gsap.to(tl, {
                progress: step.progress,
                duration: MOBILE_STEP_DURATION,
                ease: "power2.inOut",
                overwrite: true,
                onUpdate: () => {
                  progressRef.current = tl.progress();
                },
              });
            }
          },
          { rootMargin: "0px 0px -20% 0px" },
        );
        io.observe(el);
        cleanups.push(() => io.disconnect());
      });
      return () => {
        cleanups.forEach((c) => c());
        gsap.killTweensOf(tl);
        tl.kill();
      };
    }

    const st = ScrollTrigger.create({
      trigger: "#assembly-track",
      start: "top top",
      end: "bottom bottom",
      scrub: 1, // the 1s smoothing lag is intentional
      animation: tl,
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });

    return () => {
      st.kill();
      tl.kill();
    };
  }, [reduced, isMobile, progressRef]);

  useFrame(({ clock }) => {
    const parts = partsRef.current!;
    const reg = registry.current;
    const t = clock.elapsedTime;
    const travel = pressProxy?.travel ?? 0;
    const lockE = lockRef.current.e;

    for (const id of PART_IDS) {
      const h = reg.get(id);
      if (!h) continue;
      const s = ASSEMBLY_PARTS[id];
      const p = parts[id];
      const amp = s.driftAmp * p.drift;
      const seed = s.driftSeed;

      let y = p.py + Math.sin(t * 0.31 + seed * 2.1) * amp * 0.8;
      if (id === "keycap" || id === "stem") {
        y -= travel * PRESS.travel; // the press rides stem + keycap down
        if (id === "stem" && twitchRef.current.frames > 0) y -= 0.05; // project-card twitch
      }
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

      if (s.squashOnLand) {
        h.inner.scale.y = p.squash * (1 - travel * (PRESS.travel / SPRING_HEIGHT));
      }

      for (const m of h.ghostMaterials) {
        m.opacity = GHOST_BASE_OPACITY * p.ghost * (m.userData.opacityScale ?? 1);
      }
      for (const m of h.solidMaterials) {
        m.opacity = p.solid;
        if ("emissiveIntensity" in m) {
          (m as THREE.MeshStandardMaterial).emissiveIntensity = lockE;
        }
      }
      const ghostVisible = p.ghost > 0.01;
      const solidVisible = p.solid > 0.01;
      for (const mesh of h.ghostMeshes) mesh.visible = ghostVisible;
      for (const mesh of h.solidMeshes) mesh.visible = solidVisible;
    }

    if (twitchRef.current.frames > 0) twitchRef.current.frames -= 1;

    rootRef.current?.scale.setScalar(globalRef.current.scale);
    if (shadowRef.current) shadowRef.current.opacity = shadowProxyRef.current.o * 0.8;

    // mobile: fixed portrait camera; desktop: the scrubbed rig
    const cam = isMobile ? MOBILE_CAMERA : camRef.current;
    camera.position.set(Math.sin(cam.theta) * cam.dist, cam.height, Math.cos(cam.theta) * cam.dist);
    camera.lookAt(0, cam.targetY, 0);
  });

  return { camProxy: camRef };
}
