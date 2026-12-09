create table public.n2_study_records (
 user_id uuid not null references auth.users(id) on delete cascade,
 course text not null check (course in ('vocab','kanji','grammar')),
 day_no smallint not null check (day_no between 1 and 7),
 record_key text not null check (length(record_key) between 1 and 220),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=250000),
 primary key(user_id,course,day_no,record_key)
);
alter table public.n2_study_records enable row level security;
revoke all on public.n2_study_records from public,anon,authenticated;
grant select,insert on public.n2_study_records to authenticated;
create policy n2_read_own on public.n2_study_records for select to authenticated using ((select auth.uid())=user_id);
create policy n2_insert_own on public.n2_study_records for insert to authenticated with check ((select auth.uid())=user_id);
