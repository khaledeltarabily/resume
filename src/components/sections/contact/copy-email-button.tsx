"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";

const RESET_AFTER_MS = 2000;

/** Old and new states overlap; the blur makes them read as one morph. */
const SWAP = {
  initial: { opacity: 0, scale: 0.9, filter: "blur(4px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.9, filter: "blur(4px)" },
  transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
} as const;

export function CopyEmailButton({ email }: { email: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setIsCopied(true);
    } catch {
      // Clipboard can be blocked (insecure context); the mailto link still works.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy email address"
      className="inline-grid h-11 min-w-36 place-items-center rounded-full border border-border bg-card px-5 text-sm text-muted backdrop-blur-md transition-[translate,scale,border-color,background-color,color] duration-200 ease-out select-none hover:-translate-y-0.5 hover:border-fg/20 hover:bg-fg/[0.04] hover:text-fg active:scale-[0.97]"
    >
      <span className="sr-only" aria-live="polite">
        {isCopied ? "Email copied" : ""}
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={isCopied ? "copied" : "copy"}
          aria-hidden
          className="col-start-1 row-start-1 inline-flex items-center gap-2"
          {...SWAP}
        >
          {isCopied ? (
            <>
              <Check className="size-4 text-emerald-400" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="size-4" />
              Copy email
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
