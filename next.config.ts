import type { NextConfig } from "next";

/**
 * The site is exported as plain static files (`out/`), so it can be hosted
 * anywhere: GitHub Pages today, Vercel / Netlify / any CDN tomorrow.
 *
 * `NEXT_PUBLIC_BASE_PATH` is only needed when the site lives in a sub-folder,
 * e.g. `https://<user>.github.io/<repo>`. The GitHub Actions workflow sets it
 * automatically; leave it empty for a root domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
