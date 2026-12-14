-- Generic private checklist. Provision account entitlement separately, never commit private plan.
create table public.personal_checklist_plans (
 user_id uuid primary key references auth.users(id) on delete cascade,
 plan jsonb check (plan is null or (jsonb_typeof(plan)='object' and octet_length(plan::text)<=131072))
);
alter table public.personal_checklist_plans enable row level security;
revoke all on public.personal_checklist_plans from public,anon,authenticated;
grant select on public.personal_checklist_plans to authenticated;
grant update(plan) on public.personal_checklist_plans to authenticated;
create policy personal_plan_owner_read on public.personal_checklist_plans for select to authenticated using ((select auth.uid())=user_id);
create policy personal_plan_owner_initialize on public.personal_checklist_plans for update to authenticated using ((select auth.uid())=user_id and plan is null) with check ((select auth.uid())=user_id and plan is not null);
create table public.personal_checklist_entries (
 user_id uuid not null references public.personal_checklist_plans(user_id) on delete cascade,
 entry_key text not null check (length(entry_key) between 1 and 100),
 value jsonb not null check (octet_length(value::text)<=65536),
 revision integer not null default 1 check (revision>0),
 primary key(user_id,entry_key)
);
alter table public.personal_checklist_entries enable row level security;
revoke all on public.personal_checklist_entries from public,anon,authenticated;
grant select,insert on public.personal_checklist_entries to authenticated;
grant update(value,revision) on public.personal_checklist_entries to authenticated;
create policy personal_entry_read on public.personal_checklist_entries for select to authenticated using ((select auth.uid())=user_id);
create policy personal_entry_insert on public.personal_checklist_entries for insert to authenticated with check ((select auth.uid())=user_id and revision=1 and exists(select 1 from public.personal_checklist_plans p where p.user_id=personal_checklist_entries.user_id and p.plan is not null));
create policy personal_entry_update on public.personal_checklist_entries for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id and exists(select 1 from public.personal_checklist_plans p where p.user_id=personal_checklist_entries.user_id and p.plan is not null));
create function public.personal_checklist_revision_guard() returns trigger language plpgsql security invoker set search_path='' as $$begin if new.revision<>old.revision+1 then raise exception 'Invalid revision'; end if; return new; end;$$;
revoke all on function public.personal_checklist_revision_guard() from public,anon,authenticated;
create trigger personal_checklist_revision before update on public.personal_checklist_entries for each row execute function public.personal_checklist_revision_guard();
