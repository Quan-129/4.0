create table public.im1025_shadowing_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id uuid not null,
 cluster_id integer not null check (cluster_id between 11101 and 11106),
 kind text not null check (kind in ('segment','segment_star','review_segment')),
 value integer not null check (value >= 0),
 studied_at timestamptz not null default clock_timestamp(),
 created_at timestamptz not null default clock_timestamp(),
 primary key(user_id,event_id),
 check ((kind='segment' and value between 0 and 99) or (kind='segment_star' and value between 0 and 199) or (kind='review_segment' and value between 1 and 997 and value%10 in (1,3,7)))
);
alter table public.im1025_shadowing_events enable row level security;
revoke all on public.im1025_shadowing_events from public,anon,authenticated;
grant select,insert on public.im1025_shadowing_events to authenticated;
create policy im1025_shadowing_own_select on public.im1025_shadowing_events for select to authenticated using ((select auth.uid())=user_id);
create policy im1025_shadowing_own_insert on public.im1025_shadowing_events for insert to authenticated with check ((select auth.uid())=user_id);
create index im1025_shadowing_events_order on public.im1025_shadowing_events(user_id,created_at,event_id);
