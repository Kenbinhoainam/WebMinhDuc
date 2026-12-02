# 22 — Implementation Roadmap & Readiness (`S3-PRE-02`)

**Trạng thái:** `PROPOSED_ROADMAP` · **Ngày:** `2026-12-02` (Asia/Bangkok)

## 1. Purpose

Xác định lộ trình triển khai từ trạng thái hiện tại đến Production hoàn chỉnh, phân tách rạch ròi các luồng công việc độc lập (Prototype Sprint 3 vs Production Foundation vs Production Sprint P1 vs Các Wave kế tiếp), đặc tả **Lát cắt dọc đầu tiên (First Vertical Slice: F01)** và cung cấp Checklist Sẵn sàng Triển khai (Implementation Readiness) trả lời đủ 18 câu hỏi của mục tiêu S3-PRE-02.

## 2. Scope

Áp dụng cho giai đoạn **sau khi PO phê duyệt `S3-PO-01..12` (cùng `S3-PO-13`) và cấp Implementation Authorization**. Không tự mở code trước khi có quyết định PO.

## 3. Current State

Hiện tại dự án đang có 3 dòng công việc tách biệt trên GitHub (không được mặc nhiên gộp chung quyền thực thi):
1. **Prototype Sprint 3 (`Issue #62` Phase A & B):** Khôi phục Live visual baseline trên Preview cho prototype React/Vite hiện hữu (`src/`) và triển khai các hạng mục UI/UX đã duyệt trên nhánh prototype/preview.
2. **Security & Privacy Remediation (`Issue #63`):** Di chuyển ảnh nhân sự về kho riêng tư, làm sạch dữ liệu tồn dư (`PO-R2-01..03`).
3. **Production Architecture & Build (`Issue #16` + `S3-PRE-02`):** Dựng hệ thống production mới (`Astro Public + React/Vite CMS + Spring Boot + PostgreSQL`) — đang ở bước nghiên cứu kiến trúc (`S3-PRE-02`), chưa mở code.

## 4. Proposed Design

### 4.1. Phân tách 4 Luồng Triển khai (Governance Isolation)

| Luồng | Mục đích | Quyền hiện tại | Nguồn kiểm soát |
|---|---|---|---|
| **Track A: Prototype Sprint 3** | Khôi phục Live visual parity trên Preview + UI/UX Sprint 3 trên `src/` | Theo Issue #62 (tách biệt với Production rebuild) | Preview-First Policy |
| **Track B: Privacy Remediation** | Rà soát Drive, di chuyển ảnh thẻ nhân sự về private vault, sanitize legacy exposure | PO đã duyệt bước khắc phục khẩn trên Drive (`#issuecomment-7312048056` / `#63`); chính sách retention/erasure & quyền thương mại vẫn chờ chốt tại `S3-PO-07` & `PO-MEDIA-01..02` | Issue #63 |
| **Track C: Production Foundation & Sprint P1** | Bootstrap Monorepo (`apps/public-web`, `apps/cms`, `apps/backend`), OpenAPI, Flyway, F01 Vertical Slice | **CHƯA ĐƯỢC PHÉP CODE** — chờ `S3-PO-01..13` & Gate | Issue #16, #62 |
| **Track D: Subsequent Production Waves (P2–P5)** | Content/i18n/Preview, Jobs/AC-05/F03, Dedupe/Sheets/Uploads, Optional AI/Advanced | Chỉ mở theo từng wave & PO sign-off | Roadmap §4.3 |

### 4.2. Lát cắt dọc đầu tiên (First Vertical Slice — Production Sprint P1)

> **Luồng mục tiêu (chỉ dùng dữ liệu tổng hợp `DEMO/SYNTHETIC`):**  
> `Astro Public Website` (`/services/labor-supply` + `F01FormIsland`) → `POST /api/v1/public/forms/F01/submissions` → `Spring Boot (leads + audit)` → `PostgreSQL 18.7` → `React/Vite CMS` (`ADMIN` đăng nhập xem hàng đợi `F01`).

```mermaid
flowchart LR
    W0["P0 Foundation (Monorepo, OpenAPI, PG/Flyway, CI, Staging VPS)"] --> VS1["F01 Public Form (Astro + Island)"]
    VS1 --> VS2["Spring Boot Intake F01 + Idempotency + Audit"]
    VS2 --> VS3["PostgreSQL (lead, lead_private_data, lead_intake_key)"]
    VS3 --> VS4["CMS Login (Session + CSRF) & F01 Queue View"]
    VS4 --> VS5["Playwright E2E + Testcontainers + Staging Preview"]
```

