import ProjectCard from "@/components/ui/ProjectCard";
import { CONTENT } from "@/lib/content";

export default function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="min-h-[220vh] px-6 py-[16vh] lg:px-16"
    >
      <h2
        id="projects-heading"
        className="mb-[14vh] font-mono text-xs tracking-[0.35em] text-white/40"
      >
        / {CONTENT.projects.heading.toUpperCase()}
      </h2>
      <div className="flex flex-col gap-[26vh]">
        {CONTENT.projects.items.map((p) => (
          <ProjectCard key={p.index} project={p} />
        ))}
      </div>
    </section>
  );
}
