-- Staging candidate: apply only after foundation. Not yet executed on PostgreSQL.
begin;
insert into public.profiles(id) select id from auth.users on conflict do nothing;
-- Read-only catalog through invoker RLS; no public content.
create function public.lms_catalog() returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('code',c.code,'title',c.title,'kind',c.kind,'days',coalesce((select jsonb_agg(v.manifest order by d.day_no) from public.study_days d join public.content_versions v on v.id=d.current_version_id where d.course_id=c.id),'[]'::jsonb)) order by c.display_order),'[]'::jsonb) from public.courses c where not c.archived;
$$;
revoke all on function public.lms_catalog() from public,anon;
grant execute on function public.lms_catalog() to authenticated;
-- Supabase SDK requests short-lived signed URLs under this SELECT policy.
create policy lms_read_published_storage on storage.objects for select to authenticated using(bucket_id='course-content' and exists(select 1 from public.assets a where a.object_key=name));

create function public.lms_event(p_device uuid,p_event jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); eid uuid; vid uuid; typ text; payload jsonb; ph text; old public.sync_events%rowtype; seq bigint; m jsonb; k text; a_id uuid; q_id uuid; opt text; pg int; sec text; lo int; hi int; n int; a public.attempts%rowtype; ans public.answers%rowtype; r public.reading_progress%rowtype; outc jsonb; cnt int; total int;
begin
 if u is null then raise exception 'AUTH_REQUIRED' using errcode='42501'; end if;
 if p_device is null or p_event is null or jsonb_typeof(p_event) <> 'object' or octet_length(p_event::text)>16000 then raise exception 'INVALID_EVENT'; end if;
 eid:=(p_event->>'eventId')::uuid; vid:=(p_event->>'versionId')::uuid; typ:=p_event->>'type'; payload:=p_event->'payload';
 if eid is null or vid is null or typ is null or jsonb_typeof(payload) is distinct from 'object' then raise exception 'INVALID_EVENT'; end if;
 -- jsonb representation is canonical. Compare payload via digest to detect re-use.
 ph:=encode(sha256(convert_to(p_event::text,'UTF8')),'hex');
 insert into public.user_sync_state(user_id) values(u) on conflict do nothing;
 select last_seq into seq from public.user_sync_state where user_id=u for update;
 select * into old from public.sync_events where user_id=u and event_id=eid;
 if found then
  if old.payload_hash<>ph then return jsonb_build_object('eventId',eid,'status','rejected','code','EVENT_ID_REUSE'); end if;
  return old.outcome;
 end if;
 insert into public.devices(id,user_id,last_seen_at) values(p_device,u,now()) on conflict(id) do update set last_seen_at=now() where public.devices.user_id=u;
 if not exists(select 1 from public.devices where id=p_device and user_id=u) then raise exception 'DEVICE_OWNERSHIP' using errcode='42501'; end if;
 select v.manifest,c.kind,v.question_count into m,k,total from public.content_versions v join public.study_days d on d.id=v.day_id join public.courses c on c.id=d.course_id where v.id=vid and v.published_at is not null and v.revoked_at is null and v.status in ('published','retired');
 if not found then return jsonb_build_object('eventId',eid,'status','rejected','code','VERSION_UNAVAILABLE'); end if;
 seq:=seq+1;
 outc:=jsonb_build_object('eventId',eid,'status','applied','serverSeq',seq);
 -- A server transaction validates each event. Any exception rolls back the event.
 if typ='reading.seen' then
  sec:=payload->>'section'; pg:=(payload->>'page')::int; lo:=(m->'sections'->sec->>'pageFrom')::int; hi:=(m->'sections'->sec->>'pageTo')::int;
  if pg is null or lo is null or hi is null or pg not between lo and hi or sec not in ('notes','exam','answer') then raise exception 'PAGE_BOUNDS'; end if;
  insert into public.reading_progress(user_id,version_id,section,last_page,pages_seen,last_server_seq) values(u,vid,sec,pg,array[pg],seq)
  on conflict(user_id,version_id,section) do update set last_page=excluded.last_page,pages_seen=array(select distinct x from unnest(public.reading_progress.pages_seen||excluded.pages_seen) x order by x),last_server_seq=seq returning * into r;
  outc:=outc||jsonb_build_object('canonicalState',to_jsonb(r));
 elsif typ='essay.set_completed' then
  if k<>'essay' or jsonb_typeof(payload->'completed') is distinct from 'boolean' then raise exception 'INVALID_ESSAY'; end if;
  insert into public.essay_progress(user_id,version_id,completed,last_server_seq) values(u,vid,(payload->>'completed')::boolean,seq) on conflict(user_id,version_id) do update set completed=excluded.completed,last_server_seq=seq;
  outc:=outc||jsonb_build_object('canonicalState',jsonb_build_object('version_id',vid,'completed',(payload->>'completed')::boolean));
 elsif typ in ('attempt.start','answer.submit','attempt.complete','attempt.abandon') then
  if k<>'standard' then raise exception 'NOT_QUIZ'; end if;
  a_id:=(payload->>'attemptId')::uuid; if a_id is null then raise exception 'ATTEMPT_REQUIRED'; end if;
  if typ='attempt.start' then
   insert into public.attempts(id,user_id,version_id) values(a_id,u,vid) on conflict(id) do nothing;
  end if;
  select * into a from public.attempts where id=a_id and user_id=u and version_id=vid;
  if not found then return jsonb_build_object('eventId',eid,'status','rejected','code','DEPENDENCY_MISSING'); end if;
  if typ='answer.submit' then
   q_id:=(payload->>'questionId')::uuid; opt:=payload->>'optionId';
   select * into ans from public.answers where attempt_id=a_id and question_id=q_id;
   if found then
    if ans.selected_option_id is distinct from opt then outc:=outc||jsonb_build_object('status','conflict'); end if;
   else
    if a.state<>'active' then raise exception 'ATTEMPT_TERMINAL'; end if;
    insert into public.answers(attempt_id,question_id,version_id,user_id,selected_option_id,is_correct)
    select a_id,q.id,vid,u,opt,q.correct_option_id=opt from public.questions q join public.question_options o on o.question_id=q.id and o.option_id=opt where q.id=q_id and q.version_id=vid returning * into ans;
    if not found then raise exception 'INVALID_OPTION'; end if;
   end if;
   outc:=outc||jsonb_build_object('canonicalState',to_jsonb(ans));
  elsif typ='attempt.complete' then
   select count(*) into cnt from public.answers where attempt_id=a_id;
   if a.state='abandoned' or cnt<>total then raise exception 'ATTEMPT_INCOMPLETE'; end if;
   update public.attempts set state='completed',completed_at=coalesce(completed_at,now()) where id=a_id returning * into a;
   outc:=outc||jsonb_build_object('canonicalState',to_jsonb(a));
  elsif typ='attempt.abandon' then
   if a.state='completed' then raise exception 'ATTEMPT_TERMINAL'; end if;
   update public.attempts set state='abandoned' where id=a_id returning * into a;
   outc:=outc||jsonb_build_object('canonicalState',to_jsonb(a));
  else
   outc:=outc||jsonb_build_object('canonicalState',to_jsonb(a));
  end if;
 else raise exception 'UNKNOWN_EVENT'; end if;
 insert into public.sync_events(user_id,event_id,device_id,type,payload_hash,outcome,server_seq) values(u,eid,p_device,typ,ph,outc,seq);
 update public.user_sync_state set last_seq=seq where user_id=u;
 return outc;
