import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import ExperienceLoader from "@/components/ExperienceLoader";
import NameTypeOverlay from "@/components/ui/NameTypeOverlay";
import SoundToggle from "@/components/ui/SoundToggle";

export default function Home() {
  return (
    <main className="bg-blueprint relative">
      <ExperienceLoader />
      {/* vignette lives here, not in the composer: the canvas is
          alpha-composited over this page, so only a DOM overlay can
          darken the full frame */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.32) 100%)",
        }}
      />
      <NameTypeOverlay />
      <SoundToggle />
      {/* DOM content scrolls above the fixed canvas (z-10 vs z-0) */}
      <div className="pointer-events-none relative z-10">
        {/* the master ScrollTrigger scrubs the assembly over this track */}
        <div id="assembly-track">
          <Hero />
          <About />
          <Projects />
          <div id="assembly-end" aria-hidden className="h-[60vh]" />
        </div>
        <Contact />
      </div>
    </main>
  );
}
