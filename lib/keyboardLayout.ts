// DATA — TKL (tenkeyless) ANSI layout in keyboard units, generated from row
// specs (never hand-place 80 meshes). The hero ENTER key sits at world (0,0):
// the whole layout is offset so ENTER's true position IS the hero's assembled
// position — the hero key never moves to "join" the keyboard.

import { CAP } from "@/lib/capSpec";

export const U = 1.9; // world units per 1u of key pitch
export const CAP_W = CAP.width; // ghost caps match the hero silhouette
export const GHOST_CAP_BASE_Y = 1.0; // same base height as the hero keycap

type RawKey = { cx: number; zu: number; w: number; enter?: boolean };

function row(widths: number[], zu: number, enterIndex = -1): RawKey[] {
  let cursor = 0;
  return widths.map((w, i) => {
    const cx = cursor + w / 2;
    cursor += w;
    return { cx, zu, w, enter: i === enterIndex };
  });
}

const NAV_X = [15.75, 16.75, 17.75];
const nav = (zu: number): RawKey[] => NAV_X.map((cx) => ({ cx, zu, w: 1 }));

const F_ROW: RawKey[] = [
  { cx: 0.5, zu: -3.25, w: 1 }, // Esc
  ...[2.5, 3.5, 4.5, 5.5, 7, 8, 9, 10, 11.5, 12.5, 13.5, 14.5].map((cx) => ({
    cx,
    zu: -3.25,
    w: 1,
  })),
  ...nav(-3.25),
];

const RAW: RawKey[] = [
  ...F_ROW,
  ...row([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2], -2),
  ...nav(-2),
  ...row([1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5], -1),
  ...nav(-1),
  ...row([1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25], 0, 12), // ENTER row
  ...row([2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75], 1),
  { cx: 16.75, zu: 1, w: 1 }, // Up
  ...row([1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25], 2),
  ...NAV_X.map((cx) => ({ cx, zu: 2, w: 1 })), // Left Down Right
];

const ENTER_RAW = RAW.find((k) => k.enter)!;

export type GhostKey = {
  x: number;
  z: number;
  w: number;
  /** per-instance X scale so 1.25u/2u/6.25u caps come from the same geometry */
  sx: number;
  dist: number;
  distNorm: number;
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
    sx: (k.w * U - (U - CAP_W)) / CAP_W,
    dist: Math.hypot(x, z),
    distNorm: 0,
  };
});

export const MAX_DIST = Math.max(...unnormalized.map((k) => k.dist));

/** every key except the hero ENTER — one InstancedMesh instance each */
export const GHOST_KEYS: GhostKey[] = unnormalized.map((k) => ({
  ...k,
  distNorm: k.dist / MAX_DIST,
}));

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
