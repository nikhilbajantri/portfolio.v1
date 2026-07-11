"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsapSetup";
import { bus } from "@/lib/bus";
import { usePrefersReducedMotion } from "@/lib/hooks";
import type { Project } from "@/lib/content";

export default function ProjectCard({ project }: { project: Project }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { clipPath: "inset(0% 0% 100% 0%)", y: 44 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        y: 0,
        duration: 0.95,
        ease: "expo.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true,
          // each card entering fires a tiny stem twitch in the 3D scene
          onEnter: () => bus.emit("stem-twitch"),
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reduced]);

  return (
    <article
      ref={ref}
      className="pointer-events-auto group max-w-xl border border-white/8 bg-background/60 p-8 backdrop-blur-sm"
    >
      <p className="font-mono text-[11px] tracking-[0.25em] text-accent/80">
        {project.index}
      </p>
      <h3 className="mt-3 text-3xl font-semibold tracking-tight">
        <a
          href={project.link}
          className="focus-visible:outline-accent"
          target={project.link.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
        >
          {project.title}
          <span aria-hidden className="ml-3 inline-block text-accent transition-transform group-hover:translate-x-1">
            →
          </span>
        </a>
      </h3>
      <p className="mt-3 text-white/60">{project.problem}</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {project.stack.map((t) => (
          <li
            key={t}
            className="border border-white/10 px-2 py-1 font-mono text-[10px] tracking-[0.15em] text-white/45"
          >
            {t}
          </li>
        ))}
      </ul>
    </article>
  );
}
