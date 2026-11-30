"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, Download, Search, Star, X } from "lucide-react";
import Modal from "@/app/components/Modal";
import { matchesQuery } from "@/lib/utils/search";
import { formatRelativeDay } from "@/lib/utils/format";
import { formatPublishedOn } from "@/lib/utils/newsletter";
import type { JournalWithTradeCount } from "@/lib/types/journal";
import type { Newsletter } from "@/lib/types/newsletter";

// Only the fields the picker needs are sent to the client.
export type ExportableJournal = Pick<
  JournalWithTradeCount,
  "id" | "name" | "is_favorite" | "trade_count" | "last_trade_date" | "symbols"
>;
export type ExportableNewsletter = Pick<
  Newsletter,
  "id" | "title" | "created_at" | "is_favorite"
>;

type Props =
  | { kind: "journal"; items: ExportableJournal[] }
  | { kind: "newsletter"; items: ExportableNewsletter[] };

type FormatDef = {
  label: string;
  hint: string;
  url: (id: string) => string;
  // PDF opens the print page in a new tab, Excel just downloads.
  newTab: boolean;
};

// Config per kind, so adding a kind or format is just a new entry here.
// Keyed by `kind` because Settings is a Server Component and can't pass functions.
const KINDS: Record<
  Props["kind"],
  { noun: string; plural: string; placeholder: string; formats: FormatDef[] }
> = {
  journal: {
    noun: "journal",
    plural: "journals",
    placeholder: "Search journals or symbols…",
    formats: [
      {
        label: "PDF",
        hint: "Trades with their notes and images, to read and share.",
        url: (id) => `/journals/${id}/export`,
        newTab: true,
      },
      {
        label: "Excel",
        hint: "Trades as a spreadsheet to sort and calculate. Notes aren’t included.",
        url: (id) => `/api/export/journals/${id}/xlsx`,
        newTab: false,
      },
    ],
  },
  newsletter: {
    noun: "newsletter",
    plural: "newsletters",
    placeholder: "Search newsletters…",
    // PDF only, a newsletter isn't tabular data.
    formats: [
      {
        label: "PDF",
        hint: "The newsletter with its cover and images, to read and share.",
        url: (id) => `/newsletters/${id}/export`,
        newTab: true,
      },
    ],
  },
};

// Same row shape for journals and newsletters
type Row = {
  id: string;
  name: string;
  meta: string;
  isFavorite: boolean;
  disabled: boolean; // nothing to export (a journal with no trades)
  searchText: string[];
  sortKey: string; // ISO date, newest first
};

function toRows(props: Props): Row[] {
  if (props.kind === "journal") {
    return props.items.map((j) => ({
      id: j.id,
      name: j.name,
      meta:
        j.trade_count === 0
          ? "No trades yet"
          : `${j.trade_count} ${j.trade_count === 1 ? "trade" : "trades"}${
              j.last_trade_date
                ? ` · last ${formatRelativeDay(j.last_trade_date)}`
                : ""
            }`,
      isFavorite: j.is_favorite,
      disabled: j.trade_count === 0,
      searchText: [j.name, ...j.symbols],
      sortKey: j.last_trade_date ?? "",
    }));
  }
  return props.items.map((n) => ({
    id: n.id,
    name: n.title || "Untitled newsletter",
    meta: formatPublishedOn(n.created_at),
    isFavorite: n.is_favorite,
    disabled: false,
    searchText: [n.title],
    sortKey: n.created_at,
  }));
}

