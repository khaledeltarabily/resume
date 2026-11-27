import { PlatformIcon } from "@/components/icons/platform-icon";
import { PLATFORMS } from "@/config/platforms";
import { cn } from "@/lib/utils";
import type { StackCategoryId } from "@/types/resume";

export function Tag({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-fg/[0.03] px-3 py-1 font-mono text-xs text-muted",
        className,
      )}
      {...props}
    />
  );
}

export function TagList({ items, className }: { items: readonly string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => (
        <li key={item}>
          <Tag>{item}</Tag>
        </li>
      ))}
    </ul>
  );
}

/** "iOS" / "Android" / "Flutter" chip in the platform's own color. */
export function PlatformTag({ platform, className }: { platform: StackCategoryId; className?: string }) {
  const { label, color } = PLATFORMS[platform];
  return (
    <span
      style={{ "--tag": color } as React.CSSProperties}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--tag)_35%,transparent)] bg-[color-mix(in_oklab,var(--tag)_10%,transparent)] px-2.5 py-1 text-xs font-medium text-[color-mix(in_oklab,var(--tag)_80%,var(--fg))]",
        className,
      )}
    >
      <PlatformIcon platform={platform} className="size-3.5" />
      {label}
    </span>
  );
}

export function PlatformTagList({
  platforms,
  className,
}: {
  platforms: readonly StackCategoryId[];
  className?: string;
}) {
  if (platforms.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Platforms">
      {platforms.map((platform) => (
        <li key={platform}>
          <PlatformTag platform={platform} />
        </li>
      ))}
    </ul>
  );
}
