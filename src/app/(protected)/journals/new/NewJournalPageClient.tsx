"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import Link from "next/link";
import { createJournal } from "@/app/actions/journal";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import { ArrowLeft, Loader2 } from "lucide-react";

const currentMonth = new Date().toLocaleString("en-US", { month: "long" });

export default function NewJournalPageClient() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSetBreadcrumbs([{ label: "New Journal" }]);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await createJournal({
        name: name.trim(),
        description: description.trim() || null,
      });

      if (res.error) {
        setError(res.error);
        setIsLoading(false);
      } else {
        router.push(`/journals/${res.data.id}`);
      }
    } catch {
      setError(ACTION_FAILED_MESSAGE);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="mx-auto w-full max-w-2xl sm:px-8 mt-2.5 pt-6 md:pt-8 pb-6">
        {/* On sm+ the arrow hangs in the gutter so the title lines up with the form */}
        <div className="relative flex items-center gap-3">
          <Link
            href="/journals"
            aria-label="Back to journals"
            className="btn btn-icon sm:absolute! sm:right-full sm:mr-3 sm:top-1/2 sm:-translate-y-1/2"
          >
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-[1.875rem] text-foreground">New journal</h1>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl sm:px-8 pb-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-foreground">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`e.g. ${currentMonth} Journal`}
              autoFocus
              className="w-full h-8 px-2.5 text-[13px] border rounded-md placeholder:text-subtle-fg"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium text-foreground">
              Description{" "}
              <span className="text-subtle-fg font-normal">optional</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this journal is for, and what you want to track"
              rows={3}
              className="w-full px-2.5 py-1.5 text-[13px] border rounded-md placeholder:text-subtle-fg resize-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Link href="/journals" className="btn btn-muted btn-sm">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!name.trim() || isLoading}
              aria-busy={isLoading}
              className="btn btn-primary btn-sm"
            >
              {isLoading && <Loader2 size={13} className="animate-spin" />}
              {isLoading ? "Creating…" : "Create journal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
