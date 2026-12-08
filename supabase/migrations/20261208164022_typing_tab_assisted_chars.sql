alter table public.typing_drafts add column assisted_chars integer not null default 0 check(assisted_chars>=0 and assisted_chars<=correct_keys);
alter table public.typing_passage_results add column assisted_chars integer not null default 0 check(assisted_chars>=0 and assisted_chars<=correct_keys);
create or replace view public.typing_day_results with (security_invoker=true) as
with counts as (
 select m.user_id,m.id material_id,m.course_code,m.day_no,jsonb_array_length(m.passages) total_passages,
 (select sum(char_length(p)) from jsonb_array_elements_text(m.passages) p) total_chars,
 count(r.ordinal) completed_passages,coalesce(sum(char_length(r.submitted_text)),0) completed_chars,
 coalesce(sum(r.correct_keys-r.assisted_chars),0) correct_keys,coalesce(sum(r.total_keys-r.assisted_chars),0) total_keys,coalesce(sum(r.active_ms),0) active_ms,
 coalesce(sum(greatest(0,char_length(r.submitted_text)-r.assisted_chars)),0) manual_chars,
 coalesce(sum(r.assisted_chars),0) assisted_chars
 from public.typing_materials m left join public.typing_passage_results r on r.user_id=m.user_id and r.material_id=m.id group by m.id
), stats as (
 select *,coalesce(100.0*completed_chars/nullif(total_chars,0),0) progress,
 coalesce(100.0*correct_keys/nullif(total_keys,0),0) accuracy,
 coalesce(12000.0*manual_chars/nullif(active_ms,0),0) wpm from counts
)
select user_id,material_id,course_code,day_no,total_passages,total_chars,completed_passages,completed_chars,correct_keys,total_keys,active_ms,progress,accuracy,wpm,case when completed_passages=total_passages then round(10*(0.5*accuracy/100+0.3*least(wpm/50,1)+0.2*progress/100),2) else null end score,assisted_chars from stats;