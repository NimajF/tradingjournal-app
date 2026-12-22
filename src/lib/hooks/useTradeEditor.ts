import { useState, useRef, useCallback, useEffect } from "react";
import { Trade } from "../types/trade";
import { NoteContent } from "../types/note";
import {
  isEmptyNoteContent,
  resolveNoteImageUploads,
  type UploadedImage,
} from "@/lib/utils/noteContent";
import type { RichTextEditorHandle } from "@/app/components/RichTextEditor";
import { updateTrade } from "@/app/actions/trade";
import { uploadTradeImage } from "@/app/actions/trade-note-images";
import { normalizeCurrency } from "@/lib/utils/trade";
import useUnsavedChangesWarning from "@/lib/hooks/useUnsavedChangesWarning";
import { setCachedTradeNotes } from "@/lib/hooks/useTradeNotes";
import { toast } from "sonner";

export function useTradeEditor(initialTrade: Trade) {
  const [tradeFormData, setTradeFormData] = useState<Trade>(initialTrade);

  const initialNotes: NoteContent = initialTrade.notes ?? "<p></p>";
  const [notes, setNotes] = useState<NoteContent>(initialNotes); // Lazy initialization to avoid re-computation on every render, needs to be done once.
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  // Last persisted version, to know whether the form has unsaved changes. It's
  // state (not a ref) because isDirty reads it while rendering.
  const [savedSnapshot, setSavedSnapshot] = useState({
    trade: initialTrade,
    notes: initialNotes,
  });
  const isDirty =
    JSON.stringify(savedSnapshot) !==
    JSON.stringify({ trade: tradeFormData, notes });
  useUnsavedChangesWarning(isDirty); // Warn user if they try to leave with unsaved changes

  // Maps each local blob URL to the File it came from. The upload only
  // happens on Save, in handleSaveTrade below.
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

  const registerPendingImage = useCallback((file: File) => {
    const blobUrl = URL.createObjectURL(file);
    pendingImagesRef.current.set(blobUrl, file);
    return blobUrl;
  }, []); // Stable callback to register a pending image, returns the blob URL to insert into the doc immediately

  // The editor writes the loaded notes its own way. Its version becomes the
  // current and the saved one, so isDirty compares the same spelling.
  // Stable, so the memoized editor doesn't re-render with every parent render.
  const adoptEditorNotes = useCallback((html: NoteContent) => {
    setNotes(html);
    setSavedSnapshot((prev) => ({ ...prev, notes: html }));
  }, []);

  async function handleSaveTrade(editor?: RichTextEditorHandle | null) {
    if (!tradeFormData.date) {
      toast.error("Pick a date for the trade.");
      return;
    }
    const currency = normalizeCurrency(tradeFormData.currency);
    if (!currency) {
      toast.error("Currency must be 3 to 6 letters, like USD or USDT.");
      return;
    }
    const trade = {
      ...tradeFormData,
      title: tradeFormData.title?.trim() || null,
      currency,
    };
    setStatus("saving");
    try {
      const notesToSave = editor?.getLatestHTML() ?? notes; // Get the latest notes from the editor if available, otherwise use current state
      const { resolved, newUploads, failedUploadsCount } =
        await resolveNoteImageUploads(
          notesToSave,
          pendingImagesRef.current,
          uploadedImagesRef.current,
          (file) => uploadTradeImage(tradeFormData.id, file),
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
        setNotes(editor.getLatestHTML());
      } else {
        setNotes(resolved);
      }

      if (failedUploadsCount > 0) {
        toast.error(
          `Failed to upload ${failedUploadsCount} image(s). Please retry.`,
        );
        setStatus("error");
        return;
      }

      const savedNotes = isEmptyNoteContent(resolved) ? null : resolved;
      const saveResult = await updateTrade(tradeFormData.id, {
        title: trade.title,
        symbol: tradeFormData.symbol,
        date: tradeFormData.date,
        direction: tradeFormData.direction,
        trade_type: tradeFormData.trade_type,
        profit: tradeFormData.profit,
        entry_price: tradeFormData.entry_price,
        exit_price: tradeFormData.exit_price,
        quantity: tradeFormData.quantity,
        currency: trade.currency,
        notes: savedNotes,
      });
      if (saveResult.error) {
        toast.error("Failed to save trade.");
        setStatus("error");
      } else {
        setCachedTradeNotes(tradeFormData.id, savedNotes);
        toast.success("Trade saved successfully.");
        setStatus("saved");
        setTradeFormData((prev) => ({
          ...prev,
          currency: trade.currency,
          title: trade.title,
        })); // update state with the trimmed title and currency
        setSavedSnapshot({ trade, notes: resolved }); // what was actually persisted
      }
    } catch {
      toast.error("Error saving trade.");
      setStatus("error");
    }
  }

  return {
    tradeFormData,
    setTradeFormData,
    notes,
    setNotes,
    registerPendingImage,
    adoptEditorNotes,
    handleSaveTrade,
    status,
    isDirty,
  };
}
