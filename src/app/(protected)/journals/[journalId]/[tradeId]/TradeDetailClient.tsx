"use client";

import { useRef } from "react";
import { useTradeEditor } from "@/lib/hooks/useTradeEditor";
import { Trade, TradeKind, Direction } from "@/lib/types/trade";
import { type RichTextEditorHandle } from "@/app/components/RichTextEditor";
import TradeAnalysisCard from "../../_components/TradeAnalysisCard";
import SaveButton from "@/app/components/SaveButton";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import { getTradeDisplayTitle } from "@/lib/utils/trade";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import StyledSelect, {
  DIRECTION_OPTIONS,
  TRADE_KIND_OPTIONS,
} from "@/app/components/StyledSelect";
import SymbolIcon from "@/app/components/SymbolIcon";

type TradeDetailClientProps = {
  tradeData: Trade;
  journalId: string;
  journalName: string;
};

// Values look like plain text, not boxed inputs. The `!` overrides the
// global field styles in globals.css.
const rowValueCls =
  "w-28 bg-transparent! border-0! text-right text-sm font-medium text-foreground outline-none focus:text-accent rounded px-0.5 transition-colors duration-100";
const rowValueMono = `${rowValueCls} font-mono tabular-nums`;
const rowValueDate = rowValueMono.replace("w-28", "w-38");

function formatDisplayDate(dateStr: string) {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    // Fixed height instead of padding, because select rows are taller than
    // input rows and both columns have to line up.
    <div className="flex h-11 items-center justify-between gap-3">
      <span className="text-sm text-muted-fg">{label}</span>
      {children}
    </div>
  );
}

export default function TradeDetailClient({
  tradeData,
  journalId,
  journalName,
}: TradeDetailClientProps) {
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
  } = useTradeEditor(tradeData);

  useSetBreadcrumbs([
    { label: journalName, href: `/journals/${journalId}` },
    { label: getTradeDisplayTitle(tradeFormData) },
  ]);

  const derivedResult =
    tradeFormData.profit > 0
      ? "win"
      : tradeFormData.profit < 0
        ? "loss"
        : "breakeven";

  // P&L gets color but keeps the same size as the other rows, so it doesn't
  // take over the page.
  const pnlColorClass =
    derivedResult === "win"
      ? "text-profit"
      : derivedResult === "loss"
        ? "text-loss"
        : "text-foreground";

  const richTextEditorRef = useRef<RichTextEditorHandle>(null);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Page header, same layout as the journal page */}
      <div className="shrink-0 sm:px-8 pt-6 md:pt-8 pb-4">
        <div className="mx-auto max-w-3xl flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
              <TradeResultBadge result={derivedResult} />
              <span className="text-subtle-fg">·</span>
              <span className="inline-flex items-center gap-1 text-muted-fg">
                {tradeFormData.symbol && (
                  <SymbolIcon symbol={tradeFormData.symbol} size={14} />
                )}
                {tradeFormData.symbol || "—"}
              </span>
              <span className="text-subtle-fg">·</span>
              <span className="text-muted-fg">
                {formatDisplayDate(tradeFormData.date)}
              </span>
            </div>
            <input
              value={tradeFormData.title ?? ""}
              onChange={(e) =>
                setTradeFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Untitled trade"
              className="text-[1.875rem]! text-foreground bg-transparent! border-none! outline-none w-full max-w-lg -ml-1.5 px-1.5 rounded-md focus:bg-surface-alt! placeholder:text-subtle-fg"
            />
          </div>

          <SaveButton
            status={status}
            isDirty={isDirty}
            onSave={() =>
              handleSaveTrade(richTextEditorRef.current?.getLatestHTML())
            }
            className="shrink-0 mt-1"
          />
        </div>
      </div>

      {/* Analysis takes the height Details leaves, so an empty note fits the
          screen without scrolling. The bottom padding goes on the inner
          column, otherwise it would overflow by itself. */}
      <div className="flex-1 min-h-0 overflow-y-auto sm:px-8">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col pb-10">
          {/* Details */}
          <section className="mb-8">
            <h2 className="mb-3 text-[13px] font-medium text-muted-fg">
              Details
            </h2>
            {/* Two columns: the setup on the left, prices and result on the right. */}
            <div className="panel rounded-lg border border-border bg-surface elevated-sm px-4 py-1 grid sm:grid-cols-2 sm:gap-x-8">
              <div className="divide-y divide-border-muted">
                <Row label="Date">
                  <input
                    type="date"
                    value={tradeFormData.date}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                    className={rowValueDate}
                  />
                </Row>

                <Row label="Symbol">
                  <input
                    type="text"
                    value={tradeFormData.symbol}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        symbol: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="Symbol"
                    className={rowValueCls}
                  />
                </Row>

                <Row label="Direction">
                  <StyledSelect
                    value={tradeFormData.direction}
                    options={DIRECTION_OPTIONS}
                    onChange={(v) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        direction: v as Direction,
                      }))
                    }
                    variant="inline"
                  />
                </Row>

                <Row label="Type">
                  <StyledSelect
                    value={tradeFormData.trade_type ?? "impulsive"}
                    options={TRADE_KIND_OPTIONS}
                    onChange={(v) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        trade_type: v as TradeKind,
                      }))
                    }
                    variant="inline"
                  />
                </Row>
              </div>

              <div className="divide-y divide-border-muted border-t border-border-muted sm:border-t-0">
                <Row label="Entry">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="—"
                    value={tradeFormData.entry_price ?? ""}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        entry_price:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className={rowValueMono}
                  />
                </Row>

                <Row label="Exit">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="—"
                    value={tradeFormData.exit_price ?? ""}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        exit_price:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className={rowValueMono}
                  />
                </Row>

                <Row label="Quantity">
                  <input
                    type="number"
                    step="any"
                    placeholder="—"
                    value={tradeFormData.quantity ?? ""}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        quantity:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className={rowValueMono}
                  />
                </Row>

                <Row label="Currency">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="USD"
                    value={tradeFormData.currency ?? ""}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        currency: e.target.value.toUpperCase(),
                      }))
                    }
                    className={`${rowValueMono} uppercase`}
                  />
                </Row>

                <Row label="P&L">
                  <input
                    type="number"
                    step="0.01"
                    value={tradeFormData.profit}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        profit:
                          e.target.value === "" ? 0 : Number(e.target.value),
                      }))
                    }
                    className={`${rowValueMono} font-semibold ${pnlColorClass}`}
                  />
                </Row>
              </div>
            </div>
          </section>

          {/* Analysis */}
          <section className="flex flex-1 flex-col">
            <h2 className="mb-3 text-[13px] font-medium text-muted-fg">
              Analysis
            </h2>
            {/* min-h-48 keeps some room to write on short screens. */}
            <TradeAnalysisCard
              editorRef={richTextEditorRef}
              content={notes}
              onChange={setNotes}
              onInsertImage={registerPendingImage}
              onDeleteSavedImage={handleDeleteImage}
              heading={false}
              className="flex-1 rounded-lg bg-surface elevated-sm"
              bodyClassName="min-h-48"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
