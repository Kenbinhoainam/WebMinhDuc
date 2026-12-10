# Mandatory Preview-First Development Policy (`PO Decision — 29/11/2026`, Superseded for Official Prototype Releases from `07/12/2026`)

> [!IMPORTANT]
> **Active PO Policy Update (`07/12/2026` onward — Direct Official Prototype Release):**
> Since `2026-12-07`, Project Owner (`Kenbinhoainam`) authorized **Direct Official Prototype Release** via GitHub Actions `github-pages` (`release-and-rollback.yml`) without requiring a separate external Cloudflare Pages / Vercel / secondary-repo Preview deployment before PO acceptance (`BLOCKED_PREVIEW_CREDENTIALS` is no longer a release blocker). When a PR triggers Cloudflare Workers ephemeral preview (`Workers Builds: webminhduc`), that preview URL serves as an optional visual review aid alongside local/CI evidence.
> **Manual Live Gate Remains Strictly Enforced:** Zero automatic Live deployments from PR merge, PR close, Issue close, `pages:prepare`, or `main` pushes.

- **Authority:** Project Owner Official Decisions (`29/11/2026` Preview-First; `07/12/2026` & `09/12/2026` Direct Official Prototype Release) · **Repository:** `Kenbinhoainam/WebMinhDuc` · **Trackers:** [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40), [Issue #8](https://github.com/Kenbinhoainam/WebMinhDuc/issues/8).
- **Scope:** Áp dụng cho **mọi Wave** (`W1 Foundation`, `W2 Parallel Modules`, `W3 Integration`, `W4 Independent QA`, `W5 Final Candidate`) và mọi vòng sửa lỗi/cải tiến sau này.

## 1. Chính sách hai môi trường (`PREVIEW` vs `LIVE`)

| Thuộc tính | `PREVIEW` (Ephemeral PR Preview / Pre-Release Verification) | `LIVE` (Chỉ cập nhật khi PO phê duyệt phát hành) |
|---|---|---|
| **URL** | Ephemeral PR preview (`*.workers.dev` via `Workers Builds: webminhduc`, nếu cấu hình) + CI artifact `pages-dist.tar` | `https://kenbinhoainam.github.io/WebMinhDuc/` (GitHub Actions `github-pages` environment từ `07/12/2026`) |
| **Cơ chế cập nhật** | Tự động qua `.github/workflows/ci-preview-gate.yml` (và `Workers Builds: webminhduc` trên PR; `.github/workflows/preview-deploy.yml` giữ làm tùy chọn nếu cấu hình platform secrets) | **Thủ công 100%** qua `.github/workflows/release-and-rollback.yml` (`workflow_dispatch` từ `release/cms-v5-1-official-prototype` hoặc `refine/pub-v6-strict-reference-conformance` + `po_approval_url` trên `Kenbinhoainam/WebMinhDuc` + `github-pages` environment) |
| **Phạm vi nội dung** | Toàn bộ Public Prototype + CMS tích lũy hợp lệ (không hiển thị lẻ từng phần) | Đúng `source_sha` & `expected_artifact_sha256` (inner `pages-dist.tar` SHA-256) đã được PO duyệt |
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
- **Trạng thái hiện hành (`07/12/2026+`):** Đã chuyển sang **Direct Official Prototype Release** qua GitHub Actions `github-pages` + tùy chọn ephemeral PR preview trên Cloudflare Workers; không yêu cầu cấu hình `CLOUDFLARE_API_TOKEN` / `VERCEL_TOKEN` riêng mới được trình duyệt PO.

## 4. Quy trình PO Review, Phát hành & Rollback

1. **Tự động build & CI Verification:** Candidate tích hợp phải PASS `.github/workflows/ci-preview-gate.yml` (bao gồm build Pages `/WebMinhDuc/`, Workers `/`, scan artifact, rollback baseline check, và PR-level `CodeQL` = `success`) và ghi nhận exact `source_sha` + inner deterministic Ubuntu `pages-dist.tar` SHA-256.
2. **PO trực tiếp kiểm tra:** PO xem Ephemeral Preview (`*.workers.dev` nếu có), bộ ảnh đối chiếu hoặc PR evidence. Không cần chạy local.
3. **Phê duyệt phát hành (chỉ khi PO muốn cập nhật Live):** Account `Kenbinhoainam` đăng bình luận/review plain-text (KHÔNG đặt trong fenced code block hoặc blockquote `>`) trên Issue hoặc PR thuộc **`Kenbinhoainam/WebMinhDuc`** (ví dụ `PR #84` hoặc `Issue #40`; private `MinhDucWeb-Platform#28` KHÔNG hợp lệ với `verify-po-approval.mjs`) theo đúng 5 dòng chuẩn:
   `PO_DECISION: APPROVED` / `ACTION: release` (hoặc `rollback`) / `TARGET: official-github-pages` / `SOURCE_SHA: <40-char-sha>` / `ARTIFACT_SHA256: <64-char-pages-dist-tar-sha256>`.
4. **Release / Rollback thủ công:** Chạy `.github/workflows/release-and-rollback.yml` (`workflow_dispatch`) từ nhánh được ủy quyền trong `github-pages` environment (`release/cms-v5-1-official-prototype` hoặc `refine/pub-v6-strict-reference-conformance`; **TUYỆT ĐỐI KHÔNG** dispatch từ `main` hay feature branch chưa nằm trong `github-pages` branch policy) với đủ 5 inputs thực tế:
   - `action` (`release` | `rollback`)
   - `source_sha` (40-char lowercase hex commit SHA)
   - `expected_artifact_sha256` (64-char inner `pages-dist.tar` SHA-256, không dùng outer ZIP digest)
   - `po_approval_url` (exact `https://github.com/Kenbinhoainam/WebMinhDuc/(issues|pull)/<n>#(issuecomment|pullrequestreview)-<id>`)
   - `reason` (3–240 ký tự an toàn)
5. **Quy tắc tương đương khi rebuild:** Nếu hosting profile giữa Preview và Live khác origin/base path buộc phải rebuild, phải chạy lại toàn bộ CI + hydration + SEO + browser smoke trên artifact build lại và ghi rõ biên bản tương đương trước khi release.

## 5. Definition of Done

Một thay đổi ảnh hưởng mã ứng dụng/UI/nội dung/chức năng chỉ được coi là hoàn tất bàn giao khi có đủ:
1. Full remote commit SHA đã xác minh (pushed & read-back).
2. Kết quả CI, PR-level CodeQL & QA độc lập trung thực (nêu rõ PASS/FAIL/BLOCKED/NOT_RUN).
3. Bằng chứng artifact (`pages-dist.tar` SHA-256, outer artifact ZIP digest/ID, Workers ephemeral preview URL nếu có, và rollback baseline đã xác minh) sẵn sàng cho PO đánh giá.

Xem thêm: [Deployment Mapping](../releases/deployment-mapping.json) · [Candidate History](../releases/candidate-history.json) · [CI & QA Guide](ci-and-qa.md) · [Pages Migration Plan](pages-migration-plan.md).
