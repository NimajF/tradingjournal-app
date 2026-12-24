import type { CSSProperties } from "react";

// Delay (seconds) and starting offset (px) for the .lp-rise entrance in
// landing.css. Plain module so the server components can use it too.
export const rise = (delay: number, y?: number): CSSProperties =>
  ({ "--d": `${delay}s`, ...(y === undefined ? {} : { "--y": `${y}px` }) }) as CSSProperties;
