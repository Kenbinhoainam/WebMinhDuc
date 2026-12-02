# 03 — Repository and Source Organization (S3-PRE-02)

**Document ID:** `S3-PRE-02-03` · **Version:** `v1.0.0-DRAFT` · **Date:** `2026-12-02` · **Status:** `PROPOSED_ARCHITECTURE_NOT_APPROVED_FOR_PROD`  
**Owner:** Worker W1 (A01: System Architecture & DDD + A10: Source Audit & Migration) · **Base SHA:** `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`

---

## 1. Purpose

Tài liệu này quy định kiến trúc tổ chức mã nguồn (**Repository & Source Organization**) cho nền tảng **MinhDucWeb** theo mô hình **Monorepo** (`pnpm 12.25.1` workspaces + single Maven build `mvnw`). Tài liệu đánh giá Monorepo so với Polyrepo, phản biện cấu trúc đề xuất ban đầu (bao gồm quyết định loại bỏ `packages/ui-primitives`), cung cấp cây thư mục chi tiết cho từng ứng dụng/package, đồ thị phụ thuộc module, quy tắc chặn import bất hợp lệ (ESLint + ArchUnit), và cơ chế phân quyền sở hữu mã nguồn (`CODEOWNERS`) cho phát triển đa tác tử.

---

## 2. Scope

- Cấu trúc thư mục gốc của repository `Kenbinhoainam/WebMinhDuc` khi chuyển sang giai đoạn phát triển Production.
- Tổ chức nội bộ của `apps/public-web` (Astro 7.4.14), `apps/cms` (React 19.3.1 + Vite 8.4.1), `apps/backend` (Java 21 + Spring Boot 4.2.0 + Spring Modulith 2.2.0).
- Các package dùng chung (`packages/design-tokens`, `packages/api-client`, `packages/form-validation`), hợp đồng API (`contracts/openapi/openapi.yaml`), hạ tầng (`infra/`), kiểm thử E2E (`tests/e2e/`), và tài liệu (`docs/`).

---

## 3. Current State

Hiện tại ở `main@0ae3b3e4`, toàn bộ dự án đang là một **Single-Package Vite Repository** ([package.json](../../../package.json)):

- Dùng `npm` (`package-lock.json`), không có `pnpm-workspace.yaml` hay `apps/`/`packages/`.
- Toàn bộ 130 tệp TypeScript/CSS/JSON nằm phẳng dưới `src/` (82 tệp tại root `src/`, 13 tệp trong `src/admin-demo/`, 23 tệp trong `src/i18n-*`, 9 tệp trong `src/pages/info/`, 3 tệp trong `src/seo/`).
- Mã công khai và mã quản trị `AdminDemo` dùng chung bundle entrypoint ([src/App.tsx](../../../src/App.tsx)), dùng chung custom JSX runtime (`@i18n` trong [vite.config.ts](../../../vite.config.ts)) và dùng chung `package.json`.
- Chưa có thư mục `apps/backend`, `contracts/`, hay `infra/` phục vụ runtime VPS.
- Quy định kiểm soát mã nguồn tại [MDV2-ARCH-CTRL](../github-control-plane.md) và [.github/CODEOWNERS](../../../.github/CODEOWNERS) đã khẳng định **giữ 1 repository chính `WebMinhDuc`** cho toàn bộ code, docs, tests, release (chỉ tách private repo riêng cho tài liệu thương mại/khách hàng nhạy cảm).

---

## 4. Proposed Design

### 4.1 Đánh giá Monorepo vs Polyrepo & Lựa chọn Công cụ Workspace

