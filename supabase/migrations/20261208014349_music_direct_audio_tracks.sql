alter table public.study_music_playlists add constraint study_music_tracks_sources_valid check (
case when jsonb_typeof(tracks)='array' then jsonb_array_length(tracks)<=100 and octet_length(tracks::text)<=60000
and not jsonb_path_exists(tracks, '$[*] ? (@.type() != "object" || !exists(@.title) || @.title.type() != "string" || !( (exists(@.videoId) && !exists(@.audioUrl) && @.videoId.type() == "string" && @.videoId like_regex "^[A-Za-z0-9_-]{11}$") || (exists(@.audioUrl) && !exists(@.videoId) && @.audioUrl.type() == "string" && @.audioUrl like_regex "^https://[^[:space:]]+$") ))')
and not (jsonb_path_exists(tracks,'$[*] ? (exists(@.videoId))') and jsonb_path_exists(tracks,'$[*] ? (exists(@.audioUrl))'))
else false end);
alter table public.study_music_playlists drop constraint study_music_tracks_valid;