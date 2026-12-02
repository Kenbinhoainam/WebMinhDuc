# 16 — Dependency Decision Matrix (`S3-PRE-02`)

**Document ID:** `MDV2-S3-PRE-02-16`  
**Role:** A11 (Dependencies & AI-Native Governance) — Worker W5  
**Baseline:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (Research Branch: `docs/s3-pre-02-system-architecture`)  
**Version Verification Date:** `2026-12-02` (Verified via npm registry & Maven Central)  
**Status:** Architecture & Design Blueprint (`RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY`)

---

## 1. Purpose

Tài liệu này thiết lập **Ma trận Quyết định Phụ thuộc (Dependency Decision Matrix)** thống nhất cho toàn bộ hệ thống MinhDucWeb trên cả 4 không gian làm việc (`apps/public-web`, `apps/cms`, `apps/backend`, và shared tooling/testing). Mục tiêu nhằm:
1. Chốt danh sách công nghệ, runtime và thư viện được phép sử dụng trong giai đoạn triển khai production dựa trên phiên bản ổn định đã xác minh ngày `2026-12-02`.
2. Đảm bảo mọi dependency được đánh giá đầy đủ **10 tiêu chí bắt buộc**: `Name`, `Verified Stable Version`, `Purpose`, `Alternative`, `License`, `Security`, `Maintenance Status`, `Compatibility`, `Bundle/Runtime Impact`, và `Decision` (`ADOPT` / `CONDITIONAL` / `DEFER` / `REJECT`).
3. Ngăn chặn tình trạng phình kích thước JavaScript trên Public Web, lệch phiên bản giữa các AI worker, và rủi ro chuỗi cung ứng (*supply-chain risk*) hoặc xung đột giấy phép nguồn mở.

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Toàn bộ runtime, build tooling, framework và thư viện của:
  - **Runtimes & Monorepo:** Node.js, pnpm, Java Temurin, Maven Wrapper, PostgreSQL, TypeScript.
  - **Public Web (`apps/public-web`):** Astro stack, adapters, React Islands, typed API fetch client, CSS strategy.
  - **CMS (`apps/cms`):** React, Vite, Router, TanStack Query/Table, RHF/Zod, Radix UI, Tiptap, Sonner, Lucide và các thư viện đã đánh giá để `DEFER`/`REJECT` (`zustand`, `tailwindcss`, Redux Toolkit).
  - **Backend (`apps/backend`):** Spring Boot, Spring Modulith, Flyway, ArchUnit, Testcontainers, SpringDoc OpenAPI, MapStruct, cùng các thành phần hạ tầng đã loại trừ ở MVP (Redis, Meilisearch, Kafka, Strapi/Payload, Next.js).
  - **Testing & Codegen:** `openapi-typescript`, Vitest, Testing Library, Playwright, Axe-core, JUnit 5/Mockito, WireMock, Storybook.

### Ngoài phạm vi (Out-of-Scope)
- Không chỉnh sửa [package.json](../../../package.json) hay thêm `node_modules` trong nhiệm vụ thiết kế `S3-PRE-02`.
- Không bao gồm các dịch vụ AI tùy chọn (`AI-01..10` / `AC-27`) hay tích hợp mở rộng chưa được PO phê duyệt (`MDV2-DEC-005`).

---

## 3. Current State

Qua kiểm tra [package.json](../../../package.json) và [RISKS-AND-DEPENDENCIES.md](../../../RISKS-AND-DEPENDENCIES.md) ở baseline `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`:

1. **Dependencies hiện tại của Prototype:**
   - `dependencies`: `react@^19.2.0`, `react-dom@^19.2.0`, `react-router-dom@^7.9.6`, `lucide-react@^0.468.0`.
   - `devDependencies`: `vite@^7.2.2`, `typescript@^5.9.3`, `@vitejs/plugin-react@^5.0.0`, `jsdom@^31.0.1`, `@types/node@^22.10.0`, `@types/react@^19.2.0`, `@types/react-dom@^19.2.0`.
   - `npm audit --omit=dev --audit-level=high` trong [governance-ci.yml](../../../.github/workflows/governance-ci.yml) hiện sử dụng Node `24.15.0` và `npm ci`.
2. **Những điểm cần nâng cấp & chuẩn hóa khi sang Production Monorepo:**
   - Chưa có workspace manager `pnpm` (`pnpm-workspace.yaml`) nên chưa tách biệt được dependency graph giữa Public Web (`astro`) và CMS (`react` + `vite`).
   - Chưa có Java/Spring Boot backend, PostgreSQL driver/Flyway, OpenAPI codegen (`openapi-typescript` + `openapi-fetch`) hay các test frameworks (`vitest`, `@playwright/test`).
   - Trên npm đã xuất hiện một số major versions mới hơn (`typescript@7.0.2`, `react-router@8.5.3`) cần được đánh giá minh bạch giữa độ ổn định hệ sinh thái và nâng cấp sớm.

---

## 4. Proposed Design

### 4.1 Quy trình phê duyệt & Phân loại quyết định (Supply-Chain Gate)

