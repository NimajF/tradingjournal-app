"use client";

import { useEffect, type RefObject } from "react";
import { getScrollParent } from "@/lib/utils/headings";

// Restores the inner scroller's position after a reload. It's only saved on
// unload, so links still open pages at the top.
export function useRememberScroll(
  ref: RefObject<HTMLElement | null>,
  key: string,
) {
  useEffect(() => {
    const scroller = ref.current && getScrollParent(ref.current);
    if (!scroller) return;

    const storageKey = `scroll-${key}`;
    let saved = 0;

    try {
      saved = Number(sessionStorage.getItem(storageKey)) || 0;
    } catch {} // private mode or blocked storage.

    let tries = 0;
    let frame = 0;
    const restore = () => {
      scroller.scrollTop = saved;
      // Editor can take a few frames to grow tall enough.
      if (Math.abs(scroller.scrollTop - saved) > 1 && tries++ < 30) {
        frame = requestAnimationFrame(restore);
        return;
      }
      // Used once, so a later visit through a link starts at the top
      try {
        sessionStorage.removeItem(storageKey);
      } catch {}
    };
    if (saved > 0) restore(); // only restore if there was a saved position

    const onPageHide = () => {
      try {
        sessionStorage.setItem(storageKey, String(scroller.scrollTop));
      } catch {}
    };
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pagehide", onPageHide); // pagehide fires on window, not on the scroller
    };
  }, [ref, key]);
}
