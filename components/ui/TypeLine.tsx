"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";

type Props = {
  text: string;
  play?: boolean;
  /** ms per character */
  speed?: number;
  startDelay?: number;
  className?: string;
  cursor?: boolean;
  onDone?: () => void;
};

/** monospace typing effect with blinking cursor */
export default function TypeLine({
  text,
  play = true,
  speed = 34,
  startDelay = 0,
  className = "",
  cursor = true,
  onDone,
}: Props) {
  const [count, setCount] = useState(0);
  const reduced = usePrefersReducedMotion();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!play) {
      setCount(0);
      return;
    }
    if (reduced) {
      setCount(text.length);
      onDoneRef.current?.();
      return;
    }
    let i = 0;
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) {
          window.clearInterval(interval);
          onDoneRef.current?.();
        }
      }, speed);
    }, startDelay);
    return () => {
      window.clearTimeout(timeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [play, text, speed, startDelay, reduced]);

  return (
    <span className={`font-mono ${className}`} aria-label={text} role="text">
      <span aria-hidden>
        {text.slice(0, count)}
        {cursor && (
          <span className="typeline-cursor" aria-hidden>
            ▍
          </span>
        )}
      </span>
    </span>
  );
}