Mọi dependency trong dự án được gắn một trong 4 nhãn:
- **`ADOPT`:** Được phép dùng mặc định trong phạm vi module quy định.
- **`CONDITIONAL`:** Chỉ được phép bật trong điều kiện/profile cụ thể (VD: dev-only, Preview adapter, hoặc khi có bằng chứng đo đạc nhu cầu).
- **`DEFER`:** Tạm hoãn ở MVP; có thể tái đánh giá sau Go-Live qua ADR.
- **`REJECT`:** Cấm đưa vào mã nguồn sản phẩm.

```mermaid
flowchart LR
    REQ["Need New Library"] --> CHECK1["1. Check Existing Matrix (Doc 16)"]
    CHECK1 -->|In ADOPT| USE["Use Pinned Version"]
    CHECK1 -->|In DEFER or REJECT| BLOCK["Blocked Unless Approved ADR"]
    CHECK1 -->|Not Listed| EVAL["2. Evaluate 10 Fields (License, CVE, Bundle, Parity)"]
    EVAL --> AUDIT["3. pnpm audit and License Check"]
    AUDIT --> ADR["4. Update Doc 16 + ADR + Reviewer Approval"]
```

---

### 4.2 Matrix A — Runtimes & Monorepo Tooling

| Name | Verified Stable Version | Purpose | Alternative | License | Security | Maintenance Status | Compatibility | Bundle/Runtime Impact | Decision |
|---|---|---|---|---|---|---|---|---|---|
| **Node.js** | `24.22.3` LTS | Runtime cho Astro SSR (`@astrojs/node`), Vite build & tooling | Node 22 LTS / Bun | MIT-style (OpenJS) | Active LTS security patches; chạy non-root container | Active LTS | Tương thích Astro `7.4`, Vite `8.4`, `jsdom@31` | Base image `node:24.22.3-alpine` (~55MB compressed) | **ADOPT** |
| **pnpm** | `12.25.1` | Monorepo workspace manager (`apps/*`, `packages/*`), strict phantom-deps prevention | npm workspaces / Yarn Berry | MIT | Content-addressable store + strict `pnpm-lock.yaml` | Active | Tương thích Node `24.22.3` qua Corepack | Zero runtime impact; giảm ~40-60% đĩa CI cache | **ADOPT** |
| **Java (Eclipse Temurin)** | `21.0.13.1+2` LTS | Runtime & JDK biên dịch cho Spring Boot Backend | Java 25 / GraalVM Native | GPLv2+CE (OpenJDK) | Quarterly CPU security updates từ Adoptium | Active LTS | Yêu cầu tối thiểu bởi Spring Boot `4.2.0` | JRE container ~180MB; JVM startup ~2-4s | **ADOPT** |
| **Maven Wrapper (`mvnw`)** | `3.10.2` | Build tool chuẩn hóa cho `apps/backend`, khóa version build không phụ thuộc máy local | Gradle Wrapper | Apache-2.0 | Xác minh `mvnw` wrapper checksum trong Git | Active | Hỗ trợ đầy đủ Spring Boot `4.2.0` & Java 21 | Zero runtime impact | **ADOPT** |
| **PostgreSQL** | `18.7` | CSDL quan hệ chính, Spring Session JDBC, Transactional Outbox, Full-text/filter | MySQL 8.4 / MariaDB | PostgreSQL License (Permissive) | Cổng `5432` đóng nội bộ Docker network; hỗ trợ SCRAM-SHA-256 & WAL PITR | Active | Tương thích Flyway `13.13.0` & Hibernate/Spring Boot `4.2.0` | Container ~512MB–2GB RAM tùy pool/cache VPS | **ADOPT** |
| **TypeScript** | `6.0.3` | Static type checking cho `public-web`, `cms`, `packages/*` (`7.0.2` đã có trên npm nhưng pin `6.0.3` chờ hệ sinh thái Astro/Vite xác minh) | JSDoc + JS | Apache-2.0 | Dev/build-time only; 0 CVE runtime | Active (`6.0.x` stable; `7.0.2` newest) | Tương thích 100% Astro `7.4.14`, Vite `8.4.1`, `@tanstack/*` | Zero runtime bundle (compile-time erased) | **ADOPT** *(Pin `6.0.3`; DEFER `7.0.2`)* |

---

### 4.3 Matrix B — Public Web (`apps/public-web`)

