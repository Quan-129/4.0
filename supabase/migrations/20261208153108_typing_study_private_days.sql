create table public.typing_materials(
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 course_code text not null check(course_code in ('SP1037','SP1007','IM1019','IM1025')), day_no integer not null check(day_no between 1 and 365),
 passages jsonb not null check(case when jsonb_typeof(passages)='array' then jsonb_array_length(passages) between 1 and 200 and octet_length(passages::text)<=200000 and not jsonb_path_exists(passages,'$[*] ? (@.type() != "string" || @ == "")') else false end),
 source_sha256 text not null check(source_sha256 ~ '^[0-9a-f]{64}$'), created_at timestamptz not null default now(),
 unique(user_id,course_code,day_no),unique(user_id,id)
);
create table public.typing_passage_results(
 user_id uuid not null default auth.uid(), material_id uuid not null, ordinal integer not null check(ordinal between 0 and 199),
 submitted_text text not null check(char_length(submitted_text) between 1 and 4000),
 correct_keys integer not null check(correct_keys>=0), total_keys integer not null check(total_keys>=correct_keys and total_keys<=1000000),
 active_ms integer not null check(active_ms between 0 and 86400000),
 finished_at timestamptz not null default now(), primary key(user_id,material_id,ordinal),
 foreign key(user_id,material_id) references public.typing_materials(user_id,id) on delete cascade,
 check(correct_keys>=char_length(submitted_text))
);
create table public.typing_drafts(
 user_id uuid not null default auth.uid(), material_id uuid not null, device_id uuid not null,
 ordinal integer not null check(ordinal between 0 and 199), draft_text text not null check(char_length(draft_text)<=4000),
 correct_keys integer not null check(correct_keys>=0),total_keys integer not null check(total_keys>=correct_keys and total_keys<=1000000),
 active_ms integer not null check(active_ms between 0 and 86400000),
 updated_at timestamptz not null default now(), primary key(user_id,material_id,device_id),
 foreign key(user_id,material_id) references public.typing_materials(user_id,id) on delete cascade
);
alter table public.typing_materials enable row level security;
alter table public.typing_passage_results enable row level security;
alter table public.typing_drafts enable row level security;
revoke all on public.typing_materials,public.typing_passage_results,public.typing_drafts from public,anon,authenticated;
grant select,insert on public.typing_materials,public.typing_passage_results to authenticated;
grant select,insert,update on public.typing_drafts to authenticated;
create policy typing_material_read on public.typing_materials for select to authenticated using ((select auth.uid())=user_id);
create policy typing_material_insert on public.typing_materials for insert to authenticated with check ((select auth.uid())=user_id);
create policy typing_result_read on public.typing_passage_results for select to authenticated using ((select auth.uid())=user_id);
create policy typing_result_insert on public.typing_passage_results for insert to authenticated with check ((select auth.uid())=user_id and exists(select 1 from public.typing_materials m where m.user_id=typing_passage_results.user_id and m.id=typing_passage_results.material_id and m.passages->>typing_passage_results.ordinal=typing_passage_results.submitted_text));
create policy typing_draft_owner on public.typing_drafts for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create view public.typing_day_results with (security_invoker=true) as
with counts as (
 select m.user_id,m.id material_id,m.course_code,m.day_no,jsonb_array_length(m.passages) total_passages,
 (select sum(char_length(p)) from jsonb_array_elements_text(m.passages) p) total_chars,
 count(r.ordinal) completed_passages,coalesce(sum(char_length(r.submitted_text)),0) completed_chars,
 coalesce(sum(r.correct_keys),0) correct_keys,coalesce(sum(r.total_keys),0) total_keys,coalesce(sum(r.active_ms),0) active_ms
 from public.typing_materials m left join public.typing_passage_results r on r.user_id=m.user_id and r.material_id=m.id group by m.id
), stats as (
 select *,coalesce(100.0*completed_chars/nullif(total_chars,0),0) progress,
 coalesce(100.0*correct_keys/nullif(total_keys,0),0) accuracy,
 coalesce(12000.0*completed_chars/nullif(active_ms,0),0) wpm from counts
)
select *,case when completed_passages=total_passages then round(10*(0.5*accuracy/100+0.3*least(wpm/50,1)+0.2*progress/100),2) else null end score from stats;
revoke all on public.typing_day_results from public,anon,authenticated;
grant select on public.typing_day_results to authenticated;