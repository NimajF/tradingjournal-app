"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  type ColorTheme,
  DEFAULT_COLOR_THEME,
  resolveColorTheme,
} from "@/lib/constants/themes";
import {
  RESULT_COLORS_KEY,
  type ResultColors,
  readResultColors,
  applyResultColors,
} from "@/lib/constants/resultColors";

type Theme = "light" | "dark";

export type { ColorTheme };

const ThemeContext = createContext({
  theme: "light" as Theme,
  toggleTheme: () => {},
  colorTheme: DEFAULT_COLOR_THEME as ColorTheme,
  setColorTheme: (_ct: ColorTheme) => {},
  resultColors: {} as ResultColors,
  setResultColors: (_next: ResultColors) => {},
  mounted: false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [colorTheme, setColorThemeState] =
    useState<ColorTheme>(DEFAULT_COLOR_THEME);
  const [resultColors, setResultColorsState] = useState<ResultColors>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme") as Theme | null;
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const initial: Theme = stored ?? (prefersDark ? "dark" : "light");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");

    const storedColor = localStorage.getItem("color-theme");
    const initialColor = resolveColorTheme(storedColor);
    setColorThemeState(initialColor);
    document.documentElement.setAttribute("data-theme", initialColor);
    setResultColorsState(readResultColors());

    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };

  const setColorTheme = (ct: ColorTheme) => {
    setColorThemeState(ct);
    localStorage.setItem("color-theme", ct);
    document.documentElement.setAttribute("data-theme", ct);
  };

  const setResultColors = (next: ResultColors) => {
    setResultColorsState(next);
    localStorage.setItem(RESULT_COLORS_KEY, JSON.stringify(next));
    applyResultColors(next);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        colorTheme,
        setColorTheme,
        resultColors,
        setResultColors,
        mounted,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