**Điều kiện dừng của Lát cắt 1:** Chứng minh được kiến trúc end-to-end hoạt động thật trên Staging/Preview Docker Compose với: OpenAPI codegen đồng bộ 2 frontend, Testcontainers PostgreSQL, Spring Session + CSRF thật, zero CORS ở CMS, dữ liệu tổng hợp không chứa PII thật, và Preview URL + SHA + Artifact digest minh bạch.

### 4.3. Lộ trình Các Wave Production (Song song hóa Multi-Agent)

| Wave | Nội dung chính | Parallel Agents (One-Writer-Per-File) | Điều kiện tiên quyết |
|---|---|---|---|
| **Wave P0 (Foundation)** | Init `pnpm` workspaces, `packages/design-tokens` (từ Live CSS), `contracts/openapi/openapi.yaml`, `apps/backend` skeleton + ArchUnit/Modulith tests, Flyway `V1` (`identity`, `audit`, `services`), Docker Compose local/staging + Caddy. | Agent-Infra (`infra/`, `.github/`), Agent-BE-Core (`apps/backend`), Agent-Contract (`contracts/`, `packages/`). | PO duyệt `S3-PO-01`, `S3-PO-02`, `S3-PO-09`, `S3-PO-10`. |
| **Wave P1 (Vertical Slice F01)** | Public trang chủ tối giản + `/services/labor-supply` (Astro + `F01FormIsland`), Spring `leads` (F01 + idempotency), CMS shell + Login/Session + `F01` inbox. | Agent-Public (`apps/public-web`), Agent-CMS (`apps/cms`), Agent-BE-Leads (`apps/backend/.../leads`), Agent-QA (`tests/e2e`). | Wave P0 xanh CI; PO duyệt `S3-PO-04` (auth test profile). |
| **Wave P2 (Content, 5 Locales & Preview)** | `content` + `localization` + `media` (editorial public), Tiptap whitelist editor, Draft → Preview (`no-store`) → Atomic Publish + Outbox Caddy Purge, porting Live CSS/layout toàn bộ trang tĩnh/tin tức/giới thiệu. | Agent-BE-Content, Agent-Public-Pages, Agent-CMS-Editorial, Agent-QA. | PO duyệt `S3-PO-03` (URL/fallback/reviewer) & asset rights `#63`. |
| **Wave P3 (Jobs, Education & F02–F06 Core)** | `jobs` (`job_option` AC-05 multi-filter, expiry lock `FOR UPDATE`), `education` (`/education`, F05/F06), `F02`/`F03`/`F04` text-only forms, `SavedJobsIsland`. | Agent-BE-Jobs, Agent-Public-Jobs, Agent-CMS-Jobs, Agent-QA. | Wave P2 hoàn tất + PO duyệt `S3-PO-05` (quy tắc form/job). |
| **Wave P4 (Dedupe, Uploads & Sheets)** | `lead_f03_duplicate_group` + merge ordered lock, F04/F06 multipart quarantine + ClamAV sync scan + ADMIN download, Google Sheets 6-tab preflight/export/manual retry, Retention/Erasure job. | Agent-BE-Media-Sec, Agent-BE-Integration, Agent-CMS-Leads-Adv, Agent-QA. | PO duyệt `S3-PO-05`, `S3-PO-06`, `S3-PO-07`, `S3-PO-08`, `S3-PO-10`. |
| **Wave P5 (Hardening, UAT & Optional Scope)** | Restore PITR drill thực tế, Playwright visual regression 4 devices x 5 locales, security pen-test checklist, và các hạng mục opt-in nếu được duyệt (`Email`, `AI Assistant`, `Advanced CMS`). | Independent QA + DevOps + Security Reviewer. | PO duyệt `S3-PO-11` (trước MVP UAT/Release Gate) và `S3-PO-12` (chỉ nếu bật AI/Email). |

### 4.4. Trả lời 18 Câu hỏi Implementation Readiness (Mục 25)

