create type public.sportverse_visibility as enum ('public','private');

create table public.sport_communities (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  sport text not null,
  description text,
  visibility public.sportverse_visibility not null default 'public',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  community_id uuid references public.sport_communities(id) on delete set null,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table public.post_reactions (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('like','celebrate','insightful')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.fantasy_squads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sport text not null,
  budget_minor integer not null default 1000000,
  captain_player_id text,
  created_at timestamptz not null default now(),
  unique(user_id, sport)
);

create table public.predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_event_id text not null,
  selection text not null,
  points integer,
  created_at timestamptz not null default now(),
  unique(user_id, provider_event_id)
);

create table public.market_products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id),
  title text not null,
  description text,
  price_minor integer not null check (price_minor >= 0),
  currency text not null default 'USD',
  inventory integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.market_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id),
  status text not null default 'pending',
  total_minor integer not null,
  currency text not null,
  provider_reference text,
  created_at timestamptz not null default now()
);

alter table public.sport_communities enable row level security;
alter table public.community_posts enable row level security;
alter table public.post_reactions enable row level security;
alter table public.fantasy_squads enable row level security;
alter table public.predictions enable row level security;
alter table public.market_products enable row level security;
alter table public.market_orders enable row level security;

create policy "communities readable" on public.sport_communities for select using (visibility = 'public');
create policy "posts readable" on public.community_posts for select using (true);
create policy "users create posts" on public.community_posts for insert with check (author_id = auth.uid());
create policy "users delete own posts" on public.community_posts for delete using (author_id = auth.uid());
create policy "users manage reactions" on public.post_reactions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users own fantasy squads" on public.fantasy_squads for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users own predictions" on public.predictions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "active products readable" on public.market_products for select using (active);
create policy "users own orders" on public.market_orders for all using (buyer_id = auth.uid()) with check (buyer_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select on public.sport_communities, public.community_posts, public.market_products to anon, authenticated;
grant insert, update, delete on public.community_posts to authenticated;
grant select, insert, update, delete on public.post_reactions, public.fantasy_squads, public.predictions, public.market_orders to authenticated;
grant insert, update, delete on public.market_products to authenticated;
