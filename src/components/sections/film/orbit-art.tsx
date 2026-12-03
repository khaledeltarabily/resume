"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { AndroidIcon, AppleIcon, FlutterIcon } from "@/components/icons/platform-icon";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import type { Stat } from "@/types/resume";

const TILT_SPRING = { stiffness: 90, damping: 18, mass: 0.8 };
/** How far the orbit planes lean back, in degrees. Chips lean forward by the same amount. */
const PLANE_TILT = 72;

/**
 * The title-slide artwork: your monogram as a glossy app icon, with iOS,
 * Android and Flutter orbiting it in real 3D (chips pass behind the icon on
 * the far side), a spinning gradient halo, and two stat cards drifting
 * around it. The whole scene leans toward the cursor on a spring.
 */
export function OrbitArt({ initials, stats }: { initials: string; stats: readonly Stat[] }) {
  const canTilt = useMediaQuery("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-16, 16]), TILT_SPRING);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [12, -12]), TILT_SPRING);

  useEffect(() => {
    if (!canTilt) return;
    const handleMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [canTilt, pointerX, pointerY]);

  const [first, second] = stats;

  return (
    <div aria-hidden className="relative mx-auto aspect-square h-full max-h-full max-w-full [perspective:1100px]">
      {/* Spinning gradient halo behind everything. */}
      <div
        className="animate-orbit absolute inset-[16%] rounded-full opacity-50 blur-3xl [--orbit-duration:14s] dark:opacity-60"
        style={{
          background:
            "conic-gradient(from 0deg, var(--grad-1), var(--grad-2), var(--grad-3), var(--accent), var(--grad-1))",
        }}
      />

      {TWINKLES.map((star) => (
        <span
          key={`${star.top}-${star.left}`}
          className="animate-twinkle absolute size-1 rounded-full bg-fg"
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
        />
      ))}

      <motion.div style={{ rotateX, rotateY }} className="absolute inset-0 [transform-style:preserve-3d]">
        <Orbit
          size="96%"
          duration="30s"
          items={[
            <Chip key="ios" color="var(--ios)" icon={<AppleIcon className="size-[45%]" />} />,
            <Chip key="android" color="var(--android)" icon={<AndroidIcon className="size-[45%]" />} />,
            <Chip key="flutter" color="var(--flutter)" icon={<FlutterIcon className="size-[42%]" />} />,
          ]}
        />
        <Orbit
          size="64%"
          duration="16s"
          reverse
          dashed
          items={[<Satellite key="a" />, <Satellite key="b" />]}
        />

        {/* The monogram as an app icon, lifted toward the viewer. */}
        <div
          className="absolute top-1/2 left-1/2 grid size-[32%] place-items-center overflow-hidden rounded-[28%] text-white"
          style={{
            transform: "translate(-50%, -50%) translateZ(48px)",
            background: "linear-gradient(145deg, var(--grad-1), var(--grad-2) 50%, var(--grad-3))",
            boxShadow:
              "inset 0 2px 0 rgb(255 255 255 / 0.4), inset 0 -10px 28px rgb(0 0 0 / 0.25), 0 34px 70px -22px var(--accent)",
          }}
        >
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.38),transparent_48%)]" />
          <span className="relative font-semibold tracking-[-0.04em] text-[clamp(1.6rem,4.2vw,3.6rem)]">{initials}</span>
        </div>
      </motion.div>

      {first && <StatCard stat={first} className="top-[4%] left-0" />}
      {second && <StatCard stat={second} className="right-0 bottom-[6%]" delay="-3s" />}
    </div>
  );
}

const TWINKLES = [
  { top: "8%", left: "62%", delay: "0s" },
  { top: "22%", left: "90%", delay: "-1.1s" },
  { top: "70%", left: "6%", delay: "-2.2s" },
  { top: "88%", left: "48%", delay: "-0.6s" },
  { top: "40%", left: "2%", delay: "-1.7s" },
  { top: "58%", left: "96%", delay: "-2.6s" },
];

/**
 * A ring lying in a plane tilted back by PLANE_TILT. The ring spins; each item
 * spins the other way and leans forward again, so it always faces the viewer.
 */
function Orbit({
  size,
  duration,
  reverse = false,
  dashed = false,
  items,
}: {
  size: string;
  duration: string;
  reverse?: boolean;
  dashed?: boolean;
  items: readonly React.ReactNode[];
}) {
  return (
    <div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: `rotateX(${PLANE_TILT}deg)` }}>
      <div
        className={cn(
          "absolute top-1/2 left-1/2 rounded-full border [transform-style:preserve-3d]",
          dashed ? "border-dashed border-fg/25" : "border-fg/20",
          reverse ? "animate-orbit-reverse" : "animate-orbit",
        )}
        style={{ width: size, height: size, translate: "-50% -50%", "--orbit-duration": duration } as React.CSSProperties}
      >
        {items.map((item, index) => {
          const angle = (index / items.length) * Math.PI * 2;
          return (
            <div
              key={index}
              className={cn("absolute [transform-style:preserve-3d]", reverse ? "animate-orbit" : "animate-orbit-reverse")}
              style={
                {
                  // Rounded so the server and browser print the exact same value (no hydration mismatch).
                  left: `${(50 + 50 * Math.cos(angle)).toFixed(3)}%`,
                  top: `${(50 + 50 * Math.sin(angle)).toFixed(3)}%`,
                  translate: "-50% -50%",
                  "--orbit-duration": duration,
                } as React.CSSProperties
              }
            >
              <div style={{ transform: `rotateX(-${PLANE_TILT}deg)` }}>{item}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Chip({ color, icon }: { color: string; icon: React.ReactNode }) {
  return (
    <span
      className="grid size-11 place-items-center rounded-2xl border border-border shadow-[0_12px_30px_-12px_var(--shadow-color)] sm:size-14"
      style={{
        color,
        background: "color-mix(in oklab, var(--bg) 86%, transparent)",
        boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.12), 0 10px 30px -10px color-mix(in oklab, ${color} 60%, transparent)`,
      }}
    >
      {icon}
    </span>
  );
}

function Satellite() {
  return <span className="block size-2.5 rounded-full bg-accent shadow-[0_0_14px_var(--accent)]" />;
}

function StatCard({ stat, className, delay }: { stat: Stat; className?: string; delay?: string }) {
  return (
    <div
      style={{ animationDelay: delay }}
      className={cn(
        "glass animate-drift absolute hidden rounded-2xl border border-border px-4 py-3 [--glass-bg:color-mix(in_oklab,var(--bg)_70%,transparent)] sm:block",
        className,
      )}
    >
      <p className="text-2xl font-semibold tracking-tight">{stat.value}</p>
      <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">{stat.label}</p>
    </div>
  );
}
