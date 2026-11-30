"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createColumnHelper,
  flexRender,
  useReactTable,
  getSortedRowModel,
  getCoreRowModel,
  SortingState,
} from "@tanstack/react-table";
import TradeDescriptionModal from "@/app/(protected)/journals/_components/TradeDescriptionModal";
import DeleteTradesModal from "@/app/(protected)/journals/_components/DeleteTradesModal";
import TradePositionBadge from "@/app/components/TradePositionBadge";
import TradeResultBadge from "@/app/components/TradeResultBadge";
import SymbolIcon from "@/app/components/SymbolIcon";
import StyledSelect, {
  DIRECTION_OPTIONS,
  RESULT_OPTIONS,
} from "@/app/components/StyledSelect";
import {
  NotebookPen,
  Pencil,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  PenLine,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { Trade, Direction, TradeResult } from "@/lib/types/trade";
import { updateTrade, deleteTradesBulk } from "@/app/actions/trade";

const columnHelper = createColumnHelper<Trade>();

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${MONTHS[+m - 1]} ${+d}, ${y}`;
}

function formatPnL(profit: number): string {
  const abs = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(profit));
  if (profit > 0) return `+$${abs}`;
  if (profit < 0) return `-$${abs}`;
  return `$${abs}`;
}

const DEFAULT_COLUMN_ORDER = [
  "select",
  "date",
  "symbol",
  "direction",
  "profit",
  "result",
  "actions",
];

type TableMeta = {
  editingId: string | null;
  draft: Partial<Trade>;
  isSaving: boolean;
  updateDraft: (field: keyof Trade, value: unknown) => void;
  startEdit: (trade: Trade) => void;
  cancelEdit: () => void;
  saveEdit: () => void;
  selectedIds: Set<string>;
  allSelected: boolean;
  someSelected: boolean;
  toggleAll: () => void;
  toggleRow: (id: string) => void;
};

// Inputs for the row being edited. 32px tall so the row keeps its height
// and nothing jumps when you start editing.
const cellInput =
  "w-full h-8 px-2 text-[13px] border rounded-md text-foreground";

// Custom checkbox. Hides the native input and draws a box with a check or dash
function Checkbox({
  checked,
  indeterminate = false,
  onChange,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
}) {
  const active = checked || indeterminate;
  return (
    // align-middle because an empty box has no baseline, and the row grew
    // 2px when a check appeared.
    <label className="inline-flex items-center align-middle cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-checked={indeterminate ? "mixed" : checked}
        className="sr-only"
      />
      <span
        className={[
          "w-3.75 h-3.75 rounded-sm flex items-center justify-center shrink-0 transition-[background-color,border-color] duration-100",
          active
            ? "bg-accent border border-accent"
            : "border border-border-base hover:border-muted-fg bg-transparent",
        ].join(" ")}
      >
        {indeterminate ? (
          <span className="block w-1.75 h-px bg-accent-fg rounded-full" />
        ) : checked ? (
          <Check size={9} strokeWidth={3} className="text-accent-fg" />
        ) : null}
      </span>
    </label>
  );
}

// Hidden on mobile. Result can go because the P&L already shows it.
const MOBILE_HIDDEN_COLUMNS = new Set([
  "select",
  "direction",
  "result",
  "actions",
]);

function ProfitCell({
  profit,
  result,
}: {
  profit: number;
  result: TradeResult;
}) {
  const color =
    result === "win"
      ? "text-profit"
      : result === "loss"
        ? "text-loss"
        : "text-muted-fg";
  return (
    <span className={`font-mono text-[13px] tabular-nums font-medium ${color}`}>
      {formatPnL(profit)}
    </span>
  );
}

type JournalListViewColumnsArgs = {
  onShowTradeDescription: (trade: Trade) => void;
};

const createColumns = ({
  onShowTradeDescription,
}: JournalListViewColumnsArgs) => [
  columnHelper.display({
    id: "select",
    size: 44,
    header: ({ table }) => {
      const meta = table.options.meta as TableMeta;
      return (
        <Checkbox
          checked={meta.allSelected}
          indeterminate={meta.someSelected}
          onChange={meta.toggleAll}
        />
      );
    },
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      return (
        <Checkbox
          checked={meta.selectedIds.has(row.original.id)}
          onChange={() => meta.toggleRow(row.original.id)}
        />
      );
    },
  }),
  columnHelper.accessor("date", {
    id: "date",
    size: 130,
    header: "Date",
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <input
            type="date"
            aria-label="Trade date"
            value={(meta.draft.date ?? row.original.date) as string}
            onChange={(e) => meta.updateDraft("date", e.target.value)}
            className={`${cellInput} font-mono tabular-nums`}
          />
        );
      }
      return (
        <span className="font-mono text-[13px] tabular-nums text-muted-fg">
          {formatDate(row.original.date)}
        </span>
      );
    },
  }),
  columnHelper.accessor("symbol", {
    id: "symbol",
    header: "Symbol",
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <input
            type="text"
            value={(meta.draft.symbol ?? row.original.symbol) as string}
            onChange={(e) =>
              meta.updateDraft("symbol", e.target.value.toUpperCase())
            }
            aria-label="Symbol"
            autoComplete="off"
            spellCheck={false}
            className={`${cellInput} font-medium`}
          />
        );
      }
      return (
        // Ticker uses the normal font, mono is only for numbers. Slightly
        // dimmer than white and 13px like the rest of the row. A long name
        // truncates instead of pushing the columns, the full name is in the
        // tooltip.
        <span className="inline-flex max-w-full items-center gap-1.5 text-[13px] font-medium text-foreground/85">
          <SymbolIcon symbol={row.original.symbol} size={16} />
          <span className="truncate" title={row.original.symbol}>
            {row.original.symbol}
          </span>
        </span>
      );
    },
  }),
  columnHelper.accessor("direction", {
    id: "direction",
    size: 100,
    header: "Side",
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <StyledSelect
            value={(meta.draft.direction ?? row.original.direction) as string}
            options={DIRECTION_OPTIONS}
            onChange={(v) => meta.updateDraft("direction", v as Direction)}
            variant="cell"
          />
        );
      }
      return <TradePositionBadge position={row.original.direction} />;
    },
  }),
  columnHelper.accessor("profit", {
    id: "profit",
    size: 110,
    header: "P&L",
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <input
            type="number"
            value={(meta.draft.profit ?? row.original.profit) as number}
            onChange={(e) =>
              meta.updateDraft(
                "profit",
                e.target.value === "" ? 0 : Number(e.target.value),
              )
            }
            aria-label="P&L"
            inputMode="decimal"
            step="0.01"
            className={`${cellInput} text-right font-mono tabular-nums`}
          />
        );
      }
      return (
        <ProfitCell profit={row.original.profit} result={row.original.result} />
      );
    },
  }),
  columnHelper.accessor("result", {
    id: "result",
    size: 100,
    header: "Result",
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <StyledSelect
            value={(meta.draft.result ?? row.original.result) as string}
            options={RESULT_OPTIONS}
            onChange={(v) => meta.updateDraft("result", v as TradeResult)}
            variant="cell"
          />
        );
      }
      return <TradeResultBadge result={row.original.result} short />;
    },
  }),
  columnHelper.display({
    id: "actions",
    size: 70,
    header: () => null,
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <div className="flex justify-end gap-1">
            <button
              onClick={meta.cancelEdit}
              className="btn btn-icon"
              aria-label="Cancel edit"
            >
              <X size={14} />
            </button>
            <button
              onClick={meta.saveEdit}
              disabled={meta.isSaving}
              className="btn btn-primary size-8 min-h-0! p-0!"
              aria-label="Save"
            >
              <Check size={14} />
            </button>
          </div>
        );
      }
      return (
        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={() => onShowTradeDescription(row.original)}
            className="btn btn-icon -my-1"
            aria-label="View notes"
          >
            <NotebookPen size={14} />
          </button>
          <button
            onClick={() => meta.startEdit(row.original)}
            className="btn btn-icon -my-1"
            aria-label="Edit trade"
          >
            <Pencil size={14} />
          </button>
        </div>
      );
    },
  }),
];

let columnBeingDragged: number;

export default function JournalListView({ trades }: { trades: Trade[] }) {
  const router = useRouter();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<Trade>>({});
  const [isSaving, setIsSaving] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnOrder, setColumnOrder] = useState(DEFAULT_COLUMN_ORDER);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const isReordered = columnOrder.join(",") !== DEFAULT_COLUMN_ORDER.join(",");

  const allTradeIds = trades.map((t) => t.id);
  const allSelected =
    allTradeIds.length > 0 && allTradeIds.every((id) => selectedIds.has(id));
  const someSelected = selectedIds.size > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(allTradeIds));
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteSelected = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteTradesBulk(Array.from(selectedIds));
      if (res.error) {
        setDeleteError(res.error); // the modal stays open and shows the error
        return;
      }
      setSelectedIds(new Set());
      setIsConfirmingDelete(false);
      router.refresh();
    } catch {
      // The action threw instead of returning { error }, e.g. network down.
      setDeleteError(
        "Couldn’t reach the server. Check your connection and try again.",
      );
    } finally {
      setIsDeleting(false); // always unlock the modal
    }
  };

  // Built once. The table renders each cell through flexRender, which treats
  // the cell function as a component. A new function every render is a new
  // component type, so the input being typed in is remounted and loses
  // focus. The cells read live state from the table meta instead.
  const columns = useMemo(
    () => createColumns({ onShowTradeDescription: setSelectedTrade }),
    [],
  );

  const tableMeta: TableMeta = {
    editingId,
    draft: editDraft,
    isSaving,
    updateDraft: (field, value) =>
      setEditDraft((prev) => ({ ...prev, [field]: value })),
    startEdit: (trade) => {
      setEditingId(trade.id);
      setEditDraft({ ...trade });
    },
    cancelEdit: () => {
      setEditingId(null);
      setEditDraft({});
    },
    saveEdit: async () => {
      if (!editingId) return;
      setIsSaving(true);
      const res = await updateTrade(editingId, {
        date: editDraft.date,
        symbol: editDraft.symbol,
        direction: editDraft.direction,
        profit: editDraft.profit,
      });
      setIsSaving(false);
      if (!res.error) {
        setEditingId(null);
        setEditDraft({});
        router.refresh();
      }
    },
    selectedIds,
    allSelected,
    someSelected,
    toggleAll,
    toggleRow,
  };

  const table = useReactTable({
    data: trades,
    columns,
    state: { sorting, columnOrder },
    onSortingChange: setSorting,
    onColumnOrderChange: setColumnOrder,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    meta: tableMeta,
  });

  return (
    <div data-slot="journal-trades" className="w-full overflow-x-auto">
      {selectedTrade && (
        <TradeDescriptionModal
          trade={selectedTrade}
          onClose={() => setSelectedTrade(null)}
        />
      )}
      {isConfirmingDelete && (
        <DeleteTradesModal
          count={selectedIds.size}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={handleDeleteSelected}
          onClose={() => setIsConfirmingDelete(false)}
        />
      )}

      <table
        data-slot="journal-trades-table"
        className="w-full text-sm table-auto sm:table-fixed"
      >
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            // relative so the selection bar below is positioned against the row.
            <tr key={headerGroup.id} className="relative">
              {headerGroup.headers.map((header) => {
                const isSelectCol = header.id === "select";
                // Numbers align right, so the header does too.
                const alignEnd = header.id === "profit";
                const mobileHidden = MOBILE_HIDDEN_COLUMNS.has(header.id);
                return (
                  <th
                    key={header.id}
                    style={{ width: header.column.columnDef.size }}
                    draggable={!isSelectCol}
                    onDragStart={
                      isSelectCol
                        ? undefined
                        : (e) => {
                            columnBeingDragged = header.index;
                            setDraggingIdx(header.index);
                            e.dataTransfer.setData(
                              "text/plain",
                              String(header.index),
                            );
                          }
                    }
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIdx(header.index);
                    }}
                    onDragLeave={() => setDragOverIdx(null)}
                    onDragEnd={() => {
                      setDraggingIdx(null);
                      setDragOverIdx(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const currentCols = table
                        .getVisibleLeafColumns()
                        .map((c) => c.id);
                      const moved = currentCols.splice(columnBeingDragged, 1);
                      currentCols.splice(header.index, 0, moved[0]);
                      setColumnOrder(currentCols);
                      setDraggingIdx(null);
                      setDragOverIdx(null);
                    }}
                    onClick={
                      isSelectCol
                        ? undefined
                        : header.column.getToggleSortingHandler()
                    }
                    className={[
                      "px-4 py-2.5 select-none border-b border-border-muted transition-colors duration-150",
                      mobileHidden ? "hidden sm:table-cell" : "",
                      alignEnd ? "text-right" : "text-left",
                      isSelectCol
                        ? "cursor-default"
                        : !isSelectCol
                          ? "group/col"
                          : "",
                      isSelectCol
                        ? ""
                        : draggingIdx === header.index
                          ? "opacity-40 cursor-grabbing"
                          : "cursor-grab",
                      !isSelectCol &&
                      dragOverIdx === header.index &&
                      draggingIdx !== header.index
                        ? "bg-accent-muted"
                        : "bg-transparent",
                    ].join(" ")}
                  >
                    {(() => {
                      const isSorted = header.column.getIsSorted();
                      const isDragTarget =
                        dragOverIdx === header.index &&
                        draggingIdx !== header.index;
                      const labelColor = isDragTarget
                        ? "text-accent-muted-fg"
                        : isSorted
                          ? "text-foreground"
                          : "text-subtle-fg group-hover/col:text-foreground";
                      const iconColor = isDragTarget
                        ? "text-accent-muted-fg"
                        : isSorted
                          ? "text-accent"
                          : "text-subtle-fg opacity-0 group-hover/col:opacity-100";
                      return (
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            // The select-all box stays above the selection bar.
                            isSelectCol ? "relative z-10" : ""
                          }`}
                        >
                          {header.isPlaceholder ? null : (
                            <span
                              className={`text-[12.5px] font-medium transition-colors duration-150 ${labelColor}`}
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                            </span>
                          )}
                          {header.column.getCanSort() && (
                            <span
                              className={`transition-[color,opacity] duration-150 ${iconColor}`}
                            >
                              {isSorted === "asc" ? (
                                <ArrowUp size={10} strokeWidth={2.5} />
                              ) : isSorted === "desc" ? (
                                <ArrowDown size={10} strokeWidth={2.5} />
                              ) : (
                                <ArrowUpDown size={10} strokeWidth={1.5} />
                              )}
                            </span>
                          )}
                        </span>
                      );
                    })()}
                    {/* Selection bar. It covers the header row so selecting
                        doesn't push the rows down. */}
                    {isSelectCol && selectedIds.size > 0 && (
                      <div className="absolute inset-0 flex items-center gap-4 border-b border-border-muted bg-surface pl-15 pr-4 font-normal animate-in fade-in-0 duration-150 motion-reduce:animate-none">
                        <span className="text-[12.5px] font-medium text-foreground">
                          {selectedIds.size} selected
                        </span>
                        <button
                          onClick={() => setSelectedIds(new Set())}
                          className="text-[12.5px] text-muted-fg transition-colors duration-150 hover:text-foreground"
                        >
                          Clear
                        </button>
                        <button
                          onClick={() => {
                            setDeleteError(null);
                            setIsConfirmingDelete(true);
                          }}
                          className="btn btn-danger-ghost btn-xs"
                        >
                          <Trash2 size={12} strokeWidth={2} />
                          Delete{" "}
                          {selectedIds.size === 1
                            ? "trade"
                            : `${selectedIds.size} trades`}
                        </button>
                      </div>
                    )}
                    {/* Reset column order. Hidden while the selection bar is showing. */}
                    {header.id === "actions" &&
                      isReordered &&
                      selectedIds.size === 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setColumnOrder(DEFAULT_COLUMN_ORDER);
                          }}
                          className="absolute inset-y-0 right-4 inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-subtle-fg transition-colors duration-150 hover:text-foreground animate-in fade-in-0 motion-reduce:animate-none"
                        >
                          <RotateCcw size={12} strokeWidth={2} aria-hidden />
                          Reset column order
                        </button>
                      )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td
                colSpan={table.getAllColumns().length}
                className="px-4 py-16 text-center"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-alt">
                    <PenLine
                      size={18}
                      strokeWidth={1.5}
                      className="text-accent-muted-fg"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      No trades recorded
                    </p>
                    <p className="text-xs text-muted-fg mt-1">
                      Add your first trade to start tracking your performance.
                    </p>
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                data-state={
                  editingId === row.original.id
                    ? "editing"
                    : selectedIds.has(row.original.id)
                      ? "selected"
                      : "default"
                }
                className={[
                  "group border-b border-border-muted last:border-0 transition-colors duration-100",
                  editingId === row.original.id
                    ? "bg-surface-alt"
                    : selectedIds.has(row.original.id)
                      ? "bg-selected"
                      : "hover:bg-hover",
                ].join(" ")}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`whitespace-nowrap px-4 ${editingId === row.original.id ? "py-2" : "py-3.5"} text-foreground ${cell.column.id === "profit" ? "text-right" : ""} ${MOBILE_HIDDEN_COLUMNS.has(cell.column.id) ? "hidden sm:table-cell" : ""}`}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
