create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read their profile" on public.profiles;
create policy "Users can read their profile"
  on public.profiles
  for select
  using ((select auth.uid()) = id);

drop policy if exists "Users can create their profile" on public.profiles;
create policy "Users can create their profile"
  on public.profiles
  for insert
  with check ((select auth.uid()) = id and plan = 'free');

drop policy if exists "Users can update their profile" on public.profiles;

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, plan)
  values (new.id, 'free')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user_profile() from public;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_profile_updated_at() from public;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_profile_updated_at();

create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_name text not null,
  item_type text,
  brand text,
  size_label text,
  item_condition text,
  category text not null,
  current_price numeric(10, 2) not null,
  purchase_price numeric(10, 2),
  current_description text not null,
  competitors jsonb not null default '[]'::jsonb,
  observed_favorites integer,
  observed_views integer,
  sale_goal text not null default 'fast',
  photo_summary jsonb not null default '[]'::jsonb,
  report_version text not null default 'resell_v1',
  input_payload jsonb not null default '{}'::jsonb,
  report jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.analyses add column if not exists item_type text;
alter table public.analyses add column if not exists brand text;
alter table public.analyses add column if not exists size_label text;
alter table public.analyses add column if not exists item_condition text;
alter table public.analyses add column if not exists purchase_price numeric(10, 2);
alter table public.analyses add column if not exists observed_favorites integer;
alter table public.analyses add column if not exists observed_views integer;
alter table public.analyses add column if not exists sale_goal text not null default 'fast';
alter table public.analyses add column if not exists report_version text not null default 'resell_v1';
alter table public.analyses add column if not exists input_payload jsonb not null default '{}'::jsonb;

create index if not exists analyses_user_created_idx
  on public.analyses (user_id, created_at desc);

alter table public.analyses enable row level security;

drop policy if exists "Users can read their analyses" on public.analyses;
create policy "Users can read their analyses"
  on public.analyses
  for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their analyses" on public.analyses;
create policy "Users can create their analyses"
  on public.analyses
  for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their analyses" on public.analyses;

create or replace function public.enforce_analysis_plan_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_plan text;
  current_count integer;
  monthly_limit integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));

  select plan
  into current_plan
  from public.profiles
  where id = new.user_id;

  monthly_limit := case
    when coalesce(current_plan, 'free') = 'pro' then 30
    else 3
  end;

  select count(*)
  into current_count
  from public.analyses
  where user_id = new.user_id
    and created_at >= date_trunc('month', now());

  if current_count >= monthly_limit then
    raise exception using
      errcode = 'P0001',
      message = 'ANALYSIS_MONTHLY_LIMIT_REACHED';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_analysis_plan_limit() from public;

drop trigger if exists analyses_enforce_plan_limit on public.analyses;
create trigger analyses_enforce_plan_limit
  before insert on public.analyses
  for each row execute function public.enforce_analysis_plan_limit();

create table if not exists public.beta_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  analysis_id uuid references public.analyses(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  category text not null check (category in ('report', 'bug', 'idea', 'other')),
  message text not null check (char_length(message) between 10 and 2000),
  page_path text,
  created_at timestamptz not null default now()
);

create index if not exists beta_feedback_user_created_idx
  on public.beta_feedback (user_id, created_at desc);

alter table public.beta_feedback enable row level security;

drop policy if exists "Users can create their beta feedback" on public.beta_feedback;
create policy "Users can create their beta feedback"
  on public.beta_feedback
  for insert
  with check (
    (select auth.uid()) = user_id
    and (
      analysis_id is null
      or exists (
        select 1
        from public.analyses
        where analyses.id = beta_feedback.analysis_id
          and analyses.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "Users can read their beta feedback" on public.beta_feedback;
