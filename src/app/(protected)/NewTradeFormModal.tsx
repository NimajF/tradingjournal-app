"use client";

import { useState } from "react";
import Modal from "../components/Modal";
import { registerTrade } from "../actions/trade";
import { DIRECTION_OPTIONS } from "../components/StyledSelect";
import { toDateKey } from "@/lib/utils/date";
import TradeResultBadge from "../components/TradeResultBadge";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import { ArrowDown, ArrowUp, X } from "lucide-react";

type Props = {
  onClose: () => void;
  defaultDate?: string; // optional prop to pre-fill the date field in the form, expected in "YYYY-MM-DD" format
  journalId: string;
};

export default function NewTradeFormModal({
  onClose,
  defaultDate,
  journalId,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [date, setDate] = useState<string>(
    () => defaultDate ?? toDateKey(new Date()), // default to today's date if no defaultDate prop is provided
  );
  const [title, setTitle] = useState("");
  const [symbol, setSymbol] = useState("");
  const [direction, setDirection] = useState<"long" | "short">("long");
  const [profit, setProfit] = useState<number | "">("");
  const [entryPrice, setEntryPrice] = useState<number | "">("");
  const [exitPrice, setExitPrice] = useState<number | "">("");
  const [quantity, setQuantity] = useState<number | "">("");

  const pnlColor =
    profit === "" || profit === 0
      ? "text-foreground"
      : profit > 0
        ? "text-profit"
        : "text-loss";

  const result =
    profit === ""
      ? null
      : profit > 0
        ? "win"
        : profit < 0
          ? "loss"
          : "breakeven";

  const onSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const response = await registerTrade({
        date,
        title: title.trim() || null,
        symbol,
        direction,
        profit: Number(profit),
        entry_price: entryPrice === "" ? null : Number(entryPrice),
        exit_price: exitPrice === "" ? null : Number(exitPrice),
        quantity: quantity === "" ? null : Number(quantity),
        currency: "USD",
        trade_type: "clear",
        journal_id: journalId,
      });
      if (response.error) {
        setError(response.error);
        setIsSaving(false);
        return;
      }
      onClose();
    } catch {
      setError(ACTION_FAILED_MESSAGE);
      setIsSaving(false);
    }
  };

  const fieldCls =
    "w-full h-8 px-2.5 text-[13px] border rounded-md placeholder:text-subtle-fg";
  const numCls = `${fieldCls} tabular-nums`;
  const labelCls = "block text-[12.5px] font-medium text-muted-fg mb-1.5";
  const optional = (
    <span className="ml-1 font-normal text-subtle-fg">optional</span>
  );

  return (
    <Modal
      onClose={onClose}
      titleId="new-trade-title"
      maxWidth="max-w-104"
      glass={false}
    >
      <div className="form-sheet bg-foreground/2 dark:bg-sheet">
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-1">
          <div>
            <h2
              data-slot="dialog-title"
              id="new-trade-title"
              className="text-[14px] font-semibold text-foreground"
            >
              New trade
            </h2>
            <p className="text-[12.5px] text-muted-fg mt-0.5">
              Record a completed trade in your journal
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="btn btn-icon shrink-0 mt-0.5"
          >
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="px-5 py-5 space-y-3.5">
            {error && (
              <div className="px-3 py-2.5 rounded-md bg-danger/10 border border-danger/20 text-danger text-[13px]">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="nt-title" className={labelCls}>
                Title
                {optional}
              </label>
              <input
                id="nt-title"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={fieldCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
              <div>
                <label htmlFor="nt-symbol" className={labelCls}>
                  Symbol
                </label>
                <input
                  id="nt-symbol"
                  required
                  autoFocus
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder="BTCUSDT"
                  className={`${fieldCls} font-medium`}
                />
              </div>
              <div>
                <span id="nt-side" className={labelCls}>
                  Side
                </span>
                <div
                  role="group"
                  aria-labelledby="nt-side"
                  className="segmented flex h-8 w-full items-stretch dark:border-(--field-border)!"
                >
                  {DIRECTION_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={direction === opt.value}
                      onClick={() =>
                        setDirection(opt.value as "long" | "short")
                      }
                      className="segmented-item h-auto flex-1 px-0"
                    >
                      {opt.value === "long" ? (
                        <ArrowUp
                          size={12}
                          strokeWidth={2.5}
                          aria-hidden
                          className={`-mx-0.5 ${direction === "long" ? "text-accent" : ""}`}
                        />
                      ) : (
                        <ArrowDown
                          size={12}
                          strokeWidth={2.5}
                          aria-hidden
                          className={`-mx-0.5 ${direction === "short" ? "text-loss" : ""}`}
                        />
                      )}
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="nt-date" className={labelCls}>
                  Date
                </label>
                <input
                  id="nt-date"
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={fieldCls}
                />
              </div>
              <div>
                <label htmlFor="nt-pnl" className={labelCls}>
                  P&L
                </label>
                <div className="relative flex">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[12.5px] text-subtle-fg"
                  >
                    $
                  </span>
                  <input
                    id="nt-pnl"
                    required
                    type="number"
                    step="0.01"
                    value={profit === "" ? "" : profit}
                    onChange={(e) =>
                      setProfit(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    placeholder="0.00"
                    aria-describedby="nt-pnl-currency"
                    className={`${numCls} min-w-0 rounded-r-none! pl-5.5! font-medium ${pnlColor}`}
                  />
                  <span
                    id="nt-pnl-currency"
                    className="grid shrink-0 place-items-center rounded-r-md border border-l-0 border-(--field-border) bg-(--field-bg) px-2 text-[10.5px] font-medium text-muted-fg"
                  >
                    USD
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-border-muted pt-3.5 dark:border-foreground/6">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="nt-entry" className={labelCls}>
                    Entry
                    {optional}
                  </label>
                  <input
                    id="nt-entry"
                    type="number"
                    step="0.01"
                    value={entryPrice === "" ? "" : entryPrice}
                    onChange={(e) =>
                      setEntryPrice(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    className={numCls}
                  />
                </div>
                <div>
                  <label htmlFor="nt-exit" className={labelCls}>
                    Exit
                    {optional}
                  </label>
                  <input
                    id="nt-exit"
                    type="number"
                    step="0.01"
                    value={exitPrice === "" ? "" : exitPrice}
                    onChange={(e) =>
                      setExitPrice(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    className={numCls}
                  />
                </div>
                <div>
                  <label htmlFor="nt-qty" className={labelCls}>
                    Quantity
                    {optional}
                  </label>
                  <input
                    id="nt-qty"
                    type="number"
                    step="any"
                    value={quantity === "" ? "" : quantity}
                    onChange={(e) =>
                      setQuantity(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    className={numCls}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-5 pt-1 pb-5">
            {/* Always there so the footer doesn't jump, a dash until there's a P&L. */}
            <div
              aria-live="polite"
              className="mr-auto flex items-center gap-2 text-xs text-muted-fg"
            >
              Result
              {result ? (
                <TradeResultBadge result={result} />
              ) : (
                <span className="chip text-subtle-fg">
                  <span aria-hidden>—</span>
                  <span className="sr-only">none yet</span>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-muted btn-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary btn-sm"
            >
              {isSaving ? "Saving…" : "Save trade"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
