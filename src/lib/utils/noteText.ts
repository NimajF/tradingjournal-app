// Turn a note's HTML into plain text or a list of images, for places that
// can't show rich text (like the Excel export).

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

// An Excel cell holds at most 32,767 chars
const MAX_CELL_CHARS = 32_000;

export function noteToPlainText(html: string | null): string {
  if (!html) return "";
  return html
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, "\n") // block ends become line breaks
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "") // strip the rest of the tags
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m]) // decode AFTER stripping, so a typed "<b>" stays text
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_CELL_CHARS);
}

// All saved images in the note, in order. `\ssrc` instead of `\bsrc` so
// `data-src` doesn't match.
export function extractImageUrls(html: string | null): string[] {
  if (!html) return [];
  return [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)]
    .map((m) => m[1].replace(/&amp;/g, "&"))
    .filter((url) => /^https?:\/\//.test(url)); // skips any leftover blob: preview
}
