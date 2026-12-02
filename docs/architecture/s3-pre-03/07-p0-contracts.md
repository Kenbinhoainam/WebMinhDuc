# 07 — Wave P0 Implementation Contracts: Project Foundation (`S3-PRE-03`)

**Status:** `CANDIDATE — NOT AUTHORIZED UNTIL S3-PO-01 + S3-PO-02` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

Mọi đường dẫn tính từ root của **repo production** (vị trí theo `S3-PO-02`). Mỗi task là một Task Contract theo [TASK-CONTRACT.md](../../ai/relay/TASK-CONTRACT.md): một writer, một branch/worktree, writer receipt trên Issue trước khi ghi, PR Draft, checkpoint v1 với full remote SHA. Phiên bản: [03a](./03a-frontend-dependencies.md)/[03b](./03b-backend-dependencies.md). Kiến trúc: [04](./04-refined-blueprint.md). Ownership: [09](./09-ownership.md).

## 0. Thứ tự và song song

```mermaid
flowchart LR
    A["P0-01 Monorepo root"] --> B["P0-02 Astro"]
    A --> C["P0-03 CMS"]
    A --> D["P0-04 Spring Boot"]
    A --> E["P0-06 Tokens + Live golden"]
    A --> F["P0-07 OpenAPI contract"]
    D --> G["P0-05 PostgreSQL + Flyway"]
    D --> L["P0-12 Architecture enforcement"]
    F --> H["P0-08 Codegen"]
    A --> J["P0-10 Test foundation"]
    G --> I["P0-09 Compose local + Dockerfiles"]
    B --> I
    C --> I
    B --> K["P0-11 CI"]
    C --> K
    H --> K
    I --> K
    J --> K
    L --> K
```

Đợt 1: P0-01 (≈0,5 ngày, chặn mọi task). Đợt 2 (song song 5 writer): P0-02, P0-03, P0-04, P0-06, P0-07. Đợt 3 (song song): P0-05, P0-08, P0-10, P0-12. Đợt 4: P0-09 rồi P0-11 (integrator). **Không** task nào sửa file ngoài "Allowed paths"; cần sửa file của owner khác → mở yêu cầu cho owner đó.

Lệnh root chuẩn (mọi task phải giữ hoạt động): `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm codegen:check`, `./apps/backend/mvnw -f apps/backend verify`.

---

## P0-01 — Monorepo root & toolchain

| Field | Content |
|---|---|
| Scope | Root `package.json` (`private`, `packageManager: "pnpm@12.25.1"`, `engines.node: ">=26 <27"`, script fan-out `pnpm -r`), `pnpm-workspace.yaml` (packages `apps/public-web`, `apps/cms`, `packages/*`, `tests/e2e`; `minimumReleaseAge: 10080`; `peerDependencyRules.allowedVersions` cho `openapi-typescript>typescript: "6"`), `.node-version` = `26.14.0` (bằng tag Docker `node:26.14.0-alpine`), `.editorconfig`, `.gitignore`, `.gitattributes` (LF), `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`, `moduleResolution: bundler`), `eslint.config.js` gốc (flat, typescript-eslint, `no-restricted-imports` cấm `apps/*` chéo), `prettier` config, root `AGENTS.md` (link tới 04/07/08/09), `.gitleaks.toml`, `README.md` (cài đặt local) |
| Exclusions | Không tạo app/package con (chỉ thư mục rỗng với `.gitkeep`); không CI workflow (P0-11) |
| Dependencies | `S3-PO-01`, `S3-PO-02` |
| Allowed paths | `/package.json`, `/pnpm-workspace.yaml`, `/pnpm-lock.yaml`, `/.node-version`, `/.editorconfig`, `/.gitignore`, `/.gitattributes`, `/tsconfig.base.json`, `/eslint.config.js`, `/.prettierrc.json`, `/.prettierignore`, `/AGENTS.md`, `/README.md`, `/.gitleaks.toml`, `/apps/.gitkeep`, `/packages/.gitkeep` |
| Deliverables | Các file trên; lockfile chỉ chứa devDependencies root (`typescript@6.0.3`, `eslint@10.16.0`, `typescript-eslint@8.74.0`, `prettier@3.10.1`) |
| API contract | — |
| Acceptance | `pnpm install --frozen-lockfile` thành công trên Node 26 sạch; `pnpm lint` exit 0; `node -e` kiểm `.node-version` = `process.version`; `gitleaks detect` exit 0 |
| Test plan | Clone sạch trên Windows + Ubuntu (WSL/CI) → install → lint |
| Evidence | Remote SHA, log install/lint, `pnpm --version`, `node --version` |
| Recommended agent | Integrator (Codex Principal hoặc Claude Opus) |

