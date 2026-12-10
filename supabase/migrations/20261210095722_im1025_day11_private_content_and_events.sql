-- Additive: contains no source material, quiz text, credentials or learner data.
create table public.im1025_day11_content (
 version text primary key check (length(version)<=80),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=4194304),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.im1025_day11_content enable row level security;
revoke all on public.im1025_day11_content from public,anon,authenticated;
grant select on public.im1025_day11_content to authenticated;
create policy im11_content_read on public.im1025_day11_content for select to authenticated using (published and (select auth.uid()) is not null);
create table public.im1025_day11_events (
 seq bigint generated always as identity,
 user_id uuid not null references auth.users(id) on delete cascade,
 version text not null references public.im1025_day11_content(version),
 event_id uuid not null,
 payload jsonb not null check (jsonb_typeof(payload)='object' and payload->>'id'=event_id::text and jsonb_typeof(payload->'key')='string' and length(payload->>'key')<=180 and jsonb_typeof(payload->'stamp')='string' and length(payload->>'stamp')<=150 and jsonb_typeof(payload->'epoch')='string' and octet_length(payload::text)<=8192),
 created_at timestamptz not null default now(),
 primary key (user_id,version,event_id)
);
create index im11_event_pull on public.im1025_day11_events(user_id,version,seq);
alter table public.im1025_day11_events enable row level security;
revoke all on public.im1025_day11_events from public,anon,authenticated;
grant select,insert on public.im1025_day11_events to authenticated;
grant usage on sequence public.im1025_day11_events_seq_seq to authenticated;
create policy im11_event_read on public.im1025_day11_events for select to authenticated using ((select auth.uid())=user_id);
create policy im11_event_insert on public.im1025_day11_events for insert to authenticated with check ((select auth.uid())=user_id and exists (select 1 from public.im1025_day11_content c where c.version=im1025_day11_events.version and c.published));
