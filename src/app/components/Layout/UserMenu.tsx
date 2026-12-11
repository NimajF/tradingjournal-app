"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { LogOut, Moon, Settings, Sun } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { useTheme } from "./ThemeProvider";

interface UserMenuProps {
  email: string;
  username?: string | null;
  avatarUrl?: string | null;
}

export default function UserMenu({
  email,
  username,
  avatarUrl,
}: UserMenuProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const initials = username
    ? username.slice(0, 2).toUpperCase()
    : email.slice(0, 2).toUpperCase();
  const avatarStyle = avatarUrl
    ? { backgroundImage: `url(${avatarUrl})` }
    : undefined;
  const displayName = username ?? email.split("@")[0];

  const nextTheme = theme === "dark" ? "light" : "dark";
  const NextThemeIcon = nextTheme === "light" ? Sun : Moon;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        // Border plus padding, not outline. The global :focus:not(:focus-visible)
        // rule wipes outlines after a click, so the open ring never showed
        className={`flex rounded-full border p-0.5 transition-colors duration-150 ${
          open
            ? "border-border-base"
            : "border-transparent hover:border-border-base/60"
        }`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${displayName}`}
      >
        <span className={AVATAR} style={avatarStyle}>
          {!avatarUrl && initials}
        </span>
      </button>

      {open && (
        <div
          className="panel glass-menu absolute! right-0 top-full z-50 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl p-1 elevated-lg animate-in fade-in-0 zoom-in-95 duration-150 motion-reduce:animate-none"
          role="menu"
        >
          <div className="flex items-center gap-2.5 p-2">
            <span className={AVATAR} style={avatarStyle}>
              {!avatarUrl && initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium leading-tight text-foreground">
                {displayName}
              </p>
              <p className="truncate text-xs leading-tight text-muted-fg">
                {email}
              </p>
            </div>
          </div>

          <div role="separator" className="-mx-1 my-1 h-px bg-border-muted" />

          <Link
            href="/settings?tab=account"
            onClick={() => setOpen(false)}
            className={MENU_ROW}
            role="menuitem"
          >
            <Settings size={16} strokeWidth={1.75} className="shrink-0" />
            Settings
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            disabled={!mounted}
            className={MENU_ROW}
            role="menuitem"
          >
            {mounted ? (
              <NextThemeIcon
                size={16}
                strokeWidth={1.75}
                className="shrink-0"
              />
            ) : (
              <span className="h-4 w-4 shrink-0" />
            )}
            {mounted
              ? `${nextTheme === "light" ? "Light" : "Dark"} mode`
              : "Theme"}
          </button>

          <div role="separator" className="-mx-1 my-1 h-px bg-border-muted" />

          <form action={signOut}>
            <button type="submit" className={MENU_ROW} role="menuitem">
              <LogOut size={16} strokeWidth={1.75} className="shrink-0" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// Rounded 8px inside the menu's 12px with 4px padding, so the corners stay concentric xdd
const MENU_ROW =
  "flex h-8 w-full items-center gap-2.5 rounded-sm px-2 text-left text-[13px] text-muted-fg transition-colors duration-150 hover:bg-hover hover:text-foreground focus-visible:bg-hover focus-visible:text-foreground focus-visible:outline-none";

const AVATAR =
  "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent bg-cover bg-center text-xs font-semibold text-accent-fg ring-1 ring-inset ring-foreground/10";
