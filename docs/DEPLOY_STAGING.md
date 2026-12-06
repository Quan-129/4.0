# Staging deployment checklist (v0.2.0, not yet live)

## Before provisioning
Use new **private** GitHub repository `muc-tieu-40-lms`, not the flashcard repository. Cloudflare Pages project should be separate. Supabase project separate from any existing production database. Confirm costs, SMTP and copyright permission before publishing. Do not commit credentials or private data. v0.2 is not the release candidate; admin workflow, full integration and device tests remain.

## 1 — Backend
- Connect Supabase and create/select a new staging project. Apply both migrations in order. Test with two distinct learner accounts, anonymous caller, and private bucket access. SQL is drafted but has not been executed in this environment.
- Enable email verification, set allowed redirect URLs to the eventual staging origin, configure SMTP and Auth rate limits. Set up backup and restoration test.
- Run `python scripts/prepare_seed.py` locally. It creates `private-seed/01-stage.sql`, `02-publish-after-review.sql`, `upload-plan.json`. Files contain private source; do not commit to GitHub. Use initial stage only on an empty staging database. Do not rerun blindly after partial import.
- Apply `01-stage.sql`; stage rows are hidden from learners. Server operator sets environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` locally. Run `python scripts/upload_seed.py` (dry-run), then `python scripts/upload_seed.py --upload` after explicit authorization. Upload never overwrites existing bytes and checks remote SHA-256. Service-role key must not appear in browser or GitHub. Review source counts and previews, then run `02-publish-after-review.sql` for this initial set only. Admin import/publish web UI and worker still absent. This initial seed is not a substitute for the admin workflow.

## 2 — Build frontend and repository
- Install Node 22 LTS, run `npm install` once in a trusted environment with internet. Commit generated `package-lock.json` to private code repository; do not claim a lockfile already exists.
- Use **code-only** archive or gitignore rules. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to `.env.cloud.local` or deployment environment (public URL and publishable key only). Never put service-role keys in `VITE_`.
- Run `npm run typecheck`, `npm test` on private full archive, `npm run build:cloud`. Cloud build does not copy public/local-content; post-build copies only manifest, icons and headers and fails if private fixture exists. Inspect dist for secret or source leak. `npm run build:local` is local-only and must never be deployed. Starting v0.2.2, `npm run build` aliases the cloud build. `.env.cloud` contains public configuration only.
- Cloudflare Pages Git integration: select new repo, production branch main, build `npm ci && npm run build:cloud`, output `apps/web/dist`, Node 22. Configure two public env vars. Only enable auto-deploy after staging tests. Do not deploy the local fixture bundle.
- Set real Pages origin in Supabase Site URL and redirect list. Test verification, login, password reset, private catalog. Do not claim a live URL until deployment result and smoke test are verified.

## 3 — Tests still required
RLS isolation, signed URL TTL, auth flows and logout, concurrent device and tab sync, offline PWA on real iOS/Android, interruption + outbox recovery, quota, CSP, account deletion, admin import/versioning/rollback, restore DB+storage, PDF text layer and render performance. Full T01–T25 from master spec. v0.2 uses direct Supabase RPC rather than the proposed /v1 Edge API, full snapshots rather than client-side cursor pulls, and synchronous per-event RPCs rather than batched push. These are provisional engineering decisions pending verification. No production release.

## Workers compatibility (v0.2.2)
For the existing Worker 4-0: build `npm run build`, deploy `npx wrangler deploy`, repository root `/`. The tracked `.env.cloud` contains only public values; never add a secret or service role key. CI validates the same default build without private fixtures.
