-- REVIEW CANDIDATE ONLY: not applied; generate a versioned migration after staging/RLS tests.
-- Per-account, immutable pilot content; no course documents committed to the public repository.
create table public.im1019_shadowing_packs (
 user_id uuid not null references auth.users(id) on delete cascade,
 day integer not null check (day=111),
 version text not null check (version ~ '^[a-zA-Z0-9_-]{1,100}$'),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=2000000),
 primary key(user_id,version),unique(user_id,day),
 check ((payload->>'course'='IM1019' and payload->>'version'=version and payload->>'day'=day::text) is true)
);
create table public.im1019_shadowing_events (
 seq bigint generated always as identity unique,
 user_id uuid not null,
 event_id uuid not null,
 version text not null,
 part_key text not null check(length(part_key)<=303 and split_part(part_key,':',1)=version),
 kind text not null check(kind in ('complete','star','review')),
 value integer not null check((kind='complete' and value=1) or (kind='star' and value in (0,1)) or (kind='review' and value in (1,3,7))),
 client_at timestamptz not null,
 created_at timestamptz not null default clock_timestamp(),
 primary key(user_id,event_id),
 foreign key(user_id,version) references public.im1019_shadowing_packs(user_id,version) on delete cascade
);
alter table public.im1019_shadowing_packs enable row level security;
alter table public.im1019_shadowing_events enable row level security;
revoke all on public.im1019_shadowing_packs,public.im1019_shadowing_events from public,anon,authenticated;
grant select,insert on public.im1019_shadowing_packs,public.im1019_shadowing_events to authenticated;
create policy im1019_packs_select on public.im1019_shadowing_packs for select to authenticated using ((select auth.uid())=user_id);
create policy im1019_packs_insert on public.im1019_shadowing_packs for insert to authenticated with check ((select auth.uid())=user_id);
create policy im1019_events_select on public.im1019_shadowing_events for select to authenticated using ((select auth.uid())=user_id);
create policy im1019_events_insert on public.im1019_shadowing_events for insert to authenticated with check ((select auth.uid())=user_id);
create index im1019_events_by_user_seq on public.im1019_shadowing_events(user_id,seq);
