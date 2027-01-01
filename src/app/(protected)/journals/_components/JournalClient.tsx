"use client";

import { useState, useEffect } from "react";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import JournalListView from "../_components/JournalListView";
import JournalCalendarView from "./JournalCalendarView";
import ToggleFavoriteStar from "@/app/components/ToggleFavoriteStar";
import EditJournalModal from "../_components/EditJournalModal";
import NewTradeFormModal from "../../NewTradeFormModal";
import StatsSection from "@/app/(protected)/journals/_components/StatsSection";
import { JournalClientPops } from "@/lib/types/journal";
import { toDateKey } from "@/lib/utils/date";
import { daysSince } from "@/lib/utils/format";
import { AnimatePresence } from "framer-motion";
import { LayoutList, CalendarDays, Plus, Pencil } from "lucide-react";

type View = "list" | "calendar";

const CARD =
  "overflow-hidden rounded-2xl border border-border bg-surface shadow-(--shadow-card)";

export default function JournalClient({
  trades,
  journalId,
  journalName,
  description,
  isFavorite,
  icon,
  iconColor,
}: JournalClientPops) {
  const [view, setView] = useState<View>("list");
  const [modalDate, setModalDate] = useState<string | null>(null);
  const [isEditingJournal, setIsEditingJournal] = useState(false);

  useSetBreadcrumbs([{ label: journalName }]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "n" || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable], [role=menu]"))
        return;
      if (document.querySelector("[aria-modal='true']")) return;
      e.preventDefault();
      setModalDate(toDateKey(new Date()));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const lastTrade = trades.reduce<string | null>(
    (max, t) => (max === null || t.date > max ? t.date : max),
    null,
  );
  const status =
    lastTrade === null
      ? "Empty"
      : daysSince(lastTrade) <= 14
        ? "Active"
        : "Idle";

  const viewToggle = (
    <div role="group" aria-label="View" className="segmented segmented-sm">
      <button
        onClick={() => setView("list")}
        aria-label="List view"
        aria-pressed={view === "list"}
        className="segmented-item"
      >
        <LayoutList size={14} />
      </button>
      <button
        onClick={() => setView("calendar")}
        aria-label="Calendar view"
        aria-pressed={view === "calendar"}
        className="segmented-item"
      >
        <CalendarDays size={14} />
      </button>
    </div>
  );

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <AnimatePresence>
        {modalDate && (
          <NewTradeFormModal
            key="new-trade"
            onClose={() => setModalDate(null)}
            defaultDate={modalDate}
            journalId={journalId}
          />
        )}
        {isEditingJournal && (
          <EditJournalModal
            key="edit-journal"
            journalId={journalId}
            name={journalName}
            description={description}
            icon={icon}
            iconColor={iconColor}
            tradeCount={trades.length}
            onClose={() => setIsEditingJournal(false)}
          />
        )}
      </AnimatePresence>

      {/* Block, not flex, or the stats grid shrinks to its content. */}
      <div className="mx-auto w-full max-w-7xl shrink-0 mt-2.5 pt-6 md:pt-8 pb-4">
        <div>
          <div className="flex items-center gap-1">
            <h1 className="text-[1.875rem] text-foreground">{journalName}</h1>
            <span className="chip ml-1.5 mr-0.5">{status}</span>
            <ToggleFavoriteStar journalId={journalId} isFavorite={isFavorite} />
            <button
              onClick={() => setIsEditingJournal(true)}
              className="icon-chip text-muted-fg hover:text-accent"
              aria-label="Edit journal"
            >
              <Pencil size={15} strokeWidth={2} />
            </button>
          </div>
          {description && (
            <p className="text-sm text-muted-fg mt-1">{description}</p>
          )}
          <StatsSection trades={trades} />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col pt-2 pb-6">
        <div className={`${CARD} flex min-h-80 max-h-full flex-col`}>
          <header className="flex h-13 shrink-0 items-center gap-2 border-b border-border-muted pl-5 pr-3">
            <h2 className="text-[14px] font-semibold text-foreground">
              Trades
            </h2>
            <span className="chip font-mono tabular-nums">{trades.length}</span>
            <div className="ml-2">{viewToggle}</div>
            <button
              onClick={() => setModalDate(toDateKey(new Date()))}
              className="btn btn-primary btn-xs ml-auto shrink-0"
            >
              <Plus size={13} strokeWidth={2.5} />
              Add trade
              <kbd className="kbd-hint" aria-keyshortcuts="N">
                N
              </kbd>
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {view === "list" ? (
              <JournalListView trades={trades} />
            ) : (
              <JournalCalendarView
                trades={trades}
                onAddTrade={(date) => setModalDate(date)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
