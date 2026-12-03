"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { INTRO_SECTION, type NavSection } from "@/config/navigation";
import { useActiveSection } from "@/hooks/use-active-section";
import type { SocialLink } from "@/types/resume";
import { MenuOverlay, type MenuPlate } from "./menu-overlay";
import { ThemeToggle } from "./theme-toggle";

interface SiteHeaderProps {
  name: string;
  role: string;
  initials: string;
  sections: readonly NavSection[];
  plates: readonly MenuPlate[];
  email: string;
  socials: readonly SocialLink[];
}

/**
 * Two floating glass pills: who this is on the left; theme and Menu on the
 * right. In between, a "running head" names the chapter you're reading, the
 * way a printed catalog does at the top of each page.
 */
export function SiteHeader({ name, role, initials, sections, plates, email, socials }: SiteHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const allSections = useMemo(() => [INTRO_SECTION, ...sections], [sections]);
  const ids = useMemo(() => allSections.map((section) => section.id), [allSections]);
  const activeId = useActiveSection(ids);
  const active = allSections.find((section) => section.id === activeId) ?? INTRO_SECTION;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-4 sm:gap-4 sm:px-8">
        <a
          href={`#${INTRO_SECTION.id}`}
          className="glass flex min-w-0 items-center gap-3 rounded-full border border-border py-1.5 pr-4 pl-1.5 transition-[scale,border-color] duration-150 ease-out hover:border-fg/20 active:scale-[0.97]"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-mono text-[11px] font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_4px_14px_-4px_var(--accent)]">
            {initials}
          </span>
          <span className="truncate text-sm font-medium">
            {name}
            <span className="hidden text-muted md:inline"> — {role}</span>
          </span>
        </a>

        <p aria-hidden className="hidden h-4 overflow-hidden font-mono text-[11px] tracking-[0.18em] text-subtle uppercase lg:grid">
          <AnimatePresence initial={false}>
            <motion.span
              key={active.id}
              className="col-start-1 row-start-1"
              initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(3px)", transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            >
              <span className="text-accent">{active.number}</span> — {active.label}
            </motion.span>
          </AnimatePresence>
        </p>

        <div className="glass flex shrink-0 items-center gap-1 rounded-full border border-border p-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            className="group inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-full px-4 text-sm font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-fg/5 active:scale-[0.96]"
          >
            Menu
            <span aria-hidden className="hidden w-3.5 flex-col gap-[3px] sm:flex">
              <span className="h-px w-full bg-current" />
              <span className="h-px w-2/3 bg-current transition-[width] duration-200 ease-out group-hover:w-full" />
            </span>
          </button>
        </div>
      </div>

      <MenuOverlay
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        sections={sections}
        plates={plates}
        activeId={active.id}
        email={email}
        socials={socials}
      />
    </header>
  );
}