## P0-02 — Astro public-web foundation

| Field | Content |
|---|---|
| Scope | `apps/public-web` với `astro@7.4.x` (≥7.4.7, qua cooldown), `@astrojs/node` standalone, `@astrojs/react`, `react@19.3.1`, `output: 'server'`, `image.service: passthrough`, `i18n` (vi root; `en`, `zh`, `ko`, `ja` prefix; `zh` → `lang="zh-Hans"`), `BaseLayout.astro` (import global CSS từ `@minhduc/design-tokens` + `src/styles/live/index.css` placeholder), trang `src/pages/index.astro` tạm (prerender, nội dung tổng hợp, `noindex`), không tạo endpoint health riêng (dùng `GET /api/v1/public/meta` của P0-04), dev proxy `/api` → `http://localhost:8080`, `astro check` |
| Exclusions | Không port trang Live (P2); không form F01 (P1-03); không header/menu (P2) |
| Dependencies | P0-01 |
| Allowed paths | `apps/public-web/**` trừ `apps/public-web/src/styles/live/**` (P0-06) và `apps/public-web/Dockerfile` (P0-09) |
| Deliverables | App build được, `pnpm --filter @minhduc/public-web build` tạo `dist/server/entry.mjs`; `Dockerfile` **không** (P0-09) |
| API contract | Chưa gọi API |
| Acceptance | `astro check` 0 lỗi; build thành công; trang `/` và `/en/` trả 200 qua `node dist/server/entry.mjs` với `<meta name="robots" content="noindex">`; 0 KB JS client trên `/` (kiểm `dist/client` không có island chunk); không có `@astrojs/cloudflare` trong lockfile |
| Test plan | Vitest cho helper locale (`lib/locale.ts`: map `zh` ↔ `zh-Hans`), smoke script start + curl |
| Evidence | SHA, log build, kích thước `dist/client` |
| Recommended agent | Frontend Agent A (Claude Sonnet / Gemini Pro) |

## P0-03 — React/Vite CMS foundation

| Field | Content |
|---|---|
| Scope | `apps/cms` với `vite@8.4.x`, `@vitejs/plugin-react`, `react@19.3.1`, `react-router@7.18.7`, `@tanstack/react-query@5.108.4`, `sonner@2.0.8`, `radix-ui@1.8.1`; cấu trúc `src/{app,features,shared,styles/live}`; shell (layout trống) + **đăng ký sẵn** route lazy `/login` → `src/features/auth/index.tsx` và `/leads/*` → `src/features/leads/index.tsx` (placeholder; P1-05/P1-07 chỉ sửa trong thư mục feature của mình), `QueryClient` (retry 0 cho mutation, 1 cho query), `shared/api/http.ts` bọc `@minhduc/api-client` (đọc cookie `XSRF-TOKEN`, gửi `X-XSRF-TOKEN`, `credentials: 'same-origin'`), dev proxy `/api` → `http://localhost:8080`, UI tiếng Việt |
| Exclusions | Không login thật (P1-05), không inbox (P1-06); không TanStack Table, RHF, Tiptap |
| Dependencies | P0-01; dùng type từ P0-08 khi có (tạm khai báo dependency `workspace:*`) |
| Allowed paths | `apps/cms/**` trừ `apps/cms/src/styles/live/**` (P0-06) |
| Deliverables | `pnpm --filter @minhduc/cms build` tạo `dist/` tĩnh; CSP do Caddy đặt (không dùng thẻ meta CSP) |
| API contract | — |
| Acceptance | build/typecheck/lint 0 lỗi; bundle initial ≤ 200 KB gzip; route không tồn tại → trang 404 nội bộ |
| Test plan | Vitest + Testing Library: render shell, router chuyển `/login` |
| Evidence | SHA, log build, báo cáo kích thước |
| Recommended agent | Frontend Agent B (Claude Sonnet / Gemini Pro) |

