"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import { uploadTradeNoteImage, deleteImage } from "@/lib/cloudinary";
import { actionError } from "@/lib/actionError";

async function assertTradeOwnership(
  supabase: Awaited<ReturnType<typeof createClient>>,
  tradeId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("trades")
    .select("id")
    .eq("id", tradeId)
    .eq("user_id", userId)
    .single();
  if (!data)
    throw new Error(
      "Trade not found or you do not have permission to modify it",
    );
}

export async function uploadTradeImage(tradeId: string, file: File) {
  const user = await requireUser();
  const supabase = await createClient();

  if (!file) return { error: "No file provided", data: null };

  try {
    await assertTradeOwnership(supabase, tradeId, user.id);
  } catch (e) {
    return { error: (e as Error).message, data: null };
  }

  let cloudinary: { url: string; public_id: string };
  try {
    cloudinary = await uploadTradeNoteImage(file, {
      userId: user.id,
      tradeId: tradeId,
    });
  } catch (e) {
    return {
      error: actionError(e, "Couldn't upload the image. Try again."),
      data: null,
    };
  }

  const { data, error } = await supabase
    .from("trade_images")
    .insert({
      trade_id: tradeId,
      cloudinary_url: cloudinary.url,
      public_id: cloudinary.public_id,
      // Unused until a saved note uses it, so an abandoned upload gets cleaned up
      orphaned_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    await deleteImage(cloudinary.public_id, user.id).catch(() => {});
    return {
      error: actionError(error, "Couldn't save the image. Try again."),
      data: null,
    };
  }

  return { error: null, data };
}
