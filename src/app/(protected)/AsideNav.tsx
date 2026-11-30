"use client";

import { useUser } from "@/lib/auth/user-context";
import { useNav } from "@/lib/nav/nav-context";
import { signOut } from "@/app/actions/auth";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import SidebarNavClient from "./SidebarNavClient";
import BrandMark from "@/app/components/Layout/BrandMark";

type AsideNavProps = {
  favoriteJournals: { id: string; name: string }[];
  favoriteNewsletters: { id: string; title: string }[];
  mobileOpen: boolean;
  onClose: () => void;
};

export default function AsideNav({
  favoriteJournals,
  favoriteNewsletters,
  mobileOpen,
  onClose,
}: AsideNavProps) {
  const user = useUser();
  const { collapsed, toggleCollapsed } = useNav();

  return (
    <>
      <aside
        className={[
          "hidden md:flex shrink-0 flex-col my-2 ml-2 overflow-hidden rounded-2xl border border-border bg-surface transition-[width] duration-200",
          collapsed ? "w-14" : "w-64",
        ].join(" ")}
      >
        <div className="flex h-15 items-center gap-2.5 px-4.25">
          <BrandMark quiet showName={!collapsed} />
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse sidebar"
              aria-expanded={true}
              className="btn btn-icon ml-auto"
            >
              <PanelLeftClose size={15} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="px-2">
          <SidebarNavClient
            favoriteJournals={favoriteJournals}
            favoriteNewsletters={favoriteNewsletters}
            showLabels={!collapsed}
          />
        </div>

        {/* Account card. When collapsed there's no room next to the logo,
            so the expand button goes here instead. */}
        <div
          className={[
            "mt-auto py-3.5",
            collapsed ? "flex flex-col items-center" : "mx-2 border-t border-border-muted",
          ].join(" ")}
        >
          {collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Expand sidebar"
              aria-expanded={false}
              className="btn btn-icon"
            >
              <PanelLeftOpen size={15} aria-hidden="true" />
            </button>
          )}
          {!collapsed && (
            <div className="flex items-center gap-2.5 px-2 py-1">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-foreground truncate whitespace-nowrap">
                  {user.username ? `@${user.username}` : user.email}
                </p>
                {user.username && (
                  <p className="text-[11.5px] text-muted-fg truncate whitespace-nowrap">
                    {user.email}
                  </p>
                )}
              </div>
              <form action={signOut}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  title="Sign out"
                  className="btn btn-icon"
                >
                  <LogOut size={14} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
      {/* Mobile overlay cuando mobileOpen. Same md: breakpoint as the desktop aside. */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed top-13 inset-x-0 bottom-0 bg-black/50 z-40"
            onClick={onClose}
          />
          <aside className="md:hidden fixed top-13 bottom-0 left-0 w-64 z-50 flex flex-col border-r border-border-muted bg-shell overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 pt-5 pb-6">
              <BrandMark quiet />
            </div>
            <div className="px-2">
              <SidebarNavClient
                favoriteJournals={favoriteJournals}
                favoriteNewsletters={favoriteNewsletters}
                showLabels={true}
              />
            </div>
            <div className="mt-auto border-t border-border-muted px-4 py-4 space-y-2.5">
              <div>
                <p className="text-xs text-subtle-fg mb-0.5 whitespace-nowrap">
                  Signed in as
                </p>
                <p className="text-xs font-medium text-foreground truncate whitespace-nowrap">
                  {user.email}
                </p>
              </div>
              {user.username && (
                <p className="text-xs text-muted-fg whitespace-nowrap">
                  @{user.username}
                </p>
              )}
              <form action={signOut}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 -mx-2 rounded px-2 py-1.5 text-xs text-muted-fg transition-colors duration-(--dur-2) hover:bg-hover hover:text-foreground"
                >
                  <LogOut size={13} strokeWidth={1.75} />
                  Sign out
                </button>
              </form>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
