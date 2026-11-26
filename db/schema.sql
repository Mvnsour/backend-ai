-- Run once in the Supabase SQL Editor. supabase-js has no migrations,
-- so this file is the only record of the schema.

create table if not exists public.users (
  id         bigint      generated always as identity primary key,
  name       text        not null,
  age        int         not null,
  city       text        not null,
  -- timestamptz, not timestamp: stores the offset instead of a naive clock
  created_at timestamptz not null default now()
);

-- The service_role key bypasses RLS, so the API still works while
-- browsers are denied direct access
alter table public.users enable row level security;

insert into public.users (name, age, city) values
  ('Bob', 20, 'Paris'),
  ('Max', 25, 'Lyon'),
  ('Tom', 30, 'Caen');
