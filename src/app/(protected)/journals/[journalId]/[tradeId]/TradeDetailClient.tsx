"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTradeEditor } from "@/lib/hooks/useTradeEditor";
import { Trade, TradeKind, Direction } from "@/lib/types/trade";
import { type RichTextEditorHandle } from "@/app/components/RichTextEditor";
import TradeAnalysisCard from "../../_components/TradeAnalysisCard";
import { Figure } from "../../_components/StatsSection";
import SaveButton from "@/app/components/SaveButton";
import { deleteTrade } from "@/app/actions/trade";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import { getTradeDisplayTitle } from "@/lib/utils/trade";
import { formatDate, formatSignedCurrency } from "@/lib/utils/format";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import DeleteTradesModal from "../../_components/DeleteTradesModal";
import StyledSelect, {
  DIRECTION_OPTIONS,
  TRADE_KIND_OPTIONS,
} from "@/app/components/StyledSelect";
import SymbolIcon from "@/app/components/SymbolIcon";
import { Trash2 } from "lucide-react";

type TradeDetailClientProps = {
  tradeData: Trade;
  journalId: string;
  journalName: string;
};

// -ml-1.5 keeps the text in line with the others while the wash pads out to the left.
const VALUE_BOX =
  "-ml-1.5 inline-flex h-6.5 items-center gap-1.5 rounded-xs px-1.5 text-[13px] text-foreground transition-colors duration-100 hover:bg-hover focus-within:bg-hover";
const VALUE_INPUT = `${VALUE_BOX} border-0 bg-transparent placeholder:text-subtle-fg focus:bg-hover`;
// size is the fallback where field-sizing isn't supported.
const NUMBER_INPUT = `${VALUE_INPUT} min-w-12 [font-variant-numeric:tabular-nums] field-sizing-content`;

const SIGN_CLASS = { win: "text-profit", loss: "text-loss", breakeven: "" };

const toNumber = (v: string) => (v === "" ? null : Number(v));

