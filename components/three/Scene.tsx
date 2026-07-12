"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { PartRegistry } from "@/components/three/partRegistry";
import KeyModel from "@/components/three/KeyModel";
import SceneChrome from "@/components/three/SceneChrome";
import GhostKeyboard, { type GhostKeyboardHandles } from "@/components/three/GhostKeyboard";
import { useAssembly } from "@/components/three/useAssembly";
import { useReveal } from "@/components/three/useReveal";
import { usePressAnimation } from "@/components/three/usePressAnimation";
import { useLegend } from "@/components/three/legendTexture";
import { ASSEMBLY_PRESS } from "@/lib/assemblyStates";
import { bus } from "@/lib/bus";
import { CONTENT } from "@/lib/content";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

/** exposes renderer.info on window.__perf for draw-call verification */
function PerfProbe() {
  const gl = useThree((s) => s.gl);
  const frame = useRef(0);
  useFrame(() => {
    frame.current += 1;
    if (frame.current % 60 === 0) {
      (window as unknown as Record<string, unknown>).__perf = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      };
    }
  });
  return null;
}

/** conductor: registry + assembly scrub + press/legend/ENTER wiring */
export default function Scene() {
  const registry = useRef<PartRegistry>(new Map());
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.MeshBasicMaterial>(null);
  const progressRef = useRef(0);
  const twitchRef = useRef({ frames: 0 });
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const ghostHandles = useRef<GhostKeyboardHandles>({ mesh: null, plate: null, plateMat: null });

  const contactModeRef = useRef(false);
  const pressedOnceRef = useRef(false);
  const autoFiredRef = useRef(false);
  const pressSourceRef = useRef<"auto" | "user">("auto");

  const legend = useLegend();
  const legendRef = useRef(legend);
  legendRef.current = legend;

  const { pressProxy, press } = usePressAnimation(() => {
    // BOTTOM-OUT: the legend "N" flash + the name types out, first time only
    if (!pressedOnceRef.current) {
      pressedOnceRef.current = true;
      if (legendRef.current.getLabel() === "") legendRef.current.flash("N");
      bus.emit("name-type");
    }
    bus.emit("key-ripple"); // Phase 4.5 ghost keyboard pulse (no-op until then)
    // ENTER fusion: a *user* press in the contact section opens the contact action
    if (contactModeRef.current && pressSourceRef.current === "user") {
      window.location.href = `mailto:${CONTENT.contact.email}`;
    }
  });

  const { camProxy } = useAssembly({
    registry,
    rootRef,
    shadowRef,
    progressRef,
    twitchRef,
    pressProxy,
    reduced,
    isMobile,
  });

  // subscribed after useAssembly so its camera blend wins the frame
  useReveal({ camProxy, ghost: ghostHandles, reduced, isMobile });

  const isLive = () => reduced || progressRef.current >= ASSEMBLY_PRESS.liveAt;
  const pressFrom = (source: "auto" | "user") => {
    pressSourceRef.current = source;
    press();
  };

  // auto-press when the scrub crosses the end-of-assembly threshold
  useFrame(() => {
    const p = progressRef.current;
    if (reduced) return;
    if (p >= ASSEMBLY_PRESS.autoAt) {
      if (!autoFiredRef.current) {
        autoFiredRef.current = true;
        pressFrom("auto");
      }
    } else if (p < ASSEMBLY_PRESS.rearmBelow) {
      autoFiredRef.current = false;
    }
  });

  // physical Enter key presses the key once it's live
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.key !== "Enter") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "A" || target.tagName === "BUTTON")) return;
      if (isLive()) pressFrom("user");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // contact section: legend crossfades to ENTER; the key becomes the contact action
  useEffect(() => {
    const el = document.getElementById("contact");
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        contactModeRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          legendRef.current.crossfadeTo("ENTER");
        } else {
          legendRef.current.crossfadeTo(pressedOnceRef.current ? "N" : "", 0.25);
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // reduced motion: key is immediately live and labelled
  useEffect(() => {
    if (reduced) legendRef.current.crossfadeTo("ENTER", 0.01);
  }, [reduced]);

  // hidden a11y button in the contact section
  useEffect(
    () =>
      bus.on("user-press", () => {
        if (isLive()) pressFrom("user");
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // project cards entering the viewport twitch the stem
  useEffect(
    () =>
      bus.on("stem-twitch", () => {
        twitchRef.current.frames = 2;
      }),
    [],
  );

  return (
    <>
      <PerfProbe />
      <SceneChrome shadowRef={shadowRef} />
      {/* scenery, not actors — present from the start so the hero's position
          is honest; invisible until the reveal fades it in */}
      <GhostKeyboard handles={ghostHandles} />
      <group ref={rootRef}>
        <KeyModel
          registry={registry}
          legendMaterial={legend.material}
          onKeycapClick={() => {
            if (isLive()) pressFrom("user");
          }}
          onKeycapHover={(over) => {
            document.body.style.cursor = over && isLive() ? "pointer" : "";
          }}
        />
      </group>
    </>
  );
}
