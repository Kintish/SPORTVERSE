create extension if not exists pgcrypto;

create type public.subscription_tier as enum ('free','pro','ultra');
create type public.agent_task_status as enum ('pending','planning','running','paused','completed','failed','cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user','admin','superadmin')),
  suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('system','user','assistant')),
  content text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.uploaded_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  filename text not null,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table public.ai_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null,
  data jsonb not null default '{}',
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.agent_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  objective text not null,
  status public.agent_task_status not null default 'pending',
  plan jsonb not null default '[]',
  requires_approval boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.agent_execution_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.agent_tasks(id) on delete cascade,
  step integer not null,
  level text not null default 'info',
  event text not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tier public.subscription_tier not null default 'free',
  status text not null default 'active',
  period_end timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  provider_reference text,
  amount_minor bigint not null,
  currency text not null,
  status text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.usage_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  units integer not null default 0,
  provider text,
  model text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.uploaded_files enable row level security;
alter table public.ai_projects enable row level security;
alter table public.agent_tasks enable row level security;
alter table public.agent_execution_logs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.usage_records enable row level security;

create policy "users read own profile" on public.profiles for select using (id = auth.uid());
create policy "users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "users own conversations" on public.conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users own messages" on public.messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users own files" on public.uploaded_files for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users own projects" on public.ai_projects for all using (user_id = auth.uid() or is_public) with check (user_id = auth.uid());
create policy "users own agent tasks" on public.agent_tasks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users read own task logs" on public.agent_execution_logs for select using (exists (select 1 from public.agent_tasks t where t.id = task_id and t.user_id = auth.uid()));
create policy "users read own subscription" on public.subscriptions for select using (user_id = auth.uid());
create policy "users read own payments" on public.payments for select using (user_id = auth.uid());
create policy "users read own usage" on public.usage_records for select using (user_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'name', new.email));
  insert into public.subscriptions (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
