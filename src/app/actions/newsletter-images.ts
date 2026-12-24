"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import { uploadNewsletterContentImage, deleteImage } from "@/lib/cloudinary";
import { actionError } from "@/lib/actionError";

async function assertNewsletterOwnership(
  supabase: Awaited<ReturnType<typeof createClient>>,
  newsletterId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("newsletters")
    .select("id")
    .eq("id", newsletterId)
    .eq("user_id", userId)
    .single();
  if (!data) throw new Error("Newsletter not found");
}

export async function uploadNewsletterImage(newsletterId: string, file: File) {
  const user = await requireUser();
  const supabase = await createClient();

  try {
    await assertNewsletterOwnership(supabase, newsletterId, user.id);
  } catch (e) {
    return { error: (e as Error).message, data: null };
  }

  let cloudinary: { url: string; public_id: string };
  try {
    cloudinary = await uploadNewsletterContentImage(file, {
      userId: user.id,
      newsletterId,
    });
  } catch (e) {
    return {
      error: actionError(e, "Couldn't upload the image. Try again."),
      data: null,
    };
  }

  const { data, error } = await supabase
    .from("newsletter_images")
    .insert({
      newsletter_id: newsletterId,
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
