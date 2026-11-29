# Preview Release Candidate, PO Approval Checklist & Release/Rollback Plan

- **Candidate ID:** `CAND-20261129-CMS-H2-BASELINE`
- **Exact Source SHA:** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (PR `#39` remote HEAD `555dc6184a8632aae49e881c04378362e5e78f2b` chỉ thêm 1 file tài liệu, 0 source drift).
- **Deterministic Build Artifact SHA-256 (`dist/`):** `9bc5355db1095a5cee60ede59a67e2fc4cefd271a7131272a182c401d4f33fae` (verified clean build from source `npm ci && npm run build`, client + SSR + 5-locale prerender + `/admin-demo`).
- **QA Evidence:** H2 Round 2 PASS (`16/16 AC`, `30/30 subcases`, `5/5 demo`, `FND-H2-01` & `FND-H2-02` CLOSED — [H2 Report](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md) · [CI #46245244759](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46245244759)).
- **Live Website (UNCHANGED):** `https://kenbinhoainam.github.io/WebMinhDuc/` (`prototype@19ac2b365f2264399fde4312639127b8de80736f`, `gh-pages@cbce772deaa9f73988d76ce7c1c0a89bc7b5c77b`).
- **External Preview URL Status:** **`BLOCKED — PREVIEW_OR_INTEGRATION_REQUIRED`** (`BLOCKED_PREVIEW_CREDENTIALS`).

## 1. Deployment Mapping & Preview Blocker

Tham chiếu cấu hình chi tiết tại PR `#45` (`docs/releases/deployment-mapping.json`, `docs/releases/candidate-history.json`, `docs/operations/preview-first-policy.md`, `.github/workflows/preview-deploy.yml`):

- **Nguyên nhân chưa có Preview URL trực tuyến:** GitHub Actions Secrets hiện trống (`gh secret list` = 0 secrets); chưa có tài khoản/project Cloudflare Pages hoặc Vercel được kết nối và chưa có Preview GitHub repo riêng được PO cấp quyền.
- **Thao tác duy nhất PO cần làm để bật Preview URL ngay lập tức (khuyến nghị Cloudflare Pages):**
  1. Tạo project Cloudflare Pages (miễn phí, độc lập AI provider) hoặc chọn Vercel.
  2. Nạp vào **GitHub Repository Settings → Secrets and variables → Actions**:
     - Nếu chọn **Cloudflare Pages**: Secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` và Variable `CLOUDFLARE_PAGES_PROJECT`.
     - Nếu chọn **Vercel**: Secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
  3. Chạy workflow `.github/workflows/preview-deploy.yml` với `source_sha=7c02dbb4a60d8b1557a82680e183cdb52b43526f` → nhận Preview URL cố định + snapshot revision mà **không động tới Live**.

## 2. PO Approval Checklist (Tất cả hiện ở `PENDING` — KHÔNG tự đánh `APPROVED`)

PO đánh dấu `APPROVED`, `CHANGE_REQUESTED` hoặc `REJECTED` cho từng nhóm hoặc toàn bộ Candidate `7c02dbb4`:

- [ ] **Nhóm 1–2 (`CHG-01..04`):** Design System 16px, icon `lucide-react`, badge logo header, pháp nhân/MST `2400877085`/email mới.
- [ ] **Nhóm 3–4 (`CHG-05..07`):** Hero scroll-pause/pills/navy backdrop, dải hỗ trợ B2C trang chủ, 4 lãnh đạo + ảnh Drive `/about-us`.
- [ ] **Nhóm 5–9 (`CHG-08..13`):** Bảng so sánh B2B `/services`, B2C `/jobs`, đồng bộ đóng/mở Jobs & F06, adapter `/news`, địa chỉ/Maps `/contact`.
- [ ] **Nhóm 10 (`CHG-14..15`):** 5 đối tác thẻ trắng đồng nhất + Media Picker whitelist 25 ảnh (0 HR2B).
- [ ] **Nhóm 11–12 (`CHG-16..20`):** Toàn bộ CMS Demo v1.0.1 (`/admin-demo`: Editorial, Media, Translations, Jobs/Admissions, Lead Queues + CSV, Mock AI 4 kênh, Reset Demo).
- [ ] **Nhóm 13–17 (`CHG-21..25`):** 5 ngôn ngữ + fallback, responsive 320px/142 ca, sửa `0+` counter, hydration 26/26 + sửa hậu tố SEO (`FND-H2-02`) + banner ADMIN (`FND-H2-01`).
- [ ] **Quyết định tổng thể của PO cho Candidate `7c02dbb4`:** `PENDING` (`APPROVED_FOR_LIVE_RELEASE` / `CHANGE_REQUESTED` / `KEEP_PREVIEW_ONLY`).

## 3. Release & Rollback Plan (Chỉ thực thi sau khi PO phê duyệt)

- **Release:** Sau khi PO trải nghiệm Preview URL và ghi comment phê duyệt kèm `source_sha=7c02dbb4a60d8b1557a82680e183cdb52b43526f` và `artifact_sha256=9bc5355db1095a5cee60ede59a67e2fc4cefd271a7131272a182c401d4f33fae`, kích hoạt thủ công `.github/workflows/release-and-rollback.yml` (`action=release`) sau khi chuyển Pages source sang GitHub Actions (theo `docs/operations/pages-migration-plan.md`).
- **Rollback:** Khôi phục về bản Live trước đó `prototype@19ac2b365f2264399fde4312639127b8de80736f` (Deployment ID `8123972756`, Pages HTML SHA-256 `420d290219fd875d08778dccb907be210c15bd2d1574b7847cf4ea9f185d42e7`) qua `action=rollback` hoặc giữ nguyên nhánh `prototype@19ac2b36` chưa hề bị ghi đè.
