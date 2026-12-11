"use client";

import { useEffect, useState, useRef } from "react";

export const ACTIVE_LINE = 96;

export type HeadingResolver = (id: string) => HTMLElement | null;
const byId: HeadingResolver = (id) => document.getElementById(id);

export function useActiveHeading(
  ids: string[],
  resolve: HeadingResolver = byId,
) {
  const [activeId, setActiveId] = useState<string | null>(null);
  // Joined ids so the effect only re-runs when the outline changes.
  const idsKey = ids.join(" ");
  // The editor redraws its nodes, so headings are resolved on every frame, not once.
  const resolveRef = useRef(resolve);
  useEffect(() => {
    resolveRef.current = resolve;
  });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of idsKey.split(" ")) {
        const el = resolveRef.current(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= ACTIVE_LINE) current = id;
        else break; // headings are in document order
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    // capture -> the app scrolls an inner div, and scroll doesn't bubble.

    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", onScroll, {
        capture: true,
      });
      window.removeEventListener("resize", onScroll);
    };
  }, [idsKey]);

  return activeId;
}
