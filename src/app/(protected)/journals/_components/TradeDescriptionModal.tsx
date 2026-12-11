"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useTradeEditor } from "@/lib/hooks/useTradeEditor";
import { useDialog } from "@/lib/hooks/useDialog";
import Link from "next/link";
import { Trade, TradeKind, Direction } from "@/lib/types/trade";
import { type RichTextEditorHandle } from "@/app/components/RichTextEditor";
import SaveButton from "@/app/components/SaveButton";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import StyledSelect, {
  DIRECTION_OPTIONS,
  TRADE_KIND_OPTIONS,
} from "@/app/components/StyledSelect";
import { formatCurrency } from "@/lib/utils/format";
import { Maximize2, X } from "lucide-react";
import TradeAnalysisCard from "./TradeAnalysisCard";

const cardCls =
  "panel bg-surface-overlay dark:bg-(--view) flex min-w-0 flex-col rounded-xl border border-border elevated-xl";
const sectionCls = "border-t border-border-muted px-4 py-3.5";
const wellCls =
  "flex h-7.5 items-center rounded-md border border-transparent bg-(--field-bg) px-2.5 font-mono text-[13px] tabular-nums";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <span className="mb-1.5 block text-[12.5px] font-medium text-muted-fg">
        {label}
      </span>
      {children}
    </div>
  );
}

export default function TradeDescriptionModal({
  trade,
  onClose,
}: {
  trade: Trade;
  onClose: () => void;
}) {
  const {
    tradeFormData,
    setTradeFormData,
    notes,
    setNotes,
    registerPendingImage,
    handleSaveTrade,
    handleDeleteImage,
    status,
    isDirty,
  } = useTradeEditor(trade);

  const richTextEditorRef = useRef<RichTextEditorHandle>(null);
  const titleId = useId();

  const layoutRef = useRef<HTMLDivElement>(null);

  // Notes aren't autosaved, so every close path (X, Escape, backdrop) confirms first.
  const requestClose = () => {
    if (isDirty && !window.confirm("Discard unsaved changes?")) return;
    onClose();
  };
  useDialog(requestClose);
  useEffect(() => {
    layoutRef.current?.focus();
  }, []);
  const derivedResult =
    tradeFormData.profit > 0
      ? "win"
      : tradeFormData.profit < 0
        ? "loss"
        : "breakeven";

  const pnlCls =
    tradeFormData.profit > 0
      ? "text-profit"
      : tradeFormData.profit < 0
        ? "text-loss"
        : "text-foreground";

  return (
    <div
      role="dialog"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget || e.target === layoutRef.current)
          requestClose();
      }}
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto p-3 sm:p-4 md:items-center md:overflow-hidden"
    >
      {/* The overlay is a sibling and not the parent, otherwise the cards'
          blur would only see the overlay (see Modal.tsx). */}
      <div
        aria-hidden
        className="backdrop-veil pointer-events-none fixed inset-0 bg-overlay"
      />
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
        ref={layoutRef}
        tabIndex={-1}
        className="relative flex h-fit w-full max-w-5xl flex-col gap-3 outline-none md:h-full md:max-h-208 md:flex-row md:items-start"
      >
        <aside
          className={`${cardCls} form-sheet shrink-0 md:max-h-full md:w-80 md:overflow-y-auto`}
        >
          <div className="flex h-13 shrink-0 items-center justify-between gap-3 pl-4 pr-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <h2
                id={titleId}
                className="truncate text-[15px] font-semibold text-foreground"
              >
                {tradeFormData.symbol}
              </h2>
              <span className="shrink-0">
                <TradeResultBadge result={derivedResult} />
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Link
                href={`/journals/${trade.journal_id}/${trade.id}`}
                onClick={(e) => {
                  // Leaving the modal drops unsaved notes, same as closing it.
                  if (isDirty && !window.confirm("Discard unsaved changes?"))
                    e.preventDefault();
                }}
                className="btn btn-muted btn-xs"
                title="Open the full trade page"
              >
                <Maximize2 size={12} aria-hidden />
                Expand
              </Link>
              <button
                type="button"
                onClick={requestClose}
                className="btn btn-icon"
                title="Close"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className={`${sectionCls} grid grid-cols-2 gap-x-3 gap-y-3`}>
            <div className="col-span-2">
              <Field label="Title">
                <input
                  type="text"
                  maxLength={80}
                  value={tradeFormData.title ?? ""}
                  onChange={(e) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      title:
                        e.target.value.trim() === "" ? null : e.target.value,
                    }))
                  }
                  placeholder="Untitled"
                  className="h-8 w-full rounded-md border border-(--field-border) bg-(--field-bg) px-2.5 text-[13px] transition-colors duration-100 placeholder:text-subtle-fg hover:border-(--field-border-hover)"
                />
              </Field>

              <Field label="Date">
                <input
                  type="date"
                  value={tradeFormData.date}
                  onChange={(e) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      date: e.target.value,
                    }))
                  }
                  className="h-8 w-full cursor-pointer rounded-md border border-(--field-border) bg-(--field-bg) px-2.5 text-[13px] tabular-nums transition-colors duration-100 hover:border-(--field-border-hover)"
                />
              </Field>
            </div>
            <Field label="Direction">
              <StyledSelect
                value={tradeFormData.direction}
                options={DIRECTION_OPTIONS}
                onChange={(v) =>
                  setTradeFormData((prev) => ({
                    ...prev,
                    direction: v as Direction,
                  }))
                }
              />
            </Field>
            <Field label="Type">
              <StyledSelect
                value={tradeFormData.trade_type ?? "impulsive"}
                options={TRADE_KIND_OPTIONS}
                onChange={(v) =>
                  setTradeFormData((prev) => ({
                    ...prev,
                    trade_type: v as TradeKind,
                  }))
                }
              />
            </Field>
          </div>

          <div className={`${sectionCls} grid grid-cols-2 gap-x-3 gap-y-3`}>
            <Field label="Entry">
              <span className={`${wellCls} text-foreground`}>
                {formatCurrency(
                  tradeFormData.entry_price ?? 0,
                  tradeFormData.currency,
                )}
              </span>
            </Field>
            <Field label="Exit">
              <span className={`${wellCls} text-foreground`}>
                {formatCurrency(
                  tradeFormData.exit_price ?? 0,
                  tradeFormData.currency,
                )}
              </span>
            </Field>
            <Field label="Size">
              <span className={`${wellCls} text-foreground`}>
                {tradeFormData.quantity ?? "--"}
              </span>
            </Field>
            <Field label="P&L">
              <span className={`${wellCls} font-semibold ${pnlCls}`}>
                {formatCurrency(tradeFormData.profit, tradeFormData.currency)}
              </span>
            </Field>
          </div>

          <div className={sectionCls}>
            <SaveButton
              status={status}
              isDirty={isDirty}
              className="w-full"
              onSave={() =>
                handleSaveTrade(richTextEditorRef.current?.getLatestHTML())
              }
            />
          </div>
        </aside>

        <TradeAnalysisCard
          editorRef={richTextEditorRef}
          content={notes}
          onChange={setNotes}
          onInsertImage={registerPendingImage}
          onDeleteSavedImage={handleDeleteImage}
          className="bg-surface-overlay dark:bg-(--view) min-h-[60dvh] flex-1 self-stretch rounded-xl elevated-xl md:min-h-0"
          bodyClassName="md:min-h-0 md:overflow-y-auto"
        />
      </motion.div>
    </div>
  );
}
