import { Star } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export type DemoJournal = {
  name: string;
  description: string;
  trades: number;
  last: string;
  favorite?: boolean;
};

// The four journals JournalsRail shows.
export const DEMO_JOURNALS: DemoJournal[] = [
  {
    name: "Day Trading",
    description: "Intraday setups on US equities. Three trades a session, max.",
    trades: 142,
    last: "today",
    favorite: true,
  },
  {
    name: "Swing Setups",
    description: "Multi-day holds off the weekly levels.",
    trades: 58,
    last: "2 days ago",
  },
  {
    name: "Options Backtests",
    description: "Paper runs before any size goes on. Defined risk only.",
    trades: 23,
    last: "yesterday",
  },
  {
    name: "Mentorship Notes",
    description: "What the desk reviewed on Fridays.",
    trades: 9,
    last: "last week",
  },
];

// Copy of JournalCard from JournalsList.tsx. `lit` shows the hover state, the
// rail uses it to mark the journal that just got a trade.
export default function DemoJournalCard({ journal, lit = false }: { journal: DemoJournal; lit?: boolean }) {
  const { name, description, trades, last, favorite } = journal;
  return (
    <div
      className={`flex min-h-39 flex-col rounded-2xl border bg-surface p-5 transition-[transform,box-shadow,border-color] duration-(--dur-3) ease-(--ease) ${
        lit ? "-translate-y-0.5 border-(--lift-edge) shadow-(--shadow-lift)" : "border-border shadow-(--shadow-card)"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-[17px] font-semibold leading-snug tracking-[-0.02em] text-foreground">{name}</p>
        {favorite && <Star size={13} aria-hidden className="mt-1 shrink-0 fill-accent text-accent" />}
      </div>
      <p className="mt-1.5 line-clamp-2 text-[13px] leading-normal text-muted-fg">{description}</p>
      <div className="mt-auto flex justify-between gap-3 pt-4.5 text-[13px] text-muted-fg">
        <span>
          <b className="relative inline-flex overflow-hidden font-mono font-medium tabular-nums text-foreground">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={trades}
                initial={{ y: "-80%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "80%", opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {trades}
              </motion.span>
            </AnimatePresence>
          </b>{" "}
          trades
        </span>
        <span>Last trade {last}</span>
      </div>
    </div>
  );
}
