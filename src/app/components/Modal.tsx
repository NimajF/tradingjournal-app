"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useDialog } from "@/lib/hooks/useDialog";

// Soft start, so it doesn't jump on 60Hz screens. Closing faster than opening
const EASE = [0.25, 0.46, 0.45, 0.94] as const;
export const ENTER = { duration: 0.12, ease: EASE };
export const EXIT = { duration: 0.1, ease: EASE };

// transform as a string, not scale. Framer runs scale and y in JS, out of step
// with the opacity. Use scale(1) and not "none", Framer turns none into scale(0)
export function useSurfaceMotion() {
  const closed = {
    opacity: 0,
    transform: useReducedMotion() ? "scale(1)" : "scale(0.97)",
  };
  return {
    initial: closed,
    animate: { opacity: 1, transform: "scale(1)" },
    exit: { ...closed, transition: EXIT },
    transition: ENTER,
  };
}

type ModalProps = {
  onClose: () => void;
  titleId: string; // id of heading inside children, for aria-labelledby
  children: ReactNode;
  maxWidth?: string; // Tailwind max-w class, defaults to max-w-lg
  glass?: boolean; // frosted background, on by default. false for a solid one
};

export default function Modal({
  onClose,
  titleId,
  children,
  maxWidth = "max-w-lg",
  glass = true,
}: ModalProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  useDialog(onClose, surfaceRef);

  const surfaceMotion = useSurfaceMotion();

  // Focus the surface when the modal opens, if focus isn't already inside it.
  useEffect(() => {
    const surface = surfaceRef.current;
    if (surface && !surface.contains(document.activeElement)) surface.focus();
  }, []);

  return createPortal(
    // mousedown, not click. Otherwise selecting text in a field and releasing
    // over the backdrop closes the modal.
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: EXIT }}
        transition={ENTER}
        className="backdrop-veil pointer-events-none absolute inset-0 bg-overlay"
      />
      <motion.div
        ref={surfaceRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-slot="dialog-surface"
        {...surfaceMotion}
        className={`panel relative z-10 w-full ${maxWidth} rounded-xl elevated-xl overflow-hidden outline-none ${glass ? "glass-menu glass-view" : ""}`}
      >
        {children}
      </motion.div>
    </div>,
    document.body,
  );
}
