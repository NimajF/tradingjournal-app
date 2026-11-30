"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Star } from "lucide-react";
import SymbolIcon from "@/app/components/SymbolIcon";
import TradePositionBadge from "@/app/components/TradePositionBadge";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import CalendarTradeCard from "@/app/(protected)/journals/_components/CalendarTradeCard";
import {
  FRIDAY,
  WEEK,
  asTrade,
  fmtDate,
  money,
  useAmbient,
  type DemoTrade,
} from "./demo";

const EXPO = [0.16, 1, 0.3, 1] as const;
// On phones the table hides Date and Side, same as in the app.
const COLS =
  "grid grid-cols-[minmax(0,1fr)_6rem_4rem] items-center gap-2 px-4 sm:grid-cols-[7.25rem_minmax(0,1fr)_5.25rem_6rem_4rem]";

// Mockup of the journal page. Each round a Friday trade gets added to the
// table, the stats and the calendar.
export default function HeroApp() {
  const { ref, active } = useAmbient<HTMLDivElement>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 2200);
    return () => clearInterval(id);
  }, [active]);

  // 4 steps per round. Empty, trade added (highlighted), normal, pause.
  const phase = tick % 4;
  const friday: DemoTrade | null =
    phase === 0 && tick > 0
      ? null
      : FRIDAY[Math.floor(tick / 4) % FRIDAY.length];
  const fresh = phase === 1;

  const rows = friday ? [friday, ...WEEK] : WEEK;
  const trades = 142 + (friday ? 1 : 0);
  const wins = 82 + (friday?.result === "win" ? 1 : 0);
  const losses = 60 + (friday?.result === "loss" ? 1 : 0);
  const pnl = 4210 + (friday?.profit ?? 0);

  return (
    <div ref={ref} className="relative" aria-hidden inert>
      <div className="lp-window">
        <div className="lp-pane">
          <div className="flex h-11 items-center gap-1.5 border-b border-border px-5 text-[12.5px] text-muted-fg">
            Journals
            <ChevronRight size={12} className="text-subtle-fg" />
            <span className="font-medium text-foreground">Day Trading</span>
          </div>

          <div className="px-5 pb-2 pt-5">
            <div className="flex items-center gap-2">
              <h3 className="text-[24px] font-[680] leading-tight tracking-[-0.034em] text-foreground">
                Day Trading
              </h3>
              <span className="chip">Active</span>
              <Star size={14} className="fill-accent text-accent" />
            </div>
            <p className="mt-1 text-[13px] text-muted-fg">
              Intraday setups on US equities. Three trades a session, max.
            </p>

            {/* StatsSection */}
            <dl className="mt-4 grid grid-cols-3 rounded-2xl border border-border bg-surface">
              <div className="px-3.5 py-3 sm:px-4.5 sm:py-3.5">
                <dt className="text-[12px] text-muted-fg">Trades</dt>
                <dd className="mt-1.5 flex items-baseline gap-2">
                  <Num
                    value={trades}
                    className="text-lg sm:text-[21px] font-semibold tracking-tight text-foreground"
                  />
                  <span className="hidden text-[12px] text-muted-fg sm:inline">
                    this year
                  </span>
                </dd>
              </div>
              <div className="border-l border-border-muted px-3.5 py-3 sm:px-4.5 sm:py-3.5">
                <dt className="text-[12px] text-muted-fg">Win rate</dt>
                <dd className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-lg sm:text-[21px] font-semibold tracking-tight text-foreground [font-variant-numeric:tabular-nums]">
                    <Num value={Math.round((wins / trades) * 100)} />
                    <span className="figure-affix">%</span>
                  </span>
                  <span className="hidden text-[12px] [font-variant-numeric:tabular-nums] text-muted-fg sm:inline">
                    <span className="text-profit">{wins}W</span> ·{" "}
                    <span className="text-loss">{losses}L</span>
                  </span>
                </dd>
              </div>
              <div className="border-l border-border-muted px-3.5 py-3 sm:px-4.5 sm:py-3.5">
                <dt className="text-[12px] text-muted-fg">Net P&amp;L</dt>
                <dd className="mt-1.5 text-lg sm:text-[21px] font-semibold tracking-tight text-foreground [font-variant-numeric:tabular-nums]">
                  <span className="text-profit">+</span>
                  <span className="figure-affix">$</span>
                  <Num value={pnl} format={(n) => n.toLocaleString("en-US")} />
                  <span className="figure-affix">.00</span>
                </dd>
              </div>
            </dl>

            {/* Trades table */}
            <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-surface">
              <div className="flex h-11 items-center gap-2 border-b border-border-muted px-4 text-[13px] font-semibold text-foreground">
                Trades
                <span className="chip font-mono tabular-nums">{trades}</span>
              </div>
              <div
                className={`${COLS} h-9 border-b border-border-muted text-[12px] font-medium text-muted-fg`}
              >
                <span className="hidden sm:block">Date</span>
                <span>Symbol</span>
                <span className="hidden sm:block">Side</span>
                <span className="text-right">P&amp;L</span>
                <span className="text-right">Result</span>
              </div>
              <div className="lp-fade-bottom h-48 overflow-hidden">
                <AnimatePresence initial={false}>
                  {rows.map((t, i) => (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 48 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.5, ease: EXPO }}
                      className={`${COLS} overflow-hidden transition-colors duration-700 ${
                        t === friday && fresh
                          ? "bg-selected"
                          : i % 2
                            ? "bg-[color-mix(in_srgb,var(--foreground)_2.5%,transparent)]"
                            : ""
                      }`}
                    >
                      <span className="hidden font-mono text-[12.5px] tabular-nums text-muted-fg sm:block">
                        {fmtDate(t.date)}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] font-medium text-foreground">
                        <SymbolIcon symbol={t.symbol} size={15} />
                        {t.symbol}
                      </span>
                      <span className="hidden sm:block">
                        <TradePositionBadge position={t.direction} />
                      </span>
                      <span
                        className={`text-right font-mono text-[13px] font-medium tabular-nums ${t.profit >= 0 ? "text-profit" : "text-loss"}`}
                      >
                        {money(t.profit)}
                      </span>
                      <span className="text-right">
                        <TradeResultBadge result={t.result} />
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      <HeroCalendar friday={friday} />
    </div>
  );
}

