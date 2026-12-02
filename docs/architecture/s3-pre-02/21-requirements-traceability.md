# 21 — Requirements Traceability Matrix (`S3-PRE-02`)

**Trạng thái:** `CANDIDATE` · **Ngày:** `2026-12-02` (Asia/Bangkok)

## 1. Purpose

Đảm bảo mọi yêu cầu nghiệp vụ, tiêu chí nghiệm thu và quyết định PO còn hiệu lực đều được ánh xạ trực tiếp từ nguồn gốc tới đúng module kiến trúc, bảng PostgreSQL, endpoint OpenAPI, component frontend và tầng kiểm thử trong gói **S3-PRE-02**, không bỏ sót yêu cầu và không tự ý mở rộng phạm vi.

## 2. Scope

Ánh xạ toàn bộ các nguồn đang có hiệu lực:
- `MDV2-REQ-01` & `MDV2-REQ-REG` (`MDV2-BIZ-001` .. `MDV2-GOV-001`)
- `MDV2-AC-01` (`D-01..09`, `AC-01..27`, `HD-01..14`)
- CMS Option A Baseline (16 AC, 30 subcases, 5 demos, 14 UX AC tại H2 `7c02dbb4`)
- PO Content/Media/Security Decisions (`DEC-CMI-01..10`, `PO-R2-01..03`, `PO-MEDIA-01..02`, Issue #63)

## 3. Current State

- Tại `main@0ae3b3e4`, các tài liệu `docs/requirements/requirements-register.md` và `docs/acceptance/acceptance-baseline.md` vẫn mang trạng thái `CANDIDATE / v0.1.0-DRAFT`.
- Một số tiêu chí chi tiết trong tài liệu gốc của khách hàng không được đưa nguyên văn vào repo public vì giới hạn bảo mật (`docs/governance/privacy-boundaries.md`).

## 4. Proposed Design

### 4.1. Sơ đồ truy vết từ Yêu cầu tới Kiến trúc & Kiểm thử

```mermaid
flowchart LR
    REQ["MDV2-REQ-REG & DEC-CMI"] --> ARCH["Blueprint Docs 01..19"]
    ARCH --> MOD["Spring Modulith (10 Modules) & DB Tables"]
    ARCH --> FE["Astro Public & React/Vite CMS"]
    MOD --> QA["Testcontainers + ArchUnit + Playwright/Axe"]
    FE --> QA
    AC["MDV2-AC-01 & CMS Option A"] --> QA
```

### 4.2. Ma trận truy vết Requirements → Architecture (`MDV2-REQ-REG`)

| Req ID | Tóm tắt nghiệp vụ | Tài liệu Architecture | Backend Module & Bảng DB | Frontend Route / Module | Tầng kiểm thử chính |
|---|---|---|---|---|---|
| `MDV2-BIZ-001` | B2B trọng tâm, B2C rõ ràng | `01`, `04`, `06` | `services`, `content` | `/` (`HomeHero`, B2B/B2C sections) | Playwright visual + flow |
| `MDV2-NAV-001` | 7 nhóm menu, 2 cấp, 14 mục con | `04`, `06`, `17` | `content` (`site_navigation`) | `Header.astro`, `MobileNavIsland.tsx` | Astro route + Playwright nav |
| `MDV2-NAV-002` | 5 nhóm dịch vụ | `01`, `04`, `07` | `services` (`service_line`) | `/services`, `/services/[slug]` | Integration + E2E |
| `MDV2-JOB-001` | Lọc tổ hợp việc làm & chi tiết | `04`, `07`, `09`, `10` | `jobs` (`job`, `job_option` `EXISTS`) | `/jobs`, `/jobs/[slug]`, `JobFilterIsland` | Testcontainers PG + Playwright |
| `MDV2-JOB-002` | Tin đóng/hết hạn chặn nộp | `07`, `09`, `13` | `jobs` + `leads` (`FOR UPDATE` + `NOW()`) | `/jobs/[slug]` + F03 Island | Concurrency Testcontainers |
| `MDV2-FRM-001..006` | 6 biểu mẫu F01–F06 đúng trường | `01`, `08`, `10`, `13` | `leads` (`lead`, `lead_private_data`) | F01–F06 Form Islands (`packages/form-validation`) | Vitest Zod + API Contract + E2E |
| `MDV2-FRM-007` | Tệp F04/F06 (≤3, 5MB, 15MB) | `09`, `10`, `11`, `13` | `media` (`lead_attachment`, ClamAV) | `AttachmentPickerIsland.tsx` | Unit + Multipart + WireMock AV |
| `MDV2-LNG-001..002` | 5 locale, `vi` gốc, duyệt dịch, fallback trung thực | `04`, `07`, `09`, `13` | `localization` (`content_locale_pointer`, `translation_approval`) | `[...locale]` routes, `TranslationPanel` | i18n SSR + SEO hreflang/canonical |
| `MDV2-ADM-001` | Một role `ADMIN`, nhiều tài khoản định danh | `05`, `07`, `11` | `identity` (`admin_user`, `admin_session`) | `apps/cms` `LoginView`, `UsersView` (gated) | Spring Security integration |
| `MDV2-ADM-002` | 6 hàng đợi hồ sơ, gán thủ công, lịch sử | `05`, `09`, `13` | `leads` (`lead_status_catalog`, `lead_status_history`) | `apps/cms` `LeadsPanel` | CMS Vitest + Spring + E2E |
| `MDV2-DUP-001` | Trùng F03 (`phone_hmac + job_id`), gộp trước export | `07`, `09`, `13` | `leads` (`lead_f03_duplicate_group`, `lead_merge`) | `apps/cms` `DuplicateReviewModal` | Concurrency Testcontainers |
| `MDV2-EXP-001..002` | Export Sheets 6 tab manual/daily, chặn trùng, notify & retry thủ công | `12`, `13` | `integration` (`outbox_event`, `lead_export_run/item`) | `apps/cms` `ExportPanel` + Notifications | WireMock Sheets + Scheduler test |
| `MDV2-CMS-001` | Custom CMS viết riêng | `05`, `17`, `20` | Toàn bộ `/api/v1/cms/**` | `apps/cms` (React 19 + Vite 8) | CMS Option A parity + E2E |
| `MDV2-CMS-002`, `MDV2-AI-001` | Builder/Analytics nâng cao & AI là gated scope | `05`, `12`, `22`, `24` | `ai` (disabled at MVP) | `AiPanel` (gated/deferred) | Excluded from MVP P1 gate |
| `MDV2-SEO-001` | SEO/AEO, canonical, hreflang, sitemap chuẩn | `04`, `10`, `14` | `content` + `localization` | Astro SEO head + `@astrojs/sitemap` | HTML/JSON-LD contract tests |
| `MDV2-DES-001..002` | 4 nhóm thiết bị, Live visual baseline (từ chối R4) | `06`, `14`, `17` | — | `packages/design-tokens` + Astro CSS | Playwright 4 viewports visual diff |
| `MDV2-SEC-001` | Bảo vệ PII/CV, retention, backup/restore | `09`, `11`, `15` | `identity`, `media`, `audit`, PG PITR | Origin riêng `cms.<domain>`, `no-store` | Security suite + Restore drill |
| `MDV2-GOV-001` | Mọi thay đổi commit/push GitHub, One-Writer-Per-File | `03`, `18` | `apps/backend` ArchUnit | Monorepo lint + `check-docs.py` | CI Governance gate |

### 4.3. Ma trận truy vết Acceptance Baseline (`MDV2-AC-01` & CMS Option A)

| Nhóm AC | Phạm vi áp dụng trong S3-PRE-02 | Tài liệu thiết kế chi tiết |
|---|---|---|
| **Demo `D-01..09`** | Prototype React/Vite hiện hành & kiểm chứng đối chiếu UX khi port sang Astro/CMS | `04`, `05`, `14`, `17`, `22` |
| **`AC-01..04` (Public Nav, Responsive, CTA, 5 Locales)** | Astro 7.4 Hybrid SSR + 3-layer CSS tokens kế thừa Live + `content_locale_pointer` fallback | `04`, `06`, `09`, `14`, `17` |
| **`AC-05..06` (Job Multi-Filter & Expiry Lock)** | `job_option` SQL `EXISTS` + `SELECT ... FOR UPDATE` trên `job` trong intake F03 | `07`, `08`, `09`, `10`, `13` |
| **`AC-07..09` (6 Forms, Idempotency, 6 Queues)** | `packages/form-validation` + Spring `FormIntakeStrategy` + `lead_intake_key` + `lead_status_catalog` H3 | `08`, `09`, `10`, `13` |
| **`AC-10..11` (CMS Content, Assignment, History)** | Feature-based CMS + `If-Match`/`ETag` + `content_revision` + `lead_status_history` + `audit_event` | `05`, `07`, `09`, `10`, `13` |
| **`AC-12..14` (F03 Dedupe, Merge, Sheets Export)** | `lead_f03_duplicate_group` + ordered lock `lead_merge` + `outbox_event` Sheets 6-tab | `09`, `11`, `12`, `13`, `24` |
| **`AC-15..16` (Attachments, Security, Privacy)** | Multipart staging → magic byte → ClamAV sync scan → private storage + `__Host-mdv_admin` + CSRF | `09`, `10`, `11`, `13`, `24` |
| **`AC-17..19` (SEO, Privacy Analytics, Performance)** | Astro zero-JS default, `noindex` fallback/preview, privacy-safe events (consent-gated), real-device QA | `04`, `11`, `14`, `15`, `24` |
| **`AC-20..24` (Zero Blocker, PITR, Reproducible Build, Rights, Training)** | Flyway + Docker digests + off-host PITR + Issue #63 rights gate + ADMIN runbooks | `11`, `14`, `15`, `18`, `22` |
| **`AC-25..27` (Advanced CMS, External API, AI)** | Giữ cô lập ở Wave P5 / Backlog riêng; không đưa vào P1 nếu chưa có phụ lục PO | `02`, `05`, `12`, `22`, `24` |
| **CMS Option A (16 AC, 30 subcases, 5 demos, 14 UX AC)** | Bảo toàn đầy đủ hành vi từ `7c02dbb4` sang `apps/cms` (`Overview`, `Content`, `Media`, `Translation`, `Jobs`, `Leads`, `Preview`, `EditorGuard`) | `05`, `14`, `17`, `22` |
| **Issue #63 (`DEC-CMI-01..10`, `PO-R2-01..03`, `PO-MEDIA-01..02`)** | Tách public media vs private ID-photo vault, `media_asset.usage_status`, không dùng `public/mirror/www.hr2b.com/**` | `09`, `11`, `17` |

## 5. Alternatives

Lưu vết truy xuất rời rạc trong từng tài liệu riêng lẻ sẽ khiến reviewer và PO khó phát hiện khoảng trống giữa hợp đồng kinh doanh và thiết kế kỹ thuật. Do đó tập trung toàn bộ vào một ma trận chuẩn duy nhất.

## 6. Trade-offs

Ma trận tổng hợp tạo thêm một tài liệu cần cập nhật khi mở rộng backlog sau này, nhưng giúp mọi PR triển khai kiểm tra được ngay tính hợp lệ của scope (`Refs #62`, `Refs #16`).

## 7. Risks

Nhầm lẫn giữa **bằng chứng đạt trên Prototype (`D-01..09`, CMS H2 16/16 AC)** với **nghiệm thu Production (`AC-01..27`)**. Ma trận này tách rõ hai cột trạng thái và yêu cầu chạy lại đầy đủ trên API/PostgreSQL thật.

## 8. Implementation Guidance

Mỗi Story/PR trong giai đoạn Implementation bắt buộc đính kèm các mã `MDV2-REQ-*` và `AC-*` tương ứng vào phần `Authority / scope` của PR template (`.github/pull_request_template.md`).

## 9. Acceptance Criteria

- 100% mã trong `MDV2-REQ-REG` và `MDV2-AC-01` (50 mã) có dòng ánh xạ rõ ràng.
- Không có yêu cầu nào của `AC-25..27` bị đưa nhầm vào phạm vi mặc định của Sprint P1.

## 10. References

- [MDV2-REQ-01 Master Requirements](../../requirements/master-requirements.md)
- [MDV2-REQ-REG Requirements Register](../../requirements/requirements-register.md)
- [MDV2-AC-01 Acceptance Baseline Index](../../acceptance/acceptance-baseline.md)
- [Issue #63 — Privacy & Asset Rights](https://github.com/Kenbinhoainam/WebMinhDuc/issues/63)
