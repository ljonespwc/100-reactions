-- Transaction and isolated database supplied by check-leaderboard-db.ts.
do $$
declare uid uuid := gen_random_uuid(); other_uid uuid := gen_random_uuid(); report_id uuid;
  r jsonb; guest_result jsonb; account_result jsonb;
begin
  assert not has_table_privilege('anon','app_leaderboard','select');
  assert not has_table_privilege('authenticated','app_player_profiles','select');
  assert not has_table_privilege('authenticated','app_leaderboard_claps','insert');
  assert not has_function_privilege('anon','app_enter_leaderboard(text,text,uuid,text,text,text,integer,text)','execute');
  assert not has_function_privilege('authenticated','app_read_leaderboard(text,uuid,text)','execute');
  assert (select bool_and(relrowsecurity) from pg_class where relname in ('app_leaderboard','app_player_profiles','app_leaderboard_claps'));
  insert into auth.users(id,email) values(uid,'leaderboard@example.invalid'),(other_uid,'other@example.invalid');
  guest_result := '{"requestId":"lb-guest","event":"Cats run the city","reactions":[{"personId":"p001","reactionId":"happy"}]}';
  account_result := '{"requestId":"lb-account","event":"Dogs run the city","crowdId":"everyday-people","crowdVersion":1,"reactions":[{"personId":"p001","reactionId":"happy"}]}';
  insert into app_runs(request_id,visitor,ip,user_id,event,status,charged,result) values
    ('lb-guest','guest','ip',null,'Cats run the city','complete',true,guest_result),
    ('lb-account','account-browser','ip2',uid,'Dogs run the city','complete',true,account_result),
    ('lb-failed','guest','ip',null,'Failed','failed',true,null);
  assert app_read_leaderboard('ip',null,'impact')='[]'::jsonb;
  perform app_publish_share(repeat('a',32),'fixture',guest_result,'png','fixture','hash-guest');
  perform app_publish_share(repeat('b',32),'fixture',account_result,'png','fixture','hash-account');
  assert not app_enter_leaderboard('lb-failed','guest',null,'Fox','🦊',repeat('a',32),50,'v1');
  assert not app_enter_leaderboard('lb-guest','wrong-guest',null,'Fox','🦊',repeat('a',32),50,'v1');
  assert not app_enter_leaderboard('lb-account','account-browser',other_uid,'Fox','🦊',repeat('b',32),50,'v1');
  assert not app_enter_leaderboard('lb-account','account-browser',null,'Fox','🦊',repeat('b',32),50,'v1');
  assert not app_enter_leaderboard('lb-guest','guest',null,'Fox','🦊',repeat('b',32),50,'v1');
  assert app_enter_leaderboard('lb-guest','guest',null,'Fox','🦊',repeat('a',32),40,'v1');
  assert app_enter_leaderboard('lb-guest','guest',null,'Replacement','🤖',repeat('a',32),100,'v1');
  assert (select count(*) from app_leaderboard)=1;
  assert (select score=40 and display_name='Fox' and crowd_id='everyday-people' and crowd_version=1 from app_leaderboard where id='lb-guest');
  assert app_enter_leaderboard('lb-account','different-browser',uid,'Lance','😎',repeat('b',32),74,'v1');
  assert (select display_name='Lance' and avatar='😎' from app_player_profiles where user_id=uid);
  assert (select count(*) from app_gallery)=0;
  r:=app_read_leaderboard('ip',uid,'impact');
  assert r->0->>'id'='lb-account';
  assert r->0->'leaderboard'->'player'->>'displayName'='Lance';
  assert not (r->0 ? 'visitor') and not (r->0 ? 'user_id') and not (r->0 ? 'ip');
  assert r->0->'result'->>'crowdId'='everyday-people';
  for i in 1..60 loop perform app_leaderboard_clap('clapper',uid,'lb-guest','vote-'||i); end loop;
  r:=app_leaderboard_clap('clapper',uid,'lb-guest','vote-1');
  assert r->>'claps'='50' and r->>'yourClaps'='50';
  assert app_leaderboard_clap('new-ip',uid,'lb-guest','extra')->>'claps'='50';
  assert app_leaderboard_clap('clapper',other_uid,'lb-guest','extra')->>'claps'='50';
  assert app_leaderboard_clap('new-ip',other_uid,'lb-guest','extra')->>'claps'='51';
  assert app_read_leaderboard('ip',null,'claps')->0->>'id'='lb-guest';
  assert app_read_leaderboard('ip',null,'impact')->0->>'id'='lb-account';
  update app_runs set user_id=uid where request_id='lb-guest';
  assert not app_enter_leaderboard('lb-guest','guest',null,'Fox','🦊',repeat('a',32),40,'v1');
  assert app_enter_leaderboard('lb-guest','different-browser',uid,'Fox','🦊',repeat('a',32),40,'v1');
  update app_leaderboard set removed_at=now() where id='lb-account';
  assert app_leaderboard_entry('lb-account','ip',uid) is null;
  assert app_leaderboard_clap('ip',uid,'lb-account','after-removal') is null;
  assert not app_enter_leaderboard('lb-account','different-browser',uid,'Lance','😎',repeat('b',32),74,'v1');
  assert (select disabled_at is null from app_shares where id=repeat('b',32));
  assert (select result=account_result from app_runs where request_id='lb-account');
  insert into app_share_reports(share_id,reporter,reason,detail) values(repeat('a',32),'reporter','other','Review player and scenario') returning id into report_id;
  assert app_review_share(report_id,true);
  assert app_read_leaderboard('ip',uid,'impact')='[]'::jsonb;
  assert not app_enter_leaderboard('lb-guest','different-browser',uid,'Fox','🦊',repeat('a',32),40,'v1');
  assert (select result=guest_result from app_runs where request_id='lb-guest');
  raise notice 'PASS: RLS, ownership, verified snapshots, opt-in, profiles, crowd identity, retries, ranking, claps and takedowns';
end $$;

-- Exercise permissions as the actual browser roles, not just grant metadata.
set local role anon;
do $$ begin
  begin perform * from public.app_leaderboard; raise exception 'Anonymous read was permitted';
  exception when insufficient_privilege then null; end;
  begin perform public.app_read_leaderboard('ip',null,'impact'); raise exception 'Anonymous RPC was permitted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
do $$ begin
  begin perform * from public.app_player_profiles; raise exception 'Profile read was permitted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role service_role;
select public.app_read_leaderboard('ip',null,'impact')='[]'::jsonb as service_can_read;
reset role;