| Name | Verified Stable Version | Purpose | Alternative | License | Security | Maintenance Status | Compatibility | Bundle/Runtime Impact | Decision |
|---|---|---|---|---|---|---|---|---|---|
| **astro** | `7.4.14` | Hybrid SSR+Cache+Purge framework, Islands Architecture (zero JS mặc định cho nội dung tĩnh, tối ưu SEO/LCP) | Next.js 15/16 / SvelteKit | MIT | Giảm tối đa bề mặt JS client; hỗ trợ CSP & SSR header control | Active | Tương thích Node `24.22.3`, React `19.3.1` | Core HTML-first; 0 KB client JS cho trang tĩnh | **ADOPT** |
| **@astrojs/react** | `7.1.9` | Mount các React `19.3.1` Islands có chọn lọc (Forms F01–F06, Job Filters, Interactive Search/Drawer) | Preact / Vanilla Web Components | MIT | Chỉ hydrate component có directive `client:*` | Active (Official Astro) | Khớp `astro@7.4.14` & `react@19.3.1` | Server renderer + lightweight island loader | **ADOPT** |
| **@astrojs/node** | `11.1.15` | SSR standalone adapter cho VPS Staging & Production | `@astrojs/cloudflare` trên VPS (không khả thi) | MIT | Chạy behind Caddy reverse proxy; không expose thẳng internet | Active (Official Astro) | Khớp `astro@7.4.14` & Node `24.22.3` | Runtime container ~80–150MB RAM | **ADOPT** |
| **@astrojs/cloudflare** | `14.4.10` | SSR adapter chuyên dụng cho **Cloudflare Pages Preview** (giữ parity URL preview theo `preview-first-policy.md`) | Vercel adapter | MIT | Chỉ chạy cho môi trường Preview không chứa PII Prod | Active (Official Astro) | Khớp `astro@7.4.14`; **lưu ý khác runtime Node** (xem Doc 15 §4.4) | Edge bundle < 1MB; không dùng ở VPS Prod | **CONDITIONAL** *(Preview Only)* |
| **@astrojs/sitemap** | `3.7.7` | Tự động sinh `sitemap.xml` đa ngôn ngữ (5 locales) từ routes công khai | Custom Astro endpoint | MIT | Chỉ index các public routes (`minhducvina.vn`), loại trừ draft/noindex routes; CMS tách riêng trên `cms.<domain>` | Active (Official Astro) | Khớp `astro@7.4.14` | Build-time / SSR metadata only; 0 KB client JS | **ADOPT** |
| **react & react-dom** | `19.3.1` | UI runtime cho các Islands tương tác (`F01–F06`, bộ lọc việc làm) và dùng chung cho CMS | Preact / SolidJS | MIT | Đã vá các khuyến cáo bảo mật React 19; đồng nhất phiên bản với CMS | Active (Meta) | Đồng bộ trên toàn monorepo (`public-web` + `cms`) | Chỉ tải ở trang có interactive island (~45–50KB gzip cùng scheduler) | **ADOPT** |
| **openapi-fetch** | `0.17.0` | Typed HTTP client siêu nhẹ tiêu thụ schema sinh bởi `openapi-typescript` | Axios / TanStack Query trên Public Web | MIT | Dùng `fetch` gốc, hỗ trợ `credentials: 'include'` & AbortSignal; zero deps | Active | Kết hợp `openapi-typescript@7.13.0` & OpenAPI `3.1.1` | Cực nhỏ (~2KB gzip), phù hợp Public Islands | **ADOPT** |
| **Native CSS Custom Properties + Astro Scoped CSS** | Built-in | Giữ nguyên hệ thống token (`brand-colors.css`, `brand-type.css`) và bảo toàn Live visual baseline (`prototype@994141da`) | `tailwindcss@4.3.5` | N/A (Web Standard) | Zero external CSS build plugin risk | W3C Standard | Tương thích mọi trình duyệt mục tiêu | Tối ưu nhất: CSS scoped tự động tách chunk theo trang | **ADOPT** |

---

### 4.4 Matrix C — CMS (`apps/cms`)

