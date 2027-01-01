-- Run this once in the Supabase SQL Editor.
create table if not exists public.user_assessments (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{"draft":{},"step":0}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_assessments enable row level security;

drop policy if exists "Users can read their own assessment" on public.user_assessments;
create policy "Users can read their own assessment"
  on public.user_assessments for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own assessment" on public.user_assessments;
create policy "Users can insert their own assessment"
  on public.user_assessments for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own assessment" on public.user_assessments;
create policy "Users can update their own assessment"
  on public.user_assessments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own assessment" on public.user_assessments;
create policy "Users can delete their own assessment"
  on public.user_assessments for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_assessments to authenticated;
