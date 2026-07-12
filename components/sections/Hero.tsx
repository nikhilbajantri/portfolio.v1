import TypeLine from "@/components/ui/TypeLine";
import { CONTENT } from "@/lib/content";

export default function Hero() {
  return (
    <section
      aria-label="Introduction"
      className="relative flex min-h-screen flex-col justify-center px-6 lg:px-16"
    >
      <p className="pointer-events-none absolute left-5 top-5 font-mono text-[11px] tracking-[0.2em] text-white/40">
        {CONTENT.heroAnnotation}
      </p>

      <div className="max-w-3xl">
        <p className="mb-5 font-mono text-xs tracking-[0.35em] text-accent/90">
          {CONTENT.company.toUpperCase()}
        </p>
        <h1 className="text-6xl font-semibold tracking-tighter sm:text-7xl lg:text-8xl">
          {CONTENT.name}
        </h1>
        {/* min-h reserves both lines so the typing effect can't shift layout */}
        <p className="mt-6 min-h-14 max-w-md text-lg text-white/65">
          <TypeLine text={CONTENT.identity} startDelay={500} speed={26} />
        </p>
      </div>

      <p className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.3em] text-white/35">
        {CONTENT.scrollHint} ↓
      </p>
    </section>
  );
}
