"use client";

import { useNav } from "@/lib/nav/nav-context";
import type { CurrentUser } from "@/lib/types/user";
import Link from "next/link";
import UserMenu from "@/app/components/Layout/UserMenu";
import { BrandGlyph } from "@/app/components/Layout/BrandMark";
import { Menu, Notebook, Newspaper, Settings } from "lucide-react";

// Same icons as the sidebar
const SECTION_ICONS = {
  "/journals": Notebook,
  "/newsletters": Newspaper,
  "/settings": Settings,
} as const;

const CRUMB_LINK =
  "rounded-md px-1.5 py-0.5 text-sm text-muted-fg transition-colors duration-150 hover:bg-hover hover:text-foreground";
const CRUMB_CURRENT =
  "inline-flex min-w-0 max-w-56 items-center rounded-md bg-(--nav-bg) px-2 py-0.5 text-sm font-medium text-(--nav-fg) shadow-[inset_0_0_0_1px_var(--nav-edge)]";

function Separator() {
  return (
    <span aria-hidden className="select-none text-sm text-subtle-fg/60">
      /
    </span>
  );
}

type NavbarProps = {
  user: CurrentUser | null;
  onMenuClick?: () => void;
};

export default function AppNavbar({ user, onMenuClick }: NavbarProps) {
  const { breadcrumbs, section } = useNav();
  const SectionIcon = section
    ? SECTION_ICONS[section.href as keyof typeof SECTION_ICONS]
    : null;

  return (
    <header className="relative z-50 shrink-0 mx-2 mt-2 rounded-2xl border border-border bg-surface">
      <div>
        <div className="flex h-13 items-center justify-between px-3 sm:px-4">
          {/* Brand and breadcrumbs */}
          <div className="flex items-center gap-2.5">
            {onMenuClick && (
              <button
                onClick={onMenuClick}
                className="md:hidden flex items-center justify-center size-9 rounded-(--radius-btn) text-muted-fg hover:bg-hover hover:text-foreground transition-colors duration-150"
                aria-label="Open menu"
              >
                <Menu size={18} aria-hidden />
              </button>
            )}

            <Link
              href="/journals"
              className="flex items-center gap-2 select-none"
            >
              <span className="md:hidden text-muted-fg">
                <BrandGlyph size={20} />
              </span>
              <span className="hidden sm:block rounded-md px-1.5 py-0.5 text-sm text-subtle-fg">
                My Workspace
              </span>
            </Link>

            {section && (
              <nav
                aria-label="Breadcrumb"
                data-slot="app-breadcrumbs"
                className="hidden sm:flex items-center gap-1 min-w-0"
              >
                <Separator />
                {/* Marked as current when we're on the section's main page */}
                <Link
                  href={section.href}
                  aria-current={breadcrumbs.length === 0 ? "page" : undefined}
                  className={`${breadcrumbs.length === 0 ? CRUMB_CURRENT : CRUMB_LINK} inline-flex items-center gap-1.5 shrink-0`}
                >
                  {SectionIcon && (
                    <SectionIcon
                      size={14}
                      className={`shrink-0 ${breadcrumbs.length === 0 ? "text-(--nav-icon)" : ""}`}
                      aria-hidden
                    />
                  )}
                  {section.label}
                </Link>

                {breadcrumbs.map((crumb, i) => {
                  const isLast = i === breadcrumbs.length - 1;
                  return (
                    <div key={i} className="flex items-center gap-1 min-w-0">
                      <Separator />
                      {isLast ? (
                        <span aria-current="page" className={CRUMB_CURRENT}>
                          <span className="truncate">{crumb.label}</span>
                        </span>
                      ) : crumb.href ? (
                        <Link
                          href={crumb.href}
                          className={`${CRUMB_LINK} truncate max-w-48`}
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className="text-sm text-muted-fg truncate max-w-48 px-1.5">
                          {crumb.label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </nav>
            )}
          </div>

          {/* User menu */}
          {user && (
            <UserMenu
              email={user.email}
              username={user.username}
              avatarUrl={user.avatarUrl}
            />
          )}
        </div>
      </div>
    </header>
  );
}
