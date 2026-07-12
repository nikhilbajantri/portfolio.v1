"use client";

import { useEffect, useState } from "react";
import TypeLine from "@/components/ui/TypeLine";
import { bus } from "@/lib/bus";
import { CONTENT } from "@/lib/content";

/** On the press bottom-out, the full name types out beside the key. */
export default function NameTypeOverlay() {
  const [show, setShow] = useState(false);
  useEffect(() => bus.on("name-type", () => setShow(true)), []);
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed bottom-[12vh] left-1/2 z-20 -translate-x-1/2">
      <TypeLine
        text={CONTENT.pressLine}
        speed={40}
        className="text-sm tracking-[0.2em] text-white/70"
      />
    </div>
  );
}