| Quyết định | Phương án chọn | Phương án so sánh | Lý do kỹ thuật |
|---|---|---|---|
| **Repo Topology** | **Single Monorepo (`WebMinhDuc`)** | Polyrepo (3 repo: `public`, `cms`, `backend`) | Cho phép **OpenAPI 3.1.1 Contract-First atomic PRs**: một PR có thể cập nhật `contracts/openapi/openapi.yaml`, tái sinh `packages/api-client`, và kiểm thử liên thông cả Public/CMS/Backend trong cùng 1 CI pipeline (`AC-22`). Giữ nguyên lịch sử Git và Control Plane trên 1 repo duy nhất. |
| **JS Package Manager** | **`pnpm 12.25.1` workspaces** | `npm` workspaces | `pnpm` giải quyết phantom dependencies nghiêm ngặt (mỗi app chỉ import được đúng dependency khai báo trong `package.json` của mình), cài đặt nhanh với content-addressable store, và tích hợp mượt với `workspace:*` protocol. |
| **Task Runner JS** | **`pnpm -r` scripts thuần** *(chưa dùng Turborepo/Nx ở MVP)* | Turborepo / Nx ngay từ đầu | Hệ thống chỉ có **2 JS apps** (`public-web`, `cms`) và **3 packages nội bộ** (`design-tokens`, `api-client`, `form-validation`). `pnpm -r --filter ...` chạy dưới vài giây và không thêm layer cấu hình/cache remote thừa. **Ngưỡng thêm Turborepo:** chỉ kích hoạt khi số JS packages vượt `>= 8` hoặc tổng thời gian CI JS build/lint vượt `> 4 phút`. |
| **Java Build System** | **Single Maven Project (`./mvnw`) + Spring Modulith 2.2.0** | Maven Multi-Module Reactor (11 `pom.xml`) | Với 10 module trong 1 Modular Monolith, giữ **1 `pom.xml` duy nhất** tại `apps/backend/` kết hợp `@ApplicationModule` + ArchUnit giúp biên dịch trong 1 lần quét, không phải quản lý chéo phiên bản/BOM giữa 11 POM con, mà vẫn đảm bảo ranh giới phụ thuộc chặt chẽ như multi-module. |

### 4.2 Phản biện cấu trúc ứng viên & Quyết định loại bỏ `packages/ui-primitives`

Trong quá trình rà soát cây thư mục ứng viên (candidate tree §07), kiến trúc đề xuất ban đầu có cân nhắc đặt `packages/ui-primitives` để chia sẻ các React UI components (Button, Modal, Card, Input, Table) giữa `apps/public-web` và `apps/cms`. **Kiến trúc S3-PRE-02 CHÍNH THỨC TỪ CHỐI `packages/ui-primitives`** dựa trên 4 lý do sau:

1. **Xung đột với mục tiêu Zero-JS của Astro (`apps/public-web`):** Các trang nội dung của `apps/public-web` phải render bằng `.astro` thuần (0 KB client JS). Nếu chia sẻ React UI primitives từ `packages/ui-primitives`, đội ngũ sẽ bị cám dỗ dùng React component cho Button/Card/Badge/Header tĩnh, làm rò rỉ React runtime vào các trang thuần đọc.
2. **Khác biệt bản chất thiết kế (Brand Storytelling vs Dense Admin CRUD):** Public Web bám sát thẩm mỹ Live (`prototype@994141da`, hero video, editorial cards, motion reveals hai chiều), còn `apps/cms` là ứng dụng quản trị mật độ thông tin cao (bảng 6 hàng đợi, split editor, diff bản dịch, dialog xử lý trùng). Gộp chung component primitive sẽ tạo ra API props cồng kềnh với hàng loạt cờ biến thể (`variant="public" | "admin"`).
3. **Nguy cơ trượt sang Flagship R4 hoặc CSS override chéo:** Chia sẻ UI library dễ kéo theo dependency phụ thuộc chéo CSS. Tách riêng UI markup của Public và CMS bảo vệ tuyệt đối giao diện Live không bị ảnh hưởng khi nâng cấp giao diện CMS.
4. **Ranh giới chia sẻ tối ưu — chỉ chia sẻ 3 package phi-UI (Non-UI Shared Core):**
   - `packages/design-tokens`: Chỉ chứa CSS Custom Properties 3 tầng (`brand-colors.css`, `brand-type.css`, semantic tokens, motion tokens `T0`–`T4`) và font assets. Không chứa JSX hay JS framework.
   - `packages/form-validation`: Pure TypeScript functions thuần túy (`zero runtime dependencies`), tái sử dụng logic từ [src/sharedformvalidation.ts](../../../src/sharedformvalidation.ts) cho cả React Islands (`F01`–`F06`) và CMS (`LeadDetail` / `JobsEditor`).
   - `packages/api-client`: Mã TypeScript sinh tự động từ `contracts/openapi/openapi.yaml` qua `openapi-typescript 7.13.0` + `openapi-fetch 0.17.0`.

