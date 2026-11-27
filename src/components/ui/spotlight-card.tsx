"use client";

import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.ComponentProps<"div"> {
  /** Any CSS color for the glow; defaults to the brand accent. */
  glow?: string;
}

/**
 * Glass card with a soft glow — on the surface and along the border —
 * that follows the pointer. The position is written to CSS variables on the
 * card, so no React re-renders happen.
 */
export function SpotlightCard({ className, children, glow, style, ...props }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--y", `${event.clientY - rect.top}px`);
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      style={{ ...(glow && { "--glow": glow }), ...style } as React.CSSProperties}
      className={cn(
        "group/spotlight glass relative overflow-hidden rounded-3xl border border-border transition-[border-color] duration-300 ease-out hover:border-fg/10",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover/spotlight:opacity-100"
        style={{
          background:
            // Light: a white specular sheen with a hint of the card's color. Dark: a colored glow.
            "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), color-mix(in oklab, var(--glow, var(--accent)) var(--spot-tint), var(--spot-base)), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="border-spotlight opacity-0 transition-opacity duration-300 ease-out group-hover/spotlight:opacity-100"
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
