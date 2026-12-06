begin;
alter table public.attempts add column retry_of uuid;
alter table public.attempts add constraint attempts_retry_parent foreign key(retry_of,user_id,version_id) references public.attempts(id,user_id,version_id) deferrable initially deferred;
alter table public.attempts add constraint attempts_retry_not_self check(retry_of is null or retry_of<>id);
create index attempts_retry_of_idx on public.attempts(retry_of);
do $migration$
declare src text; oldstart text:='insert into public.attempts(id,user_id,version_id) values(a_id,u,vid) on conflict(id) do nothing;';
declare newstart text:=$patch$
    parent_id:=nullif(payload->>'retryOf','')::uuid;
    if parent_id is not null and (parent_id=a_id or not exists(select 1 from public.attempts p where p.id=parent_id and p.user_id=u and p.version_id=vid and p.state='completed' and exists(select 1 from public.answers b where b.attempt_id=p.id and not b.is_correct))) then raise exception 'INVALID_RETRY_PARENT'; end if;
    insert into public.attempts(id,user_id,version_id,retry_of) values(a_id,u,vid,parent_id) on conflict(id) do nothing;
    if exists(select 1 from public.attempts p where p.id=a_id and p.user_id=u and p.version_id=vid and p.retry_of is distinct from parent_id) then raise exception 'RETRY_PARENT_MISMATCH'; end if;
$patch$;
begin
 src:=pg_get_functiondef('lms_private.lms_event(uuid,jsonb)'::regprocedure);
 if position(oldstart in src)=0 or position('q_id:=(payload->>''questionId'')::uuid; opt:=payload->>''optionId'';' in src)=0 or position('if a.state=''abandoned'' or cnt<>total then' in src)=0 then raise exception 'Unexpected function definition';end if;
 src:=replace(src,'cnt int; total int;','cnt int; total int; parent_id uuid;');
 src:=replace(src,oldstart,newstart);
 src:=replace(src,'q_id:=(payload->>''questionId'')::uuid; opt:=payload->>''optionId'';', $patch$q_id:=(payload->>'questionId')::uuid; opt:=payload->>'optionId';
   if a.retry_of is not null and not exists(select 1 from public.answers p where p.attempt_id=a.retry_of and p.question_id=q_id and not p.is_correct) then raise exception 'QUESTION_NOT_IN_RETRY'; end if;$patch$);
 src:=replace(src,'if a.state=''abandoned'' or cnt<>total then', $patch$if a.retry_of is not null then select count(*) into total from public.answers p where p.attempt_id=a.retry_of and not p.is_correct; end if;
   if a.state='abandoned' or cnt<>total then$patch$);
 execute src;
end
$migration$;
commit;
