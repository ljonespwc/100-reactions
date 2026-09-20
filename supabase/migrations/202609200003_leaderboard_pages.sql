-- Return the batch containing a selected entry, with its absolute rank offset.
-- Keep payloads bounded while allowing every eligible entry to be browsed.
-- Retain the three-argument RPC for the currently deployed app and rollbacks.
create function public.app_read_leaderboard(p_ip text,p_user uuid,p_sort text,p_entry text)
returns jsonb language sql set search_path = public, pg_temp as $$
  with ranked as materialized (
    select e.id, row_number() over (order by
      case when p_sort='impact' then e.score else coalesce(c.claps,0) end desc,
      e.published_at,e.id) - 1 as position
    from app_leaderboard e join app_shares s on s.id=e.share_id
    left join (select entry_id,count(*) as claps from app_leaderboard_claps group by entry_id) c on c.entry_id=e.id
    where e.removed_at is null and s.disabled_at is null
  ), page as (
    select coalesce((select position / 20 * 20 from ranked where id=p_entry),0) as start
  )
  select jsonb_build_object(
    'entries',coalesce((select jsonb_agg(app_leaderboard_entry(r.id,p_ip,p_user) order by r.position)
      from ranked r where r.position >= page.start and r.position < page.start + 20),'[]'::jsonb),
    'offset',page.start,'total',(select count(*) from ranked),
    'previous',(select id from ranked where position=page.start-1),
    'next',(select id from ranked where position=page.start+20))
  from page;
$$;
revoke all on function public.app_read_leaderboard(text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.app_read_leaderboard(text,uuid,text,text) to service_role;
