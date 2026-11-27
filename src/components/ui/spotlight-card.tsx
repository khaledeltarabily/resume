"use client";

import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Glass card with a soft glow — on the surface and along the border —
 * that follows the pointer. The position is written to CSS variables on the
 * card, so no React re-renders happen.
 */
export function SpotlightCard({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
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
      className={cn(
        "group/spotlight relative overflow-hidden rounded-3xl border border-border bg-card shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] backdrop-blur-xl transition-[border-color] duration-300 ease-out hover:border-fg/10",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover/spotlight:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), color-mix(in oklab, var(--accent) 14%, transparent), transparent 60%)",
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
