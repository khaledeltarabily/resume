"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/**
 * Counts the numeric part of a value like "30+" up from zero the first time it
 * is seen. The final value is server-rendered, so it is correct without JS.
 * The number is written straight to the DOM, so React never re-renders.
 */
export function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const shouldReduceMotion = useReducedMotion();

  const match = value.match(/^(\D*)(\d+)(.*)$/);
  const target = match ? Number(match[2]) : null;

  useEffect(() => {
    const el = ref.current;
    if (!el || !match || target === null || shouldReduceMotion) return;
    const [, prefix, , suffix] = match;

    if (!isInView) {
      el.textContent = `${prefix}0${suffix}`;
      return;
    }

    const controls = animate(0, target, {
      duration: 1.4,
      delay,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (latest) => {
        el.textContent = `${prefix}${Math.round(latest)}${suffix}`;
      },
    });
    return () => controls.stop();
    // `match` is derived from `value`; depending on `value` is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, value, target, delay, shouldReduceMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
