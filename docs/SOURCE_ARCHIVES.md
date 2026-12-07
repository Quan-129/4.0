# Daily source archives
Home and Offline link to #/src. The existing private course-content bucket and authenticated public.day_src_archives catalog supply the ZIPs. Each row contains day_no, object_key, sha256, bytes, courses and updated_at. Paths are src/day-NN.zip. Only published day numbers from the current catalog are displayed. The browser receives a 120-second signed attachment link; no client ZIP assembly or privileged key.

Production verification on 2026-12-07: days 1–4 have six course codes each and matching storage object sizes. File contents and hashes have not been independently downloaded in this verification. Existing RLS grants authenticated read access to archive rows and corresponding objects only for published days. Keep the bucket private.

For future days, an authorized administrator uploads the validated ZIP to the same bucket and registers or updates its catalog row with the matching size, hash and course list. No new frontend code or duplicate bucket is needed. Do not include account data, credentials or private progress. Do not label reconstructed materials as original source files.

Release checks: CI, existing Cloudflare deployment, signed-in desktop/mobile downloads, ZIP manifest and hash verification, anonymous access denial, missing-archive disabled state, unchanged offline/progress. No database or auth changes are required for this frontend release.
