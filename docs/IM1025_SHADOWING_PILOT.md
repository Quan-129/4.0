# IM1025 11.1 — Draft pilot
- Independent feature/namespace; existing day 11 and other modules preserved. Days 112–120 placeholders, 121 starred segments.
- 6 clusters, 45 segments (authoritative count in domain); no new quiz. Gantt and tables derived from schedule, not hardcoded screenshots.
- Sources: Ch4 notes and Quiz 08 numeric relationships, Bài 2 panel. Derived explanations only, no original PDF or attempts.
- Quiz 08 coverage: Q1/3/5/6/7/9/10 day 111; Q2/4/8 explicitly deferred to 112 (backward pass). AON full seven-field display deferred 112; PERT/crash/EVM pending. Full 70-question matrix not yet complete.
- Gate NOT passed: browser/IME/offline cold start/2-device/RLS/production not tested; no migration applied and no deployment authorized before gate. Drafts persist in account-scoped Dexie; browser verification pending. Forward-pass cue splits follow ES then EF; other explanations reveal at completion. Sync uses transactional local cache and Dexie liveQuery; concurrency, RLS and real logout verification remain open.
- Run npm run typecheck, npm test (private fixtures may be unavailable), CI build and browser checks. Do not merge until pilot validated.
- Independent Python check: Bài 2 (22, SL B/D/E 3/1/6); Quiz 08 (21, all numeric answers); D=9 variant (22). PASS by longest predecessor/successor path calculation. Git clone blocked by environment DNS; CI must establish actual integration build.
- Chromium test added: IME, star, partial draft, offline cold reopen, SVG progression, 320/390/1280 and old routes. Actual result pending.

- Previous Chromium run 48831407524 failed at test line 40 because the Locator was bound to the closed page after offline reopen. Rebind the Locator to new page; rerun all gates. No UI failure demonstrated by that error.
- Add entry link from existing day 11 without changing its content or state. Review one overdue interval at a time, so a single replay does not mark every missed interval. Add disposable PostgreSQL 17 RLS test with synthetic auth.uid() and accounts (not live Supabase or end-to-end API).

## Re-audit nguồn pilot (IMG_7795–IMG_7799)
- Thêm chi phí hoạch định, vai trò, WBS, tổ chức, lỗi thường gặp và ba công cụ; giữ nguyên ordinal cũ.
- Thêm cụm 11107 từ slide 4-28–4-30, tính ES/EF cho tám công tác, 15 tuần, % hoàn thành đúng bảng; mốc đánh giá chưa đọc chắc nên không tự gán.
- Bài 2 hiển thị đúng ô bảy trường AON, mới hiện ES/EF; phần SL/LS/LF thuộc 11.2. Gantt biến thể không hiện I/J trước bước.
- Ma trận kiểm độ phủ riêng pilot: docs/im1025-shadowing-coverage-pilot.csv. Các hàng partial/deferred/unreviewed không được tính hoàn thành. Các nguồn tiếp theo chưa được rà từng câu/slide. Tổng số đoạn sau bổ sung phải tính từ domain; chưa đo tốc độ gõ 30 phút.
- RLS/Chromium/211 test tại commit c4d93b9 đã PASS; commit mới cần chạy lại. Chưa merge, chưa migration production.

## Cloud account verification
- Dedicated CI job im1025-cloud-local uses Supabase CLI 2.75.0 in a throwaway directory, installs only the pilot migration and synthetic catalog, checks the URL is loopback before building. No paid staging instance or production database is touched.
- Test actual Auth, real PostgREST and RLS, two browser contexts for one account, another account, cloud cold offline and retry, two tabs. No production user data or credentials. Login/outbox tests use only synthetic users.
- This is not a full production migration regression or real physical phone test; logout with pending changes still needs separate validation. Do not merge until job and source gate pass.

## Pilot workload and logout gate
- Reopened the exact attached ZIP, source slides 4-9/4-10/4-14–4-20/4-24 and Quiz 08 p1; tightened terminology and added WBS tree/role hierarchy, a clearly labeled original RACI example. Retain IDs (pilot not yet released).
- Workload is calculated from NFC character count, selected estimated typing speed 120–300 chars/min, plus 8 sec per segment. No timer or automatic completion, all material remains accessible. User's actual pace still unmeasured.
- IM1025 pending outbox blocks logout instead of allowing loss. Other course logout behavior unchanged. Cloud test covers failed POST, guard, retry, logout and account switch, on local Supabase. Physical iOS/Android and live production not yet tested.

## Visual reading fix after production feedback
- Theory visuals fully available before typing, following SP1007, SP1037 and IM1019; theory retains the existing auto-advance behavior.
- Exercise stem and input table always visible before typing; solution numbers reveal by semantic checkpoints. Fixed reference axis based on sum of task durations, not final answer. Completed exercise stays on the same segment until explicit Continue, including replay. Progress still saved immediately; no schema/content-ID changes.
- Browser regression covers theory from empty input, data before typing, partial ES before EF, full Gantt held on screen until Continue, offline and original course routes.
