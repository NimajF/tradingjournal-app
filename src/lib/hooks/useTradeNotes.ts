import { useEffect, useState } from "react";
import type { NoteContent } from "@/lib/types/note";

type Notes = NoteContent | null;

// Shape of /api/trades/[tradeId]/notes, keep it in sync with route.ts
type NotesResponse = { notes: Notes };

// Live while the tab is open. Two calls for the same trade share one request
const loaded = new Map<string, Notes>();
const pending = new Map<string, Promise<Notes>>();

function loadTradeNotes(tradeId: string): Promise<Notes> {
  // The "!" tells TS the value is there, has() just checked it
  if (loaded.has(tradeId)) return Promise.resolve(loaded.get(tradeId)!);

  let request = pending.get(tradeId);
  if (!request) {
    request = fetch(`/api/trades/${tradeId}/notes`)
      .then((res) => {
        // fetch only fails on network errors, a 404 or 500 has to be checked by hand
        if (!res.ok) throw new Error(`Notes request failed (${res.status})`);
        // json() comes back untyped, this is where we give it the route's shape
        return res.json() as Promise<NotesResponse>;
      })
      .then(({ notes }) => {
        loaded.set(tradeId, notes);
        return notes;
      })
      // finally runs on success and on error. A failed request isn't kept, so the next try asks again
      .finally(() => pending.delete(tradeId));
    pending.set(tradeId, request);
  }
  return request;
}

// Starts the request early, the modal picks it up when it opens.
// Nobody sees a failed prefetch, the modal retries and shows the error
export function prefetchTradeNotes(tradeId: string) {
  loadTradeNotes(tradeId).catch(() => {});
}

// After a save, so reopening the trade shows what was just stored
export function setCachedTradeNotes(tradeId: string, notes: Notes) {
  loaded.set(tradeId, notes);
}

// One of three shapes. Only "ready" has notes, so TS makes you check status before reading them
type State =
  | { status: "loading" }
  | { status: "ready"; notes: Notes }
  | { status: "error" };

export function useTradeNotes(tradeId: string) {
  // A function runs only on the first render. If the notes are in memory
  // the modal starts ready, with no skeleton flash
  const [state, setState] = useState<State>(() =>
    loaded.has(tradeId)
      ? { status: "ready", notes: loaded.get(tradeId)! }
      : { status: "loading" },
  );
  // Bumped by retry() to run the effect again
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Set by the cleanup when the modal closes first, so a late answer is dropped
    let ignore = false;
    // then(onSuccess, onError)
    loadTradeNotes(tradeId).then(
      (notes) => {
        if (!ignore) setState({ status: "ready", notes });
      },
      () => {
        if (!ignore) setState({ status: "error" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [tradeId, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  return { ...state, retry };
}
