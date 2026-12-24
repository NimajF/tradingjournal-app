import { useEffect } from "react";

// Only listens while dirty. A beforeunload listener keeps the page out of the back/forward cache.
export default function useUnsavedChangesWarning(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return; // No prompt when there's nothing unsaved
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = ""; // Chrome needs this to show the prompt
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [isDirty]);
  return {};
}
