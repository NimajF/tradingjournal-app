"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";

export default function PrintControls({ backHref }: { backHref: string }) {
  const [isPreparing, setIsPreparing] = useState(false);

  // Always print in light mode. Remove `dark` while printing and put it back
  // after. These events also fire on Ctrl+P.
  useEffect(() => {
    const root = document.documentElement;
    let wasDark = false;
    const onBeforePrint = () => {
      wasDark = root.classList.contains("dark");
      root.classList.remove("dark");
    };
    const onAfterPrint = () => {
      if (wasDark) root.classList.add("dark");
    };
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
      onAfterPrint(); // restore dark mode if we leave mid-print
    };
  }, []);

  const handlePrint = async () => {
    setIsPreparing(true);
    // Wait for the images, otherwise they print as empty boxes.
    const images = Array.from(document.images);
    images.forEach((img) => (img.loading = "eager")); // lazy ones never load offscreen

    await Promise.all(
      images
        .filter((img) => !img.complete)
        .map((img) => img.decode().catch(() => {})),
    );
    setIsPreparing(false);
    window.print();
  };

  return (
    <div className="mb-6 flex items-center justify-between gap-4 print:hidden">
      <Link href={backHref} className="btn btn-ghost btn-sm">
        <ArrowLeft size={14} />
        Back to journal
      </Link>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-fg">
          In the dialog, set the destination to “Save as PDF”
        </span>
        <button
          type="button"
          onClick={handlePrint}
          disabled={isPreparing}
          className="btn btn-primary btn-sm"
        >
          <Printer size={14} />
          {isPreparing ? "Loading images…" : "Save as PDF"}
        </button>
      </div>
    </div>
  );
}
