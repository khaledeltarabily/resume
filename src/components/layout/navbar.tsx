"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS, SECTION_IDS } from "@/config/navigation";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const SECTION_ID_LIST = NAV_ITEMS.map((item) => item.id);

export function Navbar({ initials }: { initials: string }) {
  const activeId = useActiveSection(SECTION_ID_LIST);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  // Glass gets denser once content scrolls underneath, so the bar stays legible.
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setIsScrolled(y > 24));

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <motion.nav
        aria-label="Main"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        data-scrolled={isScrolled || undefined}
        className="mx-auto flex max-w-3xl items-center justify-between gap-2 rounded-full border border-transparent bg-bg/30 py-1.5 pr-1.5 pl-2 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ease-out data-scrolled:border-border data-scrolled:bg-bg/70 data-scrolled:shadow-[0_8px_32px_-12px_rgb(0_0_0/0.25),inset_0_1px_0_rgb(255_255_255/0.05)] data-scrolled:backdrop-blur-xl"
      >
        <a
          href={`#${SECTION_IDS.home}`}
          onClick={closeMenu}
          aria-label="Back to top"
          className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-mono text-xs font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_4px_14px_-4px_var(--accent)] transition-[scale] duration-150 ease-out active:scale-[0.92]"
        >
          {initials}
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activeId === id;
            return (
              <li key={id} className="relative">
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full bg-fg/[0.07]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative block rounded-full px-4 py-2 text-sm transition-colors",
                    isActive ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="grid size-9 place-items-center rounded-full text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-fg/5 hover:text-fg active:scale-[0.92] md:hidden"
          >
            <AnimatePresence initial={false}>
              <motion.span
                key={isMenuOpen ? "close" : "open"}
                className="col-start-1 row-start-1"
                initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              >
                {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.ul
            id="mobile-menu"
            // Grows from the top-right, where the trigger lives; exits faster than it enters.
            initial={{ opacity: 0, y: -6, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, scale: 0.96, filter: "blur(4px)", transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mx-auto mt-2 flex max-w-3xl origin-top-right flex-col rounded-3xl border border-border bg-bg/90 p-2 shadow-[0_16px_48px_-16px_rgb(0_0_0/0.35)] backdrop-blur-xl md:hidden"
          >
            {NAV_ITEMS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={closeMenu}
                  className={cn(
                    "block rounded-2xl px-4 py-3 text-base transition-[color,background-color] duration-150 ease-out hover:bg-fg/5 active:bg-fg/[0.07]",
                    activeId === id ? "text-fg" : "text-muted",
                  )}
                >
                  {label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
