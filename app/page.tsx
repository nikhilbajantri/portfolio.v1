import Link from "next/link";

export default function Home() {
  return (
    <main className="bg-blueprint grid min-h-screen place-items-center">
      <div className="text-center font-mono text-sm text-white/60">
        <p className="tracking-[0.3em]">NIKHIL — PORTFOLIO — UNDER ASSEMBLY</p>
        <Link
          href="/proto"
          className="mt-6 inline-block tracking-[0.2em] text-accent underline underline-offset-8 hover:text-white"
        >
          phase 0 — /proto
        </Link>
      </div>
    </main>
  );
}
