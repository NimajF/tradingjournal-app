-- Lets the sign up form check a username before there is a session
create function public.username_taken(name text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where username = name);
$$;

-- Creates the profile in the same transaction as the user
create function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Users created without a username get no profile
  if new.raw_user_meta_data ->> 'username' is not null then
    insert into public.profiles (id, username)
    values (new.id, new.raw_user_meta_data ->> 'username');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Same rule as validateUsername, so it also holds outside the app
alter table public.profiles
add constraint username_format check (username ~ '^[a-z0-9_-]{3,30}$');
