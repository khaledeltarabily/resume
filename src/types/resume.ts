/**
 * Domain model for the resume.
 * Every piece of content rendered on the site is described here, so the UI
 * never depends on raw, untyped data.
 */

/** Month precision date in `YYYY-MM` format, e.g. `2023-04`. */
export type YearMonth = `${number}-${number}`;

/** The three platforms everything on the site is tagged with. */
export type Platform = "ios" | "android" | "flutter";

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "x"
  | "email"
  | "website"
  | "appstore"
  | "playstore";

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
  /** Main hero heading, e.g. "Senior Mobile Developer". */
  title: string;
  /** Word inside `title` drawn with the platform gradient. */
  titleHighlight?: string;
  /** Short line under the heading. */
  tagline: string;
  /** One-sentence pitch. Also used as the SEO description. */
  headline: string;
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
  /** Platforms you shipped on in this role; shown as colored tags. */
  platforms?: readonly Platform[];
}

/* ---------- Tech stack (bento grid) ---------- */

export type StackCategoryId = Platform | "tooling";

export interface CodeSnippet {
  /** Shown in the code window's title bar, e.g. "FeedView.swift". */
  filename: string;
  language: "swift" | "kotlin" | "dart";
  code: string;
}

export interface StackCategory {
  id: StackCategoryId;
  title: string;
  /** Languages line under the title, e.g. "Swift · Objective-C". */
  languages: string;
  summary: string;
  skills: readonly string[];
  /** A few lines of idiomatic code shown on the card. */
  snippet?: CodeSnippet;
  /** Stages for the animated pipeline on the tooling card. */
  pipeline?: readonly string[];
}

/* ---------- Mobile projects (interactive showcase) ---------- */

export interface StoreLinks {
  appStore?: string;
  playStore?: string;
  website?: string;
  source?: string;
}

export interface ProjectMetric {
  value: string;
  label: string;
}

/**
 * A before → after number for the project's details, e.g.
 * `{ label: "Launch time", before: "4.2s", after: "1.8s", note: "57% faster" }`.
 * Leave out `before` for a number that stands on its own.
 */
export interface ImpactStat {
  label: string;
  before?: string;
  after: string;
  note?: string;
}

export interface ProjectMedia {
  /**
   * Screenshots inside `/public`, e.g. `/projects/rita/01.png`.
   * Portrait phone ratio (≈ 9 : 19.5, e.g. 1179 × 2556) fits the frame exactly.
   * The first one is the "cover" shown in the hero and the showcase.
   */
  screenshots: readonly string[];
  /** Optional muted, looping preview video inside `/public` (`.mp4`, portrait). */
  video?: string;
  /** App icon inside `/public` (square, ≥ 256 px). Falls back to a monogram. */
  icon?: string;
}

export interface LocalizedName {
  text: string;
  /** BCP-47 language tag, e.g. "ar". */
  lang: string;
  dir?: "ltr" | "rtl";
}

export interface MobileProject {
  /** Unique, URL-safe id. Also the folder name under `public/projects/`. */
  slug: string;
  name: string;
  /** The app's name in another script, shown next to `name`. */
  localizedName?: LocalizedName;
  /** One line shown under the name. */
  tagline: string;
  description: string;
  category: string;
  year: number;
  /** Your role on the project, e.g. "Lead iOS Engineer". */
  role?: string;
  platforms: readonly Platform[];
  stack: readonly string[];
  links: StoreLinks;
  /** Headline numbers, e.g. `{ value: "4.8★", label: "App Store rating" }`. */
  metrics: readonly ProjectMetric[];
  /** Before → after numbers shown under "Impact" in the details. */
  impact?: readonly ImpactStat[];
  /** What the app does, in product terms. */
  features: readonly string[];
  /** What was hard and how you solved it, in engineering terms. */
  highlights: readonly string[];
  media: ProjectMedia;
  /** The app's brand color (any CSS color). Tints the glow and placeholder screen. */
  brandColor: string;
  /** Shown in the hero phone. */
  featured?: boolean;
  /**
   * Drafts are visible while you run `npm run dev` and hidden from production
   * builds, so template projects never reach the live site by accident.
   */
  draft?: boolean;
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
  /** Dev-only placeholder, left out of production builds. */
  draft?: boolean;
}

/* ---------- Editorial layout ---------- */

/** One beat of the scroll-driven intro "film" at the top of the page. */
export interface FilmScene {
  /** One word, e.g. "Sketch". Shown in the progress rail. */
  label: string;
  title: string;
  body: string;
  /** Shown as a dot-separated row under the text. */
  tags: readonly string[];
}

/** A smaller piece of work listed in the "More work" index. */
export interface IndexEntry {
  year: number;
  /** Client or company, e.g. "Freelance" or "Acme Inc." */
  client: string;
  name: string;
  /** One line shown on the collapsed row. */
  tagline: string;
  whatIDid: string;
  result?: string;
  stack: readonly string[];
  url?: string;
  /** Store pages, shown as buttons when the row is open. */
  links?: StoreLinks;
  /** Dev-only placeholder, left out of production builds. */
  draft?: boolean;
}

/** An award, store feature, talk or press mention. */
export interface Recognition {
  name: string;
  detail: string;
  year: number;
  url?: string;
  /** Dev-only placeholder, left out of production builds. */
  draft?: boolean;
}

export interface Resume {
  profile: Profile;
  socials: readonly SocialLink[];
  stats: readonly Stat[];
  highlights: readonly Highlight[];
  film: readonly FilmScene[];
  stack: readonly StackCategory[];
  projects: readonly MobileProject[];
  moreWork: readonly IndexEntry[];
  recognition: readonly Recognition[];
  experience: readonly Experience[];
  education: readonly Education[];
  certifications: readonly Certification[];
}
