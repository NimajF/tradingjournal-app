"use client";

import { useId, type RefObject } from "react";
import { ImagePlus } from "lucide-react";
import RichTextEditor, {
  type RichTextEditorHandle,
} from "@/app/components/RichTextEditor";

// The questions a review should answer, so an empty card shows what to write.
const PLACEHOLDER =
  "What was the setup? Why did you enter, how did you manage it, and what would you do differently?";

type TradeAnalysisCardProps = {
  editorRef: RefObject<RichTextEditorHandle | null>;
  content: string;
  onChange: (html: string) => void;
  onInsertImage: (file: File) => string;
  onDeleteSavedImage?: (savedId: string, publicId: string) => void;
  // Off when the page already titles the section outside the card.
  heading?: boolean;
  className?: string;
  bodyClassName?: string;
};

export default function TradeAnalysisCard({
  editorRef,
  content,
  onChange,
  onInsertImage,
  onDeleteSavedImage,
  heading = true,
  className = "",
  bodyClassName = "",
}: TradeAnalysisCardProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={heading ? headingId : undefined}
      aria-label={heading ? undefined : "Trade analysis"}
      data-editor-surface
      // Clicking anywhere on the card focuses the editor.
      onMouseDown={(e) => {
        const target = e.target as HTMLElement;
        if (!("editorSurface" in target.dataset)) return;
        e.preventDefault();
        editorRef.current?.focus();
      }}
      // Radius, background and shadow come from className, so it matches
      // wherever it's used (modal or trade page).
      className={`panel writing-surface flex min-w-0 cursor-text flex-col border border-border ${className}`}
    >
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

      {/* flex column so the editor fills it and the footer stays at the bottom. */}
      <div
        data-editor-surface
        className={`flex flex-1 flex-col px-6 py-5 md:px-8 md:py-6 ${bodyClassName}`}
      >
        <RichTextEditor
          ref={editorRef}
          content={content}
          onChange={onChange}
          onInsertImage={onInsertImage}
          onDeleteSavedImage={onDeleteSavedImage}
          placeholder={PLACEHOLDER}
          imageButton={false}
        />
      </div>

      {/* Footer with the editor tools. The left padding is smaller to make up
          for the button's own padding, so the icon lines up with the text. */}
      <footer className="flex h-10 shrink-0 cursor-default items-center justify-between gap-3 border-t border-border-muted pl-3.5 pr-6 md:pl-5.5 md:pr-8">
        <button
          type="button"
          onClick={() => editorRef.current?.pickImage()}
          className="inline-flex h-7 items-center gap-1.5 rounded-(--radius-btn) px-2.5 text-xs font-medium text-muted-fg transition-colors duration-100 hover:bg-hover hover:text-foreground"
        >
          <ImagePlus size={14} aria-hidden />
          Image
        </button>
        <span className="text-xs text-subtle-fg">
          Type{" "}
          <kbd className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-xs border border-border bg-surface-alt px-1 font-mono text-[11px] leading-none text-muted-fg">
            /
          </kbd>{" "}
          for blocks
        </span>
      </footer>
    </section>
  );
}
