import { useState, useRef, useCallback } from "react";
import { Trade } from "../types/trade";
import { NoteContent } from "../types/note";
import {
  isEmptyNoteContent,
  resolveNoteImageUploads,
} from "@/lib/utils/noteContent";
import { updateTrade } from "@/app/actions/trade";
import {
  deleteTradeImage,
  uploadTradeImage,
} from "@/app/actions/trade-note-images";
import { normalizeCurrency } from "@/lib/utils/trade";
import useUnsavedChangesWarning from "@/lib/hooks/useUnsavedChangesWarning";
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

  // Images removed from the doc. They are deleted from storage only after
  // the save succeeds.
  const pendingDeletesRef = useRef(new Map<string, string>());

  const registerPendingImage = useCallback((file: File) => {
    const blobUrl = URL.createObjectURL(file);
    pendingImagesRef.current.set(blobUrl, file);
    return blobUrl;
  }, []); // Stable callback to register a pending image, returns the blob URL to insert into the doc immediately

  async function handleSaveTrade(latestNotes?: NoteContent) {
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
      const notesToSave = latestNotes ?? notes; // Use the latest notes from the editor if provided, otherwise use current state
      // Upload any pending image blocks first
      const { resolved, failedUploadsCount } = await resolveNoteImageUploads(
        notesToSave,
        pendingImagesRef.current,
        (file) => uploadTradeImage(tradeFormData.id, file),
      );

      // Persist whatever succeeded so a retry doesnt re-upload it, then stop before touching the trade if any image failed.
      setNotes(resolved); // update notes state with resolved blocks, even if some failed to upload

      if (failedUploadsCount > 0) {
        toast.error(
          `Failed to upload ${failedUploadsCount} image(s). Please retry.`,
        );
        setStatus("error");
        return;
      }
      pendingImagesRef.current.clear(); // everything pending got uploaded

      // remove empty text blocks before saving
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
        notes: isEmptyNoteContent(resolved) ? null : resolved,
      });
      if (saveResult.error) {
        toast.error("Failed to save trade.");
        setStatus("error");
      } else {
        toast.success("Trade saved successfully.");
        setStatus("saved");
        setTradeFormData((prev) => ({
          ...prev,
          currency: trade.currency,
          title: trade.title,
        })); // update state with the trimmed title and currency
        setSavedSnapshot({ trade, notes: resolved }); // what was actually persisted

        // Now delete the images the user removed. Failed ones stay queued
        // so the next save retries them.
        if (pendingDeletesRef.current.size > 0) {
          const deletes = Array.from(pendingDeletesRef.current.entries());
          const results = await Promise.allSettled(
            deletes.map(([savedId]) => deleteTradeImage(savedId)),
          );
          results.forEach((result, idx) => {
            if (result.status === "fulfilled") {
              pendingDeletesRef.current.delete(deletes[idx][0]);
            }
          });
        }
      }
    } catch {
      toast.error("Error saving trade.");
      setStatus("error");
    }
  }

  const handleDeleteImage = useCallback((savedId: string, publicId: string) => {
    pendingDeletesRef.current.set(savedId, publicId);
  }, []);

  return {
    tradeFormData,
    setTradeFormData,
    notes,
    setNotes,
    registerPendingImage,
    handleSaveTrade,
    handleDeleteImage,
    status,
    isDirty,
  };
}
