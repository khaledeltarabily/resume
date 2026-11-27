"use client";

import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

/** Icons cross-fade in place with a touch of blur so the swap reads as one morph. */
const ICON_MOTION = {
  initial: { opacity: 0, scale: 0.5, filter: "blur(4px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.5, filter: "blur(4px)" },
  transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
} as const;

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="grid size-9 place-items-center rounded-full text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-fg/5 hover:text-fg active:scale-[0.92]"
    >
      <AnimatePresence initial={false}>
        <motion.span key={theme} className="col-start-1 row-start-1" {...ICON_MOTION}>
          {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
