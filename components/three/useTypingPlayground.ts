"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { gsap } from "@/lib/gsapSetup";
import { bus } from "@/lib/bus";
import { playThock } from "@/lib/thock";
import { soundPref } from "@/lib/soundPref";
import { PRESS } from "@/lib/protoStates";
import { CODE_TO_INDEX, GHOST_CAP_BASE_Y, GHOST_KEYS } from "@/lib/keyboardLayout";
import type { GhostKeyboardHandles, PlaygroundChannel } from "@/components/three/GhostKeyboard";

type Options = {
  ghost: RefObject<GhostKeyboardHandles>;
  channel: PlaygroundChannel;
  revealRef: RefObject<{ r: number }>;
  contactModeRef: RefObject<boolean>;
  pressHero: () => void;
};

type KeyState = {
  idx: number;
  v: { t: number }; // travel 0..1
  down: boolean;
  tiltX: number;
  tiltZ: number;
};

const PREVENT_SCROLL = new Set([
  "Space",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
]);

const ECHO_CAP = 40;
const IDLE_FADE_MS = 4000;

function isEditableFocused() {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

/**
 * WORKSTREAM B: after the reveal, the visitor's physical keyboard drives the
 * ghost board. Capture is strictly gated (reveal complete + contact in view
 * + no editable focused + not Escape-released), Tab is NEVER touched, and
 * preventDefault only fires on keys that would scroll the page.
 */
export function useTypingPlayground({
  ghost,
  channel,
  revealRef,
  contactModeRef,
  pressHero,
}: Options) {
  const keysRef = useRef(new Map<string, KeyState>());
  const dirtyRef = useRef(new Set<number>());
  const releasedRef = useRef(false); // Escape releases until contact re-enters
  const hintShownRef = useRef(false);
  const hintClearedRef = useRef(false);
  const bufferRef = useRef("");
  const idleTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const captureActive = () =>
      revealRef.current.r > 0.97 &&
      contactModeRef.current === true &&
      !releasedRef.current &&
      !isEditableFocused();

    const echo = (next: string) => {
      bufferRef.current = next.slice(-ECHO_CAP);
      bus.emit("term-echo", bufferRef.current);
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        bufferRef.current = "";
        bus.emit("term-echo", null); // fade back to the resting line
      }, IDLE_FADE_MS);
    };

    const clearHint = () => {
      if (hintShownRef.current && !hintClearedRef.current) {
        hintClearedRef.current = true;
        bus.emit("playground-hint", false);
      }
    };

    const pressGhost = (state: KeyState, key: GhostKeyState) => {
      state.down = true;
      state.tiltX = Math.cos(key.tiltTheta) * key.tiltAmp;
      state.tiltZ = Math.sin(key.tiltTheta) * key.tiltAmp;
      gsap.killTweensOf(state.v);
      gsap.to(state.v, {
        t: 1,
        duration: PRESS.downDuration * (0.94 + Math.random() * 0.12), // ±10ms-ish
        ease: "power3.in",
      });
      if (soundPref.get()) playThock(0.28); // ghosts quieter than the hero
    };

    type GhostKeyState = { tiltTheta: number; tiltAmp: number };
    const tiltFor = (): GhostKeyState => ({
      tiltTheta: Math.random() * Math.PI * 2,
      tiltAmp: (0.3 + Math.random() * 0.5) * (Math.PI / 180), // 0.3-0.8°
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") return; // focus navigation must keep working
      if (e.metaKey || e.ctrlKey || e.altKey) return; // never eat shortcuts
      if (!captureActive()) return;

      if (e.key === "Escape") {
        releasedRef.current = true;
        window.clearTimeout(idleTimerRef.current);
        bufferRef.current = "";
        bus.emit("term-echo", null);
        return;
      }

      if (PREVENT_SCROLL.has(e.code)) e.preventDefault();
      clearHint();

      // terminal echo (repeats allowed so held Backspace edits naturally)
      if (e.key === "Backspace") {
        echo(bufferRef.current.slice(0, -1));
      } else if (e.key.length === 1) {
        echo(bufferRef.current + e.key);
      }

      if (e.repeat) return; // no re-press animation on auto-repeat

      if (e.code === "Enter") {
        pressHero(); // the hero IS the Enter key
        return;
      }

      const idx = CODE_TO_INDEX.get(e.code);
      if (idx === undefined) return;
      let state = keysRef.current.get(e.code);
      if (!state) {
        state = { idx, v: { t: 0 }, down: false, tiltX: 0, tiltZ: 0 };
        keysRef.current.set(e.code, state);
      }
      if (state.down) return;
      pressGhost(state, tiltFor());
      dirtyRef.current.add(idx);
    };

    const release = (state: KeyState) => {
      state.down = false;
      gsap.killTweensOf(state.v);
      gsap.to(state.v, {
        t: 0,
        duration: PRESS.releaseDuration * (0.9 + Math.random() * 0.2),
        ease: PRESS.releaseEase, // same overshoot as the hero
      });
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const state = keysRef.current.get(e.code);
      if (state?.down) release(state);
    };

    const onBlur = () => {
      keysRef.current.forEach((state) => {
        if (state.down) release(state);
      });
    };

    // Escape release re-arms when the contact section re-enters
    const offVisible = bus.on("contact-visible", (visible) => {
      if (visible) {
        releasedRef.current = false;
        if (!hintShownRef.current && revealRef.current.r > 0.5) {
          hintShownRef.current = true;
          bus.emit("playground-hint", true);
        }
      }
    });

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.clearTimeout(idleTimerRef.current);
      offVisible();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // apply travel/tilt to instance matrices; publish glow for the color loop
  const m = useRef(new THREE.Matrix4()).current;
  const q = useRef(new THREE.Quaternion()).current;
  const euler = useRef(new THREE.Euler()).current;
  const pos = useRef(new THREE.Vector3()).current;
  const scl = useRef(new THREE.Vector3()).current;

  useFrame(() => {
    const mesh = ghost.current.mesh;
    if (!mesh) return;
    let active = 0;
    let touched = false;
    keysRef.current.forEach((state) => {
      const v = state.v.t;
      const k = GHOST_KEYS[state.idx];
      const prev = channel.travel[state.idx];
      if (v === prev && v === 0 && !state.down) return;
      if (v > 0.001 || state.down) active += 1;

      channel.travel[state.idx] = v;
      channel.glow[state.idx] = 0.25 * v; // ~0.3 opacity-equivalent at peak

      euler.set(
        k.restRot[0] + state.tiltX * v,
        k.restRot[1],
        k.restRot[2] + state.tiltZ * v,
      );
      q.setFromEuler(euler);
      pos.set(k.x, GHOST_CAP_BASE_Y - v * PRESS.travel * k.travelScale, k.z);
      scl.set(k.sx, 1, 1);
      m.compose(pos, q, scl);
      mesh.setMatrixAt(state.idx, m);
      touched = true;
    });
    channel.active = active;
    if (touched) mesh.instanceMatrix.needsUpdate = true;
  });
}
