# 04 — Refined Architecture Blueprint (`S3-PRE-03`)

**Status:** `CANDIDATE — PENDING PO APPROVAL` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

## 1. Thứ tự ưu tiên tài liệu

Khi PO duyệt, thứ tự thẩm quyền cho executor là: **(1)** quyết định PO trên Issue → **(2)** `docs/architecture/s3-pre-03/` (tài liệu này, [04a](./04a-critical-flows.md), [03a](./03a-frontend-dependencies.md), [03b](./03b-backend-dependencies.md), [07](./07-p0-contracts.md), [08](./08-p1-contracts.md)) → **(3)** `docs/architecture/s3-pre-02/` cho những phần **không** bị thay thế ở §11 → **(4)** P-ARCH PR #48 (lịch sử, không dùng).

Không thay đổi phạm vi PO đã duyệt: Astro + TS + React islands (public), React + Vite + TS (CMS), Java Spring Boot, PostgreSQL, self-managed VPS; 7 nhóm/14 mục menu; 5 ngôn ngữ; F01–F06; một role ADMIN; CMS tự viết; Sheets 6 tab; Live visual baseline.

## 2. Kiến trúc cuối cùng (C4 container)

```mermaid
flowchart TB
    PUB["Public browser"] -->|"HTTPS public host"| CADDY["Caddy 2.11 (TLS, gzip/zstd, security headers, host routing)"]
    ADM["ADMIN browser"] -->|"HTTPS cms host"| CADDY
    subgraph VPS["One Linux VPS · Docker Compose"]
        CADDY -->|"public host: everything except /api/*"| ASTRO["public-web · Astro 7.4 SSR @astrojs/node · React islands"]
        CADDY -->|"public host: /api/v1/public/*"| API["backend · Java 25 · Spring Boot 4.2 · Spring Modulith 2.2 (6 modules)"]
        CADDY -->|"cms host: /api/v1/cms/*"| API
        CADDY -->|"cms host: /preview/*"| ASTRO
        CADDY -->|"cms host: static files"| CMSF["cms · React 19 + Vite 8 static bundle (served by Caddy file_server)"]
        ASTRO -->|"internal http://backend:8080/api/v1/public/* (SSR reads)"| API
        API -->|"JDBC"| PG[("PostgreSQL 18.7")]
        API -.->|"P4 only: clamd INSTREAM"| CLAM["ClamAV (compose profile security-av)"]
        API -->|"P4: private files same mount"| FS["Volume: private-storage + quarantine"]
        BK["backup container: pg_dump hourly + restic"] -->|"read"| PG
    end
    BK -.->|"encrypted, off-host"| OFF["Off-host object storage"]
    API -.->|"P4: Sheets API (outside DB TX)"| GS["Google Sheets"]
```

**Không có** trong MVP: HTML cache/LRU, purge webhook, outbox, Event Publication Registry, Redis, Kafka, Cloudflare adapter, Prometheus/Grafana, WAL archiving, Keycloak, S3 SDK.

## 3. Repository & monorepo (chuẩn duy nhất)