| Name | Verified Stable Version | Purpose | Alternative | License | Security | Maintenance Status | Compatibility | Bundle/Runtime Impact | Decision |
|---|---|---|---|---|---|---|---|---|---|
| **vite** | `8.4.1` | Dev server nhanh & bundler sản xuất static SPA cho CMS trên origin `cms.<domain>` | Webpack / Rsbuild | MIT | Build-time only; xuất static hashed assets cho Caddy (`cms.minhducvina.vn`) | Active | Tương thích React `19.3.1` & TypeScript `6.0.3` | Build output tối ưu tree-shaking + code splitting | **ADOPT** |
| **react-router-dom** | `7.18.7` | Client-side routing cho CMS SPA tại root `/` của `cms.<domain>` (`react-router@8.5.3` đã phát hành — giữ `7.18.7` làm pin ổn định, đánh giá nâng cấp sau khi hệ sinh thái ổn định) | TanStack Router | MIT | Hỗ trợ route guards auth session; không giữ PII trong URL params | Active (`7.x` stable) | Kế thừa trực tiếp từ `^7.9.6` trong `package.json` hiện tại | ~18–22KB gzip (chỉ tải trên `cms.<domain>`) | **ADOPT** *(Pin `7.18.7`; DEFER `8.5.3`)* |
| **@tanstack/react-query** | `5.108.4` | Quản lý server state, caching, optimistic updates, retry & invalidation cho 6 queues và CMS entities | SWR / Redux RTK Query | MIT | Tự động refetch khi focus/reconnect; tránh stale data giữa nhiều ADMIN | Active (TanStack) | Tương thích React `19.3.1` & `openapi-fetch@0.17.0` | ~13KB gzip (CMS only) | **ADOPT** |
| **@tanstack/react-table** | `9.3.1` | Headless data table cho danh sách việc làm, bài viết, 6 queues `F01–F06`, bộ lọc & sorting | AG Grid / tự viết table state | MIT | Không tự render HTML thô, tránh XSS khi escape qua React | Active (TanStack) | Tương thích React `19.3.1` & `radix-ui` | ~15KB gzip (CMS only) | **ADOPT** |
| **react-hook-form** | `7.92.0` | Quản lý form hiệu năng cao cho CMS editor và metadata forms (ít re-render) | Formik / TanStack Form | MIT | Uncontrolled refs; tích hợp validation server errors (`ProblemDetail`) | Active | Tương thích React `19.3.1` & `@hookform/resolvers@7.0.10` | ~9KB gzip | **ADOPT** |
| **zod** | `4.6.7` | Runtime schema validation chia sẻ quy tắc form giữa CMS và Public Islands (`F01–F06`) | Valibot / Yup | MIT | Ngăn malformed payload trước khi gửi API; type inference chuẩn TS | Active | Tương thích TS `6.0.3` & `@hookform/resolvers@7.0.10` | ~12–14KB gzip | **ADOPT** |
| **@hookform/resolvers** | `7.0.10` | Cầu nối chính thức giữa `react-hook-form@7.92.0` và `zod@4.6.7` | Viết adapter thủ công | MIT | Zero network/runtime risk | Active | Khớp `react-hook-form@7.92.0` & `zod@4.6.7` | < 2KB gzip | **ADOPT** |
| **radix-ui** | `1.8.1` | Unified Radix UI primitives (Dialog, Dropdown, Tabs, Select, Tooltip, AlertDialog) chuẩn WCAG/keyboard cho CMS | Headless UI / React Aria | MIT | Hỗ trợ sẵn focus trap, `Escape`, `aria-*` attributes | Active (WorkOS) | Tương thích React `19.3.1` | Tree-shakeable theo từng primitive (~15–30KB gzip tổng CMS) | **ADOPT** |
| **@tiptap/react** | `3.35.1` | Rich-text editor (Headless ProseMirror) cho nội dung bài viết Tin tức / Hoạt động / Tuyển sinh | Lexical / Quill / Editor.js | MIT | Lưu/xuất JSON schema có kiểm soát, dễ sanitize ở backend (chống Stored XSS) hơn HTML tự do | Active (Tiptap) | Tương thích React `19.3.1` | Nặng (~60–90KB gzip) → **bắt buộc lazy-load** ở route soạn thảo CMS, **cấm** vào `public-web` | **ADOPT** *(CMS Lazy Chunk Only)* |
| **sonner** | `2.0.8` | Toast notification gọn nhẹ, hỗ trợ accessibility (`aria-live`) cho thao tác ADMIN | React Hot Toast / Radix Toast | MIT | Không render HTML không escape | Active | Tương thích React `19.3.1` | ~4KB gzip | **ADOPT** |
| **lucide-react** | `1.85.0` | Bộ icon SVG thống nhất cho CMS (và tối giản ở Public Islands nếu cần) | Heroicons / Phosphor | ISC | Tree-shakeable ES modules; SVG sạch không script | Active | Nâng cấp từ `^0.468.0` trong repo hiện tại | ~0.5KB/icon khi tree-shake | **ADOPT** |
| **zustand** | `5.1.0` | Client global state store nhẹ | React Context + TanStack Query | MIT | An toàn | Active | Tương thích React 19 | ~1.5KB gzip | **DEFER** *(Chưa cần vì TanStack Query + URL params + Context đủ cho CMS MVP)* |
| **tailwindcss** | `4.3.5` | Utility-first CSS framework | Native CSS Custom Properties | MIT | An toàn | Active | Tương thích Vite 8 | Có nguy cơ làm lệch CSS baseline với Live `prototype@994141da` | **REJECT** *(Public Web)* / **DEFER** *(CMS trừ khi PO duyệt)* |
| **Redux Toolkit** | N/A | Global state container phức tạp | TanStack Query + React Context | MIT | An toàn | Active | Nặng, boilerplate nhiều | ~15KB+ & ép mô hình Flux không cần thiết cho CMS CRUD | **REJECT** |

---

### 4.5 Matrix D — Backend (`apps/backend`)

