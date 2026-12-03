import { useEffect, useId, useRef } from 'react';

/**
 * Curved SVG fragrance ribbon marquee (Butterly curved marquee analogue adapted to CEO Perfume).
 */
export function CurvedFragranceRibbon() {
  const pathId = useId();
  const textPathRef = useRef<SVGTextPathElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let offset = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      offset = (offset - dt * 2.2) % 50;
      if (textPathRef.current) {
        textPathRef.current.setAttribute('startOffset', `${offset}%`);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const phrase =
    'BERGAMOT · SICILIAN LEMON · LAVENDER · CLARY SAGE · VIOLET · NUTMEG · WARM MUSK · GOLDEN AMBER · EXECUTIVE WOODS · 8–10 HOUR LONGEVITY · ';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full overflow-hidden py-4 select-none opacity-85"
    >
      <svg viewBox="0 0 1440 160" className="h-24 w-full sm:h-32" preserveAspectRatio="none">
        <defs>
          <path
            id={pathId}
            d="M -120 96 Q 240 22 600 92 T 1320 84 T 1680 96"
            fill="none"
          />
          <linearGradient id={`${pathId}-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C7AA78" stopOpacity="0.12" />
            <stop offset="25%" stopColor="#C7AA78" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#F5F1E9" stopOpacity="0.82" />
            <stop offset="75%" stopColor="#C7AA78" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C7AA78" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        {/* Subtle satin ribbon backing stroke */}
        <use
          href={`#${pathId}`}
          stroke={`url(#${pathId}-grad)`}
          strokeWidth="36"
          strokeOpacity="0.10"
        />
        <use
          href={`#${pathId}`}
          stroke="#C7AA78"
          strokeWidth="1"
          strokeOpacity="0.32"
        />
        <text
          fill="#F5F1E9"
          fillOpacity="0.82"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="3.8"
          className="font-sans uppercase"
        >
          <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0%">
            {phrase + phrase + phrase}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

/**
 * Sweeping satin wave ribbon for Section 3 (Craft & Cap Reveal), scrubbing gently with scroll progress.
 */
export function SweepingSatinWave({ progress }: { progress: number }) {
  const shift = ((progress - 1.5) * 140).toFixed(1);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 -translate-y-1/2 overflow-hidden opacity-60"
    >
      <svg
        viewBox="0 0 1440 320"
        className="h-64 w-full sm:h-80"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ceo-satin-wave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#090B0F" stopOpacity="0" />
            <stop offset="30%" stopColor="#24272D" stopOpacity="0.65" />
            <stop offset="52%" stopColor="#C7AA78" stopOpacity="0.35" />
            <stop offset="76%" stopColor="#9B7750" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#090B0F" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ceo-satin-edge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C7AA78" stopOpacity="0" />
            <stop offset="48%" stopColor="#C7AA78" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C7AA78" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform={`translate(${shift}, 0)`}>
          <path
            d="M -240 210 C 120 75, 420 275, 780 150 C 1100 38, 1380 230, 1740 120 L 1740 198 C 1380 300, 1100 112, 780 220 C 420 340, 120 145, -240 270 Z"
            fill="url(#ceo-satin-wave)"
          />
          <path
            d="M -240 210 C 120 75, 420 275, 780 150 C 1100 38, 1380 230, 1740 120"
            fill="none"
            stroke="url(#ceo-satin-edge)"
            strokeWidth="1.5"
          />
        </g>
      </svg>
    </div>
  );
}
