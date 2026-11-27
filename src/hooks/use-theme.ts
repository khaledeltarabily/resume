"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getTheme, setThemeWithReveal, subscribeToTheme, type Theme } from "@/lib/theme";

const getServerTheme = (): Theme => "dark";

export function useTheme() {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);

  /** `origin` is where the circular reveal starts, in viewport pixels. */
  const toggleTheme = useCallback((origin: { x: number; y: number }) => {
    setThemeWithReveal(getTheme() === "dark" ? "light" : "dark", origin);
  }, []);

  return { theme, toggleTheme } as const;
}
