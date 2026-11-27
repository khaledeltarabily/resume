import { cn } from "@/lib/utils";

/**
 * A modern phone drawn in CSS: titanium bezel, side buttons, Dynamic Island and
 * home indicator. Radii and padding are percentages, so it scales cleanly to
 * any width. The screen is a size container, so contents can use `cqw` units.
 */
export function DeviceFrame({
  children,
  className,
  screenClassName,
}: {
  children: React.ReactNode;
  className?: string;
  screenClassName?: string;
}) {
  return (
    <div
      className={cn("relative aspect-[9/19.5] rounded-[15%/6.9%] p-[3.2%]", className)}
      style={{
        background: "linear-gradient(150deg, #575a64 0%, #1c1d23 26%, #0c0d11 60%, #34363f 100%)",
        boxShadow:
          "inset 0 0 0 1px rgb(255 255 255 / 0.14), inset 0 0 0 3px rgb(0 0 0 / 0.55), 0 50px 90px -40px var(--device-shadow), 0 24px 48px -24px var(--shadow-color)",
      }}
    >
      {/* Action button, volume up/down, side button. */}
      <span aria-hidden className="absolute top-[17%] -left-[1.2%] h-[4.5%] w-[1.4%] rounded-l-sm bg-[#2b2d34]" />
      <span aria-hidden className="absolute top-[25%] -left-[1.2%] h-[8%] w-[1.4%] rounded-l-sm bg-[#2b2d34]" />
      <span aria-hidden className="absolute top-[35%] -left-[1.2%] h-[8%] w-[1.4%] rounded-l-sm bg-[#2b2d34]" />
      <span aria-hidden className="absolute top-[28%] -right-[1.2%] h-[12%] w-[1.4%] rounded-r-sm bg-[#2b2d34]" />

      <div
        className={cn(
          "@container relative isolate h-full w-full overflow-hidden rounded-[12.5%/5.8%] bg-[#0b0c10]",
          screenClassName,
        )}
      >
        {children}
        <div
          aria-hidden
          className="absolute top-[2.1%] left-1/2 z-20 h-[3.7%] w-[32%] -translate-x-1/2 rounded-full bg-black"
        />
        <div
          aria-hidden
          className="absolute bottom-[1.1%] left-1/2 z-20 h-[0.55%] w-[36%] -translate-x-1/2 rounded-full bg-white/75"
        />
      </div>
    </div>
  );
}