| # | Câu hỏi sẵn sàng | Trả lời chuẩn xác từ Blueprint S3-PRE-02 | Tham chiếu |
|---|---|---|---|
| 1 | **Repository tổ chức thế nào?** | Monorepo `pnpm 12.25.1` (`apps/public-web`, `apps/cms`, `packages/design-tokens`, `packages/api-client`, `packages/form-validation`) + `apps/backend` (Maven) + `contracts/` + `infra/` + `tests/` + `docs/`. | `03` |
| 2 | **Module boundaries ở đâu?** | Frontend tách 2 app độc lập không import chéo; Backend chia 10 Spring Modulith modules kiểm soát bởi `ApplicationModules.verify()` + ArchUnit. | `03`, `07` |
| 3 | **Mỗi module phụ trách nghiệp vụ gì?** | `identity` (auth/session), `content` (item/revision/publish), `services` (5 dịch vụ), `jobs` (tin/phương án AC-05/hạn), `education` (chương trình), `leads` (F01–F06/dedupe/merge), `media` (public assets vs private CV), `localization` (5 locale/approval), `integration` (Outbox/Sheets/Purge/Email), `audit` (append-only). | `01`, `07` |
| 4 | **Dependency direction ra sao?** | `apps/public-web` & `apps/cms` → `packages/*` → `contracts/openapi`. Trong Backend: `api/infrastructure` → `application` → `domain`; cross-module chỉ gọi public API/events, cấm vòng lặp. | `03`, `07` |
| 5 | **Design Pattern nào được áp dụng?** | `MUST USE`: Spring Bean DI, Repository, Service Layer, Strategy (`F01..F06`), State (`Lead`), Adapter (`Sheets`/`ClamAV`), Specification (`job_option` EXISTS), Domain Event (`Publish`), Transactional Outbox, Idempotent Consumer, Component Composition, Custom Hooks. | `08` |
| 6 | **Pattern nào không nên sử dụng?** | `NOT RECOMMENDED`: GoF static mutable Singleton, Abstract Factory (chưa đa DB/provider), Bridge, CQRS/Event Sourcing tách DB, Distributed Saga/Kafka ở MVP, Redux Toolkit/Global store cho mọi state. | `08` |
| 7 | **Frontend và backend giao tiếp thế nào?** | Astro SSR gọi Spring qua mạng nội bộ Docker (`http://backend:8080/api/v1/public/**`); Astro Islands gọi qua Caddy public origin; CMS gọi same-origin `https://cms.<domain>/api/v1/cms/**` mang cookie `__Host-mdv_admin` + `X-CSRF-TOKEN`. | `04`, `05`, `10`, `11` |
| 8 | **Astro và CMS chia sẻ những gì?** | Chỉ chia sẻ: `packages/design-tokens` (CSS vars), `packages/api-client` (từ OpenAPI), `packages/form-validation` (pure Zod/phone/file rules). KHÔNG chia sẻ React UI components hay app shell. | `03`, `06` |
| 9 | **API Contract ra sao?** | OpenAPI `3.1.1` Contract-First tại `contracts/openapi/openapi.yaml`, chuẩn lỗi RFC 9457 `application/problem+json`, cursor pagination, `Idempotency-Key`, `ETag`/`If-Match`. | `10` |
| 10 | **Database Schema thế nào?** | PostgreSQL `18.7` + Flyway `13.13`, `UUIDv7` cho domain entities, `BIGINT` cho append-only logs, `job_option` quan hệ hóa cho AC-05, `content_revision` bất biến + pointers trong `content_locale`, `lead_private_data` tách riêng. | `09` |
| 11 | **Authentication và Authorization ra sao?** | 1 role `ADMIN`, Spring Session JDBC trên PostgreSQL, cookie `__Host-mdv_admin`, mandatory MFA (OIDC IdP hoặc local + TOTP), `X-CSRF-TOKEN` + kiểm `Origin`, permission enforced tại Spring Security backend. | `11` |
| 12 | **Content Publish hoạt động thế nào?** | ADMIN gửi `POST .../publication` với `If-Match` → Backend khóa `content_item`, kiểm tra `vi` + bản dịch đã approve + media sạch → cập nhật `published_revision_id` + ghi `publication_event` + ghi `outbox_event` trong 1 ACID tx → Outbox worker gọi `POST /internal/cache/purge` tới Caddy/Astro. | `04`, `09`, `12`, `13` |
| 13 | **Nhiều AI Agent code song song thế nào?** | Theo scoped `AGENTS.md` + `Task Contract` + `One-Writer-Per-File` + worktree cô lập + CI khóa ranh giới bằng ArchUnit, ESLint boundaries và `openapi-typescript` drift check. | `18` |
| 14 | **Test strategy thế nào?** | Testing Trophy (FE: Vitest + RTL + Playwright + Axe-core) + Testing Pyramid (BE: JUnit 5 + Mockito + Testcontainers PG 18.7 + Spring Modulith + ArchUnit + WireMock), phân tầng theo PR/CI/Preview/Staging/Release. | `14` |
| 15 | **Deployment strategy thế nào?** | Single Linux VPS Docker Engine + Compose + Caddy 2.x + off-host encrypted PITR backup; deploy theo immutable image digest qua GitHub Actions; giữ tách biệt Preview (`no-index`) và Live. | `15` |
| 16 | **Migration theo thứ tự nào?** | Wave 0 (Foundation & Design Tokens) → Wave 1 (F01 Slice) → Wave 2 (Editorial/i18n/Live CSS port) → Wave 3 (Jobs/Education/F02–F06) → Wave 4 (Dedupe/ClamAV/Sheets) → Wave 5 (Hardening/Optional). | `17`, `22` |
| 17 | **Module nào phải code trước?** | `contracts/openapi`, `packages/design-tokens`, Flyway `V1`, Spring `identity` + `audit` + `services`, sau đó đến `leads` (F01) + Astro F01 + CMS Login/F01 Queue. | `22` |
| 18 | **Điều kiện nào cần hoàn thành trước implementation?** | PO phê duyệt batch `S3-PO-01..13` (tối thiểu các mục `MUST APPROVE BEFORE CODING`: `S3-PO-01`, `S3-PO-02`, `S3-PO-09`), xác định base SHA và cấp Production Implementation Gate bằng biên bản trên Issue #16/#62. | `22`, `24` |

