"use client";

import Link from "next/link";
import { Menu } from "@base-ui/react/menu";
import { Notebook, Newspaper, Plus } from "lucide-react";

const ITEMS = [
  { href: "/journals/new", label: "Journal", Icon: Notebook },
  { href: "/newsletters/new", label: "Newsletter", Icon: Newspaper },
];

export default function NewMenu() {
  return (
    <Menu.Root>
      {/* Drawn like the other sidebar rows */}
      <Menu.Trigger className="nav-link nav-new flex h-7.5 w-full pointer-coarse:h-9 cursor-pointer items-center gap-2 rounded-sm px-2.75 text-[13px]">
        <Plus size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        New
      </Menu.Trigger>
      {/* Portal draws the menu in <body>, so the sidebar can't cut it */}
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="start" className="z-60">
          <Menu.Popup className="panel glass-menu glass-dense w-44 origin-(--transform-origin) rounded-2xl border border-border p-1 elevated-lg outline-none transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-97 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none">
            {/* The label has to be inside a group, and screen readers read it with the items */}
            <Menu.Group>
              <Menu.GroupLabel className="select-none px-2 pt-1.5 pb-1 text-[11px] font-medium text-muted-fg">
                Create
              </Menu.GroupLabel>
              {ITEMS.map(({ href, label, Icon }) => (
                <Menu.LinkItem
                  key={href}
                  // Uses the Next link instead of a plain <a>, so the page doesn't reload
                  render={<Link href={href} />}
                  // Links don't close the menu by default
                  closeOnClick
                  className="flex h-8 items-center gap-2.5 rounded-sm px-2 text-[13px] text-foreground outline-none! data-highlighted:bg-hover pointer-coarse:h-9"
                >
                  <Icon
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-muted-fg"
                  />
                  {label}
                </Menu.LinkItem>
              ))}
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
