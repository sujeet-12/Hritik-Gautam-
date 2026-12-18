import { useEffect, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Keeps overlays, modals, and drawers mounted briefly after `isOpen` turns false
 * so closing animations can finish cleanly before unmounting.
 */
export function useAnimatedPresence(isOpen: boolean, exitDurationMs = 220) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsExiting(false);
      return;
    }

    if (!shouldRender) return;

    if (prefersReducedMotion() || exitDurationMs <= 0) {
      setShouldRender(false);
      setIsExiting(false);
      return;
    }

    setIsExiting(true);
    const timerId = window.setTimeout(() => {
      setShouldRender(false);
      setIsExiting(false);
    }, exitDurationMs);

    return () => window.clearTimeout(timerId);
  }, [isOpen, shouldRender, exitDurationMs]);

  return { shouldRender, isExiting };
}
