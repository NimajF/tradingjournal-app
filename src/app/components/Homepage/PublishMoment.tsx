"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Globe } from "lucide-react";
import { APP_NAME } from "@/lib/constants/app";
import { CoverChart, useAmbient } from "./demo";
import { WriteOn, useSeen } from "./motion";

const EXPO = [0.16, 1, 0.3, 1] as const;

const BEATS = 8;

export default function PublishMoment() {
  const { ref, active } = useAmbient<HTMLDivElement>();
  const { ref: coverRef, seen: coverSeen } = useSeen<HTMLDivElement>(0.6);
  const [tick, setTick] = useState(4);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 1100);
    return () => clearInterval(id);
  }, [active]);

  const beat = tick % BEATS;
  const isPublic = beat >= 2;
  const showLink = beat >= 3;
  const copied = beat >= 4 && beat <= 6;

  return (
    <section id="newsletters" className="scroll-mt-14 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-center lg:gap-16">
        <div>
          <WriteOn
            className="lp-h2 text-[clamp(2rem,3.6vw,2.75rem)]"
            text="Write a newsletter about your week"
          />
          <p className="lp-prose mt-5 max-w-sm">
            A newsletter is a longer post that isn&apos;t tied to one trade,
            like a weekly recap or your plan for next week. Keep it to
            yourself, or share it with a public link.
          </p>
        </div>

        <div
          ref={ref}
          className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6 lg:justify-end"
          aria-hidden
          inert
        >
          <div className="flex w-full max-w-80 shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-(--shadow-card)">
            <div
              ref={coverRef}
              className="relative aspect-video w-full overflow-hidden border-b border-border-muted bg-surface-alt"
            >
              <CoverChart
                uid="publish"
                className="absolute inset-0 h-full w-full"
                drawn={coverSeen}
              />
            </div>
            <div className="grid gap-1 px-4 pb-1 pt-3.5">
              <h3 className="text-[14.5px] font-semibold leading-snug text-foreground">
                Weekly Market Recap: Week 47
              </h3>
              <p className="line-clamp-2 text-[13px] leading-normal text-muted-fg">
                Rates held steady into the FOMC decision. Watching semis for
                continuation if the range breaks cleanly.
              </p>
            </div>
            <div className="flex h-10 items-center gap-3 px-4 pb-1 text-xs text-muted-fg [font-variant-numeric:tabular-nums]">
              <span>Nov 21</span>
              <span>6 min read</span>
              <AnimatePresence>
                {isPublic && (
                  <motion.span
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EXPO }}
                    className="ml-auto inline-flex items-center gap-1 font-medium"
                  >
                    <Globe size={12} className="text-accent" />
                    Public
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="panel glass-menu w-full max-w-80 shrink-0 rounded-xl border border-border elevated-lg sm:mt-16 sm:w-72">
            <div className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Share to web
                </p>
                <p className="mt-1 min-h-[2lh] text-[13px] leading-snug text-muted-fg">
                  {isPublic
                    ? "Anyone with the link can read it. Not listed in search."
                    : "Only you can see this newsletter."}
                </p>
              </div>
              <span
                className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-150 ${
                  isPublic
                    ? "border-accent bg-accent"
                    : "border-border-base bg-surface-alt"
                }`}
              >
                <span
                  className={`size-3.5 rounded-full transition-transform duration-200 ${
                    isPublic
                      ? "translate-x-4.25 bg-accent-fg"
                      : "translate-x-0.5 bg-muted-fg"
                  }`}
                />
              </span>
            </div>
            <div
              className={`border-t border-border-muted p-3 transition-opacity duration-300 ease-(--ease) ${
                showLink ? "opacity-100" : "opacity-30"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate rounded-md border border-border bg-(--field-bg) px-2.5 py-1.5 font-mono text-xs text-muted-fg">
                  {APP_NAME.toLowerCase()}.app/n/8f2a91e
                </span>
                <span className="btn btn-sm btn-muted w-24 shrink-0 [&_svg]:shrink-0">
                  {copied ? (
                    <Check size={13} className="text-accent" />
                  ) : (
                    <Copy size={13} />
                  )}
                  {copied ? "Copied" : "Copy"}
                </span>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[13px] text-muted-fg">
                Open public page
                <ArrowUpRight size={13} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
