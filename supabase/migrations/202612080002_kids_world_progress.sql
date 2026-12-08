-- KuReVise Kids World: parent-owned child profiles and game progress.
-- Children do not receive separate login accounts; the signed-in parent owns these records.

create table if not exists public.kids_child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 40),
  avatar_key text not null default 'ellie',
  learning_stage text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists kids_child_profiles_parent_user_id_idx
  on public.kids_child_profiles(parent_user_id);

create table if not exists public.kids_game_progress (
  id uuid primary key default gen_random_uuid(),
  child_profile_id uuid not null references public.kids_child_profiles(id) on delete cascade,
  game_slug text not null check (game_slug ~ '^[a-z0-9-]{1,80}$'),
  completed_challenges integer not null default 0 check (completed_challenges >= 0),
  stars integer not null default 0 check (stars >= 0),
  progress jsonb not null default '{}'::jsonb,
  last_played_at timestamptz not null default timezone('utc'::text, now()),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  unique (child_profile_id, game_slug)
);

create index if not exists kids_game_progress_child_profile_id_idx
  on public.kids_game_progress(child_profile_id);

drop trigger if exists kids_child_profiles_set_updated_at on public.kids_child_profiles;
create trigger kids_child_profiles_set_updated_at
before update on public.kids_child_profiles
for each row execute function public.set_updated_at();

drop trigger if exists kids_game_progress_set_updated_at on public.kids_game_progress;
create trigger kids_game_progress_set_updated_at
before update on public.kids_game_progress
for each row execute function public.set_updated_at();

alter table public.kids_child_profiles enable row level security;
alter table public.kids_game_progress enable row level security;

drop policy if exists "parents can manage their kids profiles" on public.kids_child_profiles;
create policy "parents can manage their kids profiles"
on public.kids_child_profiles
for all
to authenticated
using (parent_user_id = (select auth.uid()))
with check (parent_user_id = (select auth.uid()));

drop policy if exists "parents can manage their kids game progress" on public.kids_game_progress;
create policy "parents can manage their kids game progress"
on public.kids_game_progress
for all
to authenticated
using (
  exists (
    select 1
    from public.kids_child_profiles child
    where child.id = kids_game_progress.child_profile_id
      and child.parent_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.kids_child_profiles child
    where child.id = kids_game_progress.child_profile_id
      and child.parent_user_id = (select auth.uid())
  )
);
