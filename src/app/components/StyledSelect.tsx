"use client";

import { useState, useRef, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Minus,
  ChevronDown,
  Zap,
  CircleHelp,
  Crosshair,
} from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  // Colors the label and the icon
  colorClass?: string;
  // Colors only the icon, the label stays neutral
  iconClass?: string;
};

export const DIRECTION_OPTIONS: SelectOption[] = [
  {
    value: "long",
    label: "Long",
    icon: <ArrowUp size={12} strokeWidth={2.5} />,
    colorClass: "text-profit",
    iconClass: "text-profit", // Long
  },
  {
    value: "short",
    label: "Short",
    icon: <ArrowDown size={12} strokeWidth={2.5} />,
    colorClass: "text-loss",
    iconClass: "text-loss", // Short
  },
];

export const RESULT_OPTIONS: SelectOption[] = [
  {
    value: "win",
    label: "Win",
    icon: <Check size={12} strokeWidth={2.5} />,
    colorClass: "text-profit",
  },
  {
    value: "loss",
    label: "Loss",
    icon: <X size={12} strokeWidth={2.5} />,
    colorClass: "text-loss",
  },
  {
    value: "breakeven",
    label: "Even",
    icon: <Minus size={12} strokeWidth={2.5} />,
    colorClass: "text-muted-fg",
  },
];

// Warning and info, never profit or loss. How you entered is not how it went.
export const TRADE_KIND_OPTIONS: SelectOption[] = [
  {
    value: "impulsive",
    label: "Impulsive",
    icon: <Zap size={14} />,
    iconClass: "text-warning",
  },
  {
    value: "doubtful",
    label: "Doubtful",
    icon: <CircleHelp size={14} />,
    iconClass: "text-muted-fg",
  },
  {
    value: "clear",
    label: "Clear",
    icon: <Crosshair size={14} />,
    iconClass: "text-info",
  },
];

type DropdownPos = {
  top?: number;
  bottom?: number;
  left: number;
  minWidth: number;
};

const ITEM_H = 28;
const MENU_PAD = 4;

type Props = {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  variant?: "field" | "cell" | "inline" | "property";
  className?: string;
  id?: string;
};