```text
<production repo root>            # vị trí repo: S3-PO-02
├─ apps/
│  ├─ public-web/                 # @minhduc/public-web (Astro)
│  │  └─ src/{pages,layouts,components,islands,lib,i18n,styles/live}
│  ├─ cms/                        # @minhduc/cms (React + Vite)
│  │  └─ src/{app,features/<feature>/{api,components,routes},shared,styles/live}
│  └─ backend/                    # Maven, không thuộc pnpm workspace
│     ├─ src/main/java/com/minhduc/web/{MinhDucApplication.java,shared,identity,content,jobs,leads,integration,audit}
│     ├─ src/main/resources/{application.yml,application-local.yml,application-prod.yml,db/migration,db/seed-dev}
│     └─ src/test/java/com/minhduc/web/{architecture,…}
├─ packages/
│  ├─ design-tokens/              # @minhduc/design-tokens: tokens.css, fonts.css, fonts/
│  ├─ api-client/                 # @minhduc/api-client: generated schema.d.ts + createClient()
│  └─ form-validation/            # @minhduc/form-validation: zod schemas + phone/file rules
├─ contracts/
│  ├─ openapi/openapi.yaml        # nguồn sự thật duy nhất (+ components/ nếu tách)
│  └─ test-vectors/{phone.json,f01.json}   # dùng chung TS + Java
├─ tests/e2e/                     # @minhduc/e2e (Playwright) + baseline-live/
├─ infra/{compose/compose.yaml,compose/compose.local.yaml,compose/compose.prod.yaml,caddy/Caddyfile,backup/}
├─ .github/workflows/{ci.yml,deploy-preview.yml}
├─ pnpm-workspace.yaml            # packages: apps/public-web, apps/cms, packages/*, tests/e2e
├─ package.json  .node-version  .editorconfig  AGENTS.md
└─ docs/
```

Quy tắc phụ thuộc: `apps/* → packages/*`; `packages/api-client → contracts/` (sinh mã); **cấm** `apps/public-web ↔ apps/cms`; `packages/*` không import `apps/*`. Kiểm bằng `no-restricted-imports` + dependency khai báo trong `package.json` (pnpm strict). Scoped `AGENTS.md`: tối đa 3 (`/`, `apps/backend/`, `apps/` frontend).

## 4. Backend

### 4.1 Sáu module (Spring Modulith) và đồ thị phụ thuộc chuẩn

| Module | Trách nhiệm | `allowedDependencies` | Wave |
|---|---|---|---|
| `shared` (OPEN, kernel) | `ErrorCode`, `ProblemDetails` helper, `Locale` enum + fallback function, `UuidV7`, `Clock` config, `PageResult` | — | P0 |
| `audit` | `AuditLog.record(AuditEntry)` đồng bộ, append-only, không PII | `shared` | P0 |
| `identity` | Admin account, password, TOTP, session, CSRF config, admin list | `shared`, `audit` | P1 |
| `leads` | F01–F06 intake, idempotency, lifecycle, notes, history; P3+: F03 dedupe; P4: attachments (`VirusScanner`, `AttachmentStorage` ports), export run | `shared`, `audit`, `identity::api` (lấy actor), `jobs::api` (P3) | P1 |
| `content` | Articles/blocks, 5 dịch vụ, chương trình đào tạo, media public, translation, publish, preview | `shared`, `audit`, `identity::api` | P2 |
| `jobs` | Job, `job_option` (AC-05), taxonomy, `JobAvailabilityApi` | `shared`, `audit`, `identity::api`, `content::api` (nếu cần slug/media) | P3 |
| `integration` | `SheetsClient` adapter, export scheduler (gọi `leads::api`) | `shared`, `audit`, `leads::api` | P4 |

Quy tắc: không chu trình; `audit` không phụ thuộc module nghiệp vụ; `ai` **không tồn tại** ở MVP (`S3-PO-12`). Mỗi quy tắc nghiệp vụ một class chủ: job eligibility = `jobs.JobAvailabilityApi`; F03 dedupe = `leads.internal.domain.F03DuplicatePolicy`; phone normalization = `leads.internal.domain.PhoneNumber` (+ test vector chung với TS).

### 4.2 Bố cục package mỗi module

```text
com.minhduc.web.<module>/              # API công khai của module (interface + record DTO), *Api suffix
com.minhduc.web.<module>/internal/web/          # @RestController, request/response record
com.minhduc.web.<module>/internal/application/  # @Service (giao dịch), use case
com.minhduc.web.<module>/internal/domain/       # @Entity (là domain model), enum trạng thái, policy
com.minhduc.web.<module>/internal/persistence/  # Spring Data repository, JdbcClient query
com.minhduc.web.<module>/internal/adapter/      # chỉ cho port I/O ngoài (P4)
```

