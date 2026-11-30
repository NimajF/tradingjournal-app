import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WriteOn } from "./motion";

// Final CTA, made to look like a new empty entry in the editor.
export default function Cta() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="lp-window">
          <div className="lp-pane">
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
                  text="Start the record today"
                  keepCaret
                />
                <p aria-hidden className="mt-4 text-[17px] leading-[1.72] text-subtle-fg">
                  What did you see before you took it?
                </p>
              </div>

              <div>
                <p className="lp-prose">
                  It&apos;s free, and you don&apos;t need a card to sign up.
                </p>
                <Link href="/register" className="btn btn-primary btn-deep btn-lg mt-6">
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
