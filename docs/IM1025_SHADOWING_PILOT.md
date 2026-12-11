# IM1025 11.1 — Draft pilot
- Independent feature/namespace; existing day 11 and other modules preserved. Days 112–120 placeholders, 121 starred segments.
- 6 clusters, 44 estimated segments (authoritative count in domain); no new quiz. Gantt and tables derived from schedule, not hardcoded screenshots.
- Sources: Ch4 notes and Quiz 08 numeric relationships, Bài 2 panel. Derived explanations only, no original PDF or attempts.
- Quiz 08 coverage: Q1/3/5/6/7/9/10 day 111; Q2/4/8 explicitly deferred to 112 (backward pass). AON full seven-field display deferred 112; PERT/crash/EVM pending. Full 70-question matrix not yet complete.
- Gate NOT passed: browser/IME/offline cold start/2-device/RLS/production not tested; no migration applied and no deployment authorized before gate. Drafts are in-memory in inherited component; persistence after reload remains open. Review cue splits are proportional and need semantic fine-tuning. Existing sync still needs concurrency and logout verification.
- Run npm run typecheck, npm test (private fixtures may be unavailable), CI build and browser checks. Do not merge until pilot validated.