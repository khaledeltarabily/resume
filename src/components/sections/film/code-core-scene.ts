import { subscribeToTheme } from "@/lib/theme";
import {
  clamp,
  damp,
  lerp,
  MAX_CANVAS_PIXELS,
  mix,
  radialSprite,
  readPalette,
  rgba,
  smoothstep,
  TAU,
  WHITE,
  type Palette,
  type RGB,
} from "./canvas-kit";

/**
 * The engine behind <CodeCore>: an app's architecture as one living object.
 * The domain glows at the center as a packed core; use cases, data and the
 * platform UI wrap around it in three shells of glass nodes, each turning at
 * its own pace. Dependency lines reach inward from every node and rewire as
 * the shells turn, signals run down them into the core, and bits of code
 * drift around it all. When the slide arrives, the pieces fly in out of that
 * noise and lock into place. Then, every few seconds (or on a click or tap),
 * a test run sweeps out from the core, shell by shell, and each node flashes
 * green as it passes.
 *
 * Plain canvas 2D with a small perspective projection, no dependencies.
 * Positions are CSS pixels; the canvas is scaled by the device pixel ratio.
 * Nothing runs until `setActive(true)`.
 */

/* ---------- Types ---------- */

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** One sphere of the structure. Shell 0 is the core; shells 1–3 wrap around it. */
interface CoreNode {
  shell: number;
  /** Resting position, in units of the outer shell's radius. */
  home: Vec3;
  /** Where it flies in from while the structure assembles. */
  from: Vec3;
  /** Seconds into the assembly before it sets off, and how long the trip takes. */
  delay: number;
  flight: number;
  /** Seconds into a test run before the sweep reaches it. */
  testAt: number;
  /** Radius, in units of the outer shell's radius. */
  size: number;
  /** Which sphere sprite (and label color) it uses. */
  tone: number;
  name: string;
  isPinned: boolean;
  /** This frame: turned into place (units of the outer radius, z toward the viewer)… */
  rx: number;
  ry: number;
  rz: number;
  /** …and projected (CSS pixels), with its perspective scale. */
  x: number;
  y: number;
  scale: number;
  /** 0 → 1 as it flies in. */
  arrival: number;
  /** When the current test run passes it. */
  passedAt: number;
  /** 0 → 1 while the pointer rests on it. */
  hover: number;
  /** Its name tag this frame, and how visible it is (eased, so tags fade instead of popping). */
  tag: Tag | null;
  tagAlpha: number;
}

