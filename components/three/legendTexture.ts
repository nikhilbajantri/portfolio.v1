"use client";

import * as THREE from "three";
import { useCallback, useMemo, useRef } from "react";
import { gsap } from "@/lib/gsapSetup";

export type LegendLabel = "" | "N" | "ENTER";

/**
 * Offscreen-canvas legend texture so the keycap text can change at runtime:
 * blank -> "N" at the press moment -> "ENTER" in the contact section.
 */
export class LegendPainter {
  readonly texture: THREE.CanvasTexture;
  private ctx: CanvasRenderingContext2D;
  private size = 512;

  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = this.size;
    canvas.height = this.size;
    this.ctx = canvas.getContext("2d")!;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.paint("", "", 1);
  }

  paint(from: LegendLabel, to: LegendLabel, blend: number) {
    const { ctx, size } = this;
    ctx.clearRect(0, 0, size, size);
    const draw = (label: LegendLabel, alpha: number) => {
      if (!label || alpha <= 0) return;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#E8EAED";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font =
        label.length > 2
          ? "600 92px ui-monospace, Menlo, Consolas, monospace"
          : "600 300px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(label, size / 2, size / 2 + 12);
    };
    draw(from, 1 - blend);
    draw(to, blend);
    ctx.globalAlpha = 1;
    this.texture.needsUpdate = true;
  }
}

export function useLegend() {
  const painterRef = useRef<LegendPainter | null>(null);
  if (painterRef.current === null && typeof document !== "undefined") {
    painterRef.current = new LegendPainter();
  }
  const stateRef = useRef<LegendLabel>("");
  const blendRef = useRef({ b: 1 });

  const material = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({
      map: painterRef.current?.texture ?? null,
      transparent: true,
      opacity: 0, // synced to the keycap's solid opacity by the applier
      toneMapped: false,
      depthWrite: false,
    });
    // slightly HDR so the legend flash crosses the bloom threshold
    m.color.setScalar(1.35);
    return m;
  }, []);

  /** instant appearance — the press-moment "N" flash */
  const flash = useCallback((label: LegendLabel) => {
    gsap.killTweensOf(blendRef.current);
    painterRef.current?.paint("", label, 1);
    stateRef.current = label;
  }, []);

  const crossfadeTo = useCallback((label: LegendLabel, duration = 0.35) => {
    const from = stateRef.current;
    if (from === label) return;
    stateRef.current = label;
    gsap.killTweensOf(blendRef.current);
    blendRef.current.b = 0;
    gsap.to(blendRef.current, {
      b: 1,
      duration,
      ease: "power2.inOut",
      onUpdate: () => painterRef.current?.paint(from, label, blendRef.current.b),
    });
  }, []);

  const getLabel = useCallback(() => stateRef.current, []);

  return { material, flash, crossfadeTo, getLabel };
}
