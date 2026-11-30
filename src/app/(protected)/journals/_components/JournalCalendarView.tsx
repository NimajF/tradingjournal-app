"use client";

import { useMemo, useState, useEffect } from "react";
import CalendarTradeCard from "./CalendarTradeCard";
import TradeDescriptionModal from "@/app/(protected)/journals/_components/TradeDescriptionModal";
import { Trade, TradesProps } from "@/lib/types/trade";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { getCalendarWeeks, toDateKey } from "@/lib/utils/date";
import { DAYS_EN, MONTHS_EN } from "@/lib/data/locale";

const MAX_VISIBLE = 3;

// One trade in the day popover, on a single line so a long day is easy to scan.
function DayTradeRow({
  trade,
  onClick,
}: {
  trade: Trade;
  onClick: () => void;
}) {
  const isLong = trade.direction === "long";
  const DirIcon = isLong ? ArrowUpRight : ArrowDownRight;
  const pnlTone =
    trade.profit > 0
      ? "text-profit"
      : trade.profit < 0
        ? "text-loss"
        : "text-muted-fg";
  const sign = trade.profit > 0 ? "+" : trade.profit < 0 ? "-" : "";

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors duration-150 hover:bg-hover"
    >
      <b className="min-w-0 truncate text-[12.5px] font-medium text-foreground">
        {trade.symbol.replace("USDT", "")}
      </b>
      <span className="flex shrink-0 items-center gap-0.5 text-[11.5px] text-subtle-fg">
        <DirIcon className="size-3" aria-hidden />
        {isLong ? "Long" : "Short"}
      </span>
      <span
        className={`ml-auto shrink-0 text-[12.5px] tabular-nums ${pnlTone}`}
      >
        {sign}${Math.abs(trade.profit).toFixed(2)}
      </span>
    </button>
  );
}

