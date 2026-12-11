import Link from "next/link";
import HeroApp from "./HeroApp";
import { rise } from "./rise";

// The entrance is CSS (.lp-rise in landing.css), so it doesn't wait for React.
export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-24 pt-16 sm:px-6 lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:py-12">
        <div>
          <h1 className="lp-h1 lp-rise text-[clamp(2.75rem,5.2vw,4.25rem)]" style={rise(0.05, 16)}>
            The trading journal you&apos;ll actually fill in
            <span className="lp-caret" aria-hidden />
          </h1>

          <p className="lp-prose lp-rise mt-6 max-w-136" style={rise(0.13, 16)}>
            Log each trade with your notes and a screenshot. There&apos;s no
            broker to connect and nothing to learn first.
          </p>

          <div className="lp-rise mt-9 flex flex-wrap items-center gap-x-4 gap-y-3" style={rise(0.21, 16)}>
            <Link href="/register" className="btn btn-primary btn-cta">
              Start your journal
            </Link>
          </div>
        </div>

        <div className="lg:mb-20">
          <HeroApp />
        </div>
      </div>
    </section>
  );
}