## P0-04 — Spring Boot foundation

| Field | Content |
|---|---|
| Scope | `apps/backend` Maven Wrapper `3.3.4` → Maven `3.10.2`; `spring-boot-starter-parent` 4.2.x; Java 25 (`maven.compiler.release=25`); starter đúng danh sách [03b §5](./03b-backend-dependencies.md) (**toàn bộ danh sách P0 + P1** của 03b §5 khai báo ngay ở P0 để P1 không cần sửa `pom.xml`: webmvc, validation, security, data-jpa, jdbc, flyway, `flyway-database-postgresql`, postgresql, session-jdbc, actuator, modulith core, bucket4j; test: các starter test, testcontainers-postgresql, modulith test, archunit, springdoc api; tắt auto-config session JDBC tới P1 bằng cấu hình); package `com.minhduc.web` với `MinhDucApplication`, module rỗng có `package-info.java` (`@ApplicationModule(allowedDependencies=…)` theo [04 §4.1](./04-refined-blueprint.md), `@NullMarked`): `shared`, `identity`, `leads` (rỗng) — `audit` thuộc P0-05; `shared`: `ErrorCode` enum (P1 subset), `ApiExceptionHandler` (RFC 9457), `Clock` bean, `UuidV7`; endpoint `GET /api/v1/public/meta` → `{version, commitSha, buildTime}` (từ `build-info`/env); `shared/internal/web/PublicSecurityConfig.java` (`@Order(1)`, `securityMatcher("/api/v1/public/**")`, stateless, CSRF tắt, `permitAll`) + chain mặc định `denyAll` `@Order(Ordered.LOWEST_PRECEDENCE)` không `securityMatcher` (P1-04 thêm chain CMS `@Order(2)`); actuator chỉ `health` trên port quản trị `8081`; `application.yml`, `application-local.yml`, `application-staging.yml`, `application-prod.yml` — gồm datasource local `jdbc:postgresql://localhost:5432/mdv` (role `mdv_owner`/`mdv_app`, mật khẩu dev công khai chỉ cho local), `spring.flyway.locations` = `classpath:db/migration` (+ `classpath:db/seed-dev` ở `local`/`test`), `spring.flyway.placeholders.appRole`, `mdv.real-data` (`true` chỉ ở prod); khai báo sẵn các khóa P1: `server.servlet.session.timeout=30m`, cookie phiên theo profile (`mdv_admin` local, `__Host-mdv_admin` staging/prod), `mdv.security.allowed-origins`, `mdv.consent.current-version=DEMO-PRIVACY-0`, `mdv.rate-limit.*` (session JDBC auto-config tắt tới P1, P1-04 bật qua yêu cầu INT); `apps/backend/README.md`; Spotless |
| Exclusions | Không bảng nghiệp vụ, không session/login (P1-04), không Testcontainers base (P0-10), không ArchUnit (P0-12) |
| Dependencies | P0-01 |
| Allowed paths | `apps/backend/**` trừ `apps/backend/src/main/resources/db/**`, `apps/backend/src/main/java/com/minhduc/web/audit/**`, `apps/backend/src/test/java/com/minhduc/web/audit/**`, `apps/backend/src/test/java/com/minhduc/web/architecture/**`, `apps/backend/src/test/java/com/minhduc/web/support/**`, `apps/backend/src/test/java/com/minhduc/web/contract/**`, `apps/backend/Dockerfile` |
| Deliverables | Ứng dụng khởi động với profile `local` (cần DB từ P0-05/P0-09); `./mvnw verify` xanh với test slice không cần DB (`@WebMvcTest` cho `meta` + exception handler) |
| API contract | `GET /api/v1/public/meta` → `200 {"version":"0.0.0-SNAPSHOT","commitSha":"<40 hex|unknown>","buildTime":"<RFC3339>"}`, `Cache-Control: no-cache` (có trong P0-07) |
| Acceptance | `pom.xml` không khai báo `<version>` cho artifact có trong BOM (trừ allowlist 03b); `dependency:tree` Flyway `12.11.x`; `spotless:check` xanh; problem+json đúng schema với `code`, `traceId` |
| Test plan | `MetaControllerTest`, `ApiExceptionHandlerTest` (422 field errors, 500 không lộ stack) |
| Evidence | SHA, `mvnw verify` log, `dependency:tree` trích Flyway/Jackson/JUnit |
| Recommended agent | Backend Agent A (Codex / Claude Opus) |