/** A name tag on a short leader line. */
interface Tag {
  chip: Chip;
  /** The leader, from the node's rim to the tag. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** A pulse running down the dependency lines, from the outer shell into the core. */
interface Signal {
  /** Nodes from the outside in; the last hop ends at the core's center. */
  path: readonly number[];
  hop: number;
  /** 0 → 1 along the current hop. */
  t: number;
}

/** A bit of code (or a speck of dust) drifting around the structure. */
interface Floater extends Vec3 {
  /** Index into TOKENS, or -1 for a speck of dust. */
  token: number;
  size: number;
  phase: number;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Chip {
  text: string;
  font: string;
  size: number;
  left: number;
  top: number;
  width: number;
  height: number;
  /** 0 over the slide's text, 1 clear of it. */
  clear: number;
}

export interface CodeCoreShell {
  /** Class and file names for this shell's nodes. */
  names: readonly string[];
  /** How many of them stay labelled; point at any other node to read its name. */
  pinned: number;
}

export interface CodeCoreOptions {
  /** A small copy of each frame that CSS blurs into a glow (dark theme only). */
  bloom: HTMLCanvasElement | null;
  /** Draw one still pose instead of animating. */
  reduceMotion: boolean;
  /** The label on the core. */
  coreLabel: string;
  /** The three shells, innermost first: use cases, data, platform UI. */
  shells: readonly CodeCoreShell[];
  /** What a full test run counts up to. */
  testCount: number;
  /** Where the structure sits (viewport coordinates): the phone's spot. */
  getStage: () => DOMRect | null;
  /** Where the slide's text sits; labels and the code around it fade out over it. */
  getQuietZone?: () => DOMRect | null;
}

export interface CodeCoreScene {
  setActive(isActive: boolean): void;
  destroy(): void;
}

/* ---------- Tuning ---------- */

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
/** Distance from the camera to the center, in units of the outer shell's radius. */
const CAMERA = 4.2;
/** The structure from the inside out: two packed layers of core, then use cases, data and platform UI. */
const LAYERS = [
  { shell: 0, radius: 0.075, count: 8, size: 0.062 },
  { shell: 0, radius: 0.165, count: 26, size: 0.058 },
  { shell: 1, radius: 0.45, count: 22, size: 0.05 },
  { shell: 2, radius: 0.71, count: 42, size: 0.043 },
  { shell: 3, radius: 1, count: 80, size: 0.037 },
] as const;
/** Each shell's outer radius, to tell whether a node faces the viewer. */
const SHELL_RADIUS = [0.2, 0.45, 0.71, 1] as const;
/** How each shell turns: speed (rad/s) around an axis leaning by `lean`. Inner shells turn faster. */
const SPIN = [
  { speed: 0.42, lean: 0.3 },
  { speed: 0.3, lean: 0.55 },
  { speed: 0.19, lean: -0.32 },
  { speed: 0.11, lean: 0.14 },
] as const;
/** The platform shell is shaded top to bottom in this many steps of iOS → Flutter → Android. */
const PLATFORM_TONES = 5;
/** Where the platform shell's pinned names sit, in turn: its iOS, Flutter and Android bands. */
const PLATFORM_LATITUDES = [0.62, 0.02, -0.62];
/** The view leans back a little, so you see the structure from just above. */
const BASE_PITCH = 0.36;
/** How far a dependency line reaches to the next shell in. */
const REACH = 0.44;
/** Dependency lines are sorted into this many strengths, so each one strokes once. */
const LEVELS = 6;
const MAX_LINKS = 1600;
/** A test run: when each shell's sweep starts and how long it takes (s), from the core out. */
const RUN = [
  { start: 0, span: 0.35 },
  { start: 0.35, span: 0.5 },
  { start: 0.8, span: 0.65 },
  { start: 1.35, span: 0.9 },
] as const;
const RUN_LENGTH = 2.25;
/** Seconds between test runs when nobody clicks. */
const RUN_EVERY = 7.5;
/** How long a node glows green after the sweep passes it. */
const FLASH = 0.9;
/** The structure flies together over about this long (s) when the slide arrives. */
const ASSEMBLY = 1.75;
/** Pulses running down the dependency lines. */
const SIGNALS_PER_SECOND = 4.5;
const MAX_SIGNALS = 18;
const HOP_TIME = 0.4;
/** Bits of code drifting around it all, like the noise it was built from. */
const TOKENS = [
  "{ }",
  "=>",
  "func",
  "val",
  "let",
  "@State",
  "await",
  "</>",
  "::",
  "->",
  "?.",
  "struct",
  "class",
  "import",
  "return",
  "guard",
  "when",
  "@Composable",
  "Widget",
  "async",
  "final",
  "nil",
  "[ ]",
  "&&",
  "#if",
  "suspend",
  "override",
  "enum",
  "( )",
  "0x2A",
] as const;
const TOKEN_COUNT = 30;
const DUST_COUNT = 60;
/** Size of the drifting code at 1× scale, in CSS pixels. */
const TOKEN_SIZE = 11;
/** From lg up the page timeline runs down the right edge; tags and drifting code keep clear of it. */
const TIMELINE_GUTTER = [
  { minWidth: 1280, gutter: 132 },
  { minWidth: 1024, gutter: 40 },
] as const;

/* ---------- Helpers ---------- */

/** A small seeded random, so the structure is laid out the same way on every visit. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Which platform a file name belongs to: 0 Swift, 1 Dart, 2 Kotlin, -1 any. */
function platformOf(name: string): number {
  if (name.endsWith(".swift")) return 0;
  if (name.endsWith(".dart")) return 1;
  if (name.endsWith(".kt")) return 2;
  return -1;
}

function buildNodes(shells: readonly CodeCoreShell[]): CoreNode[] {
  const random = seeded(2026);
  const nodes: CoreNode[] = [];
  for (const layer of LAYERS) {
    for (let i = 0; i < layer.count; i += 1) {
      // A Fibonacci sphere spaces them evenly; each layer starts at its own angle, so they don't line up.
      const y = 1 - ((i + 0.5) / layer.count) * 2;
      const ring = Math.sqrt(1 - y * y);
      const theta = i * GOLDEN_ANGLE + layer.radius * 7;
      const r = layer.radius * (1 + (random() - 0.5) * 0.06);
      // Out in the noise: further out, swung around, and never past the camera.
      const swing = (random() - 0.5) * 2.6;
      const far = 1.9 + random() * 1.5;
      // The test sweep runs down each shell from top to bottom.
      const run = RUN[layer.shell];
      const sweep = clamp((1 - y) / 2 + (random() - 0.5) * 0.12, 0, 1);
      nodes.push({
        shell: layer.shell,
        home: { x: Math.cos(theta) * ring * r, y: y * r, z: Math.sin(theta) * ring * r },
        from: {
          x: Math.cos(theta + swing) * ring * far,
          y: y * far * 0.6 + (random() - 0.5) * 1.2,
          z: clamp(Math.sin(theta + swing) * ring * far, -3, 2.1),
        },
        delay: layer.shell * 0.1 + random() * 0.25,
        flight: 0.85 + random() * 0.35,
        testAt: run.start + run.span * sweep,
        size: layer.size * (0.9 + random() * 0.2),
        tone: layer.shell < 3 ? layer.shell : 3 + Math.round(((1 - y) / 2) * (PLATFORM_TONES - 1)),
        name: "",
        isPinned: false,
        rx: 0,
        ry: 0,
        rz: 0,
        x: 0,
        y: 0,
        scale: 1,
        arrival: 0,
        passedAt: -Infinity,
        hover: 0,
        tag: null,
        tagAlpha: 0,
      });
    }
  }
  nameNodes(nodes, shells);
  return nodes;
}

/**
 * Gives every shell node a name. A shell's first `pinned` names go to the
 * nodes nearest a few points spread around it (on the platform shell: its
 * iOS, Flutter and Android bands first); the rest are dealt out in order,
 * Swift files to the iOS band, Dart to Flutter's and Kotlin to Android's.
 */
function nameNodes(nodes: CoreNode[], shells: readonly CodeCoreShell[]) {
  shells.forEach((spec, index) => {
    const shell = index + 1;
    const members = nodes.filter((node) => node.shell === shell);
    if (members.length === 0 || spec.names.length === 0) return;

    const pinned = Math.min(spec.pinned, spec.names.length, members.length);
    const latitudes = shell === 3 ? PLATFORM_LATITUDES : [0.38, -0.32, 0.12, -0.55];
    for (let j = 0; j < pinned; j += 1) {
      const lat = latitudes[j % latitudes.length];
      const lon = (j / pinned) * TAU + shell * 1.3;
      const ring = Math.sqrt(1 - lat * lat);
      let best: CoreNode | null = null;
      let bestDot = -Infinity;
      for (const node of members) {
        if (node.isPinned) continue;
        const { x, y, z } = node.home;
        const dot = (x * Math.cos(lon) * ring + y * lat + z * Math.sin(lon) * ring) / (Math.hypot(x, y, z) || 1);
        if (dot > bestDot) {
          bestDot = dot;
          best = node;
        }
      }
      if (best) {
        best.isPinned = true;
        best.name = spec.names[j];
      }
    }

    const pool = spec.names.length > pinned ? spec.names.slice(pinned) : spec.names;
    const dealt = [0, 0, 0, 0];
    for (const node of members) {
      if (node.isPinned) continue;
      // Platform bands: tones 3–4 iOS, 5 Flutter, 6–7 Android.
      const band = shell === 3 ? (node.tone <= 4 ? 0 : node.tone === 5 ? 1 : 2) : -1;
      const fits = pool.filter((name) => band < 0 || platformOf(name) < 0 || platformOf(name) === band);
      const names = fits.length > 0 ? fits : pool;
      const slot = band + 1;
      node.name = names[dealt[slot] % names.length];
      dealt[slot] += 1;
    }
  });
}

function buildFloaters(): Floater[] {
  const random = seeded(404);
  return Array.from({ length: TOKEN_COUNT + DUST_COUNT }, (_, index) => {
    const isToken = index < TOKEN_COUNT;
    const u = random() * 2 - 1;
    const theta = random() * TAU;
    const ring = Math.sqrt(1 - u * u);
    const r = isToken ? 1.35 + random() * 1.25 : 1.15 + random() * 1.7;
    return {
      x: Math.cos(theta) * ring * r,
      y: u * r * 0.75,
      // Code stays a little further from the camera than the dust, so it never looms.
      z: clamp(Math.sin(theta) * ring * r, -2.4, isToken ? 1.2 : 1.9),
      token: isToken ? index % TOKENS.length : -1,
      size: isToken ? 0.75 + random() * 0.4 : 0.6 + random() * 0.8,
      phase: random() * TAU,
    };
  });
}

/**
 * A glass sphere lit from its right (+x) side. It's stamped turned toward the
 * core, so every node looks lit from the center, with light wrapping around
 * its far rim.
 */
function sphereSprite(color: RGB, isHot: boolean, size: number, palette: Palette): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext("2d");
  if (!g) return sprite;

