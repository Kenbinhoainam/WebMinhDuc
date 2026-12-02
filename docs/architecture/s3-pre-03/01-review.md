# 01 — Independent Architecture Review (`S3-PRE-03`)

**Status:** `IMPLEMENTATION_READY_PENDING_PO_APPROVAL` (candidate) · **Date:** `2026-12-02` (Asia/Bangkok) · **Reviewed:** [Draft PR #65](https://github.com/Kenbinhoainam/WebMinhDuc/pull/65) `docs/s3-pre-02-system-architecture@6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` (26 files) · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004) · Refs #62, #16, #63

## 1. Phạm vi và phương pháp

- Đọc toàn bộ 26 tài liệu S3-PRE-02 (25 tài liệu `00`–`24` + `WRITER-RECEIPT.md`), 14 ADR (`20`), 13 PO decision (`24`), review nội bộ (`23`), đối chiếu `docs/requirements/`, `docs/acceptance/`, `docs/decisions/decision-log.md`, `docs/operations/preview-first-policy.md`, `DEPLOYMENT-AUDIT.md`, `docs/releases/deployment-mapping.json`, mã prototype `src/` và workflow `.github/`.
- Ba reviewer read-only độc lập ngữ cảnh (backend/repo; data/API/flows; frontend/security/ops) — 107 phát hiện thô, gộp trùng thành **50 finding** ([02](./02-findings.md)).
- Xác minh phiên bản **trực tiếp** ngày `2026-12-02`: npm registry, Maven Central (kể cả POM BOM Spring Boot 4.2.0 và Spring Modulith 2.2.0), nodejs.org, Adoptium API, endoflife.date, Docker Hub, GitHub Advisory Database, tài liệu Spring Boot system requirements ([03a](./03a-frontend-dependencies.md), [03b](./03b-backend-dependencies.md)).
- Vòng lặp: REVIEW → FINDINGS → SIMPLIFY → REFINE → CONSISTENCY CHECK; tinh chỉnh ghi thành đặc tả candidate ([04](./04-refined-blueprint.md), [04a](./04a-critical-flows.md)) và ADR candidate ([05](./05-adr-candidates.md)). Không sửa tài liệu S3-PRE-02 (thuộc writer khác); bảng thay thế ở [04 §11](./04-refined-blueprint.md).

## 2. Kết luận

**Hướng công nghệ đúng và được giữ nguyên** (Astro + islands, React/Vite CMS, Spring Boot modular monolith, PostgreSQL, một VPS). **Lớp chiến thuật và vận hành bị thiết kế thừa** so với quy mô MinhDucWeb (2–5 ADMIN, ước tính 5k–15k lượt xem/tháng, < 50 req/phút đỉnh theo `15:L230`), và **các tài liệu mâu thuẫn nhau** ở những điểm mà agent triển khai buộc phải đoán. Sau tinh chỉnh, blueprint đủ chi tiết cho nhiều agent song song ở P0/P1 với dữ liệu tổng hợp.

| Trục | Đánh giá S3-PRE-02 | Sau S3-PRE-03 |
|---|---|---|
| System architecture | Đúng hướng; có 3 thành phần thừa (cache/purge, outbox, adapter Cloudflare) | Đơn giản hóa (§3) |
| Modular monolith / Spring Modulith | 10 module + chu trình phụ thuộc | 6 module, đồ thị không chu trình, rule owner |
| DDD / Bounded context | Áp tactical DDD cho cả module CRUD | DDD chỉ cho `leads`, `jobs`, `content` publish |
| Clean/Hexagonal | "Selective" không xác định | Port chỉ cho I/O ngoài tiến trình (3 port + Clock) |
| Repository | Đường dẫn contract, island, workspace mâu thuẫn | Một cây thư mục chuẩn |
| Design patterns | 37 mẫu, nhiều MUST không call site | Bảng 1 trang |
| Astro rendering | SSR + LRU + purge + 2 adapter | SSR không cache HTML + prerender, 1 adapter |
| CMS | Hợp lý, hơi dư thư viện | Bỏ TanStack Table/RHF ở P1 |
| Design system | AC "0 hex" + scoped CSS mâu thuẫn với giữ Live; baseline SHA lệch | Port nguyên văn, golden từ artifact phục vụ |
| Database | jsonb PII, HMAC phone, idempotency check-then-insert, append-only chứa PII | Cột có kiểu, `ON CONFLICT`, PII tách bảng xóa được |
| Transactions | Ranh giới intake không rõ | Trình tự ①②③ chuẩn |
| OpenAPI | Thiếu toàn bộ CMS leads API; không kiểm phía Java | Bề mặt P1 đầy đủ + conformance hai chiều |
| AuthN/AuthZ | Đúng hướng; CSRF 2 cơ chế; bootstrap admin thiếu | Một cơ chế; vòng đời ADMIN đầy đủ |
| Publishing / cache invalidation | Token preview 60 s; purge webhook | Preview qua origin CMS bằng phiên; không purge |
| Google Sheets | Tốt; hai chế độ chặn; dùng outbox | Một quy tắc; không outbox |
| Testing | 6 gate, 10 công cụ từ ngày đầu | Bộ tối thiểu theo wave |
| Deployment | 5 môi trường, Grafana, WAL PITR, Caddy rate limit không tồn tại, Caddyfile lỗi thứ tự | 4 môi trường, `pg_dump` + restic, Caddy đúng thứ tự |
| Migration | Wave đặt tên va chạm | P0–P5 chuẩn |
| AI-native governance | Hợp lý nhưng nặng | ≤3 scoped AGENTS, ma trận owner theo path |
| Versions | Flyway vượt BOM; tiền đề Java sai; Node maintenance | Baseline đã xác minh |

## 3. Thành phần được đơn giản hóa / loại bỏ

| Loại bỏ | Lý do | Thay bằng |
|---|---|---|
| Astro LRU response cache + `/internal/cache/purge` + HMAC + outbox purge + Caddy micro-cache | Tải ~1 req/phút; AC-06 được bảo đảm ở submit; Caddy core không có HTTP cache | SSR `no-cache`, asset immutable, prerender |
| Transactional outbox + Event Publication Registry + `@EventListener` | Không còn consumer sau khi bỏ purge; Sheets có state machine riêng | Audit đồng bộ; `@Scheduled` |
| `@astrojs/cloudflare` + `PublicDataProvider`/`PreviewSeedDataProvider` | Preview Cloudflare không chạy được CMS/API | Preview = staging cùng image |
| 4 module (`services`, `education`, `localization`, `media`) + `ai` | CRUD/nhập vào `content`/`leads` | 6 module |
| Bảng `lead_intake_key`, `phone_hmac` + pepper + rotation, `lead_private_data.fields` jsonb | Race, không bảo vệ thực, khó erasure | Cột trên `lead`, `phone_e164`, `lead_detail` |
| `content_revision` + `content_locale_pointer` + 5 trạng thái duyệt + preview token | Một role; prototype có mô hình đơn giản | `content_item` + `content_translation` (4 trạng thái) |
| Scheduler hết hạn job mỗi phút | Chỉ phục vụ purge | Tính lúc đọc + `FOR SHARE` |
| Prometheus/VictoriaMetrics/Grafana, WAL-G/pgBackRest | Vượt quy mô | Health + uptime check + heartbeat; `pg_dump` hàng giờ + restic |
| `logstash-logback-encoder`, MapStruct, SpotBugs, Checkstyle, NullAway, Semgrep, WireMock (P0–P3), TanStack Table, RHF (P1), Stylelint (P0), `eslint-plugin-boundaries` bắt buộc | Thừa hoặc chưa xác minh | Boot structured logging, explicit mapper, `no-restricted-imports` |
| Cursor pagination CMS, chính sách v2/Sunset | Danh sách nhỏ, UI cần tổng | Offset/limit + total |

## 4. Lỗi kiến trúc quan trọng đã phát hiện và xử lý (trích)

1. **Chu trình module** làm `ApplicationModules.verify()` thất bại ngay (S3R-ARC-01).
2. **Ba cơ chế async chồng nhau** và truy vấn claim outbox làm mất sự kiện sau crash (S3R-ARC-02).
3. **Thiếu consent** trên mọi form — blocker pháp lý dữ liệu thật (S3R-SEC-01).
4. **Flyway 13.13.0 vượt BOM Boot 4.2.0 (12.11.0)** + thiếu starter Boot 4 (S3R-DEP-01).
5. **Caddyfile không chặn `/internal/*`** do thứ tự directive (S3R-SEC-02).
6. **Thiếu API CMS cho leads** — không build được lát cắt F01 theo contract (S3R-API-02).
7. **Idempotency check-then-insert** → 500 khi song song (S3R-DATA-01).
8. **F03 nhận job chưa publish/nội bộ** (S3R-DATA-02).
9. **PII trong bảng append-only; erasure bỏ qua Sheets** (S3R-DATA-04).
10. **Không có bootstrap/recovery ADMIN** → nguy cơ seed credential vào repo public (S3R-DATA-03).
11. **Live baseline SHA lệch** giữa tài liệu và `deployment-mapping.json` (S3R-UI-01).
12. **Cổng PO sai**: VPS (`S3-PO-09`) và Sheets (`S3-PO-10`) chặn P0 dù local dev không cần (S3R-GOV-01).

## 5. Rủi ro còn lại

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Spring Boot `4.2.0` là bản `.0` (2 tuần tuổi) | Thấp–TB | Bootstrap dùng patch 4.2.x mới nhất; 4.1.x là fallback |
| Flyway 12.11 với PostgreSQL 18.7 chưa có bằng chứng chạy thật | TB | AC P0-05 bắt buộc migration sạch cảnh báo trên Testcontainers; fallback ADR override hoặc PG 17.12 |
| Node 26 / Java 25 với toàn bộ toolchain chưa chạy thử | Thấp | Smoke P0; fallback Node 24.23.0 / Java 21 |
| Ngữ nghĩa AC chỉ có nhãn công khai (bản đầy đủ private) | TB | Mọi quy tắc `DEFAULT` liệt kê để PO xác nhận ([04a](./04a-critical-flows.md), [06](./06-po-decisions.md)) |
| Public repo nếu PO chọn Option A | Cao | Gitleaks bắt buộc, push protection, không cấu hình nhạy cảm trong repo |
| Port i18n catalog (key là chuỗi tiếng Việt) chưa ước lượng | TB | Task riêng ở P2 |

## 6. Ràng buộc đã tuân thủ

Không code ứng dụng, không bootstrap, không cài dependency, không tạo DB, không provisioning, không deploy, không merge, không thay đổi Live, không tự phê duyệt ADR, chỉ ghi 12 path được phép trên nhánh `docs/s3-pre-03-readiness`. Không dữ liệu thật/secret; ví dụ dùng `example.com`, `DEMO-`, `+8490000000x`.