### 4.3 Cấu trúc cây thư mục Monorepo mục tiêu

#### A. Cây thư mục gốc (Root Monorepo)

```text
WebMinhDuc/
├── .github/
│   ├── CODEOWNERS
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
├── apps/
│   ├── public-web/            # Astro 7.4.14 Hybrid SSR + React 19 Islands
│   ├── cms/                   # React 19.3.1 + Vite 8.4.1 Admin SPA
│   └── backend/               # Java 21 + Spring Boot 4.2.0 + Spring Modulith 2.2.0
├── packages/
│   ├── design-tokens/         # CSS Custom Properties (3-layer tokens + fonts)
│   ├── form-validation/       # Pure TS validators (F01-F06, phone, file metadata)
│   └── api-client/            # Generated OpenAPI 3.1.1 TS types + openapi-fetch client
├── contracts/
│   └── openapi/
│       └── openapi.yaml       # Single Source of Truth API Contract (OpenAPI 3.1.1)
├── infra/
│   ├── caddy/                 # Caddyfile (VPS reverse proxy, micro-cache, purge)
│   ├── compose/               # docker-compose.yml (local/staging integration)
│   └── scripts/               # Backup, restore, healthcheck, smoke scripts
├── tests/
│   ├── e2e/                   # Playwright E2E + axe + 5-locale + responsive matrix
│   └── legacy-prototype/      # Historical prototype verification scripts (in transition)
├── docs/                      # Architecture, Requirements, Decisions, Operations
├── package.json               # Root workspace scripts (pnpm 12.25.1)
├── pnpm-workspace.yaml        # Workspace declaration (apps/*, packages/*)
└── tsconfig.base.json         # Shared TypeScript strict compiler options
```

#### B. `apps/public-web/` (Astro 7.4.14 Hybrid SSR + React 19 Islands)

```text
apps/public-web/
├── astro.config.mjs           # Hybrid SSR, @astrojs/react 7.1.9, node/cloudflare adapter switch
├── package.json               # Depends on @minhduc/design-tokens, @minhduc/api-client, @minhduc/form-validation
├── public/                    # Verified brand assets, fonts, video MP4/WebM, favicon, robots.txt
└── src/
    ├── layouts/
    │   └── BaseLayout.astro   # HTML shell, hreflang, canonical, JSON-LD, 3-layer CSS tokens
    ├── components/            # Zero-JS .astro components (Footer, Masthead, ServiceCards, EditorialCard)
    ├── islands/               # Selective React 19.3.1 Islands (client:load / client:visible)
    │   ├── HeaderIsland.tsx
    │   ├── HomeHeroIsland.tsx
    │   ├── PartnersStripIsland.tsx
    │   ├── JobsFilterIsland.tsx
    │   ├── FormF01F02Island.tsx
    │   ├── FormF03F04Island.tsx
    │   ├── FormF05F06Island.tsx
    │   └── SupportToolsIsland.tsx
    ├── i18n/                  # Explicit Astro i18n routing & UI dictionaries (vi, en, zh-Hans, ko, ja)
    ├── lib/                   # Server-side data loaders via @minhduc/api-client, SEO & redirect helpers
    ├── styles/                # Scoped Astro CSS matching Live (prototype@994141da)
    └── pages/                 # Localized & root Astro SSR routes (/, /en/*, /zh/*, /ko/*, /ja/*)
```

