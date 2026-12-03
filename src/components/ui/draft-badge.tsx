import { isDevelopment } from "@/lib/projects";
import { cn } from "@/lib/utils";

/**
 * Marks placeholder content while you run `npm run dev`. Drafts are left out
 * of production builds, so this never shows on the live site.
 */
export function DraftBadge({ draft, className }: { draft?: boolean; className?: string }) {
  if (!draft || !isDevelopment) return null;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-dashed border-accent/50 bg-accent/10 px-2 py-0.5 font-mono text-[10px] font-normal tracking-[0.14em] text-accent uppercase",
        className,
      )}
    >
      Draft
    </span>
  );
}
