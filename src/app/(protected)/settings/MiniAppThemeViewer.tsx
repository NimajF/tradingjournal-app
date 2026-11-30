"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Star, TrendingDown, TrendingUp } from "lucide-react";

// Toy version of the journal page, made of blocks instead of text. It only
// uses theme tokens, so it repaints with whatever palette is picked.

type Row = {
  id: number;
  win: boolean;
  sym: string;
  pnl: string;
  long: boolean;
};

// The loop goes through these and adds one to the top of the table each time.
const SPECS: Omit<Row, "id">[] = [
  { win: true, sym: "w-7", pnl: "w-9", long: true },
  { win: false, sym: "w-9", pnl: "w-6", long: false },
  { win: true, sym: "w-6", pnl: "w-10", long: true },
  { win: true, sym: "w-8", pnl: "w-7", long: false },
  { win: false, sym: "w-7", pnl: "w-8", long: true },
];
const VISIBLE = 5;
const COLS =
  "grid grid-cols-[minmax(0,1fr)_2.75rem_2.75rem] items-center gap-2 px-3 sm:grid-cols-[2.75rem_minmax(0,1fr)_2.25rem_2.75rem_2.75rem]";
const EXPO = [0.16, 1, 0.3, 1] as const;
const bar = "h-1.5 rounded-full";

