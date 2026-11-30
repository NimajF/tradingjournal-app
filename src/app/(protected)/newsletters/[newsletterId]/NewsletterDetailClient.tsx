"use client";

import { useState, useRef } from "react";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import RichTextEditor, {
  type RichTextEditorHandle,
} from "@/app/components/RichTextEditor";
import SaveButton from "@/app/components/SaveButton";
import { Newsletter } from "@/lib/types/newsletter";
import { useNewsletterEditor } from "@/lib/hooks/useNewsletterEditor";
import { getReadingTime, formatPublishedOn } from "@/lib/utils/newsletter";
import DeleteNewsletterModal from "../_components/DeleteNewsletterModal";
import NewsletterCoverImage from "./NewsletterCoverImage";
import NewsletterContentView, {
  NewsletterMeta,
} from "@/app/components/NewsletterContentView";
import NewsletterShareButton from "./NewsletterShareButton";
import { Star, Trash2, Eye } from "lucide-react";

type NewsletterDetailClientProps = {
  newsletter: Newsletter;
};

export default function NewsletterDetailClient({
  newsletter,
}: NewsletterDetailClientProps) {
  const {
    title,
    setTitle,
    description,
    setDescription,
    content,
    setContent,
    registerPendingImage,
    isFavorite,
    setIsFavorite,
    handleSaveNewsletter,
    handleDeleteImage,
    status,
    isDirty,
  } = useNewsletterEditor(newsletter);
  useSetBreadcrumbs([{ label: title }]);

  const richTextEditorRef = useRef<RichTextEditorHandle>(null);
  const readingTime = getReadingTime(content);
  const publishedOn = formatPublishedOn(newsletter.created_at);

  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit");
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditing = previewMode === "edit";

  return (
    <div className="flex min-h-full flex-col">
      {/* Sticky so Save is always reachable on a long newsletter. It sits in
          the same column as the piece, with no rule under it: the blur is
          what separates it when text scrolls beneath. */}
      <header className="sticky -top-2 z-20 -mt-2 bg-[color-mix(in_srgb,var(--view)_85%,transparent)] pt-2 backdrop-blur-xl backdrop-saturate-150">
        {/* Everything here is 32px tall, the height of a btn-sm, so the row
            reads as one family. What you are doing (Write / Preview) is on
            the left; what you do with the piece is on the right. */}
        <div className="mx-auto flex h-12 w-full max-w-158 items-center gap-2">
          <div
            role="group"
            aria-label="View mode"
            className="segmented segmented-wash [&_.segmented-item]:h-6.5"
          >
            {(
              [
                { mode: "edit", label: "Write" },
                { mode: "preview", label: "Preview" },
              ] as const
            ).map(({ mode, label }) => {
              const active = previewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPreviewMode(mode)}
                  aria-pressed={active}
                  className="segmented-item"
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-1">
            {/* Nothing to save while previewing, unless a change is pending. */}
            {(isEditing || isDirty) && (
              <SaveButton
                quiet
                status={status}
                isDirty={isDirty}
                onSave={() =>
                  handleSaveNewsletter(
                    richTextEditorRef.current?.getLatestHTML(),
                  )
                }
              />
            )}
            <button
              onClick={() => setIsFavorite((f) => !f)}
              className="btn btn-icon"
              aria-label={
                isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              aria-pressed={isFavorite}
              title={isFavorite ? "Unfavorite" : "Favorite"}
            >
              <Star
                size={16}
                className={isFavorite ? "fill-accent text-accent" : undefined}
              />
            </button>
            <button
              onClick={() => setIsDeleting(true)}
              className="btn btn-icon"
              aria-label="Delete newsletter"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
            <span aria-hidden className="mx-1.5 h-4 w-px bg-border" />
            <NewsletterShareButton
              newsletterId={newsletter.id}
              initialIsPublic={newsletter.is_public}
            />
          </div>
        </div>
      </header>

      {isEditing ? (
        // Same layout as NewsletterContentView, but editable.
        <div className="mx-auto w-full max-w-158 flex-1 pb-24 pt-16">
          <NewsletterCoverImage
            newsletterId={newsletter.id}
            initialCoverImageUrl={newsletter.cover_image_url}
          />

          {/* `field-bare` removes the default input styles from globals.css */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Newsletter title"
            aria-label="Title"
            className="field-bare block w-full p-0 text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.022em]
                     text-foreground placeholder:text-subtle-fg"
          />

          {/* Subtitle, also used as the email preview text. Grows with its content. */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a lede — shown as preview text in email"
            aria-label="Subtitle"
            rows={1}
            className="field-bare mt-3 block w-full resize-none p-0 text-lg leading-normal text-pretty
                     text-muted-fg placeholder:text-subtle-fg field-sizing-content"
          />

          <NewsletterMeta publishedOn={publishedOn} readingTime={readingTime} />

          {/* `newsletter-edit` uses the same typography as the read view */}
          <div className="newsletter-edit">
            <RichTextEditor
              ref={richTextEditorRef} // ref for parent component to access editor methods
              content={content}
              onChange={setContent}
              onInsertImage={registerPendingImage}
              onDeleteSavedImage={handleDeleteImage}
              placeholder="Write your newsletter…"
            />
          </div>
        </div>
      ) : (
        <>
          {/* Write and Preview share their typography on purpose (what you
              write is what is published), so the difference has to come from
              the context: this note says where you are and how to get back. */}
          <div className="mx-auto w-full max-w-158 pt-4">
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-lg bg-[color-mix(in_srgb,var(--foreground)_6.5%,transparent)] py-1.5 pl-3 pr-1.5 text-[13px] text-muted-fg"
            >
              <Eye size={14} aria-hidden className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="font-medium text-foreground">Previewing.</span>{" "}
                This is how readers will see it.
              </span>
              <button
                type="button"
                onClick={() => setPreviewMode("edit")}
                className="btn btn-ghost btn-xs shrink-0"
              >
                Back to editing
              </button>
            </div>
          </div>
          <NewsletterContentView
            content={content}
            title={title}
            description={description}
            coverImageUrl={newsletter.cover_image_url}
            createdAt={newsletter.created_at}
          />
        </>
      )}
      {isDeleting && (
        <DeleteNewsletterModal
          newsletterId={newsletter.id}
          title={title}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </div>
  );
}
