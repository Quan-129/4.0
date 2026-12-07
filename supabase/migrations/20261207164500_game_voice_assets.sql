create table if not exists public.game_voice_assets (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null,
  question_id uuid not null,
  object_key text not null check (object_key ~ '^game-voice/[0-9a-f-]+/[0-9a-f-]+\.mp3$'),
  bytes bigint not null check (bytes > 0),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  text_sha256 text not null check (text_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  unique (version_id, question_id),
  unique (object_key),
  foreign key (question_id, version_id) references public.questions(id, version_id) on delete cascade
);

create index if not exists game_voice_version_idx on public.game_voice_assets(version_id);

alter table public.game_voice_assets enable row level security;

drop policy if exists game_voice_read_published on public.game_voice_assets;
create policy game_voice_read_published
on public.game_voice_assets
for select
to authenticated
using (
  exists (
    select 1
    from public.questions q
    join public.study_days d on d.current_version_id = q.version_id
    join public.content_versions v on v.id = q.version_id
    where q.id = game_voice_assets.question_id
      and q.version_id = game_voice_assets.version_id
      and v.status = 'published'
      and v.revoked_at is null
  )
);

drop policy if exists lms_read_game_voice_storage on storage.objects;
create policy lms_read_game_voice_storage
on storage.objects
for select
to authenticated
using (
  bucket_id = 'course-content'
  and exists (
    select 1
    from public.game_voice_assets g
    join public.study_days d on d.current_version_id = g.version_id
    join public.content_versions v on v.id = g.version_id
    where g.object_key = objects.name
      and v.status = 'published'
      and v.revoked_at is null
  )
);

-- Learners need read access only; TRUNCATE is not governed by row-level policies.
revoke all on public.game_voice_assets from public, anon, authenticated;
grant select on public.game_voice_assets to authenticated;
