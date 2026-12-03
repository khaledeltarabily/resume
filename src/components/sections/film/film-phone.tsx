import { CheckCircle2, Rocket } from "lucide-react";
import { AndroidIcon, AppleIcon, AppStoreIcon, GooglePlayIcon } from "@/components/icons/platform-icon";
import { AppScreen } from "@/components/ui/app-screen";
import { DeviceFrame } from "@/components/ui/device-frame";
import { cn } from "@/lib/utils";
import type { MobileProject } from "@/types/resume";

/**
 * The phone in the intro. It takes over from the living flow (the Sketch
 * beat) with three states that follow the story: the layout as named
 * components (Build, `active` 0), the real app (Ship), and the app with
 * release notes floating around it (Grow). It steps aside for the Test beat,
 * which the code core tells. Everything cross-fades with CSS
 * transitions keyed off `active`, so scrolling back and forth quickly
 * retargets instead of restarting.
 */
export function FilmPhone({ active, project }: { active: number; project?: MobileProject }) {
  return (
    <div className="relative mx-auto aspect-[9/19.5] h-full max-h-full">
      {/* Glow that warms up as the app comes to life. */}
      <div
        aria-hidden
        className="absolute inset-[-30%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_30%,transparent),transparent)] opacity-40 blur-2xl transition-opacity duration-700 data-live:opacity-100"
        data-live={active >= 1 || undefined}
      />

      <div className="relative h-full transition-transform duration-700 ease-in-out" style={{ transform: POSES[active] }}>
        <DeviceFrame className="w-full">
          <Layer isActive={active === 0}>
            <BlueprintScreen />
          </Layer>
          <Layer isActive={active >= 1}>{project && <AppScreen project={project} />}</Layer>
        </DeviceFrame>
      </div>

      {CHIPS.map((chip) => (
        <Chip key={chip.text} {...chip} isActive={chip.beat === active} />
      ))}
    </div>
  );
}

/** Per-beat pose of the phone: upright while building, a little swagger once it ships. */
const POSES = ["rotate(0deg) translateY(0)", "rotate(3deg) translateY(-1%)", "rotate(0deg) scale(0.97)"];

function Layer({ isActive, children }: { isActive: boolean; children: React.ReactNode }) {
  return (
    <div
      aria-hidden={!isActive}
      data-active={isActive || undefined}
      className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-out data-active:opacity-100"
    >
      {children}
    </div>
  );
}

/* ---------- Floating chips ---------- */

interface ChipSpec {
  beat: number;
  icon: React.ReactNode;
  text: string;
  sub: string;
  /** Left-hand chips hang off the phone's left edge, right-hand ones off its right. */
  side: "left" | "right";
  top: string;
}

const CHIPS: readonly ChipSpec[] = [
  { beat: 0, side: "left", top: "22%", icon: <AppleIcon className="size-3.5" />, text: "SwiftUI", sub: "HomeView.swift" },
  { beat: 0, side: "right", top: "58%", icon: <AndroidIcon className="size-3.5" />, text: "Compose", sub: "HomeScreen.kt" },
  { beat: 1, side: "left", top: "20%", icon: <AppStoreIcon className="size-3.5" />, text: "App Store", sub: "Ready for Sale" },
  { beat: 1, side: "right", top: "64%", icon: <GooglePlayIcon className="size-3.5" />, text: "Google Play", sub: "Published" },
  { beat: 2, side: "left", top: "26%", icon: <Rocket className="size-3.5" />, text: "Release 2.4", sub: "Rolling out · 100%" },
  { beat: 2, side: "right", top: "60%", icon: <CheckCircle2 className="size-3.5" />, text: "Crashlytics", sub: "No new issues" },
];

function Chip({ isActive, icon, text, sub, side, top }: ChipSpec & { isActive: boolean }) {
  return (
    <div
      aria-hidden
      data-active={isActive || undefined}
      style={{ top }}
      className={cn(
        "glass absolute z-10 flex items-center gap-2 rounded-2xl border border-border py-1.5 pr-3 pl-1.5 whitespace-nowrap opacity-0 [--glass-bg:color-mix(in_oklab,var(--bg)_80%,transparent)] transition-[opacity,translate,scale,filter] duration-500 ease-out data-active:translate-x-0 data-active:scale-100 data-active:opacity-100 data-active:blur-none motion-reduce:translate-x-0 motion-reduce:blur-none sm:gap-2.5 sm:py-2 sm:pr-4 sm:pl-2",
        side === "left"
          ? "right-[74%] translate-x-3 scale-95 blur-[3px] sm:right-[84%]"
          : // Between md and xl the phone sits close to the screen edge, so the
            // right-hand chip tucks over the phone instead of hanging off it.
            "left-[74%] -translate-x-3 scale-95 blur-[3px] sm:left-[84%] md:max-xl:-right-[6%] md:max-xl:left-auto",
      )}
    >
      <span className="grid size-6 place-items-center rounded-xl bg-accent/15 text-accent sm:size-7">{icon}</span>
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] font-semibold sm:text-xs">{text}</span>
        <span className="font-mono text-[9px] text-subtle sm:text-[10px]">{sub}</span>
      </span>
    </div>
  );
}

/* ---------- Component screen ---------- */

const BUILD_ACCENT = "#2dd4bf";

/**
 * The same layout as the app placeholder, drawn as a blueprint: solid
 * components labelled with their names, the way it's being built.
 */
function BlueprintScreen() {
  return (
    <div
      className="absolute inset-0 flex flex-col bg-[#081120] px-[6cqw] pt-[14cqw] pb-[7cqw] text-white select-none"
      style={{
        backgroundImage:
          "linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
        backgroundSize: "8cqw 8cqw",
      }}
    >
      {/* App bar */}
      <div className="flex items-center gap-[3cqw]">
        <span className="size-[11cqw] rounded-[2.8cqw] border bg-white/[0.07]" style={{ borderColor: BUILD_ACCENT }} />
        <span className="flex-1 space-y-[1.6cqw]">
          <span className="block h-[3cqw] w-[55%] rounded-full bg-white/60" />
          <span className="block h-[2.2cqw] w-[30%] rounded-full bg-white/15" />
        </span>
      </div>

      {/* Hero card */}
      <Block label="HeroCard()" className="mt-[6cqw] h-[38cqw] rounded-[5cqw]" />

      {/* List */}
      <Block label="LazyColumn" className="mt-[5cqw] flex-1 rounded-[4cqw]">
        <div className="space-y-[3cqw] p-[3cqw] pt-[8cqw]">
          {[72, 54, 64].map((width) => (
            <div key={width} className="flex items-center gap-[3cqw]">
              <span className="size-[8cqw] shrink-0 rounded-[2.4cqw] bg-white/15" />
              <span className="block h-[2.2cqw] rounded-full bg-white/20" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      </Block>

      {/* Tab bar */}
      <Block label="TabView" className="mt-[4cqw] h-[13cqw] rounded-[4cqw]" />
    </div>
  );
}

function Block({ label, className, children }: { label: string; className?: string; children?: React.ReactNode }) {
  return (
    <div
      className={cn("relative border bg-white/[0.06]", className)}
      style={{ borderColor: `color-mix(in oklab, ${BUILD_ACCENT} 70%, transparent)` }}
    >
      <span
        className="absolute top-[2cqw] left-[3cqw] font-mono text-[3.2cqw] leading-none"
        style={{ color: BUILD_ACCENT }}
      >
        {label}
      </span>
      {children}
    </div>
  );
}
