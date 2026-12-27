"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import { createJournal } from "@/app/actions/journal";
import IconPicker, { type IconValue } from "@/app/components/IconPicker";
import FormLayout, { FormField } from "@/app/components/FormLayout";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import { Loader2 } from "lucide-react";

const currentMonth = new Date().toLocaleString("en-US", { month: "long" });

export default function NewJournalPageClient() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [look, setLook] = useState<IconValue>({ icon: null, color: null });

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
        icon: look.icon,
        icon_color: look.color,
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
    <div className="mx-auto w-full max-w-2xl sm:px-8 pt-6 pb-8 md:pt-10">
      <form onSubmit={handleSubmit}>
        <FormLayout
          backHref="/journals"
          backLabel="Back to journals"
          title="Create a new journal"
          description="A journal keeps your trades, their notes and how they turned out."
          error={error}
          footer={
            <>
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
            </>
          }
        >
          <FormField label="Icon" optional>
            <IconPicker kind="journal" {...look} onChange={setLook} />
          </FormField>

          <FormField label="Name" htmlFor="journal-name">
            <input
              id="journal-name"
              type="text"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`e.g. ${currentMonth} Journal`}
              autoFocus
              className="w-full h-8 px-2.5 text-[13px] border rounded-md placeholder:text-subtle-fg"
            />
          </FormField>

          <FormField
            label="Description"
            htmlFor="journal-description"
            optional
          >
            <textarea
              id="journal-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this journal is for, and what you want to track…"
              rows={3}
              className="block w-full px-2.5 py-1.5 text-[13px] border rounded-md placeholder:text-subtle-fg resize-none"
            />
          </FormField>
        </FormLayout>
      </form>
    </div>
  );
}
