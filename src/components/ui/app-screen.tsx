import { BatteryFull, Signal, Wifi } from "lucide-react";
import { withBasePath } from "@/lib/paths";
import type { MobileProject } from "@/types/resume";

/**
 * What a project looks like inside a `DeviceFrame`: its preview video, a
 * screenshot, or — until you add those — a designed placeholder in the app's
 * brand color. Sizes use `cqw`, so it scales with the phone.
 */
export function AppScreen({
  project,
  screenshotIndex = 0,
  playVideo = false,
}: {
  project: MobileProject;
  screenshotIndex?: number;
  playVideo?: boolean;
}) {
  const { media, name } = project;
  const screenshot = media.screenshots[screenshotIndex] ?? media.screenshots[0];

  if (playVideo && media.video) {
    return (
      <video
        className="absolute inset-0 size-full object-cover"
        src={withBasePath(media.video)}
        poster={screenshot ? withBasePath(screenshot) : undefined}
        autoPlay
        muted
        loop
        playsInline
        aria-label={`${name} app preview`}
      />
    );
  }

  if (screenshot) {
    return (
      // Static export: next/image optimization isn't available, a plain img is lighter.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={withBasePath(screenshot)}
        alt={`${name} app screen`}
        className="absolute inset-0 size-full object-cover"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    );
  }

  return <PlaceholderScreen project={project} />;
}

const BAR_HEIGHTS = [38, 56, 44, 70, 52, 84, 66];

/** A generic but believable app UI, tinted with the project's brand color. */
function PlaceholderScreen({ project }: { project: MobileProject }) {
  const { name, localizedName, category, brandColor } = project;

  return (
    <div
      role="img"
      aria-label={`${name} app screen (placeholder)`}
      className="absolute inset-0 flex flex-col text-white select-none"
      style={{
        background: `radial-gradient(120% 60% at 50% 0%, color-mix(in oklab, ${brandColor} 38%, #0b0c10), #0b0c10 70%)`,
      }}
    >
      {/* Status bar */}
      <div className="flex items-center justify-between px-[8cqw] pt-[5.2cqw] text-[3.6cqw] font-semibold">
        <span>9:41</span>
        <span className="flex items-center gap-[1.2cqw]">
          <Signal className="size-[3.6cqw]" strokeWidth={2.5} />
          <Wifi className="size-[3.6cqw]" strokeWidth={2.5} />
          <BatteryFull className="size-[4.6cqw]" strokeWidth={2} />
        </span>
      </div>

      {/* App bar */}
      <div className="mt-[9cqw] flex items-center gap-[3cqw] px-[6cqw]">
        <AppMonogram project={project} className="size-[11cqw] rounded-[2.8cqw] text-[5cqw]" />
        <div className="min-w-0">
          <p className="truncate text-[5.2cqw] leading-tight font-semibold tracking-tight">
            {name}
            {localizedName && (
              <span lang={localizedName.lang} dir={localizedName.dir} className="ml-[1.5cqw] font-normal opacity-70">
                {localizedName.text}
              </span>
            )}
          </p>
          <p className="truncate text-[3.2cqw] opacity-60">{category}</p>
        </div>
      </div>

      {/* Hero card with a little chart */}
      <div
        className="mx-[6cqw] mt-[6cqw] rounded-[5cqw] p-[5cqw]"
        style={{
          background: `linear-gradient(140deg, ${brandColor}, color-mix(in oklab, ${brandColor} 55%, #1a1b22))`,
          boxShadow: `0 6cqw 12cqw -6cqw ${brandColor}`,
        }}
      >
        <div className="h-[2.6cqw] w-[38%] rounded-full bg-white/70" />
        <div className="mt-[2cqw] h-[2cqw] w-[24%] rounded-full bg-white/40" />
        <div className="mt-[5cqw] flex h-[18cqw] items-end gap-[2cqw]">
          {BAR_HEIGHTS.map((height, index) => (
            <span
              key={index}
              className="flex-1 rounded-[1.2cqw] bg-white"
              style={{ height: `${height}%`, opacity: index === BAR_HEIGHTS.length - 2 ? 1 : 0.45 }}
            />
          ))}
        </div>
      </div>

      {/* List rows */}
      <div className="mt-[5cqw] space-y-[3cqw] px-[6cqw]">
        {[72, 54, 64].map((width, index) => (
          <div key={index} className="flex items-center gap-[3cqw] rounded-[4cqw] bg-white/[0.06] p-[3cqw]">
            <span
              className="size-[9cqw] shrink-0 rounded-[2.6cqw]"
              style={{ background: `color-mix(in oklab, ${brandColor} ${60 - index * 15}%, #2a2b33)` }}
            />
            <span className="flex-1 space-y-[1.6cqw]">
              <span className="block h-[2.2cqw] rounded-full bg-white/60" style={{ width: `${width}%` }} />
              <span className="block h-[1.8cqw] w-[40%] rounded-full bg-white/25" />
            </span>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="mt-auto mb-[7cqw] flex justify-around px-[8cqw]">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className="size-[5.5cqw] rounded-[1.6cqw]"
            style={{ background: index === 0 ? brandColor : "rgb(255 255 255 / 0.22)" }}
          />
        ))}
      </div>
    </div>
  );
}

/** The app's icon, or a monogram tile in its brand color. */
export function AppMonogram({ project, className }: { project: MobileProject; className?: string }) {
  const { media, name, brandColor } = project;

  if (media.icon) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={withBasePath(media.icon)}
        alt=""
        className={`shrink-0 object-cover ${className ?? ""}`}
        draggable={false}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center font-semibold text-white ${className ?? ""}`}
      style={{
        background: `linear-gradient(145deg, color-mix(in oklab, ${brandColor} 70%, white), ${brandColor} 45%, color-mix(in oklab, ${brandColor} 70%, black))`,
        boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.35)",
      }}
    >
      {name.charAt(0)}
    </span>
  );
}