| Name | Verified Stable Version | Purpose | Alternative | License | Security | Maintenance Status | Compatibility | Bundle/Runtime Impact | Decision |
|---|---|---|---|---|---|---|---|---|---|
| **spring-boot-starter-parent** | `4.2.0` | Nền tảng Backend: WebMVC, Security, Session JDBC, Validation, Actuator, Jackson, Test | Quarkus / Micronaut / Express | Apache-2.0 | BOM chuẩn hóa phiên bản vá lỗ hổng từ Broadcom/Spring | Active | Yêu cầu Java `21.0.13.1+2` LTS | ~45–65MB layered JAR; ~350–600MB JVM heap | **ADOPT** |
| **spring-modulith-bom** | `2.2.0` | Ép kiến trúc Modular Monolith, Application Events, Event Publication Registry (Transactional Outbox support) | Microservices / Multi-module Maven thủ công | Apache-2.0 | Giảm bề mặt tấn công mạng nội bộ so với nhiều microservice | Active | Khớp Spring Boot `4.2.0` | Overhead gần như bằng 0 ở runtime; verify lúc test | **ADOPT** |
| **flyway-core** | `13.13.0` | Versioned SQL schema migrations cho PostgreSQL `18.7` (hỗ trợ Expand/Contract) | Liquibase | Apache-2.0 | Kiểm tra checksum lịch sử migration (`flyway_schema_history`) chống sửa đổi ngầm | Active (Redgate) | Hỗ trợ PostgreSQL `18.7` & Spring Boot `4.2.0` | Chạy lúc startup (~0.5–2s) | **ADOPT** |
| **org.flywaydb:flyway-database-postgresql** | `13.13.0` | Dialect module bắt buộc đi kèm `flyway-core:13.13.0` để hỗ trợ PostgreSQL `18.7` | Liquibase PostgreSQL extension | Apache-2.0 | Khớp checksum & version lock cùng `flyway-core` | Active (Redgate) | Bắt buộc cho Flyway `13.x` trên PostgreSQL `18.7` | Nhỏ (< 500KB JAR) | **ADOPT** |
| **org.apache.tika:tika-core** | `4.2.0` | Xác minh magic-byte MIME thực tế cho tệp đính kèm F04/F06 (JPG/JPEG/PNG/PDF/DOC/DOCX) trước khi chuyển sang ClamAV | Tự đọc magic bytes thủ công | Apache-2.0 | Chỉ dùng `tika-core` (không kéo `tika-parsers` nặng) để tránh lỗ hổng parser ngoài ý muốn | Active (Apache) | Tương thích Java `21.0.13.1+2` | Nhỏ (~1MB JAR; zero external process) | **ADOPT** |
| **com.bucket4j:bucket4j_jdk17-core** | `8.23.0` | In-memory token-bucket rate limiting cho public forms & login endpoints ở MVP (single VPS, không Redis) | Resilience4j RateLimiter / Redis rate limit | Apache-2.0 | Chống spam form & brute-force đăng nhập CMS ở lớp ứng dụng | Active | Hỗ trợ JDK 17/21 & single-JVM deployment | Nhỏ (~200KB JAR; in-memory heap thấp) | **ADOPT** |
| **org.bouncycastle:bcprov-jdk18on** | `1.87` | Cryptographic provider bắt buộc bởi Spring Security `Argon2PasswordEncoder` cho tài khoản ADMIN | BCrypt thuần (không cần BouncyCastle) | MIT / Bouncy Castle License | Thuật toán Argon2id chống GPU/ASIC cracking cho mật khẩu ADMIN | Active (Legion of the Bouncy Castle) | Yêu cầu trực tiếp bởi Spring Security `Argon2PasswordEncoder` trên JDK 21 | ~6MB JAR | **ADOPT** |
| **com.google.apis:google-api-services-sheets** | `v4-rev20261109-2.9.2` | Client chính thức xuất dữ liệu sang Google Sheets 6 tab (Wave P4, chạy qua Transactional Outbox worker) | Gọi REST raw qua `RestClient` | Apache-2.0 | Service Account JSON lưu ngoài Git; preflight kiểm tra quyền & retry thủ công | Active (Google) | Tương thích Java `21` & Spring Boot `4.2.0` | ~2–4MB transitive client deps | **ADOPT** |
| **net.logstash.logback:logstash-logback-encoder** | `9.0` | Xuất structured JSON logs chuẩn cho `stdout` (kèm custom PII redaction mask) | Spring Boot built-in ECS/GELF structured logging | Apache-2.0 / LGPL *(dual-licensed; chọn Apache-2.0)* | Kết hợp pattern/masking chặn rò rỉ SĐT, email, cookie, CSRF | Active | Tương thích Logback & Spring Boot `4.2.0` | Nhỏ (~400KB JAR) | **ADOPT** |
| **org.jspecify:jspecify** | `1.0.1` | Null-safety annotations (`@NullMarked`, `@Nullable`) chuẩn cho toàn bộ API & domain classes | JetBrains / FindBugs JSR-305 annotations | Apache-2.0 | Giảm lỗi `NullPointerException` lúc compile & phân tích tĩnh | Active (JSpecify / Spring 7 / Boot 4 standard) | Chuẩn chính thức của Spring Framework 7 / Spring Boot `4.2.0` | ~10KB JAR (compile/runtime retention nhẹ) | **ADOPT** |
| **archunit-junit5** | `1.5.1` | Kiểm thử tự động quy tắc phụ thuộc package, layer, annotation bảo mật | Checkstyle / PMD đơn thuần | Apache-2.0 | Ngăn lập trình viên/AI vô tình bỏ qua lớp Security/Service | Active | Test scope only (`<scope>test</scope>`) | **0 KB** trong runtime JAR | **ADOPT** |
| **testcontainers-bom** | `2.0.5` | Chạy container `postgres:18.7` thật trong JUnit Integration Tests | H2 in-memory DB | MIT | Test scope only; cô lập hoàn toàn khỏi DB thật | Active (Docker/AtomicJar) | Tương thích Docker Engine trên Linux/macOS/Windows | **0 KB** trong runtime JAR | **ADOPT** |
| **springdoc-openapi-starter-webmvc-ui** | `3.2.1` | Sinh OpenAPI 3.1.1 & Swagger UI phục vụ kiểm chứng contract ở local/dev | Static YAML viết tay không kiểm chứng | Apache-2.0 | **Rủi ro lộ API surface nếu bật ở Prod** → bắt buộc disable (`springdoc.api-docs.enabled=false`, `swagger-ui.enabled=false`) trong `application-prod.yml` | Active | Khớp Spring Boot `4.2.0` | Chỉ nạp ở profile `dev`/`docs` | **CONDITIONAL** *(Dev/Docs Only — Disabled in Prod)* |
| **mapstruct** | `1.6.3` | Annotation processor sinh code map Entity ↔ DTO tại compile time | Java `21` `record` + explicit static mapper methods | Apache-2.0 | Compile-time codegen; không reflection | Active | Cần cấu hình `annotationProcessorPaths` cẩn thận với Lombok/Spring | Zero runtime reflection, nhưng tăng phức tạp codegen | **DEFER / CONDITIONAL** *(Tránh mặc định; ưu tiên explicit Java 21 mapper trừ khi entity > 25 trường lặp lại)* |
| **Resilience4j** | N/A | Thư viện Circuit Breaker / Retry / Bulkhead cho microservices | Transactional Outbox + `Bucket4j` (`8.23.0`) + Spring `RestClient` timeouts + manual ADMIN retry (`AC-14`) | Apache-2.0 | Không cần khi không có hệ thống microservices hay auto-retry ngầm | Active | Dư thừa và xung đột triết lý manual retry của `AC-14` (xem Doc `08`) | Tăng độ phức tạp cấu hình threadpool/aspect không cần thiết | **REJECT / DEFER AT MVP** |
| **Redis / Meilisearch / Kafka / Microservices / K8s / Strapi / Next.js** | N/A | Các thành phần hạ tầng/framework ngoài quyết định kiến trúc thống nhất MVP | PostgreSQL `18.7` (Session + Outbox + Search), Astro + React Vite + Spring Modulith | Hỗn hợp | Tăng bề mặt vận hành & chi phí bảo mật khi chưa có nhu cầu đo đạc | N/A | Không phù hợp ràng buộc single VPS MVP | Tăng gấp 2–4x RAM/VPS & độ phức tạp vận hành | **REJECT (MVP)** |

