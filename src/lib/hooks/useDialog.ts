import { useEffect, useState, useRef } from "react";

export function useDialog(onClose: () => void) {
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
      if (e.key === "Escape" && !e.defaultPrevented) onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      // Strict Mode runs this cleanup and remounts right away, so wait a tick
      // and only give the focus back if no dialog is open anymore.
      setTimeout(() => {
        if (!document.querySelector('[data-slot="dialog-surface"]')) {
          previouslyFocused?.focus();
        }
      }, 0);
    };
  }, [previouslyFocused]);
}
