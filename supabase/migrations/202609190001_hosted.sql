-- All application data is accessed through verified server routes. No browser role
-- can read private counters/results or invoke service RPCs directly.
create table public.app_runs (
  request_id text primary key,
  visitor text not null,
  ip text not null,
  user_id uuid references auth.users(id) on delete set null,
  event text not null,
  created_at timestamptz not null default now(),
  status text not null check (status in ('reserved','running','complete','failed')),
  charged boolean not null default false,
  paid boolean not null default false,
  result jsonb
);
create index app_runs_ip on public.app_runs(ip);
create index app_runs_user on public.app_runs(user_id);
create index app_runs_day on public.app_runs(created_at);
create table public.app_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id text not null,
  saved_at timestamptz not null default now(),
  result jsonb not null,
  primary key (user_id, request_id)
);
create table public.app_gallery (
  id text primary key,
  published_at timestamptz not null default now(),
  position integer not null,
  visible boolean not null default true,
  result jsonb not null,
  catalog text not null,
  initial_claps integer not null default 0 check (initial_claps >= 0)
);
create table public.app_claps (
  entry_id text not null references public.app_gallery(id),
  action_id text not null,
  ip text not null,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key(entry_id, action_id)
);
create index app_claps_ip on public.app_claps(entry_id,ip);
create index app_claps_user on public.app_claps(entry_id,user_id);
create table public.app_credit_grants (
  checkout_id text primary key,
  user_id uuid not null references auth.users(id),
  credits integer not null check (credits = 100),
  payment_intent text unique not null,
  refunded boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.app_auth_attempts (
  id uuid primary key,
  visitor text not null,
  email text not null,
  created_at timestamptz not null default now(),
  tries integer not null default 0,
  used boolean not null default false
);
create table public.app_rate_limits (
  key text primary key,
  window_start timestamptz not null,
  uses integer not null
);

alter table public.app_runs enable row level security;
alter table public.app_history enable row level security;
alter table public.app_gallery enable row level security;
alter table public.app_claps enable row level security;
alter table public.app_credit_grants enable row level security;
alter table public.app_auth_attempts enable row level security;
alter table public.app_rate_limits enable row level security;
revoke all on public.app_runs, public.app_history, public.app_gallery, public.app_claps,
  public.app_credit_grants, public.app_auth_attempts, public.app_rate_limits from anon, authenticated;
grant all on public.app_runs, public.app_history, public.app_gallery, public.app_claps,
  public.app_credit_grants, public.app_auth_attempts, public.app_rate_limits to service_role;

create function public.app_throttle(p_key text, p_limit integer, p_seconds integer)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare changed integer;
begin
  insert into app_rate_limits(key,window_start,uses) values(p_key,now(),1)
  on conflict(key) do update set
    uses = case when app_rate_limits.window_start <= now()-make_interval(secs=>p_seconds) then 1 else app_rate_limits.uses+1 end,
    window_start = case when app_rate_limits.window_start <= now()-make_interval(secs=>p_seconds) then now() else app_rate_limits.window_start end
  where app_rate_limits.uses < p_limit or app_rate_limits.window_start <= now()-make_interval(secs=>p_seconds);
  get diagnostics changed = row_count;
  return changed = 1;
end $$;

create function public.app_allowance(p_ip text, p_user uuid, p_daily integer)
returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ip_used integer; user_used integer; remaining integer; paid_left integer; day_used integer; reason text;
begin
  perform pg_advisory_xact_lock(100001);
  update app_runs set status='failed' where status in ('reserved','running') and created_at < now()-interval '60 seconds';
  select count(*) into ip_used from app_runs where ip=p_ip and not paid and (charged or status='reserved');
  select count(*) into user_used from app_runs where user_id=p_user and not paid and (charged or status='reserved');
  remaining := greatest(0,least(3-ip_used,3-user_used));
  select greatest(0,coalesce((select sum(credits) from app_credit_grants where user_id=p_user and not refunded),0)
    -(select count(*) from app_runs where user_id=p_user and paid and (charged or status='reserved'))) into paid_left;
  select count(*) into day_used from app_runs where created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' and (charged or status='reserved');
  reason := case when remaining=0 and paid_left=0 then 'free_limit' when day_used >= p_daily then 'daily_limit'
    when exists(select 1 from app_runs where (ip=p_ip or user_id=p_user) and status in ('reserved','running')) then 'in_progress' else null end;
  return jsonb_build_object('remaining',remaining,'paidRemaining',paid_left,'limit',3,'available',reason is null,'reason',reason);
end $$;

create function public.app_reserve(p_ip text,p_visitor text,p_user uuid,p_id text,p_event text,p_daily integer,p_paused boolean)
returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare previous app_runs; a jsonb;
begin
  perform pg_advisory_xact_lock(100001);
  a := app_allowance(p_ip,p_user,p_daily);
  select * into previous from app_runs where request_id=p_id;
  if found then
    if (previous.user_id is not null and previous.user_id is distinct from p_user)
      or (previous.user_id is null and previous.visitor<>p_visitor) or previous.event<>p_event then
      return jsonb_build_object('error','id_conflict');
    end if;
    if previous.status='complete' then return jsonb_build_object('result',previous.result,'allowance',a); end if;
    return jsonb_build_object('error',case when previous.status='failed' then 'finished_failed' else 'in_progress' end,'charged',previous.charged);
  end if;
  if p_paused then return jsonb_build_object('error','paused'); end if;
  if a->>'reason' is not null then return jsonb_build_object('error',a->>'reason'); end if;
  insert into app_runs(request_id,visitor,ip,user_id,event,status,paid)
    values(p_id,p_visitor,p_ip,p_user,p_event,'reserved',(a->>'remaining')::integer=0);
  return jsonb_build_object('result',null,'allowance',app_allowance(p_ip,p_user,p_daily));
end $$;

create function public.app_start(p_id text,p_visitor text,p_user uuid,p_daily integer)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare changed integer;
begin
  perform pg_advisory_xact_lock(100001);
  if (select count(*) from app_runs where request_id<>p_id and (charged or status='reserved')
    and created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC') >= p_daily then return false; end if;
  update app_runs set status='running',charged=true,created_at=now() where request_id=p_id
    and visitor=p_visitor and user_id is not distinct from p_user and status='reserved' and created_at > now()-interval '60 seconds';
  get diagnostics changed = row_count;
  return changed=1;
end $$;

create function public.app_finish(p_id text,p_visitor text,p_user uuid,p_result jsonb)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare r app_runs;
begin
  perform pg_advisory_xact_lock(100001);
  select * into r from app_runs where request_id=p_id and visitor=p_visitor and user_id is not distinct from p_user
    and status in ('reserved','running') for update;
  if not found or (p_result is not null and not r.charged) then raise exception 'Unknown or finished run'; end if;
  update app_runs set status=case when p_result is null then 'failed' else 'complete' end,result=p_result where request_id=p_id;
  if p_result is not null and p_user is not null then
    insert into app_history(user_id,request_id,result) values(p_user,p_id,p_result) on conflict do nothing;
  end if;
  return r.charged;
end $$;

-- Claim only runs belonging to this signed browser credential, never other users
-- on the same IP. Counter attribution does not automatically import history.
create function public.app_claim_visitor(p_visitor text,p_user uuid)
returns void language plpgsql set search_path = public, pg_temp as $$
begin
  perform pg_advisory_xact_lock(100001);
  if exists(select 1 from app_runs where visitor=p_visitor and status in ('reserved','running')) then raise exception 'A run is still finishing'; end if;
  update app_runs set user_id=p_user where visitor=p_visitor and user_id is null;
end $$;

create function public.app_read_gallery(p_ip text,p_user uuid)
returns jsonb language sql set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'publishedAt',g.published_at,'result',g.result,
    'claps',g.initial_claps+(select count(*) from app_claps c where c.entry_id=g.id),
    'yourClaps',greatest((select count(*) from app_claps c where c.entry_id=g.id and c.ip=p_ip),
      (select count(*) from app_claps c where c.entry_id=g.id and c.user_id=p_user))) order by g.position,g.id),'[]')
  from app_gallery g where g.visible;