export default function ExportButton(props: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={props.items.length === 0}
        className="btn btn-muted btn-sm shrink-0"
      >
        <Download size={13} strokeWidth={2.2} />
        Export
      </button>
      {open && <ExportModal {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function ExportModal(props: Props & { onClose: () => void }) {
  const { onClose } = props;
  const kind = KINDS[props.kind];
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [formatIdx, setFormatIdx] = useState(0);
  const format = kind.formats[formatIdx];

  const rows = useMemo(() => toRows(props), [props]);

  // If there's only one exportable row, preselect it.
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const enabled = rows.filter((r) => !r.disabled);
    return enabled.length === 1 ? enabled[0].id : null;
  });

  // Modal grabs focus on mount, so wait one frame before focusing the search.
  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  // Newest first. ISO dates sort as plain text.
  const visible = useMemo(
    () =>
      rows
        .filter((r) => matchesQuery(query, r.searchText))
        .sort((a, b) => b.sortKey.localeCompare(a.sortKey)),
    [rows, query],
  );

  // Only from visible rows, so the search can't hide the selected one.
  const selected = visible.find((r) => r.id === selectedId);
  const canExport = !!selected && !selected.disabled;

  const onExport = () => {
    if (!selected || !canExport) return;
    const url = format.url(selected.id);
    if (format.newTab) {
      window.open(url, "_blank");
    } else {
      window.location.assign(url); // it's an attachment, so the browser downloads it and stays here
    }
    onClose();
  };

  return (
    <Modal onClose={onClose} titleId={`${uid}-title`}>
      <div className="px-6 pt-5 flex items-start justify-between gap-4">
        <div>
          <h2
            id={`${uid}-title`}
            className="text-[15px] font-semibold text-foreground tracking-tight"
          >
            Export {kind.noun}
          </h2>
          <p className="text-[13px] text-muted-fg mt-0.5">{format.hint}</p>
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

      {/* Only show the toggle if there's more than one format */}
      {kind.formats.length > 1 && (
        <div className="px-6 pt-4">
          <div role="group" aria-label="Export format" className="segmented">
            {kind.formats.map((f, i) => {
              const active = i === formatIdx;
              return (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setFormatIdx(i)}
                  aria-pressed={active}
                  className="segmented-item"
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-6 pt-4">
        <div className="relative">
          <Search
            size={14}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle-fg"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={kind.placeholder}
            aria-label={kind.placeholder.replace("…", "")}
            className="h-9 w-full border pl-9 pr-3 text-[13px] text-foreground placeholder:text-subtle-fg [&::-webkit-search-cancel-button]:appearance-none"
          />
        </div>
      </div>

      <fieldset className="px-6 pt-3">
        <legend className="sr-only">
          {kind.noun[0].toUpperCase() + kind.noun.slice(1)} to export
        </legend>
        <div className="max-h-72 overflow-y-auto rounded-md border border-border divide-y divide-border-muted">
          {visible.length === 0 ? (
            <p className="px-4 py-6 text-center text-[13px] text-muted-fg">
              No {kind.plural} match “{query}”.
            </p>
          ) : (
            visible.map((r) => (
              <label
                key={r.id}
                className="group flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-hover has-checked:bg-accent-muted has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:ring-2 has-focus-visible:ring-inset has-focus-visible:ring-(--accent-ring) motion-safe:transition-colors motion-safe:duration-150"
              >
                {/* Hidden native radio, kept for keyboard and screen readers */}
                <input
                  type="radio"
                  name={`${uid}-row`}
                  value={r.id}
                  checked={selectedId === r.id}
                  disabled={r.disabled}
                  onChange={() => setSelectedId(r.id)}
                  className="sr-only"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13.5px] font-medium text-foreground">
                      {r.name}
                    </span>
                    {r.isFavorite && (
                      <>
                        <Star
                          size={12}
                          aria-hidden
                          className="shrink-0 fill-accent text-accent"
                        />
                        <span className="sr-only">Favorite</span>
                      </>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-fg">{r.meta}</p>
                </div>
                <Check
                  size={15}
                  aria-hidden
                  className="hidden shrink-0 text-accent group-has-checked:block"
                />
              </label>
            ))
          )}
        </div>
      </fieldset>

      <div className="mt-5 px-6 pb-5 pt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-muted btn-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={!canExport}
          className="btn btn-primary btn-sm"
        >
          <Download size={13} strokeWidth={2.2} />
          Export {format.label}
        </button>
      </div>
    </Modal>
  );
}
