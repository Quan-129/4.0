# IM1019 visual typing pilot (draft, do not release)
- Base HEAD: eee7c44c81d0982c342ed23a8b031a1d63f28d87. Pilot only day 11.1. Other days intentionally unpublished.
- Original slide PDFs, scanned syllabus and the private authored study pack are excluded from this public repository. The pack is handed over privately.
- Domain tests use synthetic fixtures. A private JSON pack can be imported into the account in the draft UI; it requires a staged SQL migration and RLS verification first.
- Candidate uses the existing DayPicker, shadowing CSS, header tools and Dexie meta store. It does not modify SP1007/SP1037 components. Account-scoped keys, transactional persistence, idempotent event IDs, server sequence for stars, ACK only after remote read. Review dates use Vietnam calendar and offline client completion time; device clock accuracy remains a limitation.
- BLOCKED: local Chromium denied navigation (ERR_BLOCKED_BY_ADMINISTRATOR); direct git clone unavailable (DNS); local full build, live account A/B, reconnect, cold PWA, device IME, production and SQL not verified. Do not merge or migrate production until all gates pass.
- SQL in this directory is a candidate only; create a properly timestamped migration using the project migration workflow after staging tests. No migration was applied.
- Visual types implemented for this pilot: flow and comparison. Future matrix, PLC, curves and channel diagrams require implementation/tests. No quiz/game added.
- Private learning pack: 5 clusters, 20 paragraphs; 798 whitespace-delimited Vietnamese tokens. Estimate only: 26.6 tokens/min for 30 minutes without overhead; actual budget requires pilot measurement.
