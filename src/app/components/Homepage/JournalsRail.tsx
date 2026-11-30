"use client";

import { useEffect, useState } from "react";
import DemoJournalCard, { DEMO_JOURNALS } from "./DemoJournalCard";
import { useAmbient } from "./demo";
import { DeckCard, WriteOn, useDeck } from "./motion";

export default function JournalsRail() {
  const { ref, active } = useAmbient<HTMLDivElement>();
  const { ref: deckRef, offsets, progress } = useDeck(DEMO_JOURNALS.length);
  // Each beat, the next journal in line gets a trade.
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setBeat((b) => b + 1), 2600);
    return () => clearInterval(id);
  }, [active]);

  const lit = beat === 0 ? -1 : (beat - 1) % DEMO_JOURNALS.length;
  const journals = DEMO_JOURNALS.map((j, i) => {
    const received = beat === 0 ? 0 : Math.floor((beat - 1 - i) / DEMO_JOURNALS.length) + 1;
    return received > 0 ? { ...j, trades: j.trades + received, last: "today" } : j;
  });

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 md:items-end md:gap-16">
          <WriteOn className="lp-h2 text-[clamp(2rem,3.6vw,2.75rem)]" text="Keep every strategy in its own journal" />
          <p className="lp-prose md:pb-1.5">
            One for day trades, one for swing setups, one for backtests. Or
            keep everything in a single journal.
          </p>
        </div>

        {/* Horizontal scroll on phones, grid from sm up. */}
        <div ref={ref} aria-hidden inert className="mt-14">
          <div
            ref={deckRef}
            className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3.5 sm:overflow-visible sm:px-0"
          >
            {journals.map((j, i) => (
              <DeckCard
                key={j.name}
                index={i}
                offset={offsets?.[i] ?? null}
                progress={progress}
                className="relative w-72 shrink-0 snap-start sm:w-auto"
              >
                <DemoJournalCard journal={j} lit={i === lit} />
              </DeckCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
