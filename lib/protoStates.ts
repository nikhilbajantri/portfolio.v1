// DATA ONLY — every choreography number for the Phase 0 proto lives here.
// Tuning the feel = editing this file, never the hooks.

export { ACCENT } from "./theme";

export const SPRING_HEIGHT = 0.55;

export type ProtoPartId = "spring" | "stem" | "keycap";

export type PartState = {
  explodedPos: [number, number, number];
  explodedRot: [number, number, number];
  finalPos: [number, number, number];
  finalRot: [number, number, number];
  /** timeline-progress window (0-1) in which this part assembles */
  tStart: number;
  tEnd: number;
  /** idle drift character */
  driftSeed: number;
  driftAmp: number;
};

export const PROTO_PARTS: Record<ProtoPartId, PartState> = {
  spring: {
    explodedPos: [-1.7, 1.7, -1.0],
    explodedRot: [0.8, 0.4, -0.6],
    finalPos: [0, 0, 0],
    finalRot: [0, 0, 0],
    tStart: 0.1,
    tEnd: 0.34,
    driftSeed: 1.3,
    driftAmp: 0.22,
  },
  stem: {
    explodedPos: [1.9, 0.4, 0.4],
    explodedRot: [-0.5, 1.0, 0.7],
    finalPos: [0, SPRING_HEIGHT, 0],
    finalRot: [0, 0, 0],
    tStart: 0.36,
    tEnd: 0.58,
    driftSeed: 4.1,
    driftAmp: 0.26,
  },
  keycap: {
    explodedPos: [0.9, 1.3, -1.2],
    explodedRot: [0.35, -0.5, 0.15],
    finalPos: [0, 0.85, 0],
    finalRot: [0, 0, 0],
    tStart: 0.6,
    tEnd: 0.88,
    driftSeed: 7.7,
    driftAmp: 0.3,
  },
};

/** keycap sub-choreography: slow descend -> hover plateau -> seat */
export const KEYCAP_CHOREO = {
  descendPortion: 0.5,
  hoverPortion: 0.2,
  seatPortion: 0.3,
  hoverLift: 0.5,
};

/** the tiny scale settle right after everything is seated */
export const SETTLE = {
  at: 0.885,
  overshoot: 1.02,
  duration: 0.045,
};

export const PRESS = {
  /** world units the keycap + stem travel down */
  travel: 0.18,
  downDuration: 0.11,
  holdSeconds: 0.06,
  releaseDuration: 0.34,
  releaseEase: "back.out(2.2)",
  /** raw scroll progress that fires the one-shot auto-press */
  autoAt: 0.96,
  /** raw scroll progress past which the key is live (click / Enter) */
  liveAt: 0.93,
  /** scrolling back above this re-arms the auto-press */
  rearmBelow: 0.88,
};

export type CameraKey = {
  t: number;
  theta: number; // orbit angle around Y (radians)
  dist: number;
  height: number;
  targetY: number;
};

export const CAMERA_KEYS: CameraKey[] = [
  { t: 0.0, theta: 0.95, dist: 5.6, height: 1.9, targetY: 0.7 },
  { t: 0.13, theta: 0.75, dist: 4.0, height: 0.8, targetY: 0.3 }, // low + close for the spring landing
  { t: 0.34, theta: 0.75, dist: 4.0, height: 0.8, targetY: 0.3 }, // hold
  { t: 0.58, theta: 0.05, dist: 4.5, height: 1.6, targetY: 0.55 }, // rise + orbit ~40deg
  { t: 0.9, theta: 0.45, dist: 5.9, height: 1.8, targetY: 0.65 }, // product-shot pullback
];
