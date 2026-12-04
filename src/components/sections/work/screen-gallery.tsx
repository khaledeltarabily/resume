"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useMediaQuery } from "@/hooks/use-media-query";
import { withBasePath } from "@/lib/paths";
import { cn } from "@/lib/utils";

/**
 * Every screenshot of a project inside one phone. Swipe the screen (or use
 * the arrows and dots) to page through them, like flicking through the app.
 */
export function ScreenGallery({
  name,
  screenshots,
  className,
}: {
  name: string;
  screenshots: readonly string[];
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const count = screenshots.length;

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(0, Math.min(count - 1, index));
    track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  return (
    <div className="relative flex w-full flex-col items-center gap-5">
      <DeviceFrame className={className}>
        <div
          ref={trackRef}
          onScroll={onScroll}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label={`${name} app screens`}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") goTo(active + 1);
            if (event.key === "ArrowLeft") goTo(active - 1);
          }}
          className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {screenshots.map((src, index) => (
            // Static export: next/image optimization isn't available, a plain img is lighter.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={withBasePath(src)}
              alt={`${name} app screen ${index + 1} of ${count}`}
              className="size-full shrink-0 snap-center snap-always object-cover"
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          ))}
        </div>
      </DeviceFrame>

      {count > 1 && (
        <div className="relative flex items-center gap-3">
          <ArrowButton label="Previous screen" disabled={active === 0} onClick={() => goTo(active - 1)}>
            <ChevronLeft className="size-4" />
          </ArrowButton>
          <div className="flex items-center gap-1.5">
            {screenshots.map((src, index) => (
              <button
                key={src}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show screen ${index + 1}`}
                aria-current={index === active}
                className="grid h-6 place-items-center px-0.5"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out",
                    index === active ? "w-5 bg-accent" : "w-1.5 bg-fg/25",
                  )}
                />
              </button>
            ))}
          </div>
          <ArrowButton label="Next screen" disabled={active === count - 1} onClick={() => goTo(active + 1)}>
            <ChevronRight className="size-4" />
          </ArrowButton>
        </div>
      )}
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="glass grid size-9 place-items-center rounded-full border border-border text-fg transition-[opacity,scale] duration-200 ease-out active:scale-95 disabled:opacity-35"
    >
      {children}
    </button>
  );
}
