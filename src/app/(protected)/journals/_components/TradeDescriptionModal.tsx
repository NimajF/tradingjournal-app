"use client";

import { useEffect, useState, useId, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useTradeEditor } from "@/lib/hooks/useTradeEditor";
import { useDialog } from "@/lib/hooks/useDialog";
import Link from "next/link";
import { Trade, TradeRow, TradeKind, Direction } from "@/lib/types/trade";
import { useTradeNotes } from "@/lib/hooks/useTradeNotes";
import { type RichTextEditorHandle } from "@/app/components/RichTextEditor";
import SaveButton from "@/app/components/SaveButton";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import StyledSelect, {
  DIRECTION_OPTIONS,
  TRADE_KIND_OPTIONS,
} from "@/app/components/StyledSelect";
import TradeAnalysisCard from "./TradeAnalysisCard";
import NumberDraftInput from "@/app/components/NumberDraftInput";
import { toNumber } from "@/lib/utils/trade";
import { ENTER, EXIT } from "@/app/components/Modal";
import { Maximize2, X } from "lucide-react";

const cardCls =
  "panel bg-surface-overlay dark:bg-(--view) flex min-w-0 flex-col rounded-xl border border-border elevated-xl";
const sectionCls = "border-t border-border-muted px-4 py-3.5";
const fieldCls =
  "h-8 w-full rounded-md border border-(--field-border) bg-(--field-bg) px-2.5 text-[13px] transition-colors duration-100 placeholder:text-subtle-fg hover:border-(--field-border-hover)";
// Room on the right for the currency code
const numberCls = `${fieldCls} pr-12 font-mono tabular-nums`;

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

// Shows the currency inside the field, after the number
function WithCurrency({
  currency,
  children,
}: {
  currency: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-[11px] text-subtle-fg"
      >
        {currency}
      </span>
    </div>
  );
}

// Opens right away, the editor mounts once the notes are here
export default function TradeDescriptionModal({
  trade,
  onClose,
}: {
  trade: TradeRow;
  onClose: () => void;
}) {
  const notes = useTradeNotes(trade.id);
  const titleId = useId();
  // The editor reports it up, closing has to ask first when there are changes
  const [isDirty, setIsDirty] = useState(false);

  const requestClose = () => {
    if (isDirty && !window.confirm("Discard unsaved changes?")) return;
    onClose();
  };

  return (
    <TradeModalFrame titleId={titleId} onRequestClose={requestClose}>
      {notes.status === "ready" ? (
        <TradeModalContent
          trade={{ ...trade, notes: notes.notes }}
          titleId={titleId}
          onRequestClose={requestClose}
          onDirtyChange={setIsDirty}
        />
      ) : (
        <TradeModalSkeleton
          symbol={trade.symbol}
          titleId={titleId}
          failed={notes.status === "error"}
          onRetry={notes.retry}
          onClose={onClose}
        />
      )}
    </TradeModalFrame>
  );
}

// Stays mounted while the content swaps, so the entrance plays once and focus stays put
function TradeModalFrame({
  titleId,
  onRequestClose,
  children,
}: {
  titleId: string;
  onRequestClose: () => void;
  children: ReactNode;
}) {
  const layoutRef = useRef<HTMLDivElement>(null);
  useDialog(onRequestClose, layoutRef);
  useEffect(() => {
    layoutRef.current?.focus();
  }, []);

  return (
    <div
      role="dialog"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget || e.target === layoutRef.current)
          onRequestClose();
      }}
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto p-3 sm:p-4 md:items-center md:overflow-hidden"
    >
      {/* The overlay is a sibling and not the parent, otherwise the cards'
          blur would only see the overlay (see Modal.tsx). */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: EXIT }}
        transition={ENTER}
        className="backdrop-veil pointer-events-none fixed inset-0 bg-overlay"
      />

      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.985, transition: EXIT }}
        transition={ENTER}
        ref={layoutRef}
        tabIndex={-1}
        className="relative flex h-fit w-full max-w-5xl flex-col gap-3 outline-none md:h-full md:max-h-208 md:flex-row md:items-start"
      >
        {children}
      </motion.div>
    </div>
  );
}

