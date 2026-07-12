"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { PartRegistry } from "@/components/three/partRegistry";
import KeyModel from "@/components/three/KeyModel";
import SceneChrome from "@/components/three/SceneChrome";
import GhostKeyboard, {
  createPlaygroundChannel,
  type GhostKeyboardHandles,
} from "@/components/three/GhostKeyboard";
import { useAssembly } from "@/components/three/useAssembly";
import { useReveal } from "@/components/three/useReveal";
import { useTypingPlayground } from "@/components/three/useTypingPlayground";
import { usePressAnimation } from "@/components/three/usePressAnimation";
import { playThock } from "@/lib/thock";
import { soundPref } from "@/lib/soundPref";
import { useLegend } from "@/components/three/legendTexture";
import { gsap } from "@/lib/gsapSetup";
import { ASSEMBLY_PRESS } from "@/lib/assemblyStates";
import { bus } from "@/lib/bus";
import { CONTENT } from "@/lib/content";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Exposes renderer.info on window.__perf for draw-call verification.
 * autoReset is disabled so the numbers accumulate across ALL passes of a
 * frame (scene + composer); this probe runs first each frame (priority -1),
 * reads the previous frame's totals, then resets.
 */
function PerfProbe() {
  const gl = useThree((s) => s.gl);
  const frame = useRef(0);
  useEffect(() => {
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = true;
    };
  }, [gl]);
  useFrame(() => {
    frame.current += 1;
    if (frame.current % 30 === 0) {
      (window as unknown as Record<string, unknown>).__perf = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      };
    }
    gl.info.reset();
  }, -1);
  return null;
}

/** conductor: registry + assembly scrub + press/legend/ENTER wiring */
export default function Scene() {
  const registry = useRef<PartRegistry>(new Map());
  const rootRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const twitchRef = useRef({ frames: 0 });
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const ghostHandles = useRef<GhostKeyboardHandles>({
    mesh: null,
    plate: null,
    plateMat: null,
    stab: null,
    stabMat: null,
  });

  const contactModeRef = useRef(false);
  const pressedOnceRef = useRef(false);
  const autoFiredRef = useRef(false);
  const pressSourceRef = useRef<"auto" | "user">("auto");

  const legend = useLegend();
  const legendRef = useRef(legend);
  legendRef.current = legend;

  // press-glow: HDR emissive kick on the stem, the bloom's main customer
  const glowRef = useRef({ e: 0 });

  const { pressProxy, press } = usePressAnimation(() => {
    gsap.killTweensOf(glowRef.current);
    glowRef.current.e = 1.6;
    gsap.to(glowRef.current, { e: 0, duration: 0.35, ease: "power2.out" });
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
    progressRef,
    twitchRef,
    pressProxy,
    glowRef,
    reduced,
    isMobile,
  });

  const contactShadowsRef = useRef<THREE.Group>(null);
  const channelRef = useRef(createPlaygroundChannel());

  // subscribed after useAssembly so its camera blend wins the frame
  const { revealRef } = useReveal({
    camProxy,
    ghost: ghostHandles,
    contactShadows: contactShadowsRef,
    channel: channelRef.current,
    reduced,
    isMobile,
  });

  // WORKSTREAM B: the visitor's keyboard drives the ghost board
  useTypingPlayground({
    ghost: ghostHandles,
    channel: channelRef.current,
    revealRef,
    contactModeRef,
    pressHero: () => {
      if (isLive()) pressFrom("user");
    },
  });

  // A7: cursor parallax — desktop only, lerped, blended out while any
  // scrub-driven camera move (assembly progress or reveal) is active
  const parallaxRef = useRef({ px: 0, py: 0, w: 0, lastP: -1, lastR: -1, lastMove: -10 });
  useFrame(({ camera, pointer, clock }) => {
    if (isMobile || reduced) return;
    const s = parallaxRef.current;
    const t = clock.elapsedTime;
    const p = progressRef.current;
    const r = revealRef.current.r;
    if (Math.abs(p - s.lastP) > 5e-4 || Math.abs(r - s.lastR) > 5e-4) {
      s.lastMove = t;
      s.lastP = p;
      s.lastR = r;
    }
    const targetW = t - s.lastMove < 0.3 ? 0 : 1;
    s.w += (targetW - s.w) * 0.05;
    s.px += (pointer.x - s.px) * 0.05;
    s.py += (pointer.y - s.py) * 0.05;
    if (s.w < 0.001) return;
    camera.rotateY(-s.px * s.w * 0.026); // ~1.5 deg max
    camera.rotateX(s.py * s.w * 0.017); // ~1 deg max
  });

  const isLive = () => reduced || progressRef.current >= ASSEMBLY_PRESS.liveAt;
  const pressFrom = (source: "auto" | "user") => {
    pressSourceRef.current = source;
    // sound only on user presses — those are real gestures, so the
    // AudioContext is never created from a scroll-driven auto-press
    if (source === "user" && soundPref.get()) playThock(0.7);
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
        bus.emit("contact-visible", entry.isIntersecting);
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
      <SceneChrome shadowsRef={contactShadowsRef} />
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
