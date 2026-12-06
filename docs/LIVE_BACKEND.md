# v0.2.1 — Live backend verification (2026-12-06)

Project: `muc-tieu-40-lms`, ref `nyhrlgqqwclxcyuqayvu`, Singapore, Free.
Dashboard: https://supabase.com/dashboard/project/nyhrlgqqwclxcyuqayvu

Applied remote migrations (local filenames now match remote ledger):
- 20261206042926 foundation
- 20261206043008 sync_catalog
- 20261206043054 private_sync_wrappers

Live SQL evidence: 6 courses; 18 RLS-enabled public tables; 2 private buckets; 0 anonymous table grants; 0 direct learner mutation grants. 4 public RPCs require authenticated role. Security-definer sync implementations moved to unexposed `lms_private`; public invoker wrappers preserve client API. Security advisor after migration reports 5 informational RLS-no-policy notices for server-only tables, no WARN findings in that scan. See https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy. This is not a comprehensive security audit.

Live SQL transaction test PASS: staging visibility, profile RLS, server grading, duplicate event replay, conflicting answers (first accepted wins), attempt completion, snapshot, ordered pull, cross-account read and mutation isolation. Synthetic rows rolled back. Browser auth, actual Storage delivery, offline sync and device tests not yet performed.

## Remaining operational gate
The database currently contains 0 content versions. Do not run foundation migrations again against this project. Source files and Storage upload are not available through the connected SQL API; the local runtime has no npm/network access. The source package includes a new local operator bootstrap script (not executed against live storage):

1. Extract full archive, open terminal in lms, install Python 3.11+ and `python -m pip install "psycopg[binary]>=3.2,<4"` on your trusted local machine. Python scripts validate the private assets locally.
2. Open the project Connect dialog; choose Session pooler (port 5432), copy the URI with placeholder password. Obtain the project's database password and legacy service_role key from the Dashboard. Never send them in chat, commit them to GitHub, or put them in a VITE variable.
3. Run `python scripts/bootstrap_live.py`. It prompts locally for secrets, checks the target project, validates 50 source assets, stages 12 days, uploads and verifies remote hashes, then asks separately for approval to publish. Review content distribution rights. Resume only if the script's count and asset checks agree. No destructive reset.
4. For frontend, copy `.env.example` to `.env.cloud.local`. It contains only the project's public configuration. Install dependencies with `npm install`; generate lockfile, run typecheck/tests and `npm run build:cloud`. Check `apps/web/dist` has no local-content. Use private GitHub repo dedicated to LMS and Cloudflare Pages; build command `npm ci && npm run build:cloud`, output `apps/web/dist`, Node 22. Set public VITE config in Pages dashboard. Never publish full source archive.
5. Configure Auth Site URL/redirects using real Pages URL, email verification/reset and test users. Test all P0 before production. Admin import UI and worker still missing. No live site URL yet.

Engineering choices: SQL RPC wrappers, local seed operator rather than hosted worker for initial import only; public project key is safe for frontend under RLS. No paid resource added. No permission to create a new repo through current GitHub integration; Cloudflare hosting access not connected.
