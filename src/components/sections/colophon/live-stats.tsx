"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useTheme } from "@/hooks/use-theme";

/**
 * Numbers about this very page, measured live in the visitor's browser.
 * The frame-rate counter only runs while the panel is on screen.
 */
export function LiveStats({ builtOn }: { builtOn: string }) {
  const ref = useRef<HTMLDListElement>(null);
  const isInView = useInView(ref);
  const fps = useFrameRate(isInView);
  const { bytes, readyMs } = usePageWeight();
  const { theme } = useTheme();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const stats = [
    { label: "Frame rate, this device", value: fps === null ? "—" : `${fps} fps`, live: true },
    { label: "Transferred so far", value: formatBytes(bytes), live: true },
    { label: "Page ready in", value: readyMs === null ? "—" : `${readyMs} ms` },
    { label: "Theme", value: theme === "dark" ? "Deep Navy" : "Daylight" },
    { label: "Motion", value: reducedMotion ? "Reduced" : "Full" },
    { label: "Last built", value: builtOn },
  ];

  return (
    <dl ref={ref} className="glass grid grid-cols-2 overflow-hidden rounded-[2rem] border border-border sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="-mt-px -ml-px border-t border-l border-dashed border-fg/15 p-5 sm:p-6">
          <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-subtle uppercase sm:text-[11px]">
            {stat.live && <span aria-hidden className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />}
            {stat.label}
          </dt>
          <dd className="mt-3 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Frames per second, sampled every half second while `isRunning`. */
function useFrameRate(isRunning: boolean): number | null {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    let frame = 0;
    let frames = 0;
    let windowStart = performance.now();

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - windowStart;
      if (elapsed >= 500) {
        setFps(Math.round((frames * 1000) / elapsed));
        frames = 0;
        windowStart = now;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isRunning]);

  return fps;
}

/** Bytes over the network for this page (document + every resource), kept up to date. */
function usePageWeight(): { bytes: number | null; readyMs: number | null } {
  const [state, setState] = useState<{ bytes: number | null; readyMs: number | null }>({
    bytes: null,
    readyMs: null,
  });

  useEffect(() => {
    if (typeof PerformanceObserver === "undefined") return;

    const measure = () => {
      const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const bytes = [navigation, ...resources].reduce((total, entry) => total + (entry?.transferSize ?? 0), 0);
      const readyMs = navigation?.domContentLoadedEventEnd ? Math.round(navigation.domContentLoadedEventEnd) : null;
      setState({ bytes, readyMs });
    };

    // `buffered` replays what already loaded, so this also gives the first reading.
    const observer = new PerformanceObserver(measure);
    observer.observe({ type: "resource", buffered: true });
    return () => observer.disconnect();
  }, []);

  return state;
}

function formatBytes(bytes: number | null): string {
  if (bytes === null) return "—";
  // Everything came from the browser cache.
  if (bytes === 0) return "Cached";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
