-- Optional persistence foundation. Apply in Supabase SQL Editor.
-- This starter app currently saves daily reflections and journal entries locally.
-- These tables are a safe starting point for adding cloud sync in a later iteration.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reflection_date date not null default current_date,
  morning_note text not null default '',
  evening_note text not null default '',
  morning_complete boolean not null default false,
  evening_complete boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, reflection_date)
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  content text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  is_answered boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.daily_reflections enable row level security;
alter table public.journal_entries enable row level security;
alter table public.prayer_requests enable row level security;

create policy "Users manage their own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage their own reflections" on public.daily_reflections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own journal" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own prayer requests" on public.prayer_requests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
