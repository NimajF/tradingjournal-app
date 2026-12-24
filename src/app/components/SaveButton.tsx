"use client";

import { Check, Loader2 } from "lucide-react";

type SaveButtonProps = {
  status: "idle" | "saving" | "saved" | "error";
  isDirty: boolean;
  onSave: () => void;
  className?: string;
  // With nothing to save, show a plain "Saved" label instead of a disabled button.
  quiet?: boolean;
};

export default function SaveButton({
  status,
  isDirty,
  onSave,
  className = "",
  quiet = false,
}: SaveButtonProps) {
  const isSaving = status === "saving";
  const failed = status === "error";
  const canSave = !isSaving && (isDirty || failed);

  const label = isSaving ? (
    "Saving…"
  ) : failed ? (
    "Retry save"
  ) : isDirty ? (
    <>
      Save<span className="hidden sm:inline"> changes</span>
    </>
  ) : (
    "Saved"
  );

  if (quiet && !isDirty && !failed && !isSaving) {
    return (
      <span
        aria-live="polite"
        className={`inline-flex h-8 items-center gap-1.5 px-2 text-[13px] text-subtle-fg ${className}`}
      >
        <Check size={13} aria-hidden />
        {/* Icon only on phones, the label is still read aloud. */}
        <span className="sr-only sm:not-sr-only">Saved</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onSave}
      className={`btn btn-sm ${isDirty || failed || isSaving ? "btn-primary" : "btn-muted"} ${className}`}
      disabled={!canSave}
      aria-busy={isSaving}
      aria-live="polite"
    >
      {isSaving && <Loader2 size={13} className="animate-spin" aria-hidden />}
      {!isSaving && !isDirty && !failed && <Check size={13} aria-hidden />}
      {label}
    </button>
  );
}
