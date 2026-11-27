"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CircleAlert } from "lucide-react";

/**
 * A tiny Sonner-style toast: render `<Toaster />` once, call `toast()` from
 * anywhere. One toast at a time; calling again replaces it and restarts the
 * timer. The timer waits while the tab is hidden so a toast is never missed.
 */

type ToastKind = "success" | "error";

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

const DURATION_MS = 2400;

let current: ToastItem | null = null;
let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function scheduleDismiss(id: number) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (document.hidden) {
      document.addEventListener("visibilitychange", () => scheduleDismiss(id), { once: true });
      return;
    }
    if (current?.id === id) {
      current = null;
      emit();
    }
  }, DURATION_MS);
}

export function toast(message: string, kind: ToastKind = "success") {
  // Same message again (e.g. copying twice): keep the toast, restart its timer.
  if (current?.message === message && current.kind === kind) {
    scheduleDismiss(current.id);
    return;
  }
  current = { id: nextId++, message, kind };
  emit();
  scheduleDismiss(current.id);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => current;
const getServerSnapshot = () => null;

export function Toaster() {
  const item = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[70] flex justify-center px-4"
    >
      <AnimatePresence initial={false}>
        {item && (
          <motion.div
            key={item.id}
            // Enters from below, leaves the same way it came, slightly faster.
            initial={{ opacity: 0, y: 24, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, scale: 0.97, filter: "blur(4px)", transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.18 }}
            className="glass pointer-events-auto absolute bottom-0 flex items-center gap-2.5 rounded-full border border-border py-2.5 pr-5 pl-3 text-sm font-medium whitespace-nowrap [--glass-bg:color-mix(in_oklab,var(--bg)_78%,transparent)]"
          >
            <span
              className={
                item.kind === "success"
                  ? "grid size-6 place-items-center rounded-full bg-android/15 text-android"
                  : "grid size-6 place-items-center rounded-full bg-red-500/15 text-red-500"
              }
            >
              {item.kind === "success" ? (
                <Check className="size-3.5" strokeWidth={3} />
              ) : (
                <CircleAlert className="size-3.5" strokeWidth={2.5} />
              )}
            </span>
            {item.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
