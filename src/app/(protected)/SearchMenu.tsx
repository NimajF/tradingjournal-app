"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Search, Star } from "lucide-react";
import EntityIcon from "@/app/components/EntityIcon";
import { matchesQuery } from "@/lib/utils/search";
import type { SidebarJournal } from "@/lib/types/journal";
import type { SidebarNewsletter } from "@/lib/types/newsletter";

export default function SearchMenu({
  journals,
  newsletters,
  showLabels,
}: {
  journals: SidebarJournal[];
  newsletters: SidebarNewsletter[];
  showLabels: boolean;
}) {
  const [open, setOpen] = useState(false);
  // What is typed in the search field
  const [query, setQuery] = useState("");

  function handleOpenChange(nextOpen: boolean) {
    // Cleared on opening and not on closing, so the list doesn't change while it fades out
    if (nextOpen) setQuery("");
    setOpen(nextOpen);
  }

  const groups = [
    {
      label: "Journals",
      items: journals.map((j) => ({
        // "as const" keeps the exact word as the type, a plain string wouldn't fit in EntityIcon
        kind: "journal" as const,
        href: `/journals/${j.id}`,
        label: j.name,
        icon: j.icon,
        color: j.icon_color,
        isFavorite: j.is_favorite,
      })),
    },
    {
      label: "Newsletters",
      items: newsletters.map((n) => ({
        kind: "newsletter" as const,
        href: `/newsletters/${n.id}`,
        label: n.title,
        icon: n.icon,
        color: n.icon_color,
        isFavorite: n.is_favorite,
      })),
    },
  ];

  // With nothing typed only the newest ones are listed, typing searches all of them
  const visibleGroups = query.trim()
    ? groups
    : groups
        .map((group) => ({
          ...group,
          label: `Latest ${group.label.toLowerCase()}`,
          // They arrive oldest first, so take the last 4 and flip them
          items: group.items.slice(-4).reverse(),
        }))
        .filter((group) => group.items.length > 0);

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      {/* Looks like a search field, or like the other icons when the sidebar is collapsed */}
      <Dialog.Trigger
        data-variant={showLabels ? "field" : undefined}
        title={showLabels ? undefined : "Search"}
        className={
          showLabels
            ? "mb-2 flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-(--field-border) bg-(--field-bg) px-2.5 text-[13px] text-subtle-fg hover:border-(--field-border-hover)"
            : "nav-link mb-px flex h-7.5 w-full cursor-pointer items-center justify-center rounded-sm pointer-coarse:h-9"
        }
      >
        <Search
          size={showLabels ? 14 : 16}
          strokeWidth={showLabels ? 2 : 1.75}
          aria-hidden="true"
          className="shrink-0"
        />
        <span className={showLabels ? "" : "sr-only"}>Search…</span>
      </Dialog.Trigger>
      {/* Portal draws the modal in <body>, so the sidebar can't cut it */}
      <Dialog.Portal>
        <Dialog.Backdrop className="backdrop-veil fixed inset-0 z-60 bg-overlay transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        {/* Near the top and not centered, so it doesn't move when the results change */}
        <Dialog.Viewport className="fixed inset-0 z-60 flex items-start justify-center px-4 pt-[14vh]">
          <Dialog.Popup
            data-slot="dialog-surface"
            aria-label="Search journals and newsletters"
            className="panel glass-menu glass-view glass-dense flex max-h-[min(26rem,70vh)] w-full max-w-lg flex-col overflow-hidden rounded-xl elevated-xl outline-none transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none"
          >
            {/* inline and open: the list is always there, not in its own popup */}
            <Autocomplete.Root
              inline
              open
              items={visibleGroups}
              value={query}
              onValueChange={setQuery}
              filter={(item, query) => matchesQuery(query, [item.label])}
              autoHighlight="always"
              keepHighlight
            >
              <div className="relative shrink-0 border-b border-border-muted">
                <Search
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle-fg"
                />
                <Autocomplete.Input
                  placeholder="Search journals and newsletters…"
                  aria-label="Search journals and newsletters"
                  className="field-bare h-12 w-full pl-10.5 pr-4 text-sm placeholder:text-subtle-fg"
                />
              </div>
              <Autocomplete.Empty className="px-4 py-6 text-center text-[13px] text-muted-fg empty:hidden">
                No results
              </Autocomplete.Empty>
              <Autocomplete.List className="min-h-0 flex-1 scroll-py-1.5 overflow-y-auto p-1.5 outline-none empty:hidden">
                {(group: (typeof groups)[number]) => (
                  <Autocomplete.Group
                    key={group.label}
                    items={group.items}
                    className="not-first:mt-2"
                  >
                    <Autocomplete.GroupLabel className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted-fg">
                      {group.label}
                    </Autocomplete.GroupLabel>
                    <Autocomplete.Collection>
                      {(item: (typeof groups)[number]["items"][number]) => (
                        <Autocomplete.Item
                          key={item.href}
                          value={item}
                          render={<Link href={item.href} />}
                          onClick={() => setOpen(false)}
                          className="flex h-8 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-[13px] text-foreground outline-none! data-highlighted:bg-hover pointer-coarse:h-10"
                        >
                          <EntityIcon
                            kind={item.kind}
                            icon={item.icon}
                            color={item.color}
                            size={16}
                            strokeWidth={1.75}
                            className="shrink-0 text-muted-fg"
                          />
                          <span className="min-w-0 truncate">{item.label}</span>
                          {item.isFavorite && (
                            <Star
                              size={12}
                              aria-hidden="true"
                              className="ml-auto shrink-0 fill-favorite text-favorite"
                            />
                          )}
                        </Autocomplete.Item>
                      )}
                    </Autocomplete.Collection>
                  </Autocomplete.Group>
                )}
              </Autocomplete.List>
            </Autocomplete.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
