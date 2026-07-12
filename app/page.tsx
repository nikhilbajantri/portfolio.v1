import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import ExperienceLoader from "@/components/ExperienceLoader";

export default function Home() {
  return (
    <main className="bg-blueprint relative">
      <ExperienceLoader />
      {/* DOM content scrolls above the fixed canvas (z-10 vs z-0) */}
      <div className="pointer-events-none relative z-10">
        {/* the master ScrollTrigger scrubs the assembly over this track */}
        <div id="assembly-track">
          <Hero />
          <About />
          <Projects />
          <div aria-hidden className="h-[60vh]" />
        </div>
        <Contact />
      </div>
    </main>
  );
}
