begin;
create or replace function lms_private.protect_username_identity() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='UPDATE' and lower(coalesce(old.email,'')) like '%@lms.example.com' then
  if new.email is distinct from old.email or (old.raw_app_meta_data->>'lms_username' is not null and new.raw_app_meta_data->>'lms_username' is distinct from old.raw_app_meta_data->>'lms_username') then
   raise exception 'LMS_USERNAME_IMMUTABLE';
  end if;
 end if;
 return new;
end;$$;
create function lms_private.finalize_username_identity() returns trigger language plpgsql security definer set search_path='' as $$
declare u auth.users%rowtype; un text;
begin
 select * into u from auth.users where id=new.id;
 if not found then return null; end if;
 if lower(coalesce(u.email,'')) like '%@lms.example.com' then
  un:=u.raw_app_meta_data->>'lms_username';
  if un is null or un !~ '^[a-z0-9_]{3,32}$' or u.email is distinct from un||'@lms.example.com' or u.email_confirmed_at is null then
   raise exception 'LMS_RESERVED_IDENTITY';
  end if;
  update public.profiles set username=un where id=u.id and username is distinct from un;
  if not exists(select 1 from public.profiles where id=u.id and username=un) then raise exception 'LMS_PROFILE_MISSING'; end if;
 end if;
 return null;
end;$$;
revoke all on function lms_private.finalize_username_identity() from public,anon,authenticated;
create constraint trigger lms_finalize_username after insert or update of email,raw_app_meta_data,email_confirmed_at on auth.users deferrable initially deferred for each row execute function lms_private.finalize_username_identity();
commit;
