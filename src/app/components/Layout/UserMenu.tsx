"use client";

import { startTransition } from "react";
import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { useTheme } from "./ThemeProvider";
import { LogOut, Moon, Settings, Sun } from "lucide-react";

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
    <Menu.Root>
      <Menu.Trigger
        className="flex cursor-pointer rounded-full border border-transparent p-0.5 transition-colors duration-150 hover:border-border-base/60 data-popup-open:border-border-base"
        aria-label={`Account menu for ${displayName}`}
      >
        <span className={AVATAR} style={avatarStyle}>
          {!avatarUrl && initials}
        </span>
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-60">
          <Menu.Popup className="panel glass-menu w-60 origin-(--transform-origin) rounded-2xl p-1 elevated-lg outline-none transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-97 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none">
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

            <Menu.Separator className="-mx-1 my-1 h-px bg-border-muted" />

            <Menu.LinkItem
              render={<Link href="/settings?tab=account" />}
              closeOnClick
              className={MENU_ROW}
            >
              <Settings size={16} strokeWidth={1.75} className="shrink-0" />
              Settings
            </Menu.LinkItem>

            <Menu.Item
              onClick={toggleTheme}
              disabled={!mounted}
              closeOnClick={false}
              className={MENU_ROW}
            >
              <NextThemeIcon
                size={16}
                strokeWidth={1.75}
                className="shrink-0"
              />
              {nextTheme === "light" ? "Light" : "Dark"} mode
            </Menu.Item>

            <Menu.Separator className="-mx-1 my-1 h-px bg-border-muted" />

            <Menu.Item
              onClick={() => startTransition(() => signOut())}
              className={MENU_ROW}
            >
              <LogOut size={16} strokeWidth={1.75} className="shrink-0" />
              Sign out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

// Rounded 8px inside the menu's 12px with 4px padding, so the corners stay concentric xdd
const MENU_ROW =
  "flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-sm px-2 text-left text-[13px] text-muted-fg transition-colors duration-150 outline-none! data-highlighted:bg-hover data-highlighted:text-foreground";

const AVATAR =
  "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent bg-cover bg-center text-xs font-semibold text-accent-fg ring-1 ring-inset ring-foreground/10";
