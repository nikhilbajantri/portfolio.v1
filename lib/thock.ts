"use client";

// Synthesized mechanical "thock": a bandpass-filtered noise burst (the cap
// impact) + a pitch-dropping low sine (the case resonance). No samples.
// The AudioContext is created lazily inside play(), which is only ever
// called from user-gesture handlers (keydown/click) — never from scroll.

let ctx: AudioContext | null = null;

export function playThock(gain = 0.5) {
  if (typeof window === "undefined") return;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime;
  const pitch = 1 + (Math.random() * 2 - 1) * 0.1; // ±10% per press

  const noiseDur = 0.045;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * noiseDur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.playbackRate.value = pitch;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 1800 * pitch;
  bandpass.Q.value = 0.9;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = gain * 0.55;
  noise.connect(bandpass).connect(noiseGain).connect(ctx.destination);

  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(140 * pitch, t);
  thump.frequency.exponentialRampToValueAtTime(78 * pitch, t + 0.07);
  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(gain, t);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  thump.connect(thumpGain).connect(ctx.destination);

  noise.start(t);
  thump.start(t);
  thump.stop(t + 0.1);
}
