# 23 — Independent Architecture Review Report (`S3-PRE-02`)

**Trạng thái:** `REVIEWED_AND_REFINED` · **Ngày:** `2026-12-02` (Asia/Bangkok)

## 1. Purpose

Tài liệu hóa toàn bộ kết quả phản biện độc lập (Independent Architecture Review & Cross-Document Consistency Audit) đối với bộ tài liệu **S3-PRE-02**, bao gồm danh sách phát hiện (`REV-A12-*`, `REV-A13-*`), phân tích đánh đổi khi xử lý xung đột và các chỉnh sửa đã áp dụng vào từng tài liệu.

## 2. Scope

Kiểm toán đọc-duy-nhất (read-only) toàn bộ 25 tệp khởi tạo (`WRITER-RECEIPT.md`, `00`–`22`, `24`) đối chiếu trực tiếp với `docs/requirements/master-requirements.md`, `docs/requirements/requirements-register.md`, `docs/acceptance/acceptance-baseline.md`, `docs/decisions/decision-log.md`, `package.json`, `scripts/governance/check-docs.py`, và mã nguồn `src/`.

## 3. Current State

### Tổ chức Reviewer & Trung thực về Model Routing

- **Kế hoạch ưu tiên từ PO:** A12 (`Claude Opus 5.5 Medium`) và A13 (`Claude Sonnet 5.5 Medium`).
- **Thực tế môi trường Antigravity:** Như đã khai báo tại [WRITER-RECEIPT.md](./WRITER-RECEIPT.md) và [00-executive-summary.md](./00-executive-summary.md), `invoke_subagent` không cung cấp model Anthropic Claude Opus/Sonnet 5.5; hai reviewer độc lập **A12** (`Independent Architecture and Security Reviewer`) và **A13** (`Consistency, Traceability and Testability Reviewer`) được khởi chạy dưới dạng 2 subagent `arch-reviewer` tách biệt hoàn toàn ngữ cảnh với nhóm tác giả (`W1`–`W5`), không có quyền ghi tệp (`EnableWriteTools: false`).
- **Hiệu lực phản biện:** Dù cùng họ model (`inherit` — Gemini 4 Neon High), việc tách ly ngữ cảnh read-only đã phát hiện tổng cộng **28 findings** (gồm **5 Critical**, **11 High**, **12 Medium** sau khi đối chiếu trùng lặp giữa A12 và A13).

## 4. Proposed Design

### 4.1. Vòng lặp Phản biện & Hoàn thiện (`RESEARCH → DESIGN → REVIEW → FINDINGS → REFINEMENT → FINAL`)

```mermaid
flowchart LR
    W1["Wave 1 & 2 (Docs 00..22, 24)"] --> R1["A12: Architecture & Security Review"]
    W1 --> R2["A13: Consistency & Traceability Review"]
    R1 --> F["Consolidated Findings (28 Items)"]
    R2 --> F
    F --> REF["Targeted Refinement Pass (W1..W5 + Orchestrator)"]
    REF --> GATE["Automated Link, Mermaid, Schema & Governance CI Verification"]
```

### 4.2. Tổng hợp Phát hiện & Xử lý (`REV-A12-01..15` & `REV-A13-01..13`)

