-- Custom username/password auth. Run in the Supabase SQL Editor as project owner.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (username = lower(username) and username ~ '^[a-z0-9][a-z0-9_-]{1,31}$'),
  password_hash text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.app_users enable row level security;
revoke all on public.app_users from public, anon, authenticated;
grant select, insert, update, delete on public.app_users to service_role;

-- Add or reset an account from the SQL Editor. The table stores only a bcrypt hash.
create or replace function public.add_app_user(p_username text, p_password text)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  normalized text := lower(trim(p_username));
  created_id uuid;
begin
  if normalized !~ '^[a-z0-9][a-z0-9_-]{1,31}$' then
    raise exception 'Username must be 2-32 characters: letters, numbers, underscore, or hyphen.';
  end if;
  if length(p_password) < 12 then
    raise exception 'Choose a password with at least 12 characters.';
  end if;
  insert into public.app_users(username, password_hash, is_active)
  values (normalized, crypt(p_password, gen_salt('bf', 12)), true)
  on conflict (username) do update
    set password_hash = excluded.password_hash, is_active = true
  returning id into created_id;
  return created_id;
end;
$$;
revoke all on function public.add_app_user(text, text) from public, anon, authenticated, service_role;

create or replace function public.verify_app_login(p_username text, p_password text)
returns table(user_id uuid, username text)
language sql
security definer
set search_path = public, extensions
as $$
  select u.id, u.username
  from public.app_users as u
  where u.username = lower(trim(p_username))
    and u.is_active
    and u.password_hash = crypt(p_password, u.password_hash)
  limit 1;
$$;
revoke all on function public.verify_app_login(text, text) from public, anon, authenticated;
grant execute on function public.verify_app_login(text, text) to service_role;

create table if not exists public.user_assessments (
  user_id uuid primary key references public.app_users(id) on delete cascade,
  payload jsonb not null default '{"draft":{},"step":0}'::jsonb,
  updated_at timestamptz not null default now()
);

-- The previous version referenced auth.users. Its table was empty during this migration.
do $$
begin
  if exists (
    select 1 from public.user_assessments as a
    left join public.app_users as u on u.id = a.user_id
    where u.id is null
  ) then
    raise exception 'user_assessments contains old auth user IDs; export or migrate those rows before changing this foreign key.';
  end if;
end;
$$;
alter table public.user_assessments drop constraint if exists user_assessments_user_id_fkey;
alter table public.user_assessments add constraint user_assessments_user_id_fkey
  foreign key (user_id) references public.app_users(id) on delete cascade;
alter table public.user_assessments enable row level security;
drop policy if exists "Users can read their own assessment" on public.user_assessments;
drop policy if exists "Users can insert their own assessment" on public.user_assessments;
drop policy if exists "Users can update their own assessment" on public.user_assessments;
drop policy if exists "Users can delete their own assessment" on public.user_assessments;
revoke all on public.user_assessments from public, anon, authenticated;
grant select, insert, update, delete on public.user_assessments to service_role;
