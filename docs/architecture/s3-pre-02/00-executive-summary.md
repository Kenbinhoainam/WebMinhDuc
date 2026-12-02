# 00 — Executive Summary (`S3-PRE-02`)

**Trạng thái:** `CANDIDATE` · **Ngày:** `2026-12-02` (Asia/Bangkok) · **Base SHA:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`

## 1. Purpose

Tài liệu này là điểm khởi đầu điều hành và mục lục thống nhất cho toàn bộ gói nghiên cứu kiến trúc **S3-PRE-02** (`Production-oriented Architecture Blueprint`) của hệ thống **MinhDucWeb**. Mục tiêu là cung cấp cho Project Owner (PO), Technical Orchestrator và các AI Agent triển khai song song một bản thiết kế kiến trúc nhất quán, thực dụng, không overengineering, dựa trên quyết định công nghệ chính thức ngày `2026-12-02` trên [Issue #62](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7335961211).

## 2. Scope

- **Trong phạm vi (`RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY`):** Kiến trúc tổng thể, tổ chức monorepo, Public Web (Astro + React Islands), Custom CMS (React + Vite), Design System (kế thừa Live), Backend (Spring Boot + Spring Modulith), Design Patterns, PostgreSQL ERD, OpenAPI 3.1.1 Contract-First, Security & Privacy, Integration & Outbox, 14 End-to-End Sequence Flows, Testing, DevOps/VPS, Dependency Matrix, Source Audit & Migration Strategy, AI-Native Governance, Coding Conventions, ADR Register, Traceability, Roadmap, Independent Review và PO Decision Batch.
- **Ngoài phạm vi:** Không sửa application source (`src/`, `public/`, `tests/`), không bootstrap production, không tạo DB thật, không deploy, không merge và không tự phê duyệt Production Implementation Gate.

## 3. Current State

1. **Prototype hiện hành (`main@0ae3b3e4`):** React `19.2.0` + Vite `7.2.2` + React Router `7.9.6` SPA với script prerender tĩnh (`scripts/prerender.mjs`), 5 ngôn ngữ, mock forms `F01–F06`, CMS demo trong bộ nhớ (`src/cms-demo-store.ts`) đạt 16/16 AC / 30/30 subcase / 5/5 demo tại mốc H2 (`7c02dbb4`).
2. **Live baseline (`prototype@994141da`, publish `4485f93b`):** Giao diện Live trên GitHub Pages được PO chỉ định làm visual baseline bắt buộc tại Issue #40 (`#issuecomment-7319934825`), thay thế hoàn toàn Flagship R4 đã bị từ chối.
3. **Lịch sử kiến trúc `P-ARCH` (`PR #48`, SHA `14117ec5`):** Đề xuất một ứng dụng Next.js cho cả Public và CMS. Quyết định ngày `02/12/2026` trên Issue #62 đã thay thế hướng Next.js bằng **Astro (Public) + React/Vite (CMS)**, giữ nguyên **Spring Boot + PostgreSQL + Self-managed VPS/Cloud**.

### Trung thực về Model Routing trong phiên thực thi

Theo bảng ưu tiên trong brief S3-PRE-02, một số vai trò ưu tiên `Claude Opus 5.5` / `Claude Sonnet 5.5` / `Gemini 4 Carbon` / `Gemini 4 Hydrogen`. Trong môi trường Antigravity thực tế của phiên này, `invoke_subagent` chỉ hỗ trợ điều phối trên các tier nội bộ (`inherit` — Gemini 4 Neon High, `pro`, `flash`, `flash_lite`) và **không mở kết nối trực tiếp tới Anthropic Claude Opus 5.5 / Sonnet 5.5**. Hệ thống không giả lập dispatch cross-vendor: toàn bộ 5 worker Wave 1 (`W1–W5`) và 2 reviewer độc lập (`A12`, `A13`) được chạy thật qua `invoke_subagent` với cơ chế One-Writer-Per-File, ghi nhận rõ giới hạn này trong [WRITER-RECEIPT.md](./WRITER-RECEIPT.md) và [23-independent-architecture-review.md](./23-independent-architecture-review.md).

## 4. Proposed Design

### 4.1. Sơ đồ C4 Level 1 — System Context

