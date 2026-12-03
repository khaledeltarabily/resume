# Personal Resume Website

A mobile-developer portfolio laid out like an editorial catalog: numbered chapters, project "plates" and figures, and a scroll-driven intro. Built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS v4** and **Motion**.
It is exported as a plain static site, so it runs on **GitHub Pages** for free today and can move to Vercel, Netlify, Cloudflare Pages or a custom domain later without code changes.

## ✨ Features

- **Intro film**: a sticky, scroll-driven story in five beats (Sketch → Build → Test → Ship → Grow). Sketch is a **living flow**: a creature made of twelve wireframe phones (launch screen, sign-in, home… settings) on a glowing spine, with rows of hairs in the iOS → Flutter → Android gradient, that swims after a light following your cursor and darts to wherever you tap. Then a phone takes over: named components (Build), your real app (Ship), and chips floating around it (Grow). In between, Test is a **code core**: the app's architecture as a 3D object, with the domain glowing at the center and use cases, data and platform UI (`.swift`, `.dart`, `.kt` files in their platform's color) wrapped around it in turning shells, every dependency line pointing inward. The pieces fly together out of drifting code, then a test run sweeps out from the core shell by shell, turning each node green and counting up to "1,248 tests passed". It leans toward your cursor, shows a node's name when you point at it, and re-runs the tests on a click or tap. Both scenes are drawn on canvases that only animate while their slide is on screen, follow the light/dark theme, and hold a still pose for "reduce motion". Includes a chapter rail you can click, a "Skip intro" link, and a soft light that follows the cursor.
- **Numbered chapters** (About, Approach, Selected work, More work, Recognition, Experience, Colophon, Contact). Sections with no content hide, and the numbers close up.
- **Running head** in the header that names the chapter you're reading, plus a full-screen **Menu** index (native `<dialog>`: focus trap and Esc built in)
- **Project plates**: each app as "Pl. 01" with a phone figure, crop marks and a "Role · result · stack" fold-out
- **More work** index rows that expand in place; a **Recognition** list for awards, talks and certifications
- **Colophon** with live stats measured in the visitor's browser (frame rate, bytes transferred, page-ready time, theme)
- One-click copy-email with a toast; dark / light theme with a circular reveal
- Accessible: semantic landmarks, skip link, keyboard focus styles, respects "reduce motion"
- **All content in typed data files**: no component edits needed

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

All content lives in two files. Search them for `TODO` to find every placeholder.

| File | What's in it |
| --- | --- |
| [`src/content/resume.ts`](src/content/resume.ts) | Profile, stats, socials, intro `film` beats, principles (`highlights`), tech stack, `moreWork` rows, `recognition`, experience, education, certifications |
| [`src/content/projects.ts`](src/content/projects.ts) | Your apps: platforms, store links, metrics, features, engineering highlights, media |

Both are type-checked against [`src/types/resume.ts`](src/types/resume.ts), so a typo or missing field fails the build instead of shipping a broken page. Sections with empty lists hide automatically.

### Adding an app's screenshots

1. Put images in `public/projects/<slug>/` (portrait phone ratio, e.g. 1179 × 2556 PNG/WebP).
2. List them in that project's `media.screenshots`, e.g. `"/projects/rita/01.png"`. The first one is the cover.
3. Optional: `media.video` (muted looping `.mp4`) plays in the phone frame; `media.icon` replaces the monogram.

Until then, each app shows a placeholder screen in its `brandColor`.

### Drafts and TODO slots

- Projects, `moreWork` rows, `recognition` entries and certifications with `draft: true` appear in `npm run dev` (with a "Draft" badge) but are **left out of production builds**, so placeholder data never reaches the live site. Delete the flag once the data is real. A section whose entries are all drafts disappears from the build, and the chapter numbers close up.
- While running `npm run dev`, empty spots (metrics, highlights, screenshots) show dashed **TODO** boxes. They never render in production.

### Other tweaks

- **CV download:** put your PDF at `public/cv.pdf` and set `cvPath: "/cv.pdf"` in the profile.
- **Colors:** the "Deep Navy × Liquid Glass" tokens sit at the top of [`src/app/globals.css`](src/app/globals.css), for light (`:root`) and dark (`.dark`). `--accent` is the single action color, `--grad-1…3` the signature gradient (iOS → Flutter → Android), `--ios` / `--android` / `--flutter` / `--tooling` the platform colors, and the `--glass-*` / `--lens*` tokens shape the glass material.
- **Default theme:** first-time visitors get dark (Deep Navy). Change `DEFAULT_THEME` in [`src/lib/theme.ts`](src/lib/theme.ts) to `"light"` or `"system"` (follow the OS).
- **Fonts:** Geist for text, Geist Mono for labels, Instrument Serif (italic) for the editorial accents. Swap them in [`src/app/layout.tsx`](src/app/layout.tsx).
- **Favicon:** the "KE" monogram on a Deep Navy tile. Replace `src/app/icon.svg` (modern browsers), `src/app/favicon.ico` (older browsers) and `src/app/apple-icon.png` (iOS home screen, 180 × 180, no transparency).
- **Code core labels:** the class and file names on the Test beat's nodes, and the test count, live at the top of [`src/components/sections/film/code-core.tsx`](src/components/sections/film/code-core.tsx).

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
├── content/             # ✏️  Your data: resume.ts + projects.ts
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
