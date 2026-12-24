const MAX_EDGE = 2560;

// Shrinks big images before upload. Only an optimization, so if anything
// fails the original file goes up as is.
export async function downscaleImage(file: File): Promise<File> {
  if (file.type === "image/gif" || file.type === "image/svg+xml") return file;
  // Safari before 16.4 doesn't have it xdx
  if (typeof OffscreenCanvas === "undefined") return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file); // also applies the photo's EXIF rotation
  } catch {
    return file; // HEIC in Chrome, broken files xdd.
  }

  try {
    const scale = MAX_EDGE / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file; // no downscaling needed.

    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);

    // PNG stays PNG so chart text stays sharp and transparency survives.
    // Everything else goes to JPEG.
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await canvas.convertToBlob({ type, quality: 0.9 });

    if (blob.size >= file.size) return file;
    return new File([blob], file.name, { type });
  } catch {
    return file; // anything goes wrong, just upload the original
  } finally {
    bitmap.close(); // runs on every return.
  }
}
