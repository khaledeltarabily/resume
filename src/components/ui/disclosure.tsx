"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclosureProps {
  /** The always-visible part of the trigger. */
  summary: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  triggerClassName?: string;
}

/**
 * A row that expands in place, with a "+" that turns into "×".
 *
 * The panel uses the grid-rows 0fr → 1fr technique, so it animates to its
 * natural height with plain CSS transitions (a quick double click reverses
 * smoothly instead of restarting). Closing is a little faster than opening.
 * While closed the panel is `inert`, so hidden links can't be tabbed into.
 */
export function Disclosure({ summary, children, className, triggerClassName }: DisclosureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className={cn("group/trigger flex w-full cursor-pointer items-center gap-4 text-left", triggerClassName)}
      >
        <span className="min-w-0 flex-1">{summary}</span>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted transition-[color,border-color,background-color,rotate,scale] duration-200 ease-out group-hover/trigger:border-fg/25 group-hover/trigger:text-fg group-active/trigger:scale-[0.92] group-aria-expanded/trigger:rotate-45 group-aria-expanded/trigger:bg-fg/5 group-aria-expanded/trigger:text-fg"
        >
          <Plus className="size-4" />
        </span>
      </button>

      <div
        id={panelId}
        inert={!isOpen}
        data-open={isOpen || undefined}
        className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-200 ease-out data-open:grid-rows-[1fr] data-open:opacity-100 data-open:duration-300"
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