## P0-05 — PostgreSQL local & Flyway baseline

| Field | Content |
|---|---|
| Scope | `db/migration/V{ts}__audit_create_audit_event.sql` (bảng `audit_event`: `id bigint identity`, `occurred_at timestamptz default now()`, `actor_id uuid null`, `action varchar(64)`, `target_type varchar(32)`, `target_id varchar(64)`, `trace_id varchar(64)`, `details jsonb` không PII; chỉ `GRANT SELECT, INSERT` cho `${appRole}`), `db/seed-dev/` rỗng + README; `audit/package-info.java`; `AuditLog` hiện thực bằng `JdbcClient` (`Propagation.MANDATORY`). Cấu hình datasource/Flyway thuộc P0-04 |
| Exclusions | Không bảng lead/admin (P1) |
| Dependencies | P0-04; P0-10 cho base Testcontainers (có thể dùng tạm `@ServiceConnection` riêng rồi chuyển) |
| Allowed paths | `apps/backend/src/main/resources/db/**`, `apps/backend/src/main/java/com/minhduc/web/audit/**`, `apps/backend/src/test/java/com/minhduc/web/audit/**` |
| Deliverables | Migration + `AuditLog` + test |
| API contract | Java API module: `public interface AuditLog { void record(AuditEntry entry); }`, `public record AuditEntry(@Nullable UUID actorId, String action, String targetType, String targetId, Map<String,String> details)` — `details` chỉ chứa giá trị không PII (kiểm whitelist key) |
| Acceptance | Migration chạy trên `postgres:18.7-alpine` (Testcontainers) **không** log `Unsupported Database`/`newer than tested`; gọi `record` ngoài TX ném `IllegalTransactionStateException`; role ứng dụng không `UPDATE/DELETE` được `audit_event`; CI kiểm tên migration theo regex `^V\d{12}__[a-z]+_[a-z0-9_]+\.sql$` |
| Test plan | `AuditLogIT` (Testcontainers), `MigrationNamingTest` |
| Evidence | SHA, log Flyway, kết quả IT |
| Recommended agent | Backend Agent A (nối tiếp P0-04) |

## P0-06 — Shared design tokens & Live visual golden

| Field | Content |
|---|---|
| Scope | (a) **Live baseline reconciliation:** xác định artifact Live đang phục vụ (`https://kenbinhoainam.github.io/WebMinhDuc/`), ghi `served_sha` (từ nhánh `prototype`/Pages), SHA-256 artifact, source SHA tương ứng nếu tái lập được, ngày chụp; (b) golden screenshot từ artifact Live phục vụ local dưới `/WebMinhDuc/`: template trang chủ, giới thiệu, dịch vụ (danh sách + chi tiết cung ứng nhân lực), việc làm (danh sách + chi tiết), tuyển sinh, tin tức (danh sách + chi tiết), đối tác, liên hệ — × 4 viewport (1440/1280/768/375) × `vi` (+ `en` cho trang chủ và dịch vụ), `reducedMotion: 'reduce'`, `document.fonts.ready`, hero ở poster, rail dừng; (c) `packages/design-tokens`: `tokens.css` = `src/brand-colors.css` **nguyên văn**, `fonts.css` = `src/brand-type.css` với URL tương đối `./fonts/…`, `fonts/*.woff2` (chỉ font có quyền dùng), `package.json` `exports`; (d) `apps/public-web/src/styles/live/` và `apps/cms/src/styles/live/`: CSS prototype nguyên văn, `index.css` import đúng thứ tự `src/main.tsx` (public) và `admin-demo*.css` (CMS); `flagshipvisual.css` → `partners.css` với `--flagship-red` → `--md-focus` |
| Exclusions | Không sửa giá trị CSS; không tầng primitive mới; không tệp từ `public/mirror/www.hr2b.com/**` (`S3-PO-14`); không dùng Flagship R4 |
| Dependencies | P0-01 |
| Allowed paths | `packages/design-tokens/**`, `apps/public-web/src/styles/live/**`, `apps/cms/src/styles/live/**`, `tests/e2e/baseline-live/**` |
| Deliverables | Package tokens, CSS live, `tests/e2e/baseline-live/manifest.json` + PNG golden + script chụp `capture-live.ts` |
| API contract | `manifest.json`: `{servedUrl, servedSha, artifactSha256, sourceSha|null, capturedAt, viewports[], templates[], playwrightVersion}` |
| Acceptance | Mọi `var(--…)` trong CSS đã port resolve (script `check-css-vars`); chụp golden 2 lần → 0 diff; grep `mirror/www.hr2b.com`, `--flagship-`, `flagshipvisual` trong output = 0; font không 404 khi import package |
| Test plan | Script kiểm biến CSS; chạy capture lặp lại; Playwright so khớp tái lập |
| Evidence | SHA, manifest, ảnh golden (commit), log 2 lần chụp |
| Recommended agent | UI/UX Design Agent (Gemini Pro / Claude Sonnet, có Playwright) |

