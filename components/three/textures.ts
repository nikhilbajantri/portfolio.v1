"use client";

import * as THREE from "three";

/**
 * Tiling micro-roughness noise (offscreen canvas, no external files).
 * Perfectly uniform roughness is the CGI tell — this map varies it ~±0.08.
 *
 * Texel values center on ROUGHNESS_NOISE_MEAN, so a material wanting base
 * roughness R sets material.roughness = R / ROUGHNESS_NOISE_MEAN (the shader
 * multiplies roughness by the sampled texel).
 */
export const ROUGHNESS_NOISE_MEAN = 0.78;

let cached: THREE.CanvasTexture | null = null;

export function getRoughnessNoise() {
  if (cached) return cached;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // coarse blotches: 32px noise scaled up with smoothing
  const coarse = document.createElement("canvas");
  coarse.width = coarse.height = 32;
  const cctx = coarse.getContext("2d")!;
  const cimg = cctx.createImageData(32, 32);
  for (let i = 0; i < cimg.data.length; i += 4) {
    const v = Math.round(ROUGHNESS_NOISE_MEAN * 255 + (Math.random() * 2 - 1) * 14);
    cimg.data[i] = cimg.data[i + 1] = cimg.data[i + 2] = v;
    cimg.data[i + 3] = 255;
  }
  cctx.putImageData(cimg, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(coarse, 0, 0, size, size);

  // fine grain on top
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const jitter = (Math.random() * 2 - 1) * 10;
    const v = Math.max(0, Math.min(255, img.data[i] + jitter));
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  cached = new THREE.CanvasTexture(canvas);
  cached.wrapS = cached.wrapT = THREE.RepeatWrapping;
  cached.repeat.set(3, 3);
  return cached;
}
