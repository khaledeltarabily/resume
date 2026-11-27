import { cn } from "@/lib/utils";

const BASE_DELAY_MS = 150;
const LETTER_STEP_MS = 32;
const WORD_GAP_MS = 60;

/**
 * The hero name, letters rising out of a per-word mask. Pure CSS keyframes on
 * `transform`/`opacity`, so it runs on the compositor even while the page is
 * still hydrating. Seen once per visit, so it can afford a little delight.
 */
export function AnimatedName({ name, className }: { name: string; className?: string }) {
  const words = name.split(/\s+/).filter(Boolean);
  let letterIndex = 0;

  return (
    <h1 className={className}>
      <span className="sr-only">{name}</span>
      <span aria-hidden className="flex flex-wrap gap-x-[0.25em]">
        {words.map((word, wordIndex) => (
          // pb/-mb keeps descenders inside the mask without changing layout.
          <span key={`${word}-${wordIndex}`} className="-mb-[0.12em] inline-flex overflow-hidden pb-[0.12em]">
            {[...word].map((letter, i) => {
              const delay = BASE_DELAY_MS + letterIndex++ * LETTER_STEP_MS + wordIndex * WORD_GAP_MS;
              return (
                <span
                  key={i}
                  className={cn(
                    "inline-block origin-bottom-left animate-rise",
                    "bg-gradient-to-b from-fg from-40% to-fg/60 bg-clip-text text-transparent",
                  )}
                  style={{ animationDelay: `${delay}ms` }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </h1>
  );
}
