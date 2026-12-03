import { subscribeToTheme } from "@/lib/theme";

/**
 * The engine behind <LivingFlow>: a creature built from a user flow. Twelve
 * wireframe phones hang on a glowing spine like vertebrae, the first one lit
 * like a launch screen. It swims after a light (the cursor, a tap, or a slow
 * idle loop), circles it when it gets there, rolls and banks into turns, and
 * ripples rows of hairs in iOS blue → Flutter cyan → Android green.
 *
 * Plain canvas 2D, no dependencies. Positions are CSS pixels; the canvas is
 * scaled by the device pixel ratio. Nothing runs until `setActive(true)`.
 */

/* ---------- Types ---------- */

type RGB = readonly [number, number, number];

interface Point {
  x: number;
  y: number;
}

interface Palette {
  isDark: boolean;
  fg: RGB;
  accent: RGB;
  ios: RGB;
  flutter: RGB;
  android: RGB;
  /** Font stack for the flow tag (Geist Mono). */
  mono: string;
}

/** Per-segment colors, rebuilt when the theme changes. */
interface SegmentInk {
  outline: string;
  detail: string;
  island: string;
  hairNear: string;
  hairFar: string;
  tip: string;
  screen: RGB;
}

interface Mote extends Point {
  vx: number;
  vy: number;
  size: number;
  phase: number;
  kind: "dot" | "cross" | "bokeh";
}

interface Ripple extends Point {
  born: number;
  strength: number;
}

export interface LivingFlowOptions {
  /** A small copy of each frame that CSS blurs into a glow (dark theme only). */
  bloom: HTMLCanvasElement | null;
  /** Draw one still pose instead of animating. */
  reduceMotion: boolean;
  /** The tag riding above the head, like a prototype's starting point. */
  label: string;
  /** Where the slide's text sits (viewport coordinates); the tag fades out over it. */
  getQuietZone?: () => DOMRect | null;
}

export interface LivingFlowScene {
  setActive(isActive: boolean): void;
  destroy(): void;
}

/* ---------- Tuning ---------- */

const TAU = Math.PI * 2;
const WHITE: RGB = [255, 255, 255];

/** One phone per screen of the flow. */
const SEGMENTS = 12;
/** Width ÷ height of a modern phone (9 : 19.5). */
const PHONE_RATIO = 9 / 19.5;
/** Height of the head phone at 1× scale, in CSS pixels. */
const HEAD_LENGTH = 90;
/** Space between phones along the spine, as a multiple of their width. */
const GAP = 1.32;
/** How far one joint may bend (radians): the body curls, it never folds. */
const MAX_BEND = 0.5;
/** Radius of the lazy circles it swims around the light, at 1× scale. */
const ORBIT = 118;
/** Hairs on each side of every phone, fanned out a little. */
const CILIA = [
  { offset: -0.4, spread: -0.2, length: 0.76 },
  { offset: -0.13, spread: -0.07, length: 0.94 },
  { offset: 0.13, spread: 0.07, length: 1 },
  { offset: 0.4, spread: 0.2, length: 0.84 },
] as const;
/** Points in each of the two threads trailing from the tail. */
const THREAD_POINTS = 18;
const MOTE_COUNT = 72;
/** A signal runs down the spine to the head every PULSE_EVERY seconds. */
const PULSE_EVERY = 2.8;
const PULSE_TRAVEL = 1.5;
/** Tap rings, like the touch indicator on a simulator. */
const RIPPLE_LIFE = 1.3;
const IDLE_RIPPLE_EVERY = 3.4;
/** After a tap on a touch screen, the light waits there this long (s). */
const TOUCH_HOLD = 4;
/** Keeps big, dense screens from pushing more pixels than they need. */
const MAX_CANVAS_PIXELS = 4_200_000;
const DASH = [3.5, 3];
const SOLID: number[] = [];

