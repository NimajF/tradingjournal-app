"use client";

import { useEffect, useState } from "react";

const TOP_ZONE = 80; // near the top, the nav is always visible
const DELTA = 8; // ignore trackpad micro-movements
const SOLID_AFTER = 8; // px scrolled before the bar gets its glass and border

export function useHeadroom(enabled: boolean) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
      const y = window.scrollY;
      setScrolled(y > SOLID_AFTER);
      // An open menu keeps the bar in place, otherwise it would end up inert
      const menuOpen = document.querySelector('header [aria-expanded="true"]');
      if (y < TOP_ZONE || menuOpen) {
        setHidden(false);
      } else if (Math.abs(y - lastY) > DELTA) {
        setHidden(y > lastY);
      }
      // Only update lastY when the movement counts, so small deltas accumulate.
      if (y < TOP_ZONE || Math.abs(y - lastY) > DELTA) lastY = y;
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    // Covers a reload in the middle of the page.
    requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);

  return { hidden: enabled && hidden, scrolled: !enabled || scrolled };
}
