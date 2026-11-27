# Personal Resume Website

A modern, animated, fully responsive resume/portfolio built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS v4** and **Motion**.
It is exported as a plain static site, so it runs on **GitHub Pages** for free today and can move to Vercel, Netlify, Cloudflare Pages or a custom domain later without code changes.

## ✨ Features

- Dark / light theme (remembers the visitor's choice, no flash on load)
- Aurora gradient background, glassmorphism cards, pointer-following spotlight
- Scroll-reveal animations, rotating job titles, skills marquee, scroll progress bar
- Active-section highlighting in the floating navbar, animated mobile menu
- Accessible: semantic landmarks, skip link, keyboard focus styles, respects "reduce motion"
- SEO metadata + Open Graph tags
- **All content in one typed file**

## 🚀 Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script              | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the dev server                           |
| `npm run build`     | Build the static site into `out/`              |
| `npm run preview`   | Serve the built `out/` folder locally          |
| `npm run lint`      | Run ESLint                                     |
| `npm run typecheck` | Run the TypeScript compiler without emitting   |

## ✏️ Make it yours

Edit **[`src/content/resume.ts`](src/content/resume.ts)**. That's it.
It's type-checked against [`src/types/resume.ts`](src/types/resume.ts), so a typo or missing field fails the build instead of shipping a broken page. Sections with empty lists (projects, education, …) hide automatically.

- **CV download:** put your PDF at `public/cv.pdf` and set `cvPath: "/cv.pdf"` in the profile.
- **Colors:** change the tokens at the top of [`src/app/globals.css`](src/app/globals.css) (`--accent`, `--accent-2`, `--accent-3`, …) for both light and dark themes.
- **Fonts:** swap them in [`src/app/layout.tsx`](src/app/layout.tsx).
- **Favicon:** replace `src/app/favicon.ico`.

## 🗂️ Project structure

```
src/
├── app/                 # Next.js routes: layout, page, global styles
├── components/
│   ├── layout/          # Site chrome: navbar, footer, background, theme toggle
│   ├── sections/        # One component per page section (hero, experience, …)
│   ├── ui/              # Reusable, content-agnostic primitives (Section, Tag, SpotlightCard…)
│   └── icons/           # Brand icons
├── config/              # Site + navigation config (deployment env vars live here)
├── content/             # ✏️  Your resume data — the only file you need to edit
├── hooks/               # React hooks (theme, active section)
├── lib/                 # Pure helpers (dates, class names, base-path, theme store)
└── types/               # Domain types for the resume
```

**Principles**

- **Content ≠ presentation** — components receive typed data via props and never hard-code personal info.
- **Server components by default** — only interactive pieces (`"use client"`) ship JavaScript.
- **Single responsibility** — small components, pure helpers in `lib/`, side effects in `hooks/`.
- **Config through env vars** — hosting details never leak into components.

## 🌍 Deployment

### GitHub Pages (free)

1. Create a GitHub repository (e.g. `resume`) and push this project to the `main` branch.
2. In the repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which lints, type-checks, builds and publishes the site.

Your site will be live at `https://<your-username>.github.io/<repo-name>/`.
Name the repo `<your-username>.github.io` to serve it from the root instead. The workflow detects the right base path either way.

### Migrating later

The build output is static HTML/CSS/JS, so any host works. Only two optional env vars matter:

| Variable                | Purpose                                                    | Example                         |
| ----------------------- | ---------------------------------------------------------- | ------------------------------- |
| `NEXT_PUBLIC_BASE_PATH` | Sub-folder the site is served from (empty at a domain root) | `/resume`                       |
| `NEXT_PUBLIC_SITE_URL`  | Absolute public URL, used for SEO/Open Graph tags           | `https://yourname.dev`          |

- **Custom domain on GitHub Pages:** add it under Settings → Pages. The workflow picks up the new URL automatically.
- **Vercel / Netlify / Cloudflare Pages:** import the repo, build command `npm run build`, output directory `out`, and set `NEXT_PUBLIC_SITE_URL`. Leave `NEXT_PUBLIC_BASE_PATH` unset.
- **Need server features later** (contact form API, ISR…)? Remove `output: "export"` from [`next.config.ts`](next.config.ts) and deploy to a Node-capable host such as Vercel.