end;$$;
revoke all on function public.lms_event(uuid,jsonb) from public,anon;
grant execute on function public.lms_event(uuid,jsonb) to authenticated;
-- Single statement provides one consistent snapshot; no client-supplied user ID.
create function public.lms_snapshot() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('cursor',coalesce((select last_seq from public.user_sync_state where user_id=auth.uid()),0),'attempts',coalesce((select jsonb_agg(to_jsonb(a) order by a.created_at,a.id) from public.attempts a where a.user_id=auth.uid()),'[]'::jsonb),'answers',coalesce((select jsonb_agg(to_jsonb(a)) from public.answers a where a.user_id=auth.uid()),'[]'::jsonb),'readingProgress',coalesce((select jsonb_agg(to_jsonb(r)) from public.reading_progress r where r.user_id=auth.uid()),'[]'::jsonb),'essayProgress',coalesce((select jsonb_agg(to_jsonb(e)) from public.essay_progress e where e.user_id=auth.uid()),'[]'::jsonb)) where auth.uid() is not null;
$$;
revoke all on function public.lms_snapshot() from public,anon;
grant execute on function public.lms_snapshot() to authenticated;
create function public.lms_pull(p_after bigint,p_limit integer default 200) returns jsonb language sql stable security definer set search_path='' as $$
 with rows as (select server_seq,type,outcome from public.sync_events where user_id=auth.uid() and server_seq>greatest(0,p_after) order by server_seq limit greatest(1,least(200,p_limit))) select jsonb_build_object('changes',coalesce(jsonb_agg(jsonb_build_object('serverSeq',server_seq,'type',type,'state',outcome->'canonicalState') order by server_seq),'[]'::jsonb),'nextCursor',coalesce(max(server_seq),greatest(0,p_after)),'hasMore',coalesce(max(server_seq),greatest(0,p_after))<coalesce((select last_seq from public.user_sync_state where user_id=auth.uid()),0)) from rows;
$$;
revoke all on function public.lms_pull(bigint,integer) from public,anon;
grant execute on function public.lms_pull(bigint,integer) to authenticated;
commit;