#### C. `apps/cms/` (React 19.3.1 + Vite 8.4.1 Feature-Based SPA)

```text
apps/cms/
├── index.html                 # Static SPA entry (noindex, lang="vi")
├── vite.config.ts             # Dev proxy /api/v1/cms/** -> backend, build static assets
├── package.json               # Depends on @minhduc/design-tokens, @minhduc/api-client, @minhduc/form-validation
└── src/
    ├── app/                   # Router, TanStack Query client, AuthGuard, UnsavedGuard
    ├── features/              # Package-by-Feature slices (chỉ Tiếng Việt)
    │   ├── auth/              # Login, session status, password policy
    │   ├── overview/          # Operational queue counters & recent audit summary
    │   ├── content/           # Articles, Events, PageBlocks editor, revision & publish
    │   ├── jobs/              # JobPosting editor (standard & internal), 6 filters, expiry/status
    │   ├── education/         # EducationProgram editor & open/closed status
    │   ├── media/             # Public media library + rights metadata management
    │   ├── localization/      # 5-locale translation side-by-side & approval workflow
    │   ├── leads/             # 6-queue F01-F06 inbox, F03 duplicate merge, CSV & Sheets export
    │   └── ai-gated/          # Feature-flagged UI stub (disabled until MDV2-AI-001 approval)
    ├── shared/                # CMS-local layout shell (Sidebar, Drawer, Modal, Toast, DataTable)
    └── main.tsx
```

#### D. `apps/backend/` (Java 21 + Spring Boot 4.2.0 + Spring Modulith 2.2.0)

```text
apps/backend/
├── mvnw / mvnw.cmd            # Pinned Maven Wrapper
├── pom.xml                    # Single Maven POM (Spring Boot 4.2, Modulith 2.2, PostgreSQL, Flyway)
└── src/
    ├── main/
    │   ├── java/com/minhduc/web/
    │   │   ├── MinhDucApplication.java
    │   │   ├── shared/        # Cross-cutting kernel (Clock, Pagination, ErrorProblemDetail, Outbox SPI)
    │   │   ├── identity/      # AdminAccount, Spring Session JDBC, CSRF, SecurityFilterChain
    │   │   ├── content/       # Package-by-Feature + Selective Hexagonal (api, application, domain, infrastructure)
    │   │   ├── services/      # Lean CRUD flat package (Controller, Service, Repository, Entity/Record)
    │   │   ├── jobs/          # JobPosting aggregate & filters (api, application, domain, infrastructure)
    │   │   ├── education/     # Lean CRUD flat package (Controller, Service, Repository, Entity/Record)
    │   │   ├── leads/         # F01-F06 LeadSubmission aggregate & dedupe (api, application, domain, infrastructure)
    │   │   ├── media/         # Public assets & F04/F06 private storage (api, application, domain, infrastructure)
    │   │   ├── localization/  # 5-locale translation & VI fallback (api, application, domain, infrastructure)
    │   │   ├── integration/   # Outbox dispatcher, Caddy purge, Google Sheets 6-tab ACL
    │   │   ├── audit/         # Append-only AuditEvent listener & query API
    │   │   └── ai/            # @ConditionalOnProperty("minhduc.features.ai.enabled") — gated off
    │   └── resources/
    │       ├── application.yml
    │       └── db/migration/  # Flyway 13.13.0 SQL migrations (V001__..., V002__...)
    └── test/
        └── java/com/minhduc/web/
            ├── ArchitectureFitnessTest.java  # Spring Modulith verify() + ArchUnit rules
            └── <module>/                     # @ApplicationModuleTest & Testcontainers PostgreSQL
```

#### E. `packages/*`, `contracts/`, `infra/`, `tests/e2e/`