- **JPA `@Entity` là domain model**: constructor `protected` không tham số, không setter public, method nghiệp vụ, `equals/hashCode` theo id, `@Version long version`. Không suffix `Entity`.
- DTO là Java `record`. Tên: `Public*Request/Response` cho `/api/v1/public`, `Cms*Request/Response` cho `/api/v1/cms`; mapping bằng `static from(...)` trên record response. Không MapStruct.
- `@Transactional` chỉ ở `internal/application`; controller và adapter không mở TX. Scheduled job gọi service.

### 4.3 Port (Hexagonal chỉ cho I/O ngoài tiến trình)

| Port | Module | Adapter MVP | Wave |
|---|---|---|---|
| `Clock` (JDK) | shared | `Clock.system(ZoneId.of("Asia/Ho_Chi_Minh"))` bean | P0 |
| `VirusScanner` | leads | `ClamdVirusScanner` (fail-closed) | P4 |
| `AttachmentStorage` | leads | `LocalFsAttachmentStorage` (cùng mount, atomic move) | P4 |
| `SheetsClient` | integration | `GoogleSheetsClient` | P4 |

Không có repository port. Không `*ServiceImpl`.

### 4.4 Kiểm tra kiến trúc (1 kiểm tra Modulith trong `ModularityTest` + 5 rule ArchUnit trong `ArchitectureTest`)

1. `ApplicationModules.of(MinhDucApplication.class).verify()` (Modulith).
2. Không public method của `@RestController` trả về/nhận kiểu mang `@Entity`, kể cả trong generic (`ResponseEntity<List<X>>`) — custom `ArchCondition`.
3. `..internal.domain..` không phụ thuộc `..internal.web..`, `..internal.adapter..`, `org.springframework.web..`.
4. Không class tên `*ServiceImpl`.
5. `@Transactional` chỉ trong `..internal.application..`.
6. Interface tên `*Port`/adapter chỉ tồn tại trong danh sách §4.3.

Mỗi rule có fixture vi phạm trong `src/test/java/com/minhduc/web/architecture/fixtures/` (chạy riêng, kỳ vọng thất bại) để chứng minh rule bắn.

### 4.5 Async & sự kiện

MVP **không** có hạ tầng sự kiện. Audit gọi đồng bộ trong TX. Việc định kỳ dùng `@Scheduled` trên một JVM (export Sheets P4, đóng job quá hạn tùy chọn P3, sweeper tệp mồ côi P4) với `FOR UPDATE SKIP LOCKED` khi cần chống chồng chéo. Khi PO mở email/thông báo ngoài (`S3-PO-12`), ADR mới dùng **Spring Modulith JDBC Event Publication Registry** — không tự viết outbox.

### 4.6 Boot 4 idioms (bắt buộc trong code và ví dụ)

Jackson 3 (`tools.jackson.databind.json.JsonMapper`); JUnit Jupiter 6; Testcontainers 2 (`testcontainers-postgresql`, `@ServiceConnection`); starter tách module (`spring-boot-starter-flyway`, `-session-jdbc`, `-webmvc`); không `spring.session.store-type`; JSpecify `@NullMarked` trên `package-info.java`; Java 25 không còn pinning `synchronized` với virtual threads (không cần rule cấm `synchronized`); virtual threads `spring.threads.virtual.enabled=true`; Hikari pool 10.

### 4.7 Pattern (thay bảng 37 mẫu của `08`)

| Dùng | Ở đâu |
|---|---|
| Constructor DI, service cụ thể, Spring Data repository | mọi module |
| Policy/strategy theo form (`FormPolicy` cho F01–F06: `normalize()` ngoài TX, `validate()` trong TX) | `leads` |
| Enum transition map (`LeadStatus.canTransitionTo`) | `leads`, `content`, `jobs` |
| Một truy vấn `EXISTS` tương quan (Specification hoặc `JdbcClient`) cho AC-05 | `jobs` |
| Adapter cho 3 port I/O ngoài | P4 |
| `ETag`/`If-Match` optimistic locking | mọi PATCH CMS |
| Mọi pattern khác | chỉ khi PR nêu lý do cụ thể; reviewer có quyền từ chối |

