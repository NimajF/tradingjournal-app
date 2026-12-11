"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import type { FavoriteJournal } from "@/lib/types/journal";
import type { FavoriteNewsletter } from "@/lib/types/newsletter";
import { Notebook, Newspaper, Settings, Plus } from "lucide-react";

export default function SidebarNavClient({
  favoriteJournals,
  favoriteNewsletters,
  showLabels = false,
}: {
  favoriteJournals: FavoriteJournal[];
  favoriteNewsletters: FavoriteNewsletter[];
  showLabels?: boolean;
}) {
  const pathname = usePathname();

  const ACCOUNT_ITEM = {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  };

  const NAV_ITEMS = [
    {
      href: "/journals",
      label: "Journals",
      createHref: "/journals/new",
      icon: Notebook,
    },
    {
      href: "/newsletters",
      label: "Newsletters",
      createHref: "/newsletters/new",
      icon: Newspaper,
    },
  ];

  const FAVORITES = [
    ...favoriteJournals.map((j) => ({
      href: `/journals/${j.id}`,
      label: j.name,
      icon: Notebook,
    })),
    ...favoriteNewsletters.map((n) => ({
      href: `/newsletters/${n.id}`,
      label: n.title,
      icon: Newspaper,
    })),
  ];

  const isIn = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  // Fixed 32px rows, padding plus line height landed on 31.5
  const rowCls =
    "nav-link flex h-8 items-center gap-2 px-2.75 rounded-sm text-[13px]";

  function renderRow({
    href,
    label,
    icon: Icon,
    active,
    createHref,
  }: {
    href: string;
    label: string;
    icon: typeof Settings;
    active: boolean;
    createHref?: string;
  }) {
    return (
      <div key={href} className="nav-row relative group">
        <Link
          href={href}
          data-active={active}
          aria-current={active ? "page" : undefined}
          title={showLabels ? label : undefined}
          className={`${rowCls} ${
            showLabels ? (createHref ? "pr-9" : "") : "justify-center px-0!"
          }`}
        >
          <Icon size={14} strokeWidth={1.5} className="shrink-0" />
          <span
            className={showLabels ? "min-w-0 truncate" : "sr-only"}
          >
            {label}
          </span>
        </Link>
        {showLabels && createHref && (
          <Link
            href={createHref}
            aria-label={`New ${label.toLowerCase().replace(/s$/, "")}`}
            className="nav-add absolute! right-2 top-1/2 -translate-y-1/2 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
          >
            <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        )}
      </div>
    );
  }

  // Same 44px in both states so the rows below don't move on collapse.
  function sectionHead(title: string) {
    return showLabels ? (
      <p className="label-micro flex h-11 items-end px-2.75 pb-1.5 whitespace-nowrap">
        {title}
      </p>
    ) : (
      <div aria-hidden className="flex h-11 items-center justify-center">
        <span className="h-px w-5 bg-border-muted" />
      </div>
    );
  }

  return (
    <nav aria-label="Primary">
      <div className="border-b border-border-muted pb-2">
        {renderRow({ ...ACCOUNT_ITEM, active: isIn(ACCOUNT_ITEM.href) })}
      </div>

      {sectionHead("Workspace")}

      <div className="space-y-0.5">
        {NAV_ITEMS.map((item) =>
          // Favorites are listed separately, so opening one shouldn't also
          // highlight its parent. Match these links exactly instead.
          renderRow({ ...item, active: pathname === item.href }),
        )}
      </div>
      {showLabels && FAVORITES.length > 0 && (
        <>
          {sectionHead("Favorites")}
          <div className="space-y-0.5">
            {FAVORITES.map((fav) =>
              renderRow({ ...fav, active: isIn(fav.href) }),
            )}
          </div>
        </>
      )}
    </nav>
  );
}
