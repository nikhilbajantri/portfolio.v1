// All site copy lives here. Replace placeholders before ship.

export type Project = {
  index: string;
  title: string;
  problem: string;
  stack: string[];
  link: string;
};

export const CONTENT = {
  name: "Nikhil",
  role: "Full-stack Developer",
  company: "Doqtra Technologies",
  identity: "Full-stack developer building products end-to-end.",
  scrollHint: "scroll to assemble",
  heroAnnotation: "nikhil — full-stack — assembling…",
  about: {
    heading: "About",
    paragraphs: [
      "I design and ship complete products — schema to pixels. At Doqtra Technologies I own features across the stack: data models, APIs, background jobs, and the interfaces people actually touch.",
      "I care about the feel of software the way a keyboard enthusiast cares about switches: travel, feedback, the sound a good interaction makes. Details are the product.",
    ],
    annotations: ["doqtra technologies — present", "typescript / react / node / postgres"],
  },
  projects: {
    heading: "Selected Work",
    items: [
      {
        index: "01",
        title: "Project One",
        problem: "Placeholder — one line on the problem this project solved.",
        stack: ["Next.js", "PostgreSQL", "Redis"],
        link: "#",
      },
      {
        index: "02",
        title: "Project Two",
        problem: "Placeholder — one line on the problem this project solved.",
        stack: ["React", "Node.js", "AWS"],
        link: "#",
      },
      {
        index: "03",
        title: "Project Three",
        problem: "Placeholder — one line on the problem this project solved.",
        stack: ["TypeScript", "tRPC", "Prisma"],
        link: "#",
      },
    ] as Project[],
  },
  contact: {
    heading: "Contact",
    line: "Have something worth building?",
    email: "nikhilshiktra@gmail.com",
    github: "https://github.com/nikhil",
    linkedin: "https://linkedin.com/in/nikhil",
    enterHint: "press ENTER",
  },
  pressLine: "> nikhil — assembled",
  revealAnnotation: "> every site needs an enter key",
};
