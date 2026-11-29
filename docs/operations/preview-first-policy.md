# Mandatory Preview-First Development Policy (`PO Decision — 29/11/2026`)

- **Authority:** Project Owner Official Decision (29/11/2026) · **Repository:** `Kenbinhoainam/WebMinhDuc` · **Trackers:** [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40), [Issue #8](https://github.com/Kenbinhoainam/WebMinhDuc/issues/8).
- **Scope:** Áp dụng bắt buộc cho **mọi Wave** (`W1 Foundation`, `W2 Parallel Modules`, `W3 Integration`, `W4 Independent QA`, `W5 Final Candidate`) và mọi vòng sửa lỗi/cải tiến sau này.

## 1. Chính sách hai môi trường (`PREVIEW` vs `LIVE`)

| Thuộc tính | `PREVIEW` (Bắt buộc trước mọi phê duyệt) | `LIVE` (Chỉ cập nhật khi PO phê duyệt phát hành) |
|---|---|---|
| **URL** | 1 URL Preview cố định + snapshot bất biến theo từng commit (`PENDING_PO_PLATFORM_CONFIG`) | `https://kenbinhoainam.github.io/WebMinhDuc/` (`prototype:/` legacy Pages, **UNCHANGED**) |
| **Cơ chế cập nhật** | Tự động qua `.github/workflows/preview-deploy.yml` sau khi candidate tích hợp PASS `.github/workflows/ci-preview-gate.yml` | **Thủ công 100%** qua `.github/workflows/release-and-rollback.yml` (`workflow_dispatch` + `po_approval_url` + protected `github-pages` environment) |
| **Phạm vi nội dung** | Toàn bộ Public Prototype + CMS tích lũy hợp lệ (không hiển thị lẻ từng phần) | Đúng `source_sha` & `artifact_sha256` đã được PO duyệt trên Preview |
| **Thông tin kiểm tra** | Hiển thị `version`, `commit_sha`, `build_timestamp` tại khu vực kiểm tra riêng (footer/diagnostic drawer hoặc `/admin-demo` metadata bar), không làm giảm thẩm mỹ UI | Không tự động phát hành từ feature branch, PR merge, PR close hoặc Issue close |
| **Dữ liệu & SEO** | Dữ liệu DEMO, `noindex, nofollow`, 0 PII/secrets, đủ 5 ngôn ngữ & responsive `320..1920px` | Giữ `noindex` (prototype), có lịch sử release & cơ chế rollback nguyên bản |

## 2. Đánh giá nền tảng Preview (Platform Evaluation Matrix)

| Tiêu chí | Cloudflare Pages (**Khuyến nghị #1**) | Vercel (Lựa chọn #2) | GitHub Pages Preview Repo riêng (Lựa chọn #3) | ChatGPT Sites (Không khuyến nghị) |
|---|---|---|---|---|
| **GitHub Integration & Auto-update** | Rất tốt (native GitHub + `wrangler`/Actions) | Rất tốt (native GitHub + Actions) | Khá (qua Actions + PAT/deploy key sang repo thứ 2) | Kém (phụ thuộc thủ công/OpenAI) |
| **URL cố định + Snapshot theo commit** | Có (1 URL ổn định + immutable `<hash>.<project>.pages.dev`) | Có (1 URL ổn định + immutable deployment URL) | 1 URL ổn định (snapshot cũ khó xem song song) | Phụ thuộc nền tảng AI |
| **Chi phí & Giới hạn** | Free tier hào phóng (bandwidth không giới hạn, 500 builds/tháng, cho phép tổ chức/dự án thương mại) | Hobby free cho cá nhân; tổ chức/thương mại cần Pro (~$20/seat/tháng) | Free (public repo), cần repo riêng vì 1 repo GitHub chỉ có 1 Pages site | Phụ thuộc gói ChatGPT |
| **Độc lập AI Provider** | Hoàn toàn độc lập | Hoàn toàn độc lập | Hoàn toàn độc lập | **Phụ thuộc OpenAI** |
| **Base path / SPA routing** | Hỗ trợ tốt root `/` hoặc subpath `/WebMinhDuc/` + `_redirects` | Hỗ trợ tốt root `/` hoặc subpath + `vercel.json` | Bắt buộc subpath `/<repo-name>/` (cần khớp `VITE_BASE_PATH`) | Khó kiểm soát CI/checksum |
| **Trạng thái hiện tại trong repo** | Chưa có `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` | Chưa có `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` | Chưa được PO chỉ định repo đích & `PREVIEW_REPO_TOKEN` | Không khả dụng trong CI GitHub |

- **Khuyến nghị kỹ thuật gửi PO:** Chọn **Cloudflare Pages** (ưu tiên 1 — miễn phí, độc lập AI provider, bandwidth không giới hạn, hỗ trợ cả URL Preview cố định lẫn snapshot bất biến theo từng commit) hoặc **Vercel** (ưu tiên 2 nếu PO đã có tài khoản Vercel sẵn).

## 3. Bản Preview đầu tiên (First Preview Candidate)

- **Source SHA:** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (CMS H2 Round 2 PASS 16/16 AC, 30/30 subcases, 5/5 demo; 0 source drift so với PR `#39` HEAD `555dc618`).
- **Isolated Clean Build Verification (29/11/2026):** `npm ci && npm run build` PASS (client + SSR + 5-locale prerender + `/admin-demo`).
- **Deterministic Artifact SHA-256 (`dist/`):** `9bc5355db1095a5cee60ede59a67e2fc4cefd271a7131272a182c401d4f33fae`.
- **Trạng thái publish Preview:** `BLOCKED_PREVIEW_CREDENTIALS` (đã sẵn sàng workflow & artifact, chỉ chờ PO chọn nền tảng và nạp secrets/project ID).

## 4. Quy trình PO Review, Phát hành & Rollback

1. **Tự động build & Preview:** Khi candidate tích hợp đạt `.github/workflows/ci-preview-gate.yml`, `.github/workflows/preview-deploy.yml` deploy bản mới lên Preview URL và ghi nhận `source_sha`, `artifact_sha256`, `deployment_revision`, `preview_url`.
2. **PO trực tiếp trải nghiệm trên Preview:** PO mở Preview URL trên mobile/tablet/desktop/wide, kiểm tra 5 ngôn ngữ, đối chiếu `version` / `commit SHA` / `build time` tại khu vực kiểm tra riêng. Không cần chạy local.
3. **Phê duyệt phát hành (chỉ khi PO muốn cập nhật Live):** PO ghi comment phê duyệt trên Issue `#40` (hoặc release Issue) với đúng `source_sha` và `artifact_sha256`.
4. **Release / Rollback thủ công:** Chạy `.github/workflows/release-and-rollback.yml` (`workflow_dispatch`) với `action=release` (hoặc `rollback`), nhập `source_sha`, `artifact_sha256`, `po_approval_url`. Workflow xác minh khớp checksum và yêu cầu approval trên protected `github-pages` environment trước khi cập nhật Live.
5. **Quy tắc tương đương khi rebuild:** Nếu hosting profile giữa Preview và Live khác origin/base path buộc phải rebuild, phải chạy lại toàn bộ CI + hydration + SEO + browser smoke trên artifact build lại và ghi rõ biên bản tương đương trước khi release.

## 5. Definition of Done (Áp dụng từ 29/11/2026)

Một thay đổi ảnh hưởng mã ứng dụng/UI/nội dung/chức năng chỉ được coi là hoàn tất bàn giao khi có đủ:
1. Full remote commit SHA đã xác minh (pushed & read-back).
2. Kết quả CI & QA độc lập trung thực (nêu rõ PASS/FAIL/BLOCKED/NOT_RUN).
3. **Preview Evidence** (`preview_url` + `deployment_revision` + `artifact_sha256`) **HOẶC** khai báo blocker minh bạch (`BLOCKED_PREVIEW_CREDENTIALS` / `BLOCKED_PREVIEW_CONFIG`) nếu quyền publish Preview chưa được cấu hình.

Xem thêm: [Deployment Mapping](../releases/deployment-mapping.json) · [Candidate History](../releases/candidate-history.json) · [CI & QA Guide](ci-and-qa.md) · [Pages Migration Plan](pages-migration-plan.md).