## 5. Alternatives

Áp dụng mô hình "Big Bang Rewrite" viết lại toàn bộ 14 route, 6 form, upload và Sheets cùng lúc trước khi dựng staging/test pipeline. Phương án này bị loại vì rủi ro tích hợp muộn rất cao; lát cắt dọc F01 giúp kiểm chứng toàn bộ kiến trúc sớm nhất.

## 6. Trade-offs

Lát cắt dọc F01 đòi hỏi phải dựng đủ hạ tầng nền (Docker, Caddy, Flyway, Spring Security, OpenAPI codegen) ngay từ Wave P0–P1 nên tốc độ ra tính năng đầu chậm hơn code đơn lẻ, nhưng rút ngắn đáng kể thời gian từ P2 trở đi và mở đường cho nhiều AI Agent làm việc song song an toàn.

## 7. Risks

Rủi ro nhập nhằng giữa nhánh Prototype Sprint 3 (`src/` hiện tại) và nhánh Production (`apps/`). Cần quy định rõ vị trí thư mục production (PO quyết định `S3-PO-02`: cùng repo `WebMinhDuc` dưới `apps/` hay repo production riêng) trước khi khởi tạo Wave P0.

## 8. Implementation Guidance

Trước khi gõ dòng code đầu tiên của Wave P0, điền đủ biên bản Production Implementation Gate kế thừa mẫu từ `P-ARCH` (chỉ rõ `Reviewed S3-PRE-02 SHA`, `Approved S3-ADR IDs`, `Approved P0/P1 Scope`, `Base SHA`, `Lead Integrator & QA`).

## 9. Acceptance Criteria

- Tách bạch rõ 4 Track (A, B, C, D) và không có điều khoản nào tự coi S3-PRE-02 là giấy phép bắt đầu code.
- Lát cắt F01 chỉ rõ dữ liệu tổng hợp, scope tối thiểu và điều kiện pass.
- Trả lời đầy đủ 18/18 câu hỏi Implementation Readiness.

## 10. References

- [03-repository-and-source-organization.md](./03-repository-and-source-organization.md)
- [17-source-audit-and-migration-strategy.md](./17-source-audit-and-migration-strategy.md)
- [18-ai-native-development-governance.md](./18-ai-native-development-governance.md)
- [24-po-decision-register.md](./24-po-decision-register.md)