```mermaid
flowchart TB
    B2B["Khách hàng Doanh nghiệp / FDI (B2B)"] -->|"Xem dịch vụ, gửi F01, F02"| MDW["MinhDucWeb Platform"]
    B2C["Ứng viên & Học viên (B2C)"] -->|"Tìm việc AC-05, gửi F03, F04, F05, F06"| MDW
    ADMIN["Nhân sự Vận hành Minh Đức (ADMIN)"] -->|"Quản trị nội dung, việc làm, hồ sơ, export"| MDW
    MDW -->|"Xuất 6 tab thủ công/ngày (sau phê duyệt)"| GS["Google Sheets Workspace"]
    MDW -.->|"Gửi thông báo email (gated PO)"| SMTP["Email Provider / SMTP"]
    MDW -.->|"Gợi ý nháp/dịch (gated PO)"| AI["AI Provider (Future)"]
    MDW -.->|"Xác thực OIDC (nếu có IdP)"| IDP["External IdP (Optional)"]
```

### 4.2. Sơ đồ C4 Level 2 — Container Architecture

```mermaid
flowchart TB
    PUB["Public Browser"] -->|"HTTPS minhducvina.vn"| CADDY["Caddy 2.x Reverse Proxy + TLS + Micro-Cache"]
    ADM["ADMIN Browser"] -->|"HTTPS cms.minhducvina.vn"| CADDY

    subgraph VPS["Self-Managed Linux VPS (Docker Compose)"]
        CADDY -->|"SSR HTML + Islands"| ASTRO["apps/public-web (Astro 7.4.14 Node + React 19 Islands)"]
        CADDY -->|"Static Bundle (no-store)"| CMS["apps/cms (React 19.3.1 + Vite 8.4.1 SPA)"]
        CADDY -->|"Proxy /api/v1/public/** & /api/v1/cms/**"| API["apps/backend (Java 21 + Spring Boot 4.2.0 + Spring Modulith 2.2.0)"]
        ASTRO -->|"Internal HTTP GET /api/v1/public/**"| API
        API -->|"POST /internal/cache/purge"| ASTRO
        API -->|"JDBC + Spring Session + Flyway"| PG[("PostgreSQL 18.7")]
        API -->|"Sync AV Scan (F04/F06 gated)"| CLAM["ClamAV Container (Gated)"]
        API -->|"Read/Write Files (Same POSIX Mount)"| FS["Local Disk Volumes (Public Media / Private Quarantine & Attachments)"]
    end

    PG -.->|"WAL/PITR + Encrypted Off-host Backup"| BK["Off-Host Encrypted Backup Storage"]
```

### 4.3. Tổng quan quyết định kiến trúc cốt lõi

| Trụ cột | Lựa chọn chuẩn | Điểm nhấn chống Overengineering |
|---|---|---|
| **Public Website** | **Astro 7.4.14** Hybrid SSR (`@astrojs/node` trên VPS) + Astro Node LRU response cache + Outbox purge (`/internal/cache/purge`) + selective **React 19.3.1 Islands** | Giữ Zero-JS mặc định cho layout/article/job detail (navbar/scroll dùng vanilla `<script>` nhỏ); không biến Astro thành React SPA. |
| **Custom CMS** | **React 19.3.1 + Vite 8.4.1 + TypeScript**, Feature-Based, **TanStack Query 5.108.4**, **RHF 7.92 + Zod 4.6.7**, **Radix UI 1.8.1**, **Tiptap 3.35.1** | Không dùng Redux Toolkit, không dùng FSD cồng kềnh, không lưu token nhạy cảm trong `localStorage`. |
| **Backend** | **Java 21 LTS + Spring Boot 4.2.0 + Spring Modulith 2.2.0**, Modular Monolith, 10 bounded modules, Package-by-Feature + Selective Hexagonal | Single Maven build (`mvnw`); không tách Microservices, không Kafka/RabbitMQ/CQRS/ES, không tạo `*ServiceImpl` rỗng. |
| **Database & API** | **PostgreSQL 18.7 + Flyway 13.13.0** + **OpenAPI 3.1.1 Contract-First** (`openapi-typescript` + `openapi-fetch`) | `UUIDv7` cho domain entity, `BIGINT` cho append-only log, `jsonb` chỉ cho `content_revision.body` và `lead_private_data.fields`. |
| **Security & Async** | **Spring Session JDBC** + cookie `__Host-mdv_admin` + `X-CSRF-TOKEN` + MFA; **Transactional Outbox** trong PostgreSQL | Same-origin `/api/v1/cms/**` (tắt CORS ở CMS); không cần Redis/Meilisearch ở MVP. |
| **Design System** | **CSS Custom Properties (3 tầng)** trong `packages/design-tokens` kế thừa `brand-colors.css` & `brand-type.css` từ Live | Tách biệt hoàn toàn component Public và CMS; không chia sẻ `packages/ui-primitives` React cồng kềnh. |

