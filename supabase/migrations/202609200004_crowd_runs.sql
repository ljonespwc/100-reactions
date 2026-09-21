-- Keep run reservations distinct across static JSON crowd catalogs.
-- Legacy rows and the seven-argument API continue to mean Everyday people v1.
alter table public.app_runs add column crowd_id text not null default 'everyday-people';
alter table public.app_runs add column crowd_version integer not null default 1 check (crowd_version > 0);

create function public.app_reserve(p_ip text,p_visitor text,p_user uuid,p_id text,p_event text,p_daily integer,p_paused boolean,p_crowd_id text,p_crowd_version integer)
returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare previous app_runs; a jsonb;
begin
  perform pg_advisory_xact_lock(100001);
  a := app_allowance(p_ip,p_user,p_daily);
  select * into previous from app_runs where request_id=p_id;
  if found then
    if (previous.user_id is not null and previous.user_id is distinct from p_user)
      or (previous.user_id is null and previous.visitor<>p_visitor) or previous.event<>p_event
      or previous.crowd_id<>p_crowd_id or previous.crowd_version<>p_crowd_version then
      return jsonb_build_object('error','id_conflict');
    end if;
    if previous.status='complete' then return jsonb_build_object('result',previous.result,'allowance',a); end if;
    return jsonb_build_object('error',case when previous.status='failed' then 'finished_failed' else 'in_progress' end,'charged',previous.charged);
  end if;
  if p_paused then return jsonb_build_object('error','paused'); end if;
  if a->>'reason' is not null then return jsonb_build_object('error',a->>'reason'); end if;
  insert into app_runs(request_id,visitor,ip,user_id,event,status,paid,crowd_id,crowd_version)
    values(p_id,p_visitor,p_ip,p_user,p_event,'reserved',(a->>'remaining')::integer=0,p_crowd_id,p_crowd_version);
  return jsonb_build_object('result',null,'allowance',app_allowance(p_ip,p_user,p_daily));
end $$;

revoke all on function public.app_reserve(text,text,uuid,text,text,integer,boolean,text,integer) from public,anon,authenticated;
grant execute on function public.app_reserve(text,text,uuid,text,text,integer,boolean,text,integer) to service_role;

create or replace function public.app_reserve(p_ip text,p_visitor text,p_user uuid,p_id text,p_event text,p_daily integer,p_paused boolean)
returns jsonb language sql set search_path = public, pg_temp as $$
  select app_reserve(p_ip,p_visitor,p_user,p_id,p_event,p_daily,p_paused,'everyday-people',1);
$$;
