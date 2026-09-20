-- Opt-in player entries are independent of the curated Gallery. Server routes
-- verify the authenticated account or signed visitor cookie before using RPCs.
create table public.app_player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 24),
  avatar text not null check (avatar in ('😎','🤖','🦊','🐸','🐙','🦄','🚀','🌵','🍋','🎯','👻','🔥'))
);
create table public.app_leaderboard (
  id text primary key references public.app_runs(request_id),
  share_id text not null references public.app_shares(id),
  user_id uuid references auth.users(id) on delete set null,
  visitor text not null,
  display_name text not null check (char_length(display_name) between 2 and 24),
  avatar text not null check (avatar in ('😎','🤖','🦊','🐸','🐙','🦄','🚀','🌵','🍋','🎯','👻','🔥')),
  result jsonb not null,
  crowd_id text not null,
  crowd_version integer not null check (crowd_version > 0),
  score integer not null check (score between 0 and 100),
  score_version text not null,
  published_at timestamptz not null default now(),
  removed_at timestamptz
);
create index app_leaderboard_score on public.app_leaderboard(score desc,published_at,id) where removed_at is null;
create index app_leaderboard_crowd on public.app_leaderboard(crowd_id,crowd_version);
create table public.app_leaderboard_claps (
  entry_id text not null references public.app_leaderboard(id),
  action_id text not null,
  ip text not null,
  user_id uuid references auth.users(id) on delete set null,
  primary key(entry_id,action_id)
);
create index app_leaderboard_claps_ip on public.app_leaderboard_claps(entry_id,ip);
create index app_leaderboard_claps_user on public.app_leaderboard_claps(entry_id,user_id);
alter table public.app_player_profiles enable row level security;
alter table public.app_leaderboard enable row level security;
alter table public.app_leaderboard_claps enable row level security;
revoke all on public.app_player_profiles,public.app_leaderboard,public.app_leaderboard_claps from public,anon,authenticated;
grant all on public.app_player_profiles,public.app_leaderboard,public.app_leaderboard_claps to service_role;

create function public.app_enter_leaderboard(p_id text,p_visitor text,p_user uuid,p_name text,p_avatar text,p_share text,p_score integer,p_version text)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare r app_runs; previous app_leaderboard; s app_shares;
begin
  perform pg_advisory_xact_lock(hashtextextended('leaderboard:'||p_id,0));
  select * into r from app_runs where request_id=p_id and status='complete'
    and ((user_id is not null and user_id=p_user) or (user_id is null and visitor=p_visitor));
  if not found then return false; end if;
  select * into previous from app_leaderboard where id=p_id;
  if found then return previous.removed_at is null and exists(select 1 from app_shares where id=previous.share_id and disabled_at is null); end if;
  select * into s from app_shares where id=p_share and disabled_at is null;
  if not found or s.result->>'event' <> r.result->>'event' or s.result->'reactions' <> r.result->'reactions' then return false; end if;
  -- Same event lock as publication/removal: never publish alongside a takedown.
  perform pg_advisory_xact_lock(hashtextextended(s.event_hash,0));
  if exists(select 1 from app_shares where event_hash=s.event_hash and disabled_at is not null) then return false; end if;
  insert into app_leaderboard(id,share_id,user_id,visitor,display_name,avatar,result,crowd_id,crowd_version,score,score_version)
    values(p_id,p_share,p_user,p_visitor,p_name,p_avatar,r.result,
      coalesce(r.result->>'crowdId','everyday-people'),coalesce((r.result->>'crowdVersion')::integer,1),p_score,p_version);
  if p_user is not null then
    insert into app_player_profiles(user_id,display_name,avatar) values(p_user,p_name,p_avatar)
      on conflict(user_id) do update set display_name=excluded.display_name,avatar=excluded.avatar;
  end if;
  return true;
end $$;

-- One-row helper also serves clap replies, without loading every saved result.
create function public.app_leaderboard_entry(p_id text,p_ip text,p_user uuid)
returns jsonb language sql set search_path = public, pg_temp as $$
  select jsonb_build_object('id',e.id,'publishedAt',e.published_at,'result',e.result,
    'leaderboard',jsonb_build_object('player',jsonb_build_object('displayName',e.display_name,'avatar',e.avatar),'shareId',e.share_id),
    'claps',(select count(*) from app_leaderboard_claps c where c.entry_id=e.id),
    'yourClaps',greatest((select count(*) from app_leaderboard_claps c where c.entry_id=e.id and c.ip=p_ip),
      (select count(*) from app_leaderboard_claps c where c.entry_id=e.id and c.user_id=p_user)))
  from app_leaderboard e join app_shares s on s.id=e.share_id where e.id=p_id and e.removed_at is null and s.disabled_at is null;
$$;
create function public.app_read_leaderboard(p_ip text,p_user uuid,p_sort text)
returns jsonb language sql set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(app_leaderboard_entry(r.id,p_ip,p_user) order by r.metric desc,r.published_at,r.id),'[]')
  from (select e.id,e.published_at,case when p_sort='impact' then e.score
    else (select count(*) from app_leaderboard_claps c where c.entry_id=e.id) end as metric
    from app_leaderboard e join app_shares s on s.id=e.share_id
    where e.removed_at is null and s.disabled_at is null
    order by metric desc,e.published_at,e.id limit 20) r;
$$;
create function public.app_leaderboard_clap(p_ip text,p_user uuid,p_entry text,p_action text)
returns jsonb language plpgsql set search_path = public, pg_temp as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('leaderboard:'||p_entry,0));
  if app_leaderboard_entry(p_entry,p_ip,p_user) is null then return null; end if;
  if not exists(select 1 from app_leaderboard_claps where entry_id=p_entry and action_id=p_action)
    and (select count(*) from app_leaderboard_claps where entry_id=p_entry and ip=p_ip)<50
    and (select count(*) from app_leaderboard_claps where entry_id=p_entry and user_id=p_user)<50 then
    insert into app_leaderboard_claps(entry_id,action_id,ip,user_id) values(p_entry,p_action,p_ip,p_user);
  end if;
  return app_leaderboard_entry(p_entry,p_ip,p_user);
end $$;
revoke all on function public.app_enter_leaderboard(text,text,uuid,text,text,text,integer,text),
  public.app_leaderboard_entry(text,text,uuid),public.app_read_leaderboard(text,uuid,text),
  public.app_leaderboard_clap(text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.app_enter_leaderboard(text,text,uuid,text,text,text,integer,text),
  public.app_leaderboard_entry(text,text,uuid),public.app_read_leaderboard(text,uuid,text),
  public.app_leaderboard_clap(text,uuid,text,text) to service_role;
