import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  yOffset?: number;
  durationMs?: number;
  variant?: 'up' | 'left' | 'right' | 'scale';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lightweight compositor-only scroll entrance wrapper with a safety fallback
 * so below-the-fold sections never remain hidden.
 */
export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  yOffset = 22,
  durationMs = 560,
  variant = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = prefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion || visible) return;
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setVisible(true);
      return;
    }

    const fallbackId = window.setTimeout(() => {
      setVisible(true);
    }, 900 + Math.min(delayMs, 300));

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return () => window.clearTimeout(fallbackId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            window.clearTimeout(fallbackId);
            break;
          }
        }
      },
      { rootMargin: '0px 0px -30px 0px', threshold: 0.04 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackId);
    };
  }, [delayMs, reducedMotion, visible]);

  const [settled, setSettled] = useState(reducedMotion);

  useEffect(() => {
    if (!visible || settled || reducedMotion) return;
    const t = window.setTimeout(
      () => setSettled(true),
      durationMs + delayMs + 80,
    );
    return () => window.clearTimeout(t);
  }, [delayMs, durationMs, reducedMotion, settled, visible]);

  const hiddenTransform =
    variant === 'left'
      ? `translate3d(-${Math.max(18, yOffset)}px, 0, 0)`
      : variant === 'right'
        ? `translate3d(${Math.max(18, yOffset)}px, 0, 0)`
        : variant === 'scale'
          ? 'translate3d(0, 12px, 0) scale(0.965)'
          : `translate3d(0, ${yOffset}px, 0)`;

  const style: CSSProperties = {
    opacity: visible ? 1 : 0,
    transform: settled
      ? 'none'
      : visible
        ? 'translate3d(0, 0, 0) scale(1)'
        : hiddenTransform,
    transitionProperty: settled ? 'none' : 'opacity, transform',
    transitionDuration: reducedMotion ? '0ms' : `${durationMs}ms`,
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
    transitionDelay: reducedMotion ? '0ms' : `${delayMs}ms`,
  };

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
