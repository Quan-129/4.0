alter table public.study_preferences add constraint study_preferences_valid_v2 check (
case name
 when 'theme' then value in ('"dark"'::jsonb,'"light"'::jsonb)
 when 'target_speed' then value in ('1'::jsonb,'2'::jsonb,'3'::jsonb,'4'::jsonb,'5'::jsonb,'6'::jsonb,'7'::jsonb,'8'::jsonb,'9'::jsonb,'10'::jsonb)
 when 'music_volume' then case when jsonb_typeof(value)='number' then (value::text)::numeric between 0 and 100 and trunc((value::text)::numeric)=(value::text)::numeric else false end
 when 'music_loop' then jsonb_typeof(value)='boolean'
 when 'music_playlist' then value='null'::jsonb or (jsonb_typeof(value)='string' and (value#>>'{}') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
 when 'typing_sound' then jsonb_typeof(value)='boolean'
 when 'typing_volume' then case when jsonb_typeof(value)='number' then (value::text)::numeric between 0 and 100 and trunc((value::text)::numeric)=(value::text)::numeric else false end
 else false end);
alter table public.study_preferences drop constraint study_preferences_valid;