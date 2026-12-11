"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Newspaper,
  Notebook,
  Plus,
  Settings,
} from "lucide-react";
import SymbolIcon from "@/app/components/SymbolIcon";
import { BrandGlyph } from "@/app/components/Layout/BrandMark";
import { rise } from "./rise";
import { FRIDAY, WEEK, money, useAmbient, type DemoTrade } from "./demo";

const EXPO = [0.16, 1, 0.3, 1] as const;
const ROW = 40;
const COLS =
  "grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_5.5rem]";

const DAY = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const fmtDay = (iso: string) => DAY.format(new Date(`${iso}T12:00:00Z`));

export default function HeroApp() {
  const { ref, active } = useAmbient<HTMLDivElement>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 2200);
    return () => clearInterval(id);
  }, [active]);

  // 4 steps per round. The button gets pressed at the end of the empty step,
  // then the trade lands highlighted, stays, and a pause.
  const phase = tick % 4;
  const friday: DemoTrade | null =
    phase === 0 ? null : FRIDAY[Math.floor(tick / 4) % FRIDAY.length];
  const fresh = phase === 1;
  const pressing = phase === 0 && active;
  const p = useCountUp(0.7, 1100);

  const rows = friday ? [friday, ...WEEK] : WEEK;
  const trades = 142 + (friday ? 1 : 0);
  const wins = 82 + (friday?.result === "win" ? 1 : 0);
  const pnl = 4210 + (friday?.profit ?? 0);

  return (
    <div ref={ref} className="relative" aria-hidden inert>
      <div className="lp-app lp-rise-tilt flex" style={rise(0.15)}>
        <Rail />

        <div className="min-w-0 flex-1">
          <div
            className="lp-rise flex h-12 items-center gap-1.5 border-b border-border-muted pl-6 pr-3 text-[13px] text-muted-fg"
            style={rise(0.45)}
          >
            Journals
            <ChevronRight size={12} className="text-subtle-fg" />
            <span className="font-medium text-foreground">Day Trading</span>
            <span
              key={pressing ? `press-${tick}` : "idle"}
              className={`btn btn-primary btn-xs ml-auto shrink-0 ${pressing ? "lp-press" : ""}`}
            >
              <Plus size={13} strokeWidth={2.5} />
              Add trade
            </span>
          </div>

          <div className="px-6 pt-6">
            <p
              className="lp-rise text-[1.875rem] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground"
              style={rise(0.5)}
            >
              Day Trading
            </p>
            <p
              className="lp-rise mt-1 text-[13px] text-muted-fg"
              style={rise(0.55)}
            >
              Intraday setups on US equities. Three trades a session, max.
            </p>

            <dl className="lp-rise mt-6 flex gap-10" style={rise(0.62)}>
              <Figure label="Trades">
                <Fig value={trades} p={p} />
              </Figure>
              <Figure label="Win rate">
                <Fig value={Math.round((wins / trades) * 100)} p={p} />
                <span className="figure-affix ml-px">%</span>
              </Figure>
              <Figure label="Net P&L">
                <span className="text-profit">+</span>
                <span className="figure-affix">$</span>
                <Fig
                  value={pnl}
                  p={p}
                  format={(n) => n.toLocaleString("en-US")}
                />
                <span className="figure-affix">.00</span>
              </Figure>
            </dl>
          </div>

          <div className="mt-6 border-t border-border-muted px-3 pb-14 pt-2">
            <div className="overflow-hidden" style={{ height: ROW * 4 }}>
              <AnimatePresence initial={false}>
                {rows.map((t) => (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: ROW }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.5, ease: EXPO }}
                    // Backwards fill only, so no transform stays on during the layout animation.
                    style={
                      t === friday
                        ? undefined
                        : {
                            ...rise(0.8 + WEEK.indexOf(t) * 0.06),
                            animationFillMode: "backwards",
                          }
                    }
                    className={`${COLS} ${t === friday ? "" : "lp-rise"} overflow-hidden rounded-sm px-3 transition-colors duration-700 ${
                      t === friday && fresh ? "bg-selected" : ""
                    }`}
                  >
                    <span className="hidden text-[13px] text-subtle-fg [font-variant-numeric:tabular-nums] sm:block">
                      {fmtDay(t.date)}
                    </span>
                    <span className="flex min-w-0 items-center gap-2.5 text-[13px]">
                      <SymbolIcon symbol={t.symbol} size={16} />
                      <span className="truncate font-medium text-foreground">
                        {t.symbol}
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted-fg">
                        {t.direction === "long" ? (
                          <ArrowUp
                            size={12}
                            strokeWidth={2}
                            className="text-subtle-fg"
                          />
                        ) : (
                          <ArrowDown
                            size={12}
                            strokeWidth={2}
                            className="text-subtle-fg"
                          />
                        )}
                        {t.direction === "long" ? "Long" : "Short"}
                      </span>
                    </span>
                    <span
                      className={`text-right font-mono text-[13px] tabular-nums ${t.profit >= 0 ? "text-profit" : "text-loss"}`}
                    >
                      {money(t.profit)}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <Week friday={friday} />
    </div>
  );
}

