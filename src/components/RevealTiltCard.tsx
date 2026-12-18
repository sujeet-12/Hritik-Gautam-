import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { clampNormalized } from '../utils/officeLogic';

interface RevealTiltCardProps {
  children: ReactNode;
  index?: number;
  maxTilt?: number;
  className?: string;
  outerClassName?: string;
  as?: 'article' | 'div' | 'section';
  sheenTone?: 'warm' | 'dark';
  'data-testid'?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hasFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: fine)').matches;
}

export function RevealTiltCard({
  children,
  index = 0,
  maxTilt = 3,
  className = '',
  outerClassName = '',
  as = 'article',
  sheenTone = 'warm',
  'data-testid': testId,
}: RevealTiltCardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = prefersReducedMotion();
  const [revealed, setRevealed] = useState<boolean>(reducedMotion);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || revealed) return;
    const node = outerRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      setRevealed(true);
      return;
    }

    const fallbackId = window.setTimeout(() => {
      setRevealed(true);
    }, 650 + Math.min(index, 7) * 55);

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return () => window.clearTimeout(fallbackId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            window.clearTimeout(fallbackId);
            break;
          }
        }
      },
      { rootMargin: '0px 0px 40px 0px', threshold: 0.02 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackId);
    };
  }, [index, reducedMotion, revealed]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || maxTilt <= 0 || !hasFinePointer()) return;
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = clampNormalized(px * 2 - 1);
    const ny = clampNormalized(py * 2 - 1);

    const rotY = (nx * maxTilt).toFixed(2);
    const rotX = (-ny * maxTilt).toFixed(2);

    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    el.style.transform = `perspective(920px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(0, -4px, 0)`;
    if (!hovered) setHovered(true);
  };

  const handleMouseLeave = () => {
    const el = innerRef.current;
    if (el) {
      el.style.transform =
        'perspective(920px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
    if (hovered) setHovered(false);
  };

  const outerStyle: CSSProperties = {
    opacity: revealed ? 1 : 0,
    transform: revealed
      ? 'translate3d(0, 0, 0) scale(1)'
      : 'translate3d(0, 18px, 0) scale(0.985)',
    transitionProperty: 'opacity, transform',
    transitionDuration: reducedMotion ? '0ms' : '480ms',
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    transitionDelay: reducedMotion ? '0ms' : `${Math.min(index, 7) * 55}ms`,
  };

  const innerStyle: CSSProperties = {
    transform:
      'perspective(920px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
    transition: hovered
      ? 'transform 90ms ease-out, border-color 200ms ease, box-shadow 200ms ease'
      : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 200ms ease',
    willChange: hovered ? 'transform' : 'auto',
  };

  const sheenClass =
    sheenTone === 'dark' ? 'reveal-tilt-sheen-dark' : 'reveal-tilt-sheen-warm';

  const Tag = as;

  return (
    <div
      ref={outerRef}
      data-testid={testId}
      className={outerClassName}
      style={outerStyle}
    >
      <Tag
        ref={innerRef as RefObject<HTMLElement & HTMLDivElement>}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative ${className}`}
        style={innerStyle}
      >
        <div
          aria-hidden="true"
          className={`reveal-tilt-sheen ${sheenClass}`}
          style={{ opacity: hovered && !reducedMotion ? 1 : 0 }}
        />
        {children}
      </Tag>
    </div>
  );
}
