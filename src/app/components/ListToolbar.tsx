"use client";

import StyledSelect, { type SelectOption } from "@/app/components/StyledSelect";
import { Search, X } from "lucide-react";

export type FilterOption<F extends string> = {
  value: F;
  label: string;
  icon?: React.ReactNode;
};

type ListToolbarProps<F extends string, S extends string> = {
  query: string;
  onQueryChange: (query: string) => void;
  searchPlaceholder: string;
  filter: F;
  filterOptions: FilterOption<F>[];
  onFilterChange: (filter: F) => void;
  sort: S;
  sortOptions: SelectOption[];
  onSortChange: (sort: S) => void;
};

// Search with filter and sort selects next to it, all 36px tall.
export default function ListToolbar<F extends string, S extends string>({
  query,
  onQueryChange,
  searchPlaceholder,
  filter,
  filterOptions,
  onFilterChange,
  sort,
  sortOptions,
  onSortChange,
}: ListToolbarProps<F, S>) {
  return (
    <div role="search" className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-0 flex-1 basis-64">
        <Search
          size={14}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle-fg"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) {
              e.preventDefault();
              onQueryChange("");
            }
          }}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-9 w-full border pl-9 pr-9 text-[13px] text-foreground placeholder:text-subtle-fg [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-subtle-fg hover:bg-hover hover:text-foreground motion-safe:transition-colors motion-safe:duration-150"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <StyledSelect
        value={filter}
        options={filterOptions}
        onChange={(v) => onFilterChange(v as F)}
      />

      <StyledSelect
        value={sort}
        options={sortOptions}
        onChange={(v) => onSortChange(v as S)}
      />
    </div>
  );
}
