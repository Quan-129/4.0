-- This is a synthetic catalog for a disposable local Supabase instance ONLY.
-- Never apply to production. No private user or course rows.
create function public.lms_catalog() returns jsonb language sql stable security invoker as $$
 select '[{"code":"IM1025","title":"IM1025","kind":"standard","days":[]}]'::jsonb
$$;
revoke all on function public.lms_catalog() from public,anon;
grant execute on function public.lms_catalog() to authenticated;
