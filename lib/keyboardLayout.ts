// DATA — TKL (tenkeyless) ANSI layout in keyboard units, generated from row
// specs (never hand-place 80 meshes). The hero ENTER key sits at world (0,0):
// the whole layout is offset so ENTER's true position IS the hero's assembled
// position — the hero key never moves to "join" the keyboard.
//
// Every key carries its KeyboardEvent.code so the visitor's physical keyboard
// drives the on-screen board, plus seeded imperfections (resting rotation
// ±1°, press-depth ±5%) — machine-perfect uniformity is a CGI tell.

import { CAP } from "@/lib/capSpec";

export const U = 1.9; // world units per 1u of key pitch
export const CAP_W = CAP.width; // ghost caps match the hero silhouette
export const GHOST_CAP_BASE_Y = 1.0; // same base height as the hero keycap

type RawKey = { cx: number; zu: number; w: number; code: string; enter?: boolean };

function row(pairs: Array<[string, number]>, zu: number): RawKey[] {
  let cursor = 0;
  return pairs.map(([code, w]) => {
    const cx = cursor + w / 2;
    cursor += w;
    return { cx, zu, w, code, enter: code === "Enter" };
  });
}

const NAV_X = [15.75, 16.75, 17.75];
const nav = (zu: number, codes: [string, string, string]): RawKey[] =>
  NAV_X.map((cx, i) => ({ cx, zu, w: 1, code: codes[i] }));

const one = (codes: string[]): Array<[string, number]> => codes.map((c) => [c, 1]);

const F_ROW: RawKey[] = [
  { cx: 0.5, zu: -3.25, w: 1, code: "Escape" },
  ...[2.5, 3.5, 4.5, 5.5, 7, 8, 9, 10, 11.5, 12.5, 13.5, 14.5].map((cx, i) => ({
    cx,
    zu: -3.25,
    w: 1,
    code: `F${i + 1}`,
  })),
  ...nav(-3.25, ["PrintScreen", "ScrollLock", "Pause"]),
];

const RAW: RawKey[] = [
  ...F_ROW,
  ...row(
    [
      ["Backquote", 1],
      ...one(["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"]),
      ["Minus", 1],
      ["Equal", 1],
      ["Backspace", 2],
    ],
    -2,
  ),
  ...nav(-2, ["Insert", "Home", "PageUp"]),
  ...row(
    [
      ["Tab", 1.5],
      ...one(["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"]),
      ["BracketLeft", 1],
      ["BracketRight", 1],
      ["Backslash", 1.5],
    ],
    -1,
  ),
  ...nav(-1, ["Delete", "End", "PageDown"]),
  ...row(
    [
      ["CapsLock", 1.75],
      ...one(["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL"]),
      ["Semicolon", 1],
      ["Quote", 1],
      ["Enter", 2.25],
    ],
    0,
  ),
  ...row(
    [
      ["ShiftLeft", 2.25],
      ...one(["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM"]),
      ["Comma", 1],
      ["Period", 1],
      ["Slash", 1],
      ["ShiftRight", 2.75],
    ],
    1,
  ),
  { cx: 16.75, zu: 1, w: 1, code: "ArrowUp" },
  ...row(
    [
      ["ControlLeft", 1.25],
      ["MetaLeft", 1.25],
      ["AltLeft", 1.25],
      ["Space", 6.25],
      ["AltRight", 1.25],
      ["MetaRight", 1.25],
      ["ContextMenu", 1.25],
      ["ControlRight", 1.25],
    ],
    2,
  ),
  ...nav(2, ["ArrowLeft", "ArrowDown", "ArrowRight"]),
];

const ENTER_RAW = RAW.find((k) => k.enter)!;

// seeded imperfection — identical every visit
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
const rand = mulberry32(7771);
const DEG = Math.PI / 180;

export type GhostKey = {
  x: number;
  z: number;
  w: number;
  code: string;
  /** per-instance X scale so 1.25u/2u/6.25u caps come from the same geometry */
  sx: number;
  dist: number;
  distNorm: number;
  /** seeded resting rotation, ±1° per axis */
  restRot: [number, number, number];
  /** seeded press-depth variation, ±5% */
  travelScale: number;
};

const toWorldX = (cx: number) => (cx - ENTER_RAW.cx) * U;
const toWorldZ = (zu: number) => zu * U;

const unnormalized = RAW.filter((k) => !k.enter).map((k) => {
  const x = toWorldX(k.cx);
  const z = toWorldZ(k.zu);
  return {
    x,
    z,
    w: k.w,
    code: k.code,
    sx: (k.w * U - (U - CAP_W)) / CAP_W,
    dist: Math.hypot(x, z),
    distNorm: 0,
    restRot: [
      (rand() * 2 - 1) * DEG,
      (rand() * 2 - 1) * DEG,
      (rand() * 2 - 1) * DEG,
    ] as [number, number, number],
    travelScale: 0.95 + rand() * 0.1,
  };
});

export const MAX_DIST = Math.max(...unnormalized.map((k) => k.dist));

/** every key except the hero ENTER — one InstancedMesh instance each */
export const GHOST_KEYS: GhostKey[] = unnormalized.map((k) => ({
  ...k,
  distNorm: k.dist / MAX_DIST,
}));

/** KeyboardEvent.code -> ghost instance index (Enter maps to the hero, not here) */
export const CODE_TO_INDEX = new Map<string, number>(GHOST_KEYS.map((k, i) => [k.code, i]));

export const BOARD = (() => {
  const minX = toWorldX(0) - 0.4;
  const maxX = toWorldX(18.25) + 0.4;
  const minZ = toWorldZ(-3.75) - 0.4;
  const maxZ = toWorldZ(2.5) + 0.4;
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    centerX: (minX + maxX) / 2,
    centerZ: (minZ + maxZ) / 2,
    width: maxX - minX,
    depth: maxZ - minZ,
  };
})();
