-- Disposable PostgreSQL database only. Minimal Supabase auth stand-in; no live user data.
\set ON_ERROR_STOP on
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated,anon;
grant execute on function auth.uid() to authenticated,anon;
insert into auth.users values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
\ir ../supabase/migrations/20261211170000_im1025_shadowing_events.sql
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
insert into public.im1025_shadowing_events(user_id,event_id,cluster_id,kind,value) values ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',11101,'segment',0);
insert into public.im1025_shadowing_events(user_id,event_id,cluster_id,kind,value) values ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',11101,'segment',0) on conflict(user_id,event_id) do nothing;
do $$begin
 if (select count(*) from public.im1025_shadowing_events)<>1 then raise exception 'Idempotence failed'; end if;
 begin
 insert into public.im1025_shadowing_events(user_id,event_id,cluster_id,kind,value) values ('22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',11101,'segment',0);
 raise exception 'Cross-user insert allowed';
 exception when insufficient_privilege then null; end;
 begin
 update public.im1025_shadowing_events set value=1;
 raise exception 'Update allowed';
 exception when insufficient_privilege then null; end;
 begin
 delete from public.im1025_shadowing_events;
 raise exception 'Delete allowed';
 exception when insufficient_privilege then null; end;
end$$;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
do $$begin if (select count(*) from public.im1025_shadowing_events)<>0 then raise exception 'Cross-user read allowed';end if;end$$;
reset role;
set role anon;
do $$begin
 begin
 perform count(*) from public.im1025_shadowing_events;
 raise exception 'Anonymous read allowed';
 exception when insufficient_privilege then null;end;
 begin
 insert into public.im1025_shadowing_events(user_id,event_id,cluster_id,kind,value) values ('22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',11101,'segment',0);
 raise exception 'Anonymous insert allowed';
 exception when insufficient_privilege then null;end;
end$$;
reset role;
select 'PASS: owner-only select/insert, idempotence, no update/delete, no anonymous access' as result;
