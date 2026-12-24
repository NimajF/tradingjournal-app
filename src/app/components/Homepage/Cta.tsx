import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WriteOn } from "./motion";

export default function Cta() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="lp-window">
          <div>
            <div aria-hidden className="flex h-11 items-center gap-1.5 border-b border-border px-5 text-[12.5px] text-muted-fg">
              Journals
              <ChevronRight size={12} className="text-subtle-fg" />
              Day Trading
              <ChevronRight size={12} className="text-subtle-fg" />
              <span className="font-medium text-foreground">New entry</span>
            </div>

            <div className="grid gap-10 px-6 pb-10 pt-9 sm:px-10 sm:pb-12 sm:pt-11 md:grid-cols-[minmax(0,1fr)_16rem] md:items-end md:gap-16">
              <div>
                <div aria-hidden className="flex items-center gap-2 text-xs text-muted-fg">
                  <span className="chip">Draft</span>
                  <span className="text-subtle-fg">·</span>
                  <span>Today</span>
                </div>
                <WriteOn
                  className="lp-h2 mt-3 text-[clamp(2.25rem,4.4vw,3.5rem)]"
                  text="Start with your next trade"
                  keepCaret
                />
                <p aria-hidden className="mt-4 text-[17px] leading-[1.72] text-subtle-fg">
                  What did you see before you took it?
                </p>
              </div>

              <div>
                <p className="lp-prose">
                  Create an account and you can log your first trade right
                  away.
                </p>
                <Link href="/register" className="btn btn-primary btn-cta mt-6">
                  Start your journal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
