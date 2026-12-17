/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";

const THEME_STORAGE_KEY = "nexocomanda_theme";

const ThemeContext = createContext(null);

export function applyThemeClass(theme) {
  if (typeof document === "undefined") return;
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

export function getInitialTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      return stored;
    }
    if (window.matchMedia?.("(prefers-color-scheme: dark)")?.matches) {
      return "dark";
    }
  } catch {
    // Fallback seguro para entornos sin localStorage o matchMedia
  }
  return "light";
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    const normalized = nextTheme === "dark" ? "dark" : "light";
    setThemeState(normalized);
    applyThemeClass(normalized);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignorar si el almacenamiento no está disponible
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      applyThemeClass(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignorar si el almacenamiento no está disponible
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  const [fallbackTheme, setFallbackTheme] = useState(getInitialTheme);

  if (ctx) return ctx;

  return {
    theme: fallbackTheme,
    isDark: fallbackTheme === "dark",
    setTheme: (next) => {
      const normalized = next === "dark" ? "dark" : "light";
      setFallbackTheme(normalized);
      applyThemeClass(normalized);
    },
    toggleTheme: () => {
      setFallbackTheme((prev) => {
        const next = prev === "dark" ? "light" : "dark";
        applyThemeClass(next);
        return next;
      });
    },
  };
}