### 4.8 Validation & lỗi

Bean Validation trên record request cho ràng buộc trường; quy tắc chéo trường/nghiệp vụ trong `FormPolicy`. `@RestControllerAdvice` duy nhất ở `shared` ánh xạ: `MethodArgumentNotValidException` → `422 VALIDATION_FAILED` + `fieldErrors[{field, code, message}]`; `DomainRuleViolation(ErrorCode)` → 422; `ConflictException` → 409; `PreconditionRequired` → 428; `OptimisticLockingFailureException`/ETag lệch → `412 VERSION_CONFLICT`; còn lại → 500 với `traceId`, không lộ stack.

## 5. Public website (Astro)

### 5.1 Rendering

- `output: 'server'`, adapter `@astrojs/node` `mode: 'standalone'`, `HOST=0.0.0.0` trong container (port không publish ra host).
- `export const prerender = true` cho trang không phụ thuộc dữ liệu CMS (chính sách, điều khoản, 404) và cho **trang P1** (`/services/labor-supply` và `/{en,zh,ko,ja}/services/labor-supply`) vì F01 island không cần dữ liệu SSR.
- Trang dữ liệu CMS (tin, việc làm, chương trình) SSR từ P2/P3, gọi backend nội bộ qua `packages/api-client`, timeout 3 s, lỗi → trang lỗi thân thiện 503 (không cache).
- `image.service: passthrough`; ảnh tối ưu trước (build hoặc pipeline upload CMS) — không route `/_image` runtime (`S3R-DEP-04`).
- Host allowlist: Astro chỉ phục vụ qua Caddy; Caddy từ chối Host lạ.

### 5.2 Cache

HTML động: `Cache-Control: no-cache`. Asset có hash: `public, max-age=31536000, immutable`. API public GET: `no-cache` + `ETag` khi rẻ. Nếu đặt Cloudflare proxy trước VPS: rule **bypass HTML**. Chỉ xét Astro route cache khi đo p95 > 300 ms dưới tải thực, qua ADR.

### 5.3 Islands (inventory chuẩn)

| Island | Directive | Wave |
|---|---|---|
| `FormF01Island` | `client:visible` (trang dịch vụ); P2: modal toàn site mở bằng CTA "Gửi nhu cầu nhân lực" — `client:idle` + lazy, giữ hành vi prototype (focus trap, Escape) | P1 / P2 |
| `FormF02Island`…`FormF06Island` (có thể gộp theo cặp nếu chung UI) | `client:visible` | P3/P4 |
| `JobsFilterIsland`, `SavedJobsIsland` | `client:idle` | P3 |

Header, menu 7×14 hover, drawer mobile, locale switcher có cờ, hero video, carousel, reveal hai chiều, metric: **vanilla `<script>`** (port từ hành vi prototype), tôn trọng `prefers-reduced-motion`. Cấm `<ClientRouter />`.

### 5.4 i18n

URL: `vi` ở root, `/en`, `/zh`, `/ko`, `/ja` (HTML `lang="zh-Hans"` cho `/zh`). Fallback trung thực theo S3-ADR-013. Catalog UI: P2 chuyển `src/i18n-catalogs/*.json` (key là chuỗi tiếng Việt) sang key ổn định bằng một script một lần + helper `t(key)`; P1 chỉ có catalog cho trang F01 (`packages/form-validation` không chứa nhãn; nhãn ở `apps/public-web/src/i18n/{vi,en,zh-Hans,ko,ja}.json`).

### 5.5 Gọi API