// Same two cards as the real modal, so nothing jumps when the notes arrive
function TradeModalSkeleton({
  symbol,
  titleId,
  failed,
  onRetry,
  onClose,
}: {
  symbol: string;
  titleId: string;
  failed: boolean;
  onRetry: () => void;
  onClose: () => void;
}) {
  const block = "rounded-md bg-hover motion-safe:animate-pulse";
  return (
    <>
      <aside className={`${cardCls} shrink-0 md:w-80`}>
        <div className="flex h-13 shrink-0 items-center justify-between gap-3 pl-4 pr-2.5">
          <h2
            id={titleId}
            className="truncate text-[15px] font-semibold text-foreground"
          >
            {symbol}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-icon"
            title="Close"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        {/* Same sections, labels and field heights as the real panel, so it doesn't grow when the notes arrive */}
        <div className={`${sectionCls} grid grid-cols-2 gap-x-3 gap-y-3`}>
          <div className="col-span-2">
            <Field label="Title">
              <div data-slot="field-skeleton" className={`h-8 ${block}`} />
            </Field>
            <Field label="Date">
              <div data-slot="field-skeleton" className={`h-8 ${block}`} />
            </Field>
          </div>
          <Field label="Direction">
            <div data-slot="field-skeleton" className={`h-8 ${block}`} />
          </Field>
          <Field label="Type">
            <div data-slot="field-skeleton" className={`h-8 ${block}`} />
          </Field>
        </div>
        <div className={`${sectionCls} grid grid-cols-2 gap-x-3 gap-y-3`}>
          {["Entry", "Exit", "Size", "P&L"].map((label) => (
            <Field key={label} label={label}>
              <div data-slot="field-skeleton" className={`h-8 ${block}`} />
            </Field>
          ))}
        </div>
        <div className={sectionCls}>
          <div className={`h-7 ${block}`} />
        </div>
      </aside>
      {/* Header, body and footer like TradeAnalysisCard, so the text starts where the editor will */}
      <div
        role="status"
        className={`${cardCls} min-h-[60dvh] flex-1 self-stretch md:min-h-0`}
      >
        <div className="flex h-13 shrink-0 items-center border-b border-border-muted px-4">
          <span className="text-[15px] font-semibold text-foreground">
            Analysis
          </span>
        </div>
        <div className="flex flex-1 flex-col px-6 py-5 md:px-8 md:py-6">
          {failed ? (
            <div className="m-auto grid justify-items-center gap-2 text-center">
              <p className="text-sm text-muted-fg">
                Couldn&apos;t load the analysis.
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="btn btn-muted btn-xs"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              <span className="sr-only">Loading analysis</span>
              <div className={`h-5 w-1/3 ${block}`} />
              <div className={`h-4 w-full ${block}`} />
              <div className={`h-4 w-5/6 ${block}`} />
            </div>
          )}
        </div>
        <div className="h-10 shrink-0 border-t border-border-muted" />
      </div>
    </>
  );
}

// The modal as it was. It mounts with the notes already loaded
function TradeModalContent({
  trade,
  titleId,
  onRequestClose,
  onDirtyChange,
}: {
  trade: Trade;
  titleId: string;
  onRequestClose: () => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const {
    tradeFormData,
    setTradeFormData,
    notes,
    setNotes,
    registerPendingImage,
    adoptEditorNotes,
    handleSaveTrade,
    status,
    isDirty,
  } = useTradeEditor(trade);

  const richTextEditorRef = useRef<RichTextEditorHandle>(null);

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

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
    <>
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
              onClick={onRequestClose}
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
                    title: e.target.value.trim() === "" ? null : e.target.value,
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
            <input
              type="number"
              step="any"
              inputMode="decimal"
              aria-label="Entry price"
              placeholder="—"
              value={tradeFormData.entry_price ?? ""}
              onChange={(e) =>
                setTradeFormData((prev) => ({
                  ...prev,
                  entry_price: toNumber(e.target.value),
                }))
              }
              className={`${fieldCls} font-mono tabular-nums`}
            />
          </Field>
          <Field label="Exit">
            <input
              type="number"
              step="any"
              inputMode="decimal"
              aria-label="Exit price"
              placeholder="—"
              value={tradeFormData.exit_price ?? ""}
              onChange={(e) =>
                setTradeFormData((prev) => ({
                  ...prev,
                  exit_price: toNumber(e.target.value),
                }))
              }
              className={`${fieldCls} font-mono tabular-nums`}
            />
          </Field>
          <Field label="Size">
            <input
              type="number"
              step="any"
              inputMode="decimal"
              aria-label="Size"
              placeholder="—"
              value={tradeFormData.quantity ?? ""}
              onChange={(e) =>
                setTradeFormData((prev) => ({
                  ...prev,
                  quantity: toNumber(e.target.value),
                }))
              }
              className={`${fieldCls} font-mono tabular-nums`}
            />
          </Field>
          <Field label="P&L">
            <WithCurrency currency={tradeFormData.currency}>
              <NumberDraftInput
                step="0.01"
                inputMode="decimal"
                aria-label="Profit and loss"
                value={tradeFormData.profit}
                onValueChange={(v) =>
                  setTradeFormData((prev) => ({ ...prev, profit: v }))
                }
                className={`${numberCls} font-semibold ${pnlCls}`}
              />
            </WithCurrency>
          </Field>
        </div>

        <div className={sectionCls}>
          <SaveButton
            status={status}
            isDirty={isDirty}
            className="w-full"
            onSave={() => handleSaveTrade(richTextEditorRef.current)}
          />
        </div>
      </aside>

      <TradeAnalysisCard
        editorRef={richTextEditorRef}
        content={notes}
        onChange={setNotes}
        onNormalizedContent={adoptEditorNotes}
        onInsertImage={registerPendingImage}
        className="bg-surface-overlay dark:bg-view min-h-[60dvh] flex-1 self-stretch rounded-xl elevated-xl md:min-h-0"
        bodyClassName="md:min-h-0 md:overflow-y-auto"
      />
    </>
  );
}
