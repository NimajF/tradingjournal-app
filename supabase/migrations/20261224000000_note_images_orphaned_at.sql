-- When the note stopped using the image, null while it's in use
alter table public.trade_images add column orphaned_at timestamptz;
alter table public.newsletter_images add column orphaned_at timestamptz;