import type { MobileProject } from "@/types/resume";

/** True for `next dev`, false for `next build` (and the exported site). */
export const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Drafts (placeholder projects, awards, rows…) are only visible while
 * developing; production builds leave them out, so fake data never ships.
 */
export function withoutDrafts<T extends { draft?: boolean }>(items: readonly T[]): T[] {
  return items.filter((item) => !item.draft || isDevelopment);
}

/** The screen shown in the intro phone: the first featured project's cover. */
export function getFeaturedProjects(projects: readonly MobileProject[]): MobileProject[] {
  const featured = projects.filter((project) => project.featured);
  return featured.length > 0 ? featured : projects.slice(0, 1);
}
