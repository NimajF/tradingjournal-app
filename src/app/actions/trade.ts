"use server";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import {
  RegisterTradeInput,
  UpdateTradeInput,
  TradeResult,
  TradeRow,
} from "@/lib/types/trade";
import { normalizeCurrency } from "@/lib/utils/trade";
import { sanitizeNoteContent } from "@/lib/utils/noteSanitize";
import { deleteImage } from "@/lib/cloudinary";
import { actionError } from "@/lib/actionError";
import { pruneNoteImages } from "@/lib/noteImage";

const resultOf = (profit: number): TradeResult =>
  profit > 0 ? "win" : profit < 0 ? "loss" : "breakeven";
const isDateKey = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v); // YYYY-MM-DD

export async function registerTrade(tradeData: RegisterTradeInput) {
  const user = await requireUser();
  const supabase = await createClient();

  const {
    journal_id,
    date,
    title,
    symbol,
    direction,
    profit,
    entry_price,
    exit_price,
    quantity,
    currency,
    trade_type,
  } = tradeData;
  if (!isDateKey(date)) return { error: "Invalid date." };
  if (!Number.isFinite(profit)) return { error: "Invalid profit." };

  const code = normalizeCurrency(currency);
  if (!code) return { error: "Invalid currency." };

  const { error } = await supabase.from("trades").insert({
    journal_id,
    date,
    title,
    symbol,
    direction,
    profit,
    entry_price,
    exit_price,
    quantity,
    currency: code,
    trade_type,
    user_id: user.id,
    result: resultOf(profit),
    notes: null,
  });

  if (error)
    return { error: actionError(error, "Couldn't save the trade. Try again.") };
  revalidatePath("/journals");
  return { error: null };
}

const TRADE_ROW_COLUMNS =
  "id, user_id, journal_id, created_at, title, date, symbol, direction, entry_price, exit_price, quantity, currency, profit, result, trade_type";

export async function getTrades(
  journalId?: string,
  { withNotes = false }: { withNotes?: boolean } = {},
) {
  const user = await requireUser();
  const supabase = await createClient();

  // A plain string so supabase-js doesn't try to infer the row type from it
  const columns: string = withNotes
    ? `${TRADE_ROW_COLUMNS}, notes`
    : TRADE_ROW_COLUMNS;

  let query = supabase
    .from("trades")
    .select(columns)
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (journalId) {
    query = query.eq("journal_id", journalId);
  }

  // We give it the type instead. With notes, callers cast to Trade[]
  const { data, error } = await query.overrideTypes<
    TradeRow[],
    { merge: false }
  >();

  if (error)
    return {
      error: actionError(error, "Couldn't load the trades."),
      data: null,
    };
  return { data, error: null };
}

export async function updateTrade(tradeId: string, data: UpdateTradeInput) {
  const user = await requireUser();
  const supabase = await createClient();

  const {
    title,
    date,
    symbol,
    direction,
    profit,
    entry_price,
    exit_price,
    quantity,
    currency,
    trade_type,
    notes,
  } = data;
  if (date !== undefined && !isDateKey(date)) return { error: "Invalid date." };
  if (profit !== undefined && !Number.isFinite(profit)) {
    return { error: "Invalid profit." };
  }

  // undefined means the patch leaves the currency alone
  const code = currency === undefined ? undefined : normalizeCurrency(currency);
  if (code === null) return { error: "Invalid currency." };

  const patch = {
    title,
    date,
    symbol,
    direction,
    profit,
    entry_price,
    exit_price,
    quantity,
    currency: code,
    trade_type,
    ...(profit !== undefined && { result: resultOf(profit) }),
    notes: notes == null ? notes : sanitizeNoteContent(notes),
  };

  const { data: updated, error } = await supabase
    .from("trades")
    .update(patch)
    .eq("id", tradeId)
    .eq("user_id", user.id)
    // Without a select, an update that matches no rows doesn't report it
    .select("id") // id is enough, no need for the whole row
    .maybeSingle(); // null when no row matched, .single() would return an error instead

  if (error)
    return { error: actionError(error, "Couldn't save the trade. Try again.") };
  // A trade of someone else updates no rows, so its images are never touched
  if (!updated) return { error: "Trade not found." };

  // Only when the notes were sent. The inline row edit doesn't send them.
  // after() runs once the response is out, so Save doesn't wait for Cloudinary
  if (patch.notes !== undefined) {
    after(() =>
      pruneNoteImages(supabase, "trade", tradeId, patch.notes ?? null, user.id),
    );
  }

  revalidatePath("/journals");
  return { error: null };
}

// Wrapped in React's cache() so calling it from both generateMetadata and the
// page component in the same request only hits Supabase once.
export const getTradeById = cache(async (tradeId: string) => {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("trades")
    .select("*")
    .eq("id", tradeId)
    .eq("user_id", user.id)
    .single();

  if (error)
    return {
      error: actionError(error, "Couldn't load the trade."),
      data: null,
    };
  return { data, error: null };
});

export async function deleteTradesBulk(tradeIds: string[]) {
  if (tradeIds.length === 0) return { error: null };
  const user = await requireUser();
  const supabase = await createClient();

  // Only the trades that belong to the user, the ids come from the client.
  const { data: owned, error: ownedError } = await supabase
    .from("trades")
    .select("id")
    .in("id", tradeIds)
    .eq("user_id", user.id);
  if (ownedError)
    return {
      error: actionError(ownedError, "Couldn't delete the trades. Try again."),
    };
  const ownedIds = (owned ?? []).map((t) => t.id);
  if (ownedIds.length === 0) return { error: null };

  // Read the file ids now. Cascade removes these rows with the trades.
  const { data: images } = await supabase
    .from("trade_images")
    .select("public_id")
    .in("trade_id", ownedIds);

  // Database first. If it fails, nothing was touched on Cloudinary.
  const { error } = await supabase
    .from("trades")
    .delete()
    .in("id", ownedIds)
    .eq("user_id", user.id);
  if (error)
    return {
      error: actionError(error, "Couldn't delete the trades. Try again."),
    };

  // Best effort, an orphaned file is harmless, a failed delete shouldnt
  // block the user.
  if (images?.length) {
    await Promise.allSettled(
      images.map((img) => deleteImage(img.public_id, user.id)),
    );
  }

  revalidatePath("/journals");
  return { error: null };
}

export async function deleteTrade(tradeId: string, journalId: string) {
  const result = await deleteTradesBulk([tradeId]);
  if (result.error) return { error: result.error };
  redirect(`/journals/${journalId}`);
}