export default function MiniAppThemeViewer() {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [tick, setTick] = useState(0);
  const active = hovered && !reduced;

  // Only plays while the pointer is over it.
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 2200);
    return () => clearInterval(id);
  }, [active]);

  // Newest first. Row ids keep growing so each new one animates in.
  const rows: Row[] = Array.from({ length: VISIBLE }, (_, i) => {
    const id = tick + VISIBLE - 1 - i;
    return { id, ...SPECS[id % SPECS.length] };
  });
  const wins = rows.filter((r) => r.win).length;

  return (
    // The hover goes on the frame because the content inside is inert.
    <div
      aria-hidden
      onPointerEnter={() => {
        setHovered(true);
        // First trade comes in right away so the hover feels like it did something.
        if (!reduced) setTick((t) => t + 1);
      }}
      onPointerLeave={() => setHovered(false)}
      className="select-none rounded-2xl border border-border bg-background p-1.5 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.55)]"
    >
      <div
        inert
        className="pointer-events-none flex h-72 gap-1.5 overflow-hidden rounded-xl border border-border bg-view p-1.5"
      >
        {/* Sidebar */}
        <aside className="hidden w-30 shrink-0 flex-col rounded-xl border border-border bg-surface p-2 sm:flex">
          <div className="flex items-center gap-1.5 px-1 pt-1 pb-4">
            <span className="h-3.5 w-2.5 rounded-[3px] bg-muted-fg" />
            <span className={`${bar} w-12 bg-foreground/75`} />
          </div>
          <span className="mx-1.5 mb-2 h-1 w-8 rounded-full bg-subtle-fg/50" />
          <div className="space-y-0.5">
            <NavItem active />
            <div className="ml-3 space-y-1 border-l border-border-muted py-1 pl-2">
              <span
                className={`relative block ${bar} w-11 bg-foreground/70 before:absolute before:-left-2 before:-inset-y-1 before:w-px before:bg-accent`}
              />
              <span className={`block ${bar} w-8 bg-muted-fg/40`} />
            </div>
            <NavItem />
            <NavItem />
          </div>
          <div className="mt-auto flex items-center gap-1.5 rounded-lg border border-border-muted bg-surface-alt p-1.5">
            <span className="size-4 shrink-0 rounded-full bg-accent" />
            <div className="min-w-0 flex-1 space-y-1">
              <span className={`block ${bar} w-10 bg-foreground/70`} />
              <span className="block h-1 w-12 rounded-full bg-muted-fg/40" />
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {/* Header with breadcrumbs */}
          <header className="flex h-8 shrink-0 items-center justify-between rounded-xl border border-border bg-surface px-2.5">
            <div className="flex items-center gap-1.5">
              <span className={`${bar} w-10 bg-subtle-fg/50`} />
              <span className="h-2 w-px rotate-20 bg-subtle-fg/50" />
              <span className={`${bar} w-9 bg-muted-fg/50`} />
              <span className="h-2 w-px rotate-20 bg-subtle-fg/50" />
              <span className="flex h-4 items-center rounded-[5px] bg-(--nav-bg) px-1.5 shadow-[inset_0_0_0_1px_var(--nav-edge)]">
                <span className={`${bar} w-10 bg-(--nav-fg)`} />
              </span>
            </div>
            <span className="size-4 rounded-full bg-accent" />
          </header>

          {/* Journal page */}
          <div className="min-h-0 flex-1 px-2 pt-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-24 rounded-full bg-foreground/85" />
              <span className="h-3 w-7 rounded-xs bg-foreground/6.5" />
              <Star size={9} className="fill-accent text-accent" />
            </div>
            <span className={`mt-1.5 block ${bar} w-40 bg-muted-fg/35`} />

            {/* Stats */}
            <div className="mt-3 grid grid-cols-3 rounded-xl border border-border bg-surface">
              <Stat>
                <span className="h-2.5 w-7 rounded-full bg-foreground/80" />
              </Stat>
              <Stat divided>
                <span className="h-2.5 w-6 rounded-full bg-foreground/80" />
                <motion.span
                  layout
                  className="h-1.5 rounded-full bg-profit"
                  style={{ width: wins * 5 }}
                />
                <motion.span
                  layout
                  className="h-1.5 rounded-full bg-loss"
                  style={{ width: (VISIBLE - wins) * 5 }}
                />
              </Stat>
              <Stat divided>
                <span className="h-2.5 w-3 rounded-full bg-profit" />
                <span className="h-2.5 w-9 rounded-full bg-foreground/80" />
              </Stat>
            </div>

            {/* Trades table */}
            <div className="mt-2 overflow-hidden rounded-xl border border-border bg-surface">
              <div className="flex h-7 items-center gap-1.5 border-b border-border-muted px-3">
                <span className={`${bar} w-9 bg-foreground/80`} />
                <span className="h-2.5 w-5 rounded-xs bg-foreground/6.5" />
              </div>
              <div className="h-36 overflow-hidden mask-[linear-gradient(to_bottom,black_50%,transparent)]">
                <AnimatePresence initial={false}>
                  {rows.map((r, i) => (
                    <motion.div
                      key={r.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 28 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.5, ease: EXPO }}
                      className={`${COLS} overflow-hidden transition-colors duration-700 ${
                        i === 0 && active
                          ? "bg-selected"
                          : i % 2
                            ? "bg-[color-mix(in_srgb,var(--foreground)_2.5%,transparent)]"
                            : ""
                      }`}
                    >
                      <span
                        className={`hidden ${bar} w-9 bg-muted-fg/35 sm:block`}
                      />
                      <span className="flex items-center gap-1.5">
                        <span className="size-2.5 shrink-0 rounded-full bg-muted-fg/45" />
                        <span className={`${bar} ${r.sym} bg-foreground/75`} />
                      </span>
                      <span className="hidden h-3 w-7 items-center gap-0.5 rounded-xs bg-foreground/6.5 px-1 sm:flex">
                        {r.long ? (
                          <ArrowUp size={7} strokeWidth={3} className="shrink-0 text-foreground" />
                        ) : (
                          <ArrowDown size={7} strokeWidth={3} className="shrink-0 text-foreground" />
                        )}
                        <span className="h-1 flex-1 rounded-full bg-muted-fg/40" />
                      </span>
                      <span
                        className={`ml-auto ${bar} ${r.pnl} ${r.win ? "bg-profit" : "bg-loss"}`}
                      />
                      <span className="ml-auto flex h-3 w-9 items-center gap-1 rounded-xs bg-foreground/6.5 px-1">
                        {r.win ? (
                          <TrendingUp size={8} strokeWidth={3} className="shrink-0 text-profit" />
                        ) : (
                          <TrendingDown size={8} strokeWidth={3} className="shrink-0 text-loss" />
                        )}
                        <span className="h-1 flex-1 rounded-full bg-muted-fg/40" />
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavItem({ active = false }: { active?: boolean }) {
  return (
    <div
      className={`flex h-5 items-center gap-1.5 rounded-md px-1.5 ${active ? "bg-(--nav-bg)" : ""}`}
    >
      <span
        className={`size-2 rounded-[3px] ${active ? "bg-(--nav-icon)" : "bg-muted-fg/50"}`}
      />
      <span
        className={`${bar} ${active ? "w-11 bg-(--nav-fg)" : "w-10 bg-muted-fg/45"}`}
      />
    </div>
  );
}

function Stat({
  divided = false,
  children,
}: {
  divided?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`px-2.5 py-2 ${divided ? "border-l border-border-muted" : ""}`}
    >
      <span className="block h-1 w-8 rounded-full bg-muted-fg/40" />
      <div className="mt-2 flex items-center gap-1">{children}</div>
    </div>
  );
}