// The currency is free text and Intl throws on a code it doesn't know.
function formatPnL(value: number, currency: string) {
  try {
    return formatSignedCurrency(value, currency || "USD");
  } catch {
    return `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
  }
}

function Property({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-8 items-center">
      <label
        htmlFor={htmlFor}
        className="w-30 shrink-0 text-[13px] text-muted-fg"
      >
        {label}
      </label>
      <div className="flex min-w-0 items-center gap-1.5">{children}</div>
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

  const router = useRouter();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { profit } = tradeFormData;
  const derivedResult = profit > 0 ? "win" : profit < 0 ? "loss" : "breakeven";

  const richTextEditorRef = useRef<RichTextEditorHandle>(null);

  const handleDeleteTrade = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteTrade(tradeData.id);
      if (res.error) {
        setDeleteError(res.error);
        setIsDeleting(false);
        return;
      }
      router.replace(`/journals/${journalId}`);
      router.refresh();
    } catch {
      setDeleteError(
        "Couldn’t reach the server. Check your connection and try again.",
      );
      setIsDeleting(false);
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-3xl shrink-0 mt-2.5 pt-6 md:pt-8 pb-4">
        <div className="flex items-start justify-between gap-3">
          <input
            value={tradeFormData.title ?? ""}
            onChange={(e) =>
              setTradeFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Untitled trade"
            aria-label="Title"
            // text-[1.875rem] picks up the page title size from ui-compact.css
            className="field-bare block min-w-0 flex-1 p-0 text-[1.875rem] text-foreground placeholder:text-subtle-fg"
          />
          <div className="flex items-center gap-2 shrink-0">
            <SaveButton
              quiet
              status={status}
              isDirty={isDirty}
              onSave={() =>
                handleSaveTrade(richTextEditorRef.current?.getLatestHTML())
              }
              className="shrink-0"
            />
            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setIsConfirmingDelete(true);
              }}
              aria-label="Delete trade"
              className="btn btn-danger-ghost size-8 min-h-0! p-0!"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom padding goes on the inner column, otherwise it would overflow by itself. */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col pt-1 pb-6">
          <section aria-label="Trade details" className="flex flex-col gap-3">
            <div>
              <Property label="Date" htmlFor="trade-date">
                {/* The native date input sits on top, invisible, and opens its picker on click. */}
                <span className={`${VALUE_BOX} relative cursor-pointer`}>
                  {tradeFormData.date ? formatDate(tradeFormData.date) : "—"}
                  <input
                    id="trade-date"
                    type="date"
                    value={tradeFormData.date}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker();
                      } catch {
                        // Some browsers only open it from their own icon
                      }
                    }}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </span>
              </Property>

              <Property label="Symbol" htmlFor="trade-symbol">
                <span className={`${VALUE_BOX} cursor-text`}>
                  {tradeFormData.symbol && (
                    <SymbolIcon symbol={tradeFormData.symbol} size={14} />
                  )}
                  <input
                    id="trade-symbol"
                    type="text"
                    value={tradeFormData.symbol}
                    onChange={(e) =>
                      setTradeFormData((prev) => ({
                        ...prev,
                        symbol: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="—"
                    size={8}
                    className="field-bare h-5 min-w-[4ch] p-0 font-mono text-[12px] font-semibold text-foreground field-sizing-content placeholder:font-sans placeholder:font-normal placeholder:text-subtle-fg"
                  />
                </span>
              </Property>

              <Property label="Direction" htmlFor="trade-direction">
                <StyledSelect
                  id="trade-direction"
                  value={tradeFormData.direction}
                  options={DIRECTION_OPTIONS}
                  onChange={(v) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      direction: v as Direction,
                    }))
                  }
                  variant="property"
                />
              </Property>

              <Property label="Type" htmlFor="trade-type">
                <StyledSelect
                  id="trade-type"
                  value={tradeFormData.trade_type ?? "impulsive"}
                  options={TRADE_KIND_OPTIONS}
                  onChange={(v) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      trade_type: v as TradeKind,
                    }))
                  }
                  variant="property"
                />
              </Property>
            </div>

            <div>
              <Property label="Entry" htmlFor="trade-entry">
                <input
                  id="trade-entry"
                  type="number"
                  step="any"
                  placeholder="—"
                  value={tradeFormData.entry_price ?? ""}
                  onChange={(e) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      entry_price: toNumber(e.target.value),
                    }))
                  }
                  size={8}
                  className={NUMBER_INPUT}
                />
              </Property>

              <Property label="Exit" htmlFor="trade-exit">
                <input
                  id="trade-exit"
                  type="number"
                  step="any"
                  placeholder="—"
                  value={tradeFormData.exit_price ?? ""}
                  onChange={(e) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      exit_price: toNumber(e.target.value),
                    }))
                  }
                  size={8}
                  className={NUMBER_INPUT}
                />
              </Property>

              <Property label="Quantity" htmlFor="trade-quantity">
                <input
                  id="trade-quantity"
                  type="number"
                  step="any"
                  placeholder="—"
                  value={tradeFormData.quantity ?? ""}
                  onChange={(e) =>
                    setTradeFormData((prev) => ({
                      ...prev,
                      quantity: toNumber(e.target.value),
                    }))
                  }
                  size={8}
                  className={NUMBER_INPUT}
                />
              </Property>

              <Property label="P&L" htmlFor="trade-pnl">
                <span className={`${VALUE_BOX} cursor-text font-medium`}>
                  {/* Both in the same grid cell, the formatted copy sets the width. */}
                  <span className="grid">
                    <input
                      id="trade-pnl"
                      type="number"
                      step="0.01"
                      value={profit}
                      onChange={(e) =>
                        setTradeFormData((prev) => ({
                          ...prev,
                          profit:
                            e.target.value === "" ? 0 : Number(e.target.value),
                        }))
                      }
                      // size 1 so the input doesn't widen the cell, the copy sets it
                      size={1}
                      className="field-bare peer col-start-1 row-start-1 w-full min-w-0 p-0 text-[13px] font-medium [font-variant-numeric:tabular-nums] text-transparent focus:text-foreground"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none col-start-1 row-start-1 whitespace-nowrap [font-variant-numeric:tabular-nums] peer-focus:invisible"
                    >
                      <Figure
                        value={formatPnL(profit, tradeFormData.currency ?? "")}
                        signClass={SIGN_CLASS[derivedResult]}
                      />
                    </span>
                  </span>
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
                    aria-label="Currency"
                    size={4}
                    className="field-bare p-0 text-[13px] font-normal uppercase text-muted-fg field-sizing-content placeholder:text-subtle-fg"
                  />
                </span>
                <TradeResultBadge result={derivedResult} />
              </Property>
            </div>
          </section>

          {/* The hairline goes on a wrapper because writing-surface lights up its own border on focus. */}
          <div className="mt-6 flex flex-1 flex-col border-t border-border-muted pt-5">
            <TradeAnalysisCard
              variant="plain"
              editorRef={richTextEditorRef}
              content={notes}
              onChange={setNotes}
              onInsertImage={registerPendingImage}
              onDeleteSavedImage={handleDeleteImage}
              className="flex-1"
              bodyClassName="min-h-48"
            />
          </div>
        </div>
      </div>
      {isConfirmingDelete && (
        <DeleteTradesModal
          count={1}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={handleDeleteTrade}
          onClose={() => setIsConfirmingDelete(false)}
        />
      )}
    </div>
  );
}
