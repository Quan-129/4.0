# Daily original source archives
The home and Offline screens link to #/src, independent of local offline downloads. One click on a ready day creates a 120-second signed attachment URL. The browser streams the ZIP; no client-side ZIP assembly, no service-role key in the frontend. Only published day numbers in the current catalog appear.
 
## Deploy in order
1. Review `docs/source-archives-setup.sql`; apply it in the existing Supabase project using the admin SQL editor. The bucket must be private. Audit other storage policies to ensure no unrelated policy grants public access. No writes are granted to learners.
2. Upload the actual original-source bundles to the root of the private `source-archives` bucket using the normal dashboard upload. Names: day-01.zip, day-02.zip, day-03.zip, etc. Do not put source ZIPs or secrets in this public repository.
3. Each bundle includes unmodified original ZIPs for that day, an available daily PDF, and MANIFEST.json with missingCourses and per-source SHA-256. Day 3 has five supplied originals, not CO3117; don't claim six until the source arrives. Do not confuse a reconstructed runtime bundle with original input.
4. Review and merge this PR after CI passes and archives are uploaded. Deploy the existing Cloudflare site through its established pipeline. No reset or new website.
5. Sign in as a learner and test day 1/2/3 downloads on desktop and phone, unzip and check every manifest hash. Verify logged-out requests denied, future/unpublished-only days unavailable, missing ZIP disabled, offline learning and progress unchanged. For subsequent days upload a new day-NN.zip after the course day is published; no new frontend code needed.
 
A signed link is short-lived and cannot be revoked before expiry; recipients can retain downloaded source files. Do not include credentials, personal progress or private account data in source bundles.
