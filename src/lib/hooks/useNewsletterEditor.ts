import { useState, useRef, useCallback, useEffect } from "react";
import { Newsletter } from "@/lib/types/newsletter";
import { NoteContent } from "@/lib/types/note";
import type { RichTextEditorHandle } from "@/app/components/RichTextEditor";
import {
  resolveNoteImageUploads,
  isEmptyNoteContent,
  type UploadedImage,
} from "@/lib/utils/noteContent";
import {
  updateNewsletter,
  toggleNewsletterFavorite,
} from "@/app/actions/newsletter";
import { uploadNewsletterImage } from "@/app/actions/newsletter-images";
import useUnsavedChangesWarning from "@/lib/hooks/useUnsavedChangesWarning";
import type { IconValue } from "@/app/components/IconPicker";
import { toast } from "sonner";

export function useNewsletterEditor(initial: Newsletter) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description ?? "");
  const [look, setLook] = useState<IconValue>({
    icon: initial.icon,
    color: initial.icon_color,
  });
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
    look: { icon: initial.icon, color: initial.icon_color },
  });
  const isDirty =
    JSON.stringify(savedSnapshot) !==
    JSON.stringify({ title, description, content, look });
  useUnsavedChangesWarning(isDirty); // Warn the user if they try to leave with unsaved changes

  // The sidebar can change the icon while this editor is open. useState(initial...) only
  // reads the first value, so we keep the last one seen from the server and compare
  const [serverLook, setServerLook] = useState({
    icon: initial.icon,
    color: initial.icon_color,
  });
  // Setting state during render makes React run this again right away, without an effect.
  // setServerLook turns the condition false, so it doesn't loop
  if (
    serverLook.icon !== initial.icon ||
    serverLook.color !== initial.icon_color
  ) {
    const next = { icon: initial.icon, color: initial.icon_color };
    // An icon picked here and not saved yet stays as it is
    const untouched =
      look.icon === savedSnapshot.look.icon &&
      look.color === savedSnapshot.look.color;
    if (untouched) setLook(next);
    setServerLook(next);
    // It's already in the database, so it counts as saved and doesn't light up Save
    setSavedSnapshot((prev) => ({ ...prev, look: next }));
  }

  const pendingImagesRef = useRef(new Map<string, File>());
  // Blobs already uploaded, kept for the whole session because Ctrl+Z can bring one back
  const uploadedImagesRef = useRef(new Map<string, UploadedImage>());

  // Each blob URL keeps its file in memory. Undo can bring back any image,
  // even a deleted or uploaded one, so they all live until the editor closes.
  useEffect(() => {
    const pending = pendingImagesRef.current;
    const uploaded = uploadedImagesRef.current;
    return () => {
      for (const url of pending.keys()) URL.revokeObjectURL(url);
      for (const url of uploaded.keys()) URL.revokeObjectURL(url);
    };
  }, []);

  const registerPendingImage = useCallback((file: File): string => {
    const url = URL.createObjectURL(file);
    pendingImagesRef.current.set(url, file);
    return url;
  }, []);

  const adoptEditorContent = useCallback((html: NoteContent) => {
    setContent(html);
    setSavedSnapshot((prev) => ({ ...prev, content: html }));
  }, []);

  async function handleSaveNewsletter(editor?: RichTextEditorHandle | null) {
    setStatus("saving");
    try {
      const contentToSave = editor?.getLatestHTML() ?? content;
      const { resolved, newUploads, failedUploadsCount } =
        await resolveNoteImageUploads(
          contentToSave,
          pendingImagesRef.current,
          uploadedImagesRef.current,
          (file) => uploadNewsletterImage(initial.id, file),
        );

      // What got uploaded moves from one map to the other
      for (const [blob, image] of newUploads) {
        uploadedImagesRef.current.set(blob, image);
        pendingImagesRef.current.delete(blob);
      }

      // Swaps the blobs in place, so text typed during the upload stays.
      // Without an editor there's nothing typed to keep, the resolved HTML is enough.
      if (editor) {
        editor.applyUploadedImages(uploadedImagesRef.current);
        setContent(editor.getLatestHTML());
      } else {
        setContent(resolved);
      }

      if (failedUploadsCount > 0) {
        toast.error(
          `Failed to upload ${failedUploadsCount} image(s). Please retry.`,
        );
        setStatus("error");
        return;
      }

      // An empty title falls back to the last saved one.
      const titleToSave = title.trim() || savedSnapshot.title;
      const descriptionToSave = description.trim();

      const res = await updateNewsletter(initial.id, {
        title: titleToSave,
        description: descriptionToSave || null,
        content: isEmptyNoteContent(resolved) ? null : resolved,
        icon: look.icon,
        icon_color: look.color,
      });
      if (res.error) {
        toast.error(res.error);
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
          look,
        });
      }
    } catch {
      toast.error("Error saving newsletter.");
      setStatus("error");
    }
  }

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
    look,
    setLook,
    content,
    setContent,
    registerPendingImage,
    adoptEditorContent,
    isFavorite,
    toggleFavorite,
    status,
    handleSaveNewsletter,
    isDirty,
  };
}
