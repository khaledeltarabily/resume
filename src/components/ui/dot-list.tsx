import { cn } from "@/lib/utils";

/** "Swift · Kotlin · Dart": an inline list with middle-dot separators. */
export function DotList({ items, className }: { items: readonly string[]; className?: string }) {
  if (items.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      {items.map((item, index) => (
        <li key={item} className="flex items-center gap-x-2">
          {index > 0 && (
            <span aria-hidden className="opacity-40">
              ·
            </span>
          )}
          {item}
        </li>
      ))}
    </ul>
  );
}
