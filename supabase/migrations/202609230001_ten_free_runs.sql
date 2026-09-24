-- Increase the lifetime free allowance without resetting usage or paid credits.
create or replace function public.app_allowance(p_ip text, p_user uuid, p_daily integer)
returns jsonb language plpgsql set search_path = public, pg_temp as $$
declare ip_used integer; user_used integer; remaining integer; paid_left integer; day_used integer; reason text;
begin
  perform pg_advisory_xact_lock(100001);
  update app_runs set status='failed' where status in ('reserved','running') and created_at < now()-interval '60 seconds';
  select count(*) into ip_used from app_runs where ip=p_ip and not paid and (charged or status='reserved');
  select count(*) into user_used from app_runs where user_id=p_user and not paid and (charged or status='reserved');
  remaining := greatest(0,least(10-ip_used,10-user_used));
  select greatest(0,coalesce((select sum(credits) from app_credit_grants where user_id=p_user and not refunded),0)
    -(select count(*) from app_runs where user_id=p_user and paid and (charged or status='reserved'))) into paid_left;
  select count(*) into day_used from app_runs where created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' and (charged or status='reserved');
  reason := case when remaining=0 and paid_left=0 then 'free_limit' when day_used >= p_daily then 'daily_limit'
    when exists(select 1 from app_runs where (ip=p_ip or user_id=p_user) and status in ('reserved','running')) then 'in_progress' else null end;
  return jsonb_build_object('remaining',remaining,'paidRemaining',paid_left,'limit',10,'available',reason is null,'reason',reason);
end $$;

