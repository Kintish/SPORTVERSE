alter table public.profiles
  add column if not exists avatar text;

grant select, update on public.profiles to authenticated;
