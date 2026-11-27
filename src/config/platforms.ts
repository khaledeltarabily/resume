import type { Platform, StackCategoryId } from "@/types/resume";

interface PlatformMeta {
  label: string;
  /** CSS color token, so it follows the light/dark theme. */
  color: string;
}

/** Labels and theme colors for every platform tag on the site. */
export const PLATFORMS: Record<StackCategoryId, PlatformMeta> = {
  ios: { label: "iOS", color: "var(--ios)" },
  android: { label: "Android", color: "var(--android)" },
  flutter: { label: "Flutter", color: "var(--flutter)" },
  tooling: { label: "Tooling", color: "var(--tooling)" },
};

export const PLATFORM_ORDER: readonly Platform[] = ["ios", "android", "flutter"];
