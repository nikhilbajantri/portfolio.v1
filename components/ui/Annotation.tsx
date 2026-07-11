import type { ReactNode } from "react";

/** mono margin-note label with a short leader line */
export default function Annotation({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-white/40 ${className}`}
    >
      <span aria-hidden className="h-px w-6 shrink-0 bg-accent/70" />
      {children}
    </span>
  );
}
