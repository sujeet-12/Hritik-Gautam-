import { useEffect, useRef, useState } from 'react';

interface CurtainLoaderProps {
  onComplete?: () => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Full-viewport orange gradient curtain reveal:
 * 1) Shows a bold centered "H" emblem on an animated warm orange mesh gradient.
 * 2) Dramatically zooms the "H" outward while parting/fading the curtain to reveal the site.
 * 3) Unmounts cleanly once finished so interaction is never blocked.
 */
export function CurtainLoader({ onComplete }: CurtainLoaderProps) {
  const [phase, setPhase] = useState<'hold' | 'zoom' | 'done'>(() =>
    prefersReducedMotion() ? 'done' : 'hold',
  );
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (prefersReducedMotion()) {
      onCompleteRef.current?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const zoomTimer = window.setTimeout(() => {
      setPhase('zoom');
    }, 520);

    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setPhase('done');
      onCompleteRef.current?.();
    }, 1480);

    return () => {
      window.clearTimeout(zoomTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      data-testid="curtain-loader"
      data-phase={phase}
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none ${
        phase === 'zoom' ? 'pointer-events-none curtain-overlay-exit' : ''
      }`}
    >
      {/* Top & bottom orange gradient curtain halves for dramatic reveal */}
      <div
        className={`absolute inset-0 curtain-mesh-bg ${
          phase === 'zoom' ? 'curtain-bg-reveal' : ''
        }`}
      />

      {/* Soft ambient radial rings behind the H */}
      <div
        className={`absolute w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full border border-white/25 pointer-events-none ${
          phase === 'zoom' ? 'curtain-ring-expand' : 'curtain-ring-pulse'
        }`}
      />
      <div
        className={`absolute w-[220px] h-[220px] sm:w-[290px] sm:h-[290px] rounded-full bg-white/15 blur-2xl pointer-events-none ${
          phase === 'zoom' ? 'curtain-ring-expand' : ''
        }`}
      />

      {/* Centered "H" emblem that scales massively to unveil the portfolio */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center ${
          phase === 'zoom' ? 'curtain-h-zoom' : 'curtain-h-enter'
        }`}
      >
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[28px] bg-white text-[#EA580C] shadow-[0_24px_60px_rgba(124,45,18,0.45)] flex items-center justify-center border-b-[6px] border-orange-200">
          <span className="font-display text-6xl sm:text-7xl font-bold leading-none tracking-tight select-none">
            H
          </span>
        </div>
        <div
          className={`mt-5 font-display text-sm sm:text-base font-bold tracking-[0.22em] uppercase text-white/95 transition-opacity duration-200 ${
            phase === 'zoom' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          Hritik Gautam
        </div>
      </div>
    </div>
  );
}
