"use server";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { validateCoverFile } from "@/lib/validations/validations";
import {
  Newsletter,
  NewsletterListItem,
  CreateNewsletterInput,
  UpdateNewsletterInput,
} from "@/lib/types/newsletter";
import { getReadingTime, htmlToPlainText } from "@/lib/utils/newsletter";
import { isEmptyNoteContent } from "@/lib/utils/noteContent";
import { sanitizeNoteContent } from "@/lib/utils/noteSanitize";
import {
  uploadNewsletterCoverImage as uploadCoverToCloudinary,
  deleteImage,
} from "@/lib/cloudinary";
import { actionError } from "@/lib/actionError";
import { pruneNoteImages } from "@/lib/noteImage";
import { isValidIconInput } from "@/lib/constants/entityIcons";

export async function createNewsletter(input: CreateNewsletterInput) {
  if (!isValidIconInput(input.icon, input.icon_color))
    return { error: "Invalid icon.", data: null };
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("newsletters")
    .insert({ ...input, user_id: user.id, content: null })
    .select()
    .single();
  if (error)
    return {
      error: actionError(error, "Couldn't create the newsletter. Try again."),
      data: null,
    };
  // Also reloads the layout, so the sidebar gets the new newsletter
  revalidatePath("/newsletters");
  return { data, error: null };
}

export async function getNewsletters() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("newsletters")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error)
    return {
      error: actionError(error, "Couldn't load the newsletters."),
      data: null,
    };

  // The cards only need the reading time and the text to search, not the HTML
  const list: NewsletterListItem[] = (data as Newsletter[]).map(
    ({ content, ...rest }) => {
      const hasBody = content != null && !isEmptyNoteContent(content);
      return {
        ...rest,
        reading_minutes: hasBody ? getReadingTime(content) : null,
        body_text: hasBody ? htmlToPlainText(content) : "",
      };
    },
  );
  return { data: list, error: null };
}

// Wrapped in React's cache() so calling it from both generateMetadata and the
// page component in the same request only hits Supabase once.
export const getNewsletterById = cache(async (id: string) => {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("newsletters")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error)
    return {
      error: actionError(error, "Couldn't load the newsletter."),
      data: null,
    };
  return { data, error: null };
});

export async function updateNewsletter(
  id: string,
  input: UpdateNewsletterInput,
) {
  const user = await requireUser();
  const supabase = await createClient();

  // undefined leaves the icon as it is, null goes back to the default
  const { title, description, content, icon, icon_color } = input;
  if (!isValidIconInput(icon, icon_color))
    return { error: "Invalid icon.", data: null };
  const patch = {
    title,
    description,
    icon,
    icon_color,
    ...(content !== undefined && {
      content: content == null ? null : sanitizeNoteContent(content),
    }),
  };

  const { data: updated, error } = await supabase
    .from("newsletters")
    .update(patch)
    .eq("id", id) // filter by the newsletter ID
    .eq("user_id", user.id) // filter by the user ID to ensure the user owns the newsletter.
    .select("id")
    .maybeSingle();

  if (error)
    return {
      error: actionError(error, "Couldn't save the newsletter. Try again."),
      data: null,
    };
  if (!updated) return { error: "Newsletter not found.", data: null };

  // Only when the content was sent, a patch without it leaves the images alone
  // after() runs once the response is out, so Save doesn't wait for Cloudinary
  if (patch.content !== undefined) {
    after(() =>
      pruneNoteImages(
        supabase,
        "newsletter",
        id,
        patch.content ?? null,
        user.id,
      ),
    );
  }

  revalidatePath("/newsletters");
  return { data: updated, error: null };
}

export async function getNewslettersCount() {
  const user = await requireUser();
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("newsletters")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (error)
    return {
      error: actionError(error, "Couldn't count the newsletters."),
      data: null,
    };
  return { data: count ?? 0, error: null };
}

// The Settings export picker only has to name and date each newsletter.
// getNewsletters() selects "*", which would drag every body's HTML along.
export async function getNewsletterExportOptions() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("newsletters")
    .select("id, title, created_at, is_favorite")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return data ?? [];
}

// Every newsletter, not only the favorites. The sidebar filters them itself
export async function getSidebarNewsletters() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("newsletters")
    .select("id, title, icon, icon_color, is_favorite")
    .eq("user_id", user.id)
    // Without an order the database can return the rows in another one after an update
    .order("created_at");

  return data ?? [];
}