---

### 4.6 Matrix E — Testing, Contract, Lint & Static Quality Tooling

| Name | Verified Stable Version | Purpose | Alternative | License | Security | Maintenance Status | Compatibility | Bundle/Runtime Impact | Decision |
|---|---|---|---|---|---|---|---|---|---|
| **openapi-typescript** | `7.13.0` | Sinh TypeScript types chuẩn từ `contracts/openapi.yaml` (OpenAPI 3.1.1) | OpenAPI Generator (Java/TS nặng hơn) | MIT | Build/codegen-time only | Active | Khớp `openapi-fetch@0.17.0` & TypeScript `6.0.3` | **0 KB** runtime overhead (chỉ sinh `.d.ts` / types) | **ADOPT** |
| **vitest** | `5.1.2` | Unit & Component test runner cho `public-web` và `cms` | Jest | MIT | Dev/CI only | Active (Vite team) | Chia sẻ pipeline với `vite@8.4.1` & `astro@7.4.14` | **0 KB** production bundle | **ADOPT** |
| **@testing-library/react** | `16.3.3` | Kiểm thử React Islands & CMS UI theo hành vi người dùng | Enzyme (deprecated) | MIT | Dev/CI only | Active | Hỗ trợ React `19.3.1` | **0 KB** production bundle | **ADOPT** |
| **@playwright/test** | `1.65.2` | E2E đa trình duyệt, Visual Regression (4 viewports × 5 locales) | Cypress | Apache-2.0 | Chạy headless Chromium/WebKit/Firefox với dữ liệu synthetic | Active (Microsoft) | Tương thích Node `24.22.3` | **0 KB** production bundle | **ADOPT** |
| **@axe-core/playwright** | `4.14.1` | Tự động phát hiện vi phạm Accessibility (WCAG 2.1 AA) trong Playwright | `pa11y` | MPL-2.0 | **Lưu ý MPL-2.0 (weak copyleft):** chỉ đặt trong `devDependencies` cho test runner, tuyệt đối không import vào app bundle | Active (Deque) | Khớp `@playwright/test@1.65.2` | **0 KB** production bundle | **ADOPT** *(Test-Only)* |
| **JUnit 5 + Mockito** | Managed by Boot `4.2.0` | Backend unit & slice testing | TestNG / Spock | EPL-2.0 / MIT | Test scope only | Active | Đi kèm `spring-boot-starter-test:4.2.0` | **0 KB** runtime JAR | **ADOPT** |
| **WireMock** | Managed / `3.x` compatible Boot `4.2.0` | Stubbing Google Sheets API, ClamAV HTTP bridge, notification webhooks | MockServer | Apache-2.0 | Test scope only; không gửi dữ liệu ra mạng thật | Active | Chạy ổn định với JUnit 5 & Spring Boot `4.2.0` | **0 KB** runtime JAR | **ADOPT** |
| **com.diffplug.spotless:spotless-maven-plugin** | `3.12.0` | Chuẩn hóa format mã nguồn Java/XML/SQL tự động trong Maven build & CI (`spotless:check`) | Checkstyle format rules thủ công | Apache-2.0 | Build/CI plugin only; bảo đảm diff gọn khi nhiều AI agent sửa Java | Active | Tương thích Maven `3.10.2` & Java `21` | **0 KB** runtime JAR | **ADOPT** |
| **com.github.spotbugs:spotbugs-maven-plugin** | `4.10.5.0` | Phân tích tĩnh bytecode Java phát hiện bug tiềm ẩn & lỗ hổng bảo mật cơ bản ở dev/CI | SonarQube server riêng | LGPL-2.1 | **Lưu ý LGPL-2.1:** chỉ chạy dưới dạng build/CI plugin (`CONDITIONAL`), không đóng gói hay phân phối trong runtime JAR | Active | Tương thích Java `21` & Maven `3.10.2` | **0 KB** runtime JAR | **CONDITIONAL** *(Dev/CI Static Analysis Only)* |
| **eslint-plugin-boundaries** | `7.4.5` | Cưỡng chế ranh giới import giữa `apps/public-web`, `apps/cms`, và `packages/*` trên CI | ESLint `no-restricted-imports` thuần | MIT | Dev/CI only; chặn AI worker import chéo trái phép | Active | Tương thích ESLint 9+ & pnpm workspace | **0 KB** production bundle | **ADOPT** |
| **stylelint** | `18.1.0` | Kiểm tra cú pháp, token CSS Custom Properties và ngăn CSS drift trên `public-web` & `cms` | Kiểm tra CSS thủ công | MIT | Dev/CI only | Active | Hỗ trợ CSS hiện đại & Astro Scoped CSS | **0 KB** production bundle | **ADOPT** |
| **@stoplight/spectral-cli** | `6.17.1` | Lint & enforce OpenAPI `3.1.1` style/security rules trên `contracts/openapi.yaml` | OpenAPI parser đơn giản | Apache-2.0 | CI/dev only; phát hiện sớm schema thiếu `RFC 9457` error hoặc thiếu security scheme | Active | Hỗ trợ OpenAPI `3.1.1` | **0 KB** production bundle | **ADOPT** *(CI/Dev)* |
| **Storybook** | N/A | Isolated UI component catalog | Preview URL + Playwright component/page tests | MIT | Dev-only | Active | Thêm build pipeline thứ 3 & cần sync stories với Vite 8 / Astro 7 | Tăng chi phí bảo trì không cần thiết ở MVP | **DEFER** |

