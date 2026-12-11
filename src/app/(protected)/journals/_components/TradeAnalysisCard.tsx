"use client";

import { useId, type RefObject } from "react";
import { ImagePlus } from "lucide-react";
import RichTextEditor, {
  type RichTextEditorHandle,
} from "@/app/components/RichTextEditor";

const PLACEHOLDER =
  "What was the setup? Why did you enter, how did you manage it, and what would you do differently?";

type TradeAnalysisCardProps = {
  editorRef: RefObject<RichTextEditorHandle | null>;
  content: string;
  onChange: (html: string) => void;
  onInsertImage: (file: File) => string;
  onDeleteSavedImage?: (savedId: string, publicId: string) => void;
  // card is the boxed version for the modal. plain sits right on the page,
  // with the tools next to the heading.
  variant?: "card" | "plain";
  // Off when the page already titles the section outside the card.
  heading?: boolean;
  className?: string;
  bodyClassName?: string;
};

function ImageButton({
  editorRef,
}: {
  editorRef: RefObject<RichTextEditorHandle | null>;
}) {
  return (
    <button
      type="button"
      onClick={() => editorRef.current?.pickImage()}
      className="inline-flex h-7 items-center gap-1.5 rounded-(--radius-btn) px-2.5 text-xs font-medium text-muted-fg transition-colors duration-100 hover:bg-hover hover:text-foreground"
    >
      <ImagePlus size={14} aria-hidden />
      Image
    </button>
  );
}

function BlocksHint({ className = "" }: { className?: string }) {
  return (
    <span className={`text-xs text-subtle-fg ${className}`}>
      Type{" "}
      <kbd className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-xs border border-border bg-surface-alt px-1 font-mono text-[11px] leading-none text-muted-fg">
        /
      </kbd>{" "}
      for blocks
    </span>
  );
}

export default function TradeAnalysisCard({
  editorRef,
  content,
  onChange,
  onInsertImage,
  onDeleteSavedImage,
  variant = "card",
  heading = true,
  className = "",
  bodyClassName = "",
}: TradeAnalysisCardProps) {
  const headingId = useId();
  const plain = variant === "plain";

  const editor = (
    <RichTextEditor
      ref={editorRef}
      content={content}
      onChange={onChange}
      onInsertImage={onInsertImage}
      onDeleteSavedImage={onDeleteSavedImage}
      placeholder={PLACEHOLDER}
      imageButton={false}
    />
  );

  return (
    <section
      aria-labelledby={heading ? headingId : undefined}
      aria-label={heading ? undefined : "Trade analysis"}
      data-editor-surface
      onMouseDown={(e) => {
        const target = e.target as HTMLElement;
        if (!("editorSurface" in target.dataset)) return;
        e.preventDefault();
        editorRef.current?.focus();
      }}
      className={`writing-surface flex min-w-0 cursor-text flex-col ${
        plain ? "" : "panel border border-border"
      } ${className}`}
    >
      {plain ? (
        <>
          <header
            data-editor-surface
            className="flex h-8 shrink-0 items-center justify-between gap-3"
          >
            {heading && (
              <h2
                id={headingId}
                className="text-[15px] font-semibold text-foreground"
              >
                Analysis
              </h2>
            )}
            {/* -mr-2.5 lines the button's text up with the column edge. */}
            <div className="-mr-2.5 ml-auto flex cursor-default items-center gap-1">
              <BlocksHint className="mr-1.5 hidden sm:inline" />
              <ImageButton editorRef={editorRef} />
            </div>
          </header>

          <div
            data-editor-surface
            className={`mt-3 flex flex-1 flex-col ${bodyClassName}`}
          >
            {editor}
          </div>
        </>
      ) : (
        <>
          {heading && (
            <header
              data-editor-surface
              className="flex h-13 shrink-0 items-center border-b border-border-muted px-4"
            >
              <h3
                id={headingId}
                className="text-[15px] font-semibold text-foreground"
              >
                Analysis
              </h3>
            </header>
          )}

          <div
            data-editor-surface
            className={`flex flex-1 flex-col px-6 py-5 md:px-8 md:py-6 ${bodyClassName}`}
          >
            {editor}
          </div>

          <footer className="flex h-10 shrink-0 cursor-default items-center justify-between gap-3 border-t border-border-muted pl-3.5 pr-6 md:pl-5.5 md:pr-8">
            <ImageButton editorRef={editorRef} />
            <BlocksHint />
          </footer>
        </>
      )}
    </section>
  );
}
