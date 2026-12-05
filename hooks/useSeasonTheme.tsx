"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  detectSeasonFromDate,
  SeasonThemeConfig,
  THEME_LIST,
  ThemeId,
  THEMES,
} from "@/lib/themes";

const STORAGE_THEME_KEY = "lumina-booth-theme-pref";
const STORAGE_MODE_KEY = "lumina-booth-color-mode";

export type ColorMode = "light" | "dark";
export type ThemePreference = "auto" | ThemeId;

interface SeasonThemeContextValue {
  theme: SeasonThemeConfig;
  themeId: ThemeId;
  preference: ThemePreference;
  isAuto: boolean;
  effectIntensity: number;
  seasonNote: string;
  colorMode: ColorMode;
  setThemePreference: (pref: ThemePreference) => void;
  toggleColorMode: () => void;
  setColorMode: (mode: ColorMode) => void;
  allThemes: SeasonThemeConfig[];
}

const SeasonThemeContext = createContext<SeasonThemeContextValue | null>(null);

export function SeasonThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("auto");
  const [colorMode, setColorModeState] = useState<ColorMode>("dark");
  const [detected, setDetected] = useState(() => detectSeasonFromDate(new Date()));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setDetected(detectSeasonFromDate(new Date()));

    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
      if (savedTheme === "auto" || (savedTheme && savedTheme in THEMES)) {
        setPreferenceState(savedTheme as ThemePreference);
      }

      const savedMode = localStorage.getItem(STORAGE_MODE_KEY);
      if (savedMode === "light" || savedMode === "dark") {
        setColorModeState(savedMode);
      } else if (window.matchMedia?.("(prefers-color-scheme: light)").matches) {
        setColorModeState("light");
      }
    } catch {
      // Ignore storage restrictions
    }
    setHydrated(true);
  }, []);

  const themeId: ThemeId = preference === "auto" ? detected.themeId : preference;
  const theme = THEMES[themeId];
  const effectIntensity =
    preference === "auto" ? detected.effectIntensity : theme.ambientIntensityDefault;
  const seasonNote =
    preference === "auto" ? detected.seasonNote : `${theme.shortName} Mode`;

  // Sync CSS custom properties & dark class smoothly
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (colorMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.style.setProperty("--theme-primary", theme.palette.primary);
    root.style.setProperty("--theme-secondary", theme.palette.secondary);
    root.style.setProperty("--theme-accent", theme.palette.accent);
    root.style.setProperty("--theme-glow", theme.palette.glow);
    root.style.setProperty("--font-theme-display", theme.fontFamily);
  }, [colorMode, theme, hydrated]);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
    if (pref === "auto") {
      setDetected(detectSeasonFromDate(new Date()));
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, pref);
    } catch {
      // Ignore
    }
  }, []);

  const setColorMode = useCallback((mode: ColorMode) => {
    setColorModeState(mode);
    try {
      localStorage.setItem(STORAGE_MODE_KEY, mode);
    } catch {
      // Ignore
    }
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorModeState((prev) => {
      const next: ColorMode = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_MODE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const value = useMemo<SeasonThemeContextValue>(
    () => ({
      theme,
      themeId,
      preference,
      isAuto: preference === "auto",
      effectIntensity,
      seasonNote,
      colorMode,
      setThemePreference,
      toggleColorMode,
      setColorMode,
      allThemes: THEME_LIST,
    }),
    [
      theme,
      themeId,
      preference,
      effectIntensity,
      seasonNote,
      colorMode,
      setThemePreference,
      toggleColorMode,
      setColorMode,
    ]
  );

  return (
    <SeasonThemeContext.Provider value={value}>
      {children}
    </SeasonThemeContext.Provider>
  );
}

export function useSeasonTheme() {
  const ctx = useContext(SeasonThemeContext);
  if (!ctx) {
    throw new Error("useSeasonTheme must be used within a SeasonThemeProvider");
  }
  return ctx;
}