---

## 5. Alternatives

1. **Pin `typescript@6.0.3` & `react-router-dom@7.18.7` vs nâng cấp ngay lên `7.0.2` / `react-router@8.5.3`:**
   - Chọn **pin phiên bản ổn định** (`6.0.3` và `7.18.7`) vì toàn bộ toolchain Astro `7.4.14`, Vite `8.4.1`, `@tanstack/react-table@9.3.1`, `@tiptap/react@3.35.1` đã được kiểm chứng mượt mà ở thế hệ này; tránh mất thời gian debug breaking changes compiler/router ở giai đoạn dựng nền tảng.
2. **Explicit Java 21 Record Mappers vs `mapstruct@1.6.3`:**
   - Chọn tránh MapStruct ở mặc định (`DEFER / CONDITIONAL`) vì Java 21 `record` kết hợp static mapper rõ ràng giúp AI worker và reviewer đọc thấy 100% logic chuyển đổi trường (đặc biệt các trường nhạy cảm PII / phone normalization) mà không phụ thuộc code sinh ẩn trong `target/generated-sources`.
3. **Custom CSS Properties + Scoped CSS vs `tailwindcss@4.3.5`:**
   - Giữ CSS Custom Properties ở Public Web để khớp chính xác từng token màu/typography/animation của Live baseline (`prototype@994141da`) và tránh viết lại toàn bộ stylesheet hiện có trong `src/`.

---

## 6. Trade-offs

1. **Đa ngôn ngữ CMS Rich Text (`@tiptap/react@3.35.1`) làm tăng bundle CMS:** Tiptap (~60–90KB gzip) chỉ nằm trong `apps/cms` (phục vụ nhân sự ADMIN nội bộ) và được lazy-load theo route biên tập bài viết; đổi lại hệ thống có cấu trúc dữ liệu ProseMirror JSON sạch, an toàn trước XSS hơn hẳn editor xuất raw HTML tự do.
2. **Giấy phép `MPL-2.0` của `@axe-core/playwright@4.14.1`:** An toàn tuyệt đối về pháp lý vì công cụ này chỉ nằm trong `devDependencies` của test harness, không phân phối trong Docker image hay static bundle khách hàng.
3. **Không dùng `zustand@5.1.0` ở CMS:** Giảm 1 dependency cần học/quản lý; nếu về sau màn hình CMS xuất hiện state phức tạp đa tab không gắn với server cache, có thể mở khóa `zustand` thông qua ADR nhỏ.

