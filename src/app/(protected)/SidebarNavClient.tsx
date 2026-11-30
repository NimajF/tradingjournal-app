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

  const rowCls =
    "nav-link flex items-center gap-2.5 px-2.75 py-1.5 rounded-md text-[13px] font-medium";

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
          className={rowCls}
        >
          <Icon size={16} strokeWidth={1.5} className="shrink-0" />
          <span
            className={`whitespace-nowrap transition-opacity duration-(--dur-2) ${
              showLabels ? "opacity-100" : "opacity-0"
            }`}
          >
            {label}
          </span>
        </Link>
        {showLabels && createHref && (
          <Link
            href={createHref}
            aria-label={`New ${label.toLowerCase().replace(/s$/, "")}`}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-muted-fg opacity-0 transition-[opacity,color] duration-(--dur-2) hover:text-foreground active:scale-90 focus-visible:opacity-100 group-hover:opacity-100"
          >
            <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        )}
      </div>
    );
  }

  // Same 40px tall in both states, so the rows below never move when the
  // sidebar collapses. The title when open, a short rule when collapsed.
  function sectionHead(title: string) {
    return showLabels ? (
      <p className="label-micro flex h-10 items-end px-3 pb-2 whitespace-nowrap">
        {title}
      </p>
    ) : (
      <div aria-hidden className="flex h-10 items-center justify-center">
        <span className="h-px w-5 bg-border-muted" />
      </div>
    );
  }

  return (
    <nav aria-label="Primary">
      {/* Settings is the account, not part of the workspace, so it sits
          above on its own with a rule under it. */}
      <div className="border-b border-border-muted pb-3">
        {renderRow({ ...ACCOUNT_ITEM, active: isIn(ACCOUNT_ITEM.href) })}
      </div>

      {sectionHead("Workspace")}

      <div className="space-y-px">
        {NAV_ITEMS.map((item) =>
          // Favorites are listed separately, so opening one shouldn't also
          // highlight its parent. Match these links exactly instead.
          renderRow({ ...item, active: pathname === item.href }),
        )}
      </div>
      {showLabels && FAVORITES.length > 0 && (
        <>
          {sectionHead("Favorites")}
          <div className="space-y-px">
            {FAVORITES.map((fav) =>
              renderRow({ ...fav, active: isIn(fav.href) }),
            )}
          </div>
        </>
      )}
    </nav>
  );
}
