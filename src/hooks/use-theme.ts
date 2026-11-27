"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeToTheme, type Theme } from "@/lib/theme";

const getServerTheme = (): Theme => "dark";

export function useTheme() {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);

  const toggleTheme = useCallback(() => {
    setTheme(getTheme() === "dark" ? "light" : "dark");
  }, []);

  return { theme, toggleTheme } as const;
}
