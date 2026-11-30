"use client";

import { useState, useRef, useEffect } from "react";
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
  colorClass?: string;
};

export const DIRECTION_OPTIONS: SelectOption[] = [
  {
    value: "long",
    label: "Long",
    icon: <ArrowUp size={12} strokeWidth={2.5} />,
    // Neutral color, long/short is not a win or loss.
    colorClass: "text-foreground",
  },
  {
    value: "short",
    label: "Short",
    icon: <ArrowDown size={12} strokeWidth={2.5} />,
    colorClass: "text-foreground",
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

export const TRADE_KIND_OPTIONS: SelectOption[] = [
  { value: "impulsive", label: "Impulsive", icon: <Zap size={14} /> },
  { value: "doubtful", label: "Doubtful", icon: <CircleHelp size={14} /> },
  { value: "clear", label: "Clear", icon: <Crosshair size={14} /> },
];

type DropdownPos = { top: number; left: number; minWidth: number };

type Props = {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  variant?: "field" | "cell" | "inline";
  className?: string;
};

export default function StyledSelect({
  value,
  options,
  onChange,
  variant = "field",
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<DropdownPos | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  const openDropdown = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({
      top: rect.bottom + 6,
      left: rect.left,
      minWidth: Math.max(rect.width, 160),
    });
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inDropdown = dropdownRef.current?.contains(target);
      if (!inTrigger && !inDropdown) setOpen(false);
    };
    // Escape closes and gives focus back to the trigger.
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const triggerCls =
    variant === "field"
      ? [
          "w-full h-9 flex items-center gap-2 px-3 py-2 text-[13px] rounded-md",
          // Same field tokens as the inputs so they match.
          "border border-(--field-border) bg-(--field-bg) hover:border-(--field-border-hover)",
          "transition-colors duration-100 cursor-pointer",
          selected.colorClass ?? "text-foreground",
        ].join(" ")
      : variant === "inline"
        ? [
            "inline-flex items-center gap-1.5 text-sm rounded-md px-2 py-1",
            "bg-transparent hover:bg-surface-overlay",
            "cursor-pointer transition-colors duration-150",
            selected.colorClass ?? "text-foreground",
          ].join(" ")
        : [
            // Smaller field for editing inside a table row.
            "w-full h-8 flex items-center gap-1.5 px-2 text-[13px] rounded-md",
            "border border-(--field-border) bg-(--field-bg) hover:border-(--field-border-hover)",
            "cursor-pointer transition-colors duration-100",
            selected.colorClass ?? "text-foreground",
          ].join(" ");

  const dropdown =
    open && pos && typeof document !== "undefined"
      ? createPortal(
          <div
            data-slot="select-popup"
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              minWidth: pos.minWidth,
              zIndex: 9999,
            }}
            // 1px gap so two highlighted rows don't merge into one block.
            className="panel glass-menu border border-border rounded-xl elevated-lg flex flex-col gap-px p-1.5 overflow-hidden origin-top-left animate-in fade-in-0 zoom-in-95 duration-150 motion-reduce:animate-none"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  // Only hover gets a background, the selected one just shows the check.
                  className="group flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] text-foreground outline-none transition-colors duration-100 hover:bg-hover focus-visible:bg-hover"
                >
                  {opt.icon && (
                    <span
                      className={`flex w-4 shrink-0 items-center ${
                        opt.colorClass ??
                        "text-muted-fg group-hover:text-foreground group-focus-visible:text-foreground"
                      }`}
                    >
                      {opt.icon}
                    </span>
                  )}
                  <span className="flex-1 truncate text-left">{opt.label}</span>
                  <Check
                    size={14}
                    aria-hidden
                    className={`ml-2 shrink-0 text-foreground ${isSelected ? "" : "invisible"}`}
                  />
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
        ref={triggerRef}
        type="button"
        onClick={openDropdown}
        aria-haspopup="true"
        aria-expanded={open}
        className={triggerCls}
      >
        {selected.icon && <span className="shrink-0">{selected.icon}</span>}
        <span>{selected.label}</span>
        <ChevronDown
          size={11}
          strokeWidth={2}
          className={[
            "ml-auto shrink-0 opacity-40 transition-transform duration-100",
            open ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>
      {dropdown}
    </div>
  );
}
