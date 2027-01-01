"use client";
import { useMemo, useState } from "react";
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
import SymbolIcon from "@/app/components/SymbolIcon";
import NumberDraftInput from "@/app/components/NumberDraftInput";
import StyledSelect, { DIRECTION_OPTIONS } from "@/app/components/StyledSelect";
import { TradeRow, Direction, TradeResult } from "@/lib/types/trade";
import { updateTrade, deleteTradesBulk } from "@/app/actions/trade";
import { prefetchTradeNotes } from "@/lib/hooks/useTradeNotes";
import { AnimatePresence } from "framer-motion";
import { toast } from "sonner";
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

const columnHelper = createColumnHelper<TradeRow>();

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
  "title",
  "profit",
  "actions",
];

type TableMeta = {
  editingId: string | null;
  draft: Partial<TradeRow>;
  isSaving: boolean;
  updateDraft: (field: keyof TradeRow, value: unknown) => void;
  startEdit: (trade: TradeRow) => void;
  cancelEdit: () => void;
  saveEdit: () => void;
  selectedIds: Set<string>;
  allSelected: boolean;
  someSelected: boolean;
  toggleAll: () => void;
  toggleRow: (id: string) => void;
};

// The field box sticks out 9px on each side (8px padding + 1px border) into
// the cell padding, so the text inside stays where the plain text was.
const cellFieldOffset = "-mx-[9px] w-[calc(100%+18px)]";

const cellInput = `${cellFieldOffset} h-8 px-2 text-[13px] border rounded-md text-foreground`;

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

