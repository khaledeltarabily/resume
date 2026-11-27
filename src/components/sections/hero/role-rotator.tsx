"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const INTERVAL_MS = 2800;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function RoleRotator({ roles }: { roles: readonly string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (roles.length < 2) return;
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % roles.length),
      INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, [roles.length]);

  return (
    <span className="relative inline-grid min-h-[1.2em] align-bottom">
      {/* Screen readers get the full list once instead of a changing value. */}
      <span className="sr-only">{roles.join(", ")}</span>
      {/* Old and new roles overlap in one grid cell; blur bridges the cross-fade. */}
      <AnimatePresence initial={false}>
        <motion.span
          key={roles[index]}
          aria-hidden
          initial={{ y: "40%", opacity: 0, filter: "blur(8px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE_OUT } }}
          exit={{ y: "-40%", opacity: 0, filter: "blur(8px)", transition: { duration: 0.35, ease: EASE_OUT } }}
          className="col-start-1 row-start-1 pr-2 font-display whitespace-nowrap italic text-gradient"
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
