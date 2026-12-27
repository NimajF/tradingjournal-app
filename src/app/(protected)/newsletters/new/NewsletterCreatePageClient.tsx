"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import Link from "next/link";
import { createNewsletter } from "@/app/actions/newsletter";
import IconPicker, { type IconValue } from "@/app/components/IconPicker";
import FormLayout, { FormField } from "@/app/components/FormLayout";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";
import { Loader2 } from "lucide-react";

export default function NewsletterCreatePageClient() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [look, setLook] = useState<IconValue>({ icon: null, color: null });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSetBreadcrumbs([{ label: "New Newsletter" }]);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await createNewsletter({
        title: title.trim(),
        description: description.trim() || null,
        icon: look.icon,
        icon_color: look.color,
      });

      if (res.error) {
        setError(res.error);
        setIsLoading(false);
      } else {
        router.push(`/newsletters/${res.data.id}`);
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
          backHref="/newsletters"
          backLabel="Back to newsletters"
          title="Create a new newsletter"
          description="Write it here and share it with a link when it’s ready."
          error={error}
          footer={
            <>
              <Link href="/newsletters" className="btn btn-muted btn-sm">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!title.trim() || isLoading}
                aria-busy={isLoading}
                className="btn btn-primary btn-sm"
              >
                {isLoading && <Loader2 size={13} className="animate-spin" />}
                {isLoading ? "Creating…" : "Create newsletter"}
              </button>
            </>
          }
        >
          <FormField label="Icon" optional>
            <IconPicker kind="newsletter" {...look} onChange={setLook} />
          </FormField>

          <FormField label="Title" htmlFor="newsletter-title">
            <input
              id="newsletter-title"
              type="text"
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekly Market Recap"
              autoFocus
              className="w-full h-8 px-2.5 text-[13px] border rounded-md placeholder:text-subtle-fg"
            />
          </FormField>

          <FormField
            label="Description"
            htmlFor="newsletter-description"
            optional
          >
            <textarea
              id="newsletter-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief summary of what this newsletter covers…"
              rows={3}
              className="block w-full px-2.5 py-1.5 text-[13px] border rounded-md placeholder:text-subtle-fg resize-none"
            />
          </FormField>
        </FormLayout>
      </form>
    </div>
  );
}