```text
packages/
├── design-tokens/             # package.json, src/brand-colors.css, src/brand-type.css, src/semantic.css
├── form-validation/           # package.json, src/forms.ts, src/phone.ts, src/attachments.ts
└── api-client/                # package.json, src/generated/schema.d.ts, src/client.ts

contracts/
└── openapi/
    ├── openapi.yaml           # Root OpenAPI 3.1.1 spec
    └── components/            # Modular schemas (public-forms, cms-leads, jobs, content, errors)

infra/
├── caddy/Caddyfile            # Routing public-web, cms.<domain>, /api/v1/**, micro-cache
├── compose/docker-compose.yml # PostgreSQL 18.7, backend, public-web, cms, caddy
└── scripts/                   # pg_backup.sh, smoke-verify.sh

tests/e2e/                     # Playwright cross-app tests (Public + CMS + Backend + Caddy)
```

### 4.4 Đồ thị phụ thuộc Module & Quy tắc Import

```mermaid
flowchart TD
    CONTRACT["contracts/openapi/openapi.yaml (OpenAPI 3.1.1)"]
    TOKENS["packages/design-tokens (CSS Tokens Only)"]
    VALID["packages/form-validation (Pure TS Rules)"]
    CLIENT["packages/api-client (Generated TS + openapi-fetch)"]

    PUB["apps/public-web (Astro 7.4 + React Islands)"]
    CMS["apps/cms (React 19 + Vite 8 SPA)"]
    BE["apps/backend (Spring Boot 4.2 + Spring Modulith 2.2)"]
    PG["PostgreSQL 18.7 + Flyway 13.13"]

    CONTRACT -->|"openapi-typescript 7.13"| CLIENT
    CONTRACT -.->|"OpenAPI conformance test"| BE

    PUB --> TOKENS
    PUB --> VALID
    PUB --> CLIENT

    CMS --> TOKENS
    CMS --> VALID
    CMS --> CLIENT

    PUB -.->|"HTTP /api/v1/public/**"| BE
    CMS -.->|"HTTP Same-Origin /api/v1/cms/**"| BE
    BE --> PG
```

#### Quy tắc kiểm soát phụ thuộc (Import Restrictions)

| Ranh giới | Quy tắc BẮT BUỘC | Công cụ thực thi tự động |
|---|---|---|
| **Không import chéo giữa `apps/*`** | `apps/public-web` **CẤM** import từ `apps/cms` và ngược lại. Mọi chia sẻ phải qua `packages/{design-tokens,form-validation,api-client}`. | `eslint-plugin-boundaries` + `pnpm` workspace isolation |
| **Không UI React trong `packages/*`** | `packages/form-validation` và `packages/api-client` **CẤM** `dependencies`/`peerDependencies` tới `react`, `react-dom`, `astro`. Không tạo `packages/ui-primitives`. | ESLint `no-restricted-imports` + `package.json` audit |
| **Ranh giới 4 lớp trong các module Selective Hexagonal** | Với các module DDD (`content`, `jobs`, `leads`, `media`, `integration`), `domain` **CẤM** import `infrastructure`, `api`, hoặc Spring Web/JPA controllers; `api` chỉ gọi `application`; chỉ `infrastructure` chứa JPA `@Entity` / HTTP clients. Các module Lean CRUD (`services`, `education`, `audit`, `identity`) dùng cấu trúc phẳng gọn (`Controller`, `Service`, `Repository`, `Entity/Record`) không cần 4 lớp. | ArchUnit rules trong `ArchitectureFitnessTest.java` |
| **Ranh giới giữa 10 module Backend** | Module A **CẤM** import package `domain`, `infrastructure`, `api` nội bộ của Module B; chỉ giao tiếp qua `@NamedInterface` (`application` port/DTO) hoặc Domain Events. | `ApplicationModules.of(MinhDucApplication.class).verify()` |
| **Chặn Flagship R4 leakage** | Cấm import `flagshipvisual.css` hoặc token `--flagship-*` vào `packages/design-tokens` hay `apps/public-web`. | CSS linter / CI grep guard |

### 4.5 Cấu hình môi trường, Versioning, Ownership & Tổ chức Test

