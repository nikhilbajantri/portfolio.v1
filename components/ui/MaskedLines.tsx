"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsapSetup";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Line-by-line masked reveal (overflow mask + translate, NOT an opacity fade).
 * Renders plain text on the server for SEO, splits into measured lines on the
 * client, and animates each line up out of its mask on scroll entry.
 */
export default function MaskedLines({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    // measure natural line breaks via word spans
    const words = text.split(/\s+/);
    el.textContent = "";
    const wordEls = words.map((w) => {
      const s = document.createElement("span");
      s.textContent = w;
      s.style.display = "inline-block";
      el.appendChild(s);
      el.appendChild(document.createTextNode(" "));
      return s;
    });
    const lines: string[][] = [];
    let lastTop: number | null = null;
    for (const s of wordEls) {
      if (s.offsetTop !== lastTop) {
        lines.push([]);
        lastTop = s.offsetTop;
      }
      lines[lines.length - 1].push(s.textContent ?? "");
    }

    // rebuild as masked lines
    el.textContent = "";
    const inners: HTMLElement[] = [];
    for (const line of lines) {
      const outer = document.createElement("span");
      outer.style.display = "block";
      outer.style.overflow = "hidden";
      const inner = document.createElement("span");
      inner.style.display = "block";
      inner.textContent = line.join(" ");
      outer.appendChild(inner);
      el.appendChild(outer);
      inners.push(inner);
    }

    const tween = gsap.fromTo(
      inners,
      { yPercent: 115 },
      {
        yPercent: 0,
        duration: 1.0,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 82%", once: true },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      el.textContent = text;
    };
  }, [text, reduced]);

  return (
    <p ref={ref} className={className}>
      {text}
    </p>
  );
}
