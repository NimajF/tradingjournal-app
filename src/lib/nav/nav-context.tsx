"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { usePathname } from "next/navigation";
import { APP_NAME, SIDEBAR_COLLAPSED_COOKIE } from "@/lib/constants/app";

export type Breadcrumb = {
  label: string;
  href?: string; // Optional href for clickable breadcrumbs
};

type Section = { label: string; href: string };

type NavContextValue = {
  breadcrumbs: Breadcrumb[];
  setBreadcrumbs: (items: Breadcrumb[]) => void;
  section: Section | null;
  collapsed: boolean;
  toggleCollapsed: () => void;
};

const NavContext = createContext<NavContextValue | null>(null);

// Shared by the navbar's section link and the tab title so they never disagree.
function sectionForPathname(pathname: string): Section | null {
  if (pathname.startsWith("/newsletter"))
    return { label: "Newsletters", href: "/newsletters" };
  if (pathname.startsWith("/settings"))
    return { label: "Settings", href: "/settings" };
  if (pathname.startsWith("/journals"))
    return { label: "Journals", href: "/journals" };
  return null;
}

export function NavProvider({
  children,
  initialCollapsed = false,
}: {
  children: React.ReactNode;
  // Read from the cookie on the server so the sidebar width doesn't flash on load.
  initialCollapsed?: boolean;
}) {
  const pathname = usePathname();
  const [breadcrumbs, setBreadcrumbsState] = useState<Breadcrumb[]>([]);
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const section = sectionForPathname(pathname);

  const setBreadcrumbs = useCallback((items: Breadcrumb[]) => {
    setBreadcrumbsState(items);
  }, []); // Memoize the function to prevent unnecessary re-renders

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      // Not httpOnly, the client reads it on every toggle.
      document.cookie = `${SIDEBAR_COLLAPSED_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      return next;
    });
  }, []);

  // Only sets the title when there's a breadcrumb trail, other pages keep their metadata title.
  useEffect(() => {
    if (breadcrumbs.length === 0) return;
    const trail = [section?.label, ...breadcrumbs.map((b) => b.label)]
      .filter(Boolean)
      .reverse();
    document.title = `${trail.join(" · ")} · ${APP_NAME}`;
  }, [breadcrumbs, section]);

  return (
    <NavContext.Provider
      value={{
        breadcrumbs,
        setBreadcrumbs,
        section,
        collapsed,
        toggleCollapsed,
      }}
    >
      {children}
    </NavContext.Provider>
  );
}

export function useNav() {
  const context = useContext(NavContext);
  if (!context) throw new Error("useNav must be used within a NavProvider");
  return context;
}

export function useSetBreadcrumbs(items: Breadcrumb[]) {
  const { setBreadcrumbs } = useNav();
  // The array is new on every render, so depend on its content instead.
  const signature = items.map((i) => `${i.label}|${i.href ?? ""}`).join("\n");

  useEffect(() => {
    setBreadcrumbs(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, setBreadcrumbs]);

  // Separate from the effect above so a rename doesn't clear and re-add
  useEffect(() => {
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs]);
}