1. **Quản lý biến môi trường (`.env` separation):**
   - Root repo chỉ chứa các tệp mẫu không có secret: `apps/backend/.env.example`, `apps/public-web/.env.example`, `apps/cms/.env.example`.
   - `apps/cms` không giữ bất kỳ API secret nào (xác thực hoàn toàn bằng HttpOnly session cookie `__Host-mdv_admin`).
   - `apps/public-web` chỉ nhận `PUBLIC_SITE_ORIGIN`, `INTERNAL_API_BASE_URL` (chỉ dùng phía Astro SSR server), và `CACHE_PURGE_TOKEN` (nếu cần ở lớp edge).
2. **Versioning & Release Manifest:**
   - Gắn 1 Git tag phiên bản chung (SemVer) cho toàn bộ Monorepo khi phát hành Production, kết hợp release manifest schema hiện có tại [docs/releases/manifest.schema.json](../../releases/manifest.schema.json).
3. **Multi-Agent Ownership (`CODEOWNERS` & Writer Isolation):**
   - Cấu trúc `apps/*`, `packages/*` và `apps/backend/.../<module>/` ánh xạ trực tiếp tới từng writer agent độc lập (ví dụ: Worker Public Web chỉ chạm `apps/public-web/`, Worker Backend Leads chỉ chạm `apps/backend/.../leads/`). Các tệp dùng chung (`contracts/openapi/openapi.yaml`, `packages/design-tokens/`, `packages/form-validation/`) có cơ chế gate/contract freeze trước khi tách nhánh song song.
4. **Tổ chức kiểm thử (Test Pyramid Mapping):**
   - Unit tests đặt cạnh module (`apps/backend/src/test/...`, `packages/form-validation/test/`).
   - Module integration tests (`@ApplicationModuleTest` + PostgreSQL container) trong `apps/backend/src/test/`.
   - Cross-app E2E + visual + 5-locale + responsive `320`–`1920px` + Option A CMS 16 AC trong `tests/e2e/` (Playwright).

---

## 5. Alternatives

| Phương án | Phân tích | Lý do loại bỏ |
|---|---|---|---|
| **Polyrepo (3–4 repo tách biệt)** | Tách `minhduc-public`, `minhduc-cms`, `minhduc-backend`, `minhduc-contracts`. | Phải xuất bản package npm nội bộ (`@minhduc/api-client`, `@minhduc/design-tokens`) qua registry riêng, đồng bộ multi-repo PR rất chậm khi thay đổi 1 trường form `F01`, và phá vỡ mô hình 1 repo hệ thống hồ sơ (`github-control-plane.md`). |
| **Chia sẻ `packages/ui-primitives` (React)** | Đóng gói Button, Input, Modal, Table dùng chung cho Public Web và CMS. | Làm Astro Public Web phụ thuộc React cho các trang đọc tĩnh (phá vỡ Zero-JS), trộn lẫn CSS thiết kế thương hiệu với UI bảng quản trị, tăng rủi ro regression giao diện Live. |
| **Turborepo / Nx ngay tại MVP** | Cài đặt công cụ điều phối cache build nâng cao. | Over-engineering với 2 app + 3 package nhẹ; tốn thêm cấu hình pipeline không đem lại lợi ích rõ rệt ở MVP. |
| **Maven Multi-Module (11 sub-modules)** | Tách mỗi module Spring thành 1 artifact `.jar` riêng trong reactor. | Tăng độ phức tạp POM/dependency management trong khi Spring Modulith 2.2.0 đã thực thi ranh giới compile/runtime ngay trong 1 single Maven build. |

---

## 6. Trade-offs

