import { isDevelopment } from "@/lib/projects";
import { cn } from "@/lib/utils";

/**
 * A dashed "drop your content here" slot. Only rendered during `npm run dev`,
 * so empty spots are easy to find locally and invisible on the live site.
 */
export function DevNote({ children, className }: { children: React.ReactNode; className?: string }) {
  if (!isDevelopment) return null;
  return (
    <p
      className={cn(
        "rounded-2xl border border-dashed border-accent/40 bg-accent/5 px-4 py-3 font-mono text-xs leading-relaxed text-accent",
        className,
      )}
    >
      <span className="font-semibold">TODO</span> · {children}
    </p>
  );
}
