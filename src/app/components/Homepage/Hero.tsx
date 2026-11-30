"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import HeroApp from "./HeroApp";

const EXPO = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  const reduced = useReducedMotion();
  const d = (n: number) => (reduced ? 0 : n);

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: d(0.08), delayChildren: d(0.05) } },
  };
  const line = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: d(0.6), ease: EXPO } },
  };

  return (
    <section className="relative overflow-hidden">
      {/* Copy on the left, app mockup on the right. */}
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-24 pt-16 sm:px-6 lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-12">
        <motion.div variants={container} initial="hidden" animate="visible">
          <motion.h1 className="lp-h1 text-[clamp(2.75rem,5.2vw,4.25rem)]" variants={line}>
            Every trade tells you something. Write it down.
            <span className="lp-caret" aria-hidden />
          </motion.h1>

          <motion.p className="lp-prose mt-6 max-w-136" variants={line}>
            Edgebook is a private ledger for what you did and why: trades,
            notes, screenshots, journals and long-form write-ups. You write it
            all yourself, without connecting a broker.
          </motion.p>

          <motion.div className="mt-9" variants={line}>
            <Link href="/register" className="btn btn-primary btn-deep btn-lg">
              Start for free
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: d(0.8), ease: EXPO, delay: d(0.2) }}
          className="lg:mb-28"
        >
          <HeroApp />
        </motion.div>
      </div>
    </section>
  );
}
