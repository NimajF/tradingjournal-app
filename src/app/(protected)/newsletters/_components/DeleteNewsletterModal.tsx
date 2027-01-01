"use client";

import { useId, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import Modal from "@/app/components/Modal";
import { deleteNewsletter } from "@/app/actions/newsletter";

type Props = {
  newsletterId: string;
  title: string;
  onClose: () => void;
};

export default function DeleteNewsletterModal({
  newsletterId,
  title,
  onClose,
}: Props) {
  const uid = useId();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      const res = await deleteNewsletter(newsletterId);
      // On success the action redirects, so we only get here on failure.
      if (res?.error) {
        setIsDeleting(false);
        setError(res.error);
      }
    } catch (err) {
      // A successful delete lands here too, as the redirect. Next has to keep it.
      unstable_rethrow(err);
      setIsDeleting(false);
      setError(ACTION_FAILED_MESSAGE);
    }
  };
  return (
    <Modal onClose={() => !isDeleting && onClose()} titleId={`${uid}-title`}>
      <div className="px-6 pt-5">
        <h2
          id={`${uid}-title`}
          className="text-[15px] font-semibold text-foreground tracking-tight"
        >
          Delete “{title.trim() || "Untitled"}”?
        </h2>
        <p className="mt-2 text-[13px] leading-normal text-muted-fg">
          This permanently deletes the newsletter, its cover and its images. If
          it’s shared, the public link stops working. This can’t be undone.
        </p>
        {error && (
          <div
            role="alert"
            className="mt-3 px-3 py-2.5 rounded-md bg-danger/10 border border-danger/20 text-danger text-[13px]"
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
          Cancel
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="btn btn-danger btn-sm"
        >
          {isDeleting ? "Deleting…" : "Delete newsletter"}
        </button>
      </div>
    </Modal>
  );
}
