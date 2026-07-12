// DATA — the keycap silhouette, shared by the hero cap geometry, the curved
// legend plane, and the ghost keyboard caps so every cap on the site matches.

export const CAP = {
  /** base width — no longer overhangs the 1.6 housing */
  width: 1.55,
  height: 0.58,
  /** Cherry-ish side taper toward the top */
  taper: 0.17,
  /** cylindrical dish depth carved into the top face (axis along X) */
  dish: 0.075,
  /** tight edge bevel — catches highlights, sells molded plastic */
  bevel: 0.022,
};

/** local y of the dished top surface at depth z (cylinder axis along X) */
export function capTopY(z: number) {
  const halfTop = (CAP.width / 2) * (1 - CAP.taper);
  const t = Math.min(1, (z / halfTop) ** 2);
  return CAP.height - CAP.dish * (1 - t);
}