## P0-07 — OpenAPI contract (P0 + toàn bộ bề mặt P1)

| Field | Content |
|---|---|
| Scope | `contracts/openapi/openapi.yaml` (OpenAPI 3.1.1, `servers: [{url: /api/v1}]`, tags `public`, `cms-session`, `cms-leads`), schema dùng chung `ProblemDetails` (+`code` enum = `ErrorCode` P1, `traceId`, `fieldErrors`), security scheme `cmsSession` (cookie `__Host-mdv_admin`) + header `X-XSRF-TOKEN`; toàn bộ operation của [08 §2](./08-p1-contracts.md) + `GET /public/meta`; `.spectral.yaml` (ruleset `spectral:oas` + rule riêng: mọi 4xx/5xx dùng `ProblemDetails`, mọi operation có `operationId`, mọi CMS operation có security + `Cache-Control` header khai báo); `contracts/test-vectors/phone.json`, `contracts/test-vectors/f01.json` (hợp lệ/không hợp lệ, dữ liệu tổng hợp) |
| Exclusions | Không endpoint P2+ |
| Dependencies | P0-01 |
| Allowed paths | `contracts/**` |
| Deliverables | Contract + ruleset + test vectors + `contracts/README.md` (quy trình đổi contract) |
| API contract | Chính là deliverable; nội dung chuẩn tại [08 §2](./08-p1-contracts.md) |
| Acceptance | `spectral lint contracts/openapi/openapi.yaml --fail-severity=warn` exit 0; mọi `operationId` duy nhất; test vector phone ≥ 20 ca (di động, cố định, `+84`, `84`, khoảng trắng, sai độ dài) |
| Test plan | Spectral trong CI; review chéo bởi Backend Agent và Frontend Agent (approve PR) |
| Evidence | SHA, log spectral, 2 approval |
| Recommended agent | Contract Owner (Claude Opus / Codex) |

## P0-08 — Code generation (`@minhduc/api-client`)

| Field | Content |
|---|---|
| Scope | `packages/api-client`: script `codegen` (`openapi-typescript ../../contracts/openapi/openapi.yaml -o src/schema.d.ts`), `src/index.ts` export `createApiClient(baseUrl, {csrf?: () => string|undefined})` bọc `openapi-fetch@0.17.0` (thêm `X-XSRF-TOKEN` cho method không an toàn, map `application/problem+json` → `ApiProblem` có type), `codegen:check` (sinh lại vào tmp + so sánh); `packages/form-validation`: zod schema `f01RequestSchema` + `normalizePhoneVN()` dùng **chung test vector** `contracts/test-vectors/*.json` |
| Exclusions | Không UI |
| Dependencies | P0-01, P0-07 |
| Allowed paths | `packages/api-client/**`, `packages/form-validation/**` |
| Deliverables | 2 package build/typecheck; `schema.d.ts` commit |
| API contract | `createApiClient` như trên; `ApiProblem {status, code, title, fieldErrors?: {field, code, message}[], traceId}` |
| Acceptance | `codegen:check` đỏ khi sửa contract mà không sinh lại; Vitest chạy toàn bộ test vector phone/F01 → khớp kỳ vọng; peer warning duy nhất được phép là rule `openapi-typescript>typescript` |
| Test plan | Vitest; thử nghiệm phá: sửa một field contract → `codegen:check` exit 1 |
| Evidence | SHA, log test, log thử nghiệm phá |
| Recommended agent | Contract Owner (nối tiếp P0-07) |

