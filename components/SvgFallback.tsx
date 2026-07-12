import { CONTENT } from "@/lib/content";

/**
 * WebGL-unavailable fallback: a flat SVG exploded-view of the switch in the
 * blueprint language. The DOM sections still render normally over it.
 */
export default function SvgFallback() {
  return (
    <div aria-hidden className="fixed inset-0 z-0 grid place-items-center">
      <div className="flex flex-col items-center gap-6 opacity-70">
        <svg
          width="260"
          height="420"
          viewBox="0 0 260 420"
          fill="none"
          stroke="#FF6B35"
          strokeWidth="1.2"
        >
          {/* keycap */}
          <path d="M55 40 L205 40 L185 90 L75 90 Z" opacity="0.9" />
          <path d="M75 90 L185 90 L185 100 L75 100 Z" opacity="0.5" />
          {/* stem cross */}
          <g opacity="0.9">
            <rect x="122" y="130" width="16" height="44" />
            <rect x="108" y="144" width="44" height="16" />
          </g>
          {/* top housing frame */}
          <path d="M50 210 L210 210 L210 244 L50 244 Z M95 210 L95 244 M165 210 L165 244" opacity="0.55" />
          {/* spring */}
          <path
            d="M110 260 L150 266 L110 274 L150 282 L110 290 L150 298 L110 306 L150 312"
            stroke="#C9CED6"
            opacity="0.8"
          />
          {/* bottom housing */}
          <path d="M55 330 L205 330 L198 366 L62 366 Z" opacity="0.55" />
          {/* pcb */}
          <rect x="30" y="386" width="200" height="12" opacity="0.7" />
          <circle cx="105" cy="392" r="3" stroke="#C9CED6" opacity="0.8" />
          <circle cx="150" cy="392" r="3" stroke="#C9CED6" opacity="0.8" />
        </svg>
        <p className="font-mono text-[11px] tracking-[0.25em] text-white/40">
          {CONTENT.heroAnnotation.replace("assembling…", "exploded view — webgl unavailable")}
        </p>
      </div>
    </div>
  );
}
