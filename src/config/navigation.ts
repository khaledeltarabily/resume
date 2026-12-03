import { pad2 } from "@/lib/date";

/**
 * Ids are shared between the menu links and the `<section id>` elements,
 * so they live in one place to keep them in sync.
 */
export const SECTION_IDS = {
  top: "top",
  about: "about",
  approach: "approach",
  work: "work",
  moreWork: "more-work",
  recognition: "recognition",
  experience: "experience",
  colophon: "colophon",
  contact: "contact",
} as const;

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS];

export interface NavSection {
  id: SectionId;
  label: string;
  /** Two-digit number shown in headings and the menu, e.g. "03". */
  number: string;
}

/** The intro film isn't numbered like the others; it's chapter "00". */
export const INTRO_SECTION: NavSection = { id: SECTION_IDS.top, label: "Intro", number: "00" };

/**
 * Numbers the sections that are actually on the page, in order. Sections
 * whose content is empty are passed as `false` and skipped, so the numbering
 * never has gaps.
 */
export function numberSections(
  entries: readonly (Omit<NavSection, "number"> | false)[],
): NavSection[] {
  return entries
    .filter((entry): entry is Omit<NavSection, "number"> => entry !== false)
    .map((entry, index) => ({ ...entry, number: pad2(index + 1) }));
}
