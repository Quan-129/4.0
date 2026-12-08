insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('study-music-private','study-music-private',false,10485760,array['audio/mpeg'])
on conflict(id) do nothing;
create policy "study_music_private_insert" on storage.objects for insert to authenticated
with check (bucket_id='study-music-private' and (storage.foldername(name))[1]=(select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]mp3$');
create policy "study_music_private_read" on storage.objects for select to authenticated
using (bucket_id='study-music-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "study_music_private_delete" on storage.objects for delete to authenticated
using (bucket_id='study-music-private' and (storage.foldername(name))[1]=(select auth.uid())::text);
alter table public.study_music_playlists add constraint study_music_tracks_private_valid check (
case when jsonb_typeof(tracks)='array' then jsonb_array_length(tracks)<=100 and octet_length(tracks::text)<=60000
and not jsonb_path_exists(tracks, '$[*] ? (@.type() != "object" || !exists(@.title) || @.title.type() != "string" || !( (exists(@.videoId) && !exists(@.audioUrl) && !exists(@.storagePath) && @.videoId.type() == "string" && @.videoId like_regex "^[A-Za-z0-9_-]{11}$") || (exists(@.audioUrl) && !exists(@.videoId) && !exists(@.storagePath) && @.audioUrl.type() == "string" && @.audioUrl like_regex "^https://[^[:space:]]+$") || (exists(@.storagePath) && !exists(@.videoId) && !exists(@.audioUrl) && @.storagePath.type() == "string" && @.storagePath like_regex "^[0-9a-f-]{36}/[0-9a-f-]{36}[.]mp3$") ))')
and not (jsonb_path_exists(tracks,'$[*] ? (exists(@.videoId))') and jsonb_path_exists(tracks,'$[*] ? (exists(@.audioUrl) || exists(@.storagePath))'))
else false end);
alter table public.study_music_playlists drop constraint study_music_tracks_sources_valid;
