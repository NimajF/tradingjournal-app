-- Null means the default icon and no color
alter table public.journals
  add column icon text,
  add column icon_color text;

alter table public.newsletters
  add column icon text,
  add column icon_color text;

-- anon reads newsletters column by column, the public page needs these two
grant select (icon, icon_color) on public.newsletters to anon;