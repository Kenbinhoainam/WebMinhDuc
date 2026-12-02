# 14 — Testing Architecture (`S3-PRE-02`)

**Document ID:** `MDV2-S3-PRE-02-14`  
**Role:** A09 (DevOps & Testing) — Worker W5  
**Baseline:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (Research Branch: `docs/s3-pre-02-system-architecture`)  
**Status:** Architecture & Design Blueprint (`RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY`)  
**Visual Baseline Reference:** Live (`prototype@994141da4d153c6a148e93dfde270c5578f7d39e`, publish `4485f93bf689acf1719c9344c74369d68a0f5efb`) — *tuyệt đối không lấy nhánh Flagship R4 làm baseline*.

---

## 1. Purpose

Tài liệu này xác định kiến trúc kiểm thử toàn diện cho hệ thống **MinhDucWeb** phiên bản production, bao gồm:
- **Public Web (`apps/public-web`):** Astro `7.4.14` (Hybrid SSR + Cache + Purge) kết hợp React `19.3.1` Islands.
- **CMS (`apps/cms`):** React `19.3.1` + Vite `8.4.1` SPA phục vụ quản trị nội dung và xử lý 6 hàng đợi hồ sơ (`F01–F06`).
- **Backend (`apps/backend`):** Java `21` + Spring Boot `4.2.0` + Spring Modulith `2.2.0` + PostgreSQL `18.7` + Flyway `13.13.0`.

