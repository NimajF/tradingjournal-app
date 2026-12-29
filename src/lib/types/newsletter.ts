import type { NoteContent } from "./note";

export type Newsletter = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  content: NoteContent | null;
  cover_image_url: string | null;
  cover_image_public_id: string | null;
  created_at: string;
  is_favorite: boolean;
  is_public: boolean;
  icon: string | null; // key from ENTITY_ICONS
  icon_color: string | null; // key from ICON_COLORS
};

// What a card in the list gets. The HTML stays on the server
export type NewsletterListItem = Omit<Newsletter, "content"> & {
  reading_minutes: number | null;
  body_text: string;
};

export type NewsletterImage = {
  id: string;
  newsletter_id: string;
  cloudinary_url: string;
  public_id: string;
  created_at: string;
};

export type NewslettersListProps = {
  newsletters: NewsletterListItem[];
};

export type CreateNewsletterInput = {
  title: string;
  description?: string | null;
  icon?: string | null;
  icon_color?: string | null;
};

export type UpdateNewsletterInput = {
  title?: string;
  description?: string | null;
  content?: NoteContent | null;
  icon?: string | null;
  icon_color?: string | null;
};

// Only what the sidebar reads, same idea as SidebarJournal
export type SidebarNewsletter = Pick<
  Newsletter,
  "id" | "title" | "icon" | "icon_color" | "is_favorite"
>;