const MOBILE_HIDDEN_COLUMNS = new Set([
  "select",
  "title",
  "direction",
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
  onShowTradeDescription: (trade: TradeRow) => void;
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
    size: 160, // the date input needs room for its text and calendar icon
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
            className={cellInput}
          />
        );
      }
      return (
        <span className="text-[13px] text-subtle-fg">
          {formatDate(row.original.date)}
        </span>
      );
    },
  }),
  columnHelper.accessor("symbol", {
    id: "symbol",
    size: 160, // fits a long ticker plus its icon
    header: "Symbol",
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        const symbol = (meta.draft.symbol ?? row.original.symbol) as string;
        // 33px = 9px offset + 16px icon + 8px gap.
        return (
          <span className={`relative flex items-center ${cellFieldOffset}`}>
            <span className="pointer-events-none absolute left-2.25 flex">
              <SymbolIcon symbol={symbol} size={16} />
            </span>
            <input
              type="text"
              value={symbol}
              onChange={(e) =>
                meta.updateDraft("symbol", e.target.value.toUpperCase())
              }
              aria-label="Symbol"
              autoComplete="off"
              spellCheck={false}
              className="h-8 w-full rounded-md border pr-2 pl-8 font-mono text-[12px] font-semibold text-foreground"
            />
          </span>
        );
      }
      return (
        <span className="inline-flex max-w-full items-center gap-2 font-mono text-[12px] font-semibold text-foreground">
          <SymbolIcon symbol={row.original.symbol} size={16} />
          <span className="truncate" title={row.original.symbol}>
            {row.original.symbol}
          </span>
        </span>
      );
    },
  }),
  columnHelper.accessor((t) => t.title?.trim() || undefined, {
    id: "title",
    header: "Title",
    sortingFn: "alphanumeric",
    sortUndefined: "last",
    sortDescFirst: false,
    cell: ({ row }) => {
      const title = row.original.title;
      if (!title) return null;
      return (
        <span
          className="min-w-0 truncate text-[13px] text-muted-fg"
          title={title}
        >
          {title}
        </span>
      );
    },
  }),
  columnHelper.accessor("direction", {
    id: "direction",
    size: 120,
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
            className={cellFieldOffset}
          />
        );
      }
      const isLong = row.original.direction === "long";
      const Arrow = isLong ? ArrowUp : ArrowDown;
      return (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-fg">
          <Arrow
            size={12}
            strokeWidth={2.25}
            aria-hidden
            className="text-subtle-fg"
          />
          {isLong ? "Long" : "Short"}
        </span>
      );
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
          <NumberDraftInput
            value={(meta.draft.profit ?? row.original.profit) as number}
            onValueChange={(v) => meta.updateDraft("profit", v)}
            aria-label="P&L"
            inputMode="decimal"
            step="0.01"
            className={`${cellInput} text-right tabular-nums`}
          />
        );
      }
      return (
        <ProfitCell profit={row.original.profit} result={row.original.result} />
      );
    },
  }),
  columnHelper.display({
    id: "actions",
    size: 96, // two icon buttons
    header: () => null,
    cell: ({ row, table }) => {
      const meta = table.options.meta as TableMeta;
      if (meta.editingId === row.original.id) {
        return (
          <div className="flex w-full justify-end gap-1">
            <button
              onClick={meta.cancelEdit}
              className="icon-chip text-muted-fg hover:text-foreground"
              aria-label="Cancel edit"
            >
              <X size={14} />
            </button>
            <button
              onClick={meta.saveEdit}
              disabled={meta.isSaving}
              aria-busy={meta.isSaving}
              className="icon-chip text-accent disabled:cursor-default disabled:opacity-50"
              aria-label="Save"
            >
              <Check size={14} strokeWidth={2.5} />
            </button>
          </div>
        );
      }
      return (
        <div className="flex w-full justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity duration-150">
          <button
            onClick={() => onShowTradeDescription(row.original)}
            onPointerDown={() => prefetchTradeNotes(row.original.id)}
            className="icon-chip text-muted-fg hover:text-accent"
            aria-label="Open trade"
          >
            <NotebookPen size={14} />
          </button>
          <button
            onClick={() => meta.startEdit(row.original)}
            className="icon-chip text-muted-fg hover:text-accent"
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

export default function JournalListView({ trades }: { trades: TradeRow[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<TradeRow>>({});
  const [isSaving, setIsSaving] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnOrder, setColumnOrder] = useState(DEFAULT_COLUMN_ORDER);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [selectedTrade, setSelectedTrade] = useState<TradeRow | null>(null);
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
      if (!editingId || isSaving) return;
      if (!editDraft.date) {
        toast.error("Pick a date for the trade.");
        return;
      }
      setIsSaving(true);
      try {
        const res = await updateTrade(editingId, {
          date: editDraft.date,
          symbol: editDraft.symbol,
          direction: editDraft.direction,
          profit: editDraft.profit,
        });
        if (res.error) {
          toast.error("Couldn't save the trade.");
          return;
        }
        setEditingId(null);
        setEditDraft({});
      } catch {
        toast.error("Couldn't reach the server.");
      } finally {
        setIsSaving(false);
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
      <AnimatePresence>
        {selectedTrade && (
          <TradeDescriptionModal
            key={selectedTrade.id}
            trade={selectedTrade}
            onClose={() => setSelectedTrade(null)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isConfirmingDelete && (
          <DeleteTradesModal
            key="delete-trades"
            count={selectedIds.size}
            isDeleting={isDeleting}
            error={deleteError}
            onConfirm={handleDeleteSelected}
            onClose={() => setIsConfirmingDelete(false)}
          />
        )}
      </AnimatePresence>

      <table
        data-slot="journal-trades-table"
        className="w-full text-sm table-auto sm:table-fixed"
      >
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="relative">
              {headerGroup.headers.map((header) => {
                const isSelectCol = header.id === "select";
                const alignEnd = header.id === "profit";
                const mobileHidden = MOBILE_HIDDEN_COLUMNS.has(header.id);
                return (
                  <th
                    key={header.id}
                    // Title has no width so it takes what is left (TanStack
                    // would otherwise default it to 150px).
                    style={{
                      width:
                        header.id === "title"
                          ? undefined
                          : header.column.columnDef.size,
                    }}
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
                          : "cursor-pointer",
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
                            isSelectCol ? "relative z-10" : ""
                          }`}
                        >
                          {header.isPlaceholder ? null : (
                            <span
                              className={`text-[12px] font-medium transition-colors duration-150 ${labelColor}`}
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
                    {isSelectCol && selectedIds.size > 0 && (
                      <div className="absolute inset-0 flex items-center gap-4 border-b border-border-muted bg-surface pl-15 pr-4 font-normal animate-in fade-in-0 duration-150 motion-reduce:animate-none">
                        <span className="text-[12px] font-medium text-foreground">
                          {selectedIds.size} selected
                        </span>
                        <button
                          onClick={() => setSelectedIds(new Set())}
                          className="text-[12px] text-muted-fg transition-colors duration-150 hover:text-foreground"
                        >
                          Clear
                        </button>
                        <button
                          onClick={() => {
                            setDeleteError(null);
                            setIsConfirmingDelete(true);
                          }}
                          className="btn-danger-text"
                        >
                          <Trash2 size={12} strokeWidth={2} />
                          Delete
                        </button>
                      </div>
                    )}
                    {header.id === "actions" &&
                      isReordered &&
                      selectedIds.size === 0 && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setColumnOrder(DEFAULT_COLUMN_ORDER);
                            }}
                            title="Reset column order"
                            aria-label="Reset column order"
                            className="icon-chip cursor-pointer text-subtle-fg hover:text-foreground animate-in fade-in-0 motion-reduce:animate-none"
                          >
                            <RotateCcw size={12} strokeWidth={2} aria-hidden />
                          </button>
                        </div>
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
                // Enter and Esc come up from the inputs of the row being edited
                onKeyDown={
                  editingId === row.original.id
                    ? (e) => {
                        if (!(e.target instanceof HTMLInputElement)) return;
                        if (e.nativeEvent.isComposing) return; // IME composition in progress, don't handle Enter/Esc yet
                        if (e.key === "Enter") tableMeta.saveEdit();
                        if (e.key === "Escape") tableMeta.cancelEdit();
                      }
                    : undefined
                }
                data-state={
                  editingId === row.original.id
                    ? "editing"
                    : selectedIds.has(row.original.id)
                      ? "selected"
                      : "default"
                }
                className={[
                  "group transition-colors duration-100",
                  editingId === row.original.id
                    ? "bg-surface-alt"
                    : selectedIds.has(row.original.id)
                      ? "bg-selected"
                      : "even:bg-stripe hover:bg-hover",
                ].join(" ")}
              >
                {row.getVisibleCells().map((cell) => {
                  const opensTrade =
                    editingId !== row.original.id &&
                    cell.column.id !== "select" &&
                    cell.column.id !== "actions";
                  return (
                    <td
                      key={cell.id}
                      onClick={
                        opensTrade
                          ? () => {
                              // Selecting text to copy it shouldn't open the modal
                              if (window.getSelection()?.toString()) return;
                              setSelectedTrade(row.original);
                            }
                          : undefined
                      }
                      onPointerDown={
                        opensTrade
                          ? () => prefetchTradeNotes(row.original.id)
                          : undefined
                      }
                      className={`whitespace-nowrap px-4 py-1 text-foreground ${opensTrade ? "cursor-pointer" : ""} ${MOBILE_HIDDEN_COLUMNS.has(cell.column.id) ? "hidden sm:table-cell" : ""}`}
                    >
                      <div
                        className={`flex h-8 items-center ${cell.column.id === "profit" ? "justify-end" : ""}`}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