// One week of the calendar view, using the real CalendarTradeCard.
function HeroCalendar({ friday }: { friday: DemoTrade | null }) {
  const days = [
    { dow: "Mon", n: 7, t: WEEK[3] },
    { dow: "Tue", n: 8, t: WEEK[2] },
    { dow: "Wed", n: 9, t: WEEK[1] },
    { dow: "Thu", n: 10, t: WEEK[0] },
    { dow: "Fri", n: 11, t: friday, today: true },
  ];
  return (
    <div className="absolute -bottom-28 -left-14 hidden w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_30px_60px_-24px_rgb(0_0_0/0.8)] lg:block">
      <p className="flex h-11 items-baseline gap-1.5 px-4 text-[14px] leading-11 text-foreground">
        <span className="font-semibold">September</span>
        <span className="text-muted-fg">2026</span>
      </p>
      <div className="grid grid-cols-5 border-t border-border-muted">
        {days.map((d) => (
          <span
            key={d.dow}
            className="border-b border-border-muted px-2.5 py-2 text-[11.5px] text-subtle-fg"
          >
            {d.dow}
          </span>
        ))}
        {days.map((d) => (
          <div
            key={d.n}
            className="flex min-h-24 min-w-0 flex-col gap-1 border-r border-border-muted p-1.5 last:border-r-0"
          >
            <span
              className={`inline-flex h-5.5 min-w-5.5 items-center justify-center self-start rounded-full px-1.5 text-[11.5px] tabular-nums ${
                d.today
                  ? "bg-accent font-semibold text-accent-fg"
                  : "font-medium text-muted-fg"
              }`}
            >
              {d.n}
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              {d.t && (
                <motion.div
                  key={d.t.id}
                  initial={{ opacity: 0, y: -8, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: EXPO }}
                >
                  <CalendarTradeCard trade={asTrade(d.t)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

// Number that animates up/down when it changes.
function Num({
  value,
  className,
  format = String,
}: {
  value: number;
  className?: string;
  format?: (n: number) => string;
}) {
  return (
    <span
      className={`relative inline-flex overflow-hidden [font-variant-numeric:tabular-nums] ${className ?? ""}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "-70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "70%", opacity: 0 }}
          transition={{ duration: 0.35, ease: EXPO }}
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