| ID | Mức độ | Chủ đề phát hiện | Tài liệu ảnh hưởng | Hành động khắc phục đã áp dụng |
|---|---|---|---|---|
| `REV-A12-01` / `REV-A13-03` | **Critical** | Xung đột CMS Origin (`cms.<domain>` tách biệt vs `/admin/*` cùng origin Public) và URL locale `/zh-hans` vs `/zh` | `14`, `15`, `16`, `18` vs `00`, `05`, `10`, `11`, `24` | Chuẩn hóa hoàn toàn hai origin tách biệt: `minhducvina.vn` (Public Astro) và `cms.minhducvina.vn` (CMS SPA + same-origin `/api/v1/cms/**`, tắt CORS). Sửa `/zh-hans` → `/zh`, `/vi/tin-tuc` → `/news`, `/viec-lam` → `/jobs`. |
| `REV-A12-02` | **Critical** | `lead_f03_duplicate_group` mặc định `PENDING_REVIEW` ngay từ hồ sơ F03 đầu tiên (chặn mọi lần xuất Sheets); xóa PII bỏ sót `row_snapshot` & `phone_hmac` | `09`, `13` | Thêm `submission_count DEFAULT 1`, mặc định `NO_DUPLICATE`, chỉ chuyển `PENDING_REVIEW` và chặn xuất trên `ON CONFLICT` khi `count >= 2`; xóa PII đồng thời scrub `lead_export_item.row_snapshot` và ẩn danh `phone_hmac` khi cả nhóm bị xóa. |
| `REV-A12-03` | **Critical** | `lead_export_run` lỗi giữa chừng (`PARTIAL_FAILED`) có thể làm lần chạy sau bốc trùng hồ sơ `ELIGIBLE` | `09`, `13` | `TX2` chuyển trạng thái hồ sơ sang `EXPORT_IN_PROGRESS`; `TX1` Preflight chặn mở run mới nếu đang tồn tại run `FAILED`/`PARTIAL_FAILED` chưa giải quyết. |
| `REV-A12-04` / `REV-A13-02` | **Critical** | Vòng lặp phụ thuộc `leads <-> integration` phá vỡ `ApplicationModules.verify()`, và tên root package/10 module lệch nhau giữa các doc | `07`, `14`, `18`, `19` vs `01`, `03` | Tách `OutboxWriter` SPI vào `com.minhduc.web.shared.outbox` (hoặc Modulith domain event) để `leads` không import `integration`; thống nhất `com.minhduc.web` và đúng 10 module (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`). |
| `REV-A13-01` / `REV-A12-06` | **Critical** | Lệch schema `job_option` (`07` dùng EAV phá vỡ AC-05 cùng phương án vs `09` bảng rộng) và thiếu `skillLevel` / `scheduleCode` / `q` trong `09` & `10` | `07`, `09`, `10` | Thống nhất bảng rộng `job_option` (thêm `skill_level_code`), viết lại `JobSpecifications` trong `07` dùng **1 subquery `EXISTS` tương quan duy nhất** trên cùng dòng `JobOptionEntity`, bổ sung `skillLevelCode`, `scheduleCode`, `q` vào `10` `GET /public/jobs`. |
| `REV-A12-05` | **High** | Mâu thuẫn cơ chế cache HTML (Caddy vs Astro Node LRU), đường dẫn `/internal/cache/purge` vs `/_internal/purge`, và CSP `nonce` trong HTML được cache | `04`, `10`, `11`, `12`, `13`, `14`, `15` | Chốt trên VPS: **Astro Node (`@astrojs/node`) sở hữu SSR LRU cache**, Caddy làm TLS reverse-proxy pass-through `Cache-Control` (không cache kép HTML); thống nhất `POST http://public-web:4321/internal/cache/purge` (Caddy chặn `/internal/*` `403`); bỏ CSP nonce động trên HTML được cache, dùng `'self'` + SHA-256 script hashes. |
| `REV-A12-07` | **High** | Lỗi thứ tự khóa ngoại `lead_intake_key.lead_id NOT NULL` trước khi insert `lead`, và thiếu so sánh `payload_sha256` (`409`) trong `08` | `08`, `09`, `13` | Dùng `pg_advisory_xact_lock` theo `(form_code, key_hash)` hoặc cho phép `lead_id` nullable khi `IN_PROGRESS`; bổ sung kiểm tra `payload_sha256` trước khi replay/trả `409`. |
| `REV-A12-08` | **High** | Nguy cơ bot làm phình bảng `SPRING_SESSION` trước khi login & lệch endpoint auth (`/api/v1/auth/**` vs `/cms/session`) | `05`, `10`, `11`, `13` | Thống nhất `/api/v1/cms/session` và `/api/v1/cms/session/mfa`; pre-login dùng kiểm `Origin` + `Sec-Fetch-Site` + `CookieCsrfTokenRepository` / rate limit (không cấp `SPRING_SESSION` DB row cho khách ẩn danh), chuyển sang `HttpSessionCsrfTokenRepository` + session rotation sau khi đăng nhập bước 1 & MFA. |
| `REV-A12-09` | **High** | Draft Preview `/_preview` trên `minhducvina.vn` không đọc được cookie `__Host-mdv_admin` của `cms.<domain>` và thiếu endpoint cấp token | `04`, `05`, `10`, `13` | Bổ sung `POST /api/v1/cms/content/{id}/preview-token` (token opaque một lần 60 giây) và `GET /internal/preview/{kind}/{id}?token=...` để Astro SSR xác thực an toàn (`private, no-store`, `noindex`). |
| `REV-A12-10` | **High** | `BaseLayout.astro` gắn 3 React Islands trên mọi trang tĩnh (vi phạm Zero-JS) + chứa `NewsletterModalIsland` ngoài scope `MDV2-REQ-01` | `04`, `20` | Chuyển `HeaderControls`, `SupportTools`, `AnimatedMetric` sang progressive vanilla `<script>` (< 2 KB), chỉ giữ React 19 Islands cho Jobs filter, Forms F01–F06 và SavedJobs; bỏ `NewsletterModal` khỏi MVP; cấm `<ClientRouter />`. |
| `REV-A12-11` | **High** | Mâu thuẫn luồng upload 1 bước vs 2 bước, `ATOMIC_MOVE` lỗi `EXDEV` qua 2 Docker volume tách biệt, và ClamAV `freshclam` OOM/timeout | `08`, `10`, `11`, `13`, `15` | Thống nhất 1 bước `multipart/form-data`; đặt `multipart.location`, `quarantine/` và `private-storage/` trên **cùng 1 POSIX mount** và move trước khi DB commit (kèm rollback cleanup); đặt `ConcurrentDatabaseReload no` cho `clamd`, timeout scan `15s`. |
| `REV-A12-12` | **High** | Cloudflare Preview thiếu backend API khi SSR & gộp `apps/cms` vào subpath của `public-web` | `04`, `15` | Thêm `PublicDataProvider` (`HttpApiDataProvider` vs `PreviewSeedDataProvider`), triển khai `apps/cms` Preview trên Cloudflare Pages project riêng, no-op `/internal/cache/purge` khi build `cloudflare`. |
| `REV-A13-04` | **High** | Lệch số lượng `S3-PO-01..12` vs `13` và trạng thái `Issue #63` (`PO-R2-01..03` / `PO-MEDIA-01..02`) giữa `11`, `22`, `24` | `00`, `11`, `22`, `24` | Thống nhất `S3-PO-01..13` (12 quyết định PO + 1 ủy quyền thực thi), tách rõ chỉ thị di chuyển Drive khẩn đã duyệt vs chi tiết retention/bot/quyền thương mại chờ chốt trong batch/P2; đặt `S3-PO-11` về trước UAT MVP. |
| `REV-A13-05` / `REV-A12-15` | **High / Med** | 4 broken relative links (`../production/2026-11-30/*.md` chưa merge vào `main` và `../../architecture/architecture-status.md` trong `07`), lỗi Mermaid `19` L121 (`x-- ... --x`) | `00`, `07`, `19`, `20`, `24` | Thay 3 link P-ARCH bằng URL GitHub cố định `14117ec5`, sửa `07` thành `../architecture-status.md`, sửa Mermaid `19` thành `Pub -.->|"CẤM IMPORT CHÉO"| Cms`. |
| `REV-A13-06` | **High** | Xung đột mã HTTP `409` vs `422` khi F03 nộp vào tin đã đóng (`AC-06`) | `01`, `04`, `07`, `09`, `10`, `13`, `14` | Thống nhất HTTP `422 Unprocessable Entity` (`code: "JOB_CLOSED"`), giữ `409` cho `Idempotency-Key` payload mismatch. |
| `REV-A13-07` / `REV-A12-13` | **High / Med** | Lệch tên bảng/cột DB (`job` vs `job_posting`, `outbox_event` status/keys, `usage_status` vs `rightsStatus`, `ETag: "v12"` vs `"rev-12"`, `428` missing `If-Match`) | `05`, `07`, `08`, `09`, `17`, `21` | Lấy `09` làm chuẩn DDL duy nhất (bổ sung `idempotency_key` vào `outbox_event` và `'STALE'`/`is_stale_from_vi` cho translation), đồng bộ `ETag: "v{lock_version}"` và `@RequestHeader(required = false)` -> `428`. |
| `REV-A13-09` | **High / Med** | Phát sinh tên package/app chưa duyệt (`packages/i18n-shared`, `i18n-core`, `shared-schemas`, `apps/cms-web`, `apps/api`) | `04`, `05`, `08`, `10`, `18`, `19` | Khóa chặt cấu trúc `03`: đúng 3 shared packages (`design-tokens`, `form-validation`, `api-client`) và 3 apps (`public-web`, `cms`, `backend`). |
| `REV-A12-14` / `REV-A13-10` | **Medium** | Thiếu `flyway-database-postgresql` và ~10 thư viện đang dùng trong `16`; dư thừa `ObservableSheetsExportDecorator` & `Resilience4j` ở MVP; lệch `jOOQ` vs `JdbcClient` | `03`, `08`, `09`, `11`, `15`, `16` | Bổ sung đủ thư viện đã xác minh version 2026-12-02 vào `16` (`flyway-database-postgresql:13.13.0`, `tika-core:4.2.0`, `bucket4j_jdk17-core:8.23.0`, `bcprov-jdk18on:1.87`, `google-api-services-sheets:v4-rev20261109-2.9.2`, `logstash-logback-encoder:9.0`, `jspecify:1.0.1`, `spotless`, `spotbugs`, `eslint-plugin-boundaries`, `stylelint`, `@stoplight/spectral-cli`); bỏ Decorator & Resilience4j khỏi MVP; đổi `jOOQ` → `JdbcClient`; phẳng hóa `services`/`education`. |
| `REV-A13-12` | **Medium** | Chuẩn hóa SĐT VN (`\D` vs `84...` vs E.164 `+84...`) và phạm vi chặn Google Sheets khi trùng F03 | `01`, `09`, `13`, `17`, `24` | Thống nhất E.164 `+84` + 9 chữ số trước khi băm `phone_hmac` (ghi chú rõ khác biệt so với `src/admin-demo-data.ts`); hỗ trợ chặn theo tab `F03` khớp `S3-PO-05`. |
| `REV-A13-13` | **Medium** | Fallback SEO (`04` vs `S3-ADR-013`), `/testimonials` redirect & `[...locale]` allowlist | `04`, `17` | Cập nhật `04` bắt buộc `noindex, follow`, `canonical` → `vi`, loại khỏi `hreflang`/`sitemap`, thêm allowlist `(en|zh|ko|ja)` trong `middleware.ts`, ghi chú `/testimonials` → `/partners` `301` là cải tiến SEO có chủ đích. |

### 4.3. Hạng mục được Xác nhận Đạt chuẩn (Verified Clean)

- Cấu trúc chuẩn 10 mục trên toàn bộ tài liệu Blueprint (`00`–`24`).
- Loại bỏ hoàn toàn Flagship R4 (`src/flagshipvisual.css`) khỏi design system và visual baseline; giữ vững Live (`prototype@994141da`, publish `4485f93b`).
- Cô lập và lên kế hoạch dọn sạch `public/mirror/www.hr2b.com/**`.
- Không lộ PII, secret, token hay dữ liệu khách hàng chưa được cấp phép; bảo toàn ranh giới `Issue #63` và không tự ý mở khóa Production Implementation Gate.

## 5. Alternatives

Không sửa lại tài liệu sau review và chỉ đính kèm danh sách lưu ý cho người code tự xử lý. Phương án này bị loại vì sẽ khiến các AI Agent triển khai song song gặp lỗi biên dịch, gãy `ApplicationModules.verify()` hoặc xung đột hợp đồng ngay từ Wave P0.

## 6. Trade-offs

Thực hiện vòng chỉnh sửa đồng loạt trên cả 5 nhóm tác giả (`W1`–`W5` + Orchestrator) mất thêm một lượt kiểm chứng chéo, nhưng loại bỏ toàn bộ 5 lỗi Critical và 11 lỗi High trước khi trình PO duyệt batch `S3-PO-01..13`.

## 7. Risks

- **Giới hạn đồng nhất model:** Như đã nêu ở §3, hai reviewer chạy trên cùng nền tảng model điều phối do giới hạn runtime Antigravity; khuyến nghị PO nếu muốn phản biện chéo đa nhà cung cấp (cross-vendor với Claude Opus) có thể chạy thêm một lượt đọc nhanh trước hoặc song song với PO review trên Draft PR.
- **Rủi ro trôi đồng bộ về sau:** Khi code Wave P0–P4, nếu chỉ sửa code mà không cập nhật `contracts/openapi/openapi.yaml` và `09`/`10`, kiến trúc sẽ bị lệch. Giảm thiểu bằng cổng CI (`check-docs.py`, `openapi-typescript`, `ArchUnit`, `ApplicationModules.verify()`).

## 8. Implementation Guidance

Mọi tài liệu trong `docs/architecture/s3-pre-02/` sau vòng refinement này đã sẵn sàng làm đầu vào cho PO Decision Gate (`S3-PO-01..13`). Trước khi bắt đầu Wave P0, Integrator kiểm tra lại remote SHA của Draft PR S3-PRE-02 làm `Spec Baseline SHA`.

## 9. Acceptance Criteria

- 100% Critical (5/5) và High (11/11) findings được khắc phục trực tiếp trong các tệp nguồn liên quan.
- Toàn bộ 26 tệp (`WRITER-RECEIPT.md` + `00`–`24`) vượt qua kiểm tra tự động: đủ 10 section, 0 link gãy, Mermaid hợp lệ, 0 PII/secret, `check-docs.py` exit `0`.

## 10. References

- [WRITER-RECEIPT.md](./WRITER-RECEIPT.md)
- [00-executive-summary.md](./00-executive-summary.md)
- [20-adr-register.md](./20-adr-register.md)
- [24-po-decision-register.md](./24-po-decision-register.md)
