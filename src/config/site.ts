/**
 * Deployment-related configuration.
 *
 * Values come from environment variables so the same code runs on
 * GitHub Pages (served from a sub-path), a custom domain, Vercel or Netlify
 * without code changes. See README → "Deployment".
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const siteConfig = {
  /** Public sub-path the site is served from, e.g. `/resume`. Empty at the root. */
  basePath,
  /** Absolute URL of the deployed site (including the base path). */
  url: siteUrl,
  locale: "en",
} as const;
