import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { TradeRow } from "@/lib/types/trade";
import { prefetchTradeNotes } from "@/lib/hooks/useTradeNotes";

export default function CalendarTradeCard({
  trade,
  onClick,
}: {
  trade: TradeRow;
  onClick?: () => void;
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
      data-slot="calendar-trade-card"
      onClick={onClick}
      onPointerDown={() => prefetchTradeNotes(trade.id)}
      className="flex w-full min-w-0 flex-col gap-0.5 rounded-xs border border-border bg-surface-alt px-2 py-1.5 text-left transition-colors duration-150 hover:border-border-base hover:bg-selected"
    >
      <span className="flex min-w-0 items-baseline justify-between gap-1.5 text-[12px]">
        <b className="truncate font-medium text-foreground">
          {trade.symbol.replace("USDT", "")}
        </b>
        <span className={`shrink-0 tabular-nums ${pnlTone}`}>
          {sign}${Math.abs(trade.profit).toFixed(2)}
        </span>
      </span>
      <span className="flex items-center gap-0.5 text-[11px] text-subtle-fg">
        <DirIcon className="size-3" aria-hidden />
        {isLong ? "Long" : "Short"}
      </span>
    </button>
  );
}
