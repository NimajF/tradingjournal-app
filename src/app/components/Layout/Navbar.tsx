"use client";

import Link from "next/link";
import type { CurrentUser } from "@/lib/types/user";
import { navLinks } from "@/lib/data/navigation";
import UserMenu from "./UserMenu";
import BrandMark from "./BrandMark";
import { useHeadroom } from "@/lib/hooks/useHeadroom";
import { Menu } from "lucide-react";

type NavbarProps = {
  user: CurrentUser | null;
  onMenuClick?: () => void;
  autoHide?: boolean;
};

export default function Navbar({
  user,
  onMenuClick,
  autoHide = false,
}: NavbarProps) {
  const { hidden, scrolled } = useHeadroom(autoHide);

  return (
    <header
      inert={hidden}
      data-clear={scrolled ? undefined : ""}
      className={`sticky top-0 z-50 border-b border-border-muted glass-bar transition-[opacity,translate,border-color] duration-200 data-clear:border-transparent motion-reduce:transition-none ${
        hidden
          ? "-translate-y-full opacity-0 pointer-events-none has-aria-expanded:translate-y-0 has-aria-expanded:opacity-100 has-aria-expanded:pointer-events-auto"
          : ""
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-14">
        <div className="flex items-center gap-2">
          {onMenuClick && (
            <div className="md:hidden">
              <button
                onClick={onMenuClick}
                className="btn btn-muted p-2"
                aria-label="Open menu"
              >
                <Menu size={18} />
              </button>
            </div>
          )}

          <Link
            href="/"
            className="rounded-md [&_svg]:transition-[rotate] [&_svg]:duration-300 [&_svg]:ease-out hover:[&_svg]:-rotate-8 motion-reduce:[&_svg]:transition-none"
          >
            <BrandMark nameClassName="hidden sm:block" />
          </Link>
        </div>
        {!user && (
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="btn btn-muted btn-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1">
          {user ? (
            <div className="flex items-center gap-1">
              <Link
                href="/journals"
                className="mr-1 rounded-md px-2 py-1.5 text-sm text-foreground/75 transition-colors duration-150 hover:text-foreground"
              >
                My Workspace
              </Link>
              <UserMenu
                email={user.email}
                username={user.username}
                avatarUrl={user.avatarUrl}
              />
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link
                href="/register"
                className="btn btn-primary btn-sm btn-cta ml-1"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
