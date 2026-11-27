"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

const RESET_AFTER_MS = 2000;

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
      className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm text-muted backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-fg/20 hover:text-fg"
    >
      {isCopied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
      <span aria-live="polite">{isCopied ? "Copied!" : "Copy email"}</span>
    </button>
  );
}
