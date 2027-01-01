"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NavProvider } from "@/lib/nav/nav-context";
import { UserProvider } from "@/lib/auth/user-context";
import type { CurrentUser } from "@/lib/types/user";
import AppNavbar from "./AppNavbar";
import AsideNav from "./AsideNav";
import type { SidebarJournal } from "@/lib/types/journal";
import type { SidebarNewsletter } from "@/lib/types/newsletter";
import { SHELL_STYLE, UI_STYLE } from "@/lib/constants/app";
import { MotionConfig } from "framer-motion";

const INSET_PANEL =
  "md:my-2 md:mr-2 md:overflow-hidden md:rounded-xl md:border md:border-border dark:md:border-border-muted md:bg-view";

export default function ProtectedShell({
  user,
  children,
  journals,
  newsletters,
  initialSidebarCollapsed,
  initialClosedSections,
}: {
  user: CurrentUser;
  children: React.ReactNode;
  journals: SidebarJournal[];
  newsletters: SidebarNewsletter[];
  initialSidebarCollapsed: boolean;
  initialClosedSections: string[];
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  // Close the drawer when the route changes. Adjusting state during render
  // avoids an effect and a frame with the drawer still open.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  // Modals and dropdowns render in <body>, outside this div, so <html> gets
  // the style too. Removed on the way out so login and the landing keep
  // their own buttons.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.ui = UI_STYLE;
    return () => {
      delete root.dataset.ui;
    };
  }, []);

  return (
    <NavProvider
      initialCollapsed={initialSidebarCollapsed}
      initialClosedSections={initialClosedSections}
    >
      <UserProvider user={user}>
        <MotionConfig reducedMotion="user">
          <div
            data-ui={UI_STYLE}
            className={`h-dvh flex flex-col bg-view ${SHELL_STYLE === "inset" ? "md:bg-background dark:md:bg-[color-mix(in_srgb,var(--background)_50%,var(--view))]" : ""}`}
          >
            <div className="flex flex-1 min-h-0 overflow-hidden">
              <AsideNav
                journals={journals}
                newsletters={newsletters}
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
              />
              <div
                className={`flex flex-1 min-w-0 flex-col ${SHELL_STYLE === "inset" ? INSET_PANEL : ""}`}
              >
                <AppNavbar
                  user={user}
                  onMenuClick={() => setMobileOpen((prev) => !prev)}
                />
                <div className="flex-1 min-h-0 overflow-y-auto px-4 py-2 sm:px-6 lg:px-10 [scrollbar-gutter:stable]">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </MotionConfig>
      </UserProvider>
    </NavProvider>
  );
}
