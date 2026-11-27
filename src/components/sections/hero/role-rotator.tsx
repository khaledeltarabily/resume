"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const INTERVAL_MS = 2600;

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
    <span className="relative inline-flex min-h-[1.2em] overflow-hidden align-bottom">
      {/* Screen readers get the full list once instead of a changing value. */}
      <span className="sr-only">{roles.join(", ")}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[index]}
          aria-hidden
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-display italic text-gradient pr-2"
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
