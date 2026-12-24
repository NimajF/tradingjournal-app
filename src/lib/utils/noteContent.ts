import { NoteContent } from "@/lib/types/note";
import { downscaleImage } from "./downscaleImage";

// function type for uploading an image file, returning a promise that resolves to an object containing either an error message or the uploaded image data.
type UploadFn = (file: File) => Promise<{
  error: string | null;
  data: { cloudinary_url: string; public_id: string; id: string } | null;
}>;

const EMPTY_NOTE = "<p></p>";
export function isEmptyNoteContent(html: string): boolean {
  return html.trim() === "" || html.trim() === EMPTY_NOTE;
}

// What the note needs from an uploaded image, keyed by the blob URL it replaced
export type UploadedImage = {
  src: string;
  publicId: string;
  savedId: string;
};

// Uploads the images that are still local blob URLs and swaps their src for
// the Cloudinary URL. pendingImages maps each blob URL to its File, and
// uploadedImages the ones already uploaded to their Cloudinary data.
export async function resolveNoteImageUploads(
  html: string,
  pendingImages: Map<string, File>,
  uploadedImages: Map<string, UploadedImage>,
  uploadFn: UploadFn,
): Promise<{
  resolved: NoteContent;
  newUploads: Map<string, UploadedImage>;
  failedUploadsCount: number;
}> {
  const newUploads = new Map<string, UploadedImage>(); // Map to hold newly uploaded images
  if (!html.includes("blob:"))
    return { resolved: html, newUploads, failedUploadsCount: 0 }; // If there are no blob URLs in the HTML, return early with the original HTML and an empty newUploads map

  const doc = new DOMParser().parseFromString(html, "text/html"); // Parse the HTML string into a DOM document
  const localImgs = Array.from(doc.querySelectorAll("img")).filter((img) => {
    const src = img.getAttribute("src") ?? ""; // Get the src attribute of the image, defaulting to an empty string if it's null
    return pendingImages.has(src) || uploadedImages.has(src);
  }); // Only the <img> whose src is in one of the two maps

  const blobs = [...new Set(localImgs.map((img) => img.getAttribute("src")!))]; // Get unique blob URLs from the filtered images
  const results = await Promise.allSettled(
    blobs.map(async (blob) => {
      // Undo can bring back the blob of an image that was already uploaded
      if (uploadedImages.has(blob)) return;
      const result = await uploadFn(
        await downscaleImage(pendingImages.get(blob)!),
      );
      if (result.error || !result.data)
        throw new Error(result.error ?? "Upload failed");
      newUploads.set(blob, {
        src: result.data.cloudinary_url,
        publicId: result.data.public_id,
        savedId: result.data.id,
      });
    }),
  );

  for (const img of localImgs) {
    const blob = img.getAttribute("src")!;
    const uploaded = uploadedImages.get(blob) ?? newUploads.get(blob); // Get the uploaded image data from either the uploadedImages map or the newUploads map
    if (!uploaded) continue; // failed, stays local for the retry
    img.setAttribute("src", uploaded.src);
    img.setAttribute("data-public-id", uploaded.publicId);
    img.setAttribute("data-saved-id", uploaded.savedId);
  }

  const failedUploadsCount = results.filter(
    (r) => r.status === "rejected",
  ).length; // Count the number of failed uploads
  return { resolved: doc.body.innerHTML, newUploads, failedUploadsCount }; // Return the resolved HTML, new uploads, and the count of failed uploads
}

// For the print pages. Chrome ignores break-inside on <img>, so each one gets
// wrapped in a block that doesn't split across pages.
export function wrapImagesForPrint(html: string): string {
  return html.replace(
    /<img\b[^>]*>/gi,
    (img) => `<span class="print-figure">${img}</span>`,
  );
}
