"use client";

// Demo data and small shared pieces for the landing mockups. When the app
// already has a component for something, the mockups use that one.

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { Trade } from "@/lib/types/trade";

export type DemoTrade = Pick<Trade, "id" | "date" | "symbol" | "direction" | "profit" | "result">;

// Fills the rest of the Trade fields so the app's components can render it.
export const asTrade = (t: DemoTrade): Trade => ({
  user_id: "demo",
  journal_id: "demo",
  created_at: t.date,
  title: null,
  entry_price: null,
  exit_price: null,
  quantity: null,
  currency: "USD",
  trade_type: "clear",
  notes: null,
  ...t,
});

// Trades the hero shows (week of Sep 7, 2026).
export const WEEK: DemoTrade[] = [
  { id: "spy", date: "2026-09-10", symbol: "SPY", direction: "short", profit: -80, result: "loss" },
  { id: "nvda", date: "2026-09-09", symbol: "NVDA", direction: "long", profit: 510, result: "win" },
  { id: "tsla", date: "2026-09-08", symbol: "TSLA", direction: "short", profit: 120, result: "win" },
  { id: "msft", date: "2026-09-07", symbol: "MSFT", direction: "long", profit: -30, result: "loss" },
];

// The hero adds one of these on Friday, a different one each round.
export const FRIDAY: DemoTrade[] = [
  { id: "aapl", date: "2026-09-11", symbol: "AAPL", direction: "long", profit: 240, result: "win" },
  { id: "amd", date: "2026-09-11", symbol: "AMD", direction: "short", profit: -60, result: "loss" },
  { id: "meta", date: "2026-09-11", symbol: "META", direction: "long", profit: 110, result: "win" },
];

const SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const fmtDate = (iso: string) => SHORT.format(new Date(`${iso}T12:00:00Z`));
export const money = (v: number) => `${v >= 0 ? "+" : "-"}$${Math.abs(v).toFixed(2)}`;

// Looping animations only run while the mockup is on screen and motion is allowed.
export function useAmbient<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = useReducedMotion();
  return { ref, active: inView && !reduced };
}

// Candle chart: a range under the June high, then the breakout.
// If `grown` is passed, the candles grow in one by one the first time it's seen.
export function CandleChart({ className, grown }: { className?: string; grown?: boolean }) {
  const W = 760, H = 150;
  const RANGE = [52, 47, 55, 50, 44, 51, 57, 49, 46, 53, 58, 50, 47, 54, 51, 56, 52, 57, 53, 48, 45, 51, 55, 50, 54, 57, 52, 56];
  const BREAK = [63, 68, 66, 72, 70, 77, 75, 81, 79, 86, 84, 90, 88, 95, 93, 98, 96, 101];
  const closes = [...RANGE, ...BREAK], high = 59;
  const cw = W / closes.length;
  const lo = Math.min(...closes) - 6, hi = Math.max(...closes) + 5;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  let prev = 49;
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <line x1="0" x2={W} y1={y(high)} y2={y(high)} stroke="var(--foreground)" strokeOpacity=".22" strokeDasharray="3 4" />
      <text x="10" y={y(high) - 7} fill="var(--muted-fg)" fontFamily="var(--font-geist-mono)" fontSize="11">June high</text>
      {closes.map((c, i) => {
        const top = Math.max(prev, c), bot = Math.min(prev, c);
        const col = c >= prev ? "var(--profit)" : "var(--loss)";
        const x = i * cw + cw / 2;
        prev = c;
        return (
          <g
            key={i}
            className={grown === undefined ? undefined : "lp-cd"}
            data-off={grown === false ? "" : undefined}
            style={grown === undefined ? undefined : { transitionDelay: `${i * 14}ms` }}
          >
            <line x1={x} x2={x} y1={y(top + 2.4)} y2={y(bot - 2.4)} stroke={col} />
            <rect x={x - cw * 0.3} y={y(top)} width={cw * 0.6} height={Math.max(1.5, y(bot) - y(top))} rx="1" fill={col} />
          </g>
        );
      })}
    </svg>
  );
}

// Newsletter cover chart. The random is seeded so server and client draw the same thing.
// If `drawn` is passed, the line draws itself the first time it's seen.
export function CoverChart({ uid, className, drawn }: { uid: string; className?: string; drawn?: boolean }) {
  const W = 960, H = 540, N = 72, BRK = 50;
  let s = 11;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const pts: number[] = [];
  let v = 254;
  for (let i = 0; i < N; i++) {
    const brk = i > BRK, target = brk ? 263 + (i - BRK) * 0.36 : 255;
    v += (target - v) * (brk ? 0.3 : 0.12) + (rnd() - 0.5) * (brk ? 2 : 4.4);
    if (!brk) v = Math.max(248.8, Math.min(261.3, v));
    pts.push(v);
  }
  const lo = 242, hi = 274, top = 60, bot = H - 110;
  const x = (i: number) => (i / (N - 1)) * W;
  const y = (p: number) => bot - ((p - lo) / (hi - lo)) * (bot - top);
  const line = pts.map((p, i) => `${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(" ");
  const bars = [];
  for (let i = 0; i < N; i += 2) {
    const hot = i > BRK && i < BRK + 8;
    const h = 12 + rnd() * 40 + (hot ? 30 : 0);
    bars.push(<rect key={i} x={x(i) - 4} y={H - 18 - h} width="8" height={h} rx="1.5" fill={hot ? "var(--accent)" : "var(--foreground)"} fillOpacity={hot ? 0.8 : 0.1} />);
  }
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`cg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--profit)" stopOpacity="0.32" />
          <stop offset="1" stopColor="var(--profit)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y={y(262)} width={x(BRK)} height={y(248) - y(262)} fill="var(--accent)" fillOpacity=".06" />
      <line x1="0" x2={W} y1={y(262)} y2={y(262)} stroke="var(--accent)" strokeOpacity=".65" strokeDasharray="5 6" />
      <text x="16" y={y(262) - 12} fill="var(--accent)" fontFamily="var(--font-geist-mono)" fontSize="18">262</text>
      <polygon
        points={`${line} ${W},${bot} 0,${bot}`}
        fill={`url(#cg-${uid})`}
        className={drawn === undefined ? undefined : "lp-area"}
        opacity={drawn === false ? 0 : 1}
      />
      <polyline
        points={line}
        fill="none"
        stroke="var(--profit)"
        strokeWidth="3"
        strokeLinejoin="round"
        {...(drawn === undefined
          ? {}
          : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: drawn ? 0 : 1, className: "lp-draw" })}
      />
      <circle
        cx={x(BRK + 1)}
        cy={y(pts[BRK + 1])}
        r="6"
        fill="var(--accent)"
        className={drawn === undefined ? undefined : "lp-area"}
        opacity={drawn === false ? 0 : 1}
      />
      {bars}
    </svg>
  );
}