### 4.4. Mục lục toàn bộ 25 tài liệu Blueprint (`docs/architecture/s3-pre-02/`)

| Mã | Tài liệu | Nội dung chính |
|---|---|---|
| `00` | [00-executive-summary.md](./00-executive-summary.md) | Tổng quan điều hành, C4 Context/Container, mục lục |
| `01` | [01-system-context-and-business-domains.md](./01-system-context-and-business-domains.md) | Capability map, Bounded Contexts, Tactical DDD vs CRUD, Invariants |
| `02` | [02-architecture-decision-and-alternatives.md](./02-architecture-decision-and-alternatives.md) | So sánh 13 kiểu kiến trúc, lộ trình tiến hóa & ngưỡng mở rộng |
| `03` | [03-repository-and-source-organization.md](./03-repository-and-source-organization.md) | Monorepo `pnpm`, cấu trúc thư mục từng app, dependency rules |
| `04` | [04-astro-public-architecture.md](./04-astro-public-architecture.md) | Rendering 14 route, Islands strategy, Cache Purge, 5-locale SEO |
| `05` | [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md) | Kiến trúc CMS Feature-based, state taxonomy, bảo toàn Option A |
| `06` | [06-design-system-and-ui-ux-architecture.md](./06-design-system-and-ui-ux-architecture.md) | 3-layer CSS tokens, kế thừa Live baseline, loại bỏ Flagship R4 |
| `07` | [07-spring-boot-architecture.md](./07-spring-boot-architecture.md) | Spring Modulith 10 modules, JPA/Locking/AC-05, ArchUnit |
| `08` | [08-software-design-pattern-catalog.md](./08-software-design-pattern-catalog.md) | Đánh giá 37 pattern (10 tiêu chí + pseudocode + phân loại) |
| `09` | [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md) | ERD, Flyway DDL, locking 5 tình huống cạnh tranh, backup |
| `10` | [10-api-architecture-and-contracts.md](./10-api-architecture-and-contracts.md) | OpenAPI 3.1.1 Contract-First, 8 endpoint mẫu, codegen pipeline |
| `11` | [11-security-and-privacy-architecture.md](./11-security-and-privacy-architecture.md) | OWASP/STRIDE, Spring Session + MFA, CSRF, Upload AV scan, Issue #63 |
| `12` | [12-integration-and-async-architecture.md](./12-integration-and-async-architecture.md) | Outbox, Google Sheets 6 tabs, đánh giá Redis/Meilisearch/Kafka |
| `13` | [13-end-to-end-system-flows.md](./13-end-to-end-system-flows.md) | 14 Sequence Diagrams & đặc tả 11 điểm nhất quán |
| `14` | [14-testing-architecture.md](./14-testing-architecture.md) | Testing Trophy + Pyramid, stage gates, Testcontainers, Playwright/Axe |
| `15` | [15-devops-and-deployment-architecture.md](./15-devops-and-deployment-architecture.md) | Single VPS Docker Compose + Caddy, Cloudflare parity, sizing/chi phí |
| `16` | [16-dependency-decision-matrix.md](./16-dependency-decision-matrix.md) | Ma trận dependency đã xác minh version (2026-12-02) |
| `17` | [17-source-audit-and-migration-strategy.md](./17-source-audit-and-migration-strategy.md) | Kiểm kê source prototype, phân loại giữ/chuyển/bỏ, lộ trình 6 wave |
| `18` | [18-ai-native-development-governance.md](./18-ai-native-development-governance.md) | Scoped `AGENTS.md`, One-Writer-Per-File, Task Contracts, Relay |
| `19` | [19-coding-conventions.md](./19-coding-conventions.md) | Quy chuẩn Java 21 / Spring Boot 4 & TypeScript / Astro / React |
| `20` | [20-adr-register.md](./20-adr-register.md) | `S3-ADR-001..014` kế thừa & thay thế P-ARCH PR #48 |
| `21` | [21-requirements-traceability.md](./21-requirements-traceability.md) | Truy vết MDV2-REQ, 50 mã D/AC/HD, 16 CMS AC, DEC-CMI, #63 |
| `22` | [22-implementation-roadmap.md](./22-implementation-roadmap.md) | Tách Prototype S3 vs Production P1, Vertical Slice F01, Readiness |
| `23` | [23-independent-architecture-review.md](./23-independent-architecture-review.md) | Kết quả phản biện độc lập `A12` & `A13` và chỉnh sửa áp dụng |
| `24` | [24-po-decision-register.md](./24-po-decision-register.md) | Bảng phê duyệt tập trung `S3-PO-01..13` cho PO |