export default function JournalCalendarView({
  trades,
  onAddTrade,
}: {
  trades: TradesProps;
  onAddTrade: (date: string) => void;
}) {
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [openDay, setOpenDay] = useState<string | null>(null); // "YYYY-MM-DD" of the day whose trades are currently expanded, or null if none

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const weeks = useMemo(() => getCalendarWeeks(year, month), [year, month]);

  useEffect(() => {
    if (openDay === null) return; // no day is open, so no need to listen for clicks outside
    function handleClick(e: MouseEvent) {
      if (
        !(e.target as Element).closest(
          '[data-slot="day-popover"], [data-slot="day-more"]',
        )
      ) {
        setOpenDay(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenDay(null);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [openDay]);

  const tradesByDate = useMemo(() => {
    // Group trades by date (keyed by "YYYY-MM-DD") so each day can look up its trades quickly.
    // useMemo so this only runs again when the list of trades changes.
    const map = new Map<string, Trade[]>();
    for (const trade of trades) {
      const key = trade.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []); // initialize with empty array if we haven't seen this date before
      map.get(key)!.push(trade);
    }
    return map;
  }, [trades]);

  const todayKey = toDateKey(today); // "YYYY-MM-DD", to highlight today in the calendar

  return (
    <div className="flex flex-col">
      {/* Month bar and weekday row stay sticky while the weeks scroll. */}
      <div className="sticky top-0 z-10 bg-surface">
        <div className="flex h-13 items-center justify-between pl-5 pr-3">
          <h2 className="flex items-baseline gap-1.5 text-[14.5px] text-foreground">
            <span className="font-semibold">{MONTHS_EN[month]}</span>
            <span className="font-normal text-muted-fg">{year}</span>
          </h2>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              className="btn btn-icon"
              aria-label="Previous month"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              onClick={() =>
                setCurrentMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1),
                )
              }
              className="btn btn-muted btn-xs"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              className="btn btn-icon"
              aria-label="Next month"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-t border-border-muted">
          {DAYS_EN.map((day) => (
            <div
              key={day}
              className="border-b border-border-muted px-2.5 py-2 text-[11.5px] text-subtle-fg"
            >
              {day}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7">
            {week.map((day, di) => {
              const key = toDateKey(day);
              const isCurrentMonth = day.getMonth() === month; // so we can gray out days from the previous/next month
              const isToday = key === todayKey;
              const isWeekend = day.getDay() === 0 || day.getDay() === 6;
              const dayTrades = isCurrentMonth
                ? (tradesByDate.get(key) ?? [])
                : []; // only show trades for days in the current month
              const visible = dayTrades.slice(0, MAX_VISIBLE);
              const overflow = dayTrades.length - MAX_VISIBLE;

              return (
                <div
                  key={key}
                  data-slot="calendar-day"
                  className={[
                    "group relative flex min-h-27 min-w-0 flex-col gap-1 border-r border-b border-border-muted p-1.5 last:border-r-0",
                    !isCurrentMonth
                      ? "bg-surface-alt/40 pointer-events-none"
                      : "transition-colors duration-150 hover:bg-hover/50",
                    wi === weeks.length - 1 ? "border-b-0" : "",
                  ].join(" ")}
                >
                  {/* Day number */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={[
                          "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full px-1.5 text-[11.5px] tabular-nums",
                          isToday
                            ? "bg-accent text-accent-fg font-semibold"
                            : !isCurrentMonth || isWeekend
                              ? "text-subtle-fg font-normal"
                              : "text-muted-fg font-medium",
                        ].join(" ")}
                      >
                        {day.getDate()}
                      </span>
                      <button
                        data-slot="calendar-add-trade"
                        aria-label={`Add trade on ${key}`}
                        className="flex size-5.5 items-center justify-center rounded-(--radius-btn) text-muted-fg opacity-0 transition-[opacity,background-color,color] duration-150 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-hover hover:text-foreground"
                        onClick={() => {
                          onAddTrade(key);
                        }}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Trade pills */}
                  <div className="flex flex-col gap-1">
                    {visible.map((trade) => (
                      <CalendarTradeCard
                        key={trade.id}
                        trade={trade}
                        onClick={() => setSelectedTrade(trade)}
                      />
                    ))}
                    {overflow > 0 && (
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={openDay === key}
                        data-slot="day-more"
                        onClick={() => setOpenDay(openDay === key ? null : key)}
                        className="pl-1 text-[11.5px] w-full text-left text-muted-fg hover:text-foreground"
                      >
                        {overflow} more
                      </button>
                    )}
                  </div>
                  {openDay === key && (
                    // The day itself, opened: same corner, same number in the same spot, and the
                    // trades listed as rows between hairlines like the grid around it.
                    <div
                      className={[
                        "panel day-unfold z-20 overflow-hidden rounded-lg glass-menu elevated-md",
                        // On phones the cell is too narrow, so it becomes a sheet at the bottom.
                        "max-sm:fixed! max-sm:inset-x-3 max-sm:bottom-3 max-sm:animate-in max-sm:fade-in-0 max-sm:slide-in-from-bottom-2",
                        // From sm up it grows out of the cell. The last columns grow leftwards to stay on screen.
                        "sm:absolute! sm:top-0 sm:w-[max(100%,16rem)]",
                        di >= 4 ? "sm:right-0" : "sm:left-0",
                      ].join(" ")}
                      role="dialog"
                      data-slot="day-popover"
                      aria-label={`Trades on ${key}`}
                    >
                      <div className="flex items-center justify-between border-b border-border-muted p-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={[
                              "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full px-1.5 text-[11.5px] tabular-nums",
                              isToday
                                ? "bg-accent text-accent-fg font-semibold"
                                : isWeekend
                                  ? "text-subtle-fg font-normal"
                                  : "text-muted-fg font-medium",
                            ].join(" ")}
                          >
                            {day.getDate()}
                          </span>
                          <span className="text-[11.5px] text-subtle-fg">
                            {dayTrades.length} trades
                          </span>
                        </div>
                        <button
                          aria-label={`Add trade on ${key}`}
                          className="flex size-5.5 items-center justify-center rounded-(--radius-btn) text-muted-fg transition-[background-color,color] duration-150 hover:bg-hover hover:text-foreground"
                          onClick={() => {
                            onAddTrade(key);
                            setOpenDay(null);
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="flex max-h-64 flex-col divide-y divide-border-muted overflow-y-auto overscroll-contain">
                        {dayTrades.map((trade) => (
                          <DayTradeRow
                            key={trade.id}
                            trade={trade}
                            onClick={() => {
                              setSelectedTrade(trade);
                              setOpenDay(null);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {selectedTrade && (
        <TradeDescriptionModal
          trade={selectedTrade}
          onClose={() => setSelectedTrade(null)}
        />
      )}
    </div>
  );
}