---

## 7. Risks

| ID | Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|---|
| `DEP-R01` | **Ô nhiễm bundle Public Web:** AI worker hoặc dev import nhầm `@tiptap/react`, `zod` nặng hoặc `@tanstack/react-table` vào `apps/public-web` | Cao | Thiết lập `eslint-plugin-boundaries:7.4.5` + `no-restricted-imports` + quy tắc `pnpm` workspace tách `package.json` riêng cho từng app; CI kiểm tra size budget của client JS bundle. |
| `DEP-R02` | **Lộ Swagger UI (`springdoc-openapi`) ở Production** | Cao | Tách cấu hình `application-prod.yml` ép cứng `springdoc.api-docs.enabled=false` và `springdoc.swagger-ui.enabled=false`, cộng test tự động xác minh HTTP `404` trên `/swagger-ui.html` ở Staging/Prod profile. |
| `DEP-R03` | **Lỗ hổng CVE mới trong transitive dependencies** | Cao | Bắt buộc commit `pnpm-lock.yaml` & `mvnw`, chạy `pnpm audit --audit-level=high` và Maven OWASP/Dependency check (hoặc GitHub Dependabot) trên mọi PR. |
| `DEP-R04` | **Tự ý nâng cấp major (`ts 7.0.2`, `react-router 8.5.3`) làm gãy peerDependencies** | Trung bình | Cấm auto-bump major trong CI; chỉ nâng cấp khi có ADR kiểm chứng tương thích toàn monorepo. |

---

## 8. Implementation Guidance

1. **Khởi tạo Monorepo Lockfiles:**
   - Sử dụng `pnpm@12.25.1` (`packageManager: "pnpm@12.25.1"` trong root `package.json`) với `pnpm-workspace.yaml` gồm `apps/*` và `packages/*`.
   - Khóa `overrides` (nếu cần) ở root `package.json` để đảm bảo chỉ có **một phiên bản duy nhất** của `react@19.3.1`, `react-dom@19.3.1`, và `typescript@6.0.3` trên toàn workspace.
2. **Phân tách `apps/backend/pom.xml`:**
   - Khai báo `spring-boot-starter-parent:4.2.0`, `<dependencyManagement>` cho `spring-modulith-bom:2.2.0` và `testcontainers-bom:2.0.5`.
   - Đặt `archunit-junit5:1.5.1`, `testcontainers`, `wiremock` ở `<scope>test</scope>`.
3. **Quy trình thêm Dependency mới (Ngoài Matrix này):**
   - Bất kỳ AI agent hay kỹ sư nào muốn thêm thư viện ngoài danh sách `ADOPT` phải mở PR kèm bản cập nhật 10 trường cho tài liệu này và chờ người điều phối/Reviewer phê duyệt trước khi cài đặt.

---

## 9. Acceptance Criteria

1. 100% dependency đề xuất cho `public-web`, `cms`, `backend` và `testing/codegen` được ghi nhận đầy đủ cả 10 trường bắt buộc với đúng phiên bản đã xác minh ngày `2026-12-02`.
2. Toàn bộ thành phần bị loại trừ ở MVP (`Redis`, `Meilisearch`, `Kafka`, `K8s`, `Resilience4j`, `Redux Toolkit`, `tailwindcss` ở Public Web, `Storybook`, `zustand`) được phân loại rõ `REJECT` hoặc `DEFER` kèm lý do kiến trúc.
3. Không có thư viện mang giấy phép `GPL`/`AGPL` trong runtime bundle; `springdoc-openapi` và `spotbugs-maven-plugin` (`LGPL-2.1`) được đánh dấu `CONDITIONAL` (dev/CI only, không phân phối ở Production); `@axe-core/playwright` (`MPL-2.0`) được giới hạn ở `devDependencies`.

---

## 10. References

- [Repository package.json](../../../package.json)
- [RISKS-AND-DEPENDENCIES.md](../../../RISKS-AND-DEPENDENCIES.md)
- [MDV2-ARCH-01 Architecture Status](../../../docs/architecture/architecture-status.md)
- [MDV2-DEC-01 Decision Log](../../../docs/decisions/decision-log.md)
- [Governance CI Workflow](../../../.github/workflows/governance-ci.yml)
- [02 — Architecture Decision and Alternatives](./02-architecture-decision-and-alternatives.md)
- [04 — Astro Public Architecture](./04-astro-public-architecture.md)
- [05 — React Vite CMS Architecture](./05-react-vite-cms-architecture.md)
- [07 — Spring Boot Architecture](./07-spring-boot-architecture.md)
- [08 — Software Design Pattern Catalog](./08-software-design-pattern-catalog.md)
- [14 — Testing Architecture](./14-testing-architecture.md)
- [15 — DevOps and Deployment Architecture](./15-devops-and-deployment-architecture.md)
- [18 — AI-Native Development Governance](./18-ai-native-development-governance.md)
