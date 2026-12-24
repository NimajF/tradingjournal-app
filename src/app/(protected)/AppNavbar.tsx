"use client";

import { useNav } from "@/lib/nav/nav-context";
import type { CurrentUser } from "@/lib/types/user";
import Link from "next/link";
import UserMenu from "@/app/components/Layout/UserMenu";
import { BrandGlyph } from "@/app/components/Layout/BrandMark";
import { ChevronRight, House, Menu } from "lucide-react";
import { SHELL_STYLE, type ShellStyle } from "@/lib/constants/app";

const HEADER_BY_STYLE: Record<ShellStyle, string> = {
  float: "mx-2 mt-2 rounded-2xl border border-border bg-surface",
  // --chrome-bg lets a UI style set the bars apart from the content.
  flush: "border-b border-border bg-(--chrome-bg,var(--view))",
  inset: "border-b border-border-muted",
};

// Where the house icon goes, until there's a real home page.
const HOME_HREF = "/journals";

const CRUMB =
  "flex h-7 min-w-0 items-center rounded-md px-2 text-sm leading-none transition-colors duration-150";
const CRUMB_ANCESTOR = `${CRUMB} text-muted-fg`;
const CRUMB_LINK = `${CRUMB_ANCESTOR} hover:text-foreground`;
const CRUMB_CURRENT = `${CRUMB} text-[color-mix(in_oklab,var(--accent)_55%,var(--foreground))]`;

function Separator() {
  return (
    <ChevronRight
      aria-hidden
      size={14}
      strokeWidth={1.5}
      className="shrink-0 text-subtle-fg"
    />
  );
}

type NavbarProps = {
  user: CurrentUser | null;
  onMenuClick?: () => void;
};

export default function AppNavbar({ user, onMenuClick }: NavbarProps) {
  const { breadcrumbs, section } = useNav();

  return (
    <header
      data-slot="app-navbar"
      className={`relative z-50 shrink-0 ${HEADER_BY_STYLE[SHELL_STYLE]}`}
    >
      <div>
        <div
          className={`flex h-13 items-center justify-between gap-4 px-3 sm:px-4 ${SHELL_STYLE === "inset" ? "md:h-12" : ""}`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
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
              href={HOME_HREF}
              aria-label="Home"
              className="flex shrink-0 items-center select-none text-muted-fg sm:hidden"
            >
              <BrandGlyph size={20} />
            </Link>

            {section && (
              <nav
                aria-label="Breadcrumb"
                data-slot="app-breadcrumbs"
                className="hidden sm:block min-w-0"
              >
                <ol className="flex min-w-0 items-center gap-0.5">
                  <li className="flex shrink-0 items-center">
                    <Link
                      href={HOME_HREF}
                      aria-label="Home"
                      title="Home"
                      className={CRUMB_LINK}
                    >
                      <House size={15} strokeWidth={1.5} aria-hidden />
                    </Link>
                  </li>

                  <li
                    key={section.href}
                    className="crumb-in flex shrink-0 items-center gap-0.5"
                  >
                    <Separator />
                    <Link
                      href={section.href}
                      aria-current={
                        breadcrumbs.length === 0 ? "page" : undefined
                      }
                      className={
                        breadcrumbs.length === 0 ? CRUMB_CURRENT : CRUMB_LINK
                      }
                    >
                      {section.label}
                    </Link>
                  </li>

                  {breadcrumbs.map((crumb, i) => {
                    const isLast = i === breadcrumbs.length - 1;
                    return (
                      // Keyed by position. Going deeper only animates the
                      // new crumb, and a rename doesn't replay it
                      <li
                        key={i}
                        className={`crumb-in flex items-center gap-0.5 ${isLast ? "min-w-0 max-w-64" : "min-w-0 shrink-0 max-w-44"}`}
                      >
                        <Separator />
                        {isLast ? (
                          <span
                            aria-current="page"
                            title={crumb.label}
                            className={CRUMB_CURRENT}
                          >
                            <span className="truncate">{crumb.label}</span>
                          </span>
                        ) : crumb.href ? (
                          <Link
                            href={crumb.href}
                            title={crumb.label}
                            className={CRUMB_LINK}
                          >
                            <span className="truncate">{crumb.label}</span>
                          </Link>
                        ) : (
                          <span title={crumb.label} className={CRUMB_ANCESTOR}>
                            <span className="truncate">{crumb.label}</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}
          </div>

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
