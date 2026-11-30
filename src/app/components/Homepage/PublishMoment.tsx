"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Globe } from "lucide-react";
import { CoverChart, useAmbient } from "./demo";
import { WriteOn, useSeen } from "./motion";

const EXPO = [0.16, 1, 0.3, 1] as const;

// Loop steps. Private, switch to public, link shows up, copied, pause.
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
    <section className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-5xl gap-14 px-4 sm:px-6 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-16">
        <div>
          <WriteOn
            className="lp-h2 text-[clamp(2rem,3.6vw,2.75rem)]"
            text="Publish it, send the link"
          />
          <p className="lp-prose mt-5 max-w-sm">
            Turn a write-up into a newsletter and make it public. Anyone with
            the link can read it without creating an account.
          </p>
        </div>

        <div ref={ref} className="relative md:pb-14" aria-hidden inert>
          {/* NewsletterCard */}
          <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-(--shadow-card)">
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
            <div className="flex items-center gap-3 px-4 pb-3.5 pt-2.5 text-xs text-muted-fg">
              <span className="[font-variant-numeric:tabular-nums]">
                Nov 21
              </span>
              <span className="[font-variant-numeric:tabular-nums]">
                6 min read
              </span>
              <AnimatePresence>
                {isPublic && (
                  <motion.span
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EXPO }}
                    className="ml-auto inline-flex items-center gap-1 font-medium text-muted-fg"
                  >
                    <Globe size={12} className="text-accent" />
                    Public
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Share panel from NewsletterShareButton */}
          <div className="mt-4 w-full max-w-80 rounded-xl border border-border bg-surface-overlay shadow-(--shadow-lg) md:absolute md:bottom-0 md:right-0 md:mt-0">
            <div className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Share to web
                </p>
                <p className="mt-1 text-[13px] leading-snug text-muted-fg">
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
            <AnimatePresence initial={false}>
              {showLink && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: EXPO }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border-muted p-3">
                    <div className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate rounded-md border border-border bg-(--field-bg) px-2.5 py-1.5 font-mono text-xs text-muted-fg">
                        tradejournal.app/n/8f2a91e
                      </span>
                      <span className="btn btn-sm btn-muted w-21 shrink-0">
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
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
