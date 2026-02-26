/**
 * Theme Hook
 *
 * Manages light/dark theme state, persisting to localStorage
 * and syncing with the HTML document class for Tailwind CSS
 * dark mode support.
 */

"use client";

import { useCallback, useEffect, useState } from "react";

// TODO: Add system preference detection via matchMedia
// TODO: Consider syncing theme preference to user settings API

type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "email-manager-theme";
const DARK_CLASS = "dark";

/**
 * Return type for the useTheme hook.
 */
interface UseThemeReturn {
  /** The current active theme */
  theme: Theme;
  /** Set the theme explicitly */
  setTheme: (theme: Theme) => void;
  /** Toggle between light and dark */
  toggleTheme: () => void;
}

/**
 * Read the stored theme from localStorage, falling back to system
 * preference or "light" if unavailable.
 */
function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";

  const stored = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
  if (stored === "light" || stored === "dark") return stored;

  // TODO: Detect system preference
  // const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  // return prefersDark ? "dark" : "light";

  return "light";
}

/**
 * Apply the theme class to the <html> element.
 */
function applyThemeToDocument(theme: Theme): void {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add(DARK_CLASS);
  } else {
    root.classList.remove(DARK_CLASS);
  }
}

/**
 * Hook for reading and writing the application theme.
 * Persists to localStorage and updates the <html> class.
 */
export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  // Apply theme to document on mount and when it changes
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next = current === "light" ? "dark" : "light";
      localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { theme, setTheme, toggleTheme };
}
