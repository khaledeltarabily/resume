/**
 * Tiny framework-agnostic theme store.
 * The initial theme is applied before paint by `themeInitScript`
 * (see `app/layout.tsx`) to avoid a flash of the wrong theme.
 */
export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies.
  }
  listeners.forEach((listener) => listener());
}

/**
 * Switches theme with a circular reveal growing from `origin` (usually the
 * toggle's center). Falls back to an instant switch when View Transitions are
 * unsupported or the visitor prefers reduced motion.
 */
export function setThemeWithReveal(theme: Theme, origin: { x: number; y: number }): void {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || prefersReducedMotion) {
    setTheme(theme);
    return;
  }

  const transition = document.startViewTransition(() => setTheme(theme));
  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        {
          duration: 550,
          easing: "cubic-bezier(0.77, 0, 0.175, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      // Transition skipped (e.g. tab hidden); the theme is already applied.
    });
}

export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Theme for first-time visitors. The Deep Navy palette is designed
 * dark-first, so it opens in dark; use "system" to follow the OS.
 * A visitor's own choice (via the toggle) always wins.
 */
export const DEFAULT_THEME: Theme | "system" = "dark";

/** Inlined in <head> so the right theme is applied before the first paint. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark"){var f="${DEFAULT_THEME}";t=f==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):f}var d=document.documentElement;d.classList.toggle("dark",t==="dark");d.style.colorScheme=t}catch(e){}})();`;
