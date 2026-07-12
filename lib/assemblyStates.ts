// DATA ONLY — every choreography number for the full assembly lives here.
// Tuning the site = editing this file, never the hooks.
//
// World-space stack (y): PCB top -0.30 | bottom housing -0.30..0.20 |
// spring base 0.16 | top housing 0.20..0.50 | stem base 0.71 | keycap base 1.0

// NB: the stabilizer wire is no longer part of the lone-switch assembly —
// a stab belongs to a 2u+ key, so it appears only in the reveal, mounted at
// the ends of the ENTER slot (see GhostKeyboard).
export type AssemblyPartId =
  | "pcb"
  | "solderL"
  | "solderR"
  | "bottomHousing"
  | "leafL"
  | "leafR"
  | "spring"
  | "stem"
  | "topHousing"
  | "keycap";

export type AssemblyPartState = {
  explodedPos: [number, number, number];
  explodedRot: [number, number, number];
  finalPos: [number, number, number];
  finalRot: [number, number, number];
  tStart: number;
  tEnd: number;
  driftSeed: number;
  driftAmp: number;
  /** spring: compress once on landing */
  squashOnLand?: boolean;
  /** keycap: descend -> hover plateau -> seat */
  hover?: boolean;
};

export const PART_IDS: AssemblyPartId[] = [
  "pcb",
  "solderL",
  "solderR",
  "bottomHousing",
  "leafL",
  "leafR",
  "spring",
  "stem",
  "topHousing",
  "keycap",
];

const FINALS: Record<AssemblyPartId, { pos: [number, number, number]; rot: [number, number, number] }> = {
  pcb: { pos: [0, -0.36, 0], rot: [0, 0, 0] },
  solderL: { pos: [-0.28, -0.27, 0.45], rot: [0, 0, 0] },
  solderR: { pos: [0.38, -0.27, 0.45], rot: [0, 0, 0] },
  bottomHousing: { pos: [0, -0.3, 0], rot: [0, 0, 0] },
  leafL: { pos: [-0.42, -0.1, 0.3], rot: [0, 0, 0] },
  leafR: { pos: [-0.42, -0.1, 0.0], rot: [0, 0, 0] },
  spring: { pos: [0, 0.16, 0], rot: [0, 0, 0] },
  stem: { pos: [0, 0.71, 0], rot: [0, 0, 0] },
  topHousing: { pos: [0, 0.2, 0], rot: [0, 0, 0] },
  keycap: { pos: [0, 1.0, 0], rot: [0, 0, 0] },
};

/** true mechanical build order, bottom to top */
const TIMES: Record<AssemblyPartId, [number, number]> = {
  pcb: [0.16, 0.24],
  solderL: [0.2, 0.26],
  solderR: [0.22, 0.28],
  bottomHousing: [0.24, 0.32],
  leafL: [0.32, 0.4],
  leafR: [0.34, 0.42],
  spring: [0.38, 0.48],
  stem: [0.44, 0.52],
  topHousing: [0.54, 0.68],
  keycap: [0.76, 0.9],
};

// seeded scatter — identical layout every visit
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260712);

export const ASSEMBLY_PARTS = Object.fromEntries(
  PART_IDS.map((id, i) => {
    const azimuth = rand() * Math.PI * 2;
    const radius = 2.2 + rand() * 1.6;
    const pos: [number, number, number] = [
      Math.cos(azimuth) * radius,
      0.2 + rand() * 2.4,
      Math.sin(azimuth) * radius,
    ];
    const rot: [number, number, number] = [
      (rand() - 0.5) * 2.2,
      (rand() - 0.5) * 2.2,
      (rand() - 0.5) * 2.2,
    ];
    const state: AssemblyPartState = {
      explodedPos: pos,
      explodedRot: rot,
      finalPos: FINALS[id].pos,
      finalRot: FINALS[id].rot,
      tStart: TIMES[id][0],
      tEnd: TIMES[id][1],
      driftSeed: 1 + i * 1.7,
      driftAmp: 0.16 + rand() * 0.14,
      squashOnLand: id === "spring",
      hover: id === "keycap",
    };
    return [id, state];
  }),
) as Record<AssemblyPartId, AssemblyPartState>;

export const KEYCAP_CHOREO = {
  descendPortion: 0.5,
  hoverPortion: 0.35, // plateau ~0.83-0.88
  seatPortion: 0.15,
  hoverLift: 0.55,
};

/** 0.90-0.95 — THE LOCK: emissive pulse + settle, then stillness */
export const LOCK = {
  pulseAt: 0.9,
  pulseRise: 0.018,
  pulseFall: 0.032,
  pulsePeak: 1.0, // pushes emissive past the bloom threshold at the seam moment
  settleAt: 0.925,
  settleOvershoot: 1.02,
  settleDuration: 0.03,
};

export const ASSEMBLY_PRESS = {
  /** raw scroll progress past which the key is live (click / Enter) */
  liveAt: 0.93,
  /** raw scroll progress that fires the one-shot auto-press */
  autoAt: 0.965,
  rearmBelow: 0.85,
};

/**
 * Mobile (< lg): NO scrub. Four discrete steps triggered by section entry,
 * each a fixed 1.2s tween of the master timeline's progress. Camera fixed.
 */
export const MOBILE_STEPS: Array<{ selector: string; progress: number }> = [
  { selector: "#about", progress: 0.33 }, // foundation
  { selector: "#projects", progress: 0.53 }, // mechanism
  { selector: "#projects article:nth-of-type(2)", progress: 0.75 }, // enclosure
  { selector: "#assembly-end", progress: 1.0 }, // keycap + lock (press auto-fires)
];

export const MOBILE_STEP_DURATION = 1.2;

export type CameraKey = {
  t: number;
  theta: number;
  dist: number;
  height: number;
  targetY: number;
};

/** fixed portrait framing for the mobile discrete mode */
export const MOBILE_CAMERA: CameraKey = { t: 0, theta: 0.5, dist: 8.6, height: 2.6, targetY: 0.55 };

export const ASSEMBLY_CAMERA: CameraKey[] = [
  { t: 0.0, theta: 0.9, dist: 7.2, height: 2.4, targetY: 0.7 },
  { t: 0.16, theta: 0.62, dist: 4.6, height: 0.3, targetY: -0.2 }, // low, close to the PCB
  { t: 0.32, theta: 0.62, dist: 4.6, height: 0.3, targetY: -0.2 }, // hold
  { t: 0.5, theta: -0.1, dist: 5.0, height: 1.6, targetY: 0.45 }, // rise + orbit ~40deg
  { t: 0.74, theta: 0.28, dist: 5.4, height: 1.9, targetY: 0.5 },
  { t: 0.92, theta: 0.45, dist: 6.6, height: 2.1, targetY: 0.7 }, // product shot
];
