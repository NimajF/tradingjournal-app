"use client";

import { usePathname } from "next/navigation";
import { useNav } from "@/lib/nav/nav-context";
import Link from "next/link";
import type { SidebarJournal } from "@/lib/types/journal";
import type { SidebarNewsletter } from "@/lib/types/newsletter";
import EntityIcon from "@/app/components/EntityIcon";
import FavoriteIcon from "./FavoriteIcon";
import { Notebook, Newspaper, Settings, Plus, ChevronDown } from "lucide-react";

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

  const ACCOUNT_ITEM = {
    href: "/settings",
    label: "Settings",
    icon: <Settings {...ICON_PROPS} />,
  };

  // Every journal and newsletter arrives here, but the sections only list the favorites.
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

  const SECTIONS = [
    {
      id: "journals",
      href: "/journals",
      label: "Journals",
      createHref: "/journals/new",
      icon: <Notebook {...ICON_PROPS} />,
      favorites: journalFavorites,
    },
    {
      id: "newsletters",
      href: "/newsletters",
      label: "Newsletters",
      createHref: "/newsletters/new",
      icon: <Newspaper {...ICON_PROPS} />,
      favorites: newsletterFavorites,
    },
  ];

  // The "/" at the end avoids matching another route that starts the same, like /journals-old
  const isIn = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  // Fixed 32px rows, padding plus line height landed on 31.5
  const rowCls =
    "nav-link flex h-8 items-center gap-2 px-2.75 rounded-sm text-sm";

  function renderRow({
    href,
    label,
    icon,
    active,
    createHref,
    picker,
    toggle,
    nested = false,
  }: {
    href: string;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    createHref?: string;
    picker?: React.ReactNode;
    toggle?: { open: boolean; onClick: () => void };
    nested?: boolean; // a favorite, indented inside its section
  }) {
    return (
      <div key={href} className="nav-row relative group">
        <Link
          href={href}
          data-active={active}
          // "page" is this exact page, "true" is a page inside it
          aria-current={
            active ? (pathname === href ? "page" : "true") : undefined
          }
          title={label}
          className={`${rowCls} ${
            showLabels
              ? createHref
                ? // Sections keep the arrow space on the left even without one, so their icons line up
                  "pl-7 pr-9"
                : nested
                  ? "pl-9.25"
                  : ""
              : "justify-center px-0!"
          }`}
        >
          {/* With a picker, an empty box keeps the icon's space so the text doesn't move */}
          {picker ? <span aria-hidden className="size-4 shrink-0" /> : icon}
          <span className={showLabels ? "min-w-0 truncate" : "sr-only"}>
            {label}
          </span>
        </Link>
        {/* A button can't go inside a link, so it sits next to it and is placed on top of that box */}
        {picker && (
          <div className="nav-icon absolute left-8.5 top-1/2 -translate-y-1/2">
            {picker}
          </div>
        )}
        {showLabels && createHref && (
          <Link
            href={createHref}
            aria-label={`New ${label.toLowerCase().replace(/s$/, "")}`}
            className="nav-add absolute! right-2 top-1/2 -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
          >
            <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        )}
        {/* Always visible, touch screens have no hover. aria-expanded says if it's open, so the label stays the same */}
        {showLabels && toggle && (
          <button
            type="button"
            onClick={toggle.onClick}
            aria-expanded={toggle.open}
            aria-label={`Favorite ${label.toLowerCase()}`}
            className="nav-add absolute! left-0.5 top-1/2 -translate-y-1/2"
          >
            <ChevronDown
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              className={toggle.open ? "" : "-rotate-90"}
            />
          </button>
        )}
      </div>
    );
  }

  return (
    <nav aria-label="Primary" className="flex min-h-0 flex-1 flex-col">
      {/* The negative margin leaves room for the focus ring, which the scroll would cut */}
      <div className="-mx-2 min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2">
        {SECTIONS.map((section) => {
          const open = !closedSections.includes(section.id);
          const favorites = showLabels && open ? section.favorites : [];
          // Only one row is marked: the open favorite, or its section if it isn't listed
          const favoriteOpen = favorites.some((fav) => isIn(fav.href));

          return (
            <div key={section.href} className="space-y-0.5">
              {renderRow({
                // Copies every field of the section, renderRow only takes the ones it needs
                ...section,
                active: isIn(section.href) && !favoriteOpen,
                // Without favorites there is nothing to show or hide
                toggle:
                  section.favorites.length > 0
                    ? { open, onClick: () => toggleSection(section.id) }
                    : undefined,
              })}
              {favorites.length > 0 && (
                <div className="space-y-0.5">
                  {favorites.map((fav) =>
                    renderRow({ ...fav, active: isIn(fav.href), nested: true }),
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="py-2">
        {renderRow({ ...ACCOUNT_ITEM, active: isIn(ACCOUNT_ITEM.href) })}
      </div>
    </nav>
  );
}
