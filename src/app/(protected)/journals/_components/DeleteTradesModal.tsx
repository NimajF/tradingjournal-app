"use client";

import { useId } from "react";
import Modal from "@/app/components/Modal";

type Props = {
  count: number;
  isDeleting: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

export default function DeleteTradesModal({
  count,
  isDeleting,
  error,
  onConfirm,
  onClose,
}: Props) {
  const uid = useId();
  const noun = count === 1 ? "trade" : "trades";

  return (
    // While deleting, Esc and clicking outside the modal should not close it, so we disable the onClose handler while deleting.
    <Modal onClose={() => !isDeleting && onClose()} titleId={`${uid}-title`}>
      <div className="px-6 pt-5">
        <h2
          id={`${uid}-title`}
          className="text-[15px] font-semibold text-foreground tracking-tight"
        >
          Delete {count} {noun}?
        </h2>
        <p className="mt-2 text-[13px] leading-normal text-muted-fg">
          This permanently deletes the {noun}, including notes and images. This
          can’t be undone.
        </p>
        {error && (
          <div
            role="alert"
            className="mt-3 px-3 py-2.5 rounded-md bg-loss-muted border border-loss/20 text-loss-muted-fg text-[13px]"
          >
            {error}
          </div>
        )}
      </div>
      <div className="mt-5 px-6 pb-5 pt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          className="btn btn-muted btn-sm"
        >
          Keep {noun}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDeleting}
          className="btn btn-danger btn-sm"
        >
          {isDeleting ? "Deleting…" : `Delete ${noun}`}
        </button>
      </div>
    </Modal>
  );
}
