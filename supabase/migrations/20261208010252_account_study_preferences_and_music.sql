create table public.study_preferences (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null,value jsonb not null,updated_at timestamptz not null default now(),primary key(user_id,name),
 constraint study_preferences_valid check (case name when 'theme' then value in ('"dark"'::jsonb,'"light"'::jsonb)
 when 'target_speed' then value in ('1','2','3','4','5','6','7','8','9','10')
 when 'music_volume' then case when jsonb_typeof(value)='number' then (value::text)::numeric between 0 and 100 and trunc((value::text)::numeric)=(value::text)::numeric else false end
 when 'music_loop' then jsonb_typeof(value)='boolean'
 when 'music_playlist' then value='null'::jsonb or (jsonb_typeof(value)='string' and (value #>> '{}') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') else false end));
create table public.study_music_playlists (
 id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 100),tracks jsonb not null default '[]'::jsonb,
 revision integer not null default 0 check(revision>=0),created_at timestamptz not null default now(),
 constraint study_music_tracks_valid check(case when jsonb_typeof(tracks)='array' then jsonb_array_length(tracks)<=100 and octet_length(tracks::text)<=60000
 and not jsonb_path_exists(tracks,'$[*] ? (@.type() != "object" || !exists(@.videoId) || @.videoId.type() != "string" || !(@.videoId like_regex "^[A-Za-z0-9_-]{11}$") || !exists(@.title) || @.title.type() != "string")') else false end));
create index study_music_playlists_user_idx on public.study_music_playlists(user_id);
alter table public.study_preferences enable row level security;
alter table public.study_music_playlists enable row level security;
revoke all on public.study_preferences,public.study_music_playlists from public,anon,authenticated;
grant select,insert,update,delete on public.study_preferences,public.study_music_playlists to authenticated;
create policy study_preferences_own on public.study_preferences for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy study_music_playlists_own on public.study_music_playlists for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
