/**
 * Ids are shared between the navbar links and the `<section id>` elements,
 * so they live in one place to keep them in sync.
 */
export const SECTION_IDS = {
  home: "home",
  about: "about",
  experience: "experience",
  projects: "projects",
  skills: "skills",
  education: "education",
  contact: "contact",
} as const;

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS];

export interface NavItem {
  id: SectionId;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: SECTION_IDS.about, label: "About" },
  { id: SECTION_IDS.experience, label: "Experience" },
  { id: SECTION_IDS.projects, label: "Projects" },
  { id: SECTION_IDS.skills, label: "Skills" },
  { id: SECTION_IDS.education, label: "Education" },
  { id: SECTION_IDS.contact, label: "Contact" },
];