/* ---------- Helpers ---------- */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
/** Frame-rate independent easing toward a target. */
const damp = (from: number, to: number, rate: number, dt: number) => lerp(from, to, 1 - Math.exp(-rate * dt));
const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function rgba([r, g, b]: RGB, alpha: number): string {
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${clamp(alpha, 0, 1).toFixed(3)})`;
}

/** Reads the theme tokens from CSS, so the creature always matches the page. */
function readPalette(): Palette {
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
    fg: read("--fg", isDark ? [234, 242, 251] : [11, 18, 32]),
    accent: read("--accent", isDark ? [20, 184, 166] : [13, 138, 125]),
    ios: read("--ios", isDark ? [10, 132, 255] : [0, 113, 227]),
    flutter: read("--flutter", isDark ? [71, 197, 251] : [2, 119, 189]),
    android: read("--android", isDark ? [61, 220, 132] : [11, 143, 80]),
    mono: style.getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace",
  };
}

/** The phone's height along the body: a proud head, a full chest, a long taper. */
function bodyProfile(u: number): number {
  if (u < 0.1) return lerp(1.12, 1, u / 0.1);
  return lerp(1, 0.4, Math.pow((u - 0.1) / 0.9, 1.1));
}

/** A soft radial sprite, drawn once and stamped every frame. */
function radialSprite(radius: number, dpr: number, stops: readonly [number, string][]): HTMLCanvasElement {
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

/* ---------- Phone screens ---------- */

type Screen = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void;

function bar(g: CanvasRenderingContext2D, x1: number, y: number, x2: number) {
  g.moveTo(x1, y);
  g.lineTo(x2, y);
}

function circle(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.moveTo(x + r, y);
  g.arc(x, y, r, 0, TAU);
}

/** Wireframes for the rest of the flow, from sign-in to settings, one per phone. */
const SCREENS: readonly Screen[] = [
  // Sign in: logo, two fields, a button.
  (g, x, y, w, h) => {
    circle(g, x + w * 0.5, y + h * 0.22, w * 0.13);
    g.roundRect(x + w * 0.1, y + h * 0.4, w * 0.8, h * 0.07, w * 0.05);
    g.roundRect(x + w * 0.1, y + h * 0.51, w * 0.8, h * 0.07, w * 0.05);
    g.roundRect(x + w * 0.1, y + h * 0.66, w * 0.8, h * 0.075, h * 0.0375);
    bar(g, x + w * 0.3, y + h * 0.82, x + w * 0.7);
  },
  // Home: title, hero card, a list, a tab bar.
  (g, x, y, w, h) => {
    bar(g, x + w * 0.1, y + h * 0.1, x + w * 0.55);
    g.roundRect(x + w * 0.08, y + h * 0.16, w * 0.84, h * 0.22, w * 0.08);
    for (const row of [0.46, 0.58, 0.7]) {
      g.roundRect(x + w * 0.08, y + h * row, w * 0.16, w * 0.16, w * 0.04);
      bar(g, x + w * 0.32, y + h * row + w * 0.08, x + w * 0.86);
    }
    bar(g, x + w * 0.08, y + h * 0.9, x + w * 0.92);
  },
  // Detail: image, title, copy, a button.
  (g, x, y, w, h) => {
    g.roundRect(x + w * 0.06, y + h * 0.07, w * 0.88, h * 0.32, w * 0.06);
    bar(g, x + w * 0.1, y + h * 0.47, x + w * 0.7);
    bar(g, x + w * 0.1, y + h * 0.54, x + w * 0.9);
    bar(g, x + w * 0.1, y + h * 0.6, x + w * 0.82);
    bar(g, x + w * 0.1, y + h * 0.66, x + w * 0.6);
    g.roundRect(x + w * 0.1, y + h * 0.8, w * 0.8, h * 0.075, h * 0.0375);
  },
  // Browse: a grid of tiles.
  (g, x, y, w, h) => {
    bar(g, x + w * 0.1, y + h * 0.08, x + w * 0.5);
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        g.roundRect(x + w * (0.08 + col * 0.44), y + h * (0.14 + row * 0.26), w * 0.4, h * 0.22, w * 0.06);
      }
    }
  },
  // Chat: bubbles left and right, a composer.
  (g, x, y, w, h) => {
    g.roundRect(x + w * 0.08, y + h * 0.1, w * 0.56, h * 0.08, w * 0.08);
    g.roundRect(x + w * 0.36, y + h * 0.23, w * 0.56, h * 0.1, w * 0.08);
    g.roundRect(x + w * 0.08, y + h * 0.38, w * 0.46, h * 0.08, w * 0.08);
    g.roundRect(x + w * 0.42, y + h * 0.51, w * 0.5, h * 0.08, w * 0.08);
    g.roundRect(x + w * 0.08, y + h * 0.86, w * 0.84, h * 0.065, h * 0.0325);
  },
  // Profile: avatar, name, stats, rows.
  (g, x, y, w, h) => {
    circle(g, x + w * 0.5, y + h * 0.15, w * 0.16);
    bar(g, x + w * 0.3, y + h * 0.29, x + w * 0.7);
    for (let col = 0; col < 3; col += 1) {
      g.roundRect(x + w * (0.08 + col * 0.3), y + h * 0.35, w * 0.24, h * 0.09, w * 0.05);
    }
    for (const row of [0.56, 0.66, 0.76]) bar(g, x + w * 0.1, y + h * row, x + w * 0.9);
  },
  // Player: artwork, title, scrubber, play.
  (g, x, y, w, h) => {
    g.roundRect(x + w * 0.1, y + h * 0.1, w * 0.8, w * 0.8, w * 0.08);
    bar(g, x + w * 0.1, y + h * 0.56, x + w * 0.6);
    bar(g, x + w * 0.1, y + h * 0.66, x + w * 0.9);
    g.moveTo(x + w * 0.43, y + h * 0.73);
    g.lineTo(x + w * 0.61, y + h * 0.775);
    g.lineTo(x + w * 0.43, y + h * 0.82);
    g.closePath();
  },
  // Settings: rows with toggles.
  (g, x, y, w, h) => {
    for (const row of [0.12, 0.24, 0.36, 0.48, 0.6, 0.72]) {
      bar(g, x + w * 0.1, y + h * row, x + w * 0.55);
      g.roundRect(x + w * 0.66, y + h * row - h * 0.022, w * 0.24, h * 0.044, h * 0.022);
    }
  },
];

/* ---------- The scene ---------- */

export function createLivingFlowScene(canvas: HTMLCanvasElement, options: LivingFlowOptions): LivingFlowScene {
  const context = canvas.getContext("2d");
  if (!context) return { setActive: () => {}, destroy: () => {} };
  const ctx = context;
  const bloom = options.bloom;
  const bloomCtx = bloom?.getContext("2d") ?? null;

  let palette = readPalette();
  let ink: SegmentInk[] = [];
  let lampHalo: HTMLCanvasElement | null = null;
  let lampCore: HTMLCanvasElement | null = null;
  let spark: HTMLCanvasElement | null = null;
  let bokeh: HTMLCanvasElement | null = null;

  let width = 1;
  let height = 1;
  let dpr = 1;
  let unit = 1;
  let minSide = 1;
  let bloomOn = false;
  let rect = { left: 0, top: 0 };
  let rectDirty = true;
  /** The slide's text, in canvas coordinates. */
  let quiet: { left: number; top: number; right: number; bottom: number } | null = null;
  let measuredAt = -Infinity;

  // The body: index 0 is the head.
  const body: Point[] = Array.from({ length: SEGMENTS }, () => ({ x: 0, y: 0 }));
  /** Direction from segment i-1 to segment i (pointing tailward). */
  const dirs = new Float64Array(SEGMENTS);
  /** Forward direction of the body at each segment. */
  const tangents = new Float64Array(SEGMENTS);
  /** Roll around the spine; past ±90° the phone shows its back. */
  const rolls = new Float64Array(SEGMENTS);
  const lengths = new Float64Array(SEGMENTS);
  const gaps = new Float64Array(SEGMENTS);
  const threads: Point[][] = [0, 1].map(() => Array.from({ length: THREAD_POINTS }, () => ({ x: 0, y: 0 })));
  const motes: Mote[] = [];
  const ripples: Ripple[] = [];

  let time = 0;
  let heading = Math.PI;
  let speed = 0;
  let boost = 0;
  let orbitSide = 1;
  let headFlash = 0;
  let pulse = -1;
  let lastIdleRipple = 0;
  let follow = 0;
  let tagAlpha = 1;
  let placed = false;
  const idle: Point = { x: 0, y: 0 };
  const lamp: Point = { x: 0, y: 0 };
  const tag: Point = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0, inside: false, touchedAt: -Infinity };

  let active = false;
  let listening = false;
  let raf = 0;
  let lastFrame = 0;
  let stopTimer = 0;
  let tagWidth = { font: "", width: 0 };

  /* ----- Setup ----- */

  function measure() {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    rect = { left: box.left, top: box.top };
    rectDirty = false;
    measuredAt = time;
    const zone = options.getQuietZone?.();
    quiet =
      zone && zone.width > 0
        ? {
            left: zone.left - box.left,
            top: zone.top - box.top,
            right: zone.right - box.left,
            bottom: zone.bottom - box.top,
          }
        : null;
  }

  function resize() {
    const oldWidth = width;
    const oldHeight = height;
    measure();
    minSide = Math.min(width, height);
    unit = clamp(minSide / 800, 0.55, 1.35);
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_CANVAS_PIXELS / (width * height)));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (bloom) {
      bloom.width = Math.max(1, Math.round(width / 4));
      bloom.height = Math.max(1, Math.round(height / 4));
    }

    for (let i = 0; i < SEGMENTS; i += 1) lengths[i] = HEAD_LENGTH * unit * bodyProfile(i / (SEGMENTS - 1));
    for (let i = 1; i < SEGMENTS; i += 1) gaps[i] = ((lengths[i - 1] + lengths[i]) / 2) * PHONE_RATIO * GAP;

    // Keep the dust spread over the new stage.
    if (motes.length === 0) seedMotes();
    else {
      for (const mote of motes) {
        mote.x = (mote.x / oldWidth) * width;
        mote.y = (mote.y / oldHeight) * height;
      }
    }

    paint();
    if (options.reduceMotion && active) settle();
    if (!raf && active) draw();
  }

  /** Colors and sprites for the current theme and size. */
  function paint() {
    const { isDark, fg, accent, ios, flutter, android } = palette;
    bloomOn = !!bloom && !!bloomCtx && isDark && getComputedStyle(bloom).display !== "none";

    ink = Array.from({ length: SEGMENTS }, (_, i) => {
      const u = i / (SEGMENTS - 1);
      // The signature gradient runs head to tail: iOS → Flutter → Android.
      const hue = u < 0.5 ? mix(ios, flutter, u / 0.5) : mix(flutter, android, (u - 0.5) / 0.5);
      return isDark
        ? {
            outline: rgba(mix(WHITE, hue, 0.25 + 0.55 * u), 0.92 - 0.32 * u),
            detail: rgba(mix(WHITE, hue, 0.45), 0.55),
            island: rgba(mix(WHITE, hue, 0.4), 0.85),
            hairNear: rgba(mix(WHITE, hue, 0.2), 0.5),
            hairFar: rgba(hue, 0.2),
            tip: rgba(mix(WHITE, hue, 0.5), 0.85),
            screen: hue,
          }
        : {
            outline: rgba(mix(fg, hue, 0.6), 0.82 - 0.25 * u),
            detail: rgba(mix(fg, hue, 0.5), 0.5),
            island: rgba(fg, 0.78),
            hairNear: rgba(hue, 0.55),
            hairFar: rgba(hue, 0.22),
            tip: rgba(hue, 0.9),
            screen: hue,
          };
    });

    const haloRadius = clamp(minSide * 0.55, 240, 620);
    const coreRadius = 30 * unit;
    lampHalo = radialSprite(
      haloRadius,
      dpr,
      isDark
        ? [
            [0, "rgba(225,245,255,0.5)"],
            [0.05, rgba(mix(WHITE, flutter, 0.45), 0.26)],
            [0.16, rgba(flutter, 0.11)],
            [0.42, rgba(ios, 0.045)],
            [1, rgba(ios, 0)],
          ]
        : [
            [0, rgba(accent, 0.2)],
            [0.3, rgba(flutter, 0.07)],
            [1, rgba(flutter, 0)],
          ],
    );
    lampCore = radialSprite(
      coreRadius,
      dpr,
      isDark
        ? [
            [0, "rgba(255,255,255,1)"],
            [0.16, "rgba(240,250,255,0.92)"],
            [0.42, rgba(mix(WHITE, flutter, 0.4), 0.32)],
            [1, rgba(flutter, 0)],
          ]
        : [
            [0, "rgba(255,255,255,1)"],
            [0.3, "rgba(255,255,255,0.95)"],
            [0.42, rgba(accent, 0.55)],
            [1, rgba(accent, 0)],
          ],
    );
    spark = radialSprite(
      14 * unit,
      dpr,
      isDark
        ? [
            [0, "rgba(255,255,255,1)"],
            [0.25, rgba(mix(WHITE, flutter, 0.3), 0.6)],
            [1, rgba(flutter, 0)],
          ]
        : [
            [0, rgba(accent, 0.95)],
            [0.35, rgba(accent, 0.45)],
            [1, rgba(accent, 0)],
          ],
    );
    const bokehColor = isDark ? mix(WHITE, flutter, 0.55) : ios;
    bokeh = radialSprite(24, dpr, [
      [0, rgba(bokehColor, 0.16)],
      [0.72, rgba(bokehColor, 0.2)],
      [0.88, rgba(bokehColor, 0.32)],
      [1, rgba(bokehColor, 0)],
    ]);
  }

  function seedMotes() {
    motes.length = 0;
    for (let i = 0; i < MOTE_COUNT; i += 1) {
      const roll = Math.random();
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 8,
        vy: -4 - Math.random() * 10,
        size: 0.5 + Math.random() * 1.1,
        phase: Math.random() * TAU,
        kind: roll < 0.12 ? "bokeh" : roll < 0.26 ? "cross" : "dot",
      });
    }
  }

  /** Where the light drifts when nobody is pointing: a slow loop on the open side of the slide. */
  function idlePoint(t: number, out: Point) {
    const wide = width >= 768;
    const cx = width * (wide ? 0.68 : 0.5);
    const cy = height * (wide ? 0.47 : 0.3);
    const rx = width * (wide ? 0.13 : 0.24);
    const ry = height * (wide ? 0.19 : 0.1);
    out.x = cx + rx * Math.sin(t * 0.21) + rx * 0.4 * Math.sin(t * 0.53 + 1.3);
    out.y = cy + ry * Math.sin(t * 0.34 + 0.6);
  }

  /** Lays the creature out off the right edge, so it swims in. */
  function place() {
    idlePoint(time, idle);
    lamp.x = idle.x;
    lamp.y = idle.y;
    const startX = width + 60 * unit;
    const startY = clamp(idle.y + 40 * unit, height * 0.15, height * 0.85);
    heading = Math.PI;
    speed = 300 * unit;
    let x = startX;
    for (let i = 0; i < SEGMENTS; i += 1) {
      if (i > 0) x += gaps[i];
      body[i].x = x;
      body[i].y = startY;
      dirs[i] = 0;
      tangents[i] = Math.PI;
      rolls[i] = 0;
    }
    for (const thread of threads) {
      for (let j = 0; j < THREAD_POINTS; j += 1) {
        thread[j].x = x + j * 11 * unit;
        thread[j].y = startY;
      }
    }
    tag.x = startX;
    tag.y = startY - lengths[0];
    placed = true;
  }

  /** For reduced motion: let it swim for a few seconds off-screen, then hold that pose. */
  function settle() {
    if (!placed) place();
    for (let step = 0; step < 420; step += 1) update(1 / 60);
    ripples.length = 0;
    pulse = -1;
    headFlash = 0;
  }

  /* ----- Simulation ----- */

  function update(dt: number) {
    time += dt;
    // The text eases into place as the slide arrives, so check where it is now and then.
    if (time - measuredAt > 0.5) measure();

    // The light: the pointer while it's over the page (or for a moment after a tap), else the idle loop.
    idlePoint(time, idle);
    const wantsPointer = pointer.inside || time - pointer.touchedAt < TOUCH_HOLD;
    follow = damp(follow, wantsPointer ? 1 : 0, 3, dt);
    lamp.x = damp(lamp.x, lerp(idle.x, pointer.x, follow), 6, dt);
    lamp.y = damp(lamp.y, lerp(idle.y, pointer.y, follow), 6, dt);

    // Steering: head for the light, then circle it at ORBIT, holding the radius.
    const head = body[0];
    const dx = lamp.x - head.x;
    const dy = lamp.y - head.y;
    const distance = Math.hypot(dx, dy) || 1;
    const toLamp = Math.atan2(dy, dx);
    const orbit = ORBIT * unit;
    const close = smoothstep(orbit * 2.6, orbit * 1.2, distance);
    if (close < 0.02) orbitSide = wrapAngle(toLamp - heading) >= 0 ? 1 : -1;
    const radial = clamp((distance - orbit) / orbit, -0.8, 1);
    const around = toLamp - orbitSide * (Math.PI / 2 - radial * 0.85);
    let desired = Math.atan2(
      lerp(Math.sin(toLamp), Math.sin(around), close),
      lerp(Math.cos(toLamp), Math.cos(around), close),
    );
    // A lazy meander, plus the swimming wiggle that ripples down the body.
    desired += Math.sin(time * 0.63) * Math.sin(time * 0.29 + 2.1) * 0.55 * (1 - close * 0.5);
    desired += Math.sin(time * 5.2) * 0.3;
    const turn = wrapAngle(desired - heading) * (1 - Math.exp(-dt * (3.2 + boost * 4)));
    heading += clamp(turn, -4.5 * dt, 4.5 * dt);

    const cruise = lerp(310, 175, close) * unit;
    speed = damp(speed, cruise * (1 + boost * 1.5), 2.4, dt);
    boost = Math.max(0, boost - dt * 0.8);
    head.x += Math.cos(heading) * speed * dt;
    head.y += Math.sin(heading) * speed * dt;

    // Follow the leader, with a stiff spine.
    let previous = heading + Math.PI;
    dirs[0] = previous;
    for (let i = 1; i < SEGMENTS; i += 1) {
      const a = body[i - 1];
      const b = body[i];
      let dir = Math.atan2(b.y - a.y, b.x - a.x);
      const bend = wrapAngle(dir - previous);
      if (bend > MAX_BEND) dir = previous + MAX_BEND;
      else if (bend < -MAX_BEND) dir = previous - MAX_BEND;
      b.x = a.x + Math.cos(dir) * gaps[i];
      b.y = a.y + Math.sin(dir) * gaps[i];
      dirs[i] = dir;
      previous = dir;
    }

    // Forward direction per segment; the head blends its heading with the neck, so the wiggle reads as a glance.
    const neck = Math.atan2(body[0].y - body[1].y, body[0].x - body[1].x);
    tangents[0] = Math.atan2(
      Math.sin(neck) * 0.65 + Math.sin(heading) * 0.35,
      Math.cos(neck) * 0.65 + Math.cos(heading) * 0.35,
    );
    for (let i = 1; i < SEGMENTS; i += 1) {
      const a = body[i - 1];
      const c = body[Math.min(SEGMENTS - 1, i + 1)];
      tangents[i] =
        i === SEGMENTS - 1 ? dirs[i] + Math.PI : Math.atan2(a.y - c.y, a.x - c.x);
    }

    // Roll: a slow twist travels down the body, growing toward the tail, and every phone banks into turns.
    for (let i = 0; i < SEGMENTS; i += 1) {
      const u = i / (SEGMENTS - 1);
      const next = i < SEGMENTS - 1 ? dirs[i + 1] : dirs[i];
      const bank = clamp(wrapAngle(next - dirs[i]) * 2.2, -0.9, 0.9);
      const twist = (0.16 + 1.45 * u * u) * Math.sin(time * 1.35 - i * 0.55);
      rolls[i] = damp(rolls[i], twist + bank, 5, dt);
    }

    // Two threads trail from the tail.
    const tail = body[SEGMENTS - 1];
    const tailDir = dirs[SEGMENTS - 1];
    const spread = lengths[SEGMENTS - 1] * 0.22 * Math.cos(rolls[SEGMENTS - 1]);
    threads.forEach((thread, index) => {
      const side = index === 0 ? -1 : 1;
      thread[0].x = tail.x - Math.sin(tailDir) * spread * side;
      thread[0].y = tail.y + Math.cos(tailDir) * spread * side;
      let before = tailDir + side * 0.1;
      for (let j = 1; j < THREAD_POINTS; j += 1) {
        const a = thread[j - 1];
        const b = thread[j];
        let dir = Math.atan2(b.y - a.y, b.x - a.x);
        const bend = wrapAngle(dir - before);
        if (bend > 0.32) dir = before + 0.32;
        else if (bend < -0.32) dir = before - 0.32;
        const gap = 11 * unit * (1 - (j / THREAD_POINTS) * 0.35);
        b.x = a.x + Math.cos(dir) * gap;
        b.y = a.y + Math.sin(dir) * gap;
        before = dir;
      }
    });

    // Dust drifts up slowly.
    for (const mote of motes) {
      mote.x += (mote.vx + Math.sin(time * 0.4 + mote.phase) * 5) * dt;
      mote.y += mote.vy * dt;
      if (mote.y < -30) {
        mote.y = height + 30;
        mote.x = Math.random() * width;
      }
      if (mote.x < -30) mote.x = width + 30;
      else if (mote.x > width + 30) mote.x = -30;
    }

    // A signal runs down the spine; when it reaches the head, the screen flashes.
    const cycle = (time % PULSE_EVERY) / PULSE_TRAVEL;
    if (pulse >= 0 && pulse < 1 && cycle >= 1) headFlash = 1;
    pulse = cycle <= 1 ? cycle : -1;
    headFlash = Math.max(0, headFlash - dt * 1.6);

    // The light taps now and then, like a finger on glass.
    if (time - lastIdleRipple > IDLE_RIPPLE_EVERY) {
      lastIdleRipple = time;
      ripples.push({ x: lamp.x, y: lamp.y, born: time, strength: 0.6 });
    }
    while (ripples.length > 0 && time - ripples[0].born > RIPPLE_LIFE) ripples.shift();

    // The tag floats above the head and lags a little; it steps out of the way of the slide's text.
    tag.x = damp(tag.x, head.x, 5, dt);
    tag.y = damp(tag.y, head.y - lengths[0] * 0.62 - 24 * unit, 5, dt);
    const overText =
      quiet !== null &&
      tag.x + 70 > quiet.left &&
      tag.x - 70 < quiet.right &&
      tag.y + 14 > quiet.top &&
      tag.y - 14 < quiet.bottom;
    tagAlpha = damp(tagAlpha, overText ? 0 : 1, 8, dt);
  }

  /** How brightly the passing signal lights the phone at `u` (0 head … 1 tail). */
  function signalAt(u: number): number {
    if (pulse < 0) return 0;
    const distance = (pulse - (1 - u)) / 0.09;
    return Math.exp(-distance * distance);
  }

  /* ----- Drawing ----- */

  function draw() {
    const g = ctx;
    const { isDark } = palette;
    const glow: GlobalCompositeOperation = isDark ? "lighter" : "source-over";

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineCap = "round";
    g.lineJoin = "round";

    // The light sits behind the creature, so phones passing in front of it read as silhouettes.
    g.globalCompositeOperation = glow;
    if (lampHalo) {
      const r = lampHalo.width / dpr / 2;
      g.drawImage(lampHalo, lamp.x - r, lamp.y - r, r * 2, r * 2);
    }
    drawDust(g);
    if (lampCore) {
      const r = lampCore.width / dpr / 2;
      g.drawImage(lampCore, lamp.x - r, lamp.y - r, r * 2, r * 2);
    }

    drawThreads(g);
    drawSpine(g);
    drawCilia(g);
    for (let i = SEGMENTS - 1; i >= 0; i -= 1) drawPhone(g, i);
    drawAntennae(g);
    drawSignal(g);
    drawRipples(g);
    drawTag(g);

    if (bloomOn && bloomCtx && bloom) {
      bloomCtx.globalCompositeOperation = "copy";
      bloomCtx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
    }
  }

  function drawDust(g: CanvasRenderingContext2D) {
    const sigma = minSide * 0.26;
    const color = palette.isDark ? "rgb(205,232,255)" : rgba(palette.fg, 1);
    g.fillStyle = color;
    for (const mote of motes) {
      const dx = mote.x - lamp.x;
      const dy = mote.y - lamp.y;
      const lit = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
      if (mote.kind === "bokeh") {
        if (!bokeh) continue;
        // Out-of-focus specks: barely there unless the light is near.
        const r = (5 + mote.size * 7) * unit;
        g.globalAlpha = (palette.isDark ? 0.1 : 0.18) + lit * 0.5;
        g.drawImage(bokeh, mote.x - r, mote.y - r, r * 2, r * 2);
        continue;
      }
      g.globalAlpha = (palette.isDark ? 0.07 : 0.06) + lit * (palette.isDark ? 0.75 : 0.4);
      const s = mote.size;
      if (mote.kind === "cross") {
        // Registration marks, like a blueprint.
        const arm = 2.6 * s;
        g.fillRect(mote.x - arm, mote.y - 0.4, arm * 2, 0.8);
        g.fillRect(mote.x - 0.4, mote.y - arm, 0.8, arm * 2);
      } else {
        g.fillRect(mote.x - s / 2, mote.y - s / 2, s, s);
      }
    }
    g.globalAlpha = 1;
  }

  /** Smooth curve through a list of points (midpoint quadratics). */
  function trace(g: CanvasRenderingContext2D, points: readonly Point[]) {
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      g.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
    }
    const last = points[points.length - 1];
    g.lineTo(last.x, last.y);
  }

  function drawThreads(g: CanvasRenderingContext2D) {
    const { isDark, android, flutter } = palette;
    threads.forEach((thread, index) => {
      // A flagellum-like ripple, added only when drawing so the physics stays stable.
      const drawn = thread.map((point, j) => {
        const before = thread[Math.max(0, j - 1)];
        const after = thread[Math.min(THREAD_POINTS - 1, j + 1)];
        const across = Math.atan2(after.y - before.y, after.x - before.x) + Math.PI / 2;
        const amplitude = (j / THREAD_POINTS) * 7 * unit * Math.sin(time * 3.2 - j * 0.6 + index * 1.9);
        return { x: point.x + Math.cos(across) * amplitude, y: point.y + Math.sin(across) * amplitude };
      });
      const start = drawn[0];
      const end = drawn[THREAD_POINTS - 1];
      const fade = g.createLinearGradient(start.x, start.y, end.x, end.y);
      const hue = mix(flutter, android, 0.7);
      fade.addColorStop(0, rgba(isDark ? mix(WHITE, hue, 0.5) : hue, isDark ? 0.55 : 0.5));
      fade.addColorStop(1, rgba(hue, 0));
      g.beginPath();
      trace(g, drawn);
      g.strokeStyle = fade;
      g.lineWidth = 1;
      g.stroke();
    });
  }

  function drawSpine(g: CanvasRenderingContext2D) {
    const { isDark, flutter, fg } = palette;
    g.beginPath();
    trace(g, body);
    if (isDark) {
      g.strokeStyle = rgba(flutter, 0.08);
      g.lineWidth = 7;
      g.stroke();
      g.strokeStyle = rgba(mix(WHITE, flutter, 0.4), 0.45);
      g.lineWidth = 1.1;
      g.stroke();
    } else {
      g.strokeStyle = rgba(fg, 0.22);
      g.lineWidth = 1.2;
      g.stroke();
    }
  }

  /** Rows of hairs on both ends of every phone, beating in a wave like a centipede's legs. */
  function drawCilia(g: CanvasRenderingContext2D) {
    const drag = clamp(speed / (unit * 520), 0, 0.55);
    g.lineWidth = 1;
    for (let i = 1; i < SEGMENTS - 1; i += 1) {
      const u = i / (SEGMENTS - 1);
      const p = body[i];
      const L = lengths[i];
      const W = L * PHONE_RATIO;
      const t = tangents[i];
      const tx = Math.cos(t);
      const ty = Math.sin(t);
      const reach = Math.max(Math.abs(Math.cos(rolls[i])), 0.35) * L * 0.47;
      const near = new Path2D();
      const far = new Path2D();
      const tips = new Path2D();
      const tipRadius = 1.15 * clamp(unit, 0.8, 1.2);

      for (const side of [-1, 1]) {
        const beat = Math.sin(time * 6.2 - i * 0.8 + (side > 0 ? 0 : 1.4));
        for (const hair of CILIA) {
          const sweep = 0.4 + 0.3 * beat + drag + hair.spread;
          const length = L * 0.9 * hair.length * (1 - u * 0.15);
          // Normal is the tangent turned 90°: (-ty, tx).
          const bx = p.x - ty * reach * side + tx * hair.offset * W;
          const by = p.y + tx * reach * side + ty * hair.offset * W;
          const angle = t + side * (Math.PI / 2 + sweep);
          const bendAngle = t + side * (Math.PI / 2 + sweep * 0.3);
          const ex = bx + Math.cos(angle) * length;
          const ey = by + Math.sin(angle) * length;
          const cx = bx + Math.cos(bendAngle) * length * 0.55;
          const cy = by + Math.sin(bendAngle) * length * 0.55;
          // Split the curve in half (de Casteljau) so the outer half can fade.
          const ax = (bx + cx) / 2;
          const ay = (by + cy) / 2;
          const qx = (cx + ex) / 2;
          const qy = (cy + ey) / 2;
          const mx = (ax + qx) / 2;
          const my = (ay + qy) / 2;
          near.moveTo(bx, by);
          near.quadraticCurveTo(ax, ay, mx, my);
          far.moveTo(mx, my);
          far.quadraticCurveTo(qx, qy, ex, ey);
          tips.moveTo(ex + tipRadius, ey);
          tips.arc(ex, ey, tipRadius, 0, TAU);
        }
      }

      const segmentInk = ink[i];
      g.strokeStyle = segmentInk.hairNear;
      g.stroke(near);
      g.strokeStyle = segmentInk.hairFar;
      g.stroke(far);
      g.fillStyle = segmentInk.tip;
      g.fill(tips);
    }
  }

  function drawPhone(g: CanvasRenderingContext2D, i: number) {
    const { isDark } = palette;
    const glow: GlobalCompositeOperation = isDark ? "lighter" : "source-over";
    const u = i / (SEGMENTS - 1);
    const p = body[i];
    const L = lengths[i] * (1 + 0.07 * Math.sin(time * 1.1 - i * 0.45));
    const W = L * PHONE_RATIO;
    const cosRoll = Math.cos(rolls[i]);
    const isFront = cosRoll >= 0;
    const face = Math.abs(cosRoll);
    // Never thinner than the phone's own edge.
    const k = isFront ? Math.max(cosRoll, 0.085) : Math.min(cosRoll, -0.085);
    const tx = Math.cos(tangents[i]);
    const ty = Math.sin(tangents[i]);
    const radius = W * 0.22;
    const bezel = W * 0.07;
    const segmentInk = ink[i];

    // Local space: x runs along the spine (the phone's width), y along the phone's height, squashed by the roll.
    // Paths are built in local space and stroked in screen space, so line widths stay even.
    const local = (ox = 0, oy = 0) =>
      g.setTransform(dpr * tx, dpr * ty, -dpr * ty * k, dpr * tx * k, dpr * (p.x + ox), dpr * (p.y + oy));
    const screen = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const outline = () => {
      g.beginPath();
      g.roundRect(-W / 2, -L / 2, W, L, radius);
    };

    // Glass body: hides what's behind it, so the phone reads as a solid object.
    g.globalCompositeOperation = "source-over";
    local();
    outline();
    screen();
    g.fillStyle = isDark ? "rgba(5,11,20,0.62)" : "rgba(255,255,255,0.74)";
    g.fill();

    // Lit screens: the head is on, the others light up as the signal passes.
    const signal = signalAt(u);
    const lit = (i === 0 ? 0.6 + headFlash * 0.4 : 0) + signal * 0.75;
    if (isFront && lit > 0.02) {
      g.globalCompositeOperation = glow;
      local();
      g.beginPath();
      g.roundRect(-W / 2 + bezel, -L / 2 + bezel, W - bezel * 2, L - bezel * 2, Math.max(0, radius - bezel));
      if (i === 0) {
        const { ios, flutter, android } = palette;
        const fill = g.createLinearGradient(0, -L / 2, 0, L / 2);
        const alpha = (isDark ? 0.42 : 0.5) * lit * face;
        fill.addColorStop(0, rgba(ios, alpha));
        fill.addColorStop(0.55, rgba(flutter, alpha));
        fill.addColorStop(1, rgba(android, alpha));
        g.fillStyle = fill;
        g.fill();
        screen();
      } else {
        screen();
        g.fillStyle = rgba(segmentInk.screen, (isDark ? 0.3 : 0.25) * lit * face);
        g.fill();
      }
    }

    // Outline. In the dark the glass splits light into cyan and magenta fringes, away from the lamp.
    g.globalCompositeOperation = glow;
    g.setLineDash(u > 0.55 ? DASH : SOLID);
    g.lineWidth = i === 0 ? 1.4 : 1.1;
    if (isDark && L > 30) {
      const away = Math.atan2(p.y - lamp.y, p.x - lamp.x);
      const shift = 1.1;
      const sx = Math.cos(away) * shift;
      const sy = Math.sin(away) * shift;
      local(sx, sy);
      outline();
      screen();
      g.strokeStyle = "rgba(255,80,200,0.3)";
      g.stroke();
      local(-sx, -sy);
      outline();
      screen();
      g.strokeStyle = "rgba(80,220,255,0.32)";
      g.stroke();
    }
    local();
    outline();
    screen();
    g.strokeStyle = segmentInk.outline;
    g.stroke();
    g.setLineDash(SOLID);

    // Details only when the phone is big enough and turned toward us.
    if (L < 34 || face < 0.22) return;
    const alpha = smoothstep(0.22, 0.75, face);
    const x = -W / 2 + bezel * 1.6;
    const y = -L / 2 + bezel * 1.6 + L * 0.05;
    const w = W - bezel * 3.2;
    const h = L - bezel * 3.2 - L * 0.08;

    g.globalAlpha = alpha;
    if (isFront) {
      // Dynamic Island: the creature's eyes.
      local();
      g.beginPath();
      g.roundRect(-W * 0.15, -L / 2 + bezel + L * 0.018, W * 0.3, L * 0.036, L * 0.018);
      screen();
      g.fillStyle = segmentInk.island;
      g.fill();

      local();
      g.beginPath();
      if (i === 0) {
        // Launch screen: the app icon and its name.
        const icon = W * 0.42;
        g.roundRect(-icon / 2, -L * 0.07 - icon / 2, icon, icon, icon * 0.26);
        screen();
        g.fillStyle = isDark ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.95)";
        g.fill();
        local();
        g.beginPath();
        bar(g, -W * 0.16, -L * 0.07 + icon * 0.85, W * 0.16);
      } else {
        SCREENS[(i - 1) % SCREENS.length](g, x, y, w, h);
      }
      screen();
      g.strokeStyle = i === 0 ? (isDark ? "rgba(255,255,255,0.6)" : rgba(palette.fg, 0.4)) : segmentInk.detail;
      g.lineWidth = 0.9;
      g.stroke();
    } else {
      // The back: a camera bump with two lenses and a flash.
      const size = W * 0.4;
      const mx = -W / 2 + bezel + W * 0.05;
      const my = -L / 2 + bezel + W * 0.05;
      local();
      g.beginPath();
      g.roundRect(mx, my, size, size, size * 0.28);
      circle(g, mx + size * 0.3, my + size * 0.3, size * 0.17);
      circle(g, mx + size * 0.3, my + size * 0.72, size * 0.17);
      circle(g, mx + size * 0.74, my + size * 0.3, size * 0.07);
      screen();
      g.strokeStyle = segmentInk.detail;
      g.lineWidth = 0.9;
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  /** Two feelers sweeping ahead of the head. */
  function drawAntennae(g: CanvasRenderingContext2D) {
    const head = body[0];
    const L = lengths[0];
    const t = tangents[0];
    const reach = Math.max(Math.abs(Math.cos(rolls[0])), 0.3) * L * 0.42;
    const length = L * 1.5;
    const line = new Path2D();
    g.globalCompositeOperation = palette.isDark ? "lighter" : "source-over";
    for (const side of [-1, 1]) {
      const sway = 0.55 + 0.14 * Math.sin(time * 2.3 + side) + Math.min(0.3, speed / (unit * 1400));
      const bx = head.x - Math.sin(t) * reach * side;
      const by = head.y + Math.cos(t) * reach * side;
      const angle = t + side * sway;
      const curl = t + side * (sway + 0.55);
      const ex = bx + Math.cos(angle) * length;
      const ey = by + Math.sin(angle) * length;
      line.moveTo(bx, by);
      line.quadraticCurveTo(bx + Math.cos(curl) * length * 0.5, by + Math.sin(curl) * length * 0.5, ex, ey);
      if (spark) {
        const r = 7 * unit;
        g.globalAlpha = 0.9;
        g.drawImage(spark, ex - r, ey - r, r * 2, r * 2);
        g.globalAlpha = 1;
      }
    }
    g.strokeStyle = ink[0]?.hairNear ?? "white";
    g.lineWidth = 0.9;
    g.stroke(line);
  }

  /** The signal itself: a spark gliding along the spine toward the head. */
  function drawSignal(g: CanvasRenderingContext2D) {
    if (pulse < 0 || !spark) return;
    const position = (1 - pulse) * (SEGMENTS - 1);
    const index = Math.min(SEGMENTS - 2, Math.floor(position));
    const along = position - index;
    const x = lerp(body[index].x, body[index + 1].x, along);
    const y = lerp(body[index].y, body[index + 1].y, along);
    const r = 13 * unit;
    g.globalCompositeOperation = palette.isDark ? "lighter" : "source-over";
    g.drawImage(spark, x - r, y - r, r * 2, r * 2);
  }

  function drawRipples(g: CanvasRenderingContext2D) {
    if (ripples.length === 0) return;
    const { isDark, accent } = palette;
    g.globalCompositeOperation = isDark ? "lighter" : "source-over";
    g.lineWidth = 1;
    for (const ripple of ripples) {
      for (const delay of [0, 0.16]) {
        const progress = (time - ripple.born - delay) / RIPPLE_LIFE;
        if (progress <= 0 || progress >= 1) continue;
        const eased = 1 - Math.pow(1 - progress, 3);
        const radius = minSide * (0.012 + 0.075 * eased) * Math.sqrt(ripple.strength);
        g.beginPath();
        g.arc(ripple.x, ripple.y, radius, 0, TAU);
        g.strokeStyle = isDark
          ? `rgba(220,242,255,${(0.42 * ripple.strength * (1 - progress) ** 2).toFixed(3)})`
          : rgba(accent, 0.6 * ripple.strength * (1 - progress) ** 2);
        g.stroke();
      }
    }
  }

  /** "▶ Onboarding flow": the tag a prototype's starting screen carries. */
  function drawTag(g: CanvasRenderingContext2D) {
    if (!options.label || tagAlpha < 0.01) return;
    const size = 10.5 * clamp(unit, 0.9, 1.15);
    const font = `500 ${size.toFixed(1)}px ${palette.mono}`;
    g.globalCompositeOperation = "source-over";
    g.font = font;
    if (tagWidth.font !== font) tagWidth = { font, width: g.measureText(options.label).width };
    const pillHeight = size * 2.1;
    const icon = size * 0.62;
    const padding = size * 0.85;
    const pillWidth = padding * 2 + icon + size * 0.55 + tagWidth.width;
    // Not clamped to the stage: the tag leaves with the head.
    const x = tag.x - pillWidth / 2;
    const y = tag.y - pillHeight / 2;
    const mid = tag.y;

    g.globalAlpha = tagAlpha;
    g.beginPath();
    g.roundRect(x, y, pillWidth, pillHeight, pillHeight / 2);
    g.fillStyle = rgba(palette.ios, palette.isDark ? 0.9 : 0.95);
    g.fill();
    g.beginPath();
    g.moveTo(x + padding, mid - icon / 2);
    g.lineTo(x + padding + icon * 0.9, mid);
    g.lineTo(x + padding, mid + icon / 2);
    g.closePath();
    g.fillStyle = "#fff";
    g.fill();
    g.textBaseline = "middle";
    g.fillText(options.label, x + padding + icon + size * 0.55, mid + size * 0.05);
    g.globalAlpha = 1;
  }

  /* ----- Loop and input ----- */

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    update(dt);
    draw();
  }

  function start() {
    if (raf) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function toLocal(event: PointerEvent) {
    if (rectDirty) measure();
    pointer.x = clamp(event.clientX - rect.left, 0, width);
    pointer.y = clamp(event.clientY - rect.top, 0, height);
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    toLocal(event);
    pointer.inside = true;
  };

  const onPointerDown = (event: PointerEvent) => {
    // Taps on the page's own controls (menu, theme, links) aren't for the creature.
    if (event.target instanceof Element && event.target.closest("a, button, input, select, textarea, [role='button']")) {
      return;
    }
    toLocal(event);
    if (event.pointerType === "touch") pointer.touchedAt = time;
    else pointer.inside = true;
    ripples.push({ x: pointer.x, y: pointer.y, born: time, strength: 1.4 });
    boost = 1;
  };

  const onLeave = () => {
    pointer.inside = false;
  };

  const onScroll = () => {
    rectDirty = true;
  };

  function listen(on: boolean) {
    if (on === listening) return;
    listening = on;
    if (on) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("blur", onLeave);
      document.documentElement.addEventListener("pointerleave", onLeave);
    } else {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    }
  }

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(canvas);
  resize();

  const unsubscribeTheme = subscribeToTheme(() => {
    palette = readPalette();
    tagWidth = { font: "", width: 0 };
    paint();
    if (!raf && active) draw();
  });

  return {
    setActive(isActive: boolean) {
      active = isActive;
      window.clearTimeout(stopTimer);
      if (isActive) {
        measure();
        if (!placed) place();
        if (options.reduceMotion) {
          settle();
          draw();
          return;
        }
        listen(true);
        start();
      } else {
        listen(false);
        pointer.inside = false;
        // Let the fade-out play before the loop stops.
        stopTimer = window.setTimeout(stop, 900);
      }
    },
    destroy() {
      window.clearTimeout(stopTimer);
      stop();
      listen(false);
      resizeObserver.disconnect();
      unsubscribeTheme();
    },
  };
}
