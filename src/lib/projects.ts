import type { MobileProject } from "@/types/resume";

/** True for `next dev`, false for `next build` (and the exported site). */
export const isDevelopment = process.env.NODE_ENV === "development";

/** Drafts are only visible while developing; production builds leave them out. */
export function getVisibleProjects(projects: readonly MobileProject[]): MobileProject[] {
  return projects.filter((project) => !project.draft || isDevelopment);
}

/** The screens shown in the hero phone: every featured project's cover. */
export function getFeaturedProjects(projects: readonly MobileProject[]): MobileProject[] {
  const featured = projects.filter((project) => project.featured);
  return featured.length > 0 ? featured : projects.slice(0, 1);
}
