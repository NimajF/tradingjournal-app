"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ProtectedError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 pt-24 text-center">
      <h1 className="text-xl text-foreground">Something went wrong</h1>
      <p className="text-sm text-muted-fg">
        We could not load this page. Try again, and if it keeps failing, go back
        to your journals.
      </p>
      <div className="flex gap-2">
        <button onClick={() => retry()} className="btn btn-primary">
          Try again
        </button>
        <Link href="/journals" className="btn btn-muted">
          Back to journals
        </Link>
      </div>
    </div>
  );
}