  const { isDark, bg, fg, ios } = palette;
  const c = size / 2;
  const r = size / 2 - 0.5;
  const lit = isHot ? WHITE : mix(WHITE, color, isDark ? 0.42 : 0.5);
  const shade = isHot ? mix(color, ios, 0.45) : isDark ? mix(color, bg, 0.78) : mix(color, fg, 0.38);

  const body = g.createRadialGradient(c + r * 0.45, c - r * 0.08, r * 0.05, c + r * 0.15, c, r * 1.12);
  body.addColorStop(0, rgba(lit, 1));
  body.addColorStop(0.3, rgba(mix(lit, color, 0.55), 1));
  body.addColorStop(0.72, rgba(mix(color, shade, 0.55), 1));
  body.addColorStop(1, rgba(shade, 1));
  g.fillStyle = body;
  g.beginPath();
  g.arc(c, c, r, 0, TAU);
  g.fill();

  const rim = g.createLinearGradient(c - r, c, c + r * 0.1, c);
  rim.addColorStop(0, rgba(mix(WHITE, color, 0.3), isDark ? 0.75 : 0.45));
  rim.addColorStop(1, rgba(color, 0));
  g.lineWidth = r * 0.14;
  g.strokeStyle = rim;
  g.beginPath();
  g.arc(c, c, r * 0.92, 0, TAU);
  g.stroke();

  g.fillStyle = `rgba(255,255,255,${isDark ? 0.85 : 0.9})`;
  g.beginPath();
  g.ellipse(c + r * 0.5, c - r * 0.2, r * 0.17, r * 0.1, -0.6, 0, TAU);
  g.fill();

  if (!isDark) {
    g.lineWidth = Math.max(1, r * 0.05);
    g.strokeStyle = rgba(fg, 0.22);
    g.beginPath();
    g.arc(c, c, r - g.lineWidth / 2, 0, TAU);
    g.stroke();
  }
  return sprite;
}

/** A word of code, drawn once and stamped every frame. `density` is device pixels per CSS pixel. */
function textSprite(text: string, size: number, family: string, color: string, density: number): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  const g = sprite.getContext("2d");
  if (!g) return sprite;
  const font = `500 ${size}px ${family}`;
  g.font = font;
  const width = Math.ceil(g.measureText(text).width + size * 0.4);
  const height = Math.ceil(size * 1.5);
  sprite.width = Math.max(1, Math.ceil(width * density));
  sprite.height = Math.max(1, Math.ceil(height * density));
  g.scale(density, density);
  g.font = font;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, width / 2, height / 2);
  return sprite;
}

/* ---------- The scene ---------- */

