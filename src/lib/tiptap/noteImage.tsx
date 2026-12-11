"use client";

import { useRef, useState } from "react";
import Image, { type ImageOptions } from "@tiptap/extension-image";
import {
  ReactNodeViewRenderer,
  NodeViewWrapper,
  type NodeViewProps,
} from "@tiptap/react";
import { cldImage, deliveryWidth } from "@/lib/cloudinaryUrl";
import { Trash2 } from "lucide-react";

export type NoteImageAttrs = {
  src: string;
  width: number | null;
  "data-public-id": string | null;
  "data-saved-id": string | null;
};

const MIN_WIDTH = 120; // px

function NoteImageView({
  node,
  deleteNode,
  extension,
  updateAttributes,
  editor,
  getPos,
}: NodeViewProps) {
  const attrs = node.attrs as NoteImageAttrs;
  const imgRef = useRef<HTMLImageElement>(null);

  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const width = dragWidth ?? attrs.width;

  const startResize = (e: React.PointerEvent<HTMLSpanElement>) => {
    const img = imgRef.current;
    if (!img) return;
    e.preventDefault(); // keep ProseMirror from starting a selection
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);

    // The editor's content box is as wide as an image can get
    const dom = editor.view.dom;
    const style = getComputedStyle(dom);
    const maxWidth =
      dom.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight);

    const startX = e.clientX;
    const startWidth = img.getBoundingClientRect().width;
    let next = startWidth;

    const onMove = (ev: PointerEvent) => {
      next = Math.round(
        Math.min(
          maxWidth,
          Math.max(MIN_WIDTH, startWidth + ev.clientX - startX),
        ),
      );
      setDragWidth(next);
    };
    const onEnd = () => {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onEnd);
      handle.removeEventListener("pointercancel", onEnd);
      setDragWidth(null);
      if (next === startWidth) return;
      // Full column width means natural size, not a fixed number
      updateAttributes({ width: next >= maxWidth ? null : next });
      const pos = getPos();
      if (typeof pos === "number") {
        editor
          .chain()
          .setNodeSelection(pos)
          .focus(null, { scrollIntoView: false })
          .run();
      }
    };

    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onEnd);
    handle.addEventListener("pointercancel", onEnd);
  };

  const handleDelete = () => {
    extension.options.onDeleteImage?.(attrs); // Call the onDeleteImage callback if provided
    deleteNode();
  };

  return (
    <NodeViewWrapper className="relative inline-block group/image">
      <img
        ref={imgRef}
        src={cldImage(attrs.src, deliveryWidth(attrs.width))}
        alt=""
        style={width ? { width } : undefined}
        className="block max-w-full rounded-lg"
      />
      {editor.isEditable && (
        // Fixed black and white because the bar sits on a photo, not on the app.
        <span
          aria-hidden
          onPointerDown={startResize}
          className={`absolute right-0 top-1/2 flex h-16 w-5 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center transition-opacity duration-(--dur-2) ${
            dragWidth
              ? "opacity-100"
              : "opacity-0 group-hover/image:opacity-100"
          }`}
        >
          <span className="h-12 w-1.5 rounded-full border border-white/85 bg-black/55 shadow-[0_1px_3px_rgb(0_0_0/0.4)]" />
        </span>
      )}
      <button
        type="button"
        onClick={handleDelete}
        aria-label="Delete image"
        className="absolute top-1 right-1 p-1 rounded-md bg-surface/80 opacity-0 group-hover/image:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 text-subtle-fg hover:text-foreground transition-opacity"
      >
        <Trash2 size={14} aria-hidden />
      </button>
    </NodeViewWrapper>
  );
}

// onDeleteImage comes from RichTextEditor via .configure().
type NoteImageOptions = ImageOptions & {
  onDeleteImage?: (attrs: NoteImageAttrs) => void;
};

export const NoteImage = Image.extend<NoteImageOptions>({
  addOptions() {
    return {
      inline: false,
      allowBase64: false,
      HTMLAttributes: {},
      resize: false as const,
      ...this.parent?.(), // spread after to override defaults
      onDeleteImage: undefined,
    };
  },
  addAttributes() {
    return {
      ...this.parent?.(),
      // Display width in px, set by dragging. null = natural size up to the
      // column. Only changes how big it shows, the file stays the same.
      width: {
        default: null,
        parseHTML: (el) => {
          const n = parseInt(el.getAttribute("width") ?? "", 10);
          return Number.isFinite(n) && n > 0 ? n : null;
        },
        renderHTML: (attrs) => (attrs.width ? { width: attrs.width } : {}),
      },

      "data-public-id": {
        default: null,
        parseHTML: (el) => el.getAttribute("data-public-id"),
      },
      "data-saved-id": {
        default: null,
        parseHTML: (el) => el.getAttribute("data-saved-id"),
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(NoteImageView);
  },
});
