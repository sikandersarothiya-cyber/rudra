import { useEffect, useRef, useState } from 'react';

export function useCountUp(target: number, durationMs = 620, decimals = 0): number {
  const [display, setDisplay] = useState(target);
  const previousRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      previousRef.current = target;
      setDisplay(target);
      return;
    }

    const from = previousRef.current;
    const to = target;
    if (from === to) return;

    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth athletic ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;

      const factor = Math.pow(10, decimals);
      setDisplay(Math.round(current * factor) / factor);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        previousRef.current = to;
        setDisplay(to);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs, decimals]);

  return display;
}