- **Lặp lại một lượng nhỏ markup UI đơn giản (Modal/Badge/Button) giữa `.astro` và `apps/cms` vs Giữ Astro Zero-JS:** Chấp nhận viết riêng component `.astro` siêu nhẹ cho Public Web và React component cho CMS để đổi lấy **0 KB JS overhead trên các trang đọc SEO** và quyền tự do tiến hóa UI CMS độc lập.
- **Một Monorepo chung Java + JS vs Build Toolchain kép:** Runner CI cần cài cả JDK 21 (`Temurin`) và Node/pnpm (`12.25.1`), nhưng được lọc thông minh qua `paths` filter hoặc kiểm tra toàn diện khi chạm `contracts/`.

---

## 7. Risks

1. **Rủi ro lệch phiên bản OpenAPI Client (`packages/api-client`):** Developer sửa backend DTO hoặc `openapi.yaml` nhưng quên chạy codegen cho frontend. *Giảm thiểu:* CI bước `contract-verify` chạy `pnpm --filter @minhduc/api-client generate` và kiểm tra `git diff --exit-code`.
2. **Rủi ro import nhầm từ `apps/public-web` vào `apps/cms`:** *Giảm thiểu:* Khai báo TypeScript path aliases cô lập từng app và bật `eslint-plugin-boundaries` fail build ngay khi vi phạm.
3. **Rủi ro phình to lịch sử Git do file media nhị phân (`public/assets/`, `public/mirror/`):** *Giảm thiểu:* Loại bỏ toàn bộ `public/mirror/www.hr2b.com/` trong quá trình migration và chỉ giữ asset sản phẩm đã tối ưu WebP/MP4/WebM đã xác minh bản quyền.

---

## 8. Implementation Guidance

1. Tạo `pnpm-workspace.yaml` với `packages: ["apps/public-web", "apps/cms", "packages/*"]` và khóa `packageManager: "pnpm@12.25.1"` trong root `package.json`.
2. Khởi tạo `packages/design-tokens` từ [src/brand-colors.css](../../../src/brand-colors.css) và [src/brand-type.css](../../../src/brand-type.css) trước tiên; bỏ qua hoàn toàn [src/flagshipvisual.css](../../../src/flagshipvisual.css).
3. Khởi tạo `packages/form-validation` từ [src/sharedformvalidation.ts](../../../src/sharedformvalidation.ts) kèm test vector chuẩn cho `F01`–`F06` và giới hạn tệp `F04`/`F06`.
4. Khóa `contracts/openapi/openapi.yaml` (OpenAPI 3.1.1) trước khi khởi tạo đồng thời 3 luồng: `apps/backend`, `apps/public-web`, `apps/cms`.
5. Cấu hình `ArchitectureFitnessTest.java` ngay từ commit đầu tiên của `apps/backend` để mọi module mới thêm vào đều chịu kiểm tra ranh giới tự động.

---

## 9. Acceptance Criteria

- [ ] **AC-R01:** `pnpm install --frozen-lockfile` và `pnpm -r build` hoàn tất sạch sẽ với đúng 2 JS apps (`apps/public-web`, `apps/cms`) và 3 packages (`packages/design-tokens`, `packages/form-validation`, `packages/api-client`). Không tồn tại `packages/ui-primitives`.
- [ ] **AC-R02:** `./mvnw test` tại `apps/backend` biên dịch thành công trên Java 21 LTS và pass toàn bộ ArchUnit + Spring Modulith `ApplicationModules.verify()`.
- [ ] **AC-R03:** CI kiểm chứng không có `packages/*` nào phụ thuộc `react`, `react-dom`, hoặc `astro`; không có import chéo giữa `apps/public-web` và `apps/cms`.
- [ ] **AC-R04:** Kiểm tra `openapi-typescript` xác nhận `packages/api-client` khớp 100% với `contracts/openapi/openapi.yaml`.

---

## 10. References

- [Canonical GitHub Architecture](../github-control-plane.md)
- [CI and QA Limits](../../operations/ci-and-qa.md)
- [Release Manifest Schema](../../releases/manifest.schema.json)
- [Current Package Manifest](../../../package.json)
- [Current Vite Configuration](../../../vite.config.ts)
- [CODEOWNERS](../../../.github/CODEOWNERS)
