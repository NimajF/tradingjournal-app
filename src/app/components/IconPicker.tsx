"use client";

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import {
  ICON_COLORS,
  ICON_GROUPS,
  type IconColor,
} from "@/lib/constants/entityIcons";
import EntityIcon from "@/app/components/EntityIcon";

export type IconValue = { icon: string | null; color: string | null };

type Props = IconValue & {
  kind: "journal" | "newsletter";
  // "tile" is the big one in the forms. In the editor, "cover" overlaps the
  // cover image and "ghost" goes next to the Add cover button.
  // "row" is the small one in the sidebar
  variant?: "tile" | "cover" | "ghost" | "row";
  label?: string; // accessible name for the row variant, which has no visible text
  onChange: (value: IconValue) => void;
};

const SWATCHES: (IconColor | null)[] = [null, ...ICON_COLORS]; // null means no color

export default function IconPicker({
  kind,
  icon,
  color,
  variant = "tile", // used when the caller doesn't pass one, like the forms
  label,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  // Keeps the groups and drops the ones left empty
  const groups = ICON_GROUPS.map((group) => ({
    label: group.label,
    names: Object.keys(group.icons).filter((name) => name.includes(q)),
  })).filter((group) => group.names.length > 0);

  // A new key restarts the animation on every pick, never on first render
  const look = `${icon}-${color}`;
  const [initialLook] = useState(look);
  const mark = (size: number, strokeWidth?: number) => (
    <span
      key={look}
      className={`grid place-items-center ${look === initialLook ? "" : "icon-pop"}`}
    >
      <EntityIcon
        kind={kind}
        icon={icon}
        color={color}
        size={size}
        strokeWidth={strokeWidth}
      />
    </span>
  );

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery(""); // starts clean next time
      }}
    >
      {variant === "row" ? (
        <Popover.Trigger
          type="button"
          aria-label={label}
          title="Change icon"
          className="grid size-5.5 place-items-center rounded-sm hover:bg-foreground/8 data-popup-open:bg-foreground/8"
        >
          {mark(16, 1.75)}
        </Popover.Trigger>
      ) : variant === "cover" ? (
        // Solid fill, it sits on top of a photo
        <Popover.Trigger
          type="button"
          aria-label="Change icon"
          title="Change icon"
          className="grid size-10 place-items-center rounded-xl border border-border bg-surface text-muted-fg elevated-md transition-colors duration-150 hover:bg-surface-alt hover:text-foreground data-popup-open:bg-surface-alt data-popup-open:text-foreground"
        >
          {mark(20)}
        </Popover.Trigger>
      ) : variant === "tile" ? (
        // One button, so the tile and the text both open the picker
        <Popover.Trigger
          type="button"
          className="group flex w-fit items-center gap-3 rounded-md text-left"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-md border border-(--field-border) bg-(--field-bg) text-foreground transition-colors duration-150 group-hover:border-(--field-border-hover) group-hover:bg-hover group-data-popup-open:border-(--field-border-hover) group-data-popup-open:bg-hover">
            {mark(22, 1.5)}
          </span>
          <span className="btn btn-muted btn-sm group-hover:bg-hover! group-data-popup-open:bg-hover!">
            Change icon
          </span>
        </Popover.Trigger>
      ) : (
        <Popover.Trigger
          type="button"
          className="btn btn-sm text-subtle-fg hover:bg-hover hover:text-foreground data-popup-open:bg-hover data-popup-open:text-foreground"
        >
          {mark(14)}
          Change icon
        </Popover.Trigger>
      )}
      <Popover.Portal>
        {/* Above the modal, which sits at z-50 */}
        <Popover.Positioner sideOffset={6} align="start" className="z-60">
          <Popover.Popup
            aria-label="Icon and color"
            // Keeps Escape from closing the modal behind too
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              e.preventDefault();
              setOpen(false);
              setQuery("");
            }}
            className="panel glass-menu w-72 origin-(--transform-origin) rounded-xl border border-border p-2 elevated-lg transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons"
              aria-label="Search icons"
              className="mb-2 h-8 w-full rounded-md border px-2.5 text-[13px] placeholder:text-subtle-fg"
            />
            <div className="flex justify-between border-b border-border-muted pb-2">
              {SWATCHES.map((c) => (
                <button
                  key={c ?? "none"}
                  type="button"
                  aria-label={c ?? "No color"}
                  aria-pressed={color === c}
                  onClick={() => onChange({ icon, color: c })}
                  className="group grid size-7 place-items-center rounded-md hover:bg-hover"
                >
                  <span
                    data-icon-color={c ?? undefined}
                    className="size-3.5 rounded-full bg-current group-aria-pressed:outline-2 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-current"
                  />
                </button>
              ))}
            </div>
            <div className="mt-2 max-h-56 overflow-y-auto">
              {groups.map((group) => (
                <div key={group.label} role="group" aria-label={group.label}>
                  <p className="px-1 pt-2 pb-1 text-[11px] font-medium text-muted-fg">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-8 gap-0.5">
                    {group.names.map((name) => (
                      <button
                        key={name}
                        type="button"
                        aria-label={name}
                        title={name}
                        aria-pressed={icon === name}
                        onClick={() => onChange({ icon: name, color })}
                        className="grid h-8 place-items-center rounded-md text-muted-fg hover:bg-hover hover:text-foreground aria-pressed:bg-foreground/8 aria-pressed:text-foreground aria-pressed:ring-1 aria-pressed:ring-inset aria-pressed:ring-border-base"
                      >
                        <EntityIcon
                          kind={kind}
                          icon={name}
                          color={color}
                          size={15}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {groups.length === 0 && (
                <p className="py-6 text-center text-xs text-muted-fg">
                  No icons found
                </p>
              )}
            </div>
            <div className="mt-2 flex justify-end border-t border-border-muted pt-2">
              <button
                type="button"
                onClick={() => onChange({ icon: null, color: null })}
                disabled={!icon && !color}
                className="btn btn-ghost btn-xs text-muted-fg"
              >
                Reset to default
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
