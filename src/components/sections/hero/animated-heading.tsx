import { cn } from "@/lib/utils";

const BASE_DELAY_MS = 120;
/** Non-uniform steps read as natural; a fixed step reads as mechanical. */
const WORD_DELAYS_MS = [0, 90, 200, 290, 370];

/**
 * The hero heading, each word rising out of its own mask. Word-level (not
 * letter-level) so the highlighted word keeps one continuous gradient. Pure CSS
 * keyframes on `transform`/`opacity`: it runs on the compositor even while
 * the page is still hydrating. Seen once per visit, so it can afford delight.
 */
export function AnimatedHeading({
  text,
  highlight,
  className,
}: {
  text: string;
  /** Word drawn with the platform gradient. */
  highlight?: string;
  className?: string;
}) {
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="flex flex-wrap gap-x-[0.24em]">
        {words.map((word, index) => (
          // pb/-mb keeps descenders inside the mask without changing layout.
          <span key={`${word}-${index}`} className="-mb-[0.14em] inline-flex overflow-hidden pb-[0.14em]">
            <span
              className={cn(
                "inline-block origin-bottom-left animate-rise",
                word === highlight
                  ? "text-gradient"
                  : "bg-gradient-to-b from-fg from-40% to-fg/65 bg-clip-text text-transparent",
              )}
              style={{
                animationDelay: `${BASE_DELAY_MS + (WORD_DELAYS_MS[index] ?? index * 90)}ms`,
              }}
            >
              {word}
            </span>
          </span>
        ))}
      </span>
    </h1>
  );
}
