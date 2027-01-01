"use client";

import { useId, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { updateJournal, deleteJournal } from "@/app/actions/journal";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import Modal from "@/app/components/Modal";
import { FormField } from "@/app/components/FormLayout";
import IconPicker, { type IconValue } from "@/app/components/IconPicker";
import { X } from "lucide-react";

type Props = {
  journalId: string;
  name: string;
  description: string | null;
  icon: string | null;
  iconColor: string | null;
  tradeCount: number;
  onClose: () => void;
};

const fieldCls =
  "w-full px-2.5 text-[13px] border rounded-md placeholder:text-subtle-fg";

export default function EditJournalModal({
  journalId,
  name: initialName,
  description: initialDescription,
  icon,
  iconColor,
  tradeCount,
  onClose,
}: Props) {
  const uid = useId(); // unique ids so each label points at its field
  const [newName, setNewName] = useState(initialName);
  const [newDescription, setNewDescription] = useState(
    initialDescription ?? "",
  );
  const [look, setLook] = useState<IconValue>({ icon, color: iconColor });

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const trimmedName = newName.trim();
  const trimmedDescription = newDescription.trim();
  const isDirty =
    trimmedName !== initialName ||
    trimmedDescription !== (initialDescription ?? "") ||
    look.icon !== icon ||
    look.color !== iconColor;

  const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trimmedName || !isDirty) return;
    setIsSaving(true);
    setError(null);
    try {
      const res = await updateJournal(journalId, {
        name: trimmedName,
        description: trimmedDescription || null, // empty box clears it
        icon: look.icon,
        icon_color: look.color,
      });
      if (res.error) {
        setError(res.error);
        setIsSaving(false);
        return;
      }
      onClose();
    } catch {
      setError(ACTION_FAILED_MESSAGE);
      setIsSaving(false);
    }
  };

  const onDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      const res = await deleteJournal(journalId);
      // On success the action redirects, so we only get here on failure.
      if (res?.error) {
        setIsDeleting(false);
        setError(res.error);
      }
    } catch (err) {
      // A successful delete lands here too, as the redirect. Next has to keep it
      unstable_rethrow(err);
      setIsDeleting(false);
      setError(ACTION_FAILED_MESSAGE);
    }
  };

  if (isConfirmingDelete) {
    return (
      <Modal onClose={onClose} titleId={`${uid}-title`}>
        <div className="px-4 pt-4">
          <h2
            id={`${uid}-title`}
            className="text-[15px] font-semibold text-foreground tracking-tight"
          >
            Delete “{initialName}”?
          </h2>
          <p className="mt-2 text-[13px] leading-normal text-muted-fg">
            {tradeCount === 0
              ? "This journal has no trades."
              : `This permanently deletes the journal and its ${tradeCount} ${tradeCount === 1 ? "trade" : "trades"}, including their notes and images.`}{" "}
            This can’t be undone.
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
        <div className="mt-4 flex items-center justify-end gap-2 border-t border-border-muted px-4 py-4">
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(false)}
            disabled={isDeleting}
            className="btn btn-muted btn-sm"
          >
            Keep journal
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="btn btn-danger btn-sm"
          >
            {isDeleting ? "Deleting…" : "Delete journal"}
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose} titleId={`${uid}-title`}>
      <div className="flex items-center justify-between gap-4 border-b border-border-muted px-4 pt-4 pb-3">
        <h2
          id={`${uid}-title`}
          className="text-[15px] font-semibold text-foreground tracking-tight"
        >
          Edit journal
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="btn btn-icon shrink-0"
        >
          <X size={15} strokeWidth={2} />
        </button>
      </div>

      <form onSubmit={onSubmit}>
        <div className="flex flex-col gap-4 px-4 py-4">
          {error && (
            <div
              role="alert"
              className="px-3 py-2.5 rounded-md bg-danger/10 border border-danger/20 text-danger text-[13px]"
            >
              {error}
            </div>
          )}

          <FormField label="Icon" optional>
            <IconPicker kind="journal" {...look} onChange={setLook} />
          </FormField>

          <FormField label="Name" htmlFor={`${uid}-name`}>
            <input
              id={`${uid}-name`}
              required
              autoComplete="off"
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className={`${fieldCls} h-8`}
            />
          </FormField>

          <FormField
            label="Description"
            htmlFor={`${uid}-description`}
            optional
          >
            <textarea
              id={`${uid}-description`}
              rows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="What this journal is for, and what you want to track…"
              className={`${fieldCls} block py-2 resize-none`}
            />
          </FormField>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border-muted px-4 py-4">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setIsConfirmingDelete(true);
            }}
            className="btn btn-danger-ghost btn-danger-ghost-label btn-sm mr-auto"
          >
            Delete journal
          </button>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-muted btn-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!trimmedName || !isDirty || isSaving}
            className="btn btn-primary btn-sm"
          >
            {isSaving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
