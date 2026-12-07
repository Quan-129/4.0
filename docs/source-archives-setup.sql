-- Run once in the Supabase SQL editor as project administrator.
-- No changes to existing content, progress or authentication.
begin;
insert into storage.buckets(id,name,public)
values('source-archives','source-archives',false)
on conflict(id) do nothing;
do $$ begin
 if exists(select 1 from storage.buckets where id='source-archives' and public)
 then raise exception 'source-archives must be private'; end if;
end $$;
drop policy if exists "source_archives_read_active_days" on storage.objects;
create policy "source_archives_read_active_days" on storage.objects
for select to authenticated using (
 bucket_id='source-archives' and
 exists (
  select 1 from public.study_days d join public.courses c on c.id=d.course_id
  where d.current_version_id is not null and not c.archived
  and storage.objects.name='day-'||(case when d.day_no<10 then '0' else '' end)||d.day_no::text||'.zip'
 )
);
commit;
