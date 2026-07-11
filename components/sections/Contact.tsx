"use client";

import { useEffect, useState } from "react";
import TypeLine from "@/components/ui/TypeLine";
import { bus } from "@/lib/bus";
import { CONTENT } from "@/lib/content";

/**
 * Quietest section. Sticky inner viewport: content holds while the keyboard
 * reveal scrubs behind it. The hidden button gives keyboard/AT users the same
 * press-to-contact action as the 3D key.
 */
export default function Contact() {
  const [annotationVisible, setAnnotationVisible] = useState(false);

  useEffect(() => {
    return bus.on("reveal-annotation", (visible) => {
      setAnnotationVisible(Boolean(visible));
    });
  }, []);

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative h-[170vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center px-6 lg:px-16">
        <div className="max-w-md">
          <h2
            id="contact-heading"
            className="mb-8 font-mono text-xs tracking-[0.35em] text-white/40"
          >
            / {CONTENT.contact.heading.toUpperCase()}
          </h2>
          <p className="text-2xl text-white/75">{CONTENT.contact.line}</p>
          <a
            href={`mailto:${CONTENT.contact.email}`}
            className="pointer-events-auto mt-4 inline-block text-xl text-accent underline-offset-8 hover:underline"
          >
            {CONTENT.contact.email}
          </a>
          <div className="mt-10 flex gap-8 font-mono text-[11px] tracking-[0.25em] text-white/45">
            <a className="pointer-events-auto hover:text-white" href={CONTENT.contact.github} target="_blank" rel="noreferrer">
              GITHUB
            </a>
            <a className="pointer-events-auto hover:text-white" href={CONTENT.contact.linkedin} target="_blank" rel="noreferrer">
              LINKEDIN
            </a>
          </div>
          <p className="mt-14 font-mono text-[11px] tracking-[0.3em] text-white/35">
            {CONTENT.contact.enterHint.split("ENTER")[0]}
            <span className="text-accent">ENTER</span>
          </p>
          <button
            type="button"
            className="sr-only"
            aria-label="Press enter to contact"
            onClick={() => bus.emit("user-press")}
          >
            Press enter to contact
          </button>
        </div>

        {/* types out near the hero key once the reveal completes */}
        <div className="pointer-events-none absolute right-[8%] top-[62%] hidden lg:block">
          {annotationVisible && (
            <TypeLine
              text={CONTENT.revealAnnotation}
              speed={30}
              className="text-xs tracking-[0.15em] text-white/55"
            />
          )}
        </div>
      </div>
    </section>
  );
}