Island gọi same-origin `/api/v1/public/...` (prod qua Caddy; local qua `server.proxy` của Astro dev → `http://localhost:8080`). SSR gọi `PUBLIC_API_INTERNAL_URL=http://backend:8080`. Không CORS.

## 6. Contract

### 6.1 Pipeline

`contracts/openapi/openapi.yaml` (OpenAPI 3.1.1, `servers: [{url: /api/v1}]`) → `spectral lint` → `openapi-typescript` sinh `packages/api-client/src/schema.d.ts` (commit) → CI `codegen:check` (sinh lại, `git diff --exit-code`) → backend test `ContractConformanceTest` khởi động context với springdoc (scope test), xuất `/v3/api-docs` ra `target/openapi-runtime.json` → `oasdiff breaking` + `oasdiff diff --fail-on` so hai chiều (thiếu path/operation/schema → đỏ). Thay đổi contract **luôn đi trước** code trong cùng PR hoặc PR riêng của Contract owner.

### 6.2 Quy ước

JSON camelCase; ngày `YYYY-MM-DD`, thời điểm RFC 3339 có offset; id `uuid` (không lộ ở public receipt); enum UPPER_SNAKE; danh sách CMS `offset`/`limit≤100` + `total`; `ETag: "v{version}"`; lỗi `application/problem+json` với `type = https://minhducvina.vn/problems/{kebab-code}`, `title`, `status`, `detail`, `code` (UPPER_SNAKE từ `ErrorCode`), `traceId`, `fieldErrors[]`. Danh mục mã P1 ở [08 §2.3](./08-p1-contracts.md).

## 7. Môi trường & triển khai

### 7.1 Môi trường

| Env | Mục đích | Cần gì | Gate |
|---|---|---|---|
| Local | dev + test | Docker, JDK 25, Node 26, pnpm 12.25.1; `compose.local.yaml` chỉ có PostgreSQL | `S3-PO-01`, `S3-PO-02` |
| CI | build/test | GitHub Actions `ubuntu-24.04`, action pin SHA | như trên |
| Preview = Staging | PO review (Preview-First) | 1 VPS 4 GB, DNS preview + cms-preview, Basic Auth, `noindex`, dữ liệu tổng hợp, image digest | `S3-PO-09` |
| Production | Live | VPS (8 GB nếu bật upload), domain, backup off-host + restore drill, `S3-PO-07` | Release gate |

Track A prototype giữ hạ tầng preview/Live hiện có (GitHub Pages, Cloudflare) — không đụng tới.

### 7.2 Caddy (mẫu đúng thứ tự)

```caddyfile
{$PUBLIC_HOST} {
    @blocked path /internal/* /actuator/* /api/v1/cms/* /api/v1/internal/* /preview/*
    handle @blocked { respond 404 }
    handle /api/v1/public/* { reverse_proxy backend:8080 }
    handle { reverse_proxy public-web:4321 }
}
{$CMS_HOST} {
    @blocked path /internal/* /actuator/* /api/v1/public/* /api/v1/internal/*
    handle @blocked { respond 404 }
    handle /api/v1/cms/* { reverse_proxy backend:8080 }
    handle /preview/* { reverse_proxy public-web:4321 }   # P2
    handle /_astro/*  { reverse_proxy public-web:4321 }   # P2: asset cho trang preview
    handle { root * /srv/cms; try_files {path} /index.html; file_server }
}
```

Header bảo mật (HSTS không `preload` ở giai đoạn đầu, `X-Content-Type-Options`, `Referrer-Policy`, CSP theo host) đặt bằng snippet chung. Log truy cập redact query string.

### 7.3 Rate limit & IP thật

Chỉ ở Spring (Bucket4j in-memory). `server.forward-headers-strategy=native`, chỉ tin `X-Forwarded-For` từ mạng Docker của Caddy; nếu có Cloudflare proxy, Caddy `trusted_proxies` dải Cloudflare + `client_ip_headers CF-Connecting-IP`. SSR nội bộ (từ `public-web`) **miễn** rate limit.

