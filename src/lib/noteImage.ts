import { createClient } from "@/lib/supabase/server";
import { deleteImage } from "@/lib/cloudinary";

// createClient() is async, Awaited gives the client instead of the Promise
type Supabase = Awaited<ReturnType<typeof createClient>>;

const TABLES = {
  trade: { table: "trade_images", column: "trade_id" },
  newsletter: { table: "newsletter_images", column: "newsletter_id" },
} as const;

// Deletes the images the saved HTML no longer uses. A failed delete keeps its row, so the next save retries it.
// Not in actions/ because anything exported from a "use server" file can be called from the browser.
export async function pruneNoteImages(
  supabase: Supabase,
  kind: keyof typeof TABLES,
  ownerId: string,
  html: string | null,
  userId: string,
) {
  const { table, column } = TABLES[kind];
  // The HTML comes from sanitize-html, which always writes attributes with double quotes
  const used = new Set(
    Array.from(html?.matchAll(/data-saved-id="([^"]+)"/g) ?? [], (m) => m[1]),
  );

  const { data: rows } = await supabase
    .from(table)
    .select("id, public_id")
    .eq(column, ownerId);

  // Rows the note doesn't reference anymore
  const orphans = (rows ?? []).filter((r) => !used.has(r.id));
  if (orphans.length === 0) return;

  const results = await Promise.allSettled(
    orphans.map((r) => deleteImage(r.public_id, userId)),
  );

  // Only drop the rows whose file is really gone from Cloudinary
  const deleted = orphans
    .filter((_, idx) => results[idx].status === "fulfilled")
    .map((r) => r.id);

  if (deleted.length > 0) await supabase.from(table).delete().in("id", deleted);
}
