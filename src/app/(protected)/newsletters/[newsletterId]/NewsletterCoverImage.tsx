"use client";

import { useTransition, useRef } from "react";
import {
  uploadNewsletterCoverImage,
  deleteNewsletterCoverImage,
} from "@/app/actions/newsletter";
import { cldImage } from "@/lib/cloudinaryUrl";
import { downscaleImage } from "@/lib/utils/downscaleImage";
import { validateCoverFile } from "@/lib/validations/validations";
import { toast } from "sonner";
import { Camera, Trash2, ImageIcon, Loader2 } from "lucide-react";

type NewsletterCoverImageProps = {
  newsletterId: string;
  coverImageUrl: string | null;
  onChange: (url: string | null) => void;
  children?: React.ReactNode; // the icon picker, above the title
};

export default function NewsletterCoverImage({
  newsletterId,
  coverImageUrl,
  onChange,
  children,
}: NewsletterCoverImageProps) {
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be picked again
    if (!file) return;

    startTransition(async () => {
      try {
        const image = await downscaleImage(file);
        const fileError = validateCoverFile(image);
        if (fileError) {
          toast.error(fileError);
          return;
        }

        const formData = new FormData();
        formData.append("file", image);
        const result = await uploadNewsletterCoverImage(newsletterId, formData);
        if (result.data) onChange(result.data.url);
        else toast.error(result.error ?? "Couldn't upload the cover.");
      } catch {
        toast.error("Couldn't upload the cover. Try again.");
      }
    });
  };

  const handleDeleteImage = () => {
    startTransition(async () => {
      try {
        const { error } = await deleteNewsletterCoverImage(newsletterId);
        if (error) toast.error(error);
        else onChange(null);
      } catch {
        toast.error("Couldn't remove the cover. Try again.");
      }
    });
  };
  return (
    <div className={`w-full ${coverImageUrl ? "" : "relative h-0"}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={handleFileChange}
        disabled={isPending}
        tabIndex={-1}
      />

      {coverImageUrl ? (
        // Same box as NewsletterContentView's, so preview doesn't move it.
        <div className="group relative mb-9 h-45 w-full overflow-hidden rounded-lg border border-border bg-surface-alt">
          <img
            src={cldImage(coverImageUrl)}
            alt=""
            className="h-full w-full object-cover"
          />

          <div
            className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-linear-to-t from-black/55 to-transparent
                       px-3 pb-3 pt-10 opacity-0 transition-opacity duration-150
                       group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isPending}
              className="btn btn-xs border-white/15 bg-black/45 text-white backdrop-blur-sm hover:bg-black/65 disabled:opacity-50"
            >
              <Camera size={12} aria-hidden />
              Change
            </button>
            <button
              type="button"
              onClick={handleDeleteImage}
              disabled={isPending}
              className="btn btn-xs border-white/15 bg-black/45 text-white backdrop-blur-sm hover:bg-black/65 disabled:opacity-50"
            >
              <Trash2 size={12} aria-hidden />
              Remove
            </button>
          </div>

          {isPending && (
            <div className="absolute inset-0 flex items-center justify-center bg-surface/70">
              <Loader2 size={20} className="animate-spin text-muted-fg" />
            </div>
          )}
        </div>
      ) : (
        // The wrapper is 0px tall, so the title stays where the read view puts it.
        <div className="absolute bottom-3 left-0 -ml-3.5 flex items-center gap-1">
          {children}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isPending}
            className="btn btn-sm text-subtle-fg hover:bg-hover hover:text-foreground disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 size={14} className="animate-spin" aria-hidden />
            ) : (
              <ImageIcon size={14} aria-hidden />
            )}
            {isPending ? "Uploading…" : "Add cover"}
          </button>
        </div>
      )}

      {/* Half over the cover, takes no height so the title doesn't move */}
      {coverImageUrl && children && (
        <div className="relative h-0">
          <div className="absolute bottom-4 left-4">{children}</div>
        </div>
      )}
    </div>
  );
}