export function createCodeCoreScene(canvas: HTMLCanvasElement, options: CodeCoreOptions): CodeCoreScene {
  const context = canvas.getContext("2d");
  if (!context) return { setActive: () => {}, destroy: () => {} };
  const ctx = context;
  const bloom = options.bloom;
  const bloomCtx = bloom?.getContext("2d") ?? null;
  const numbers = new Intl.NumberFormat("en");

  const nodes = buildNodes(options.shells);
  const byShell = [0, 1, 2, 3].map((shell) => nodes.flatMap((node, index) => (node.shell === shell ? [index] : [])));
  const floaters = buildFloaters();
  /** Node indices, back to front. */
  const order = nodes.map((_, index) => index);
  const signals: Signal[] = [];

  // Dependency lines, rebuilt every frame: endpoints (-1 is the core's center),
  // strength, depth, and how brightly a test pass is running through it.
  const linkFrom = new Int16Array(MAX_LINKS);
  const linkTo = new Int16Array(MAX_LINKS);
  const linkAlpha = new Float32Array(MAX_LINKS);
  const linkDepth = new Float32Array(MAX_LINKS);
  const linkPass = new Float32Array(MAX_LINKS);
  let linkCount = 0;

  // Each shell's turn this frame: cos/sin of its spin and lean, and its breathing.
  const spinCos = new Float64Array(SPIN.length);
  const spinSin = new Float64Array(SPIN.length);
  const leanCos = SPIN.map((shell) => Math.cos(shell.lean));
  const leanSin = SPIN.map((shell) => Math.sin(shell.lean));
  const breathe = new Float64Array(SPIN.length);
  const spin = SPIN.map((_, index) => index * 1.7);

  let palette = readPalette();
  let spheres: HTMLCanvasElement[] = [];
  let tones: RGB[] = [];
  let halo: HTMLCanvasElement | null = null;
  let heart: HTMLCanvasElement | null = null;
  let spark: HTMLCanvasElement | null = null;
  let passGlow: HTMLCanvasElement | null = null;
  let tokenSprites: HTMLCanvasElement[] = [];
  let tokenDensity = 1;
  const textWidths = new Map<string, number>();

  let width = 1;
  let height = 1;
  let dpr = 1;
  let unit = 1;
  let bloomOn = false;
  let rect = { left: 0, top: 0 };
  let rectDirty = true;
  /** The slide's text, in canvas coordinates. */
  let quiet: Box | null = null;
  let measuredAt = -Infinity;
  /** The core's center and the outer shell's radius, on screen. */
  let cx = 0;
  let cy = 0;
  let radius = 100;
  /** Tags stay left of this line (the page timeline's side of the screen). */
  let safeRight = 1;
  /** The core's own tag, and the tags placed so far this frame. */
  let coreTag: Tag | null = null;
  let coreTagAlpha = 0;
  const placed: Chip[] = [];

  let time = 0;
  let assembledFrom = -Infinity;
  let runStart = -Infinity;
  let nextRun = Infinity;
  let cheered = true;
  let pillAlpha = 0;
  let coreFlash = 0;
  let signalClock = 0;
  let drift = 0;
  let spinRate = 1;
  let yaw = 0;
  let pitch = BASE_PITCH;
  let follow = 0;
  let hovered = -1;
  const pointer = { x: 0, y: 0, inside: false };

  let active = false;
  let destroyed = false;
  let listening = false;
  let raf = 0;
  let lastFrame = 0;
  let stopTimer = 0;

  /* ----- Setup ----- */

  function measure() {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    rect = { left: box.left, top: box.top };
    rectDirty = false;
    measuredAt = time;
    const viewport = window.innerWidth;
    safeRight = width - (TIMELINE_GUTTER.find((entry) => viewport >= entry.minWidth)?.gutter ?? 6);

    const stage = options.getStage();
    if (stage && stage.width > 0 && stage.height > 0) {
      cx = stage.left - box.left + stage.width / 2;
      cy = stage.top - box.top + stage.height / 2;
      radius = clamp(Math.min(stage.width * 0.45, stage.height * 0.38), 70, 320);
    } else {
      const wide = width >= 768;
      cx = width * (wide ? 0.7 : 0.5);
      cy = height * (wide ? 0.48 : 0.32);
      radius = clamp(Math.min(width, height) * 0.24, 70, 300);
    }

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
    measure();
    unit = clamp(Math.min(width, height) / 800, 0.6, 1.3);
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_CANVAS_PIXELS / (width * height)));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (bloom) {
      bloom.width = Math.max(1, Math.round(width / 4));
      bloom.height = Math.max(1, Math.round(height / 4));
    }
    paint();
    if (active && !raf) {
      project();
      layoutLabels(1);
      draw();
    }
  }

  /** Colors and sprites for the current theme and size. */
  function paint() {
    const { isDark, fg, accent, ios, flutter, android, mono } = palette;
    bloomOn = !!bloom && !!bloomCtx && isDark && getComputedStyle(bloom).display !== "none";
    textWidths.clear();

    // The core, use cases (accent), data (Flutter cyan), then the platform shell top to bottom.
    const platform = Array.from({ length: PLATFORM_TONES }, (_, index) => {
      const t = index / (PLATFORM_TONES - 1);
      return t < 0.5 ? mix(ios, flutter, t / 0.5) : mix(flutter, android, (t - 0.5) / 0.5);
    });
    tones = [isDark ? mix(WHITE, flutter, 0.35) : accent, accent, flutter, ...platform];
    // Big enough for the largest node, close to the camera and under the pointer.
    const spriteSize = clamp(Math.ceil(radius * 0.26 * dpr), 24, 180);
    spheres = tones.map((color, index) => sphereSprite(color, index === 0, spriteSize, palette));

    halo = radialSprite(
      radius * 2.1,
      0.5,
      isDark
        ? [
            [0, "rgba(220,242,255,0.42)"],
            [0.07, rgba(mix(WHITE, flutter, 0.5), 0.24)],
            [0.22, rgba(flutter, 0.1)],
            [0.5, rgba(ios, 0.04)],
            [1, rgba(ios, 0)],
          ]
        : [
            [0, rgba(accent, 0.2)],
            [0.25, rgba(flutter, 0.08)],
            [1, rgba(flutter, 0)],
          ],
    );
    heart = radialSprite(
      radius * 0.34,
      dpr,
      isDark
        ? [
            [0, "rgba(255,255,255,1)"],
            [0.2, "rgba(235,250,255,0.85)"],
            [0.5, rgba(mix(WHITE, flutter, 0.4), 0.3)],
            [1, rgba(flutter, 0)],
          ]
        : [
            [0, "rgba(255,255,255,0.95)"],
            [0.35, rgba(mix(WHITE, accent, 0.4), 0.5)],
            [1, rgba(accent, 0)],
          ],
    );
    spark = radialSprite(
      9,
      dpr,
      isDark
        ? [
            [0, "rgba(255,255,255,1)"],
            [0.3, rgba(mix(WHITE, flutter, 0.3), 0.6)],
            [1, rgba(flutter, 0)],
          ]
        : [
            [0, rgba(accent, 1)],
            [0.4, rgba(accent, 0.45)],
            [1, rgba(accent, 0)],
          ],
    );
    passGlow = radialSprite(16, dpr, [
      [0, rgba(mix(WHITE, android, 0.3), isDark ? 0.9 : 0.75)],
      [0.35, rgba(android, isDark ? 0.4 : 0.3)],
      [1, rgba(android, 0)],
    ]);

    tokenDensity = dpr * 2;
    const tokenInk = isDark ? rgba(mix(WHITE, flutter, 0.35), 1) : rgba(fg, 1);
    tokenSprites = TOKENS.map((token) => textSprite(token, TOKEN_SIZE, mono, tokenInk, tokenDensity));
  }

  /* ----- Simulation ----- */

  function startRun() {
    runStart = time;
    nextRun = time + RUN_EVERY;
    cheered = false;
    for (const node of nodes) node.passedAt = time + node.testAt;
  }

  /** For reduced motion: everything in place, the last run green, nothing moving. */
  function settle() {
    assembledFrom = time - 100;
    runStart = time - 50;
    nextRun = Infinity;
    cheered = true;
    pillAlpha = 1;
    coreFlash = 0;
    yaw = -0.35;
    pitch = BASE_PITCH;
    hovered = -1;
    signals.length = 0;
    for (const node of nodes) {
      node.passedAt = -Infinity;
      node.hover = 0;
    }
    project();
    layoutLabels(1);
  }

  function spawnSignal() {
    if (signals.length >= MAX_SIGNALS) return;
    const outer = byShell[3];
    const start = outer[Math.floor(Math.random() * outer.length)];
    if (start === undefined || nodes[start].arrival < 0.95) return;
    // Follow the dependency rule: always one shell further in, to the nearest node there.
    const path = [start];
    for (let shell = 2; shell >= 1; shell -= 1) {
      const from = nodes[path[path.length - 1]];
      let best = -1;
      let bestDistance = Infinity;
      for (const index of byShell[shell]) {
        const node = nodes[index];
        const distance = (node.rx - from.rx) ** 2 + (node.ry - from.ry) ** 2 + (node.rz - from.rz) ** 2;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      }
      if (best < 0) return;
      path.push(best);
    }
    signals.push({ path, hop: 0, t: 0 });
  }

  function update(dt: number) {
    time += dt;
    // The slide's text eases into place as it arrives, so check where things are now and then.
    if (time - measuredAt > 0.5) measure();

    // The view leans toward the pointer; left alone, it sways a little.
    follow = damp(follow, pointer.inside ? 1 : 0, 2.5, dt);
    const px = pointer.x / width - 0.5;
    const py = pointer.y / height - 0.5;
    yaw = damp(yaw, lerp(Math.sin(time * 0.21) * 0.28, px * 0.9, follow), 2.6, dt);
    pitch = damp(pitch, BASE_PITCH + lerp(Math.sin(time * 0.15 + 1) * 0.08, py * 0.6, follow), 2.6, dt);

    // Shells turn at their own pace, and slow down while you read a node's name.
    spinRate = damp(spinRate, hovered >= 0 ? 0.15 : 1, 3, dt);
    for (let k = 0; k < SPIN.length; k += 1) spin[k] += SPIN[k].speed * spinRate * dt;
    drift += 0.045 * dt;

    // Test runs: on a timer, or when you click.
    if (time >= nextRun) startRun();
    if (!cheered && time - runStart >= RUN_LENGTH) {
      cheered = true;
      coreFlash = 1;
    }
    pillAlpha = damp(pillAlpha, runStart > -Infinity ? 1 : 0, 4, dt);
    coreFlash = Math.max(0, coreFlash - dt * 1.4);

    project();

    // The pointer picks the nearest front node under it.
    hovered = -1;
    if (pointer.inside) {
      let best = Infinity;
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        if (node.shell === 0 || node.rz < -0.05 || node.arrival < 0.95) continue;
        const reach = node.size * radius * node.scale + 7 * unit;
        const distance = (node.x - pointer.x) ** 2 + (node.y - pointer.y) ** 2;
        if (distance < reach * reach && distance < best) {
          best = distance;
          hovered = index;
        }
      }
    }
    for (let index = 0; index < nodes.length; index += 1) {
      nodes[index].hover = damp(nodes[index].hover, index === hovered ? 1 : 0, 12, dt);
    }
    layoutLabels(dt);

    // Pulses run inward along the dependency lines and light the core when they land.
    signalClock += dt * SIGNALS_PER_SECOND;
    while (signalClock >= 1) {
      signalClock -= 1;
      spawnSignal();
    }
    for (let index = signals.length - 1; index >= 0; index -= 1) {
      const signal = signals[index];
      signal.t += dt / HOP_TIME;
      if (signal.t < 1) continue;
      signal.t -= 1;
      signal.hop += 1;
      if (signal.hop >= signal.path.length) {
        signals.splice(index, 1);
        coreFlash = Math.min(1, coreFlash + 0.06);
      }
    }
  }

  /** Turns every node into place and projects it onto the screen. */
  function project() {
    for (let k = 0; k < SPIN.length; k += 1) {
      spinCos[k] = Math.cos(spin[k]);
      spinSin[k] = Math.sin(spin[k]);
      breathe[k] = 1 + Math.sin(time * 1.1 + k * 1.3) * 0.012;
    }
    const yawCos = Math.cos(yaw);
    const yawSin = Math.sin(yaw);
    const pitchCos = Math.cos(pitch);
    const pitchSin = Math.sin(pitch);

    for (const node of nodes) {
      const progress = clamp((time - assembledFrom - node.delay) / node.flight, 0, 1);
      node.arrival = 1 - (1 - progress) ** 3;
      // A node pops out a little as the test sweep passes it.
      const since = time - node.passedAt;
      const pop = since > 0 && since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.08 : 0;
      const k = node.shell;
      const grow = breathe[k] + pop;
      const x = lerp(node.from.x, node.home.x * grow, node.arrival);
      const y = lerp(node.from.y, node.home.y * grow, node.arrival);
      const z = lerp(node.from.z, node.home.z * grow, node.arrival);

      // The shell's own turn around its leaning axis, then the view's yaw and pitch.
      const x1 = x * spinCos[k] + z * spinSin[k];
      const z1 = -x * spinSin[k] + z * spinCos[k];
      const y2 = y * leanCos[k] - z1 * leanSin[k];
      const z2 = y * leanSin[k] + z1 * leanCos[k];
      const x3 = x1 * yawCos + z2 * yawSin;
      const z3 = -x1 * yawSin + z2 * yawCos;
      const y4 = y2 * pitchCos - z3 * pitchSin;
      const z4 = y2 * pitchSin + z3 * pitchCos;

      node.rx = x3;
      node.ry = y4;
      node.rz = z4;
      node.scale = CAMERA / Math.max(0.8, CAMERA - z4);
      node.x = cx + x3 * radius * node.scale;
      node.y = cy - y4 * radius * node.scale;
    }

    // Back to front. The order barely changes between frames, so insertion sort is nearly free.
    for (let i = 1; i < order.length; i += 1) {
      const item = order[i];
      const depth = nodes[item].rz;
      let j = i - 1;
      while (j >= 0 && nodes[order[j]].rz > depth) {
        order[j + 1] = order[j];
        j -= 1;
      }
      order[j + 1] = item;
    }
  }

  /** Every node reaches for the nearest nodes one shell in; use cases reach straight into the core. */
  function collectLinks() {
    linkCount = 0;
    const add = (from: number, to: number, strength: number) => {
      if (linkCount >= MAX_LINKS) return;
      const a = nodes[from];
      const b = to < 0 ? null : nodes[to];
      const arrival = Math.min(a.arrival, b ? b.arrival : 1);
      const depth = (a.rz + (b ? b.rz : 0)) / 2;
      const alpha = strength * arrival * arrival * lerp(0.3, 1, smoothstep(-1, 0.8, depth));
      if (alpha < 0.03) return;
      const since = time - a.passedAt;
      linkFrom[linkCount] = from;
      linkTo[linkCount] = to;
      linkAlpha[linkCount] = alpha;
      linkDepth[linkCount] = depth;
      linkPass[linkCount] = since >= 0 && since < FLASH ? (1 - since / FLASH) * Math.min(1, alpha * 1.6) : 0;
      linkCount += 1;
    };

    for (const index of byShell[1]) add(index, -1, 0.7);
    for (let shell = 2; shell <= 3; shell += 1) {
      for (const from of byShell[shell]) {
        const a = nodes[from];
        for (const to of byShell[shell - 1]) {
          const b = nodes[to];
          const distance = Math.hypot(a.rx - b.rx, a.ry - b.ry, a.rz - b.rz);
          if (distance < REACH) add(from, to, 1 - smoothstep(REACH * 0.55, REACH, distance));
        }
      }
    }
  }

  /* ----- Drawing ----- */

  const nodeRadius = (node: CoreNode) => node.size * radius * node.scale * (1 + node.hover * 0.5);

  function draw() {
    const g = ctx;
    const glow: GlobalCompositeOperation = palette.isDark ? "lighter" : "source-over";

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineCap = "round";
    g.lineJoin = "round";

    collectLinks();

    drawFloaters(g, false);
    g.globalCompositeOperation = glow;
    drawGlow(g, halo, radius * 2.1, 0.85 + coreFlash * 0.35 + Math.sin(time * 1.3) * 0.05);
    g.globalCompositeOperation = "source-over";

    // The back half, then the core's light shining out between its spheres, then the front half.
    drawLinks(g, false);
    drawNodes(g, false);
    g.globalCompositeOperation = glow;
    drawGlow(g, heart, radius * 0.34 * (1 + coreFlash * 0.25), 0.9 + coreFlash * 0.1);
    g.globalCompositeOperation = "source-over";
    drawLinks(g, true);
    drawSignals(g);
    drawNodes(g, true);

    drawFloaters(g, true);
    drawLabels(g);
    drawStatus(g);

    if (bloomOn && bloomCtx && bloom) {
      bloomCtx.globalCompositeOperation = "copy";
      bloomCtx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
    }
  }

  function drawGlow(g: CanvasRenderingContext2D, sprite: HTMLCanvasElement | null, r: number, alpha: number) {
    if (!sprite) return;
    const arrived = smoothstep(0.2, 1, (time - assembledFrom) / ASSEMBLY);
    g.globalAlpha = clamp(alpha * arrived, 0, 1);
    g.drawImage(sprite, cx - r, cy - r, r * 2, r * 2);
    g.globalAlpha = 1;
  }

  function drawLinks(g: CanvasRenderingContext2D, front: boolean) {
    const { isDark, fg, flutter, android } = palette;
    const wire = isDark ? mix(WHITE, flutter, 0.5) : mix(fg, flutter, 0.35);
    g.lineWidth = front ? 1 : 0.8;

    // One stroke per strength level; then the lines a test pass is running through, in green.
    for (const [strengths, color, peak] of [
      [linkAlpha, wire, isDark ? 0.5 : 0.42],
      [linkPass, android, isDark ? 0.95 : 0.8],
    ] as const) {
      for (let level = 1; level <= LEVELS; level += 1) {
        const low = (level - 1) / LEVELS;
        const high = level / LEVELS;
        let any = false;
        g.beginPath();
        for (let i = 0; i < linkCount; i += 1) {
          const strength = strengths[i];
          if (strength <= low || strength > high || linkDepth[i] >= 0 !== front) continue;
          const a = nodes[linkFrom[i]];
          const to = linkTo[i];
          g.moveTo(a.x, a.y);
          if (to < 0) g.lineTo(cx, cy);
          else g.lineTo(nodes[to].x, nodes[to].y);
          any = true;
        }
        if (!any) continue;
        g.strokeStyle = rgba(color, high * peak);
        g.stroke();
      }
    }
  }

  function drawNodes(g: CanvasRenderingContext2D, front: boolean) {
    const { isDark, android, accent } = palette;
    const dimming = runStart > -Infinity ? smoothstep(0, 0.25, time - runStart) : 0;

    for (const index of order) {
      const node = nodes[index];
      if (node.rz >= 0 !== front) continue;
      const sprite = spheres[node.tone];
      const r = nodeRadius(node);
      if (!sprite || r < 0.25) continue;

      // Further back is fainter; nodes the running suite hasn't reached yet wait in the dark.
      const depth = node.shell === 0 ? 1 : lerp(isDark ? 0.3 : 0.42, 1, smoothstep(-1.05, 0.85, node.rz));
      const waiting = time < node.passedAt ? dimming * 0.6 : 0;
      const alpha = depth * smoothstep(0, 0.4, node.arrival) * (1 - waiting);
      if (alpha < 0.01) continue;

      // Turn the sprite so its lit side faces the core.
      const dx = cx - node.x;
      const dy = cy - node.y;
      const length = Math.hypot(dx, dy);
      const cos = length > 1 ? dx / length : 0;
      const sin = length > 1 ? dy / length : -1;
      const k = (2 * r * dpr) / sprite.width;
      g.globalAlpha = alpha;
      g.setTransform(k * cos, k * sin, -k * sin, k * cos, node.x * dpr, node.y * dpr);
      g.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Green glows and rings where the test sweep has just passed, and a ring around the node you point at.
    if (passGlow) {
      g.globalCompositeOperation = isDark ? "lighter" : "source-over";
      for (const index of order) {
        const node = nodes[index];
        const since = time - node.passedAt;
        if (node.rz >= 0 !== front || since < 0 || since >= FLASH) continue;
        const fade = 1 - since / FLASH;
        const r = nodeRadius(node) * 2.8;
        g.globalAlpha = fade * fade * smoothstep(-1.2, 0.6, node.rz);
        g.drawImage(passGlow, node.x - r, node.y - r, r * 2, r * 2);
      }
      g.globalCompositeOperation = "source-over";
    }
    g.lineWidth = 1.2;
    for (const index of order) {
      const node = nodes[index];
      if (node.rz >= 0 !== front) continue;
      const since = time - node.passedAt;
      const r = nodeRadius(node);
      if (since >= 0 && since < FLASH) {
        const progress = since / FLASH;
        g.globalAlpha = (1 - progress) ** 1.5 * 0.8 * smoothstep(-1.2, 0.6, node.rz);
        g.strokeStyle = rgba(android, 1);
        g.beginPath();
        g.arc(node.x, node.y, r * (1.25 + progress * 2.2), 0, TAU);
        g.stroke();
      }
      if (node.hover > 0.02) {
        g.globalAlpha = node.hover * 0.9;
        g.strokeStyle = rgba(accent, 1);
        g.beginPath();
        g.arc(node.x, node.y, r + 4 * unit, 0, TAU);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }

  function drawSignals(g: CanvasRenderingContext2D) {
    if (!spark) return;
    g.globalCompositeOperation = palette.isDark ? "lighter" : "source-over";
    const size = 6 * unit;
    for (const signal of signals) {
      const a = nodes[signal.path[signal.hop]];
      const next = signal.path[signal.hop + 1];
      const b = next === undefined ? null : nodes[next];
      const t = signal.t * signal.t * (3 - 2 * signal.t);
      const x = lerp(a.x, b ? b.x : cx, t);
      const y = lerp(a.y, b ? b.y : cy, t);
      const z = lerp(a.rz, b ? b.rz : 0, t);
      const s = size * (CAMERA / Math.max(0.8, CAMERA - z));
      g.globalAlpha = lerp(0.3, 1, smoothstep(-1, 0.8, z)) * a.arrival;
      g.drawImage(spark, x - s, y - s, s * 2, s * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }

  /** The code around the structure: behind it first, in front of it last. */
  function drawFloaters(g: CanvasRenderingContext2D, front: boolean) {
    const { isDark, fg, flutter } = palette;
    const arrived = smoothstep(0, 1, (time - assembledFrom) / ASSEMBLY);
    if (arrived <= 0) return;
    const driftCos = Math.cos(drift);
    const driftSin = Math.sin(drift);
    const yawCos = Math.cos(yaw * 0.6);
    const yawSin = Math.sin(yaw * 0.6);
    const pitchCos = Math.cos(pitch * 0.6);
    const pitchSin = Math.sin(pitch * 0.6);
    g.fillStyle = isDark ? rgba(mix(WHITE, flutter, 0.4), 1) : rgba(fg, 1);

    for (const floater of floaters) {
      const x0 = floater.x * driftCos + floater.z * driftSin;
      const z0 = -floater.x * driftSin + floater.z * driftCos;
      const y0 = floater.y + Math.sin(time * 0.35 + floater.phase) * 0.05;
      const x1 = x0 * yawCos + z0 * yawSin;
      const z1 = -x0 * yawSin + z0 * yawCos;
      const y = y0 * pitchCos - z1 * pitchSin;
      const z = y0 * pitchSin + z1 * pitchCos;
      if (z >= 0 !== front) continue;

      const scale = CAMERA / Math.max(1, CAMERA - z);
      const sx = cx + x1 * radius * scale;
      const sy = cy - y * radius * scale;
      if (sx < -80 || sx > width + 80 || sy < -40 || sy > height + 40) continue;

      // Faint, fainter still over the slide's text, over the structure, and toward the timeline's edge.
      const depth = smoothstep(-2.4, 1.6, z);
      const overText = quiet && sx > quiet.left && sx < quiet.right && sy > quiet.top && sy < quiet.bottom ? 0.25 : 1;
      const clear = front ? smoothstep(0.85, 1.35, Math.hypot(sx - cx, sy - cy) / (radius * scale)) : 1;
      const edge = smoothstep(safeRight + 20, safeRight - 70, sx);
      const fade = arrived * overText * clear * edge;
      if (fade < 0.01) continue;

      if (floater.token >= 0) {
        const sprite = tokenSprites[floater.token];
        if (!sprite) continue;
        const w = (sprite.width / tokenDensity) * scale * floater.size * unit;
        const h = (sprite.height / tokenDensity) * scale * floater.size * unit;
        g.globalAlpha = (isDark ? 0.09 + 0.22 * depth : 0.1 + 0.2 * depth) * fade;
        g.drawImage(sprite, sx - w / 2, sy - h / 2, w, h);
      } else {
        const s = floater.size * 1.4 * scale;
        g.globalAlpha = (isDark ? 0.12 + 0.4 * depth : 0.1 + 0.25 * depth) * fade;
        g.fillRect(sx - s / 2, sy - s / 2, s, s);
      }
    }
    g.globalAlpha = 1;
  }

  /* ----- Labels ----- */

  function textWidth(font: string, text: string): number {
    const key = `${font}|${text}`;
    let value = textWidths.get(key);
    if (value === undefined) {
      ctx.font = font;
      value = ctx.measureText(text).width;
      textWidths.set(key, value);
    }
    return value;
  }

  /** How far a box is from the slide's text: 0 on top of it, 1 well clear. */
  function clearOfText(left: number, top: number, right: number, bottom: number): number {
    if (!quiet) return 1;
    const dx = Math.max(quiet.left - right, left - quiet.right, 0);
    const dy = Math.max(quiet.top - bottom, top - quiet.bottom, 0);
    return smoothstep(0, 18 * unit, Math.max(dx, dy));
  }

  function chipAt(text: string, x: number, y: number, align: "left" | "right" | "center", size: number, icon = false): Chip {
    const font = `500 ${size.toFixed(1)}px ${palette.mono}`;
    const height = size * 2.1;
    const chipWidth = size * 1.6 + (icon ? size * 1.45 : 0) + textWidth(font, text);
    const start = align === "left" ? x : align === "right" ? x - chipWidth : x - chipWidth / 2;
    const left = clamp(start, 6, Math.max(6, safeRight - chipWidth));
    const top = y - height / 2;
    return {
      text,
      font,
      size,
      left,
      top,
      width: chipWidth,
      height,
      clear: clearOfText(left, top, left + chipWidth, top + height),
    };
  }

  function drawChip(g: CanvasRenderingContext2D, chip: Chip, color: RGB, alpha: number, icon?: "check" | "spin") {
    if (alpha < 0.02) return;
    const { isDark, bg, fg } = palette;
    g.globalAlpha = alpha;
    g.beginPath();
    g.roundRect(chip.left, chip.top, chip.width, chip.height, chip.height / 2);
    g.fillStyle = rgba(bg, isDark ? 0.72 : 0.82);
    g.fill();
    g.lineWidth = 1;
    g.strokeStyle = rgba(color, isDark ? 0.45 : 0.55);
    g.stroke();

    const mid = chip.top + chip.height / 2;
    let x = chip.left + chip.size * 0.8;
    if (icon) {
      const s = chip.size * 0.5;
      const ix = x + s;
      g.strokeStyle = rgba(color, 1);
      g.lineWidth = Math.max(1.3, chip.size * 0.16);
      g.beginPath();
      if (icon === "check") {
        g.moveTo(ix - s * 0.75, mid + s * 0.05);
        g.lineTo(ix - s * 0.2, mid + s * 0.6);
        g.lineTo(ix + s * 0.8, mid - s * 0.55);
      } else {
        const angle = time * 7;
        g.arc(ix, mid, s * 0.72, angle, angle + Math.PI * 1.4);
      }
      g.stroke();
      x += chip.size * 1.45;
    }
    g.font = chip.font;
    g.textBaseline = "middle";
    g.fillStyle = rgba(isDark ? mix(WHITE, color, 0.3) : mix(fg, color, 0.55), 1);
    g.fillText(chip.text, x, mid + chip.size * 0.06);
    g.globalAlpha = 1;
  }

  /**
   * A name tag for a node at (x, y) with radius r, on a short leader off its
   * outer side, unless that would run into the edge (then the other side).
   */
  function placeTag(text: string, x: number, y: number, r: number, size: number): Tag {
    const build = (side: number): Tag => {
      const elbowX = x + side * (r + 10 * unit);
      const elbowY = y - r - 8 * unit;
      return {
        chip: chipAt(text, elbowX + side * 3, elbowY, side > 0 ? "left" : "right", size),
        x1: x + side * r * 0.7,
        y1: y - r * 0.7,
        x2: elbowX,
        y2: elbowY,
      };
    };
    const side = x >= cx ? 1 : -1;
    const tag = build(side);
    // A tag clamped against an edge would slide back over its own node.
    const intended = side > 0 ? tag.x2 + 3 : tag.x2 - 3 - tag.chip.width;
    return Math.abs(tag.chip.left - intended) > 1 ? build(-side) : tag;
  }

  function isTaken(chip: Chip): boolean {
    return placed.some(
      (other) =>
        chip.left < other.left + other.width + 4 &&
        other.left < chip.left + chip.width + 4 &&
        chip.top < other.top + other.height + 2 &&
        other.top < chip.top + chip.height + 2,
    );
  }

  /**
   * Places this frame's tags and eases each one in or out. The node under the
   * pointer goes first, then the core, then pinned names as they turn to the
   * front, nearest first; a tag that would land on another one waits its turn.
   */
  function layoutLabels(dt: number) {
    const assembled = smoothstep(ASSEMBLY - 0.3, ASSEMBLY + 0.4, time - assembledFrom);
    const size = 10 * clamp(unit, 0.9, 1.1);
    const reading = hovered >= 0 ? 0.3 : 1;
    placed.length = 0;

    const visit = (node: CoreNode, wanted: number) => {
      if (wanted > 0.02 || node.tagAlpha > 0.01) {
        node.tag = placeTag(node.name, node.x, node.y, nodeRadius(node), size);
        if (wanted > 0.02) {
          if (isTaken(node.tag.chip)) wanted = 0;
          else placed.push(node.tag.chip);
        }
      }
      node.tagAlpha = damp(node.tagAlpha, wanted, 10, dt);
    };

    if (hovered >= 0) visit(nodes[hovered], nodes[hovered].hover);

    coreTag = placeTag(options.coreLabel, cx, cy, radius * 0.2, size);
    let coreWanted = assembled * reading;
    if (coreWanted > 0.02) {
      if (isTaken(coreTag.chip)) coreWanted = 0;
      else placed.push(coreTag.chip);
    }
    coreTagAlpha = damp(coreTagAlpha, coreWanted, 10, dt);

    for (let i = order.length - 1; i >= 0; i -= 1) {
      const index = order[i];
      const node = nodes[index];
      if (index === hovered || node.shell === 0 || !node.name) continue;
      const facing = node.isPinned ? smoothstep(0.1, 0.6, node.rz / SHELL_RADIUS[node.shell]) * assembled * reading : 0;
      visit(node, Math.max(facing, node.hover));
    }
  }

  function drawTag(g: CanvasRenderingContext2D, tag: Tag, color: RGB, alpha: number) {
    const visible = alpha * tag.chip.clear;
    if (visible < 0.02) return;
    g.globalAlpha = visible * 0.7;
    g.strokeStyle = rgba(color, 0.9);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(tag.x1, tag.y1);
    g.lineTo(tag.x2, tag.y2);
    g.stroke();
    drawChip(g, tag.chip, color, visible);
  }

  function drawLabels(g: CanvasRenderingContext2D) {
    if (coreTag) drawTag(g, coreTag, palette.accent, coreTagAlpha);
    for (let index = 0; index < nodes.length; index += 1) {
      const node = nodes[index];
      if (index !== hovered && node.tag) drawTag(g, node.tag, tones[node.tone], node.tagAlpha);
    }
    // The name you're pointing at sits on top.
    const pointed = hovered >= 0 ? nodes[hovered] : null;
    if (pointed?.tag) drawTag(g, pointed.tag, tones[pointed.tone], pointed.tagAlpha);
  }

  /** "Running tests 734/1,248", then "✓ 1,248 tests passed". */
  function drawStatus(g: CanvasRenderingContext2D) {
    if (pillAlpha < 0.02) return;
    const total = numbers.format(options.testCount);
    const done = time - runStart >= RUN_LENGTH;
    const progress = clamp((time - runStart) / RUN_LENGTH, 0, 1);
    const shown = numbers.format(Math.round(options.testCount * progress)).padStart(total.length, " ");
    const text = done ? `${total} tests passed` : `Running tests ${shown}/${total}`;
    const size = 10.5 * clamp(unit, 0.9, 1.15);
    const chip = chipAt(text, cx, cy + radius * 1.26, "center", size, true);
    drawChip(g, chip, done ? palette.android : palette.accent, pillAlpha * chip.clear, done ? "check" : "spin");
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
    // Clicks on the page's own controls (menu, theme, links) aren't for the tests.
    if (event.target instanceof Element && event.target.closest("a, button, input, select, textarea, [role='button']")) {
      return;
    }
    if (event.pointerType !== "touch") {
      toLocal(event);
      pointer.inside = true;
    }
    if (time - assembledFrom > ASSEMBLY * 0.8) startRun();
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

  const repaint = () => {
    if (destroyed) return;
    palette = readPalette();
    paint();
    if (active && !raf) {
      project();
      layoutLabels(1);
      draw();
    }
  };
  const unsubscribeTheme = subscribeToTheme(repaint);
  // The drifting code is drawn once into sprites, so draw it again in Geist Mono once that has loaded.
  document.fonts?.ready.then(repaint).catch(() => {});

  return {
    setActive(isActive: boolean) {
      active = isActive;
      window.clearTimeout(stopTimer);
      if (isActive) {
        measure();
        if (options.reduceMotion) {
          settle();
          draw();
          return;
        }
        // Back after a proper break: fly together again, then run the tests.
        if (!raf) {
          assembledFrom = time;
          runStart = -Infinity;
          nextRun = time + ASSEMBLY + 0.2;
          cheered = true;
          pillAlpha = 0;
          signals.length = 0;
          for (const node of nodes) node.passedAt = -Infinity;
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
      destroyed = true;
      window.clearTimeout(stopTimer);
      stop();
      listen(false);
      resizeObserver.disconnect();
      unsubscribeTheme();
    },
  };
}
