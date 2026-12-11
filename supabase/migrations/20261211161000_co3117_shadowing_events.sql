create table public.co3117_shadowing_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id uuid not null,
 cluster_id integer not null check (cluster_id > 0),
 kind text not null check (kind in ('segment','segment_star','review_segment')),
 value integer not null check (value >= 0),
 studied_at timestamptz not null default clock_timestamp(),
 created_at timestamptz not null default clock_timestamp(),
 primary key(user_id,event_id),
 check ((kind='segment' and value between 0 and 5) or (kind='segment_star' and value between 0 and 11) or (kind='review_segment' and value between 1 and 57 and value%10 in (1,3,7)))
);
alter table public.co3117_shadowing_events enable row level security;
revoke all on public.co3117_shadowing_events from public,anon,authenticated;
grant select,insert on public.co3117_shadowing_events to authenticated;
create policy co3117_shadowing_own_select on public.co3117_shadowing_events for select to authenticated using ((select auth.uid())=user_id);
create policy co3117_shadowing_own_insert on public.co3117_shadowing_events for insert to authenticated with check ((select auth.uid())=user_id);
create index co3117_shadowing_events_order on public.co3117_shadowing_events(user_id,created_at,event_id);
