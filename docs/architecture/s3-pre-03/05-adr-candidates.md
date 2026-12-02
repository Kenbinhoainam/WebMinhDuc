# 05 — Final ADR Candidate Register (`S3-PRE-03`)

**Status:** `PROPOSED — NOT APPROVED` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

Không ADR nào được tự phê duyệt. Bảng dưới là trạng thái **đề xuất** sau review cho `S3-ADR-001..014` (từ [20-adr-register.md](../s3-pre-02/20-adr-register.md)) và các ADR candidate mới `S3-ADR-015..024`. Khi PO duyệt `S3-PO-01`, Integrator chép ADR được duyệt sang `docs/adr/` của repo production.

## 1. Trạng thái S3-ADR-001..014

| ADR | Đề xuất | Thay đổi |
|---|---|---|
| S3-ADR-001 Runtime pins & monorepo | **AMEND** → S3-ADR-015 | Node 26 LTS, Java 25 LTS, TS 6.0.3, pnpm 12.25.1 cài bằng npm; workspace có `tests/e2e` |
| S3-ADR-002 Astro Hybrid + LRU + purge | **AMEND** → S3-ADR-018, S3-ADR-019 | Giữ Astro SSR + islands; bỏ LRU/purge; một adapter Node |
| S3-ADR-003 CMS React/Vite origin riêng | **ACCEPT with amendments** | Bỏ TanStack Table/RHF khỏi P1; `react-router` 7.18.7 |
| S3-ADR-004 Modular monolith 10 module | **AMEND** → S3-ADR-016 | 6 module + shared kernel |
| S3-ADR-005 CSS tokens, không ui-primitives | **ACCEPT with amendments** | Port CSS Live nguyên văn trước, refactor sau parity (S3-ADR-022) |
| S3-ADR-006 OpenAPI contract-first | **ACCEPT with amendments** → S3-ADR-021 | Thêm conformance phía Java, error catalog |
| S3-ADR-007 PG 18.7, Flyway 13.13, UUIDv7, JSONB | **AMEND** | Flyway theo BOM (12.11.0); PII lead dạng cột có kiểu; JSONB chỉ cho nội dung bản dịch |
| S3-ADR-008 Spring Session + MFA + CSRF | **ACCEPT with amendments** → S3-ADR-020 | Một cơ chế CSRF; session sau password; bcrypt mặc định |
| S3-ADR-009 Intake/idempotency/dedupe | **AMEND** | Idempotency trên `lead`; bỏ HMAC phone; `FOR SHARE` |
| S3-ADR-010 Media vs private files, sync AV | **ACCEPT** | Body limit theo route; fail-closed khi AV tắt |
| S3-ADR-011 Transactional Outbox | **REJECT (supersede)** → S3-ADR-017 | Không outbox ở MVP |
| S3-ADR-012 Single VPS + Caddy + PITR | **AMEND** → S3-ADR-023 | Preview = staging; `pg_dump` + restic; Caddy không rate limit |
| S3-ADR-013 5 locale + honest fallback | **ACCEPT** | — |
| S3-ADR-014 AI-native governance | **ACCEPT with amendments** | ≤3 scoped AGENTS.md; không `eslint-plugin-boundaries` bắt buộc |

## 2. ADR candidate mới

### S3-ADR-015 — Verified runtime & dependency baseline + supply-chain policy

- **Context:** Pin S3-PRE-02 sai/lỗi thời (Flyway vượt BOM, Node 24 maintenance, tiền đề Java 21 sai, TS 7 không tương thích).
- **Decision:** Baseline trong [03a](./03a-frontend-dependencies.md)/[03b](./03b-backend-dependencies.md): Node `26.x` LTS, pnpm `12.25.1`, TS `6.0.3`, Astro `7.4.x ≥7.4.7`, `@astrojs/node 11.1.x ≥11.1.12`, React `19.3.1`, Vite `8.4.x`, Java `25` LTS, Maven `3.10.2`, Spring Boot `4.2.x`, Spring Modulith `2.2.0`, Flyway theo BOM, PostgreSQL `18.7`. Exact pin, lockfile, cooldown 7 ngày, security floor, không override version do BOM quản lý.
- **Alternatives:** Node 24.23.0 / Java 21 (fallback hợp lệ nếu smoke P0 lỗi); TS 5.9.3 (thỏa mọi peer nhưng là dòng cũ).
- **Consequences:** Hỗ trợ dài hơn (Node EOL 2029-04, Temurin 25 EOL 2033-09); cần peer rule cho `openapi-typescript`.

### S3-ADR-016 — Six-module modular monolith

