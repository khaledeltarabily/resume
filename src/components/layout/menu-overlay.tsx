"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SocialIcon } from "@/components/icons/social-icon";
import { CopyEmailButton } from "@/components/sections/contact/copy-email-button";
import { Container } from "@/components/ui/container";
import { INTRO_SECTION, SECTION_IDS, type NavSection, type SectionId } from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types/resume";

export interface MenuPlate {
  /** Anchor id of the plate, e.g. "plate-rita". */
  id: string;
  /** "Pl. 01" */
  number: string;
  name: string;
}

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  sections: readonly NavSection[];
  plates: readonly MenuPlate[];
  activeId: SectionId;
  email: string;
  socials: readonly SocialLink[];
}

/**
 * Full-screen index of the page, built on a native modal <dialog>: focus is
 * trapped and Esc closes it for free. Page scroll is locked in CSS while it's
 * open (`html:has(dialog[open])`), and the enter/exit animation lives in
 * globals.css (`.menu-dialog`), using @starting-style.
 */
export function MenuOverlay({ isOpen, onClose, sections, plates, activeId, email, socials }: MenuOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Close synchronously, before the browser follows the link, so the scroll
  // lock is already gone when the page scrolls to the section.
  const closeNow = () => dialogRef.current?.close();

  const items = [INTRO_SECTION, ...sections];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label="Site menu"
      className="menu-dialog fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-fg backdrop:bg-transparent"
    >
      <div className="glass flex h-full flex-col overflow-y-auto overscroll-contain [--glass-bg:color-mix(in_oklab,var(--bg)_88%,transparent)]">
        <Container className="flex items-center justify-between pt-4">
          <p className="pl-1 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Index</p>
          <button
            type="button"
            onClick={closeNow}
            className="glass inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-5 text-sm font-medium transition-[scale,border-color] duration-150 ease-out hover:border-fg/20 active:scale-[0.96]"
          >
            Close
            <X className="size-4" />
          </button>
        </Container>

        <Container className="grid flex-1 content-start gap-12 py-10 md:grid-cols-12 md:py-14">
          <nav aria-label="Sections" className="md:col-span-8">
            <ol className="border-t border-dashed border-fg/15">
              {items.map((section, index) => {
                const isActive = section.id === activeId;
                return (
                  <li
                    key={section.id}
                    className="menu-item border-b border-dashed border-fg/15"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <a
                      href={`#${section.id}`}
                      onClick={closeNow}
                      aria-current={isActive ? "location" : undefined}
                      className="group flex items-baseline gap-5 py-3 sm:py-4"
                    >
                      <span className="w-6 shrink-0 font-mono text-xs text-accent">{section.number}</span>
                      <span
                        className={cn(
                          "text-3xl font-semibold tracking-[-0.04em] transition-[color,translate] duration-200 ease-out group-hover:translate-x-1.5 sm:text-5xl",
                          isActive ? "text-fg" : "text-muted group-hover:text-fg",
                        )}
                      >
                        {section.label}
                      </span>
                      {isActive && (
                        <span className="ml-auto font-mono text-[10px] tracking-[0.16em] text-accent uppercase">
                          You are here
                        </span>
                      )}
                    </a>

                    {section.id === SECTION_IDS.work && plates.length > 0 && (
                      <ul className="-mt-1 flex flex-wrap gap-x-5 gap-y-2 pb-4 pl-11 font-mono text-xs text-subtle">
                        {plates.map((plate) => (
                          <li key={plate.id}>
                            <a
                              href={`#${plate.id}`}
                              onClick={closeNow}
                              className="transition-colors duration-200 hover:text-fg"
                            >
                              {plate.number} <span className="text-muted">{plate.name}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <aside
            className="menu-item flex flex-col gap-10 md:col-span-4 md:pt-2"
            style={{ "--i": items.length } as React.CSSProperties}
          >
            <div>
              <p className="mb-4 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Say hello</p>
              <CopyEmailButton email={email} />
            </div>
            {socials.length > 0 && (
              <div>
                <p className="mb-3 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Elsewhere</p>
                <ul className="space-y-1">
                  {socials.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 py-1.5 text-muted transition-colors duration-200 hover:text-fg"
                      >
                        <SocialIcon platform={social.platform} className="size-4" />
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </Container>
      </div>
    </dialog>
  );
}