### 7.4 Sao lưu & giám sát

`pg_dump -Fc` mỗi giờ + `restic` mã hóa off-host (giữ 30 ngày) cho DB và `private-storage`; restore drill hàng tháng bằng script (đo RPO/RTO thật). Giám sát: Actuator health (chỉ mạng nội bộ), Docker log rotation, một uptime check ngoài + heartbeat sau mỗi backup. Không Prometheus/Grafana ở MVP.

### 7.5 Mạng

Không publish 5432/8080/4321/3310; ClamAV (P4) và container backup có egress; DB không egress.

## 8. Design system & bảo toàn Live

1. **P0:** chụp golden từ **artifact Live đang phục vụ** (không phải `main`), manifest ghi served SHA, artifact SHA-256, source SHA, ngày chụp; reduced motion, hero ở trạng thái poster, rail dừng.
2. `packages/design-tokens`: `tokens.css` = `src/brand-colors.css` nguyên văn; `fonts.css` = `src/brand-type.css` với URL font tương đối; `fonts/*.woff2`. Giữ tên biến hiện có (`--header-height`, `--font-body`, `--font-display`, alias trong `styles.css`). Không thêm tầng primitive mới trước khi có consumer.
3. `apps/public-web/src/styles/live/` = CSS prototype **nguyên văn, global, đúng thứ tự import** của `src/main.tsx`; component port sang `.astro` giữ **DOM và class giống hệt**. Scoped CSS chỉ cho component mới.
4. `flagshipvisual.css` thực chất là style PartnersStrip → chuyển vào style partners, thay `--flagship-red` bằng `--md-focus` (sửa focus ring).
5. **Không** sao chép bất kỳ tệp nào từ `public/mirror/www.hr2b.com/**` vào production (`S3-PO-14`); grep gate trong CI.
6. Visual regression `toHaveScreenshot` mỗi template so golden; refactor CSS (scope, bỏ hex) chỉ sau khi parity đạt, mỗi PR một template; ratchet bằng script grep trong CI (không hex mới ngoài `styles/live/**`; stylelint DEFER).

## 9. Database

- PostgreSQL 18.7; khóa chính `uuid` sinh ở app (UUIDv7), `bigint generated always as identity` cho `audit_event`, `lead_status_history`.
- Tên: bảng số ít snake_case; FK `<table>_id`; index `ix_<table>_<cols>`; unique `ux_…`; check `ck_…`.
- Migration: `V{yyyyMMddHHmm}__{module}_{desc}.sql` (ví dụ `V202612150900__leads_create_lead.sql`), `outOfOrder=false`, CI kiểm trùng version và tiền tố module khớp thư mục owner. Chỉ thêm, không sửa migration đã merge (expand/contract).
- `db/migration` chỉ schema + dữ liệu tham chiếu đã xác nhận (5 dịch vụ, 7×14 menu). Dữ liệu tổng hợp ở `db/seed-dev`, chỉ bật trong profile `local`/`test` (`spring.flyway.locations`).
- Mỗi wave sở hữu bảng của mình (P1: `admin_account`, Spring Session, `lead`, `lead_detail`, `lead_note`, `lead_status_history`, `audit_event`). Bảng P2+ theo [04a](./04a-critical-flows.md) §6–§10 và `09` đã sửa ở finding `S3R-DATA-07/08`.
- Retention: khi `mdv.real-data=true` (chỉ profile `prod`), `mdv.retention.*` bắt buộc và không có default (fail-fast) cho tới `S3-PO-07`; profile `staging` dùng `mdv.real-data=false` với giá trị retention tổng hợp.
- Role DB: `mdv_owner` (Flyway, sở hữu schema) và `mdv_app` (runtime: `SELECT/INSERT/UPDATE/DELETE` theo bảng, **không** `UPDATE/DELETE` trên `audit_event`, `lead_status_history`); grant nằm trong migration dùng placeholder `${appRole}`; áp dụng cho local compose, Testcontainers và prod.

