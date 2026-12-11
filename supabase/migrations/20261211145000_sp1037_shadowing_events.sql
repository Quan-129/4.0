create table public.sp1037_shadowing_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id uuid not null,
 cluster_id integer not null check (cluster_id > 0),
 kind text not null check (kind in ('segment','segment_star')),
 value integer not null check (value >= 0),
 created_at timestamptz not null default clock_timestamp(),
 primary key(user_id,event_id),
 check ((kind='segment' and value between 0 and 5) or (kind='segment_star' and value between 0 and 11))
);
alter table public.sp1037_shadowing_events enable row level security;
revoke all on public.sp1037_shadowing_events from public,anon,authenticated;
grant select,insert on public.sp1037_shadowing_events to authenticated;
create policy sp1037_shadowing_own_select on public.sp1037_shadowing_events for select to authenticated using ((select auth.uid())=user_id);
create policy sp1037_shadowing_own_insert on public.sp1037_shadowing_events for insert to authenticated with check ((select auth.uid())=user_id);
create index sp1037_shadowing_events_order on public.sp1037_shadowing_events(user_id,created_at,event_id);