function Rail() {
  const items = [
    { Icon: Notebook, on: true },
    { Icon: Newspaper, on: false },
    { Icon: Settings, on: false },
  ];
  return (
    <div className="hidden w-13 shrink-0 flex-col items-center border-r border-border-muted sm:flex">
      <span
        className="lp-rise flex h-12 items-center text-foreground"
        style={rise(0.35)}
      >
        <BrandGlyph size={18} />
      </span>
      <div className="mt-2 flex flex-col gap-1">
        {items.map(({ Icon, on }, i) => (
          <span
            key={i}
            style={rise(0.4 + i * 0.05)}
            className={`lp-rise flex size-8 items-center justify-center rounded-sm ${
              on ? "bg-selected text-foreground" : "text-subtle-fg"
            }`}
          >
            <Icon size={16} strokeWidth={1.5} />
          </span>
        ))}
      </div>
    </div>
  );
}

function Figure({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-[12px] text-muted-fg">{label}</dt>
      <dd className="mt-1 text-[1.375rem] font-semibold leading-none tracking-tight text-foreground [font-variant-numeric:tabular-nums]">
        {children}
      </dd>
    </div>
  );
}

function Week({ friday }: { friday: DemoTrade | null }) {
  const days = [
    { dow: "Mon", n: 7, t: WEEK[3] },
    { dow: "Tue", n: 8, t: WEEK[2] },
    { dow: "Wed", n: 9, t: WEEK[1] },
    { dow: "Thu", n: 10, t: WEEK[0] },
    { dow: "Fri", n: 11, t: friday, today: true },
  ];
  const total = days.reduce((s, d) => s + (d.t?.profit ?? 0), 0);

  return (
    <div
      style={rise(1.0)}
      className="lp-week lp-rise-float absolute -bottom-20 -left-10 hidden w-104 lg:block"
    >
      <div className="flex h-9 items-center justify-between px-2.5">
        <span className="text-[13px] font-medium text-foreground">
          Week of Sep 7
        </span>
        <span
          className={`font-mono text-[12px] tabular-nums ${total >= 0 ? "text-profit" : "text-loss"}`}
        >
          <Num value={total} format={money} />
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {days.map((d) => (
          <div
            key={d.n}
            className="lp-day flex h-20 min-w-0 flex-col px-2 py-2"
          >
            <span className="flex items-center justify-between text-[11px] text-subtle-fg">
              {d.dow}
              <span
                className={`inline-flex size-4.5 items-center justify-center rounded-full [font-variant-numeric:tabular-nums] ${
                  d.today ? "bg-accent font-medium text-accent-fg" : ""
                }`}
              >
                {d.n}
              </span>
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              {d.t && (
                <motion.div
                  key={d.t.id}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EXPO }}
                  className="mt-auto"
                >
                  <div
                    className={d.today ? undefined : "lp-rise"}
                    style={
                      d.today ? undefined : rise(1.3 + (d.n - 7) * 0.08, -6)
                    }
                  >
                    <p className="truncate text-[12px] font-medium text-foreground">
                      {d.t.symbol}
                    </p>
                    <p
                      className={`font-mono text-[11px] tabular-nums ${d.t.profit >= 0 ? "text-profit" : "text-loss"}`}
                    >
                      {money(d.t.profit)}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

function Num({
  value,
  format = String,
}: {
  value: number;
  format?: (n: number) => string;
}) {
  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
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

function Fig({
  value,
  p,
  format = String,
}: {
  value: number;
  p: number;
  format?: (n: number) => string;
}) {
  if (p < 1) return <span>{format(Math.round(value * p))}</span>;
  return <Num value={value} format={format} />;
}

// Eased 0 to 1, starting `delay` seconds after the first paint, same clock
// as the CSS entrance. With reduced motion it's 1 right away.
function useCountUp(delay: number, duration: number) {
  const reduced = useReducedMotion();
  const [p, setP] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const paint =
      performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
    const start = Math.max(performance.now(), paint + delay * 1000);
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / duration));
      setP(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduced, delay, duration]);

  return reduced ? 1 : p;
}
