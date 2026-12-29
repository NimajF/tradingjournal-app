"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useNav } from "@/lib/nav/nav-context";
import Link from "next/link";
import type { SidebarJournal } from "@/lib/types/journal";
import type { SidebarNewsletter } from "@/lib/types/newsletter";
import EntityIcon from "@/app/components/EntityIcon";
import NewMenu from "./NewMenu";
import FavoriteIcon from "./FavoriteIcon";
import {
  Notebook,
  Newspaper,
  Search,
  Settings,
  ChevronDown,
} from "lucide-react";

// Every sidebar icon gets the same props, spread with {...ICON_PROPS}
const ICON_PROPS = { size: 16, strokeWidth: 1.75, className: "shrink-0" };

export default function SidebarNavClient({
  journals,
  newsletters,
  showLabels = false,
  editableIcons = false,
}: {
  journals: SidebarJournal[];
  newsletters: SidebarNewsletter[];
  showLabels?: boolean;
  editableIcons?: boolean;
}) {
  const { closedSections, toggleSection } = useNav();
  const pathname = usePathname();

  const [query, setQuery] = useState("");

  // Every journal and newsletter arrives here, but the lists only show the favorites.
  // Same shape in both lists, so one function draws them.
  const journalFavorites = journals
    .filter((j) => j.is_favorite)
    // The ( ) around the object are needed, a lone { would start the function body
    .map((j) => ({
      href: `/journals/${j.id}`,
      label: j.name,
      icon: (
        <EntityIcon
          kind="journal"
          icon={j.icon}
          color={j.icon_color}
          {...ICON_PROPS}
        />
      ),
      // icon is just the drawing, picker is the button that changes it
      picker: editableIcons ? (
        <FavoriteIcon
          kind="journal"
          id={j.id}
          name={j.name}
          icon={j.icon}
          color={j.icon_color}
        />
      ) : null,
    }));

  const newsletterFavorites = newsletters
    .filter((n) => n.is_favorite)
    .map((n) => ({
      href: `/newsletters/${n.id}`,
      label: n.title,
      icon: (
        <EntityIcon
          kind="newsletter"
          icon={n.icon}
          color={n.icon_color}
          {...ICON_PROPS}
        />
      ),
      picker: editableIcons ? (
        <FavoriteIcon
          kind="newsletter"
          id={n.id}
          name={n.title}
          icon={n.icon}
          color={n.icon_color}
        />
      ) : null,
    }));

  const PAGES = [
    {
      href: "/journals",
      label: "Journals",
      icon: <Notebook {...ICON_PROPS} />,
    },
    {
      href: "/newsletters",
      label: "Newsletters",
      icon: <Newspaper {...ICON_PROPS} />,
    },
    {
      href: "/settings",
      label: "Settings",
      icon: <Settings {...ICON_PROPS} />,
    },
  ];

  const FAVORITE_LISTS = [
    { id: "journals", label: "Favorite journals", items: journalFavorites },
    {
      id: "newsletters",
      label: "Favorite newsletters",
      items: newsletterFavorites,
    },
  ];

  // The "/" at the end avoids matching another route that starts the same, like /journals-old
  const isIn = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  // Empty lists are left out, so a new account doesn't see a title with nothing below
  const visibleLists = showLabels
    ? FAVORITE_LISTS.filter((list) => list.items.length > 0)
    : [];
  // Only one row is marked: the favorite if it's on screen, or its page if it isn't
  const favoriteActive = visibleLists.some(
    (list) =>
      !closedSections.includes(list.id) &&
      list.items.some((item) => isIn(item.href)),
  );

  // Fixed height, padding plus line height landed on half a pixel. Taller on touch screens
  const rowCls =
    "nav-link flex h-7.5 items-center gap-2 px-2.75 rounded-sm text-[13px] font-medium! pointer-coarse:h-9";

  function renderRow({
    href,
    label,
    icon,
    active,
    picker,
  }: {
    href: string;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    picker?: React.ReactNode;
  }) {
    return (
      <div key={href} className="nav-row relative">
        <Link
          href={href}
          data-active={active}
          // "page" is this exact page, "true" is a page inside it
          aria-current={
            active ? (pathname === href ? "page" : "true") : undefined
          }
          title={label}
          className={`${rowCls} ${showLabels ? "" : "justify-center px-0!"}`}
        >
          {/* With a picker, an empty box keeps the icon's space so the text doesn't move */}
          {picker ? <span aria-hidden className="size-4 shrink-0" /> : icon}
          <span className={showLabels ? "min-w-0 truncate" : "sr-only"}>
            {label}
          </span>
        </Link>
        {/* A button can't go inside a link, so it sits next to it and is placed on top of that box */}
        {picker && (
          <div className="nav-icon absolute left-2 top-1/2 -translate-y-1/2">
            {picker}
          </div>
        )}
      </div>
    );
  }

  return (
    <nav aria-label="Primary" className="flex min-h-0 flex-1 flex-col">
      {showLabels && journals.length + newsletters.length > 0 && (
        <div role="search" className="relative mb-2">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-subtle-fg"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            aria-label="Search journals and newsletters"
            className="h-8 w-full border pl-8 pr-2 text-[13px] placeholder:text-subtle-fg"
          />
        </div>
      )}
      {/* Outside the scroll, so it stays in place when the lists open or close */}
      <div className="space-y-px pb-4.5">
        {showLabels && <NewMenu />}
        {PAGES.map((page) =>
          renderRow({ ...page, active: isIn(page.href) && !favoriteActive }),
        )}
      </div>
      {/* The negative margin leaves room for the focus ring, which the scroll would cut */}
      <div className="-mx-2 min-h-0 flex-1 space-y-px overflow-y-auto px-2 pt-1">
        {visibleLists.map((list) => {
          const open = !closedSections.includes(list.id);
          return (
            // Only an open list leaves space below, so closed titles stay together
            <div key={list.id} className={`space-y-px ${open ? "pb-5" : ""}`}>
              <button
                type="button"
                onClick={() => toggleSection(list.id)}
                aria-expanded={open}
                className="group flex h-7 w-full cursor-pointer items-center gap-1 rounded-sm px-2.75 text-xs font-medium text-muted-fg hover:text-foreground"
              >
                {list.label}
                {/* Hidden while open so the title doesn't look like a folder. Touch has no hover, so there it stays */}
                <ChevronDown
                  size={12}
                  aria-hidden="true"
                  className={
                    open
                      ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100"
                      : "-rotate-90"
                  }
                />
              </button>
              {open &&
                list.items.map((item) =>
                  renderRow({ ...item, active: isIn(item.href) }),
                )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
