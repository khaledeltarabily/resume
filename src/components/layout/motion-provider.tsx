"use client";

import { MotionConfig } from "motion/react";

/** Honors the visitor's "reduce motion" OS setting across all animations. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
