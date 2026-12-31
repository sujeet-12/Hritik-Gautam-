import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Counts up smoothly once visible inside the viewport using requestAnimationFrame.
 */
export function AnimatedCounter({
  value,
  suffix = '',
  durationMs = 850,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reduced = prefersReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const hasRunRef = useRef(reduced);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }

    const startAnimation = () => {
      if (hasRunRef.current) return;
      hasRunRef.current = true;
      let startTs = 0;
      let rafId = 0;
      const settleTimer = window.setTimeout(() => {
        setDisplay(value);
      }, durationMs + 180);

      const step = (ts: number) => {
        if (!startTs) startTs = ts;
        const elapsed = ts - startTs;
        const t = Math.min(1, elapsed / durationMs);
        // Ease-out cubic for snappy landing
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(value * eased));
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          window.clearTimeout(settleTimer);
        }
      };

      rafId = window.requestAnimationFrame(step);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(settleTimer);
      };
    };

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      return startAnimation();
    }

    if (typeof IntersectionObserver === 'undefined') {
      return startAnimation();
    }

    let cancelAnim: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            cancelAnim = startAnimation();
            break;
          }
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (cancelAnim) cancelAnim();
    };
  }, [durationMs, reduced, value]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
