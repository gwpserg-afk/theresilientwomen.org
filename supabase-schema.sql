-- The Resilient Women — submissions table
-- Run this in Supabase → SQL Editor once the project exists.

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  interest text,
  message text,
  created_at timestamptz not null default now()
);

-- Allow the public site (anon key) to INSERT only. No read access from the browser.
alter table public.submissions enable row level security;

create policy "anon can insert submissions"
  on public.submissions
  for insert
  to anon
  with check (true);

-- (Reads happen from the Supabase dashboard / service role only.)
