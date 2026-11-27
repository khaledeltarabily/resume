import { siteConfig } from "@/config/site";

/**
 * Prefix a public asset path with the deployment base path.
 * `next/link` does this automatically, plain `<a>`/`<img>` tags do not.
 */
export function withBasePath(path: string): string {
  if (/^[a-z]+:/i.test(path)) return path; // absolute URLs, mailto:, etc.
  return `${siteConfig.basePath}${path.startsWith("/") ? path : `/${path}`}`;
}
