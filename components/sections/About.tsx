import Annotation from "@/components/ui/Annotation";
import MaskedLines from "@/components/ui/MaskedLines";
import { CONTENT } from "@/lib/content";

export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="min-h-[140vh] px-6 py-[18vh] lg:px-16">
      <div className="grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,34rem)_1fr]">
        <div>
          <h2
            id="about-heading"
            className="mb-8 font-mono text-xs tracking-[0.35em] text-white/40"
          >
            / {CONTENT.about.heading.toUpperCase()}
          </h2>
          <div className="space-y-7 text-xl leading-relaxed text-white/80">
            {CONTENT.about.paragraphs.map((p) => (
              <MaskedLines key={p.slice(0, 24)} text={p} />
            ))}
          </div>
        </div>
        <div className="hidden flex-col items-start gap-5 pt-24 lg:flex">
          {CONTENT.about.annotations.map((a) => (
            <Annotation key={a}>{a}</Annotation>
          ))}
        </div>
      </div>
    </section>
  );
}
