import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { footerLinks } from "@/lib/data/navigation";
import { APP_NAME } from "@/lib/constants/app";
import BrandMark from "./BrandMark";

export default function Footer() {
  return (
    <footer className="border-t border-border-muted">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-16">
          <div>
            <BrandMark />
            <p className="mt-3 max-w-64 text-[13px] leading-relaxed text-muted-fg">
              A trading journal for logging trades and writing about them
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-8">
            {Object.entries(footerLinks).map(([section, items]) => (
              <div key={section}>
                <p className="text-[13px] font-medium text-foreground">
                  {section}
                </p>
                <ul className="mt-4 grid gap-3">
                  {items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-[13px] text-muted-fg transition-colors duration-150 hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4 border-t border-border-muted pt-6 text-xs text-subtle-fg">
          <p>
            &copy; {new Date().getFullYear()} {APP_NAME}
          </p>
          <a
            href="#"
            className="inline-flex items-center gap-1.5 transition-colors duration-150 hover:text-foreground"
          >
            Back to top
            <ArrowUp size={12} strokeWidth={1.75} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
