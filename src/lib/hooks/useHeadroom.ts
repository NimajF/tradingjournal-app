"use client";

import { useEffect, useState } from "react";

const TOP_ZONE = 80; // near the top, the nav is always visible
const DELTA = 8; // ignore trackpad micro-movements

export function useHeadroom(enabled: boolean) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
      const y = window.scrollY;
      if (y < TOP_ZONE) {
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

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);

  return enabled && hidden; // true when the nav should be hidden
}
