"use client";

import { useTheme } from "@/app/components/Layout/ThemeProvider";
import { Popover } from "@base-ui/react/popover";
import { COLOR_PRESETS } from "@/lib/constants/resultColors";
import { HexColorPicker, HexColorInput } from "react-colorful";
import "./resultColors.css";

// Long and short use these two colors as well
const RESULTS = [
  { kind: "profit", label: "Win", dot: "bg-profit" },
  { kind: "loss", label: "Loss", dot: "bg-loss" },
] as const;

// Takes "profit" | "loss" from the list above, so there's no second list to update
type Kind = (typeof RESULTS)[number]["kind"];

// Only mounts while the popover is open, so document is always there
function ColorPanel({ kind }: { kind: Kind }) {
  // theme is the light or dark mode, and each one keeps its own colors
  const { theme, resultColors, setResultColors } = useTheme();

  // Without a custom color, start from the one the theme is using
  const color =
    resultColors[theme]?.[kind] ??
    getComputedStyle(document.documentElement)
      .getPropertyValue(`--${kind}`)
      .trim();

  // Copies both levels so the other mode and the other color stay as they were
  const pick = (value: string) => {
    setResultColors({
      ...resultColors,
      [theme]: { ...resultColors[theme], [kind]: value },
    });
  };

  const isCustom = Boolean(resultColors[theme]?.[kind]);

  // Deletes the key instead of saving the theme color, so it keeps following
  // the theme if you switch to another one
  const reset = () => {
    const mode = { ...resultColors[theme] };
    delete mode[kind];
    setResultColors({ ...resultColors, [theme]: mode });
  };

  return (
    <div className="result-picker flex flex-col gap-3">
      <HexColorPicker color={color} onChange={pick} />

      <div className="flex justify-between">
        {COLOR_PRESETS[theme][kind].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`Use ${value}`}
            // The hex input can give lowercase, the presets are uppercase
            aria-pressed={color.toLowerCase() === value.toLowerCase()}
            onClick={() => pick(value)}
            // ring and not outline, a global rule removes the outline after a click
            className="size-6 cursor-pointer rounded-sm border border-border-base aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-surface"
            style={{ backgroundColor: value }}
          />
        ))}
      </div>

      <label className="flex items-center gap-2 text-xs text-muted-fg">
        Hex
        {/* prefixed keeps the # in the field */}
        <HexColorInput
          color={color}
          onChange={pick}
          prefixed
          spellCheck={false}
          className="h-8 w-full min-w-0 rounded-md border px-2.5 font-mono text-[13px] text-foreground"
        />
      </label>

      <button
        type="button"
        onClick={reset}
        disabled={!isCustom}
        className="btn btn-ghost btn-sm w-full justify-center"
      >
        Reset to theme
      </button>
    </div>
  );
}

export default function ResultColors() {
  return (
    <div>
      <p className="text-sm font-medium text-foreground">Result colors</p>
      <p className="mt-0.5 text-xs text-muted-fg">
        Wins, losses, long and short. Light and dark keep their own.
      </p>

      <div className="mt-3 flex gap-2">
        {RESULTS.map(({ kind, label, dot }) => (
          <Popover.Root key={kind}>
            <Popover.Trigger className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border-base bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground transition-[box-shadow,border-color] duration-150 hover:border-muted-fg data-popup-open:ring-2 data-popup-open:ring-accent data-popup-open:ring-offset-2 data-popup-open:ring-offset-view">
              <span className={`size-3 rounded-full ${dot}`} aria-hidden />
              {label}
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner sideOffset={8} align="start" className="z-60">
                <Popover.Popup
                  aria-label={`${label} color`}
                  className="panel glass-menu w-60 origin-(--transform-origin) rounded-xl border border-border p-3 elevated-lg outline-none transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none"
                >
                  <ColorPanel kind={kind} />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        ))}
      </div>
    </div>
  );
}
