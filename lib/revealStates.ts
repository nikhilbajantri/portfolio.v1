// DATA ONLY — the Phase 4.5 keyboard reveal: camera from/to, fade timing,
// ripple constants. No per-part choreography lives here (the ghost keyboard
// is scenery, not actors).

export const REVEAL = {
  /**
   * resting ghost brightness (sRGB-space instance color scale; additive).
   * Additive wireframe overlap accumulates ~2-3x, so 0.045 reads as the
   * spec's 0.08-0.12 atmosphere.
   */
  ghostBaseAlpha: 0.045,
  /** fraction of reveal progress spent on the radial stagger from ENTER */
  stagger: 0.55,

  /** three-quarter overhead framing of the full TKL board */
  camera: {
    azimuth: 0.4,
    radius: 22,
    height: 30,
    targetY: 0.4,
  },

  /** barely-visible wireframe case outline under the keys */
  plateAlpha: 0.05,
  plateY: 0.3,

  /** ENTER-press pulse: radial opacity wave outward from the hero key */
  ripple: {
    peak: 0.09, // added brightness at the wave crest (~3x base, then settles)
    width: 3.2, // gaussian width, world units
    speed: 26, // world units / second
    duration: 1.1,
  },

  /** mono annotation types out as the reveal completes */
  annotationShowAt: 0.85,
  annotationHideAt: 0.5,

  /** mobile: single tween on contact-section entry */
  mobileDuration: 1.2,

  /** desktop scrub range over the contact section */
  scrollStart: "top 85%",
  scrollEnd: "top top",
};