## 5. Alternatives

- **Next.js Single-App (P-ARCH `14117ec5`):** Đã bị PO thay thế tại Issue #62 (`#issuecomment-7335961211`) nhằm tách bạch hẳn public marketing/SEO (Astro minimal JS) với CMS nghiệp vụ giàu tương tác (React/Vite).
- **Astro Pure SSG (không SSR):** Bị loại cho các route động vì đóng tin tuyển dụng (`AC-06`) và 14 route x 5 locale cần phản ứng tức thời khi publish/expire mà không phải rebuild toàn bộ site hoặc để lộ tin đã hết hạn.
- **Microservices / Kafka / Redis ngay từ MVP:** Bị loại do độ phức tạp vận hành vượt quá quy mô một đội ngũ/VPS vừa và nhỏ.

## 6. Trade-offs

- Vận hành **2 frontend build riêng (`apps/public-web` và `apps/cms`)** tăng nhẹ cấu hình proxy ở Caddy và quản lý workspace, nhưng đổi lại Public đạt mức tối giản JS vượt trội, không rò rỉ code/dependency CMS (như Tiptap, TanStack Table) vào bundle người dùng cuối, và giữ ranh giới bảo mật host-level tuyệt đối.
- Chạy **Astro Hybrid SSR + Caddy micro-cache** đòi hỏi cơ chế purge cache qua Outbox webhook và không hoàn toàn tĩnh 100% như GitHub Pages, nhưng đảm bảo tính toàn vẹn dữ liệu tuyển dụng (`AC-06`) và độ trễ thấp.

## 7. Risks

- **Cloudflare Preview vs VPS Node parity:** Nếu preview chạy trên `@astrojs/cloudflare` trong khi production chạy `@astrojs/node`, sai khác runtime Web API vs Node API có thể gây lỗi ẩn nếu không có staging parity check trên Docker VPS (`15-devops-and-deployment-architecture.md`).
- **Tài liệu hóa vượt trước Gate:** Mọi tài liệu S3-PRE-02 chỉ có hiệu lực chuẩn mực sau khi PO phê duyệt batch `S3-PO-01..12` (cùng phân cấp ủy quyền `S3-PO-13`) và cấp Implementation Authorization.

## 8. Implementation Guidance

1. PO rà soát một lần bảng quyết định tập trung tại [24-po-decision-register.md](./24-po-decision-register.md) (`S3-PO-01..13`).
2. Sau khi được cấp Production Implementation Gate, khởi động **Production Foundation + Vertical Slice 1 (F01)** theo [22-implementation-roadmap.md](./22-implementation-roadmap.md).
3. Tuân thủ nghiêm nguyên tắc **một writer trên một tập file**, cập nhật OpenAPI trước khi sinh client TS, và chạy `ApplicationModules.verify()` + ArchUnit + Playwright ngay từ lát cắt đầu tiên.

## 9. Acceptance Criteria

- Đủ 25 tài liệu (`00`–`24`) + `WRITER-RECEIPT.md` trong `docs/architecture/s3-pre-02/`.
- Toàn bộ tài liệu nhất quán tuyệt đối giữa ERD (`09`), OpenAPI (`10`), Spring Modulith (`07`), Astro/CMS (`04`/`05`), Sequence Diagrams (`13`), ADR (`20`), Traceability (`21`), Roadmap (`22`) và PO Decision Batch (`24`).
- `scripts/governance/check-docs.py` đạt exit code `0`, không lỗi link, không sửa code ứng dụng.

## 10. References

- [WRITER-RECEIPT.md](./WRITER-RECEIPT.md)
- [Issue #62 — PO Frontend Architecture Decision](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7335961211)
- [Issue #40 — Live Visual Baseline Decision](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7319934825)
- [MDV2-REQ-01](../../requirements/master-requirements.md) · [MDV2-AC-01](../../acceptance/acceptance-baseline.md) · [P-ARCH Candidate PR #48 (`14117ec5`)](https://github.com/Kenbinhoainam/WebMinhDuc/blob/14117ec541b9bcb58482b53187ee9ab7a40e32fd/docs/architecture/production/2026-11-30/PRODUCTION-ARCHITECTURE-CANDIDATE.md)
