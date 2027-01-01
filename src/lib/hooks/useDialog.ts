import { useEffect, useState, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button, input, textarea, select, [contenteditable="true"], [tabindex]';

// What Tab can reach inside the dialog, in order
function getTabStops(surface: HTMLElement) {
  return Array.from(surface.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.matches(":disabled") &&
      el.checkVisibility({ visibilityProperty: true }),
  );
}

// At the last stop Tab goes back to the first one, and Shift+Tab the other way.
// Anywhere else the browser moves the focus as usual.
function keepTabInside(e: KeyboardEvent, surface: HTMLElement) {
  const stops = getTabStops(surface);
  const first = stops[0];
  const last = stops[stops.length - 1];
  const active = document.activeElement;
  const isLost = active === document.body;

  if (e.shiftKey && (active === first || active === surface || isLost)) {
    e.preventDefault();
    last?.focus();
  } else if (!e.shiftKey && (active === last || isLost)) {
    e.preventDefault();
    first?.focus();
  }
}

export function useDialog(
  onClose: () => void,
  surfaceRef: RefObject<HTMLElement | null>,
) {
  const onCloseRef = useRef(onClose);
  // Read during render, before autoFocus moves the focus into the dialog.
  const [previouslyFocused] = useState(
    () => document.activeElement as HTMLElement | null,
  );

  // Callers pass inline arrows, so onClose changes on every parent render.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Locks body scroll, closes on Escape, and returns focus to whatever had it before the dialog opened.
  useEffect(() => {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    // If the scrollbar is visible, add padding to the body so the content doesn't shift when the scrollbar disappears.
    if (scrollbarWidth > 0)
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab" && surfaceRef.current)
        keepTabInside(e, surfaceRef.current);
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      // Strict Mode runs this cleanup and remounts right away, so wait a tick
      // and only give the focus back if no dialog is open anymore.
      setTimeout(() => {
        if (!document.querySelector('[role="dialog"][aria-modal="true"]')) {
          previouslyFocused?.focus();
        }
      }, 0);
    };
  }, [previouslyFocused, surfaceRef]);
}