Mục tiêu cốt lõi của kiến trúc kiểm thử là thiết lập hệ thống cổng kiểm soát theo giai đoạn (*stage-gated verification*) nhằm:
1. Đảm bảo khả năng truy vết trực tiếp từ yêu cầu nghiệp vụ (`MDV2-REQ-REG`) và tiêu chí nghiệm thu (`D-01..09`, `AC-01..27`, 16 tiêu chí CMS Option A) tới từng tầng kiểm thử.
2. Bảo vệ các bất biến nghiệp vụ (*business invariants*), đặc biệt là chống trùng lặp hồ sơ `F03` theo khóa `normalized_phone + job_id`, chặn nộp hồ sơ vào tin tuyển dụng đã đóng (`AC-06`), bảo toàn ranh giới module (Spring Modulith + ArchUnit) và tính toàn vẹn của Transactional Outbox khi xuất Google Sheets (`AC-14`).
3. Ngăn chặn hồi quy giao diện, ngữ nghĩa 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`), khả năng tiếp cận (Accessibility) và bảo mật trước khi đưa bản dựng lên Preview và Production.

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Mô hình phân tầng kiểm thử **Testing Trophy** (cho Astro Public Web & React CMS) và **Testing Pyramid** (cho Spring Boot Modulith Backend).
- Đánh giá và chuẩn hóa vai trò của 10 công cụ kiểm thử: `vitest@5.1.2`, `@testing-library/react@16.3.3`, `@playwright/test@1.65.2`, `@axe-core/playwright@4.14.1`, `JUnit 5 + Mockito`, `Testcontainers (2.0.5)`, `Spring Modulith ApplicationModules.verify() + archunit-junit5 (1.5.1)`, `WireMock`, OpenAPI `3.1.1` Contract Validation (`openapi-typescript@7.13.0` / `openapi-fetch@0.17.0`), và đánh giá `Storybook`.
- Ma trận kiểm thử theo 6 cổng giai đoạn: **Local Dev → Pull Request → CI → Preview → Staging → Release Gate**.
- Chiến lược kiểm thử truy vết yêu cầu (`AC-01..27`, CMS Option A 16 AC), kiểm thử đồng thời (*concurrency*), ranh giới module, hồi quy trực quan (*visual regression*), tiếp cận (*accessibility*), bảo mật (*security*) và di trú cơ sở dữ liệu (*Flyway migration*).

### Ngoài phạm vi (Out-of-Scope)
- Không tự đặt ra các ngưỡng hiệu năng định lượng (`PERF-01` như TTFB/LCP mục tiêu tuyệt đối) hoặc tỷ lệ % code coverage bắt buộc khi chưa có phê duyệt chính thức từ Project Owner (`MDV2-DEC-009` trong [Decision Log](../../../docs/decisions/decision-log.md)).
- Không dùng kết quả kiểm thử tự động (JSDOM, Axe-core) để thay thế chứng nhận UAT thủ công trên thiết bị thật hoặc đánh giá WCAG toàn phần bởi chuyên gia.
- Không triển khai mã test thật hay thay đổi thư mục `tests/` trong phạm vi nhiệm vụ nghiên cứu `S3-PRE-02`.

---

## 3. Current State

Qua kiểm tra thực tế mã nguồn và cấu hình CI trong repository hiện tại (`main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`):

1. **Test scripts ở tầng Frontend Prototype ([package.json](../../../package.json)):**
   - Hiện chạy các script Node.js thuần (`node tests/*.mjs`) kết hợp `jsdom@31.0.1` (ví dụ: `test`, `test:seo`, `test:hydration`, `test:sprint`, `test:review`, `test:catalog`, `test:sitemap`, `test:header`, `test:motion`, `test:hero`, `audit:i18n`).
   - Đã có một số kịch bản kiểm thử mô phỏng CMS trong [ci-preview-gate.yml](../../../.github/workflows/ci-preview-gate.yml) như `tests/cms-w1-store.mjs`, `tests/cms-editorial.mjs`, `tests/cms-jobs-leads.mjs`, `tests/cms-ai.mjs`, và script Playwright/Python rời rạc (`tests/cms-integration-chromium.py`, `tests/s2-trace-axe.py`).
2. **Governance & CI Workflows hiện có:**
   - [governance-ci.yml](../../../.github/workflows/governance-ci.yml) tách biệt kiểm tra tài liệu/relay (`check-docs.py`, `test_relay.py`, `scope-and-changes.py`), build/contract JS, `npm audit --omit=dev --audit-level=high`, và `browser-smoke.py` sử dụng Playwright Python + `axe-core` rời trên artifact tĩnh.
   - [ci-preview-gate.yml](../../../.github/workflows/ci-preview-gate.yml) đóng gói artifact tất định (`preview-dist.tar` + `artifact_sha256` + `preview-build-meta.json`).
   - Giới hạn đã được ghi nhận rõ trong [CI and QA Guide](../../../docs/operations/ci-and-qa.md): kiểm tra JSDOM/CSS không chứng minh được responsive thực, assistive technology, hành vi video hay tính năng backend/DB thật.
3. **Khoảng trống kiến trúc (Architectural Gaps) khi chuyển sang Production:**
   - Chưa có unified TypeScript test runner (`Vitest`) hay `@testing-library/react` cho các Astro React Islands và CMS SPA.
   - Chưa có backend Java/Spring Boot, do đó chưa có JUnit 5, Mockito, Testcontainers PostgreSQL, WireMock, ArchUnit hay `ApplicationModules.verify()`.
   - Chưa có hợp đồng OpenAPI 3.1.1 và bài kiểm tra chống lệch schema (*contract drift*) giữa Backend và Frontend.
   - Chưa có bài kiểm thử điều kiện tranh chấp (*concurrency/race condition*) cho `F03` duplicate/merge, khóa tin tuyển dụng hết hạn, outbox retry hay Flyway migration.

---

## 4. Proposed Design

### 4.1 Mô hình phân tầng kiểm thử (Dual Testing Topology)

Kiến trúc mới áp dụng hai mô hình bổ trợ phù hợp với bản chất của từng lớp ứng dụng:
- **Public Web & CMS (`apps/public-web`, `apps/cms`):** Áp dụng **Testing Trophy** — ưu tiên kiểm thử tĩnh (TypeScript strict + OpenAPI generated types + ESLint boundaries) và Integration/Component Tests (`Vitest` + `@testing-library/react`), bao bọc bằng End-to-End/Visual/Accessibility (`Playwright` + `Axe-core`).
- **Backend (`apps/backend`):** Áp dụng **Testing Pyramid** kết hợp **Architecture Verification** — nền rộng là Unit Tests nhanh (`JUnit 5` + `Mockito`), lớp giữa là Architecture Boundaries (`ApplicationModules.verify()` + `ArchUnit`) và Persistence/Integration Tests trên PostgreSQL thật (`Testcontainers` + `Flyway` + `WireMock`), đỉnh là API/E2E Contract Tests.

```mermaid
flowchart TB
    subgraph FE["Frontend Testing Trophy (Astro & React CMS)"]
        FE_STATIC["1. Static Gate: TypeScript 6 + ESLint Boundaries + OpenAPI Types"]
        FE_UNIT["2. Unit Tests (Vitest): i18n fallback, validators, Zod schemas"]
        FE_INT["3. Component & Island Integration (Vitest + Testing Library + Mock API)"]
        FE_E2E["4. E2E, Visual & A11y (Playwright + Axe-core): 4 viewports x 5 locales"]
        FE_STATIC --> FE_UNIT --> FE_INT --> FE_E2E
    end

    subgraph BE["Backend Testing Pyramid (Spring Boot Modulith)"]
        BE_UNIT["1. Domain & Service Unit Tests (JUnit 5 + Mockito)"]
        BE_ARCH["2. Module & Architecture Fitness (Modulith verify + ArchUnit)"]
        BE_INT["3. Integration & Concurrency (Testcontainers PG 18.7 + Flyway + WireMock)"]
        BE_API["4. API & Security Contract Tests (MockMvc / WebTestClient + CSRF/Session)"]
        BE_UNIT --> BE_ARCH --> BE_INT --> BE_API
    end

    FE_E2E --> GATE["Unified Release & Preview Quality Gate"]
    BE_API --> GATE
```

### 4.2 Đánh giá 10 công cụ kiểm thử (Tooling Evaluation Matrix)

| # | Công cụ & Phiên bản | Phạm vi áp dụng | Vai trò & Lý do lựa chọn | Trạng thái |
|---|---|---|---|---|
| 1 | `vitest@5.1.2` | `apps/public-web`, `apps/cms`, `packages/*` | Test runner chuẩn Vite 8 / Astro 7, hỗ trợ TypeScript ESM nguyên bản, chạy song song nhanh thay thế các script `node tests/*.mjs` rời rạc. | **ADOPT** |
| 2 | `@testing-library/react@16.3.3` | React Islands (`public-web`), CMS components (`cms`) | Kiểm thử hành vi DOM hướng người dùng (role, label, keyboard focus, form error states của F01–F06 và CMS forms) tương thích React `19.3.1`. | **ADOPT** |
| 3 | `@playwright/test@1.65.2` | Toàn hệ thống (Public Web + CMS + API) | Chuẩn hóa một framework E2E TypeScript duy nhất (thay thế song song Python Playwright hiện tại) cho navigation 7 nhóm/14 mục, 5 locales, 4 viewports, visual regression và CMS CRUD flows. | **ADOPT** |
| 4 | `@axe-core/playwright@4.14.1` | `apps/public-web`, `apps/cms` | Tích hợp trực tiếp vào Playwright E2E để quét tự động vi phạm WCAG 2.1 AA (contrast, aria, form labels, landmarks) trên các trạng thái động (modal, drawer, validation error). | **ADOPT** |
| 5 | `JUnit 5 + Mockito` (qua `spring-boot-starter-parent:4.2.0`) | `apps/backend` | Kiểm thử unit logic domain (tính chuẩn hóa SĐT, state machine CMS/Queue, chính sách merge/retention) không phụ thuộc I/O (< 50ms/suite). | **ADOPT** |
| 6 | `Testcontainers` (`testcontainers-bom:2.0.5`) | `apps/backend` | Dựng container `postgres:18.7` thật trong test để kiểm chứng Flyway migrations, SQL queries, locking/concurrency, Spring Session JDBC và Transactional Outbox (không dùng H2 in-memory). | **ADOPT** |
| 7 | `Spring Modulith` (`2.2.0`) + `archunit-junit5:1.5.1` | `apps/backend` | `ApplicationModules.verify()` đảm bảo các module trong monolith không tham chiếu vòng và tôn trọng ranh giới công khai; ArchUnit kiểm soát layering, annotation bảo mật và quy ước gói. | **ADOPT** |
| 8 | `WireMock` | `apps/backend` | Giả lập tất định các tích hợp ngoài qua HTTP (Google Sheets API, ClamAV HTTP bridge hoặc webhook thông báo), test timeout, HTTP 429/500, partial errors và idempotency keys. | **ADOPT** |
| 9 | OpenAPI `3.1.1` Contract Validation (`openapi-typescript@7.13.0` + `openapi-fetch@0.17.0` + schema assertions) | `contracts/` ↔ `apps/backend` ↔ `apps/public-web`, `apps/cms` | Bảo đảm Frontend và Backend luôn khớp hợp đồng API: sinh type ở build time, kiểm tra drift (`codegen:check`), và assert response/error payload (`RFC 9457 ProblemDetail`) khớp spec ở backend integration tests. | **ADOPT** |
| 10 | `Storybook` | Shared UI / CMS components | Tạm hoãn (**DEFER**) ở giai đoạn MVP. Lý do: số lượng shared React component giữa `public-web` (ít Island tương tác) và `cms` (dùng trực tiếp Radix UI + CSS chuẩn) chưa đủ lớn để bù đắp chi phí bảo trì stories, build pipeline thứ hai và snapshot sync. Sẽ tái đánh giá khi thư viện UI dùng chung vượt ngưỡng phát triển ổn định sau Go-Live. | **DEFER** |

### 4.3 Ma trận kiểm thử theo 6 giai đoạn (Stage-Gated Testing Matrix)

| Giai đoạn | Trigger | Bộ kiểm thử bắt buộc chạy | Dữ liệu / Hạ tầng | Tiêu chí qua cổng (Gate Rule) |
|---|---|---|---|---|
| **1. Local Dev** | Thủ công / Pre-push | TypeScript check (`tsc --noEmit`), `vitest` unit/component theo file đổi, `mvn test` (JUnit 5 + `ApplicationModules.verify()` + ArchUnit), `pnpm codegen:check`. | Không cần Docker nặng cho unit test; có thể bật Docker Compose PG 18.7 cho migration local. | Không lỗi biên dịch, unit & module boundary xanh trước khi push. |
| **2. Pull Request** | `pull_request` (GitHub Actions) | Toàn bộ bước Local + ESLint boundaries + `check-docs.py` + `check-relay.py` + Testcontainers PG 18.7 + Flyway migrate + WireMock API tests + Build Astro (`node` adapter) & Vite CMS + `pnpm audit --audit-level=high`. | GitHub-hosted `ubuntu-24.04` (Docker có sẵn cho Testcontainers); **0 production secrets**; synthetic fixtures (`DEMO-0001`). | 100% check xanh, `git diff --exit-code` sau build/codegen, zero PII/secrets trong diff. |
| **3. CI Integration** | Push lên nhánh `integration/*` / candidate | Toàn bộ PR Gate + Playwright E2E + Axe-core trên bản build cục bộ tích hợp (`public-web` + `cms` + `backend` Testcontainers/Compose) + Flyway clean/repeat-migrate + đóng gói `artifact_sha256`. | Docker Compose CI trong runner; WireMock stub Sheets/AV; **không** chạm Live (`prototype`/`gh-pages`). | Tạo deterministic artifact + `artifact_sha256` + báo cáo PASS/FAIL/BLOCKED minh bạch. |
| **4. Preview** | Sau CI Integration PASS (`preview-deploy.yml`) | Deploy `@astrojs/cloudflare` Preview + CMS Preview; chạy Playwright cross-browser & Visual Regression (4 device classes x 5 locales) đối chiếu Live baseline (`prototype@994141da`), kiểm tra metadata bar (`source_sha`, `build_timestamp`) và `noindex`. | Cloudflare Pages Preview URL + dữ liệu DEMO tách biệt hoàn toàn với Production. | PO truy cập được Preview URL (hoặc ghi nhận `BLOCKED_PREVIEW_CREDENTIALS` nếu chưa cấu hình secrets). |
| **5. Staging** | Candidate chuẩn bị Release | Deploy toàn bộ stack y hệt Production trên VPS Staging (`@astrojs/node` + Caddy 2.x + Spring Boot + PG 18.7 + ClamAV gated): Parity smoke giữa Preview Cloudflare và VPS Node, Expand/Contract migration rehearsal trên bản sao ẩn danh/synthetic, backup & PITR restore test. | Single VPS Staging tương đương phần cứng Production, TLS nội bộ/staging domain. | Chứng minh 0 lỗi runtime parity (`@astrojs/cloudflare` vs `@astrojs/node`), restore DB thành công. |
| **6. Release Gate** | Thủ công (`release-and-rollback.yml`) | Xác minh `source_sha`, `expected_artifact_sha256`, `po_approval_url`, environment protection approval; chạy post-deploy smoke (HTTP status, canonical/hreflang, security headers, healthcheck nội bộ, không lộ `/actuator` hay PII). | VPS Production (hoặc GitHub Pages nếu ở phase prototype theo chính sách hiện hành). | Khớp checksum 100%, PO phê duyệt bằng comment URL hợp lệ, tạo immutable release receipt. |

### 4.4 Truy vết yêu cầu & Bao phủ tiêu chí nghiệm thu (`AC-01..27`, `D-01..09`, CMS Option A 16 AC)

Bảng ánh xạ dưới đây liên kết trực tiếp mã chấp nhận trong [MDV2-AC-01](../../../docs/acceptance/acceptance-baseline.md) và yêu cầu CMS Option A sang tầng kiểm thử cụ thể:

| Nhóm Mã AC / Yêu cầu | Nội dung trọng tâm | Tầng & Công cụ kiểm thử | Kịch bản kiểm chứng bắt buộc |
|---|---|---|---|
| `D-01..09` | Phạm vi demo M01–M07 trên 4 nhóm thiết bị & nhãn demo | Playwright E2E + Visual | Mở trang trên 4 viewports, đối chiếu lối vào B2B/B2C, lọc việc làm mẫu, mock F01/F03 và nhãn `DEMO` minh bạch. |
| `AC-01`, `AC-03`, `AC-17` | Sitemap 7 nhóm / 14 mục con, 5 dịch vụ, điều hướng/CTA, SEO/AEO (canonical, hreflang, sitemap, JSON-LD) | Vitest (route/SEO unit) + Playwright E2E + Astro build output check | Xác minh toàn bộ URL công khai, anchor `/about-us#profile`, không render `JobPosting` JSON-LD cho tin đóng/dữ liệu synthetic chưa phép, `robots` & `sitemap.xml` khớp locale. |
| `AC-02` | Responsive 4 nhóm thiết bị (Mobile, Tablet, Laptop, Desktop) | Playwright Visual & Layout Assertions | Kiểm tra không tràn ngang (`scrollWidth <= innerWidth`), header trong suốt/kính sáng khi cuộn, mobile drawer hoạt động bằng chạm & bàn phím. |
| `AC-04` | 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`), duyệt bản dịch & VI fallback trung thực | Vitest (i18n/fallback logic) + Playwright E2E + Backend API tests | Bản dịch chưa `approved` phải fallback về tiếng Việt kèm nhãn ngôn ngữ trung thực; đổi cờ/ngôn ngữ giữ ngữ cảnh trang hiện tại. |
| `AC-05`, `AC-06` | Lọc việc làm kết hợp (KCN/khu vực/hình thức/ca) & chặn ứng tuyển tin đóng/hết hạn | Vitest + Testcontainers PG integration + Playwright E2E | Test bộ lọc rỗng/kết hợp, reload/back browser; backend trả HTTP `422 Unprocessable Entity` (`JOB_CLOSED`) khi submit F03 vào job `closed` (kể cả khi gọi API trực tiếp), và giữ HTTP `409 Conflict` cho xung đột payload trên cùng `Idempotency-Key`. |
| `AC-07`, `AC-08`, `AC-09` | 6 form (`F01–F06`) đúng trường bắt buộc/tùy chọn, chống submit lặp kỹ thuật, phân 6 hàng đợi | Zod + RHF (`Testing Library`) + Backend MockMvc/Testcontainers | Kiểm chứng từng form với trạng thái pristine, invalid, optional missing, F03 tự gắn `job_id` từ job đang mở, `Idempotency-Key` chống double-click (trùng key + cùng payload trả lại receipt; trùng key + khác payload trả `409 Conflict`), lưu đúng 6 queue tách biệt. |
| `AC-10`, `AC-11` + **CMS Option A (16 AC)** | Quản trị ADMIN (1 role nhiều tài khoản), CMS nội dung/dịch thuật/việc làm/tuyển sinh/media/social drafts, phân công & lịch sử trạng thái | `@testing-library/react` + Spring Modulith integration + Playwright CMS E2E | Bảo phủ 16 AC của CMS Option A (tham chiếu [CMS Architecture](./05-react-vite-cms-architecture.md)): CRUD & state machine `draft -> review -> published`, immutable `publishedSeq` snapshot, 5-locale translation approval workflow, social draft traceability (`sourceRef`), phân công owner thủ công và audit trail bất biến cho 6 queues. |
| `AC-12`, `AC-13` | Nhận diện hồ sơ F03 trùng (`normalized_phone + job_id`) & gộp trước xuất | JUnit 5 + Testcontainers PG 18.7 Concurrency Test + Playwright CMS | Hai SĐT cùng số ở 2 job khác nhau **không** bị coi là trùng; cùng `normalized_phone + job_id` bị gắn cờ trùng; kiểm tra cơ chế merge/chặn xuất hàng loạt theo quyết định `MDV2-DEC-006`. |
| `AC-14` | Xuất Google Sheets 6 tab (thủ công + hằng ngày), preflight quyền/trùng, thông báo lỗi & retry thủ công | WireMock (Google Sheets API) + Testcontainers Outbox test | Preflight fail hoặc Sheets 429/500 ghi trạng thái lỗi + tạo thông báo ADMIN; retry thủ công dùng idempotency key không nhân bản dòng đã xuất. |
| `AC-15`, `AC-16` | Tệp đính kèm F04/F06 (JPG/JPEG/PNG/PDF/DOC/DOCX, `<=3` tệp, `<=5MB/tệp`, `<=15MB` tổng), bảo vệ hồ sơ/session/CSRF | Backend Security Integration Test + ClamAV stub/container + Playwright | Kiểm tra magic bytes (chặn `.exe` đổi tên `.pdf`), quá dung lượng/số lượng, yêu cầu `__Host-mdv_admin` + `X-CSRF-TOKEN` trên mọi mutation ADMIN, chặn truy cập chéo khi chưa đăng nhập (`401`). |
| `AC-18`, `AC-19` | Đo sự kiện không gửi PII; hiệu năng (`PERF-01`) | Playwright Network Interception + Pending PO Baseline | Assert payload analytics không chứa `phone`, `email`, `fullName`; giữ chỗ kịch bản đo Web Vitals sau khi PO chốt điều kiện thiết bị/mạng (`MDV2-DEC-009`). |
| `AC-20..24` | Clean build reproducibility, backup/restore kiểm chứng, handover docs | CI reproducible tar/image check + Staging Backup/Restore Drill | Build 2 lần sạch cho cùng checksum artifact/source mapping; kiểm chứng `pg_restore` / PITR trên Staging. |
| `AC-25..27` | CMS/marketing nâng cao & AI tùy chọn (`AI-01..10`) | Feature flag off-by-default test | Đảm bảo các endpoint/module mở rộng chưa phê duyệt không được kích hoạt mặc định ở Production MVP. |

### 4.5 Kiểm thử bất biến nghiệp vụ & đồng thời (Business Invariant & Concurrency Testing)

Đây là vùng rủi ro cao nhất khi chuyển từ mock SPA sang hệ thống có PostgreSQL `18.7` thật:

1. **Race Condition khi nộp F03 (`AC-06` & `AC-12`):**
   - Kịch bản 1 (Double-submit / Concurrent duplicates): Hai luồng song song (`ExecutorService` + `CountDownLatch`) gửi cùng payload F03 hoặc gửi khác `Idempotency-Key` với cùng `normalized_phone + job_id`. Kiểm chứng DB constraint / transaction isolation (`READ COMMITTED` kết hợp advisory lock hoặc unique partial index tùy thiết kế từ [Database Architecture](./09-database-architecture-and-erd.md)) xử lý chính xác mà không sinh `500 Internal Server Error` chưa bắt.
   - Kịch bản 2 (Apply vs Close Job race): Luồng A nộp đơn F03 vào `MD001` đúng lúc ADMIN ở luồng B chuyển `MD001` sang `closed`. Kiểm chứng `SELECT ... FOR UPDATE` hoặc optimistic lock / DB trigger bảo đảm nếu tin đã đóng trước commit thì trả HTTP `422 Unprocessable Entity` (`JOB_CLOSED`), không tạo hồ sơ mồ côi.
2. **Transactional Outbox & Export Idempotency (`AC-14`):**
   - Kiểm chứng bản ghi Outbox được insert trong **cùng transaction** với việc cập nhật trạng thái submission/publish. Nếu DB rollback, không có sự kiện outbox nào lọt ra ngoài.
   - Kiểm chứng Outbox worker với WireMock: giả lập rớt mạng sau khi Sheets nhận request nhưng trước khi trả HTTP `200`, xác minh lần retry thủ công tiếp theo dùng `export_batch_id` / `row_key` ổn định để tránh ghi trùng dòng.
3. **Cache Purge Synchronization (CMS → Backend → Astro Node):**
   - Khi CMS publish bài viết/tin tuyển dụng, kiểm chứng Outbox phát sự kiện purge tới `apps/public-web` (`POST /internal/cache/purge`), bảo đảm trang công khai phản ánh dữ liệu mới và không giữ cache cũ quá hạn.

### 4.6 Ranh giới module, Visual Regression, Accessibility, Security & Migration Testing

1. **Module Boundary Fitness Functions (`apps/backend`):**
   - `ApplicationModules.of(MinhDucWebApplication.class).verify()` chạy trong mọi PR Backend để xác nhận không có chu trình phụ thuộc giữa đúng **10 Spring Modulith modules** (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`).
   - `archunit-junit5:1.5.1` thực thi các quy tắc: Controller không gọi trực tiếp Repository; Repository chỉ thuộc package nội bộ module; mọi `@RestController` trên `/api/v1/cms/**` phải có kiểm soát phân quyền nhất quán; không dùng `@Autowired` field injection.
2. **Visual Regression so với Live Baseline:**
   - Playwright chụp screenshot ổn định (chờ font load, đặt `prefers-reduced-motion: reduce`, cố định dữ liệu synthetic và đóng/mở Hero end-screen ở trạng thái xác định) trên **4 nhóm thiết bị** (`375x812` Mobile, `768x1024` Tablet, `1280x800` Laptop, `1920x1080` Desktop) × **5 ngôn ngữ** (`vi`, `en`, `zh` / HTML `lang="zh-Hans"`, `ko`, `ja`).
   - Baseline trực quan được neo từ **Live (`prototype@994141da`, publish `4485f93bf689acf1719c9344c74369d68a0f5efb`)** — nghiêm cấm dùng nhánh Flagship R4 (`feat/w1-ui01-*`, `integration/ui06-flagship-preview`) làm ảnh chuẩn.
   - Tập trung bắt lỗi tràn chữ CJK/tiếng Việt có dấu, header trong suốt ↔ kính sáng khi cuộn, submenu 2 cấp (7 nhóm / 14 mục con) và layout 6 biểu mẫu.
3. **Accessibility Testing:**
   - `@axe-core/playwright@4.14.1` chạy trên tất cả route công khai chính (`minhducvina.vn`) và toàn bộ màn hình CMS trên origin tách biệt `cms.<domain>` (VD: `cms.minhducvina.vn`).
   - Bộ test bàn phím chuyên biệt: `Tab` / `Shift+Tab` qua menu 2 cấp không mất focus ring, `Escape` đóng modal/drawer, skip-link hoạt động, aria-live thông báo kết quả submit form F01–F06.
4. **Security & Flyway Migration Testing:**
   - Security: Kiểm chứng cookie `__Host-mdv_admin` (`HttpOnly`, `Secure`, `SameSite=Lax/Strict`, `Path=/`), từ chối mutation thiếu `X-CSRF-TOKEN` (`403`), từ chối session hết hạn (`401`), kiểm tra CSV/Google Sheets formula injection escaping (`=`, `+`, `-`, `@` ở đầu ô — kế thừa logic đã thấy trong [admin-demo-data.ts](../../../src/admin-demo-data.ts)), và kiểm tra JSON logs không chứa trường PII.
   - Flyway `13.13.0`: Test chạy `flywayClean` (chỉ trong Testcontainers ép mới) → `migrate` từ V1 đến mới nhất; và test nâng cấp từ schema phiên bản N-1 chứa dữ liệu mẫu (`DEMO-0001`) lên phiên bản N để xác minh nguyên tắc **Expand/Contract** không làm gãy app đang chạy.

---

## 5. Alternatives

| Quyết định | Phương án chọn | Phương án thay thế đã xét | Lý do không chọn phương án thay thế |
|---|---|---|---|
| **Frontend Test Runner** | `Vitest 5.1.2` + `@testing-library/react` | Giữ nguyên raw `node tests/*.mjs` + `jsdom` | Raw Node scripts không có watch mode, module mocking chuẩn ESM, JSX transform và báo cáo chuẩn hóa cho Astro/React Islands + CMS SPA. |
| **DB trong Integration Test** | `Testcontainers 2.0.5` với `postgres:18.7` | H2 in-memory DB chế độ PostgreSQL | H2 không mô phỏng chính xác advisory locks, partial unique index, JSONB, timezone handling và cú pháp Flyway SQL của PostgreSQL `18.7`. |
| **External Stubbing** | `WireMock` | Gọi thẳng Google Sheets sandbox API trong CI | Gọi mạng thật làm CI chậm, flaky, phụ thuộc hạn mức API và đòi hỏi nạp secret thật vào PR workflow (vi phạm nguyên tắc bảo mật CI). |
| **Component Workbench** | **DEFER `Storybook`** ở MVP | Bắt buộc dựng Storybook ngay từ đầu | Tăng đáng kể thời gian bảo trì và độ phức tạp CI khi phần lớn UI công khai là Astro templates và CMS sử dụng trực tiếp Radix UI primitives. |

---

## 6. Trade-offs

1. **Thời gian chạy CI tăng vs Độ tin cậy cao:** Chạy Testcontainers PostgreSQL `18.7` và Playwright 4 viewports × 5 locales làm pipeline PR/Integration dài hơn so với JSDOM thuần. Giải pháp cân bằng: tách tầng **PR Gate** (chạy Vitest + Backend Unit/ArchUnit + Testcontainers core + build check) khỏi **Integration/Preview Gate** (chạy full Playwright Visual Matrix sharded song song).
2. **Chi phí cập nhật Visual Snapshots vs Bảo vệ 5 ngôn ngữ:** Lưu screenshot baseline theo từng locale/viewport dễ bị diff khi đổi copy hợp lệ. Giải pháp: tách kiểm thử cấu trúc/layout predicates (scrollWidth, overlap, font-size) chạy ở mọi PR, còn pixel diff (`toHaveScreenshot`) chạy có kiểm soát ở Preview/Release gate với quy trình duyệt snapshot rõ ràng.
3. **Trì hoãn Storybook:** Giảm chi phí bảo trì ở MVP nhưng đổi lại designer/PO sẽ kiểm duyệt giao diện trực tiếp trên **Preview URL** (`preview-first-policy.md`) thay vì isolated component catalog.

---

## 7. Risks

| ID | Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|---|
| `TST-R01` | **Flaky Playwright tests** do animation reveal hai chiều, video hero 132.13s hoặc font loading | Cao | Bắt buộc fixture/test harness dùng `reducedMotion: 'reduce'` cho visual diff, đợi `document.fonts.ready`, mock hoặc pause deterministic cho video timeline. |
| `TST-R02` | **False sense of security từ Preview Cloudflare:** Preview dùng `@astrojs/cloudflare` trong khi Prod dùng `@astrojs/node` | Cao | Bắt buộc có **Staging VPS Parity Smoke** trên `@astrojs/node` trước khi qua Release Gate (chi tiết tại [DevOps & Deployment Architecture](./15-devops-and-deployment-architecture.md)). |
| `TST-R03` | **Ngộ nhận "Green CI = Đạt PERF-01 & WCAG"** | Trung bình | Ghi rõ trong báo cáo QA: Axe-core chỉ phủ lỗi tự động, mọi tuyên bố hiệu năng/WCAG toàn phần bị chặn đến khi PO phê duyệt `MDV2-DEC-009` và đo trên thiết bị thật. |
| `TST-R04` | **Rò rỉ PII vào test fixtures hoặc Playwright trace/screenshots** | Cao | Bắt buộc sử dụng 100% dữ liệu tổng hợp (`example.com`, `0900000000`, `DEMO-0001`), có bước scan regex PII trước khi upload artifact lên GitHub Actions. |

---

## 8. Implementation Guidance

1. **Cấu trúc thư mục test chuẩn trong Monorepo (`pnpm 12.25.1`):**
   - `apps/public-web/tests/unit/` (Vitest: i18n fallback, SEO/JSON-LD builders, runtime env bridge).
   - `apps/public-web/tests/islands/` (Vitest + Testing Library: Form F01–F06 islands, job filter state).
   - `apps/cms/src/**/*.test.tsx` (Vitest + Testing Library: CMS forms, Zod schemas, table filters, queue actions).
   - `apps/backend/src/test/java/com/minhduc/web/...`:
     - `*UnitTest.java` (JUnit 5 + Mockito — suffix `*UnitTest` chạy ở phase `test`).
     - `architecture/ModulithAndArchUnitTest.java` (`ApplicationModules.verify()` + ArchUnit).
     - `*IntegrationTest.java` (Testcontainers PG `18.7` + WireMock — suffix `*IntegrationTest` chạy qua Maven Failsafe ở phase `verify`).
   - `tests/e2e/` (Root Playwright workspace: `public-flows.spec.ts`, `cms-flows.spec.ts`, `visual-baseline.spec.ts`, `a11y.spec.ts`).
2. **Dữ liệu giả lập an toàn (Synthetic Data Contract):**
   - Mọi test chỉ dùng tiền tố `DEMO-`, tên doanh nghiệp/ứng viên giả (`Doanh nghiệp mẫu A`), SĐT tổng hợp (`0900000000`–`0900000099`), email `@example.com`.
3. **Di trú các test hiện có (`tests/*.mjs`):**
   - Trong Wave chuyển đổi, các bài kiểm tra nghiệp vụ cốt lõi hiện có ở `tests/` (như `jobs-logic.mjs`, `seo-output.mjs`, `hydration.mjs`, `cms-w1-store.mjs`) sẽ được chuyển thể từng phần sang `Vitest` + `Playwright` và chỉ xóa test cũ khi bộ test mới chứng minh bao phủ tương đương trên CI.

---

## 9. Acceptance Criteria

Thiết kế kiểm thử trong tài liệu này được coi là sẵn sàng cho giai đoạn triển khai khi đạt các tiêu chí sau:
1. Toàn bộ 10 công cụ kiểm thử đã được phân định rõ vai trò, phiên bản mục tiêu và cổng giai đoạn thực thi; lý do trì hoãn `Storybook` được ghi nhận minh bạch.
2. Mọi mã `D-01..09`, `AC-01..27` và 16 AC của CMS Option A đều được ánh xạ tới tầng kiểm thử và loại bằng chứng tương ứng; các mục chờ quyết định PO (`PERF-01`, `MDV2-DEC-009`) được đánh dấu rõ trạng thái chờ thay vì bịa đặt ngưỡng.
3. Kiến trúc bắt buộc chạy `ApplicationModules.verify()`, `ArchUnit`, `Testcontainers PG 18.7`, `WireMock`, `OpenAPI codegen:check`, và kiểm tra parity giữa Preview (`@astrojs/cloudflare`) với Staging/Prod (`@astrojs/node`).
4. Không mâu thuẫn với [Preview-First Policy](../../../docs/operations/preview-first-policy.md) và [MDV2-AI-01](../../../docs/ai/multi-agent-protocol.md).

---

## 10. References

- [Repository package.json](../../../package.json)
- [CI Preview Gate Workflow](../../../.github/workflows/ci-preview-gate.yml)
- [Governance CI Workflow](../../../.github/workflows/governance-ci.yml)
- [CI and QA Operating Guide](../../../docs/operations/ci-and-qa.md)
- [Preview-First Policy](../../../docs/operations/preview-first-policy.md)
- [MDV2-AC-01 Acceptance Baseline](../../../docs/acceptance/acceptance-baseline.md)
- [MDV2-REQ-REG Requirements Register](../../../docs/requirements/requirements-register.md)
- [MDV2-DEC-01 Decision Log](../../../docs/decisions/decision-log.md)
- [04 — Astro Public Architecture](./04-astro-public-architecture.md)
- [05 — React Vite CMS Architecture](./05-react-vite-cms-architecture.md)
- [07 — Spring Boot Architecture](./07-spring-boot-architecture.md)
- [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md)
- [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md)
- [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md)
- [15 — DevOps and Deployment Architecture](./15-devops-and-deployment-architecture.md)
- [16 — Dependency Decision Matrix](./16-dependency-decision-matrix.md)
- [21 — Requirements Traceability](./21-requirements-traceability.md)
