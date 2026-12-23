"use client";

import { useMemo, useSyncExternalStore } from "react";
import ListToolbar, { type FilterOption } from "@/app/components/ListToolbar";
import type { SelectOption } from "@/app/components/StyledSelect";
import { useUrlState } from "@/lib/hooks/useUrlState";
import { matchesQuery } from "@/lib/utils/search";
import Link from "next/link";
import { JournalWithTradeCount, JournalsListProps } from "@/lib/types/journal";
import { formatDate, formatRelativeDay } from "@/lib/utils/format";
import EmptyState from "@/app/components/EmptyState";
import SymbolIcon from "@/app/components/SymbolIcon";
import { LayoutGrid, Plus, Star } from "lucide-react";

const FILTERS = ["all", "favorites"] as const;
type JournalFilter = (typeof FILTERS)[number]; // "all" | "favorites"
const FILTER_OPTIONS: FilterOption<JournalFilter>[] = [
  { value: "all", label: "All", icon: <LayoutGrid size={14} /> },
  { value: "favorites", label: "Favorites", icon: <Star size={14} /> },
];

const SORTS = ["recent", "name", "trades", "created"] as const;
type JournalSort = (typeof SORTS)[number];
const SORT_OPTIONS: SelectOption[] = [
  { value: "recent", label: "Last traded" },
  { value: "name", label: "Name A–Z" },
  { value: "trades", label: "Most trades" },
  { value: "created", label: "Newest" },
];

type JournalComparator = (
  a: JournalWithTradeCount,
  b: JournalWithTradeCount,
) => number;

const SORTERS: Record<JournalSort, JournalComparator> = {
  recent: (a, b) =>
    (b.last_trade_date ?? "").localeCompare(a.last_trade_date ?? "") ||
    b.created_at.localeCompare(a.created_at),
  // numeric puts "Journal 2" before "Journal 10", base ignores case and accents
  name: (a, b) =>
    a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: "base",
    }),
  trades: (a, b) => b.trade_count - a.trade_count,
  created: (a, b) => b.created_at.localeCompare(a.created_at),
};

const MAX_SYMBOLS = 3;

// The server runs in UTC, so "today" is only worked out in the browser
function LastTraded({ date }: { date: string }) {
  const label = useSyncExternalStore(
    () => () => {},
    () => formatRelativeDay(date), // browser
    () => formatDate(date), // server and first render
  );
  return <span className="ml-auto">{label}</span>;
}

function JournalCard({ journal }: { journal: JournalWithTradeCount }) {
  const shown = journal.symbols.slice(0, MAX_SYMBOLS);
  const hidden = journal.symbols.length - shown.length;

  return (
    <Link
      href={`/journals/${journal.id}`}
      className="group flex flex-col rounded-xl px-4 py-3.5
                 bg-surface border border-border shadow-(--shadow-card)
                 hover:border-(--lift-edge) hover:shadow-(--shadow-lift)
                 transition-[box-shadow,border-color] duration-(--dur-3) ease-(--ease)"
    >
      <div className="flex items-center gap-2">
        <h3
          data-slot="card-title"
          className="min-w-0 truncate text-[15px] font-semibold leading-snug tracking-[-0.019em] text-foreground"
        >
          {journal.name}
        </h3>
        {journal.is_favorite && (
          <span className="inline-flex shrink-0">
            <Star
              size={12}
              aria-hidden
              className="text-favorite fill-favorite"
            />
            <span className="sr-only">Favorite</span>
          </span>
        )}
        {shown.length > 0 && (
          <span
            className="ml-auto flex shrink-0 items-center"
            title={journal.symbols.join(", ")}
          >
            {shown.map((symbol) => (
              <span
                key={symbol}
                className="-ml-1 rounded-full ring-2 ring-surface first:ml-0"
              >
                <SymbolIcon symbol={symbol} size={16} />
              </span>
            ))}
            {hidden > 0 && (
              <span className="ml-1.5 text-[11px] text-muted-fg [font-variant-numeric:tabular-nums]">
                +{hidden}
              </span>
            )}
          </span>
        )}
      </div>

      {journal.description && (
        <p className="mt-0.5 truncate text-[13px] text-muted-fg">
          {journal.description}
        </p>
      )}

      <div className="mt-auto flex items-center gap-1.5 pt-3 text-[12px] text-muted-fg">
        {journal.trade_count === 0 ? (
          <span>No trades yet</span>
        ) : (
          <>
            <span>
              <b className="font-medium text-foreground [font-variant-numeric:tabular-nums]">
                {journal.trade_count}
              </b>{" "}
              {journal.trade_count === 1 ? "trade" : "trades"}
            </span>
            <span aria-hidden className="text-subtle-fg/60">
              ·
            </span>
            <span className="font-medium [font-variant-numeric:tabular-nums]">
              <span className="text-profit">{journal.wins}W</span>{" "}
              <span className="text-loss">{journal.losses}L</span>
            </span>
            {journal.last_trade_date && (
              <LastTraded date={journal.last_trade_date} />
            )}
          </>
        )}
      </div>
    </Link>
  );
}

export default function JournalsList({ journals }: JournalsListProps) {
  const [query, setQuery] = useUrlState<string>("q", "");
  const [filter, setFilter] = useUrlState<JournalFilter>(
    "filter",
    "all",
    FILTERS,
  );
  const [sort, setSort] = useUrlState<JournalSort>("sort", "recent", SORTS);

  const visible = useMemo(
    () =>
      journals
        .filter((j) => filter === "all" || j.is_favorite)
        .filter((j) =>
          matchesQuery(query, [j.name, j.description, ...j.symbols]),
        )
        .sort(SORTERS[sort]),
    [journals, filter, query, sort],
  );

  const isFiltering = query !== "" || filter !== "all";
  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };
  if (journals.length === 0) {
    return (
      <div>
        <div className="mx-auto flex max-w-7xl items-center gap-3 mt-2.5 pt-6 md:pt-8 pb-6">
          <h1 className="text-[1.875rem] text-foreground">Journals</h1>
        </div>
        <EmptyState
          title="Create your first journal"
          description="A journal groups the trades you want to review together: a month, a strategy, an account. Log each trade and write your analysis on it."
          actionHref="/journals/new"
          actionLabel="New journal"
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto mt-2.5 flex max-w-7xl items-center gap-3 pt-6 md:pt-8 pb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-[1.875rem] text-foreground">Journals</h1>
          <span className="chip translate-y-0.5 font-mono tabular-nums">
            {isFiltering
              ? `${visible.length} of ${journals.length}`
              : journals.length}
          </span>
        </div>
        <Link href="/journals/new" className="btn btn-primary btn-sm ml-auto">
          <Plus size={14} /> New journal
        </Link>
      </div>

      <div className="mx-auto max-w-7xl pb-8">
        <div className="pb-5">
          <ListToolbar
            query={query}
            onQueryChange={setQuery}
            searchPlaceholder="Search journals or symbols…"
            filter={filter}
            filterOptions={FILTER_OPTIONS}
            onFilterChange={setFilter}
            sort={sort}
            sortOptions={SORT_OPTIONS}
            onSortChange={setSort}
          />
        </div>
        {visible.length === 0 ? (
          <div className="flex flex-col items-center px-4 pt-20 pb-16 text-center">
            <h2 className="text-[15px] font-semibold text-foreground">
              No journals match
            </h2>
            <p className="mt-1.5 text-[13px] text-muted-fg">
              Try another name or symbol, or clear the filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-muted btn-sm mt-4"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visible.map((journal) => (
              <JournalCard key={journal.id} journal={journal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