## P0-09 — Docker Compose local & Dockerfiles

| Field | Content |
|---|---|
| Scope | `infra/compose/compose.yaml` (service `postgres:18.7-alpine` digest pin, healthcheck, volume; `backend`, `public-web`, `caddy` dưới profile `app`; script init tạo role `mdv_owner`/`mdv_app`), `compose.local.yaml` (port `5432` bind `127.0.0.1` chỉ local), `infra/caddy/Dockerfile` (multi-stage: build `apps/cms` → copy `dist` vào `/srv/cms` của image Caddy; không có service CMS riêng), `infra/caddy/Caddyfile` theo [04 §7.2](./04-refined-blueprint.md) với host `localhost`/`cms.localhost` (profile `app`), Dockerfile multi-stage: `apps/backend/Dockerfile` (`eclipse-temurin:25-jre-alpine`, non-root, layered jar), `apps/public-web/Dockerfile` (`node:26.14.0-alpine`, `npm i -g pnpm@12.25.1`, `pnpm deploy`, non-root), `.dockerignore` loại `.env*` |
| Exclusions | Không compose staging/prod (P1-09), không ClamAV |
| Dependencies | P0-02, P0-03, P0-04, P0-05 |
| Allowed paths | `infra/**`, `apps/backend/Dockerfile`, `apps/public-web/Dockerfile`, `/.dockerignore` |
| Deliverables | `docker compose -f infra/compose/compose.yaml -f infra/compose/compose.local.yaml up postgres` cho dev; `--profile app up --build` chạy đủ stack qua Caddy |
| API contract | Qua Caddy local: `http://localhost/api/v1/public/meta` 200; `http://localhost/internal/x` 404; `http://localhost/api/v1/cms/x` 404; `http://cms.localhost/` 200 |
| Acceptance | `docker compose config` không publish `8080/4321`; image chạy non-root; `docker history` không có secret; mọi image pin digest |
| Test plan | Script `infra/smoke-local.sh` (curl 4 ca trên) chạy trong CI job P0-11 |
| Evidence | SHA, log smoke, `docker images` digest |
| Recommended agent | DevOps Agent (Codex / Gemini Pro) |

## P0-10 — Testing foundation

| Field | Content |
|---|---|
| Scope | Backend: `support/PostgresContainerConfig` (`@TestConfiguration` + `@ServiceConnection` `postgres:18.7-alpine`, init script tạo `mdv_owner`/`mdv_app` dùng chung với P0-09, reuse cho local), `support/IntegrationTest` meta-annotation; Frontend: `vitest.workspace.ts` (hoặc `projects`) ở root, cấu hình jsdom cho cms, coverage v8; E2E: `tests/e2e` package `@minhduc/e2e` với `@playwright/test@1.65.2`, `@axe-core/playwright@4.14.1`, `playwright.config.ts` (projects chromium/webkit/firefox, `baseURL` từ env, `reducedMotion: 'reduce'`, trace on-first-retry), helper `a11y.ts` (axe WCAG 2.1 AA, fail on serious/critical), smoke spec `meta.spec.ts`; **harness** `contract/ContractConformanceTest` (springdoc scope test xuất `/v3/api-docs` → `oasdiff` so với `contracts/openapi/openapi.yaml`, kiểm hai chiều chỉ trên danh sách `implementedOperations` (file `contract/implemented-operations.txt`, P0: `getMeta`); mỗi task backend P1 thêm operation của mình qua yêu cầu QA; P1-08 khẳng định danh sách = toàn bộ contract P1) |
| Exclusions | Không spec nghiệp vụ (P1-08) |
| Dependencies | P0-01 (backend phần phụ thuộc P0-04) |
| Allowed paths | `apps/backend/src/test/java/com/minhduc/web/support/**`, `apps/backend/src/test/java/com/minhduc/web/contract/**`, `/vitest.workspace.ts`, `tests/e2e/**` trừ `tests/e2e/baseline-live/**` |
| Deliverables | Base test class, cấu hình Vitest/Playwright, smoke spec |
| API contract | — |
| Acceptance | `pnpm test` chạy test của mọi package; `pnpm --filter @minhduc/e2e exec playwright test meta.spec.ts` xanh trên stack compose; một IT backend mẫu dùng container xanh |
| Test plan | Chạy trên CI Ubuntu |
| Evidence | SHA, log |
| Recommended agent | QA Agent (Claude Sonnet / Gemini Pro) |

