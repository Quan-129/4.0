# MỤC TIÊU 4.0 LMS — 0.1.0 / local development

Mã nguồn React + TypeScript + Vite dùng dữ liệu thật, giai đoạn đầu theo Master Spec v1.0. Không phải website production. Không có tài khoản online, đồng bộ server, admin publish hay backend đã chạy. Không đưa `private-source`, `local-content` hoặc build local lên website công khai. Dữ liệu offline chỉ dành cho thiết bị đang chạy bản local.

## Chạy trên Windows (PowerShell)

1. Giải nén ZIP. Mở terminal tại thư mục `lms` (nơi có package.json).
2. Cài Node.js 22 LTS. Cần internet cho lần cài npm đầu.
3. `npm install` (tạo package-lock; chưa thể tạo lockfile trong môi trường bàn giao).
4. `npm run dev` — mở URL localhost được Vite in ra (thường http://localhost:5173). Dùng để phát triển UI, chưa bật tải offline.
5. Để thử PWA: `npm run build:local` rồi `npm run preview` (thường http://localhost:4173). Mở bằng browser, chọn môn/ngày, bấm Tải ngày sau khi SW sẵn sàng. Kiểm tra offline trong DevTools và reload. Không dùng file://; localhost là secure context. Điện thoại cần một môi trường HTTPS riêng để test PWA; không publish build chứa dữ liệu riêng.
6. `npm test` chạy 4 kiểm thử logic Node và fixture. `npm run typecheck` sau khi cài dependency.

Dữ liệu 12 gói đã import vào `apps/web/public/local-content`; không cần Python để chạy lần đầu. Để nhập lại local, cài Python 3.11+ rồi `python -m pip install -r requirements.txt` và `python scripts/import_local.py`. `python scripts/verify_sources.py` kiểm parity và hash 12 ZIP ban đầu. Importer hiện rebuild fixture local toàn bộ; không phải CMS, không áp dụng cho production. Với ngày mới, đặt ZIP trong `private-source`, chạy import (NMAI ngày mới cần bổ sung mapping đã duyệt). Khi thay đổi fixture, backup tiến độ trước: version UUID gắn SHA nguồn. Không tự sửa câu hỏi hay đáp án gốc.

## Kiến trúc mã

- `apps/web/src/main.tsx`: app shell, catalog, classroom, offline, hồ sơ local.
- `domain.ts`: model, grading, page mapping, progress; `db.ts`: IndexedDB/Dexie, hash, download; `Reader.tsx`: PDF.js lazy, render một trang; `Quiz.tsx`: luyện tập và xem lại.
- `scripts/import_local.py`: adapter 5 dạng MCQ và NMAI; split PDF 2 trang, manifest, kiểm schema cơ bản, UUID ổn định.
- `scripts/prepare-sw.mjs`: precache app shell sau build, không đưa học liệu vào cache shell; IndexedDB lưu từng asset tải.
- `supabase/migrations/...`: SQL nền tảng 18 bảng, RLS đọc, default deny ghi, seed 6 môn, private buckets; chưa chạy trên Postgres. Không nhập credential vào frontend.
- `docs/MASTER_SPEC.md`: đặc tả gốc; `docs/STATUS.md`: đối chiếu phạm vi, kết quả test và blocker; `docs/import-report.json`: báo cáo nguồn.

## Triển khai tiếp theo (chưa thực hiện)

1. Tạo lockfile, build và kiểm UI + PWA trên máy thực; bổ sung text layer, accessibility, outbox.
2. Tạo Supabase staging, chạy migration bằng Supabase CLI, kiểm RLS với user A/B, cấu hình email verify/reset. Nối Auth UI, API catalog/manifest, private Storage, mutation RPC + push/pull idempotent. Không dùng service key trong browser.
3. Node import worker, staging job + admin publish/rollback, test xung đột và backup/restore.
4. Tạo GitHub private repo mới chỉ chứa code (gitignore đã loại học liệu). Không push toàn bộ ZIP bàn giao. Cloudflare Pages chỉ triển khai sau khi loại `local-content` và đã nối backend private; cấu hình root, build `npm ci && npm run build`, output `apps/web/dist` sau khi có lockfile. Không đưa bản build local lên Cloudflare. Chưa cấp quyền hoặc tạo tài nguyên cloud.
5. Chỉ release khi toàn bộ P0 ở Master Spec qua, gồm iPhone/Android thật và offline/reconnect.

## v0.2.0 additions
The sections above describe the original v0.1 local mode. The new cloud-mode candidate has Auth, account-scoped IndexedDB, outbox, server event SQL, catalog RPC and private storage. It is NOT deployed or full release. Read `docs/STATUS-v0.2.md` and `docs/DEPLOY_STAGING.md` before use. `npm run build:cloud` requires actual public Supabase config; `npm run build:local` remains local-only. In the full source package the seed SQL and 12 private ZIPs are included for operator use, never for GitHub/public static hosting. The code-only package intentionally excludes them, so source-fixture tests run only in the full local package. Both packages still require npm installation and real staging validation.

## v0.2.1 — Supabase staging project provisioned
The three migrations are applied to the dedicated Singapore Free project. See `docs/LIVE_BACKEND.md` for actual checks, local bootstrap and deployment steps. The database has six courses but no imported versions yet. Do not rerun existing migrations. Cloud frontend still not built/deployed; not production complete.

## v0.2.2 — Cloudflare Workers build
`npm run build` now builds cloud mode by default. `.env.cloud` contains only public browser configuration for the dedicated LMS Supabase project. Override via deployment environment if needed. `npm run build:local` is for private local content and must never be deployed. Workers build command: `npm run build`; deploy command: `npx wrangler deploy`; root `/`. Initial content upload, real-device testing and deployment verification remain pending.
