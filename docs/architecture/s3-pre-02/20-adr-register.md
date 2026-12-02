# 20 — ADR Register (`S3-PRE-02`)

**Trạng thái:** `PROPOSED_ADR_CANDIDATES` · **Ngày:** `2026-12-02` (Asia/Bangkok)

## 1. Purpose

Ghi nhận đầy đủ các Architecture Decision Records (ADR) ứng viên cho kiến trúc **S3-PRE-02** (`Astro Public + React/Vite CMS + Spring Boot Modular Monolith + PostgreSQL`), đồng thời cập nhật trạng thái kế thừa/thay thế đối với bộ `P-ARCH` lịch sử tại [PR #48](https://github.com/Kenbinhoainam/WebMinhDuc/pull/48) (`14117ec541b9bcb58482b53187ee9ab7a40e32fd`) mà **không ghi đè lịch sử quyết định cũ**.

## 2. Scope

Bao phủ toàn bộ các quyết định kiến trúc cấp hệ thống từ `S3-ADR-001` đến `S3-ADR-014` và đối chiếu trạng thái với `ADR-0001` + `PARCH-ADR-02..09`.

## 3. Current State

- `ADR-0001` (`docs/decisions/ADR-0001-production-tech-stack-candidate.md` trên nhánh `docs/kt-stack-selection-20261128` @ `cf46bb48`) và `PARCH-ADR-02..09` (`docs/architecture/production/2026-11-30/ADR-REGISTER.md` @ `14117ec5`) mô tả hướng một ứng dụng Next.js cho cả Public và CMS.
- Quyết định PO ngày `2026-12-02` trên [Issue #62](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7335961211) chính thức chọn **Astro (Public) + React/Vite (CMS)**, yêu cầu cập nhật bộ ADR candidate tương ứng trong `S3-PRE-02` nhưng giữ nguyên tài liệu lịch sử PR #48.

## 4. Proposed Design

### 4.1. Quan hệ kế thừa từ P-ARCH PR #48

| Mã P-ARCH Lịch sử | Trạng thái trong S3-PRE-02 | Mã S3-PRE-02 thay thế / kế thừa |
|---|---|---|
| `ADR-0001` (KT01–KT06, Next.js) | **PARTIALLY SUPERSEDED** (KT01 Next.js thay bằng Astro + React/Vite; KT02–KT06 giữ nguyên) | `S3-ADR-001`, `S3-ADR-002` |
| `PARCH-ADR-02` (One Next.js App + Modular Monolith) | **SUPERSEDED** (Tách thành Astro Public + Vite CMS; giữ Spring Boot Modular Monolith) | `S3-ADR-002`, `S3-ADR-003`, `S3-ADR-004` |
| `PARCH-ADR-03` (OpenAPI 3.1 + TS Client) | **REVISED & ADOPTED** (Cập nhật codegen `openapi-typescript 7.13` + `openapi-fetch 0.17` dùng chung) | `S3-ADR-006` |
| `PARCH-ADR-04` (PG + Flyway + Revision/Pointer) | **REVISED & ADOPTED** (Nâng cấp chi tiết PG `18.7`, Flyway `13.13`, `UUIDv7` + `BIGINT` audit) | `S3-ADR-007` |
| `PARCH-ADR-05` (Spring Session + MFA + CSRF) | **ADOPTED & REFINED** (Chuẩn hóa `__Host-mdv_admin`, tắt CORS trên `cms.<domain>`) | `S3-ADR-008` |
| `PARCH-ADR-06` (Lead DB truth + Dedupe + Export journal) | **ADOPTED & REFINED** (Bổ sung `outbox_event` + khóa theo thứ tự UUID) | `S3-ADR-009`, `S3-ADR-011` |
| `PARCH-ADR-07` (Single VPS Compose + Image Digest) | **REVISED & ADOPTED** (Cập nhật Caddy 2.x micro-cache + tách `public-web` & `cms` + parity matrix) | `S3-ADR-012` |
| `PARCH-ADR-08` (Public Media vs Private Attachment + AI Gate) | **ADOPTED & REFINED** (Thêm synchronous ClamAV quarantine trước `201`) | `S3-ADR-010` |
| `PARCH-ADR-09` (VI root + 5 Locales + Honest Fallback) | **ADOPTED & REFINED** (Map URL `/zh` ↔ HTML `zh-Hans`, lọc fallback khỏi `@astrojs/sitemap`) | `S3-ADR-013` |

### 4.2. Sổ đăng ký ADR Candidate (`S3-ADR-001` .. `S3-ADR-014`)

```mermaid
flowchart LR
    A["S3-ADR-001..004 (Stack, Astro, CMS, Monolith)"] --> B["S3-ADR-005..007 (Tokens, OpenAPI, PostgreSQL)"]
    B --> C["S3-ADR-008..011 (Auth, Leads/Dedupe, Media/Upload, Outbox)"]
    C --> D["S3-ADR-012..014 (VPS/Caddy, i18n/SEO, AI-Native Repo)"]
```

| ADR ID | Tiêu đề | Quyết định đề xuất | Phương án thay thế & Lý do từ chối | PO Decision liên kết |
|---|---|---|---|---|
| **S3-ADR-001** | Runtime Pins & Monorepo `pnpm` Workspaces | `Node 24.22.3 LTS`, `pnpm 12.25.1`, `Temurin Java 21.0.13.1+2 LTS`, `Maven 3.10.2`, `PostgreSQL 18.7`. Monorepo `apps/` + `packages/` + `contracts/` + `infra/`. | Polyrepo (khó đồng bộ OpenAPI contract); Turborepo/Nx (dư thừa với 2 app JS); Maven multi-module (dư thừa khi dùng Spring Modulith). | `S3-PO-01`, `S3-PO-02` |
| **S3-ADR-002** | Kiến trúc Public Website: Astro Hybrid SSR + Astro LRU Cache + React Islands | `astro@7.4.14` + `@astrojs/node@11.1.15` (VPS) + Astro Node in-memory LRU response cache + Outbox cache purge (`POST /internal/cache/purge`) + Caddy TLS pass-through + selective React 19.3.1 Islands (chỉ cho Jobs filter, Forms, SavedJobs; navbar/scroll dùng progressive vanilla `<script>`). Static prerender cho policy/404. | Next.js (đã superseded bởi PO); Pure Astro SSG (rủi ro trễ đóng job `AC-06` và rebuild chậm); Full SPA hoặc bọc React vào navbar (mất zero-JS SEO/CWV). | `S3-PO-01`, `S3-PO-03` |
| **S3-ADR-003** | Kiến trúc Custom CMS: React/Vite SPA trên Origin riêng | `react@19.3.1` + `vite@8.4.1` static build phục vụ trên `cms.<domain>`, Feature-based, `TanStack Query 5.108.4`, `RHF 7.92 + Zod 4.6.7`, `Radix UI 1.8.1`, `Tiptap 3.35.1`. | Feature-Sliced Design (quá nhiều boilerplate); Redux Toolkit (thừa với server state); nhúng CMS vào Astro (lộ admin bundle/CORS). | `S3-PO-01`, `S3-PO-04` |
| **S3-ADR-004** | Backend Modular Monolith với Spring Boot 4.2 + Spring Modulith 2.2 | Single Maven build, 10 bounded modules (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`), Package-by-Feature + Selective Hexagonal, kiểm biên bằng ArchUnit `1.5.1`. | Microservices (tăng chi phí VPS/distributed tx); Traditional Layered (gây Big Ball of Mud); Full Hexagonal ép mọi CRUD module (lặp mapper/port thừa). | `S3-PO-01` |
| **S3-ADR-005** | Design System 3 tầng CSS Custom Properties & Không dùng `packages/ui-primitives` | Chỉ chia sẻ CSS Custom Properties (`packages/design-tokens` kế thừa `brand-colors.css`/`brand-type.css` từ Live) + pure TS validation (`packages/form-validation`). Không tạo thư viện React UI chung giữa Public và CMS. | `packages/ui-primitives` React chung (buộc Astro kéo React runtime cho layout tĩnh); Tailwind CSS rewrite toàn bộ (phá cấu trúc CSS Live đang chạy ổn). | `S3-PO-01`, `S3-PO-03` |
| **S3-ADR-006** | OpenAPI 3.1.1 Contract-First & Generated TypeScript Client | `contracts/openapi/openapi.yaml` là Single Source of Truth cho `/api/v1/public/**` & `/api/v1/cms/**`; sinh `packages/api-client` qua `openapi-typescript 7.13.0` + `openapi-fetch 0.17.0`; lỗi chuẩn RFC 9457 `application/problem+json`. | Code-first sinh YAML từ Java Controller (làm chậm review hợp đồng song song); viết tay DTO ở 2 frontend (lệch kiểu dữ liệu). | `S3-PO-01`, `S3-PO-02` |
| **S3-ADR-007** | PostgreSQL 18.7, Flyway 13.13, Hybrid UUIDv7/BIGINT & Controlled JSONB | `UUIDv7` cho domain aggregates; `BIGINT IDENTITY` cho `audit_event`/`publication_event`; cột quan hệ cho lọc `job_option` (`EXISTS`) và khóa; `jsonb` chỉ cho `content_revision.body` và `lead_private_data.fields` có `schema_version`. | Soft delete `deleted_at` cho mọi bảng (rò rỉ PII khi quên filter, cản trở xóa dữ liệu cá nhân); Schemaless JSONB toàn bộ (mất invariant/FK). | `S3-PO-01`, `S3-PO-07` |
| **S3-ADR-008** | Xác thực ADMIN: Spring Session JDBC, Cookie Host-Only, Mandatory MFA & CSRF | Session lưu PostgreSQL qua Spring Session JDBC, cookie `__Host-mdv_admin`, `X-CSRF-TOKEN` + kiểm `Origin`, tắt CORS ở CMS. Hỗ trợ OIDC IdP (ưu tiên nếu có) hoặc local Argon2id/BCrypt + TOTP MFA. | JWT trong `localStorage` (rủi ro XSS, khó thu hồi phiên tức thời); Cookie JWT stateless (không thu hồi được khi khóa ADMIN). | `S3-PO-04` |
| **S3-ADR-009** | Nhất quán Intake F01–F06, Idempotency, F03 Dedupe & Merge | `lead_intake_key` PK `(form_code, key_hash)` chống retry mạng; `SELECT ... FOR UPDATE` trên `job` chống race hết hạn; `lead_f03_duplicate_group` `(job_id, phone_hmac)` cho phép lưu nhiều hồ sơ để ADMIN gộp có kiểm toán. | Unique index cứng chặn submit F03 trùng (làm mất hồ sơ ứng viên nộp lại để cập nhật); ghi thẳng Google Sheets làm DB chính (mất ACID). | `S3-PO-05`, `S3-PO-06` |
| **S3-ADR-010** | Tách ranh giới Media Public và Tệp hồ sơ Private (Quarantine + Sync AV Scan) | Ảnh editorial đã duyệt quyền tách hẳn khỏi CV/hồ sơ F04/F06. Tệp F04/F06 kiểm magic-byte/MIME → quarantine → quét AV đồng bộ (ClamAV) trước khi commit `201`; chỉ ADMIN tải qua backend stream `no-store`. | Upload bất đồng bộ sau `201` (cho phép tạo hồ sơ gắn malware); public CDN signed URL không kiểm phiên ADMIN; gộp chung bucket không phân quyền. | `S3-PO-06`, `S3-PO-08` |
| **S3-ADR-011** | PostgreSQL Transactional Outbox cho Async Jobs & Sheets 6-Tab Export | Dùng bảng `outbox_event` + Spring `@Scheduled` (`SELECT ... FOR UPDATE SKIP LOCKED`) cho Astro cache purge, Sheets export (manual/daily preflight), và gated Email. Không dùng Redis/Kafka/RabbitMQ ở MVP. | Kafka/RabbitMQ (dư thừa vận hành cho tải MinhDucWeb); gọi HTTP Sheets/Astro đồng bộ trong HTTP request ADMIN/Public (timeout & rollback chéo). | `S3-PO-05`, `S3-PO-09` |
| **S3-ADR-012** | Triển khai Single VPS (Docker Compose + Caddy 2.x) & Off-Host Encrypted PITR | 1 Linux VPS chạy Docker Compose + Caddy 2.x (TLS tự động, proxy 2 origin tách biệt `minhducvina.vn` & `cms.<domain>`) + Astro Node + CMS static + Spring Boot + PG 18.7 + off-host encrypted backup (WAL/PITR). Kiểm parity nếu dùng `@astrojs/cloudflare` làm Preview. | Kubernetes / Multi-region HA (chi phí & công sức vượt ngân sách SME); triển khai trực tiếp trên host OS không container (lệch môi trường Staging/Prod). | `S3-PO-09`, `S3-PO-10` |
| **S3-ADR-013** | Đa ngôn ngữ 5 Locale (`vi` gốc) & Honest Fallback SEO | `vi` ở root `/`; `en`, `zh` (`zh-Hans`), `ko`, `ja` theo prefix. Trang thiếu bản dịch hiển thị `vi` với `fallback=true`, `noindex`, canonical trỏ về bản `vi` và loại khỏi `@astrojs/sitemap` & `hreflang`. | Tự động dịch máy phát hành thẳng (rủi ro sai thuật ngữ pháp lý/tuyển dụng); đánh index trang fallback gây duplicate content SEO. | `S3-PO-03` |
| **S3-ADR-014** | AI-Native Governance: Scoped `AGENTS.md`, One-Writer-Per-File & CI Gates | Giữ root `AGENTS.md` (tương thích `check-docs.py`) + scoped `AGENTS.md` từng app; bắt buộc Writer Receipt, Worktree cô lập, `openapi-typescript` drift check, ArchUnit & `ApplicationModules.verify()`. | Cho phép nhiều Agent ghi tự do lên toàn repo (gây xung đột merge và trôi kiến trúc). | `S3-PO-02`, `S3-PO-11` |

## 5. Alternatives

Phương án giữ bộ `PARCH-ADR` cũ và chỉ ghi đè dòng Next.js đã bị loại để bảo toàn dấu vết lịch sử (`docs/decisions/decision-log.md` cấm ghi đè quyết định trước).

## 6. Trade-offs

Tách rõ `S3-ADR-001..014` giúp PO phê duyệt dứt điểm toàn bộ nền tảng mới trong một batch duy nhất, đổi lại cần duy trì bảng ánh xạ ngược với `PARCH-ADR-02..09` để không làm gãy truy vết trên Issue #16 và PR #48.

## 7. Risks

Nếu nhóm triển khai đọc nhầm tài liệu `P-ARCH` cũ (`14117ec5`) thay vì `S3-PRE-02`, có nguy cơ sinh code Next.js hoặc cấu trúc `apps/web` sai định hướng. Giảm thiểu bằng nhãn cảnh báo `SUPERSEDED` ở đây và đường dẫn chuẩn trong `AGENTS.md`.

## 8. Implementation Guidance

Không áp dụng ADR nào vào code khi PO chưa ký duyệt ở [24-po-decision-register.md](./24-po-decision-register.md). Khi chuyển sang giai đoạn code, chép các ADR đã duyệt sang `docs/adr/` chính thức (hoặc cập nhật `docs/decisions/decision-log.md` theo quyết định PO).

## 9. Acceptance Criteria

- Mọi `PARCH-ADR-02..09` đều có ánh xạ trạng thái rõ ràng sang `S3-ADR-001..014`.
- Không có mâu thuẫn giữa các ADR với [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md), [10-api-architecture-and-contracts.md](./10-api-architecture-and-contracts.md) và [16-dependency-decision-matrix.md](./16-dependency-decision-matrix.md).

## 10. References

- [P-ARCH ADR Register (Lịch sử PR #48 · `14117ec5`)](https://github.com/Kenbinhoainam/WebMinhDuc/blob/14117ec541b9bcb58482b53187ee9ab7a40e32fd/docs/architecture/production/2026-11-30/ADR-REGISTER.md)
- [Issue #16 — KT01–KT06 Tracker](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16)
- [Issue #62 — PO Frontend Architecture Decision](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7335961211)
- [MDV2-DEC-01](../../decisions/decision-log.md)
