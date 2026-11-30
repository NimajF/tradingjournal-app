"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bold,
  Check,
  ChevronRight,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  Underline,
} from "lucide-react";
import SymbolIcon from "@/app/components/SymbolIcon";
import TradePositionBadge from "@/app/components/TradePositionBadge";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import { CandleChart, useAmbient } from "./demo";
import { TiltIn, WriteOn, useSeen } from "./motion";

const EXPO = [0.16, 1, 0.3, 1] as const;

// Loop steps. Select the text, open the menu, apply bold, close it, pause.
const BEATS = 7;

export default function AnalysisMoment() {
  const { ref, active } = useAmbient<HTMLDivElement>();
  const { ref: chartRef, seen: chartSeen } = useSeen<HTMLElement>(0.6);
  const [tick, setTick] = useState(4);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 1300);
    return () => clearInterval(id);
  }, [active]);

  const beat = tick % BEATS;
  const selected = beat >= 1 && beat <= 3;
  const menu = beat === 2 || beat === 3;
  const bold = beat >= 3;

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 md:items-end md:gap-16">
          <WriteOn
            className="lp-h2 text-[clamp(2rem,3.6vw,2.75rem)]"
            text="Write the reasoning while it's still fresh"
          />
          <p className="lp-prose md:pb-1.5">
            Every trade gets its own page, with formatted text and screenshots
            next to the P&amp;L. Months later, you&apos;ll know why you took it,
            not only how it ended.
          </p>
        </div>

        {/* Trade page mockup */}
        <TiltIn className="mt-14">
          <div ref={ref} className="lp-window" aria-hidden inert>
            <div className="lp-pane">
              <div className="flex h-11 items-center gap-1.5 border-b border-border px-5 text-[12.5px] text-muted-fg">
                Journals
                <ChevronRight size={12} className="text-subtle-fg" />
                Day Trading
                <ChevronRight size={12} className="text-subtle-fg" />
                <span className="font-medium text-foreground">AAPL</span>
              </div>

              <div className="mx-auto max-w-184 px-5 pb-9 pt-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-muted-fg">
                      <TradeResultBadge result="win" />
                      <span className="text-subtle-fg">·</span>
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <SymbolIcon symbol="AAPL" size={14} />
                        AAPL
                      </span>
                      <span className="text-subtle-fg">·</span>
                      <span>Sep 11, 2026</span>
                    </div>
                    <h3 className="mt-2 text-[28px] font-[680] leading-tight tracking-[-0.034em] text-foreground">
                      Breakout above the June high
                    </h3>
                  </div>
                  <span className="btn btn-muted btn-sm mt-1 shrink-0">
                    <Check size={14} />
                    Saved
                  </span>
                </div>

                <h4 className="mb-2.5 mt-6 text-sm font-semibold text-foreground">
                  Details
                </h4>
                <div className="grid rounded-[10px] border border-border bg-surface px-4 py-0.5 sm:grid-cols-2 sm:gap-x-8">
                  {[
                    [
                      ["Date", "Sep 11, 2026"],
                      ["Symbol", "AAPL"],
                      ["Direction", null],
                    ],
                    [
                      ["Entry", "212.40"],
                      ["Exit", "217.20"],
                      ["P&L", "+$240.00"],
                    ],
                  ].map((col, ci) => (
                    <div
                      key={ci}
                      className={ci ? "hidden sm:block" : undefined}
                    >
                      {col.map(([k, v], ri) => (
                        <div
                          key={k}
                          className={`flex h-10 items-center justify-between text-sm ${ri ? "border-t border-border-muted" : ""}`}
                        >
                          <span className="text-muted-fg">{k}</span>
                          {v === null ? (
                            <TradePositionBadge position="long" />
                          ) : (
                            <span
                              className={`font-mono font-medium tabular-nums ${k === "P&L" ? "text-profit" : "text-foreground"}`}
                            >
                              {v}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <h4 className="mb-2.5 mt-6 text-sm font-semibold text-foreground">
                  Analysis
                </h4>
                {/* TradeAnalysisCard */}
                <div className="rounded-xl border border-border bg-surface px-5 py-4.5">
                  <p className="text-[15px] leading-[1.7] text-foreground/90">
                    Broke the June high on heavy volume. Sized normally,
                    tightened the stop after the first hour and{" "}
                    <span className="relative">
                      <AnimatePresence>
                        {menu && <BubbleMenu boldOn={bold} />}
                      </AnimatePresence>
                      <span
                        className={`rounded-[2px] transition-[background-color] duration-300 ${
                          selected
                            ? "bg-[color-mix(in_srgb,var(--accent)_26%,transparent)]"
                            : ""
                        } ${bold ? "font-semibold text-foreground" : ""}`}
                      >
                        didn&apos;t chase the second leg
                      </span>
                    </span>{" "}
                    like last time.
                  </p>
                  <figure
                    ref={chartRef}
                    className="mt-4 overflow-hidden rounded-lg border border-border bg-surface-inset"
                  >
                    <CandleChart
                      className="block h-32 w-full sm:h-36"
                      grown={chartSeen}
                    />
                  </figure>
                </div>
              </div>
            </div>
          </div>
        </TiltIn>
      </div>
    </section>
  );
}

// Copy of the RichTextEditor bubble menu, shown over the selected text.
function BubbleMenu({ boldOn }: { boldOn: boolean }) {
  const btn = (on: boolean) =>
    `rounded p-1 ${on ? "bg-surface-alt text-foreground" : "text-subtle-fg"}`;
  const sep = <span className="mx-1.5 h-4 w-px bg-border" />;
  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.25, ease: EXPO }}
      className="absolute bottom-full left-0 mb-2 flex w-max items-center gap-0.5 rounded-xl border border-border bg-surface px-1.5 py-1 shadow-(--shadow-lg)"
    >
      <span className={btn(false)}>
        <Heading2 size={14} />
      </span>
      <span className={btn(false)}>
        <Heading3 size={14} />
      </span>
      {sep}
      <span className={btn(boldOn)}>
        <Bold size={14} />
      </span>
      <span className={btn(false)}>
        <Italic size={14} />
      </span>
      <span className={btn(false)}>
        <Underline size={14} />
      </span>
      {sep}
      <span className={btn(false)}>
        <Link2 size={14} />
      </span>
      <span className={btn(false)}>
        <Highlighter size={14} />
      </span>
    </motion.span>
  );
}