export default function StyledSelect({
  value,
  options,
  onChange,
  variant = "field",
  className,
  id,
}: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<DropdownPos | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const autoId = useId();
  const triggerId = id ?? autoId;

  const selected = options.find((o) => o.value === value) ?? options[0];
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const openDropdown = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuH = options.length * (ITEM_H + 1) + MENU_PAD * 2;
    const below = window.innerHeight - rect.bottom;
    const up = below < menuH + 12 && rect.top > below;
    setPos({
      ...(up
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
      left: rect.left,
      minWidth: Math.max(rect.width, 176),
    });
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const pick = (next: string) => {
    onChange(next);
    close();
  };

  const items = () =>
    Array.from(
      dropdownRef.current?.querySelectorAll<HTMLButtonElement>(
        "[role=menuitemradio]",
      ) ?? [],
    );

  useEffect(() => {
    if (!open) return;
    items()[selectedIndex]?.focus();
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const handleDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inDropdown = dropdownRef.current?.contains(target);
      if (!inTrigger && !inDropdown) setOpen(false);
    };

    // Closing unmounts the menu, so focus goes back to the trigger if it was inside
    const dismiss = () => {
      const hadFocus = dropdownRef.current?.contains(document.activeElement);
      setOpen(false);
      if (hadFocus) triggerRef.current?.focus({ preventScroll: true }); // preventScroll so the page doesn't jump if the trigger is offscreen
    };

    // The menu is fixed, so it would stay behind if the page scrolled.
    const handleScroll = (e: Event) => {
      if (dropdownRef.current?.contains(e.target as Node)) return;
      dismiss();
    };
    const handleResize = dismiss;
    document.addEventListener("mousedown", handleDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("mousedown", handleDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (n: number) =>
      list[(n + list.length) % list.length]?.focus();

    if (e.key === "ArrowDown") focusAt(i + 1);
    else if (e.key === "ArrowUp") focusAt(i - 1);
    else if (e.key === "Home") focusAt(0);
    else if (e.key === "End") focusAt(list.length - 1);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") return close();
    else if (/^[1-9]$/.test(e.key) && options[Number(e.key) - 1])
      pick(options[Number(e.key) - 1].value);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const onTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (open || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    openDropdown();
  };

  const triggerCls =
    variant === "field"
      ? [
          "w-full h-9 flex items-center gap-2 px-3 py-2 text-[13px] rounded-md",
          "border border-(--field-border) bg-(--field-bg) hover:border-(--field-border-hover)",
          "transition-colors duration-100 cursor-pointer",
          selected.colorClass ?? "text-foreground",
        ].join(" ")
      : variant === "property"
        ? // -ml-1.5 puts the text, not the wash, on the values' line.
          "-ml-1.5 inline-flex h-6.5 items-center gap-1.5 rounded-xs px-1.5 text-[13px] text-foreground cursor-pointer transition-colors duration-100 hover:bg-hover aria-expanded:bg-hover"
        : variant === "inline"
          ? [
              "inline-flex items-center gap-1.5 text-sm rounded-md px-2 py-1",
              "bg-transparent hover:bg-surface-overlay",
              "cursor-pointer transition-colors duration-150",
              selected.colorClass ?? "text-foreground",
            ].join(" ")
          : [
              "w-full h-8 flex items-center gap-1.5 px-2 text-[13px] rounded-md",
              "border border-(--field-border) bg-(--field-bg) hover:border-(--field-border-hover)",
              "cursor-pointer transition-colors duration-100",
              selected.colorClass ?? "text-foreground",
            ].join(" ");

  const showShortcuts = options.length <= 9;

  const dropdown =
    open && pos && typeof document !== "undefined"
      ? createPortal(
          <div
            data-slot="select-popup"
            ref={dropdownRef}
            role="menu"
            aria-labelledby={triggerId}
            onKeyDown={onMenuKeyDown}
            style={{
              position: "fixed",
              top: pos.top,
              bottom: pos.bottom,
              left: pos.left,
              minWidth: pos.minWidth,
              zIndex: 9999,
            }}
            // 1px gap so two highlighted rows don't merge into one block.
            className={`panel glass-menu flex flex-col gap-px overflow-hidden rounded-[calc(var(--radius-md)+4px)] border border-border p-1 elevated-lg animate-in fade-in-0 duration-150 motion-reduce:animate-none ${
              pos.bottom !== undefined
                ? "origin-bottom-left slide-in-from-bottom-1"
                : "origin-top-left slide-in-from-top-1"
            }`}
          >
            {options.map((opt, i) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  tabIndex={-1}
                  onClick={() => pick(opt.value)}
                  // Hover moves focus, so mouse and keyboard share one highlight.
                  onMouseMove={(e) => e.currentTarget.focus()}
                  className="group flex h-7 w-full shrink-0 items-center gap-2 rounded-md px-2 text-[13px] text-foreground outline-none! transition-colors duration-75 focus:bg-hover"
                >
                  {opt.icon && (
                    <span
                      className={`flex w-4 shrink-0 items-center justify-center ${
                        opt.iconClass ?? opt.colorClass ?? "text-muted-fg"
                      }`}
                    >
                      {opt.icon}
                    </span>
                  )}
                  <span className="flex-1 truncate text-left">{opt.label}</span>
                  <Check
                    size={13}
                    strokeWidth={2.25}
                    aria-hidden
                    className={`ml-3 shrink-0 text-foreground ${isSelected ? "" : "invisible"}`}
                  />
                  {showShortcuts && (
                    <kbd
                      aria-hidden
                      className="w-2.5 shrink-0 text-right font-mono text-[11px] text-subtle-fg"
                    >
                      {i + 1}
                    </kbd>
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={`relative ${className ?? ""}`}>
      <button
        data-slot="select-trigger"
        data-variant={variant}
        id={triggerId}
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close(false) : openDropdown())}
        onKeyDown={onTriggerKeyDown}
        aria-haspopup="menu"
        aria-expanded={open}
        className={triggerCls}
      >
        {selected.icon && (
          <span className={`shrink-0 ${selected.iconClass ?? ""}`}>
            {selected.icon}
          </span>
        )}
        <span>{selected.label}</span>
        {variant !== "property" && (
          <ChevronDown
            size={11}
            strokeWidth={2}
            className={[
              "ml-auto shrink-0 opacity-40 transition-transform duration-100",
              open ? "rotate-180" : "",
            ].join(" ")}
          />
        )}
      </button>
      {dropdown}
    </div>
  );
}
