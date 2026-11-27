"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { toast } from "@/components/ui/toast";

const RESET_AFTER_MS = 2000;

/** Old and new states overlap; the blur makes them read as one morph. */
const SWAP = {
  initial: { opacity: 0, scale: 0.9, filter: "blur(4px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.9, filter: "blur(4px)" },
  transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
} as const;

/**
 * Async Clipboard API first; where it's blocked (insecure context, embedded
 * frames, strict permissions) fall back to the legacy selection copy.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.append(textarea);
    textarea.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
    }
  }
}

/**
 * The email itself is the button: one click copies it. The icon morphs to a
 * check and a toast confirms, so the feedback lands wherever the eye is.
 */
export function CopyEmailButton({ email }: { email: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    if (await copyText(email)) {
      setIsCopied(true);
      toast("Email copied to clipboard");
    } else {
      toast("Couldn't copy. Use the email button instead.", "error");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy email address ${email}`}
      className="group glass inline-flex h-12 items-center gap-3 rounded-full border border-border pr-2 pl-5 font-mono text-sm text-fg transition-[translate,scale,border-color] duration-200 ease-out select-none hover:-translate-y-0.5 hover:border-fg/20 active:scale-[0.97]"
    >
      {email}
      <span className="inline-grid size-8 place-items-center rounded-full bg-fg/[0.06] text-muted transition-colors duration-200 group-hover:text-fg">
        <AnimatePresence initial={false}>
          <motion.span key={isCopied ? "copied" : "copy"} aria-hidden className="col-start-1 row-start-1" {...SWAP}>
            {isCopied ? <Check className="size-4 text-android" strokeWidth={2.5} /> : <Copy className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
