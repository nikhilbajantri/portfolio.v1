"use client";

import { useCallback, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsapSetup";
import { PRESS } from "@/lib/protoStates";

export type PressProxy = { travel: number };

/**
 * The key-press: fast travel down, 60ms bottom-out hold, release with slight
 * overshoot. Time-based (never scrubbed) so it always feels physical.
 * Reused by the auto-press, click, and the physical Enter key.
 */
export function usePressAnimation(onBottomOut?: () => void) {
  const proxyRef = useRef<PressProxy>({ travel: 0 });
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const bottomOutRef = useRef(onBottomOut);
  bottomOutRef.current = onBottomOut;

  useEffect(() => {
    const proxy = proxyRef.current;
    proxy.travel = 0;
    const tl = gsap.timeline({ paused: true });
    tl.to(proxy, { travel: 1, duration: PRESS.downDuration, ease: "power3.in" })
      .call(() => bottomOutRef.current?.())
      .to(
        proxy,
        { travel: 0, duration: PRESS.releaseDuration, ease: PRESS.releaseEase },
        `+=${PRESS.holdSeconds}`,
      );
    tlRef.current = tl;
    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, []);

  const press = useCallback(() => {
    const tl = tlRef.current;
    if (tl && !tl.isActive()) tl.play(0);
  }, []);

  return { pressProxy: proxyRef.current, press };
}
