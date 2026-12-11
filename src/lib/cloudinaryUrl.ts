// Cloudinary makes a resized, compressed copy when the URL has a transform
// after /upload/. We store the original.
const UPLOAD = "/image/upload/";
const MAX_WIDTH = 1400;

export function cldImage(url: string, width = MAX_WIDTH): string {
  // blob -> previews and other hosts pass through untouched, so we don't want to transform them
  if (!url.includes("res.cloudinary.com") || !url.includes(UPLOAD)) return url;
  if (url.includes("f_auto")) return url;
  return url.replace(UPLOAD, `${UPLOAD}f_auto,q_auto,c_limit,w_${width}/`);
}

export function cldImagesInHtml(html: string): string {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const width = Number(tag.match(/\swidth="(\d+)"/)?.[1]) || null;
    return tag.replace(
      /(\ssrc=")([^"]+)"/,
      (_, before, src) => `${before}${cldImage(src, deliveryWidth(width))}"`,
    );
  });
}

// Pixels to request for an image shown at displayWidth. Twice for retina,
// rounded up to steps of 200 so close sizes share one cached copy.
export function deliveryWidth(displayWidth?: number | null): number {
  if (!displayWidth) return MAX_WIDTH;
  return Math.min(MAX_WIDTH, Math.ceil((displayWidth * 2) / 200) * 200);
}
