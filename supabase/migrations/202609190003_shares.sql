-- Deliberately shared, immutable snapshots only. Never a query into private
-- history, and never automatically eligible for Gallery or Leaderboard.
create table public.app_shares (
  id text primary key check (id ~ '^[a-f0-9]{32}$'),
  catalog text not null,
  result jsonb not null,
  preview_png text not null check (octet_length(preview_png) <= 409600),
  created_at timestamptz not null default now()
);
alter table public.app_shares enable row level security;
revoke all on public.app_shares from anon, authenticated;
grant select, insert on public.app_shares to service_role;
