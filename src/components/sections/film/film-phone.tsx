import { CheckCircle2, PenLine, Rocket } from "lucide-react";
import { AndroidIcon, AppleIcon, AppStoreIcon, GooglePlayIcon } from "@/components/icons/platform-icon";
import { AppScreen } from "@/components/ui/app-screen";
import { DeviceFrame } from "@/components/ui/device-frame";
import { cn } from "@/lib/utils";
import type { MobileProject } from "@/types/resume";

/**
 * The phone in the intro. One device, four states that follow the story:
 * a wireframe (Sketch), the same layout as named components (Build), the real
 * app (Ship), and the app with release notes floating around it (Grow).
 * Everything cross-fades with CSS transitions keyed off `active`, so scrolling
 * back and forth quickly retargets instead of restarting.
 */
export function FilmPhone({ active, project }: { active: number; project?: MobileProject }) {
  return (
    <div className="relative mx-auto aspect-[9/19.5] h-full max-h-full">
      {/* Glow that warms up as the app comes to life. */}
      <div
        aria-hidden
        className="absolute inset-[-30%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_30%,transparent),transparent)] opacity-40 blur-2xl transition-opacity duration-700 data-live:opacity-100"
        data-live={active >= 2 || undefined}
      />

      <div className="relative h-full transition-transform duration-700 ease-in-out" style={{ transform: POSES[active] }}>
        <DeviceFrame className="w-full">
          <Layer isActive={active === 0}>
            <BlueprintScreen variant="wire" />
          </Layer>
          <Layer isActive={active === 1}>
            <BlueprintScreen variant="build" />
          </Layer>
          <Layer isActive={active >= 2}>{project && <AppScreen project={project} />}</Layer>
        </DeviceFrame>
      </div>

      {CHIPS.map((chip) => (
        <Chip key={chip.text} {...chip} isActive={chip.beat === active} />
      ))}
    </div>
  );
}

/** Per-beat pose of the phone: tilted while sketching, upright once real. */
const POSES = [
  "rotate(-5deg) translateY(1.5%)",
  "rotate(0deg) translateY(0)",
  "rotate(3deg) translateY(-1%)",
  "rotate(0deg) scale(0.97)",
];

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
  { beat: 0, side: "left", top: "16%", icon: <PenLine className="size-3.5" />, text: "Onboarding flow", sub: "v3 · 12 screens" },
  { beat: 0, side: "right", top: "62%", icon: <CheckCircle2 className="size-3.5" />, text: "Prototype", sub: "Ready for review" },
  { beat: 1, side: "left", top: "22%", icon: <AppleIcon className="size-3.5" />, text: "SwiftUI", sub: "HomeView.swift" },
  { beat: 1, side: "right", top: "58%", icon: <AndroidIcon className="size-3.5" />, text: "Compose", sub: "HomeScreen.kt" },
  { beat: 2, side: "left", top: "20%", icon: <AppStoreIcon className="size-3.5" />, text: "App Store", sub: "Ready for Sale" },
  { beat: 2, side: "right", top: "64%", icon: <GooglePlayIcon className="size-3.5" />, text: "Google Play", sub: "Published" },
  { beat: 3, side: "left", top: "26%", icon: <Rocket className="size-3.5" />, text: "Release 2.4", sub: "Rolling out · 100%" },
  { beat: 3, side: "right", top: "60%", icon: <CheckCircle2 className="size-3.5" />, text: "Crashlytics", sub: "No new issues" },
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

/* ---------- Wireframe / component screens ---------- */

const BUILD_ACCENT = "#2dd4bf";

/**
 * The same layout as the app placeholder, drawn as a blueprint: dashed boxes
 * while sketching, solid components with their names once it's being built.
 */
function BlueprintScreen({ variant }: { variant: "wire" | "build" }) {
  const isBuild = variant === "build";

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
        <span
          className={cn(
            "size-[11cqw] rounded-[2.8cqw] border",
            isBuild ? "bg-white/[0.07]" : "border-dashed border-white/35",
          )}
          style={isBuild ? { borderColor: BUILD_ACCENT } : undefined}
        />
        <span className="flex-1 space-y-[1.6cqw]">
          <span className={cn("block h-[3cqw] w-[55%] rounded-full", isBuild ? "bg-white/60" : "bg-white/25")} />
          <span className="block h-[2.2cqw] w-[30%] rounded-full bg-white/15" />
        </span>
      </div>

      {/* Hero card */}
      <Block isBuild={isBuild} label={isBuild ? "HeroCard()" : "card"} className="mt-[6cqw] h-[38cqw] rounded-[5cqw]" />

      {/* List */}
      <Block isBuild={isBuild} label={isBuild ? "LazyColumn" : "list"} className="mt-[5cqw] flex-1 rounded-[4cqw]">
        <div className="space-y-[3cqw] p-[3cqw] pt-[8cqw]">
          {[72, 54, 64].map((width) => (
            <div key={width} className="flex items-center gap-[3cqw]">
              <span className={cn("size-[8cqw] shrink-0 rounded-[2.4cqw]", isBuild ? "bg-white/15" : "border border-dashed border-white/25")} />
              <span className="block h-[2.2cqw] rounded-full bg-white/20" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      </Block>

      {/* Tab bar */}
      <Block isBuild={isBuild} label={isBuild ? "TabView" : "tabs"} className="mt-[4cqw] h-[13cqw] rounded-[4cqw]" />
    </div>
  );
}

function Block({
  isBuild,
  label,
  className,
  children,
}: {
  isBuild: boolean;
  label: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative",
        isBuild ? "border bg-white/[0.06]" : "border border-dashed border-white/35",
        className,
      )}
      style={isBuild ? { borderColor: `color-mix(in oklab, ${BUILD_ACCENT} 70%, transparent)` } : undefined}
    >
      <span
        className="absolute top-[2cqw] left-[3cqw] font-mono text-[3.2cqw] leading-none"
        style={{ color: isBuild ? BUILD_ACCENT : "rgb(255 255 255 / 0.5)" }}
      >
        {label}
      </span>
      {children}
    </div>
  );
}
