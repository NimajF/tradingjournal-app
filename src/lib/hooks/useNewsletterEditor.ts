import { useState, useRef, useCallback } from "react";
import { Newsletter } from "@/lib/types/newsletter";
import { NoteContent } from "@/lib/types/note";
import {
  resolveNoteImageUploads,
  isEmptyNoteContent,
} from "@/lib/utils/noteContent";
import {
  updateNewsletter,
  toggleNewsletterFavorite,
} from "@/app/actions/newsletter";
import {
  uploadNewsletterImage,
  deleteNewsletterImage,
} from "@/app/actions/newsletter-images";
import useUnsavedChangesWarning from "@/lib/hooks/useUnsavedChangesWarning";
import { toast } from "sonner";

export function useNewsletterEditor(initial: Newsletter) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description ?? "");
  const initialContent: NoteContent = initial.content || "<p></p>";
  const [content, setContent] = useState<NoteContent>(initialContent);
  const [isFavorite, setIsFavorite] = useState(initial.is_favorite);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  // Last persisted version, to know whether there are unsaved changes.
  const [savedSnapshot, setSavedSnapshot] = useState({
    title: initial.title,
    description: initial.description ?? "",
    content: initialContent,
  });
  const isDirty =
    JSON.stringify(savedSnapshot) !==
    JSON.stringify({ title, description, content });
  useUnsavedChangesWarning(isDirty); // Warn the user if they try to leave with unsaved changes

  const pendingImagesRef = useRef(new Map<string, File>());

  // Images removed from the doc but not yet deleted from storage, until
  // the save succeeds. Same idea as pendingImagesRef, but for deletions.
  const pendingDeletesRef = useRef(new Map<string, string>());

  const registerPendingImage = useCallback((file: File): string => {
    const url = URL.createObjectURL(file);
    pendingImagesRef.current.set(url, file);
    return url;
  }, []);

  async function handleSaveNewsletter(latestContent?: NoteContent) {
    setStatus("saving");
    try {
      const contentToSave = latestContent ?? content; // Use the latest content from the editor if provided, otherwise use current state
      // Upload any pending image blocks first
      const { resolved, failedUploadsCount } = await resolveNoteImageUploads(
        contentToSave,
        pendingImagesRef.current,
        (file) => uploadNewsletterImage(initial.id, file),
      );

      // Persist whatever succeeded so a retry doesn't re-upload it, then stop before touching the newsletter if any image failed.
      setContent(resolved);

      if (failedUploadsCount > 0) {
        toast.error(
          `Failed to upload ${failedUploadsCount} image(s). Please retry.`,
        );
        setStatus("error");
        return;
      }
      pendingImagesRef.current.clear();

      // An empty title falls back to the last saved one.
      const titleToSave = title.trim() || savedSnapshot.title;
      const descriptionToSave = description.trim();

      const res = await updateNewsletter(initial.id, {
        title: titleToSave,
        description: descriptionToSave || null,
        content: isEmptyNoteContent(resolved) ? null : resolved,
      });
      if (res.error) {
        toast.error(`Error saving newsletter: ${res.error}`);
        setStatus("error");
      } else {
        toast.success("Newsletter saved successfully!");
        setStatus("saved");
        // Show what was saved, unless the user kept typing meanwhile.
        setTitle((prev) => (prev === title ? titleToSave : prev));
        setDescription((prev) =>
          prev === description ? descriptionToSave : prev,
        );
        setSavedSnapshot({
          title: titleToSave,
          description: descriptionToSave,
          content: resolved,
        });

        // see useTradeEditor.ts for comments on this logic. Same idea applied here.
        if (pendingDeletesRef.current.size > 0) {
          const deletes = Array.from(pendingDeletesRef.current.entries());
          const results = await Promise.allSettled(
            deletes.map(([savedId]) => deleteNewsletterImage(savedId)),
          );
          results.forEach((result, idx) => {
            if (result.status === "fulfilled") {
              pendingDeletesRef.current.delete(deletes[idx][0]);
            }
          });
        }
      }
    } catch {
      toast.error("Error saving newsletter.");
      setStatus("error");
    }
  }

  const handleDeleteImage = useCallback((savedId: string, publicId: string) => {
    pendingDeletesRef.current.set(savedId, publicId);
  }, []);

  async function toggleFavorite() {
    const next = !isFavorite;
    setIsFavorite(next);
    try {
      const res = await toggleNewsletterFavorite(initial.id, next);
      if (res.error) throw new Error(res.error);
    } catch {
      setIsFavorite(!next); // revert on error
      toast.error("Couldn't update the favorite.");
    }
  }

  return {
    title,
    setTitle,
    description,
    setDescription,
    content,
    setContent,
    registerPendingImage,
    isFavorite,
    toggleFavorite,
    status,
    handleSaveNewsletter,
    handleDeleteImage,
    isDirty,
  };
}
