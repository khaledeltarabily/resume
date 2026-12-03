/**
 * Shared bits for the intro's canvas scenes (the living flow and the code
 * core): color math, the theme palette read from CSS, soft sprites and easing.
 * Plain functions, no dependencies.
 */

export type RGB = readonly [number, number, number];

export interface Point {
  x: number;
  y: number;
}

export interface Palette {
  isDark: boolean;
  bg: RGB;
  fg: RGB;
  accent: RGB;
  ios: RGB;
  flutter: RGB;
  android: RGB;
  /** Font stack for tags and labels (Geist Mono). */
  mono: string;
}

export const TAU = Math.PI * 2;
export const WHITE: RGB = [255, 255, 255];
/** Keeps big, dense screens from pushing more pixels than they need. */
export const MAX_CANVAS_PIXELS = 4_200_000;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
/** Frame-rate independent easing toward a target. */
export const damp = (from: number, to: number, rate: number, dt: number) =>
  lerp(from, to, 1 - Math.exp(-rate * dt));
export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function rgba([r, g, b]: RGB, alpha: number): string {
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${clamp(alpha, 0, 1).toFixed(3)})`;
}

/** Reads the theme tokens from CSS, so a scene always matches the page. */
export function readPalette(): Palette {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const isDark = root.classList.contains("dark");

  // Any CSS color (hex, rgb(), oklch()…) is resolved by painting one pixel.
  const read = (name: string, fallback: RGB): RGB => {
    const value = style.getPropertyValue(name).trim();
    if (!probe || !value) return fallback;
    probe.canvas.width = 1;
    probe.canvas.height = 1;
    probe.fillStyle = "#010203";
    probe.fillStyle = value;
    if (probe.fillStyle === "#010203") return fallback;
    probe.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };

  return {
    isDark,
    bg: read("--bg", isDark ? [5, 11, 20] : [238, 243, 250]),
    fg: read("--fg", isDark ? [234, 242, 251] : [11, 18, 32]),
    accent: read("--accent", isDark ? [20, 184, 166] : [13, 138, 125]),
    ios: read("--ios", isDark ? [10, 132, 255] : [0, 113, 227]),
    flutter: read("--flutter", isDark ? [71, 197, 251] : [2, 119, 189]),
    android: read("--android", isDark ? [61, 220, 132] : [11, 143, 80]),
    mono: style.getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace",
  };
}

/** A soft radial sprite, drawn once and stamped every frame. */
export function radialSprite(radius: number, dpr: number, stops: readonly [number, string][]): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  const size = Math.max(2, Math.ceil(radius * 2 * dpr));
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext("2d");
  if (g) {
    const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
  }
  return sprite;
}
