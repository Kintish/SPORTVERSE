create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.user_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','user','community')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

alter table public.post_comments enable row level security;
alter table public.user_follows enable row level security;
alter table public.user_blocks enable row level security;
alter table public.content_reports enable row level security;
alter table public.notifications enable row level security;
alter table public.direct_messages enable row level security;

create policy "comments readable" on public.post_comments for select using (true);
create policy "users create comments" on public.post_comments for insert with check (author_id = auth.uid());
create policy "users delete own comments" on public.post_comments for delete using (author_id = auth.uid());
create policy "users manage own follows" on public.user_follows for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());
create policy "users manage own blocks" on public.user_blocks for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy "users create reports" on public.content_reports for insert with check (reporter_id = auth.uid());
create policy "users read own reports" on public.content_reports for select using (reporter_id = auth.uid());
create policy "users read own notifications" on public.notifications for select using (user_id = auth.uid());
create policy "users update own notifications" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users read own direct messages" on public.direct_messages for select using (sender_id = auth.uid() or recipient_id = auth.uid());
create policy "users send direct messages" on public.direct_messages for insert with check (sender_id = auth.uid());

grant select on public.post_comments to anon, authenticated;
grant insert, update, delete on public.post_comments to authenticated;
grant select, insert, update, delete on public.user_follows, public.user_blocks to authenticated;
grant insert, select on public.content_reports to authenticated;
grant select, update on public.notifications to authenticated;
grant select, insert on public.direct_messages to authenticated;