- **Decision:** `shared` (kernel), `audit`, `identity`, `leads`, `content`, `jobs`, `integration`; đồ thị và rule owner theo [04 §4.1](./04-refined-blueprint.md). JPA entity là domain model; port chỉ cho I/O ngoài.
- **Alternatives:** 10 module (bị loại: chu trình, logic trùng); layered không Modulith (mất kiểm tra biên).
- **Consequences:** Ít API chéo; `content` lớn hơn nhưng nội bộ chia package theo kind.

### S3-ADR-017 — No event infrastructure in MVP

- **Decision:** Không `outbox_event`, không Event Publication Registry, không purge. Audit đồng bộ. Sheets dùng `lead_export_run`. Nhu cầu async tương lai → Spring Modulith JDBC Event Publication Registry qua ADR mới.
- **Alternatives:** Outbox tự viết (lỗi claim, trùng cơ chế); Registry ngay (không có consumer ở MVP).
- **Consequences:** Ít bảng/worker; email/thông báo ngoài cần ADR khi `S3-PO-12` mở.

### S3-ADR-018 — Public caching: SSR without application cache

- **Decision:** HTML `no-cache`, asset immutable, prerender trang tĩnh, không LRU/micro-cache/purge. AC-06 bảo đảm tại submit (`FOR SHARE` + `now()` DB).
- **Revisit trigger:** p95 SSR > 300 ms dưới tải thực đo được.

### S3-ADR-019 — Single Astro adapter; Preview = staging for the production track

- **Decision:** Chỉ `@astrojs/node`. Preview production-track là staging chạy cùng compose/image digest, dữ liệu tổng hợp, Basic Auth, `noindex`, hiển thị `source_sha` + digest. Track A giữ hạ tầng hiện có. Cần PO sửa bổ sung Preview-First Policy cho production track (`S3-PO-09`).
- **Alternatives:** Cloudflare adapter + dữ liệu giả (không chạy được CMS/API).

### S3-ADR-020 — CMS authentication baseline

- **Decision:** Local account `{bcrypt}` cost 12 + TOTP RFC 6238 tự hiện thực (không dùng thư viện không bảo trì) + Spring Session JDBC tạo sau bước password + `CookieCsrfTokenRepository` + kiểm `Origin`; cookie `__Host-mdv_admin` `SameSite=Strict` ở staging/prod; throttle theo `(username, IP)`; quy tắc self-lock/last-admin; bootstrap bằng lệnh one-off, không credential trong migration. OIDC (nếu `S3-PO-04` chọn) là lớp bổ sung, local+TOTP thành break-glass.

### S3-ADR-021 — Contract conformance & error catalog

- **Decision:** `contracts/openapi/openapi.yaml` là nguồn sự thật; TS sinh bằng `openapi-typescript`; Java kiểm bằng springdoc (scope test) + `oasdiff` hai chiều; `ErrorCode` enum là nguồn mã lỗi, OpenAPI enum kiểm khớp; `type` base `https://minhducvina.vn/problems/`.
- **Alternatives:** openapi-generator sinh interface Spring (chưa xác minh với Jackson 3/Boot 4.2 → loại).

### S3-ADR-022 — Live visual parity first, refactor later

- **Decision:** Golden từ artifact Live đang phục vụ; CSS Live port nguyên văn global; DOM/class giống hệt; refactor sau parity; không sao chép tài sản HR2B mirror.

### S3-ADR-023 — Minimal operations

- **Decision:** 4 môi trường (Local, CI, Preview=Staging, Prod); `pg_dump` hàng giờ + restic + restore drill hàng tháng; uptime check ngoài + heartbeat; ClamAV chỉ bật ở P4 (compose profile); rate limit chỉ ở Spring với IP thật; Caddy chặn `/internal/*`, `/actuator/*` bằng `handle` đầu tiên.
- **Revisit trigger:** PO yêu cầu RPO < 1 giờ → WAL-G.

### S3-ADR-024 — Production repository location

- **Decision (đề xuất):** Repo **private** mới cho production source + tài liệu private; `WebMinhDuc` public giữ prototype/Live, tracker đã làm sạch và tài liệu kiến trúc công khai được phép. Bất kể lựa chọn: secret scanning push protection, gitleaks required check, branch ruleset.
- **Alternatives:** Monorepo trong `WebMinhDuc` public ($0, rủi ro lộ cấu hình/logic, DEC-013 đã yêu cầu private cho tài liệu nguyên bản); chuyển `WebMinhDuc` sang private (làm hỏng Live GitHub Pages trên gói Free).
- **Status:** chờ `S3-PO-02`.
