# 01 — System Context and Business Domains (S3-PRE-02)

**Document ID:** `S3-PRE-02-01` · **Version:** `v1.0.0-DRAFT` · **Date:** `2026-12-02` · **Status:** `PROPOSED_ARCHITECTURE_NOT_APPROVED_FOR_PROD`  
**Owner:** Worker W1 (A01: System Architecture & DDD) · **Base SHA:** `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`

---

## 1. Purpose

Tài liệu này xác định **Bối cảnh hệ thống (System Context — C4 Level 1 & Level 2)**, **Bản đồ năng lực nghiệp vụ (Business Capability Map)**, và mô hình **Domain-Driven Design (Strategic & Tactical DDD)** cho nền tảng **MinhDucWeb** (Công ty TNHH Nhân lực Minh Đức Vina). Tài liệu cung cấp ranh giới Bounded Context, phân loại Core/Supporting/Generic Subdomains, quyết định mô hình hóa Pragmatic DDD so với Simple CRUD, cùng tập bất biến nghiệp vụ (Business Invariants) làm chuẩn chung cho toàn bộ `apps/public-web`, `apps/cms` và `apps/backend`.

---

## 2. Scope

### 2.1 Trong phạm vi (In-Scope)

- **Public Web Experience (`apps/public-web`):** Trình bày thương hiệu B2B (ưu tiên doanh nghiệp/nhà máy FDI miền Bắc theo `MDV2-BIZ-001`), hành trình B2C (tìm việc, tuyển dụng nội bộ, tuyển sinh, tin tức), 7 nhóm menu / 14 mục con (`MDV2-NAV-001`), 5 tuyến dịch vụ (`MDV2-NAV-002`), 5 ngôn ngữ (`vi` gốc tại `/`, `en` tại `/en`, `zh-Hans` tại `/zh`, `ko` tại `/ko`, `ja` tại `/ja`), và 6 biểu mẫu công khai `F01`–`F06`.
- **Custom CMS Admin (`apps/cms`):** Ứng dụng quản trị nội bộ tiếng Việt dành cho 1 loại vai trò `ADMIN` (hỗ trợ nhiều tài khoản định danh riêng theo `MDV2-ADM-001`), quản lý 6 hàng đợi hồ sơ (`F01`–`F06`), quản lý tin tuyển dụng, chương trình tuyển sinh, bài viết, khối nội dung, media, quy trình duyệt bản dịch 5 ngôn ngữ, xử lý trùng `F03`, và xuất Google Sheets 6 tab.
- **Backend Modular Monolith (`apps/backend`):** 10 module Spring Modulith (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`) cùng module `ai` ở trạng thái bị khóa cổng phê duyệt (gated pending PO approval).
- **Hệ thống biên & lưu trữ:** PostgreSQL 18.7 (dữ liệu nghiệp vụ + `Spring Session JDBC` + Transactional Outbox), Private File Storage cho tệp đính kèm `F04`/`F06`, Caddy Edge Reverse Proxy + HTTP micro-cache, và Google Sheets API (6 tab).

### 2.2 Ngoài phạm vi (Out-of-Scope tại MVP)

- Tích hợp AI sinh nội dung (`AI-01`..`AI-10`) và gửi Email/SMS tự động: **chưa kích hoạt**, chỉ dừng ở ranh giới module/port bị khóa cổng (`feature-gated`) cho tới khi có phê duyệt PO riêng (`MDV2-AI-001`).
- Multi-tenant SaaS, phân quyền RBAC nhiều cấp ngoài vai trò `ADMIN`, thanh toán trực tuyến, ATS chấm công/tính lương ERP, hay hệ sinh thái Kafka/Redis/Meilisearch/Kubernetes.

---

## 3. Current State

Hiện trạng mã nguồn tại nhánh `main@0ae3b3e4` (kế thừa từ baseline `prototype@994141da4d153c6a148e93dfde270c5578f7d39e` và tích hợp đối chiếu CMS demo) là một **React 19 + Vite 7 SPA** có prerender tĩnh (`scripts/prerender.mjs`) với dữ liệu giả lập hoàn toàn trong bộ nhớ:

- **Quản lý nội dung & phiên:** `src/cms-demo-store.ts` và `src/cms-demo-types.ts` mô phỏng thực thể (`article`, `job`, `education`, `block`), revision (`REV-SEED`, `REV-001`), và bản dịch (`missing | draft | approved`) trong RAM qua `useSyncExternalStore`. Không có PostgreSQL, không có kiểm tra xung đột đồng thời, không có xác thực phiên phía máy chủ.
- **Tiếp nhận hồ sơ F01–F06:** `src/demo-submissions.ts` và `src/admin-demo-data.ts` giữ 6 bản ghi mẫu (`MD-001`..`MD-006`) và sinh biên nhận `DEMO-0001` trong bộ nhớ trình duyệt; `src/sharedformvalidation.ts` chỉ kiểm tra metadata tệp `F04`/`F06` trên client (không đọc byte, không lưu trữ tệp thật).
- **Nghiệp vụ việc làm & tuyển sinh:** `src/jobs-data.ts` chứa 8 mẫu việc làm (`MD001`–`MD008`, trong đó `MD005` đóng và `MD007`/`MD008` là nội bộ), `src/education-data.ts` chứa 3 chương trình mẫu (`tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`).
- **Tích hợp ngoài:** `src/admin-demo/LeadsPanel.tsx` chỉ xuất CSV cục bộ có chống formula injection; chưa có kết nối Google Sheets 6 tab thực tế. `src/cms-demo-ai.ts` là mô phỏng offline có nhãn cảnh báo demo.

---

## 4. Proposed Design

### 4.1 Bối cảnh hệ thống (C4 Level 1 & Container Boundary)

```mermaid
flowchart TB
    B2B["Doanh nghiệp B2B (FDI / Nhà máy)"]
    B2C["Người lao động & Học viên B2C"]
    ADMIN["Nhân sự ADMIN (Tài khoản định danh)"]
    SEO["Công cụ tìm kiếm (Google / Bing)"]

    subgraph Edge["Biên mạng & Định tuyến (TLS)"]
        CADDY["Caddy Reverse Proxy + HTTP Micro-Cache (s-maxage=300, swr=60)"]
    end

    subgraph Runtime["Nền tảng MinhDucWeb (Monorepo Runtime)"]
        PUBLIC["apps/public-web (Astro 7.4.14 Hybrid SSR + React 19 Islands)"]
        CMS["apps/cms (React 19.3 + Vite 8.4 SPA trên cms.domain)"]
        API["apps/backend (Java 21 + Spring Boot 4.2 + Spring Modulith 2.2)"]
    end

    subgraph Data["Lưu trữ & Hệ thống ngoài"]
        PG["PostgreSQL 18.7 (Domain Data + Spring Session + Outbox)"]
        STORAGE["Private Object / Local Storage (Tệp F04/F06 đã cách ly)"]
        SHEETS["Google Sheets API (6 Tab F01-F06)"]
        GATED["Cổng khóa PO: AI Drafting & Email SMTP (Tắt mặc định)"]
    end

    B2B -->|"HTTPS (example.com)"| CADDY
    B2C -->|"HTTPS (example.com)"| CADDY
    SEO -->|"Crawl HTML SSR + Sitemap + JSON-LD"| CADDY
    ADMIN -->|"HTTPS (cms.example.com + __Host-mdv_admin + X-CSRF-TOKEN)"| CADDY

    CADDY -->|"Proxy / , /en, /zh, /ko, /ja"| PUBLIC
    CADDY -->|"Static SPA + Proxy /api/v1/cms/**"| CMS
    CADDY -->|"Proxy /api/v1/public/**"| API

    PUBLIC -->|"REST /api/v1/public/** (OpenAPI 3.1.1)"| API
    CMS -->|"Same-Origin REST /api/v1/cms/** (Zero CORS)"| API

    API -->|"ACID SQL + Flyway 13.13.0"| PG
    API -->|"Ghi/Đọc tệp đính kèm riêng tư"| STORAGE
    API -->|"Xuất thủ công / hàng ngày qua ACL"| SHEETS
    API -.->|"Outbox Cache Purge"| CADDY
    API -.->|"Feature-Flagged (Gated)"| GATED
```

### 4.2 Bản đồ năng lực nghiệp vụ (Business Capability Map)

```mermaid
flowchart LR
    subgraph L1["1. Thu hút B2B & Định vị thương hiệu"]
        C11["Giới thiệu năng lực & 5 tuyến dịch vụ"]
        C12["Tiếp nhận nhu cầu nhân lực B2B (F01)"]
        C13["Liên hệ & Đặt lịch tư vấn (F02)"]
    end

    subgraph L2["2. Kết nối Việc làm & Tuyển sinh B2C"]
        C21["Tìm kiếm & lọc việc làm 6 tiêu chí + KCN"]
        C22["Ứng tuyển lao động gắn Job ID tự động (F03)"]
        C23["Tuyển dụng nội bộ có CV tùy chọn (F04)"]
        C24["Tư vấn & Hồ sơ tuyển sinh (F05, F06)"]
    end

    subgraph L3["3. Biên tập, Đa ngôn ngữ & Tài sản số"]
        C31["Quản trị bài viết, sự kiện & khối nội dung"]
        C32["Quy trình duyệt bản dịch 5 ngôn ngữ & fallback VI"]
        C33["Quản lý thư viện Media & kiểm soát bản quyền"]
        C34["SEO/AEO đa ngôn ngữ, Sitemap & Structured Data"]
    end

    subgraph L4["4. Vận hành Hồ sơ & Tích hợp"]
        C41["Điều phối 6 hàng đợi, phân công & lịch sử trạng thái"]
        C42["Phát hiện & gộp trùng F03 (Phone + Job ID)"]
        C43["Xuất Google Sheets 6 tab & CSV an toàn"]
        C44["Lưu trữ tệp đính kèm riêng tư (F04/F06)"]
    end

    subgraph L5["5. Quản trị Bảo mật & Giám sát"]
        C51["Xác thực ADMIN & quản lý phiên JDBC"]
        C52["Nhật ký kiểm toán (Audit Trail) không sửa xóa"]
        C53["Mở rộng có cổng kiểm soát (AI / Email)"]
    end
```

### 4.3 Phân loại Subdomain (Strategic DDD)

| Subdomain | Loại (DDD) | Lý do phân loại & Giá trị nghiệp vụ | Module đích (`com.minhduc.web.*`) |
|---|---|---|---|
| **Recruitment & Job Matching** | **Core** | Trực tiếp tạo ra dòng ứng viên B2C (`F03`, `F04`), áp dụng bộ lọc công nghiệp miền Bắc (KCN, ca làm, tay nghề) và kiểm soát trạng thái đóng/hết hạn (`MDV2-JOB-001`, `MDV2-JOB-002`). | `jobs` |
| **Workforce Lead Intake & Dedupe** | **Core** | Trái tim vận hành thương mại: phân tách chuẩn xác 6 hàng đợi `F01`–`F06`, gắn `jobId` từ máy chủ cho `F03`, chuẩn hóa SĐT và phát hiện trùng `(normalizedPhone + stableJobId)` trước khi xuất (`MDV2-FRM-001`..`007`, `MDV2-DUP-001`). | `leads` |
| **Editorial & Service Content** | **Core** | Kể chuyện doanh nghiệp B2B, 5 tuyến dịch vụ, trang Giới thiệu/Tin tức/Hoạt động với vòng đời `draft -> review -> published`, khóa slug sau xuất bản và phát sự kiện làm mới cache SSR. | `content`, `services` |
| **Education Admissions** | **Supporting** | Quản lý 3+ chương trình đào tạo từ xa/chính quy, hỗ trợ 2 cổng nhập `F05` (độc lập) và `F06` (chặn nếu chương trình đóng), dùng chung nguồn dữ liệu cho menu Dịch vụ & Việc làm. | `education` |
| **Localization & Translation** | **Supporting** | Quản lý bản dịch 4 ngôn ngữ đích (`en`, `zh-Hans`, `ko`, `ja`) trên gốc `vi`, trạng thái duyệt (`missing | draft | approved`) và cơ chế fallback trung thực về `vi` (`MDV2-LNG-001`, `MDV2-LNG-002`). | `localization` |
| **Media Asset Governance** | **Supporting** | Lưu metadata ảnh/video, kích thước responsive, thẻ `origin` (`company | illustration`), phân tách kho tệp đính kèm riêng tư `F04`/`F06` với media công khai (`DEC-CMI-04/05/09`). | `media` |
| **Google Sheets & Outbox Sync** | **Supporting** | Đồng bộ 6 tab `F01`–`F06` thủ công/hàng ngày qua Transactional Outbox, preflight kiểm tra quyền/trùng lặp, báo lỗi về ADMIN để retry thủ công (`MDV2-EXP-001`, `MDV2-EXP-002`). | `integration` |
| **Future AI Content Drafting** | **Supporting (Gated)** | Đã có bản demo 4 kênh (`src/cms-demo-ai.ts`), nhưng tách thành module bị khóa cổng chờ phê duyệt PO thương mại (`MDV2-AI-001`). | `ai` *(disabled by default)* |
| **Identity & Session Auth** | **Generic** | Đăng nhập ADMIN nhiều tài khoản định danh, 1 role `ADMIN`, bảo mật Spring Session JDBC + `__Host-mdv_admin` + CSRF (`MDV2-ADM-001`). | `identity` |
| **Audit Trail** | **Generic** | Ghi nhận bất biến (append-only) các hành động đăng nhập, xuất bản, đổi trạng thái, phân công, gộp trùng và xuất dữ liệu (`MDV2-SEC-001`). | `audit` |

### 4.4 Bounded Contexts & Context Mapping

Hệ thống tổ chức theo **10 Bounded Context logic** ánh xạ 1-1 tới 10 module Spring Modulith trong `apps/backend` (cộng thêm `ai` bị khóa cổng). Giao tiếp giữa các context tuân thủ quy tắc: **không truy vấn chéo bảng database của module khác**, chỉ gọi qua `@NamedInterface` Application Service (đọc đồng bộ khi cần xác thực tức thời) hoặc Spring Modulith Domain Events qua `ApplicationModuleListener` + Transactional Outbox.

```mermaid
flowchart LR
    PUBLIC["Public Web Context (Astro SSR + Islands)"]
    CMS["CMS Admin Context (React Vite SPA)"]

    ID["identity Context (Generic)"]
    CNT["content Context (Core)"]
    SVC["services Context (Supporting/Catalog)"]
    JOB["jobs Context (Core)"]
    EDU["education Context (Supporting)"]
    LEAD["leads Context (Core)"]
    MED["media Context (Supporting)"]
    LOC["localization Context (Supporting)"]
    INT["integration Context (ACL / Outbox)"]
    AUD["audit Context (Generic / Append-Only)"]
    GSHEETS["Google Sheets External API"]

    PUBLIC -->|"Published Language (OpenAPI Public Read/Submit)"| CNT
    PUBLIC -->|"Published Language"| JOB
    PUBLIC -->|"Published Language"| EDU
    PUBLIC -->|"Published Language"| SVC
    PUBLIC -->|"Submit F01-F06"| LEAD

    CMS -->|"Published Language (OpenAPI CMS Admin)"| ID
    CMS -->|"Manage Content"| CNT
    CMS -->|"Manage Jobs"| JOB
    CMS -->|"Manage Programs"| EDU
    CMS -->|"Manage Queue & Export"| LEAD
    CMS -->|"Manage Media"| MED
    CMS -->|"Approve Translations"| LOC

    LEAD -->|"Customer-Supplier (Check active job/edu)"| JOB
    LEAD -->|"Customer-Supplier (Check open program)"| EDU
    LEAD -->|"Customer-Supplier (Bind private files F04/F06)"| MED

    CNT -->|"Conformist (Locale fallback rules)"| LOC
    JOB -->|"Conformist (Locale fallback rules)"| LOC
    EDU -->|"Conformist (Locale fallback rules)"| LOC
    CNT -->|"Customer-Supplier (Media asset ref)"| MED

    CNT -.->|"Domain Event: ContentPublished"| INT
    JOB -.->|"Domain Event: JobChanged"| INT
    EDU -.->|"Domain Event: EduChanged"| INT
    LEAD -.->|"Domain Event: ExportRequested"| INT

    ID -.->|"AuditEvent"| AUD
    CNT -.->|"AuditEvent"| AUD
    JOB -.->|"AuditEvent"| AUD
    LEAD -.->|"AuditEvent"| AUD
    INT -.->|"AuditEvent + ACL"| GSHEETS
```

### 4.5 Phân loại Tactical DDD vs Simple CRUD

Không phải mọi bảng trong PostgreSQL đều cần mẫu Aggregate Root nặng nề. MinhDucWeb áp dụng **Pragmatic DDD**: chỉ dùng Aggregate Root và Domain Events cho các thực thể có **vòng đời phức tạp, khóa bất biến, hoặc đồng bộ đa bước**, còn dữ liệu danh mục ít biến đổi hoặc nhật ký chỉ ghi thêm dùng **Simple CRUD / Append-Only**.

| Module | Đối tượng chính | Mô hình áp dụng | Lý do kỹ thuật & Bất biến cần bảo vệ |
|---|---|---|---|
| `leads` | `LeadSubmission`, `AttachmentBinding`, `DuplicateResolution` | **Tactical DDD (Rich Aggregate)** | 6 biến thể trường (`F01`–`F06`), quy tắc khóa `jobId` từ server cho `F03`, kiểm tra `isAcceptingApplications()` tại thời điểm ghi, tính `DuplicateKey`, quản lý vòng đời `NEW -> IN_PROGRESS -> CLOSED`, gộp bản ghi trùng và chặn xuất trùng. |
| `jobs` | `JobPosting` | **Tactical DDD (Rich Aggregate)** | Phân tách `standard` vs `internal`, 6 thuộc tính lọc KCN/tay nghề/ca, chuyển trạng thái `DRAFT -> PUBLISHED (ACTIVE/CLOSED) -> ARCHIVED`, quy tắc không nhận `F03`/`F04` khi `CLOSED` hoặc hết hạn `expiresAt`, khóa `stableJobCode` (`MD001`). |
| `content` | `ContentItem` (`Article`, `Event`, `PageBlock`) | **Tactical DDD (Rich Aggregate)** | Tách biệt `draftPayload` và `publishedPayload`, cấp `RevisionNumber` đơn điệu khi xuất bản, khóa `slug` sau lần xuất bản đầu tiên, đảm bảo SEO summary hợp lệ trước khi phát `ContentPublishedEvent` xóa cache Caddy. |
| `media` | `MediaAsset`, `SubmissionAttachment` | **Tactical DDD (Controlled Aggregate)** | Phân tách nghiêm ngặt Public Media (`company` vs `illustration`, kiểm soát rights) và Private Attachment (`F04`/`F06` virus/magic-byte scan status, tối đa 3 tệp / 5 MB / 15 MB, signed/session-only download, không lộ URL công khai). |
| `localization` | `TranslationEntry` | **Light DDD / State Machine** | Chỉ thực thi chuyển trạng thái `MISSING -> DRAFT -> APPROVED` kèm kiểm tra đủ `title/excerpt` khi duyệt và luật fallback về `vi`. |
| `services` | `ServiceLine` (5 tuyến dịch vụ) | **Simple CRUD / Catalog** | 5 bản ghi cố định tương ứng 5 tuyến dịch vụ trong `MDV2-NAV-002`; chỉ cập nhật nội dung mô tả, các bước quy trình, FAQ và khối giới thiệu; không có state machine phức tạp. |
| `education` | `EducationProgram` | **Simple CRUD + Status Flag** | Thuộc tính đơn giản (`slug`, `mode`, `status: open | closed`, `description`, `detail`, `seo`); quy tắc phức tạp nằm ở phía `leads` khi kiểm tra `F06` so với `F05`. |
| `identity` | `AdminAccount`, `AdminSession` | **Simple CRUD + Framework Auth** | 1 role `ADMIN` cố định; ủy thác quản lý session cho `Spring Session JDBC` và Spring Security password hashing (Argon2id/BCrypt). |
| `integration` | `OutboxEvent`, `SheetsExportRun` | **Outbox Pattern + ACL Service** | Lưu trạng thái gửi (`PENDING | SUCCEEDED | FAILED`), idempotency key, đếm retry thủ công; không có domain invariant phức tạp ngoài tính lũy đẳng (idempotence). |
| `audit` | `AuditLogEntry` | **Append-Only Log** | Chỉ có thao tác `INSERT` bất biến (không `UPDATE`/`DELETE` ở tầng ứng dụng), lưu `actorId`, `action`, `targetType`, `targetId`, `diffSummary`, `occurredAt`. |

### 4.6 Tactical Building Blocks (Entities, Value Objects, Aggregates, Domain Services, Events)

| Nhóm DDD | Tên thành phần | Module | Mô tả & Quy tắc |
|---|---|---|---|
| **Aggregate Root** | `ContentItem` | `content` | Quản lý bản nháp (`DraftVersion`), bản xuất bản (`PublishedVersion`), lịch sử revision (`RevisionId`), và khóa `Slug` sau khi publish. |
| **Aggregate Root** | `JobPosting` | `jobs` | Quản lý tin tuyển dụng (`stableJobCode`, `internal` flag, 6 bộ lọc, `status: ACTIVE | CLOSED`, `expiresAt`), bảo vệ điều kiện tiếp nhận `F03`/`F04`. |
| **Aggregate Root** | `LeadSubmission` | `leads` | Đại diện 1 hồ sơ thuộc đúng 1 hàng đợi (`F01`–`F06`), lưu snapshot `linkId`, `normalizedPhone`, `duplicateGroupId`, `assignedAdminId`, `workflowStatus`, `resolutionNote`. |
| **Aggregate Root** | `MediaAsset` / `PrivateAttachment` | `media` | Quản lý vòng đời tệp công khai (variants WebP, `usage_status`: `APPROVED | PENDING_RIGHTS | REVOKED`) và tệp riêng tư (`QUARANTINED -> VERIFIED -> BOUND | PURGED`). |
| **Entity (Child)** | `LeadStatusHistory` | `leads` | Bản ghi lịch sử chuyển người phụ trách (`owner`), trạng thái (`NEW | IN_PROGRESS | CLOSED`) và kết quả xử lý gắn với `LeadSubmission`. |
| **Entity (Child)** | `ContentRevision` | `content` | Snapshot bất biến (`content_revision`) của mỗi lần `publish()`, kết hợp `content_locale_pointer` phục vụ xem lại lịch sử và truy xuất nguồn gốc. |
| **Value Object** | `PhoneNumber` & `NormalizedPhone` | `leads` | Kiểm định định dạng SĐT Việt Nam (`^(?:0|\+?84)[35789]\d{8}$`), chuẩn hóa về chuẩn **E.164 (`+84` + 9 chữ số, quy đổi đầu `0` hoặc `84` thành `+84...`)** trước khi tính `phone_hmac` (`HMAC-SHA256`) để đối chiếu trùng `F03` (`0900.000.103` == `0900 000 103` → `+84900000103`). |
| **Value Object** | `StableJobCode` | `jobs` / `leads` | Mã tin bất biến dạng `MD001`..`MD999`, dùng làm khóa liên kết chuẩn cho `F03`/`F04` và xuất Sheets. |
| **Value Object** | `DuplicateKey` | `leads` | Cặp `(NormalizedPhone, StableJobCode)` chỉ áp dụng phát hiện trùng cho `F03`. |
| **Value Object** | `LocaleCode` | `localization` | Enum chuẩn 5 giá trị: `VI`, `EN`, `ZH_HANS`, `KO`, `JA` (ánh xạ URL `/`, `/en`, `/zh`, `/ko`, `/ja`). |
| **Value Object** | `AttachmentPolicy` | `media` / `leads` | Ràng buộc cố định: cho phép `JPG/JPEG/PNG/PDF/DOC/DOCX`, tối đa `3` tệp, `5_000_000` bytes/tệp, `15_000_000` bytes tổng. |
| **Value Object** | `Slug` | `content` / `jobs` / `education` | Chuỗi URL chuẩn hóa `[a-z0-9]+(?:-[a-z0-9]+)*`, duy nhất trong phạm vi loại nội dung. |
| **Domain Service** | `F03DeduplicationService` | `leads` | Kiểm tra tập bản ghi `F03` hiện có theo `DuplicateKey`, gắn cờ `DUPLICATE_SUSPECTED` hoặc cho phép ADMIN thực hiện gộp có kiểm soát trước khi export. |
| **Domain Service** | `JobApplicationEligibilityService` | `jobs` / `leads` | Xác nhận tin tồn tại, phân biệt `internal=false` (`F03`) vs `internal=true` (`F04`), trạng thái `ACTIVE`, và `expiresAt > now()`. |
| **Domain Service** | `LocaleFallbackResolver` | `localization` | Trả về bản dịch nếu `status == APPROVED`; nếu `MISSING` hoặc `DRAFT` (trên Public), trả về bản gốc `VI` kèm cờ `isFallback = true`. |
| **Domain Event** | `ContentPublishedEvent` | `content` | Phát trong cùng DB transaction khi xuất bản; `integration` Outbox lắng nghe để purge Caddy cache và cập nhật sitemap. |
| **Domain Event** | `JobStatusChangedEvent` | `jobs` | Phát khi mở/đóng/sửa tin tuyển dụng; kích hoạt purge cache trang `/jobs`, `/careers`, `/jobs/{slug}`. |
| **Domain Event** | `LeadSubmittedEvent` | `leads` | Phát sau khi lưu hồ sơ mới; kích hoạt ghi `audit` và chuẩn bị hàng đợi export (và email nếu được PO mở cổng sau này). |
| **Domain Event** | `F03DuplicateDetectedEvent` | `leads` | Phát khi phát hiện `DuplicateKey` trùng; ghi nhận cảnh báo vào `LeadSubmission` và `audit`. |

### 4.7 Danh mục Bất biến nghiệp vụ (Business Invariants)

Mọi bất biến sau đây phải được thực thi **ở tầng Domain/Application của `apps/backend`** (không chỉ trông chờ vào validation phía trình duyệt):

1. **INV-FRM-01 (`F01` Nhu cầu doanh nghiệp):** Bắt buộc có `contactName`, `phone` (hợp lệ), `location`, `notes`; các trường `companyName`, `email`, `jobRole`, `quantity` (nếu nhập phải là số nguyên dương `>= 1`), `shift`, `needDate`, `serviceSlug` là tùy chọn. Không tiếp nhận tệp đính kèm.
2. **INV-FRM-02 (`F02` Liên hệ chung):** Bắt buộc có `name`, `phone`; tùy chọn `email`, `message`. Không tiếp nhận tệp đính kèm.
3. **INV-FRM-03 (`F03` Ứng tuyển việc làm):** Bắt buộc có `name`, `phone`, và `jobId` (mã tin ổn định). **Bất biến khóa nguồn:** `jobId` phải được bind tự động từ ngữ cảnh tin tuyển dụng đang hoạt động (`internal = false`, `status = ACTIVE`, chưa hết hạn) trên máy chủ; không bắt buộc người dùng tự nhập mã hoặc đính kèm CV. Nếu tin đã đóng (`MD005`) hoặc hết hạn, máy chủ từ chối với HTTP `422 Unprocessable Entity` / mã lỗi `JOB_CLOSED` (mã HTTP `409 Conflict` được dành riêng cho trường hợp xung đột `Idempotency-Key` khác payload).
4. **INV-FRM-04 (`F04` Tuyển dụng nội bộ):** Bắt buộc có `name`, `phone`, `position` (hoặc gắn từ tin nội bộ `internal = true` đang mở); tùy chọn `email` và tệp CV.
5. **INV-FRM-05 (`F05` Tư vấn tuyển sinh):** Bắt buộc có `name`, `phone`; tùy chọn `programSlug` (bao gồm giá trị `other` / chưa rõ). **Bất biến độc lập:** `F05` vẫn được phép gửi kể cả khi chương trình đào tạo tạm đóng đăng ký hồ sơ (`status = CLOSED`).
6. **INV-FRM-06 (`F06` Hồ sơ tuyển sinh):** Bắt buộc có `name`, `phone`; tùy chọn `email`, `programSlug`, và tài liệu đính kèm. Nếu `programSlug` trỏ tới chương trình cụ thể đang ở trạng thái `CLOSED`, máy chủ từ chối nhận `F06` với lỗi gắn đúng trường `programSlug`.
7. **INV-ATT-01 (Quy tắc tệp đính kèm `F04`/`F06`):** Chỉ `F04` và `F06` được phép gắn tệp. Tối đa `3` tệp/lần gửi, mỗi tệp `<= 5.000.000` bytes, tổng dung lượng `<= 15.000.000` bytes; chỉ chấp nhận `JPG`, `JPEG`, `PNG`, `PDF`, `DOC`, `DOCX` xác minh bằng cả MIME và **magic-byte signature** phía server. Tệp chỉ lưu trong kho riêng tư, không cấp URL công khai.
8. **INV-DUP-01 (Phát hiện & xử lý trùng `F03`):** Khóa trùng lặp của `F03` là `(normalizedPhone, stableJobId)`. Cùng một SĐT nộp cho 2 `jobId` khác nhau **không** bị coi là trùng. Khi phát hiện trùng, hệ thống vẫn ghi nhận hoặc đánh dấu cảnh báo trùng rõ ràng (tùy quyết định cấu hình hợp nhất `MDV2-DEC-006`), nhưng **chặn xuất tự động sang Google Sheets** cho đến khi ADMIN đối chiếu/gộp (`resolved`/`merged`).
9. **INV-EXP-01 (Xuất Google Sheets 6 tab):** Mỗi loại biểu mẫu `F01`–`F06` ánh xạ vào đúng 1 tab riêng biệt (không gộp chung tab). Luồng xuất chạy thủ công hoặc theo lịch hàng ngày đều phải preflight quyền & trạng thái trùng; khi lỗi kết nối/phân quyền, hệ thống **không tự động retry mù** mà ghi trạng thái `FAILED`, cảnh báo ADMIN trong `apps/cms`, và chỉ chạy lại khi ADMIN thao tác retry thủ công (`MDV2-EXP-002`).
10. **INV-CNT-01 (Xuất bản & Khóa Slug):** `slug` của `ContentItem` đang có `publishedVersion` bị khóa bất biến để bảo vệ liên kết SEO/canonical/inbound links. Publish luôn xác thực trực tiếp payload đang lưu và tạo `RevisionNumber` mới tăng dần.
11. **INV-LOC-01 (Ngôn ngữ & Fallback trung thực):** Tiếng Việt (`vi`) là nguồn gốc bắt buộc. Chỉ bản dịch có trạng thái `APPROVED` mới được hiển thị trên `apps/public-web`; nếu thiếu hoặc còn `DRAFT`, Public Web hiển thị nguyên văn `vi` kèm thuộc tính `lang="vi"` và thông báo fallback trung thực (`MDV2-LNG-002`). Giao diện `apps/cms` luôn cố định tiếng Việt.
12. **INV-SEC-01 (Vai trò duy nhất `ADMIN`):** Chỉ tồn tại 1 loại vai trò `ADMIN` trong RBAC; tên nhân sự xử lý (`Lan`, `Mai`...) là dữ liệu tài khoản định danh (`AdminAccount`) phục vụ phân công và audit, không tạo vai trò phân quyền phụ (`MDV2-ADM-001`).

### 4.8 Trách nhiệm & Đồ thị phụ thuộc 10 Module Spring Modulith

| Module (`com.minhduc.web.*`) | Trách nhiệm cốt lõi | Phụ thuộc được phép (DAG) |
|---|---|---|
| `identity` | Đăng nhập, đăng xuất, quản lý tài khoản `ADMIN`, CSRF, Spring Session JDBC | `audit` |
| `audit` | Tiếp nhận `AuditEvent`, ghi log bất biến, truy vấn nhật ký trên CMS | *(không phụ thuộc module nghiệp vụ nào)* |
| `localization` | Quản lý bảng dịch UI/nội dung 5 ngôn ngữ, trạng thái duyệt, logic fallback `vi` | `audit` |
| `media` | Upload/quarantine tệp riêng tư `F04`/`F06`, quản lý thư viện ảnh/video công khai & nhãn `usage_status` (`APPROVED | PENDING_RIGHTS | REVOKED`) | `audit` |
| `services` | Quản lý danh mục 5 tuyến dịch vụ và liên kết khối nội dung dịch vụ | `localization`, `media`, `audit` |
| `content` | Bài viết, sự kiện, khối nội dung trang chủ/giới thiệu, revision & publish lifecycle | `localization`, `media`, `audit` |
| `jobs` | Tin tuyển dụng lao động & nội bộ, 6 bộ lọc, kiểm tra hết hạn/đóng tin | `localization`, `audit` |
| `education` | Chương trình tuyển sinh từ xa/chính quy, trạng thái mở/đóng | `localization`, `audit` |
| `leads` | Tiếp nhận `F01`–`F06`, gắn `jobId`, kiểm tra trùng `F03`, phân công, trạng thái, lịch sử, gộp hồ sơ, xuất CSV | `jobs`, `education`, `services`, `media`, `audit` |
| `integration` | Transactional Outbox listener, purge cache Caddy, Google Sheets 6-tab adapter, quản lý job export & retry thủ công | `leads`, `audit` |
| `ai` *(Gated)* | Trợ lý soạn thảo 4 kênh từ `PublishedVersion` (chỉ bật khi PO phê duyệt `MDV2-AI-001`) | `content`, `jobs`, `education`, `audit` |

---

## 5. Alternatives

| Phương án thay thế | Mô tả | Lý do không chọn tại MVP |
|---|---|---|
| **A1: Microservices tách theo Bounded Context** | Tách 5–8 service độc lập (`jobs-service`, `leads-service`, `cms-service`...) giao tiếp qua REST/Kafka. | Quy mô tải thực tế là website doanh nghiệp vừa và nhỏ + tuyển dụng khu công nghiệp miền Bắc; Microservices gây chi phí vận hành gấp bội, phá vỡ ACID transaction cho `F03` dedupe + Outbox, và không phù hợp ngân sách VPS (`MDV2-TECH-01`). |
| **A2: Anemic CRUD toàn bộ hệ thống** | Dùng Spring Data JPA + Controller CRUD phẳng cho cả `leads`, `jobs`, `content`. | Rất dễ rò rỉ logic kiểm tra tin đóng (`MD005`), sai lệch bind `jobId` của `F03`, bỏ sót điều kiện khóa `slug`, hoặc hỏng quy tắc trùng `(normalizedPhone + jobId)` khi nhiều luồng API cùng ghi. |
| **A3: Event Sourcing + CQRS toàn phần** | Lưu mọi thực thể dưới dạng luồng sự kiện (Event Store) và tách Read/Write DB riêng. | Độ phức tạp quá mức cần thiết; làm chậm quá trình phát triển và đối soát dữ liệu SQL chuẩn khi bàn giao (`HD-02`), trong khi chỉ cần một bảng `audit_event` + `content_revision` + `content_locale_pointer` trong PostgreSQL là đủ đáp ứng truy vết lịch sử. |
| **A4: Dùng Strapi / Payload làm Core Content Domain** | Thay phần `content`/`localization`/`media` bằng headless CMS có sẵn. | `MDV2-REQ-01` ghi nhận nhu cầu custom-written CMS và `MDV2-DEC-002` cấm thay thế âm thầm nếu chưa có PO ADR. Ngoài ra, tích hợp `F01`–`F06` dedupe, Google Sheets 6 tab, và quy trình `REV` gắn chặt với Spring Boot vẫn cần backend tùy biến. |

---

## 6. Trade-offs

- **Modular Monolith + Pragmatic DDD vs Eventual Consistency:** Chấp nhận chạy chung một tiến trình JVM (`apps/backend`) và một PostgreSQL database để đổi lấy **tính nhất quán ACID tức thời** cho `F03` dedupe, kiểm tra trạng thái tin đóng tại thời điểm nộp hồ sơ, và Transactional Outbox không mất sự kiện.
- **Tách ranh giới Module nghiêm ngặt vs Tốc độ code ban đầu:** Việc cấm module `leads` query trực tiếp bảng của `jobs` (buộc gọi qua `JobQueryPort` / Spring Modulith `@NamedInterface`) đòi hỏi viết thêm vài interface/DTO nội bộ, nhưng đổi lại **cho phép nhiều agent/developer làm việc song song trên từng module** mà không giẫm chân nhau hay tạo spaghetti SQL joins.
- **Giữ 1 role `ADMIN` vs RBAC động:** Bám sát yêu cầu xác nhận của khách hàng (`1` loại role `ADMIN`, nhiều tài khoản định danh) giúp đơn giản hóa ma trận kiểm thử bảo mật (`AC-16`) và tránh over-engineering phân quyền.

---

## 7. Risks

1. **Rủi ro xói mòn ranh giới module (Boundary Erosion):** Lập trình viên hoặc AI agent có thể viết `@Query` JOIN trực tiếp giữa bảng `leads` và `jobs`. *Giảm thiểu:* Bắt buộc kiểm thử `ApplicationModules.of(Application.class).verify()` trong CI (`mvnw test`).
2. **Rủi ro `leads` phình thành God-Module:** Vì `leads` xử lý cả `F01`–`F06`, mã nguồn có thể rối nếu dùng chung một khối `if/else` khổng lồ. *Giảm thiểu:* Dùng chiến lược Strategy/Handler tách biệt theo `FormType` (`F01`..`F06`) bên trong `leads.domain` và `leads.application`.
3. **Rủi ro sai lệch trạng thái khi nộp đồng thời (Race Condition):** Người dùng mở trang việc làm/tuyển sinh khi còn `OPEN`, nhưng ADMIN đóng tin ngay trước lúc bấm Submit. *Giảm thiểu:* Kiểm tra lại trạng thái `ACTIVE`/`OPEN` trong transaction DB (`SELECT ... FOR SHARE` hoặc kiểm tra điều kiện nguyên tử trước `INSERT`), trả về lỗi đúng chuẩn để UI giữ nguyên buffer nhập liệu của người dùng (`AC-05`).
4. **Rủi ro rò rỉ dữ liệu cá nhân (PII) vào log/analytics/AI:** *Giảm thiểu:* Tách ranh giới `audit` và `ai` chỉ nhận ID/provenance hoặc dữ liệu đã che (masked phone), tuyệt đối không đẩy PII ứng viên sang kênh công khai hay AI bên ngoài.

---

## 8. Implementation Guidance

1. **Tổ chức package theo Bounded Context:** Dưới `com.minhduc.web`, mỗi trong 10 module là một top-level package được Spring Modulith quản lý; các module DDD phức tạp (`content`, `jobs`, `leads`, `media`, `integration`) chia 4 lớp chọn lọc (`api`, `application`, `domain`, `infrastructure`), còn các module Lean CRUD (`services`, `education`, `audit`, `identity`) dùng cấu trúc phẳng gọn (`Controller`, `Service`, `Repository`, `Entity/Record`).
2. **Định danh ổn định xuyên suốt:** Giữ nguyên các mã định danh nghiệp vụ từ prototype (`MD001`..`MD008` cho Jobs, `F01`..`F06` cho Forms, `tu-xa-quan-tri` / `chinh-quy-cong-nghe` / `tu-xa-ke-toan` cho Education, 5 slug dịch vụ `labor-supply`, `labor-leasing`, `recruitment`, `college-admissions`, `hr-consulting`) khi tạo Flyway seed migrations (`V002__seed_catalogs.sql`).
3. **Cổng giao tiếp Public vs CMS:** Tách 2 nhóm endpoint rõ ràng trong OpenAPI 3.1.1 (`/api/v1/public/**` không cần session ADMIN, áp dụng rate limit + validation chặt; `/api/v1/cms/**` bắt buộc session `__Host-mdv_admin` + `X-CSRF-TOKEN`).
4. **Feature Flag cho module `ai` và Email:** Đặt `minhduc.features.ai.enabled=false` và `minhduc.features.email.enabled=false` trong cấu hình mặc định cho đến khi PO ký quyết định mở phạm vi thương mại (`MDV2-AI-001`).

---

## 9. Acceptance Criteria

- [ ] **AC-D01:** Đủ 10 module (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`) + `ai` (disabled) tồn tại dưới `com.minhduc.web` và vượt qua kiểm tra `Spring Modulith ApplicationModules.verify()` với **0 vòng phụ thuộc (zero cyclic dependencies)**.
- [ ] **AC-D02:** Mọi bất biến `INV-FRM-01`..`06`, `INV-ATT-01`, `INV-DUP-01`, `INV-EXP-01`, `INV-CNT-01`, `INV-LOC-01`, `INV-SEC-01` đều có unit/integration test kiểm chứng tại tầng backend (không phụ thuộc UI).
- [ ] **AC-D03:** `F03` chỉ tiếp nhận khi `jobId` tồn tại, `internal=false`, `status=ACTIVE`; `F06` chặn khi `program.status=CLOSED`; `F05` độc lập hoàn toàn với trạng thái chương trình.
- [ ] **AC-D04:** Mọi truy cập ngang bảng chéo Bounded Context đều bị chặn bởi ArchUnit / Spring Modulith verification trong CI.

---

## 10. References

- [Master Requirements Specification (MDV2-REQ-01)](../../requirements/master-requirements.md)
- [Requirements Register (MDV2-REQ-REG)](../../requirements/requirements-register.md)
- [Acceptance Baseline Index (MDV2-AC-01)](../../acceptance/acceptance-baseline.md)
- [Functional Specification (MDV2-FUNC-01)](../../specifications/functional/MDV2-FUNC-01.md)
- [Decision and Change Register (MDV2-DEC-01)](../../decisions/decision-log.md)
- [Current CMS Demo Types](../../../src/cms-demo-types.ts)
- [Current Shared Form Validation](../../../src/sharedformvalidation.ts)
- [Current Admin Demo Data & Dedupe](../../../src/admin-demo-data.ts)