## 10. Wave plan chuẩn (P0–P5)

| Wave | Nội dung | Điều kiện mở |
|---|---|---|
| **P0 Foundation** | Monorepo, toolchain, tokens + golden, contract pipeline, backend skeleton + Modulith/ArchUnit, Flyway + PG local, compose local, CI | `S3-PO-01` + `S3-PO-02` |
| **P1 F01 vertical slice** | Astro F01 → API → PG → CMS login (password+TOTP) + inbox | P0 xanh |
| **P1-exit Preview** | Staging = Preview chạy cùng compose, profile `staging` | `S3-PO-09` + `S3-PO-04` cho tài khoản thật đầu tiên (nếu chưa có: `BLOCKED_PREVIEW_CONFIG` + bằng chứng CI) |
| P2 Content & i18n | `content` module, port Live pages, catalog i18n, preview CMS, publish, recovery codes/bootstrap | `S3-PO-03`, `S3-PO-14` |
| P3 Jobs & F02–F06 text | `jobs`, AC-05, F02–F06 không tệp, F03 dedupe | `S3-PO-05`, `S3-PO-06` |
| P4 Uploads & Sheets | ClamAV, attachments, export, erasure | `S3-PO-07`, `S3-PO-08`, `S3-PO-10` |
| P5 Hardening & release | restore drill, pen-test checklist, device matrix, UAT | `S3-PO-11`; Live: release gate |

Thay thế lịch wave trong `17 §4.6`, `18 §8`, `22 §4.3`.

## 11. Bảng thay thế đối với S3-PRE-02

| Nội dung S3-PRE-02 | Trạng thái |
|---|---|
| 10 module + `ai` (`01`, `03`, `07`, `19`) | **Superseded** bởi §4.1 |
| `outbox_event`, `OutboxWriter`, `@ApplicationModuleListener`, purge (`07`, `08`, `09`, `12`, `13`) | **Superseded** bởi §4.5 / [04a](./04a-critical-flows.md) |
| LRU cache, Caddy micro-cache, `/internal/cache/purge` (`04`, `10`, `11`, `12`, `15`) | **Superseded** bởi §5.2 |
| `@astrojs/cloudflare`, `PublicDataProvider`/`PreviewSeedDataProvider` (`04`, `15`) | **Superseded** bởi §7.1 |
| Preview token (`04`, `10`, `13`) | **Superseded** bởi [04a §9](./04a-critical-flows.md) |
| `lead_intake_key`, `phone_hmac`, `lead_private_data.fields jsonb` (`09`) | **Superseded** bởi [04a §1, §6](./04a-critical-flows.md), [08 §3](./08-p1-contracts.md) |
| `content_revision`/`content_locale_pointer` 5 trạng thái (`09`, `13`) | **Superseded** bởi [04a §9–10](./04a-critical-flows.md) |
| Version pins (`16` và mọi tài liệu) | **Superseded** bởi [03a](./03a-frontend-dependencies.md), [03b](./03b-backend-dependencies.md) |
| Pattern catalog bắt buộc (`08`) | **Superseded** bởi §4.7 (giữ `08` làm tham khảo) |
| Môi trường/giám sát/backup (`15`) | **Superseded** bởi §7 |
| Wave plan (`17`, `18`, `22`) | **Superseded** bởi §10 |
| Còn lại: bối cảnh nghiệp vụ (`01` §1–3), lựa chọn kiến trúc (`02`), SEO/fallback (`04` §4.4–4.6), CMS feature folders (`05`), STRIDE (`11` §4.1–4.3), migration inventory (`17` §4.1–4.4), governance (`18`), coding style (`19` trừ phần mâu thuẫn), traceability (`21`) | **Giữ** |
