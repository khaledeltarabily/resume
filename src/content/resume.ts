import type { Resume } from "@/types/resume";

/**
 * ✏️  Single source of truth for everything on the site.
 *
 * Replace the placeholder values below with your own details — no component
 * needs to change. Sections hide themselves when their list is empty.
 */
export const resume = {
  profile: {
    name: "Khalid Eltarabeely",
    headline:
      "I design and build fast, accessible and delightful web experiences.",
    roles: [
      "Frontend Engineer",
      "React Developer",
      "TypeScript Enthusiast",
      "UI Craftsman",
    ],
    bio: [
      "I'm a frontend engineer who loves turning complex problems into simple, beautiful and intuitive interfaces. I care deeply about performance, accessibility and the small details that make a product feel polished.",
      "Over the past few years I've shipped products used by thousands of people, collaborated closely with designers and backend teams, and helped teams adopt clean architecture and strong typing to move faster with confidence.",
    ],
    location: "Cairo, Egypt",
    email: "you@example.com",
    availability: {
      isAvailable: true,
      label: "Open to new opportunities",
    },
    // cvPath: "/cv.pdf",
  },

  socials: [
    { platform: "github", label: "GitHub", url: "https://github.com/your-username" },
    { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/your-username" },
    { platform: "x", label: "X", url: "https://x.com/your-username" },
  ],

  stats: [
    { value: "4+", label: "Years of experience" },
    { value: "30+", label: "Projects shipped" },
    { value: "12", label: "Happy clients" },
  ],

  highlights: [
    {
      title: "Clean architecture",
      description:
        "Scalable, well-typed codebases with clear boundaries that teams enjoy working in.",
    },
    {
      title: "Performance first",
      description:
        "Core Web Vitals, bundle budgets and rendering strategies that keep apps snappy.",
    },
    {
      title: "Pixel-perfect UI",
      description:
        "Close collaboration with designers to ship interfaces that feel crafted, not assembled.",
    },
    {
      title: "Accessibility",
      description:
        "Semantic markup, keyboard support and WCAG-aware components by default.",
    },
  ],

  experience: [
    {
      company: "Acme Corp",
      companyUrl: "https://example.com",
      role: "Senior Frontend Engineer",
      location: "Remote",
      start: "2023-03",
      summary:
        "Leading the frontend of a SaaS analytics platform used by 50k+ monthly users.",
      achievements: [
        "Migrated a legacy SPA to Next.js App Router, cutting LCP by 45%.",
        "Built a typed design system of 60+ components adopted across 4 teams.",
        "Mentored 5 engineers and introduced code review and testing guidelines.",
      ],
      stack: ["Next.js", "TypeScript", "React Query", "Tailwind CSS", "Storybook"],
    },
    {
      company: "Startup Labs",
      role: "Frontend Developer",
      location: "Cairo, Egypt",
      start: "2021-06",
      end: "2023-02",
      achievements: [
        "Shipped a real-time dashboard with WebSockets and virtualised tables.",
        "Raised unit test coverage from 20% to 80% with Vitest and Testing Library.",
        "Reduced bundle size by 35% through code-splitting and dependency audits.",
      ],
      stack: ["React", "TypeScript", "Redux Toolkit", "Vite", "Vitest"],
    },
    {
      company: "Freelance",
      role: "Web Developer",
      start: "2020-01",
      end: "2021-05",
      achievements: [
        "Delivered 15+ responsive marketing sites and e-commerce stores for small businesses.",
        "Set up CI/CD pipelines and analytics for every client project.",
      ],
      stack: ["React", "JavaScript", "SCSS", "Firebase"],
    },
  ],

  projects: [
    {
      title: "Pulse Analytics",
      description:
        "A real-time analytics dashboard with customizable widgets, dark mode and sub-second updates over WebSockets.",
      stack: ["Next.js", "TypeScript", "D3", "WebSockets"],
      links: { live: "https://example.com", source: "https://github.com" },
      year: 2025,
      featured: true,
    },
    {
      title: "Commerce UI Kit",
      description:
        "An accessible, themeable component library powering several storefronts, documented in Storybook.",
      stack: ["React", "Radix UI", "Tailwind CSS", "Storybook"],
      links: { source: "https://github.com" },
      year: 2024,
      featured: true,
    },
    {
      title: "TaskFlow",
      description:
        "Kanban-style project manager with drag & drop, offline support and optimistic updates.",
      stack: ["React", "Zustand", "IndexedDB"],
      links: { live: "https://example.com", source: "https://github.com" },
      year: 2024,
    },
    {
      title: "Weatherly",
      description:
        "A beautifully animated weather app with location search and 7-day forecasts.",
      stack: ["React", "Motion", "OpenWeather API"],
      links: { live: "https://example.com" },
      year: 2023,
    },
    {
      title: "DevNotes",
      description:
        "Markdown-first note taking for developers with syntax highlighting and full-text search.",
      stack: ["Next.js", "MDX", "Prisma"],
      links: { source: "https://github.com" },
      year: 2023,
    },
  ],

  skills: [
    {
      title: "Languages",
      skills: ["TypeScript", "JavaScript", "HTML5", "CSS3", "SQL"],
    },
    {
      title: "Frameworks & Libraries",
      skills: ["React", "Next.js", "React Query", "Redux Toolkit", "Zustand", "Motion"],
    },
    {
      title: "Styling",
      skills: ["Tailwind CSS", "CSS Modules", "Sass", "Styled Components"],
    },
    {
      title: "Tooling & Testing",
      skills: ["Vite", "Webpack", "Vitest", "Jest", "Playwright", "Storybook"],
    },
    {
      title: "Practices",
      skills: ["Clean Architecture", "Accessibility", "Performance", "CI/CD", "Git"],
    },
  ],

  education: [
    {
      institution: "Cairo University",
      degree: "B.Sc. in Computer Science",
      start: 2016,
      end: 2020,
      details: "Faculty of Computers and Artificial Intelligence.",
    },
  ],

  certifications: [
    { name: "Meta Front-End Developer", issuer: "Coursera", year: 2022 },
    { name: "Advanced React Patterns", issuer: "Frontend Masters", year: 2023 },
  ],
} as const satisfies Resume;
