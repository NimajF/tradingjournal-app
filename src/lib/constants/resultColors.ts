// The user's own custom win and loss colors. Light and dark are saved apart because a
// color that reads well on one can disappear on the other.
export const RESULT_COLORS_KEY = "result-colors";

type Mode = "light" | "dark";
type Kind = "profit" | "loss";
export type ResultColors = Partial<Record<Mode, Partial<Record<Kind, string>>>>;

export function readResultColors(): ResultColors {
  try {
    return JSON.parse(localStorage.getItem(RESULT_COLORS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

// globals.css picks the light or dark variable, so toggling the mode needs no JS
export function applyResultColors(colors: ResultColors) {
  const { style } = document.documentElement;
  for (const mode of ["light", "dark"] as const) {
    for (const kind of ["profit", "loss"] as const) {
      const value = colors[mode]?.[kind];
      const name = `--user-${kind}-${mode}`;
      if (value) style.setProperty(name, value);
      else style.removeProperty(name); // back to the theme color
    }
  }
}

// Suggested colors. Split by mode because a white one would vanish on light
export const COLOR_PRESETS = {
  dark: {
    profit: ["#A8E78C", "#75D291", "#4BD3C0", "#6EA8FE", "#E8B44C", "#EDEDEF"],
    loss: ["#C493E8", "#EC7385", "#EF7CAC", "#E8B44C", "#A1A1A6", "#EDEDEF"],
  },
  light: {
    profit: ["#357426", "#15795A", "#0F766E", "#1D4ED8", "#8A5A00", "#1D1C20"],
    loss: ["#833EA7", "#C9372C", "#B0246B", "#8A5A00", "#6B6A70", "#1D1C20"],
  },
};
