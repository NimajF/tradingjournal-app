import { createClient } from "@/lib/supabase/server";
import { deleteImage } from "@/lib/cloudinary";

// createClient() is async, Awaited gives the client instead of the Promise
type Supabase = Awaited<ReturnType<typeof createClient>>;

// Where each kind of note keeps its images.
// table is the images table, column points to the note, note is the notes table and body its HTML column
const TABLES = {
  trade: {
    table: "trade_images",
    column: "trade_id",
    note: "trades",
    body: "notes",
  },
  newsletter: {
    table: "newsletter_images",
    column: "newsletter_id",
    note: "newsletters",
    body: "content",
  },
} as const;

// A removed image waits this long before it's deleted, so Ctrl+Z can still bring it back
const GRACE_MS = 24 * 60 * 60 * 1000;

// Every image in the note carries the id of its row, like <img data-saved-id="...">.
// This returns those ids, so we know which images the note uses.
// The HTML comes from sanitize-html, which always writes attributes with double quotes
function savedIdsIn(html: string | null) {
  return new Set(
    Array.from(html?.matchAll(/data-saved-id="([^"]+)"/g) ?? [], (m) => m[1]),
  );
}

// Runs after a note is saved. It never deletes right away, it only marks.
// Marks the images the saved HTML no longer uses and unmarks the ones it uses again.
// Not in actions/ because anything exported from a "use server" file can be called from the browser.
export async function pruneNoteImages(
  supabase: Supabase,
  kind: keyof typeof TABLES,
  ownerId: string,
  html: string | null,
  userId: string,
) {
  const { table, column } = TABLES[kind];
  const used = savedIdsIn(html);

  // All the images of this note, used or not
  const { data: rows } = await supabase
    .from(table)
    .select("id, orphaned_at")
    .eq(column, ownerId);

  // Not in the note anymore and not marked yet
  const toMark = (rows ?? [])
    .filter((r) => !used.has(r.id) && !r.orphaned_at)
    .map((r) => r.id);
  // Back in the note, for example after Ctrl+Z
  const toUnmark = (rows ?? [])
    .filter((r) => used.has(r.id) && r.orphaned_at)
    .map((r) => r.id);

  // Marked with the current time, the 24 hours start counting from here
  if (toMark.length > 0) {
    await supabase
      .from(table)
      .update({ orphaned_at: new Date().toISOString() })
      .in("id", toMark);
  }
  // In use again, so the mark goes away and nothing gets deleted
  if (toUnmark.length > 0) {
    await supabase.from(table).update({ orphaned_at: null }).in("id", toUnmark);
  }
  // Takes the chance to clean up what's already past the 24 hours
  await purgeExpiredImages(supabase, userId);
}

// Deletes the images unused for longer than GRACE_MS, in any of the user's notes
async function purgeExpiredImages(supabase: Supabase, userId: string) {
  // Anything marked before this moment is past the 24 hours
  const cutoff = new Date(Date.now() - GRACE_MS).toISOString();

  // Same steps for the trade images and the newsletter images
  for (const { table, note, body } of Object.values(TABLES)) {
    // Brings the note's current HTML too, to check it again before deleting.
    // !inner keeps only the images whose note belongs to this user
    const { data: rows } = await supabase
      .from(table)
      .select(`id, public_id, note:${note}!inner(body:${body})`)
      .lt("orphaned_at", cutoff)
      .eq(`${note}.user_id`, userId);
    if (!rows?.length) continue;

    // A save that ran out of order can leave a used image marked.
    // Supabase types the joined note as a list, at runtime it's one object
    const stillUsed = rows.filter((r) =>
      savedIdsIn([r.note].flat()[0]?.body ?? null).has(r.id),
    );
    // The rest is really unused, those are the ones to delete
    const expired = rows.filter((r) => !stillUsed.includes(r));

    // The note still shows them, so they stay and lose the mark
    if (stillUsed.length > 0) {
      await supabase
        .from(table)
        .update({ orphaned_at: null })
        .in(
          "id",
          stillUsed.map((r) => r.id),
        );
    }

    // Deletes the files in Cloudinary. allSettled waits for all of them even if one fails
    const results = await Promise.allSettled(
      expired.map((r) => deleteImage(r.public_id, userId)),
    );

    // Only drop the rows whose file is really gone. A failed delete is retried on the next save
    const deleted = expired
      .filter((_, idx) => results[idx].status === "fulfilled")
      .map((r) => r.id);
    if (deleted.length > 0)
      await supabase.from(table).delete().in("id", deleted);
  }
}