export async function uploadNewsletterCoverImage(
  newsletterId: string,
  formData: FormData,
) {
  const user = await requireUser();
  const supabase = await createClient();

  const file = formData.get("file") as File | null;
  if (!file) return { error: "No file provided", data: null };
  const fileError = validateCoverFile(file);
  if (fileError) return { error: fileError, data: null };

  const { data: current } = await supabase
    .from("newsletters")
    .select("cover_image_public_id")
    .eq("id", newsletterId)
    .eq("user_id", user.id)
    .single();
  if (!current) return { error: "Newsletter not found", data: null };

  let cloudinary: { url: string; public_id: string };
  try {
    cloudinary = await uploadCoverToCloudinary(file, {
      userId: user.id,
      newsletterId,
    });
  } catch (e) {
    return {
      error: actionError(e, "Couldn't upload the cover. Try again."),
      data: null,
    };
  }
  const { error } = await supabase
    .from("newsletters")
    .update({
      cover_image_url: cloudinary.url,
      cover_image_public_id: cloudinary.public_id,
    })

    .eq("id", newsletterId)
    .eq("user_id", user.id);
  if (error) {
    await deleteImage(cloudinary.public_id, user.id).catch(() => {});
    return {
      error: actionError(error, "Couldn't save the cover. Try again."),
      data: null,
    };
  }
  if (current.cover_image_public_id) {
    await deleteImage(current.cover_image_public_id, user.id).catch(() => {});
  }
  revalidatePath("/newsletters");
  return {
    error: null,
    data: { url: cloudinary.url, publicId: cloudinary.public_id },
  };
}

export async function deleteNewsletterCoverImage(newsletterId: string) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: newsletter } = await supabase
    .from("newsletters")
    .select("cover_image_public_id")
    .eq("id", newsletterId)
    .eq("user_id", user.id)
    .single();

  if (!newsletter?.cover_image_public_id)
    return { error: "No image to delete" };

  try {
    await deleteImage(newsletter.cover_image_public_id, user.id);
  } catch (e) {
    return {
      error: actionError(e, "Couldn't delete the cover. Try again."),
    };
  }

  const { error } = await supabase
    .from("newsletters")
    .update({ cover_image_url: null, cover_image_public_id: null })
    .eq("id", newsletterId)
    .eq("user_id", user.id);

  if (error)
    return {
      error: actionError(error, "Couldn't delete the cover. Try again."),
    };
  revalidatePath("/newsletters");
  return { error: null };
}

export async function toggleNewsletterFavorite(id: string, value: boolean) {
  const user = await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("newsletters")
    .update({ is_favorite: value })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error)
    return {
      error: actionError(error, "Couldn't update the favorite. Try again."),
    };
  revalidatePath("/newsletters");
  return { error: null };
}

export async function toggleNewsletterPublic(id: string, isPublic: boolean) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("newsletters")
    .update({ is_public: isPublic })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, is_public")
    .single();

  if (error)
    return {
      error: actionError(error, "Couldn't update sharing. Try again."),
      data: null,
    };
  revalidatePath("/newsletters");
  return { data, error: null };
}

export async function deleteNewsletter(id: string) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: newsletter, error: fetchError } = await supabase
    .from("newsletters")
    .select("cover_image_public_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (fetchError || !newsletter) return { error: "Newsletter not found" };

  // Read the file ids now. Cascade removes these rows with the newsletter.
  const { data: contentImages } = await supabase
    .from("newsletter_images")
    .select("public_id")
    .eq("newsletter_id", id);

  const publicIds = [
    ...(newsletter.cover_image_public_id
      ? [newsletter.cover_image_public_id]
      : []),
    ...(contentImages ?? []).map((img) => img.public_id),
  ];

  // Database first. If fails, nothing was touched on Cloudinary.
  const { error } = await supabase
    .from("newsletters")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error)
    return {
      error: actionError(error, "Couldn't delete the newsletter. Try again."),
    };

  // Best effort: an orphaned file is harmless, a failed delete shouldnt
  // block user.
  if (publicIds.length) {
    await Promise.allSettled(publicIds.map((pid) => deleteImage(pid, user.id)));
  }

  revalidatePath("/newsletters");
  redirect("/newsletters");
}
