create function public.app_apply_purchase(p_checkout text,p_user uuid,p_intent text,p_refunded boolean)
returns void language plpgsql set search_path = public, pg_temp as $$
begin
  perform pg_advisory_xact_lock(100001);
  if exists(select 1 from app_credit_grants where checkout_id=p_checkout and (user_id<>p_user or payment_intent<>p_intent)) then
    raise exception 'Purchase identity mismatch';
  end if;
  insert into app_credit_grants(checkout_id,user_id,credits,payment_intent,refunded)
    values(p_checkout,p_user,100,p_intent,p_refunded)
  on conflict(checkout_id) do update set refunded=app_credit_grants.refunded or excluded.refunded;
end $$;
revoke all on function public.app_apply_purchase(text,uuid,text,boolean) from public, anon, authenticated;
grant execute on function public.app_apply_purchase(text,uuid,text,boolean) to service_role;
