begin;
alter table public.profiles add column username text unique check (username is null or username ~ '^[a-z0-9_]{3,32}$');
create function lms_private.protect_username_identity() returns trigger language plpgsql security invoker set search_path='' as $$
declare un text;
begin
 if tg_op='UPDATE' then
  if lower(coalesce(old.email,'')) like '%@lms.example.com' and (new.email is distinct from old.email or new.raw_app_meta_data->>'lms_username' is distinct from old.raw_app_meta_data->>'lms_username') then raise exception 'LMS_USERNAME_IMMUTABLE';end if;
 end if;
 if lower(coalesce(new.email,'')) like '%@lms.example.com' then
  un:=new.raw_app_meta_data->>'lms_username';
  if un is null or un !~ '^[a-z0-9_]{3,32}$' or new.email is distinct from un||'@lms.example.com' then raise exception 'LMS_RESERVED_IDENTITY';end if;
 end if;
 return new;
end;$$;
revoke all on function lms_private.protect_username_identity() from public,anon,authenticated;
create trigger lms_guard_username before insert or update of email,raw_app_meta_data on auth.users for each row execute function lms_private.protect_username_identity();
create or replace function public.create_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,username) values(new.id,case when new.email = (new.raw_app_meta_data->>'lms_username')||'@lms.example.com' then new.raw_app_meta_data->>'lms_username' else null end) on conflict do nothing;
 return new;
end;$$;
revoke all on function public.create_profile() from public,anon,authenticated;
create table lms_private.signup_limits(window_start timestamptz primary key, attempts integer not null check(attempts>0));
alter table lms_private.signup_limits enable row level security;
revoke all on lms_private.signup_limits from public,anon,authenticated;
create function public.lms_allow_signup() returns boolean language plpgsql security invoker set search_path='' as $$
declare bucket timestamptz:=date_trunc('hour',now()); n integer;
begin
 insert into lms_private.signup_limits(window_start,attempts) values(bucket,1) on conflict(window_start) do update set attempts=lms_private.signup_limits.attempts+1 where lms_private.signup_limits.attempts<30 returning attempts into n;
 return n is not null;
end;$$;
revoke all on function public.lms_allow_signup() from public,anon,authenticated;
grant usage on schema lms_private to service_role;
grant select,insert,update on lms_private.signup_limits to service_role;
grant execute on function public.lms_allow_signup() to service_role;
commit;