$$;

create function public.app_clap(p_ip text,p_user uuid,p_entry text,p_action text)
returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare accepted boolean; previous app_claps; entry jsonb;
begin
  perform pg_advisory_xact_lock(100002);
  if not exists(select 1 from app_gallery where id=p_entry and visible) then return null; end if;
  select * into previous from app_claps where entry_id=p_entry and action_id=p_action;
  if found then
    accepted := previous.ip=p_ip or (p_user is not null and previous.user_id=p_user);
  else
    accepted := (select count(*) from app_claps where entry_id=p_entry and ip=p_ip)<50
      and (select count(*) from app_claps where entry_id=p_entry and user_id=p_user)<50;
    if accepted then insert into app_claps(entry_id,action_id,ip,user_id) values(p_entry,p_action,p_ip,p_user); end if;
  end if;
  select value into entry from jsonb_array_elements(app_read_gallery(p_ip,p_user)) where value->>'id'=p_entry;
  return entry || jsonb_build_object('accepted',accepted);
end $$;

create function public.app_auth_try(p_id uuid,p_visitor text)
returns text language plpgsql set search_path = public, pg_temp as $$
declare address text;
begin
  update app_auth_attempts set tries=tries+1 where id=p_id and visitor=p_visitor and not used
    and tries<5 and created_at > now()-interval '10 minutes' returning email into address;
  return address;
end $$;

revoke all on function public.app_throttle(text,integer,integer),public.app_allowance(text,uuid,integer),
 public.app_reserve(text,text,uuid,text,text,integer,boolean),public.app_start(text,text,uuid,integer),
 public.app_finish(text,text,uuid,jsonb),public.app_claim_visitor(text,uuid),public.app_read_gallery(text,uuid),
 public.app_clap(text,uuid,text,text),public.app_auth_try(uuid,text) from public,anon,authenticated;
grant execute on function public.app_throttle(text,integer,integer),public.app_allowance(text,uuid,integer),
 public.app_reserve(text,text,uuid,text,text,integer,boolean),public.app_start(text,text,uuid,integer),
 public.app_finish(text,text,uuid,jsonb),public.app_claim_visitor(text,uuid),public.app_read_gallery(text,uuid),
 public.app_clap(text,uuid,text,text),public.app_auth_try(uuid,text) to service_role;
