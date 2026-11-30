"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trade, Direction } from "@/lib/types/trade";
import { updateTrade } from "@/app/actions/trade";
import { X, Check } from "lucide-react";
import StyledSelect, { DIRECTION_OPTIONS } from "@/app/components/StyledSelect";
import SymbolIcon from "@/app/components/SymbolIcon";

type Props = {
  trade: Trade;
  onCancel: () => void;
  onSaved: () => void;
};

const inputCls =
  "w-full px-2.5 py-1.5 text-sm border border-border-base rounded bg-background text-foreground placeholder:text-subtle-fg transition-colors duration-100";

export default function TradeEditForm({ trade, onCancel, onSaved }: Props) {
  const router = useRouter();
  const [date, setDate] = useState(trade.date);
  const [symbol, setSymbol] = useState(trade.symbol);
  const [direction, setDirection] = useState<Direction>(trade.direction);
  const [profit, setProfit] = useState<number | "">(trade.profit ?? "");
  const [entryPrice, setEntryPrice] = useState<number | "">(
    trade.entry_price ?? "",
  );
  const [exitPrice, setExitPrice] = useState<number | "">(
    trade.exit_price ?? "",
  );
  const [quantity, setQuantity] = useState<number | "">(trade.quantity ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const pnlColor =
    profit === "" || profit === 0
      ? ""
      : profit > 0
        ? "text-profit"
        : "text-loss";

  const onSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    const res = await updateTrade(trade.id, {
      date,
      symbol,
      direction,
      profit: profit === "" ? undefined : Number(profit),
      entry_price: entryPrice === "" ? null : Number(entryPrice),
      exit_price: exitPrice === "" ? null : Number(exitPrice),
      quantity: quantity === "" ? null : Number(quantity),
    });

    setIsSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.refresh();
    onSaved();
  };

  return (
    <div className="panel mb-3 rounded-lg border border-accent/20 bg-background overflow-hidden elevated-sm">
      {/* Header strip */}
      <div className="bg-surface border-b border-border-muted px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground tracking-tight">
            Editing
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
            <SymbolIcon symbol={trade.symbol} size={14} />
            {trade.symbol}
          </span>
          {error && <span className="text-[11px] text-loss ml-1">{error}</span>}
        </div>
        <button type="button" onClick={onCancel} className="btn btn-icon">
          <X size={13} strokeWidth={2} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={onSubmit} className="px-4 py-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1 min-w-27.5">
            <label className="text-[11px] font-medium text-muted-fg">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-22.5">
            <label className="text-[11px] font-medium text-muted-fg">
              Symbol
            </label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              className={inputCls}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-22.5">
            <label className="text-[11px] font-medium text-muted-fg">
              Side
            </label>
            <StyledSelect
              value={direction}
              options={DIRECTION_OPTIONS}
              onChange={(v) => setDirection(v as Direction)}
              variant="field"
            />
          </div>

          <div className="flex flex-col gap-1 min-w-25">
            <label className="text-[11px] font-medium text-muted-fg">
              PnL (USD)
            </label>
            <input
              type="number"
              step="0.01"
              value={profit === "" ? "" : profit}
              onChange={(e) =>
                setProfit(e.target.value === "" ? "" : Number(e.target.value))
              }
              className={`${inputCls} font-mono tabular-nums font-medium ${pnlColor}`}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-22.5">
            <label className="text-[11px] font-medium text-subtle-fg">
              Entry
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="—"
              value={entryPrice === "" ? "" : entryPrice}
              onChange={(e) =>
                setEntryPrice(
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-22.5">
            <label className="text-[11px] font-medium text-subtle-fg">
              Exit
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="—"
              value={exitPrice === "" ? "" : exitPrice}
              onChange={(e) =>
                setExitPrice(
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>

          <div className="flex flex-col gap-1 min-w-17.5">
            <label className="text-[11px] font-medium text-subtle-fg">
              Qty
            </label>
            <input
              type="number"
              step="any"
              placeholder="—"
              value={quantity === "" ? "" : quantity}
              onChange={(e) =>
                setQuantity(e.target.value === "" ? "" : Number(e.target.value))
              }
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-1.5 ml-auto pb-0.5">
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-ghost btn-xs"
            >
              <X size={12} /> Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary btn-xs"
            >
              <Check size={12} /> {isSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
