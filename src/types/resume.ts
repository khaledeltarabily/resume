/**
 * Domain model for the resume.
 * Every piece of content rendered on the site is described here, so the UI
 * never depends on raw, untyped data.
 */

/** Month precision date in `YYYY-MM` format, e.g. `2023-04`. */
export type YearMonth = `${number}-${number}`;

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "x"
  | "email"
  | "website";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface Availability {
  isAvailable: boolean;
  label: string;
}

export interface Profile {
  name: string;
  /** Short headline shown under the name. */
  headline: string;
  /** Rotating words in the hero, e.g. "Frontend Engineer". */
  roles: readonly string[];
  /** One or more paragraphs for the "About" section. */
  bio: readonly string[];
  location: string;
  email: string;
  availability?: Availability;
  /** Path to a CV file inside `/public`, e.g. `/cv.pdf`. Hidden when omitted. */
  cvPath?: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Highlight {
  title: string;
  description: string;
}

export interface Experience {
  company: string;
  companyUrl?: string;
  role: string;
  location?: string;
  start: YearMonth;
  /** Omit for a current position. */
  end?: YearMonth;
  summary?: string;
  achievements: readonly string[];
  stack: readonly string[];
}

export interface ProjectLinks {
  live?: string;
  source?: string;
}

export interface Project {
  title: string;
  description: string;
  stack: readonly string[];
  links: ProjectLinks;
  year: number;
  featured?: boolean;
}

export interface SkillGroup {
  title: string;
  skills: readonly string[];
}

export interface Education {
  institution: string;
  degree: string;
  start: number;
  end?: number;
  details?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year: number;
  url?: string;
}

export interface Resume {
  profile: Profile;
  socials: readonly SocialLink[];
  stats: readonly Stat[];
  highlights: readonly Highlight[];
  experience: readonly Experience[];
  projects: readonly Project[];
  skills: readonly SkillGroup[];
  education: readonly Education[];
  certifications: readonly Certification[];
}
