"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { gsap } from "@/lib/gsapSetup";
import { bus } from "@/lib/bus";
import { ACCENT } from "@/lib/theme";
import { BOARD, GHOST_KEYS } from "@/lib/keyboardLayout";
import { REVEAL } from "@/lib/revealStates";
import { MOBILE_CAMERA } from "@/lib/assemblyStates";
import type { CamProxy } from "@/components/three/useAssembly";
import type { GhostKeyboardHandles, PlaygroundChannel } from "@/components/three/GhostKeyboard";

type Options = {
  camProxy: RefObject<CamProxy>;
  ghost: RefObject<GhostKeyboardHandles>;
  /** lone-switch contact shadow — faded out as the board takes over */
  contactShadows?: RefObject<THREE.Group | null>;
  /** typing playground per-key glow, added into the instance colors */
  channel?: PlaygroundChannel;
  reduced: boolean;
  isMobile: boolean;
};

// scale the accent in sRGB space — a linear-space multiply gets lifted by the
// output transform (linear 0.035 displays as ~21%), which is why dim additive
// ghosts read hot if you multiplyScalar a linear color
const accentSRGB = new THREE.Color(ACCENT).convertLinearToSRGB();
const tmpColor = new THREE.Color();
const setScaledAccent = (c: THREE.Color, a: number) =>
  c.setRGB(accentSRGB.r * a, accentSRGB.g * a, accentSRGB.b * a, THREE.SRGBColorSpace);
const masterPos = new THREE.Vector3();
const masterTgt = new THREE.Vector3();
const revealPos = new THREE.Vector3(
  BOARD.centerX + Math.sin(REVEAL.camera.azimuth) * REVEAL.camera.radius,
  REVEAL.camera.height,
  BOARD.centerZ + Math.cos(REVEAL.camera.azimuth) * REVEAL.camera.radius,
);
const revealTgt = new THREE.Vector3(BOARD.centerX, REVEAL.camera.targetY, BOARD.centerZ);
const blendTgt = new THREE.Vector3();

const easeInOut = (r: number) => (r < 0.5 ? 2 * r * r : 1 - (-2 * r + 2) ** 2 / 2);
const smooth01 = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/**
 * The keyboard reveal. One scrubbed proxy value r (0..1):
 * camera blends from the master rig to the overhead board framing
 * (power2.inOut — the longest, smoothest move on the site), ghost instances
 * fade in with a radial stagger from the hero ENTER outward, and the
 * ENTER-press ripple rides the same per-instance color path.
 * Desktop: ScrollTrigger scrub over the contact section (reverse = scrub
 * back, no pops). Mobile: one 1.2s tween on section entry. Reduced motion:
 * pinned at r=1.
 */
