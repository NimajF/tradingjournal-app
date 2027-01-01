"use client";

import { useState, useRef, useMemo, useCallback, useLayoutEffect } from "react";
import { useSetBreadcrumbs } from "@/lib/nav/nav-context";
import RichTextEditor, {
  type RichTextEditorHandle,
} from "@/app/components/RichTextEditor";
import SaveButton from "@/app/components/SaveButton";
import { Newsletter } from "@/lib/types/newsletter";
import { useNewsletterEditor } from "@/lib/hooks/useNewsletterEditor";
import { useRememberScroll } from "@/lib/hooks/useRememberScroll";
import {
  getReadingTime,
  formatPublishedOn,
  buildNewsletterToc,
} from "@/lib/utils/newsletter";
import { getContentHeadings, getScrollParent } from "@/lib/utils/headings";
import { ACTIVE_LINE } from "@/lib/hooks/useActiveHeading";
import NewsletterToc from "@/app/components/NewsletterToc";
import DeleteNewsletterModal from "../_components/DeleteNewsletterModal";
import NewsletterCoverImage from "./NewsletterCoverImage";
import NewsletterContentView, {
  NewsletterMeta,
} from "@/app/components/NewsletterContentView";
import NewsletterShareButton from "./NewsletterShareButton";
import IconPicker from "@/app/components/IconPicker";
import { AnimatePresence } from "framer-motion";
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
    look,
    setLook,
    content,
    setContent,
    registerPendingImage,
    adoptEditorContent,
    isFavorite,
    toggleFavorite,
    handleSaveNewsletter,
    status,
    isDirty,
  } = useNewsletterEditor(newsletter);
  useSetBreadcrumbs([{ label: title.trim() || "Untitled" }]);

  const richTextEditorRef = useRef<RichTextEditorHandle>(null);
  const readingTime = getReadingTime(content);
  const publishedOn = formatPublishedOn(newsletter.created_at);

  const [coverImageUrl, setCoverImageUrl] = useState(
    newsletter.cover_image_url,
  );
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit");
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditing = previewMode === "edit";

  const { toc } = useMemo(() => buildNewsletterToc(content), [content]);
  const showToc = toc.length >= 2;
  const resolveHeading = useCallback(
    (id: string) =>
      getContentHeadings()[toc.findIndex((t) => t.id === id)] ?? null,
    [toc],
  );

  const anchorRef = useRef<{ index: number; top: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useRememberScroll(rootRef, newsletter.id);
  function changeMode(next: "edit" | "preview") {
    if (next === previewMode) return;
    // Anchor on the top heading, not pixels. Write and Preview have different heights.
    const headings = getContentHeadings();
    let index = -1;
    for (let i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= ACTIVE_LINE) index = i;
      else break; // headings are in document order
    }
    anchorRef.current =
      index >= 0
        ? { index, top: headings[index].getBoundingClientRect().top }
        : null;
    setPreviewMode(next);
  }

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    let tries = 0;
    let frame = 0;
    // Editor can take a few frames to redraw its nodes, so we keep trying until we find anchor heading.
    const restore = () => {
      const heading = getContentHeadings()[anchor.index];
      if (!heading) {
        if (tries++ < 20) frame = requestAnimationFrame(restore);
        return;
      }
      const scroller = getScrollParent(heading);
      if (scroller) {
        scroller.scrollTop += heading.getBoundingClientRect().top - anchor.top;
      }
      anchorRef.current = null;
    };
    restore();
    return () => cancelAnimationFrame(frame);
  }, [previewMode]);

  return (
    <div ref={rootRef} className="flex min-h-full flex-col">
      <header className="sticky -top-2 z-20 -mt-2 bg-[color-mix(in_srgb,var(--view)_85%,transparent)] pt-2 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-12 w-full max-w-158 items-center gap-2">
          <div
            role="group"
            aria-label="View mode"
            className="segmented segmented-sm segmented-wash border-(--nav-edge)"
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
                  onClick={() => changeMode(mode)}
                  aria-pressed={active}
                  className="segmented-item h-5.5 px-2.5 text-xs"
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-1">
            {(isEditing || isDirty) && (
              <SaveButton
                quiet
                status={status}
                isDirty={isDirty}
                onSave={() => handleSaveNewsletter(richTextEditorRef.current)}
              />
            )}
            <button
              onClick={() => toggleFavorite()}
              className="btn btn-icon size-8 p-0"
              aria-label={
                isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              aria-pressed={isFavorite}
              title={isFavorite ? "Unfavorite" : "Favorite"}
            >
              <Star
                size={16}
                className={
                  isFavorite ? "fill-favorite text-favorite" : undefined
                }
              />
            </button>
            <button
              onClick={() => setIsDeleting(true)}
              className="btn btn-danger-ghost size-8 min-h-0! p-0!"
              aria-label="Delete newsletter"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
            <span aria-hidden className="mx-0.5 h-4 w-px bg-border sm:mx-1.5" />
            <NewsletterShareButton
              newsletterId={newsletter.id}
              initialIsPublic={newsletter.is_public}
            />
          </div>
        </div>
      </header>

      {isEditing ? (
        <div className="@container w-full flex-1">
          <div className="@6xl:grid @6xl:grid-cols-[1fr_minmax(0,39.5rem)_1fr]">
            <div className="mx-auto w-full max-w-158 pb-24 pt-16 @6xl:col-start-2">
              <NewsletterCoverImage
                newsletterId={newsletter.id}
                coverImageUrl={coverImageUrl}
                onChange={setCoverImageUrl}
              >
                <IconPicker
                  kind="newsletter"
                  {...look}
                  onChange={setLook}
                  variant="editor"
                />
              </NewsletterCoverImage>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Newsletter title"
                aria-label="Title"
                className="field-bare block w-full p-0 text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.022em]
                     text-foreground placeholder:text-subtle-fg"
              />

              {/* Also the email preview text. */}
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a lede — shown as preview text in email"
                aria-label="Subtitle"
                rows={1}
                className="field-bare mt-3 block w-full resize-none p-0 text-lg leading-normal text-pretty
                     text-muted-fg placeholder:text-subtle-fg field-sizing-content"
              />

              <NewsletterMeta
                publishedOn={publishedOn}
                readingTime={readingTime}
              />

              {showToc && (
                <NewsletterToc
                  items={toc}
                  variant="inline"
                  resolve={resolveHeading}
                  className="mb-8 @6xl:hidden"
                />
              )}

              <div className="newsletter-edit">
                <RichTextEditor
                  ref={richTextEditorRef} // ref for parent component to access editor methods
                  content={content}
                  onChange={setContent}
                  onNormalizedContent={adoptEditorContent}
                  onInsertImage={registerPendingImage}
                  placeholder="Write your newsletter…"
                />
              </div>
            </div>
            {showToc && (
              <aside className="hidden @6xl:block pl-10 pt-16">
                <div className="sticky top-20">
                  <NewsletterToc items={toc} resolve={resolveHeading} />
                </div>
              </aside>
            )}
          </div>
        </div>
      ) : (
        <>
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
                onClick={() => changeMode("edit")}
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
            coverImageUrl={coverImageUrl}
            createdAt={newsletter.created_at}
          />
        </>
      )}
      <AnimatePresence>
        {isDeleting && (
          <DeleteNewsletterModal
            key="delete-newsletter"
            newsletterId={newsletter.id}
            title={title}
            onClose={() => setIsDeleting(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
