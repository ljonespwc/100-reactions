-- Public-share review only; private histories and vote identities are untouched.
alter table public.app_shares add column disabled_at timestamptz;
alter table public.app_shares add column moderation_version text;
alter table public.app_shares add column event_hash text;
create index app_shares_event_hash on public.app_shares(event_hash);
grant update on public.app_shares to service_role;
create table public.app_share_reports (
  id uuid primary key default gen_random_uuid(),
  share_id text not null references public.app_shares(id),
  reporter text not null,
  reason text not null check (reason in ('abuse','explicit','personal','other')),
  detail text not null default '' check (char_length(detail) <= 500),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (share_id, reporter)
);
alter table public.app_share_reports enable row level security;
revoke all on public.app_share_reports from anon, authenticated;
grant select, insert, update, delete on public.app_share_reports to service_role;

-- Serialize publishing and disabling the same exact event, including copies.
create function public.app_publish_share(p_id text, p_catalog text, p_result jsonb, p_png text, p_version text, p_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_hash, 0));
  if exists(select 1 from app_shares where event_hash=p_hash and disabled_at is not null) then return false; end if;
  insert into app_shares(id,catalog,result,preview_png,moderation_version,event_hash)
    values(p_id,p_catalog,p_result,p_png,p_version,p_hash) on conflict(id) do nothing;
  return exists(select 1 from app_shares where id=p_id and disabled_at is null and moderation_version=p_version);
end $$;
create function public.app_review_share(p_report uuid, p_disable boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare h text; sid text;
begin
  select s.event_hash,s.id into h,sid from app_share_reports r join app_shares s on s.id=r.share_id where r.id=p_report;
  if sid is null then return false; end if;
  if p_disable then
    perform pg_advisory_xact_lock(hashtextextended(h,0));
    update app_shares set disabled_at=now() where event_hash=h or id=sid;
    update app_share_reports set reviewed_at=now() where share_id in (select id from app_shares where event_hash=h or id=sid);
  else update app_share_reports set reviewed_at=now() where id=p_report;
  end if;
  return true;
end $$;
revoke all on function public.app_publish_share(text,text,jsonb,text,text,text), public.app_review_share(uuid,boolean) from public, anon, authenticated;
grant execute on function public.app_publish_share(text,text,jsonb,text,text,text), public.app_review_share(uuid,boolean) to service_role;