## P0-11 — CI foundation

| Field | Content |
|---|---|
| Scope | `.github/workflows/ci.yml` trên `pull_request` + `push` nhánh chính: job `frontend` (Node từ `.node-version`, `npm i -g pnpm@12.25.1`, install frozen, lint, typecheck, test, build, `codegen:check`, kiểm security floor + cấm package theo [03a §8](./03a-frontend-dependencies.md)), job `contract` (spectral, oasdiff breaking so với nhánh base), job `backend` (Temurin 25, `mvnw verify` gồm Testcontainers, ArchUnit, Modulith, `ContractConformanceTest` theo `implementedOperations`), job `e2e` (compose `--profile app`, smoke + Playwright), job `security` (gitleaks, `pnpm audit --audit-level=high`, dependency review); mọi action pin theo SHA; `permissions: contents: read`; cấm `pull_request_target`; concurrency cancel; artifact: Playwright report, image digest |
| Exclusions | Không deploy (P1-09) |
| Dependencies | P0-02, P0-03, P0-08, P0-09, P0-10, P0-12 |
| Allowed paths | `.github/**` |
| Deliverables | Workflow xanh trên PR tích hợp P0 |
| API contract | — |
| Acceptance | Toàn bộ job xanh; thời gian ≤ 15 phút; thử nghiệm phá (một commit chứa chuỗi giống secret, một commit lệch codegen, một vi phạm ArchUnit) đều đỏ đúng job |
| Test plan | 3 PR thử nghiệm phá (đóng không merge) |
| Evidence | Link run Actions cho từng ca |
| Recommended agent | Integrator / DevOps Agent |

## P0-12 — Architecture enforcement

| Field | Content |
|---|---|
| Scope | `architecture/ModularityTest` (`ApplicationModules.verify()` + `Documenter` sinh sơ đồ module vào `target/`), `architecture/ArchitectureTest` với 5 rule ArchUnit (rule 2–6) ở [04 §4.4](./04-refined-blueprint.md), `architecture/fixtures/**` chứa vi phạm cố ý (đánh dấu `@AnalyzeClasses` riêng, test kỳ vọng thất bại); frontend: rule `no-restricted-imports` cấm `@minhduc/cms` trong public-web và ngược lại, cấm `@tiptap/*`, `@tanstack/react-table` trong public-web (đặt trong `eslint.config.js` qua yêu cầu cho owner P0-01 — hoặc file `eslint/boundaries.js` thuộc task này được import) |
| Exclusions | Không thêm `eslint-plugin-boundaries` nếu `no-restricted-imports` đủ |
| Dependencies | P0-04 |
| Allowed paths | `apps/backend/src/test/java/com/minhduc/web/architecture/**`, `/eslint/boundaries.js` |
| Deliverables | Test + fixture + rule lint |
| API contract | — |
| Acceptance | Mỗi rule có ca fixture làm test đỏ (được bọc thành test "expect failure" xanh); `verify()` xanh trên skeleton |
| Test plan | `mvnw test -Dtest=*Architecture*,*Modularity*` |
| Evidence | SHA, log, sơ đồ module sinh ra |
| Recommended agent | Backend Agent B (Codex / Claude Opus) |

---

## Exit criteria Wave P0 (Integrator kiểm)

- [ ] 12 task có PR với remote SHA, CI xanh trên commit tích hợp.
- [ ] Clone sạch → `pnpm install --frozen-lockfile` → lệnh root chuẩn đều exit 0; `compose --profile app` + smoke xanh.
- [ ] Golden Live + manifest commit; tokens không đổi giá trị so với nguồn.
- [ ] Không file ngoài allowed paths trong diff mỗi task (`scripts/governance/scope-and-changes.py` hoặc tương đương).
- [ ] Preview: `N/A — P0 không có thay đổi UI người dùng` (ghi rõ trong checkpoint).
