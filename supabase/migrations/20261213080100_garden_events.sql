-- Garden pilot: new isolated events, no existing progress modifications.
create table public.garden_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id uuid not null,
 leaf_id text not null check (leaf_id ~ '^SP1037:[1-9][0-9]{0,5}:[0-5]$'),
 kind text not null check (kind in ('grow','water','correct','wrong','summary')),
 day date not null,
 created_at timestamptz not null default now(),
 primary key(user_id,event_id)
);
alter table public.garden_events enable row level security;
revoke all on public.garden_events from public,anon,authenticated;
grant select,insert on public.garden_events to authenticated;
create policy garden_own_read on public.garden_events for select to authenticated using ((select auth.uid())=user_id);
create policy garden_own_insert on public.garden_events for insert to authenticated with check ((select auth.uid())=user_id);
create index garden_event_order on public.garden_events(user_id,created_at,event_id);
