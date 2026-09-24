-- Run only against the new 100 Reactions project. Every fixture rolls back.
begin;
do $$
declare a jsonb; r jsonb; uid uuid := gen_random_uuid(); uid2 uuid := gen_random_uuid();
begin
  assert not has_table_privilege('anon','public.app_history','select');
  assert not has_table_privilege('authenticated','public.app_runs','select');
  assert not has_function_privilege('anon','public.app_allowance(text,uuid,integer)','execute');
  assert not has_function_privilege('authenticated','public.app_clap(text,uuid,text,text)','execute');
  insert into auth.users(id,email) values(uid,'hosted-test@example.invalid'),(uid2,'hosted-other@example.invalid');
  for i in 1..10 loop
    r:=public.app_reserve('test-ip','test-visitor',null,'sql-test-'||i,'event',100,false);
    assert r->>'error' is null;
    assert public.app_start('sql-test-'||i,'test-visitor',null,100);
    assert public.app_finish('sql-test-'||i,'test-visitor',null,jsonb_build_object('requestId','sql-test-'||i));
    if i=3 then
      assert public.app_allowance('test-ip',null,100)->>'remaining'='7';
    end if;
  end loop;
  assert public.app_reserve('test-ip','new-browser',uid2,'sql-eleventh','event',100,false)->>'error'='free_limit';
  assert public.app_reserve('test-ip','new-browser',null,'sql-test-1','event',100,false)->>'error'='id_conflict';
  assert public.app_reserve('test-ip','test-visitor',null,'sql-test-1','event',100,true)->'result'->>'requestId'='sql-test-1';
  perform public.app_claim_visitor('test-visitor',uid);
  assert public.app_allowance('new-ip',uid,100)->>'remaining'='0';
  assert public.app_reserve('test-ip','test-visitor',null,'sql-test-1','event',100,false)->>'error'='id_conflict';
  assert public.app_allowance('new-ip',uid2,100)->>'remaining'='10';
  assert (select count(*) from public.app_history where user_id=uid)=0; -- explicit import only
  insert into public.app_credit_grants(checkout_id,user_id,credits,payment_intent) values('sql-checkout',uid,100,'sql-payment');
  r:=public.app_reserve('test-ip','paid-browser',uid,'sql-paid','event',100,false);
  assert r->>'error' is null;
  assert public.app_allowance('test-ip',uid,100)->>'paidRemaining'='99';
  assert not public.app_finish('sql-paid','paid-browser',uid,null); -- no provider charge
  assert public.app_allowance('test-ip',uid,100)->>'paidRemaining'='100';
  r:=public.app_reserve('test-ip','paid-browser',uid,'sql-paid2','event',100,false);
  assert public.app_start('sql-paid2','paid-browser',uid,100);
  assert public.app_finish('sql-paid2','paid-browser',uid,jsonb_build_object('requestId','sql-paid2'));
  assert (select count(*) from public.app_history where user_id=uid)=1;
  assert (select count(*) from public.app_history where user_id=uid2)=0;
  assert public.app_allowance('test-ip',uid,100)->>'paidRemaining'='99';
  r:=public.app_reserve('busy-ip','busy-browser',null,'sql-busy','event',100,false);
  assert public.app_reserve('busy-ip','other-browser',null,'sql-busy2','event',100,false)->>'error'='in_progress';
  update public.app_runs set created_at=now()-interval '70 seconds' where request_id='sql-busy';
  assert public.app_allowance('busy-ip',null,100)->>'remaining'='10';
  assert public.app_reserve('busy-ip','busy-browser',null,'sql-busy','event',100,false)->>'error'='finished_failed';
  assert public.app_reserve('fresh-ip','fresh-browser',null,'sql-paused','event',100,true)->>'error'='paused';
  assert public.app_allowance('fresh-ip',null,1)->>'reason'='daily_limit';
  insert into public.app_gallery(id,position,result,catalog) values('sql-gallery',999,'{}','test');
  for i in 1..55 loop perform public.app_clap('clap-ip',uid,'sql-gallery','sql-clap-'||i); end loop;
  r:=public.app_clap('clap-ip',uid,'sql-gallery','sql-clap-1');
  assert r->>'claps'='50' and r->>'yourClaps'='50' and r->>'accepted'='true';
  assert public.app_clap('new-clap-ip',uid,'sql-gallery','extra')->>'accepted'='false';
  assert public.app_clap('clap-ip',uid2,'sql-gallery','extra')->>'accepted'='false';
  assert public.app_clap('new-clap-ip',uid2,'sql-gallery','independent')->>'claps'='51';
  assert public.app_throttle('sql-throttle',1,60);
  assert not public.app_throttle('sql-throttle',1,60);
  insert into public.app_auth_attempts(id,visitor,email) values(uid,'sql-visitor','test@example.invalid');
  assert public.app_auth_try(uid,'wrong-visitor') is null;
  for i in 1..5 loop assert public.app_auth_try(uid,'sql-visitor')='test@example.invalid'; end loop;
  assert public.app_auth_try(uid,'sql-visitor') is null;
  assert not has_function_privilege('authenticated','public.app_apply_purchase(text,uuid,text,boolean)','execute');
  perform public.app_apply_purchase('sql-verified',uid2,'sql-intent',false);
  perform public.app_apply_purchase('sql-verified',uid2,'sql-intent',false);
  assert public.app_allowance('credit-ip',uid2,100)->>'paidRemaining'='100';
  perform public.app_apply_purchase('sql-verified',uid2,'sql-intent',true);
  perform public.app_apply_purchase('sql-verified',uid2,'sql-intent',false);
  assert public.app_allowance('credit-ip',uid2,100)->>'paidRemaining'='0';
  perform public.app_apply_purchase('sql-refund-first',uid2,'sql-intent2',true);
  perform public.app_apply_purchase('sql-refund-first',uid2,'sql-intent2',false);
  assert public.app_allowance('credit-ip',uid2,100)->>'paidRemaining'='0';
end $$;
rollback;
