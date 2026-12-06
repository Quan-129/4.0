begin;
alter table public.attempts add column hunt_day integer, add column hunt_targets uuid[];
alter table public.attempts add constraint attempts_hunt_shape check((hunt_day is null and hunt_targets is null) or (hunt_day is not null and ((retry_of is null and hunt_targets is not null and cardinality(hunt_targets) between 1 and 20) or (retry_of is not null and hunt_targets is null))));
create unique index attempts_daily_hunt_root_idx on public.attempts(user_id,version_id,hunt_day) where hunt_day is not null and retry_of is null;
create unique index attempts_daily_hunt_retry_idx on public.attempts(retry_of) where hunt_day is not null and retry_of is not null;
do $migration$
declare src text; oldstart text:='insert into public.attempts(id,user_id,version_id,retry_of) values(a_id,u,vid,parent_id) on conflict(id) do nothing;';
declare newstart text:=$patch$
    hday:=nullif(payload->>'huntDay','')::integer;
    htargets:=null;
    if hday is not null and hday<0 then raise exception 'INVALID_HUNT_DAY'; end if;
    if parent_id is not null then
      select p.hunt_day into parent_day from public.attempts p where p.id=parent_id and p.user_id=u and p.version_id=vid;
      if parent_day is distinct from hday or payload ? 'huntTargets' then raise exception 'HUNT_PARENT_MISMATCH'; end if;
    elsif hday is not null then
      if jsonb_typeof((payload->>'huntTargets')::jsonb) is distinct from 'array' then raise exception 'INVALID_HUNT_TARGETS';end if;
      select array_agg(x::uuid order by x::uuid) into htargets from jsonb_array_elements_text((payload->>'huntTargets')::jsonb) x;
      if htargets is null or cardinality(htargets) not between 1 and 20 or (select count(*) from public.questions q where q.version_id=vid and q.id=any(htargets))<>cardinality(htargets) then raise exception 'INVALID_HUNT_TARGETS';end if;
      if not exists(select 1 from public.attempts p where p.id=a_id and p.user_id=u and p.version_id=vid) and
        (select coalesce(sum(cardinality(p.hunt_targets)),0) from public.attempts p join public.content_versions pv on pv.id=p.version_id join public.study_days pd on pd.id=pv.day_id join public.content_versions cv on cv.id=vid join public.study_days cd on cd.id=cv.day_id where p.user_id=u and p.hunt_day=hday and p.retry_of is null and pd.course_id=cd.course_id)+cardinality(htargets)>20 then raise exception 'HUNT_DAILY_LIMIT';end if;
    elsif payload ? 'huntTargets' then raise exception 'INVALID_HUNT_TARGETS';
    end if;
    insert into public.attempts(id,user_id,version_id,retry_of,hunt_day,hunt_targets) values(a_id,u,vid,parent_id,hday,htargets) on conflict(id) do nothing;
    if exists(select 1 from public.attempts p where p.id=a_id and p.user_id=u and p.version_id=vid and (p.hunt_day is distinct from hday or p.hunt_targets is distinct from htargets)) then raise exception 'HUNT_METADATA_MISMATCH';end if;
$patch$;
begin
 src:=pg_get_functiondef('lms_private.lms_event(uuid,jsonb)'::regprocedure);
 if position(oldstart in src)=0 or position('q_id:=(payload->>''questionId'')::uuid; opt:=payload->>''optionId'';' in src)=0 or position('if a.state=''abandoned'' or cnt<>total then' in src)=0 then raise exception 'Unexpected function definition';end if;
 src:=replace(src,'parent_id uuid;','parent_id uuid; hday integer; parent_day integer; htargets uuid[];');
 src:=replace(src,oldstart,newstart);
 src:=replace(src,'q_id:=(payload->>''questionId'')::uuid; opt:=payload->>''optionId'';', $patch$q_id:=(payload->>'questionId')::uuid; opt:=payload->>'optionId';
   if a.hunt_day is not null and a.retry_of is null and not(q_id=any(a.hunt_targets)) then raise exception 'QUESTION_NOT_IN_HUNT';end if;$patch$);
 src:=replace(src,'if a.state=''abandoned'' or cnt<>total then', $patch$if a.hunt_day is not null and a.retry_of is null then total:=cardinality(a.hunt_targets); end if;
   if a.state='abandoned' or cnt<>total then$patch$);
 execute src;
end
$migration$;
commit;