export function useReveal({
  camProxy,
  ghost,
  contactShadows,
  channel,
  reduced,
  isMobile,
}: Options) {
  const proxyRef = useRef({ r: 0 });
  const lastAppliedR = useRef(-1);
  const rippleRef = useRef({ pending: false, start: -1 });
  const annotationOnRef = useRef(false);

  useLayoutEffect(() => {
    const proxy = proxyRef.current;
    lastAppliedR.current = -1;

    if (reduced) {
      proxy.r = 1;
      return;
    }
    proxy.r = 0;

    if (isMobile) {
      const el = document.getElementById("contact");
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          gsap.to(proxy, {
            r: entry.isIntersecting ? 1 : 0,
            duration: entry.isIntersecting ? REVEAL.mobileDuration : 0.8,
            ease: "power2.inOut",
          });
        },
        { threshold: 0.2 },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        gsap.killTweensOf(proxy);
      };
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#contact",
        start: REVEAL.scrollStart,
        end: REVEAL.scrollEnd,
        scrub: 1,
      },
    });
    tl.to(proxy, { r: 1, duration: 1, ease: "none" });
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [reduced, isMobile]);

  // THE PAYOFF DETAIL: a press pulses a radial ripple through the ghosts
  useEffect(
    () =>
      bus.on("key-ripple", () => {
        rippleRef.current.pending = true;
      }),
    [],
  );

  useFrame(({ camera, clock }) => {
    const r = proxyRef.current.r;
    const t = clock.elapsedTime;

    // ripple wave state
    const rip = rippleRef.current;
    if (rip.pending) {
      rip.start = t;
      rip.pending = false;
    }
    let waveActive = false;
    let wavePos = 0;
    let waveAmp = 0;
    if (rip.start >= 0) {
      const dt = t - rip.start;
      if (dt < REVEAL.ripple.duration) {
        waveActive = true;
        wavePos = dt * REVEAL.ripple.speed;
        waveAmp = REVEAL.ripple.peak * (1 - dt / REVEAL.ripple.duration);
      } else {
        rip.start = -1;
      }
    }

    const mesh = ghost.current.mesh;
    if (mesh) {
      const typing = (channel?.active ?? 0) > 0;
      // rewrite instance colors only when something actually changes
      if (r !== lastAppliedR.current || waveActive || typing) {
        const sigma2 = 2 * REVEAL.ripple.width * REVEAL.ripple.width;
        for (let i = 0; i < GHOST_KEYS.length; i++) {
          const k = GHOST_KEYS[i];
          // radial stagger: keys near ENTER appear first
          const appear = smooth01(r * (1 + REVEAL.stagger) - k.distNorm * REVEAL.stagger);
          let a = REVEAL.ghostBaseAlpha * appear;
          if (waveActive && appear > 0) {
            const d = k.dist - wavePos;
            a += waveAmp * Math.exp(-(d * d) / sigma2);
          }
          if (channel) a += channel.glow[i]; // pressed keys glow
          mesh.setColorAt(i, setScaledAccent(tmpColor, a));
        }
        mesh.instanceColor!.needsUpdate = true;
        // keep updating every frame while a wave or typing is active
        lastAppliedR.current = waveActive || typing ? -1 : r;
      }
      mesh.visible = r > 0.001 || waveActive;
    }
    if (ghost.current.plateMat) {
      ghost.current.plateMat.opacity = REVEAL.plateAlpha * easeInOut(r);
    }
    if (ghost.current.plate) {
      ghost.current.plate.visible = r > 0.001;
    }
    // the hero's ENTER-slot stabilizer materializes with the keyboard context
    if (ghost.current.stabMat) {
      ghost.current.stabMat.opacity = easeInOut(r);
    }
    if (ghost.current.stab) {
      ghost.current.stab.visible = r > 0.001;
    }
    // a lone shadow square under one key of 87 reads wrong from overhead
    if (contactShadows?.current) {
      const fade = 1 - easeInOut(r);
      contactShadows.current.visible = fade > 0.02;
      contactShadows.current.traverse((o) => {
        const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (mat && mat.transparent) mat.opacity = 0.5 * fade;
      });
    }

    // camera: blend on top of whatever the master rig wrote this frame
    const e = easeInOut(r);
    if (e > 0.0001) {
      const m = isMobile ? MOBILE_CAMERA : camProxy.current;
      masterPos.set(Math.sin(m.theta) * m.dist, m.height, Math.cos(m.theta) * m.dist);
      masterTgt.set(0, m.targetY, 0);
      camera.position.lerpVectors(masterPos, revealPos, e);
      blendTgt.lerpVectors(masterTgt, revealTgt, e);
      camera.lookAt(blendTgt);
    }

    // annotation types out as the reveal completes; hides on reverse
    if (!annotationOnRef.current && r >= REVEAL.annotationShowAt) {
      annotationOnRef.current = true;
      bus.emit("reveal-annotation", true);
    } else if (annotationOnRef.current && r < REVEAL.annotationHideAt) {
      annotationOnRef.current = false;
      bus.emit("reveal-annotation", false);
    }
  });

  return { revealRef: proxyRef };
}
