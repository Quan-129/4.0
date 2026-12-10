create table public.note_workspaces (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision uuid not null,
 payload jsonb not null check (jsonb_typeof(payload)='object' and jsonb_typeof(payload->'folders')='array' and jsonb_typeof(payload->'notes')='array' and octet_length(payload::text)<=4194304),
 updated_at timestamptz not null default now()
);
alter table public.note_workspaces enable row level security;
revoke all on public.note_workspaces from public, anon, authenticated;
grant select, insert, update on public.note_workspaces to authenticated;
create policy note_workspace_read on public.note_workspaces for select to authenticated using ((select auth.uid())=user_id);
create policy note_workspace_insert on public.note_workspaces for insert to authenticated with check ((select auth.uid())=user_id);
create policy note_workspace_update on public.note_workspaces for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
