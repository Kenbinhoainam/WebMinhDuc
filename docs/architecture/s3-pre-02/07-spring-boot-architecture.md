# 07 — Spring Boot Backend Architecture (`apps/backend`)

**Document ID:** `S3-PRE-02-07` · **Version:** `v1.0.0-DRAFT` · **Date:** `2026-12-02`  
**Role:** `A05 — Spring Boot Backend Architecture` · **Base Baseline:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`  
**Status:** `CANDIDATE PRODUCTION ARCHITECTURE BLUEPRINT (RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY)`

---

## 1. Purpose

Tài liệu này xác định kiến trúc backend mục tiêu (`apps/backend`) cho hệ thống MinhDucWeb trên nền tảng **Java 21 LTS** (`Temurin 21.0.13.1+2`), **Spring Boot 4.2.0**, **Spring Modulith 2.2.0**, **Flyway 13.13.0** và **PostgreSQL 18.7**. Mục tiêu cốt lõi của bản thiết kế là:

1. Chuyển đổi toàn bộ các luồng mô phỏng hiện tại trên frontend (`F01`–`F06`, quản trị `ADMIN`, xuất bản nội dung 5 ngôn ngữ, lọc việc làm đa tiêu chí `AC-05`, kiểm duyệt tệp đính kèm `F04`/`F06`) thành một hệ thống backend có tính toàn vẹn ACID, bảo mật thực tế và khả năng kiểm chứng tự động.
2. Áp dụng kiến trúc **Modular Monolith** theo **Package-by-Feature**, kết hợp **Selective Hexagonal Architecture** và **Pragmatic DDD** để tối ưu tốc độ phát triển cho đội ngũ nhỏ/trung bình, đồng thời giữ ranh giới module nghiêm ngặt bằng Spring Modulith và **ArchUnit 1.5.1**.
3. Chống **overengineering** có kỷ luật: loại bỏ boilerplate vô ích (`XService`/`XServiceImpl` 1:1, tầng mapper thừa ở module đơn giản, CQRS/Event Sourcing, microservices/Kafka/Redis ở MVP) nhưng vẫn bảo đảm độ sâu kỹ thuật ở các điểm nóng đồng thời (F03 duplicate/merge, atomic content publish, transactional outbox, `job_option` faceted search).

---

## 2. Scope

### 2.1 Trong phạm vi (In-Scope)

- Cấu trúc build Maven đơn (`mvnw`, Maven `3.10.2`) tại `apps/backend`.
- Phân tách **10 module nghiệp vụ** trong namespace `com.minhduc.web.<module>`: `identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`.
- Thiết kế C4 Component, biểu đồ phụ thuộc giữa các module (`@ApplicationModule`, `@NamedInterface`), quy ước public API vs `internal`.
- Quy định trách nhiệm chính xác cho từng stereotype (`Controller`, `Application Service`, `Domain Model`, `Domain Service`, `Repository`, `Infrastructure Adapter`, `Mapper`, `DTO record`, `Validator`, `Configuration`).
- Thiết kế chuyên sâu về JPA/Hibernate Entity Lifecycle, Persistence Context & Dirty Checking, `@Transactional` & PostgreSQL locking (`READ COMMITTED` + `SELECT ... FOR UPDATE` / `SKIP LOCKED`), Optimistic Locking (`@Version` + `ETag`/`If-Match` `412`), phòng chống N+1 (`@EntityGraph`, DTO projection, keyset pagination), `Specification` + SQL `EXISTS` trên `job_option` (`AC-05`), Batch Processing và `JdbcClient`/Native SQL.
- Cổng kiểm soát tự động bằng Spring Modulith verification, ArchUnit `1.5.1` và **Testcontainers `2.0.5`**.

### 2.2 Ngoài phạm vi (Out-of-Scope)

- Chi tiết giao diện public Astro 7.4 (`./04-astro-public-architecture.md`) và CMS React 19 + Vite 8 (`./05-react-vite-cms-architecture.md`).
- Toàn bộ DDL bảng, chỉ mục và migration Flyway chi tiết (`./09-database-architecture-and-erd.md`).
- Toàn bộ đặc tả endpoint OpenAPI 3.1.1 (`./10-api-architecture-and-contracts.md`), mô hình đe dọa & mã hóa PII (`./11-security-and-privacy-architecture.md`) và chi tiết vận hành đồng bộ 6 tab Google Sheets (`./12-integration-and-async-architecture.md`).
- Microservices, Kafka, Redis, Meilisearch, Kubernetes, CQRS hoặc Event Sourcing (bị loại bỏ có chủ đích ở giai đoạn MVP theo [ADR Register](./20-adr-register.md)).

---

## 3. Current State

Kiểm tra trực tiếp mã nguồn tại `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` cho thấy chưa có bất kỳ mã nguồn Java/Spring Boot nào trong repository (`apps/backend` chưa tồn tại); toàn bộ hệ thống hiện tại là ứng dụng React `19.2.0` + TypeScript `5.9.3` + Vite `7.2.2` với SSR prerender (`package.json`, `scripts/prerender.mjs`), chi tiết xem thêm tại [Architecture Status](../architecture-status.md) và [MDV2-TECH-01](../../../docs/specifications/technical/MDV2-TECH-01.md):

| Khả năng nghiệp vụ | Trạng thái hiện tại trong `src/` | Khoảng trống cần Backend giải quyết |
|---|---|---|
| Tiếp nhận biểu mẫu `F01`–`F06` | Lưu tạm trong bộ nhớ trình duyệt tại [demo-submissions.ts](../../../src/demo-submissions.ts) với mã `DEMO-0001` tuần tự; làm mới trang sẽ mất dữ liệu mới. | Cần lưu trữ bền vững PostgreSQL, chống gửi trùng (`lead_intake_key`), chuẩn hóa SĐT + phát hiện trùng `F03`, tách dữ liệu nhạy cảm (`lead_private_data`). |
| Tệp đính kèm `F04` / `F06` | [AttachmentPicker.tsx](../../../src/AttachmentPicker.tsx) và [sharedformvalidation.ts](../../../src/sharedformvalidation.ts) chỉ đọc metadata (`name`, `size`, `type`), reset `input.value = ''` và không đọc/tải byte tệp lên server. | Cần kiểm tra magic-bytes phía server, giới hạn `≤ 3` tệp / `5 MB` mỗi tệp / `15 MB` tổng, vùng cách ly (quarantine), quét mã độc đồng bộ qua AV Port trước khi lưu private storage. |
| CMS & Xuất bản đa ngôn ngữ | [cms-demo-store.ts](../../../src/cms-demo-store.ts) và [cms-demo-types.ts](../../../src/cms-demo-types.ts) lưu `CmsSnapshot` bất biến trong RAM; hỗ trợ `vi`, `en`, `zh-Hans`, `ko`, `ja` với `status: 'missing' \| 'draft' \| 'approved'`. | Cần lưu phiên bản bất biến `content_revision`, khóa slug khi đã xuất bản, `published_seq` nguyên tử, `ETag`/`If-Match` chống ghi đè giữa nhiều `ADMIN`, kích hoạt purge cache Astro. |
| Việc làm & Lọc đa tiêu chí | [jobs-data.ts](../../../src/jobs-data.ts) là mảng tĩnh `MD001`–`MD008` lọc phía client; không chặn được request giả mạo tới tin `closed`. | Cần bảng `job` + `job_option`, truy vấn `EXISTS` tổ hợp đa chiều (`AC-05`), kiểm tra `status = 'ACTIVE'` và `expires_at > now()` ngay trong transaction nhận `F03`. |
| Xác thực, Phân quyền & Audit | [AdminShell.tsx](../../../src/admin-demo/AdminShell.tsx) hiển thị nhãn `ADMIN mô phỏng`, chưa có đăng nhập, session, CSRF hay nhật ký kiểm toán. | Cần Spring Security + Spring Session JDBC (`__Host-mdv_admin`), `X-CSRF-TOKEN`, MFA challenge, và bảng `audit_event` append-only không chứa PII. |
| Xuất Google Sheets & Webhook | [admin-demo-data.ts](../../../src/admin-demo-data.ts) chỉ xuất CSV tĩnh phía client (`toCsv` có chống formula injection). | Cần Transactional Outbox + Worker (`SKIP LOCKED`) đồng bộ 6 tab Google Sheets thủ công/hàng ngày qua `lead_export_run`, đối soát preflight, báo lỗi `ADMIN` khi tắc để retry thủ công (`MDV2-EXP-002`). |

---

## 4. Proposed Design

### 4.1 Phong cách kiến trúc tổng thể

`apps/backend` được xây dựng theo mô hình **Modular Monolith** (một đơn vị deploy duy nhất, một cơ sở dữ liệu PostgreSQL `18.7` dùng chung theo nguyên tắc ownership bảng nghiêm ngặt theo từng module) kết hợp 3 trụ cột thực dụng:

1. **Package-by-Feature (`com.minhduc.web.<module>`):** Tổ chức mã nguồn theo miền nghiệp vụ thay vì chia ngang `controllers/`, `services/`, `repositories/` toàn cục. Mỗi module đóng gói trọn vẹn API công khai (ở package gốc) và logic cài đặt (trong package `internal`).
2. **Selective Hexagonal Architecture (Ports & Adapters có chọn lọc):** Chỉ áp dụng Ports & Adapters ở những module có tương tác I/O ngoài biên hoặc nghiệp vụ cần tách rời hạ tầng (`leads` giao tiếp qua port lưu trữ/outbox; `media` định nghĩa `VirusScannerPort` và `ObjectStoragePort`; `integration` cài đặt adapter cho Google Sheets, Astro Cache Purge, Email/AI có cờ bật tắt). Các module đọc/ghi nội bộ đơn giản không phải tạo interface port giả tạo.
3. **Pragmatic DDD (DDD thực dụng theo độ phức tạp):**
   - **Rich Domain Aggregate (DDD):** Áp dụng cho `content`, `jobs`, `leads` (và quy tắc hợp lệ/chuyển trạng thái tại `localization`, `media`) nơi tồn tại bất biến nghiệp vụ chặt chẽ (khóa slug sau xuất bản, khóa sửa `F03` khi job đóng/hết hạn, gộp trùng `F03`, chuyển trạng thái xuất bản nguyên tử).
   - **Lean Transaction Script / Spring Data JPA trực tiếp:** Áp dụng cho `services`, `education`, `audit` (và các truy vấn danh mục đơn giản ở `identity`) để tránh tạo hàng loạt lớp domain wrapper rỗng.

### 4.2 C4 Component Diagram (`apps/backend`)

```mermaid
flowchart TB
    Astro["Public Web (Astro 7.4 SSR + React 19 Islands)"]
    CmsSpa["CMS Admin SPA (React 19 + Vite 8)"]
    Sheets["Google Sheets (6 Tabs F01-F06)"]
    AvEngine["AV Scanner Engine & Private Object Storage"]
    WebhookTarget["Astro Cache Purge Webhook"]
    GatedExt["Gated Adapters (Email / Optional AI)"]

    subgraph Backend["apps/backend (Spring Boot 4.2.0 + Spring Modulith 2.2.0)"]
        Edge["Security & HTTP Edge (Spring Security + Spring Session JDBC + CSRF + Rate Limit)"]

        subgraph CoreMods["Domain & Core Modules"]
            Identity["identity (ADMIN Auth, Session, MFA)"]
            Content["content (Items, Revisions, Atomic Publish)"]
            Services["services (5 B2B/B2C Service Lines)"]
            Jobs["jobs (Postings, job_option AC-05)"]
            Education["education (Programs, Eligibility)"]
            Localization["localization (5 Locales, VI Fallback)"]
            Leads["leads (F01-F06 Intake, Dedup, Merge)"]
            Media["media (Public Assets + Private Quarantine)"]
        end

        subgraph CrossMods["Cross-Cutting & Integration Modules"]
            SharedOutbox["shared.outbox (OutboxWriter SPI)"]
            Audit["audit (Append-only audit_event)"]
            Integration["integration (Outbox Poller SKIP LOCKED, Adapters)"]
        end

        OutboxTbl[("outbox_event (lease_owner, locked_until)")]
    end

    PgDb[("PostgreSQL 18.7 (Flyway 13.13.0)")]

    Astro -->|"HTTPS Public JSON / Form Submit"| Edge
    CmsSpa -->|"HTTPS CMS API (/api/v1/cms/**) + __Host-mdv_admin + X-CSRF-TOKEN"| Edge
    Edge --> Identity
    Edge --> Content
    Edge --> Services
    Edge --> Jobs
    Edge --> Education
    Edge --> Localization
    Edge --> Leads
    Edge --> Media
    Edge --> Audit

    Leads -->|"Verify active job & expires_at"| Jobs
    Leads -->|"Verify program eligibility"| Education
    Leads -->|"Verify service context"| Services
    Leads -->|"Commit quarantine attachment"| Media
    Content -->|"Reference verified media rights"| Media
    Content -->|"Validate approved locale revisions"| Localization

    CoreMods -->|"Domain Events (@ApplicationModuleListener)"| Audit
    CoreMods -->|"Same-TX via shared.outbox.OutboxWriter"| SharedOutbox
    SharedOutbox -->|"INSERT outbox_event"| OutboxTbl
    Integration -->|"SELECT FOR UPDATE SKIP LOCKED"| OutboxTbl
    Integration -->|"Read LeadExportQueryApi"| Leads
    Media -->|"Sync AV Port + Storage Port"| AvEngine
    Integration -->|"ACL Adapter + Idempotency Key"| Sheets
    Integration -->|"Signed Purge Webhook"| WebhookTarget
    Integration -->|"Feature-Flagged Adapter"| GatedExt
    Backend -->|"JDBC + HikariCP"| PgDb
```

### 4.3 Danh mục 10 Module & Biểu đồ phụ thuộc (Spring Modulith 2.2.0)

#### Bảng phân loại và hợp đồng ranh giới 10 Module

| # | Module (`com.minhduc.web.*`) | Phong cách thiết kế | Public API (`@NamedInterface` / Root) | Bảng PostgreSQL sở hữu chính | Phụ thuộc được phép |
|---|---|---|---|---|---|
| 1 | `identity` | Lean Service + Security Config | `AdminPrincipal`, `AdminLookupApi` | `admin_user`, `admin_mfa_factor`, `SPRING_SESSION*` | (Không phụ thuộc module nghiệp vụ; phát `AdminAuthEvent`) |
| 2 | `content` | Pragmatic DDD (Rich Aggregate) | `ContentPublicQueryApi`, `ContentPublishedEvent` | `content_item`, `content_locale_pointer`, `content_revision`, `publication_event` | `media` (kiểm quyền ảnh), `localization` (trạng thái duyệt), `shared` (`OutboxWriter`), `audit` (qua event) |
| 3 | `services` | Lean Transaction Script | `ServiceCatalogApi` | `service_line` | `localization` (fallback nhãn) |
| 4 | `jobs` | Pragmatic DDD (Aggregate + Specification) | `JobAvailabilityApi`, `JobPublicQueryApi` | `job`, `job_option` | `localization` (bản dịch đã duyệt), `audit` (qua event) |
| 5 | `education` | Lean Transaction Script | `EducationProgramApi` | `education_program` | `localization` |
| 6 | `leads` | Pragmatic DDD + Selective Hexagonal | `LeadExportQueryApi`, `LeadSubmittedEvent`, `LeadMergedEvent` | `lead`, `lead_intake_key`, `lead_private_data`, `lead_f03_duplicate_group`, `lead_merge`, `lead_status_history` | `jobs` (`JobAvailabilityApi`), `services` (`ServiceCatalogApi`), `education` (`EducationProgramApi`), `media` (`AttachmentCommitApi`), `identity` (`AdminLookupApi`), `shared` (`OutboxWriter` SPI) |
| 7 | `media` | Pragmatic DDD + Selective Hexagonal | `MediaRightsApi`, `AttachmentCommitApi`, `VirusScannerPort`, `ObjectStoragePort` | `media_asset`, `lead_attachment` | (Độc lập với module nghiệp vụ; chỉ dùng Port hạ tầng) |
| 8 | `localization` | Pragmatic DDD (Approval State) | `TranslationQueryApi`, `TranslationApprovedEvent` | `translation_approval`, `ui_locale_override` | `identity` (reviewer ID) |
| 9 | `integration` | Selective Hexagonal (Ports & Adapters) | `SheetsExportTriggerApi` | `outbox_event`, `lead_export_run`, `lead_export_item`, `sheets_row_map` | Đọc `leads` (`LeadExportQueryApi`), `content` (`ContentPublicQueryApi`), `shared` (`OutboxRecord`) |
| 10 | `audit` | Lean Append-Only Event Sink | `AuditRecordApi` | `audit_event` | Nghe `@ApplicationModuleListener` từ mọi module khác (một chiều) |

#### Module Dependency Graph (Spring Modulith)

```mermaid
flowchart LR
    Shared["shared (Type.OPEN: OutboxWriter SPI)"]
    Identity["identity"]
    Content["content"]
    Services["services"]
    Jobs["jobs"]
    Education["education"]
    Leads["leads"]
    Media["media"]
    Localization["localization"]
    Integration["integration"]
    Audit["audit"]

    Content -->|"MediaRightsApi"| Media
    Content -->|"TranslationQueryApi"| Localization
    Content -->|"OutboxWriter SPI"| Shared
    Services -->|"TranslationQueryApi"| Localization
    Jobs -->|"TranslationQueryApi"| Localization
    Education -->|"TranslationQueryApi"| Localization

    Leads -->|"JobAvailabilityApi"| Jobs
    Leads -->|"ServiceCatalogApi"| Services
    Leads -->|"EducationProgramApi"| Education
    Leads -->|"AttachmentCommitApi"| Media
    Leads -->|"AdminLookupApi"| Identity
    Leads -->|"OutboxWriter SPI"| Shared

    Integration -->|"LeadExportQueryApi"| Leads
    Integration -->|"ContentPublicQueryApi"| Content
    Integration -->|"Outbox SPI"| Shared

    Identity -.->|"Events"| Audit
    Content -.->|"Events"| Audit
    Jobs -.->|"Events"| Audit
    Leads -.->|"Events"| Audit
    Media -.->|"Events"| Audit
    Localization -.->|"Events"| Audit
    Integration -.->|"Events"| Audit
```

> **Quy tắc bất biến về phụ thuộc (Acyclic DAG):**
> - **Triệt tiêu chu trình `leads <-> integration`:** `OutboxWriter` SPI và `OutboxRecord` được đặt trong `com.minhduc.web.shared.outbox` (module `shared` khai báo `@ApplicationModule(type = ApplicationModule.Type.OPEN)`). Nhờ đó, `leads` và `content` chỉ phụ thuộc vào `shared.outbox.OutboxWriter` để ghi `outbox_event` trong cùng transaction mà **tuyệt đối không import** bất kỳ package nào của `integration`. Chiều phụ thuộc duy nhất giữa hai module nghiệp vụ là `integration -> leads` (`LeadExportQueryApi`), bảo đảm đồ thị phụ thuộc hoàn toàn không có chu trình (`ApplicationModules.of(MinhDucApplication.class).verify()` pass 100%).
> - **Cấm truy cập `internal`:** Không module nào được import class từ `com.minhduc.web.<other>.internal.*`. Mọi giao tiếp liên module đi qua interface/record ở package gốc của module đích.

#### Quy ước gói (Package Layout) trong một Module

```text
com.minhduc.web.leads
├── package-info.java              // @ApplicationModule(displayName = "Leads & Intake", allowedDependencies = {...})
├── LeadExportQueryApi.java        // Public interface (exposed)
├── LeadExportRow.java             // Public immutable record DTO (exposed)
├── LeadSubmittedEvent.java        // Public Domain Event (exposed)
└── internal/                      // Strictly hidden from other modules
    ├── api/                       // REST Controllers + Request/Response records
    │   ├── PublicLeadController.java
    │   ├── AdminLeadController.java
    │   └── LeadDtos.java
    ├── application/               // Use-case services, validators, strategy registry
    │   ├── LeadIntakeService.java
    │   ├── LeadMergeService.java
    │   ├── FormIntakeStrategy.java
    │   └── F03IntakeStrategy.java
    ├── domain/                    // Aggregates, Value Objects, Domain Policies
    │   ├── Lead.java
    │   ├── LeadStatus.java
    │   ├── NormalizedPhone.java
    │   └── F03DuplicatePolicy.java
    └── infrastructure/            // JPA repositories, JdbcClient queries, outbox writer
        ├── LeadJpaRepository.java
        ├── LeadPrivateDataRepository.java
        └── LeadJdbcQueryRepository.java
```

### 4.4 Trách nhiệm chính xác của từng thành phần & Quy tắc chống Overengineering

| Thành phần | Trách nhiệm bắt buộc | Nghiêm cấm (Anti-patterns) |
|---|---|---|
| **Controller (`*Controller`)** | Định tuyến HTTP, trích `If-Match`/`Idempotency-Key`/`X-CSRF-TOKEN`, xác thực cú pháp qua `@Valid`, ánh xạ đầu ra sang Java `record` DTO, trả chuẩn RFC 9457 `ProblemDetail`. | Không chứa business logic, không mở `@Transactional`, không gọi trực tiếp `Repository`, không trả JPA `@Entity`. |
| **Application Service (`*Service`)** | Điều phối use case, mở/đóng ranh giới `@Transactional`, gọi kiểm tra quyền/khóa, phối hợp Aggregate & Port, ghi Outbox / phát `ApplicationEvent`. Là class cụ thể (concrete class). | **Cấm tạo cặp `XService` + `XServiceImpl` 1:1** khi chỉ có 1 implementation; không gọi HTTP ngoài khi đang giữ transaction DB. |
| **Domain Model (`@Entity` / VO)** | Đóng gói dữ liệu và bất biến trạng thái (ví dụ `ContentItem.publish()`, `Lead.transitionTo()`, `Job.ensureOpenForIntake(Instant now)`). | Không inject Spring Bean/Repository vào Entity; không giữ tham chiếu chéo sang Aggregate Root của module khác (chỉ giữ ID). |
| **Domain Service** | Chứa logic nghiệp vụ thuần túy liên quan nhiều aggregate cùng module (ví dụ `F03DuplicatePolicy`, `LeadMergePolicy`). Không phụ thuộc HTTP/JPA trực tiếp. | Không tạo Domain Service cho phép tính CRUD tầm thường đã nằm gọn trong 1 Entity. |
| **Repository** | Interface Spring Data JPA hoặc lớp `JdbcClient` chuyên biệt cho truy vấn đọc/batch hiệu năng cao. | Không chứa business decision; không trả `Entity` ra ngoài controller. |
| **Infrastructure Adapter** | Triển khai các Port giao tiếp I/O ngoài (`GoogleSheetsAdapter`, `ClamAvScannerAdapter`, `S3CompatibleStorageAdapter`, `AstroPurgeAdapter`) kèm ACL mapping và timeout chặt chẽ. | Không rò rỉ SDK/model của vendor (như `com.google.api.services.sheets...`) ra ngoài package `infrastructure`. |
| **Mapper** | Hàm static thuần túy hoặc package-private converter ánh xạ `Entity <-> DTO record` cho aggregate phức tạp (`ContentItem`, `Lead`). | Không cài MapStruct/Dozer chỉ để map 3–5 trường phẳng trong `services` hoặc `education` — dùng `new ServiceDto(...)` trực tiếp. |
| **DTO (`record`)** | Java `record` bất biến, tách biệt `Request` và `Response`, đặt gần Controller hoặc package gốc nếu là cross-module contract. | Không dùng DTO mutable có getter/setter Lombok thừa thãi; không tái sử dụng cùng 1 record cho cả Create, Update và Public Read nếu trường khác nhau. |
| **Validator** | Bean Validation (`@NotBlank`, `@Size`, `@Pattern`) cho cú pháp; Spring Validator / Application check cho rule phụ thuộc DB/bytes (SĐT VN chuẩn hóa, magic bytes tệp, trạng thái job). | Không ẩn truy vấn DB nặng trong `ConstraintValidator` chạy ngầm nhiều lần cho cùng một request. |
| **Configuration** | `@ConfigurationProperties` bằng Java `record` + `@Validated` (fail-fast khi thiếu env lúc khởi động); cấu hình `SecurityFilterChain`, `RestClient`, `Executor`. | Không rải `@Value("${...}")` rải rác trong nghiệp vụ; không đặt secret mặc định trong `application.yml`. |

### 4.5 Java 21 / Spring Boot 4.2 Coding & Persistence Deep-Dive

#### 4.5.1 Entity Lifecycle, Persistence Context & Dirty Checking Pitfalls

JPA quản lý Entity qua 4 trạng thái: **Transient** (mới `new`, chưa gắn session) → **Managed/Persistent** (nằm trong Persistence Context `EntityManager`, được theo dõi Dirty Checking) → **Detached** (sau khi transaction đóng) → **Removed**. Trong Spring Boot `4.2.0` + Hibernate, các bẫy sau bắt buộc phải phòng ngừa từ cấu hình nền:

1. **Tắt Open-Session-in-View (`spring.jpa.open-in-view=false`):** Nếu để mặc định `true`, Hibernate giữ `EntityManager` và đôi khi kéo theo lazy-loading SQL ngay trong lúc Jackson serialize JSON ở Controller — vừa gây N+1 ẩn, vừa giữ connection DB lâu qua network I/O. Bắt buộc tắt `OSIV` ở mọi profile.
2. **Bẫy Dirty Checking âm thầm (Accidental Mutation):** Trong method `@Transactional` (không có `readOnly = true`), mọi thay đổi qua setter trên Entity `Managed` sẽ tự động sinh `UPDATE` khi flush, kể cả khi coder chỉ muốn biến đổi tạm để hiển thị.
   - *Quy tắc:* Mọi method đọc phải gắn `@Transactional(readOnly = true)`; Entity không có public setter tràn lan mà dùng method mang ngữ nghĩa nghiệp vụ (`renameTitle`, `markClosed`).
3. **Bẫy Auto-Flush trước JPQL/Native Query:** Mặc định `FlushModeType.AUTO` khiến Hibernate đẩy các câu lệnh `INSERT`/`UPDATE` đang chờ xuống DB ngay trước khi thực thi một query khác trên cùng bảng, có thể gây lỗi constraint sớm ngoài dự đoán.
   - *Quy tắc:* Với truy vấn kiểm tra điều kiện tiên quyết, thực hiện query đọc trước khi biến đổi Entity.
4. **Bẫy `equals()` / `hashCode()` trên Hibernate Proxy & Generated ID:** Nếu dựa vào `id` được sinh sau `persist()`, hashCode thay đổi sau khi lưu làm mất phần tử trong `HashSet`. Không dùng Lombok `@Data` hay `@EqualsAndHashCode` mặc định trên `@Entity`.
   - *Quy tắc:* Gán UUIDv7 từ tầng ứng dụng ngay khi khởi tạo Entity (`UUID id = UuidGenerator.v7()`) và chỉ so sánh `id` (kèm kiểm tra `Hibernate.getClass(this) != Hibernate.getClass(o)`), không duyệt lazy collection trong `toString()`.

#### 4.5.2 `@Transactional` Boundaries, Propagation & Isolation Levels

- **Nguyên tắc ranh giới ngắn (Short-Lived Transactions):** Một `@Transactional` chỉ bao bọc thao tác trên PostgreSQL. Tuyệt đối **không** gọi Google Sheets API, dịch vụ quét virus từ xa, Astro purge webhook, hay gửi email bên trong `@Transactional`. Các tương tác đó phải chạy:
  - *Trước transaction* (như quét virus đồng bộ tệp đính kèm `F04`/`F06` ở vùng đệm/quarantine trước khi commit bản ghi `lead`), hoặc
  - *Sau transaction* thông qua **Transactional Outbox** (`outbox_event` được `INSERT` cùng transaction nghiệp vụ).
- **Isolation Level & Locking Strategy:**
  - Dùng mức cô lập mặc định của PostgreSQL là **`READ COMMITTED`** cho toàn hệ thống (tránh lỗi `40001 serialization_failure` phức tạp của `SERIALIZABLE` khi tải tăng).
  - Với các điểm tranh chấp ghi đồng thời, sử dụng khóa tường minh ở mức dòng (`SELECT ... FOR UPDATE`):
    - **F03 Intake (`leads`):** Khi nhận hồ sơ `F03`, transaction chạy: (1) `SELECT` + kiểm tra `job` đang `status = 'ACTIVE'` và `expires_at IS NULL OR expires_at > now()` (nếu đã đóng hoặc hết hạn → trả **`422 Unprocessable Entity`** với mã **`JOB_CLOSED`**); (2) `INSERT INTO lead_intake_key ... ON CONFLICT DO NOTHING` kèm kiểm tra `payload_sha256` để đảm bảo idempotency theo request retry (`409 Conflict` nếu tái sử dụng key khác payload); (3) tính HMAC `(normalized_phone, job_id)` và `INSERT INTO lead_f03_duplicate_group ... ON CONFLICT (job_id, phone_hmac) DO UPDATE ... RETURNING id` để khóa nhóm trùng một cách nguyên tử trước khi chèn `lead`.
    - **F03 Merge (`leads`):** Khóa các bản ghi `lead` tham gia gộp theo **thứ tự tăng dần của `id` (`ORDER BY id ASC FOR UPDATE`)** nhằm triệt tiêu deadlock khi hai `ADMIN` thao tác chéo.
    - **Content Atomic Publish (`content`):** `SELECT * FROM content_item WHERE id = :id FOR UPDATE` (hoặc kiểm tra `@Version` + `If-Match`), cập nhật `content_locale_pointer`, ghi `content_revision` bất biến, ghi `publication_event` và gọi `OutboxWriter` ghi `outbox_event` (Astro cache purge) trong **cùng một transaction**.
- **Propagation Rules:**
  - Mặc định dùng `Propagation.REQUIRED`.
  - **Bẫy `REQUIRES_NEW`:** Tránh dùng `REQUIRES_NEW` cho Outbox vì nếu transaction chính rollback, outbox vẫn commit tạo sự kiện ma; đồng thời `REQUIRES_NEW` mở thêm JDBC connection thứ 2 trong khi giữ connection thứ 1, rất dễ gây deadlock pool HikariCP dưới tải cao. Chỉ cân nhắc `REQUIRES_NEW` cho ghi nhận lỗi bảo mật/khóa đăng nhập thất bại cần giữ lại khi login chính rollback, với pool đủ dự phòng.

#### 4.5.3 Optimistic Locking (`@Version`), `ETag`, `If-Match` và HTTP `412`

Mọi tài nguyên có nhiều `ADMIN` cùng chỉnh sửa (`content_item`, `job`, `lead`, `education_program`, `translation_approval`) bắt buộc dùng Optimistic Locking thông qua cột `lock_version`:

```java
// Trong module content/internal/domain/ContentItemEntity.java
@Entity
@Table(name = "content_item")
public class ContentItemEntity {
    @Id
    private UUID id;

    @Version
    @Column(name = "lock_version", nullable = false)
    private long lockVersion;
    // ...
}
```

Luồng xử lý HTTP (`@RequestHeader(value = "If-Match", required = false)`):
1. `GET /api/v1/cms/content/{id}` trả header `ETag: "v12"` (ánh xạ từ `lock_version = 12`).
2. `POST /api/v1/cms/content/{id}/revisions` hoặc `POST /api/v1/cms/content/{id}/publish` khai báo `@RequestHeader(value = "If-Match", required = false) String ifMatch`.
3. Nếu thiếu `If-Match` (hoặc rỗng) → trả **`428 Precondition Required`**. Controller phân tích `If-Match` thành `expectedVersion = 12L`. Nếu `entity.getLockVersion() != expectedVersion` hoặc Hibernate ném `ObjectOptimisticLockingFailureException` → GlobalExceptionHandler trả **`412 Precondition Failed`** (`ProblemDetail` với `code = "VERSION_CONFLICT"`).

#### 4.5.4 Pessimistic Locking (`FOR UPDATE` / `SKIP LOCKED`) & Lock Timeout

Áp dụng cho Outbox Poller (`integration`), `lead_export_run` và `lead_merge` (`leads`):

```sql
-- Lấy lô outbox tiếp theo không xung đột giữa các worker/instance bằng lease trực tiếp trên outbox_event
WITH next_batch AS (
    SELECT id
    FROM outbox_event
    WHERE status = 'PENDING'
      AND next_attempt_at <= NOW()
      AND (locked_until IS NULL OR locked_until < NOW())
    ORDER BY created_at ASC
    LIMIT 20
    FOR UPDATE SKIP LOCKED
)
UPDATE outbox_event o
SET status = 'PROCESSING',
    lease_owner = :workerInstanceId,
    locked_until = NOW() + INTERVAL '60 seconds'
FROM next_batch
WHERE o.id = next_batch.id
RETURNING o.*;
```

Cấu hình `SET LOCAL lock_timeout = '2000'` (2 giây) cho các giao dịch có `FOR UPDATE` để lỗi nhanh thay vì treo toàn bộ worker thread.

#### 4.5.5 N+1 Prevention & Chiến lược Phân trang

1. **Cấm `JOIN FETCH` kèm `Pageable` trên collection (`@OneToMany`):** Hibernate buộc phải tải toàn bộ kết quả về RAM rồi cắt trang (`HHH90003004`), gây rủi ro OOM.
2. **Chiến lược phân tách theo kịch bản:**
   - **Danh sách đọc (`Jobs`, `Leads`, `Content`, `Audit`):** Dùng **DTO Projection** trực tiếp qua JPQL constructor expression (`SELECT new com.minhduc.web...(...)`) hoặc `JdbcClient`, chỉ lấy đúng cột cần thiết.
   - **Phân trang danh sách lớn / Export đối soát:** Dùng **Keyset (Cursor) Pagination** (`WHERE (created_at, id) < (:cursorTs, :cursorId) ORDER BY created_at DESC, id DESC LIMIT :size`) tận dụng B-Tree index `(created_at DESC, id DESC)`, không bị trượt dữ liệu khi có bản ghi mới và đạt độ phức tạp ổn định bất kể độ sâu trang.
   - **Hydration chi tiết 1 Aggregate:** Tải trang ID trước hoặc dùng `@EntityGraph` chỉ trên các quan hệ `@ManyToOne` / `@OneToOne` hoặc tối đa 1 collection nhỏ đã giới hạn số lượng.

#### 4.5.6 JPA `Specification` + SQL `EXISTS` cho bộ lọc `job_option` (`AC-05`)

Yêu cầu `AC-05` đòi hỏi lọc kết hợp nhiều chiều trên tin tuyển dụng (`region_code`, `industrial_zone_code`, `skill_level_code`, `employment_type_code`, `shift_code`, `schedule_code`, cùng `category` / `is_internal` trên `job`). Nếu dùng `LEFT JOIN job_option` thông thường, một tin có nhiều `job_option` sẽ bị nhân dòng (Cartesian explosion), làm sai tổng số lượng và bắt buộc `SELECT DISTINCT` kém hiệu năng. Hơn nữa, các tiêu chí lọc được chọn đồng thời phải khớp trên **cùng một dòng `job_option` đang `is_active = TRUE`** (một tổ hợp tuyển dụng hợp lệ).

Giải pháp chuẩn là dùng **JPA `Specification<JobEntity>` sinh một câu lệnh `EXISTS` tương quan duy nhất** trên bảng `job_option`, kiểm tra tất cả điều kiện lọc đang bật trên **cùng một row `JobOptionEntity`**:

```java
// com.minhduc.web.jobs.internal.infrastructure.JobSpecifications
public final class JobSpecifications {

    private JobSpecifications() {}

    public static Specification<JobEntity> publicSearch(JobSearchFilter filter, Instant now) {
        return Specification.where(isPublicActive(now))
            .and(hasCategory(filter.category()))
            .and(matchesActiveOptionCombination(filter));
    }

    private static Specification<JobEntity> isPublicActive(Instant now) {
        return (root, query, cb) -> cb.and(
            cb.equal(root.get("status"), "ACTIVE"),
            cb.isFalse(root.get("internal")),
            cb.or(cb.isNull(root.get("expiresAt")), cb.greaterThan(root.get("expiresAt"), now))
        );
    }

    private static Specification<JobEntity> hasCategory(String category) {
        if (category == null || category.isBlank()) return null;
        return (root, query, cb) -> cb.equal(root.get("category"), category);
    }

    private static Specification<JobEntity> matchesActiveOptionCombination(JobSearchFilter filter) {
        if (!filter.hasAnyOptionFilter()) {
            return null;
        }
        return (root, query, cb) -> {
            Subquery<Integer> subquery = query.subquery(Integer.class);
            Root<JobOptionEntity> opt = subquery.from(JobOptionEntity.class);
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(opt.get("jobId"), root.get("id")));
            predicates.add(cb.isTrue(opt.get("active")));

            addInIfPresent(predicates, opt.get("regionCode"), filter.regionCodes());
            addInIfPresent(predicates, opt.get("industrialZoneCode"), filter.industrialZoneCodes());
            addInIfPresent(predicates, opt.get("skillLevelCode"), filter.skillLevelCodes());
            addInIfPresent(predicates, opt.get("employmentTypeCode"), filter.employmentTypeCodes());
            addInIfPresent(predicates, opt.get("shiftCode"), filter.shiftCodes());
            addInIfPresent(predicates, opt.get("scheduleCode"), filter.scheduleCodes());

            subquery.select(cb.literal(1)).where(predicates.toArray(Predicate[]::new));
            return cb.exists(subquery);
        };
    }

    private static void addInIfPresent(List<Predicate> predicates, Path<String> path, List<String> codes) {
        if (codes != null && !codes.isEmpty()) {
            predicates.add(path.in(codes));
        }
    }
}
```

> **Hiệu năng SQL:** Khi đi kèm partial composite index `idx_job_option_ac05_filter ON job_option (region_code, industrial_zone_code, skill_level_code, employment_type_code, shift_code, job_id) WHERE is_active = TRUE` (chi tiết trong [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md)), PostgreSQL sử dụng Semi-Join / Index Only Scan trên một row `job_option` duy nhất, không nhân bản ghi và giữ nguyên thứ tự phân trang keyset.

#### 4.5.7 Batch Processing & Nơi dùng `JdbcClient` thay thế JPA

- **Batch Processing:** Cấu hình `hibernate.jdbc.batch_size=50`, `hibernate.order_inserts=true`, `hibernate.order_updates=true`. Lưu ý quan trọng: Hibernate sẽ **tắt batch insert** nếu dùng `GenerationType.IDENTITY`. Do đó, mọi Entity nghiệp vụ của MinhDucWeb dùng **UUIDv7** sinh từ ứng dụng hoặc PostgreSQL `SEQUENCE` (`allocationSize = 50`), riêng `audit_event` dùng `JdbcClient` append trực tiếp nên không bị ảnh hưởng bởi `IDENTITY`.
- **Nơi dùng `JdbcClient` / Native SQL (không dùng JPA):**
  1. `integration`: Claim lô `outbox_event` bằng `FOR UPDATE SKIP LOCKED` với `lease_owner`/`locked_until`; quản lý `lead_export_run`.
  2. `leads`: Truy vấn keyset xuất Google Sheets 6 tab (join có chọn lọc + giải mã có kiểm soát ở lớp ứng dụng chỉ cho export/admin authorized); thống kê đếm theo trạng thái từng queue.
  3. `jobs`: Ghi hàng loạt `job_option` khi cập nhật tin (`DELETE` + batch `INSERT`), tính faceted option counts cho bộ lọc public.
  4. `audit`: Ghi append-only `audit_event` khối lượng lớn không cần Hibernate first-level cache.

---

## 5. Alternatives

### 5.1 So sánh 6 phong cách kiến trúc Backend

| Tiêu chí đánh giá | Traditional Layered (3-Layer) | Package-by-Feature đơn thuần | Modular Monolith (Spring Modulith) **[CHỌN]** | Full Hexagonal (mọi module) | Clean Architecture (4 vòng đồng tâm) | Vertical Slice Architecture |
|---|---|---|---|---|---|---|
| **Kiểm soát ranh giới module** | Kém (mọi service gọi chéo repository của nhau). | Trung bình (chỉ dựa vào ý thức tổ chức folder). | **Rất tốt** (`@ApplicationModule` + ArchUnit chặn lỗi lúc test/CI). | Tốt nếu chia module, dễ rò rỉ nếu chung 1 package. | Tốt nhưng nặng cấu trúc. | Tốt theo từng endpoint, nhưng khó chia sẻ bất biến aggregate. |
| **Mức độ Boilerplate** | Thấp nhưng dễ thành Big Ball of Mud. | Thấp. | **Thấp–Trung bình** (tùy biến độ sâu theo từng module). | Cao (bắt buộc Port + Adapter + Model tách biệt cả CRUD đơn giản). | Rất cao (Presenter, UseCaseInput/OutputPort, Gateway ở mọi chỗ). | Thấp–Trung bình, dễ trùng lặp logic aggregate giữa các slice. |
| **Phù hợp Pragmatic DDD** | Kém (Anemic Domain Model). | Trung bình. | **Rất cao** (`content`, `jobs`, `leads` dùng rich aggregate; `services` giữ gọn). | Cao, nhưng ép buộc quá mức cho module phụ. | Cao nhưng nặng nề. | Trung bình (thường hợp Transaction Script hơn DDD). |
| **Trải nghiệm AI-Native Coding** | Dễ sinh code coupling ngầm. | Tốt. | **Xuất sắc** (rõ ranh giới 10 package, ngữ cảnh file gọn, ArchUnit bắt sai ngay). | Dễ khiến AI sinh interface thừa. | Dễ khiến AI sinh quá nhiều file rỗng. | Tốt, nhưng dễ sinh code lặp giữa các handler. |
| **Chi phí tách Microservice về sau** | Rất đắt. | Trung bình. | **Thấp nhất trong các monolith** (đã giao tiếp qua `@NamedInterface` & Events). | Thấp. | Thấp. | Trung bình. |
| **Quyết định cho MinhDucWeb** | Loại (dễ rối coupling sau 6 tháng). | Nâng cấp lên Modular Monolith. | **CHỌN** (kết hợp Selective Hexagonal + Pragmatic DDD). | Chỉ dùng chọn lọc cho I/O biên (`leads`, `media`, `integration`). | Loại (overengineering so với quy mô MVP). | Chỉ học hỏi tư duy cô lập Use Case trong `internal/application`. |

### 5.2 Các lựa chọn kỹ thuật thành phần khác

- **Một Maven project (`apps/backend`) vs Multi-module Maven (`backend-core`, `backend-leads`, ...):** Chọn **Single Maven build** + Spring Modulith. Multi-module Maven tăng thời gian build/IDE sync và cấu hình `pom.xml` trong khi Spring Modulith + ArchUnit kiểm soát ranh giới phụ thuộc chặt tương đương ở mức package mà build cực nhanh.
- **Spring Data JPA + `JdbcClient` vs jOOQ:** Chọn **Spring Data JPA + `JdbcClient`**. jOOQ rất mạnh cho SQL phức tạp nhưng đòi hỏi thêm bước sinh code từ DB schema vào vòng build Maven (`testcontainers` + codegen plugin). Với MinhDucWeb, chỉ `AC-05` (`Specification` + `EXISTS`), Outbox (`SKIP LOCKED`) và Export queries cần SQL tinh chỉnh — `JdbcClient` tích hợp sẵn trong Spring Framework giải quyết gọn nhẹ mà không thêm công cụ build.
- **Xác thực Session JDBC vs Stateless JWT cho CMS Admin:** Chọn **Spring Session JDBC** + cookie `__Host-mdv_admin` + `X-CSRF-TOKEN` theo Unified Architecture Decisions. Cho phép thu hồi phiên tức thì khi vô hiệu hóa tài khoản `ADMIN` hoặc nghi ngờ lộ phiên, không cần Redis ở MVP.

---

## 6. Trade-offs

| Quyết định | Lợi ích thu được | Cái giá phải trả (Trade-off) | Cơ chế giảm thiểu |
|---|---|---|---|
| **Modular Monolith (Single DB)** thay vì Microservices | Zero distributed transaction, đơn giản deploy/debug, chi phí hạ tầng thấp. | Toàn bộ 10 module dùng chung 1 JVM process và 1 PostgreSQL instance. | Không JOIN chéo giữa bảng của module khác; giao tiếp qua `@NamedInterface` / Events; đo tải HikariCP. |
| **Selective Hexagonal** thay vì đồng nhất 100% | Tiết kiệm ~40% boilerplate ở `services`, `education`, `audit`. | Hai kiểu cấu trúc cùng tồn tại (DDD+Hexagonal ở module lõi vs Lean ở module danh mục). | Tài liệu hóa ranh giới rõ ràng (Mục 4.3 & 4.4) và kiểm tra nhất quán qua ArchUnit. |
| **`open-in-view=false` + DTO projections** | Chặn triệt để N+1 ẩn tại tầng HTTP serialization, giải phóng DB connection nhanh. | Developer phải chủ động viết query projection hoặc `@EntityGraph` cho đúng trường cần dùng. | Review PR + test đếm số câu SQL (`datasource-proxy` / Hibernate stats) trong CI. |
| **Transactional Outbox (DB polling 1–5s)** thay vì Kafka | Nhất quán tuyệt đối với PostgreSQL, không thêm hạ tầng broker vận hành. | Độ trễ bất đồng bộ 1–5 giây cho cache purge / webhook; tăng tải nhẹ từ câu lệnh poll. | Hoàn toàn chấp nhận được với nghiệp vụ CMS/Sheets/Lead; dùng `SKIP LOCKED` và backoff thông minh. |
| **Quét virus đồng bộ ở biên `F04`/`F06`** | Không tệp nhiễm mã độc nào lọt vào `lead_attachment` active hay hàng đợi Google Sheets. | Thời gian phản hồi HTTP `POST` có đính kèm tăng thêm thời gian quét (`≤ 15 MB` tổng). | Giới hạn kích thước nghiêm ngặt (3 tệp, 5 MB/tệp, 15 MB tổng), timeout AV port rõ ràng, Bulkhead riêng. |

---

## 7. Risks

| Mã rủi ro | Mô tả rủi ro | Mức độ | Biện pháp kiểm soát kỹ thuật |
|---|---|---|---|
| `RSK-BE-01` | Rò rỉ ranh giới module (ví dụ `leads` inject trực tiếp `JobJpaRepository` của `jobs` hoặc controller trả `@Entity`). | Cao | Bắt buộc chạy `ApplicationModules.of(...).verify()` và bộ test **ArchUnit 1.5.1** trong Maven `test` phase; CI fail nếu vi phạm. |
| `RSK-BE-02` | Deadlock PostgreSQL khi hai thao tác `lead_merge` hoặc `F03` gửi đồng thời khóa các dòng theo thứ tự ngược nhau. | Cao | Bắt buộc sắp xếp `id ASC` trước khi `SELECT ... FOR UPDATE`; dùng `INSERT ... ON CONFLICT` trên `lead_f03_duplicate_group`; cấu hình `lock_timeout = 2s`. |
| `RSK-BE-03` | Cạn kiệt connection pool HikariCP do giữ `@Transactional` khi gọi Google Sheets API, AV Scanner hoặc Astro webhook. | Cao | Tách I/O ngoài ra khỏi `@Transactional`; chỉ dùng Outbox cho tác vụ hậu kỳ; dùng Bulkhead executor riêng cho tác vụ nền và AV scan. |
| `RSK-BE-04` | Lỗi `HHH90003004` (phân trang trên RAM) hoặc bùng nổ truy vấn N+1 khi lọc `job_option` (`AC-05`) / xuất bản 5 ngôn ngữ. | Trung bình | Cấm `JOIN FETCH` kèm `Pageable`; dùng `Specification` + `EXISTS` cho `job_option`; dùng DTO projection & keyset pagination; assert số query trong Testcontainers. |
| `RSK-BE-05` | Sai lệch giữa DB và Outbox nếu dùng `@TransactionalEventListener(AFTER_COMMIT)` để mới bắt đầu `INSERT outbox_event`. | Cao | Bắt buộc ghi `outbox_event` trong **cùng transaction (`REQUIRED`)** ngay trước khi commit (hoặc dùng Spring Modulith JDBC Event Publication Registry trong cùng TX). |
| `RSK-BE-06` | Overengineering quay trở lại (developer/AI tự ý thêm `ServiceImpl`, mapper thừa, CQRS bus). | Trung bình | Khóa bằng ArchUnit rule cấm hậu tố `ServiceImpl` 1:1 và quy chuẩn review code trong [19-coding-conventions.md](./19-coding-conventions.md). |

---

## 8. Implementation Guidance

### 8.1 Cấu trúc thư mục `apps/backend`

```text
apps/backend/
├── mvnw
├── mvnw.cmd
├── pom.xml                                  # Spring Boot 4.2.0, Java 21, Modulith 2.2.0, Flyway 13.13.0, ArchUnit 1.5.1, Testcontainers 2.0.5
└── src/
    ├── main/
    │   ├── java/com/minhduc/web/
    │   │   ├── MinhDucApplication.java      # @Modulithic(sharedModules = "audit") hoặc cấu hình tường minh
    │   │   ├── shared/                      # @ApplicationModule(Type.OPEN): Value Objects nền + outbox/ (OutboxWriter, OutboxRecord)
    │   │   ├── identity/
    │   │   ├── content/
    │   │   ├── services/
    │   │   ├── jobs/
    │   │   ├── education/
    │   │   ├── leads/
    │   │   ├── media/
    │   │   ├── localization/
    │   │   ├── integration/
    │   │   └── audit/
    │   └── resources/
    │       ├── application.yml
    │       ├── application-local.yml
    │       ├── application-prod.yml
    │       └── db/migration/                # V001__init_...sql (Flyway 13.13.0)
    └── test/
        └── java/com/minhduc/web/
            ├── ModularityAndArchitectureTest.java
            ├── AbstractPostgresIntegrationTest.java   # Singleton Testcontainers PostgreSQL 18.7
            └── <module>/...
```

### 8.2 Kiểm thử ranh giới Spring Modulith & ArchUnit (Bắt buộc trong CI)

```java
package com.minhduc.web;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import jakarta.persistence.Entity;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.web.bind.annotation.RestController;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;

@AnalyzeClasses(
    packages = "com.minhduc.web",
    importOptions = ImportOption.DoNotIncludeTests.class
)
class ModularityAndArchitectureTest {

    @Test
    void verifiesSpringModulithBoundaries() {
        ApplicationModules.of(MinhDucApplication.class).verify();
    }

    @ArchTest
    static final ArchRule noUselessServiceImplSuffix =
        noClasses().that().resideInAPackage("..application..")
            .should().haveSimpleNameEndingWith("ServiceImpl")
            .because("Anti-overengineering rule: use concrete Application Services, avoid 1:1 Service/ServiceImpl pairs.");

    @ArchTest
    static final ArchRule controllersMustNotExposeJpaEntities =
        methods().that().areDeclaredInClassesThat().areAnnotatedWith(RestController.class)
            .and().arePublic()
            .should().notHaveRawReturnType(Entity.class)
            .because("REST Controllers must map to immutable Java record DTOs, never JPA @Entity.");

    @ArchTest
    static final ArchRule noFieldInjection =
        noFields().should().beAnnotatedWith(org.springframework.beans.factory.annotation.Autowired.class)
            .because("Use constructor injection exclusively.");

    @ArchTest
    static final ArchRule entitiesMustStayInsideInternalPackages =
        classes().that().areAnnotatedWith(Entity.class)
            .should().resideInAPackage("..internal..")
            .because("JPA Entities are internal persistence details and cannot cross module boundaries.");
}
```

### 8.3 Cấu hình `application.yml` nền tảng (Baseline)

```yaml
spring:
  application:
    name: minhduc-backend
  threads:
    virtual:
      enabled: true # Java 21 Virtual Threads cho I/O bounded (kiểm soát với Bulkhead cho tác vụ nặng)
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 3000
      leak-detection-threshold: 10000
  jpa:
    open-in-view: false
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        jdbc:
          time_zone: UTC
          batch_size: 50
        order_inserts: true
        order_updates: true
        query:
          fail_on_pagination_over_collection_fetch: true # Chặn cứng HHH90003004 lúc runtime/test
  flyway:
    enabled: true
    validate-on-migrate: true
  session:
    store-type: jdbc
    timeout: 8h
  mvc:
    problemdetails:
      enabled: true

server:
  servlet:
    session:
      cookie:
        name: __Host-mdv_admin
        http-only: true
        secure: true
        same-site: lax
        path: /
```

> **Lưu ý về Java 21 Virtual Threads (`spring.threads.virtual.enabled=true`):** Khi bật Virtual Threads, tránh dùng `synchronized` bao quanh thao tác I/O mạng hoặc JDBC để phòng carrier-thread pinning trên Java 21 (dùng `ReentrantLock` hoặc để thư viện JDBC/HikariCP mới nhất quản lý; giữ giới hạn `maximum-pool-size` cố định tại HikariCP làm semaphore tự nhiên bảo vệ PostgreSQL).

---

## 9. Acceptance Criteria

| ID Gate | Tiêu chí nghiệm thu kỹ thuật | Phương pháp kiểm chứng |
|---|---|---|
| `AC-BE-01` | Cấu trúc 10 module `com.minhduc.web.*` biên dịch sạch, không có chu trình phụ thuộc, không import vào `..internal..` của module khác. | `ApplicationModules.of(MinhDucApplication.class).verify()` pass 100% trong CI. |
| `AC-BE-02` | Không tồn tại `*ServiceImpl` 1:1, không `@Autowired` trên field, không Controller nào trả về JPA `@Entity`. | `ModularityAndArchitectureTest` (ArchUnit `1.5.1`) pass 100%. |
| `AC-BE-03` | `spring.jpa.open-in-view=false` và `hibernate.query.fail_on_pagination_over_collection_fetch=true` được kích hoạt ở mọi môi trường. | Integration test khởi động context + Assert Environment property. |
| `AC-BE-04` | Lọc việc làm tổ hợp đa chiều (`AC-05`) dùng `Specification` + 1 correlated `EXISTS` trên `job_option` (`idx_job_option_ac05_filter`) không nhân bản ghi và không phát sinh N+1. | Testcontainers PostgreSQL `18.7`: kiểm tra kết quả phân trang đúng và số lượng SQL query hằng số (`<= 2` queries) bất kể số lượng item. |
| `AC-BE-05` | Chặn `F03` ứng tuyển tin `CLOSED` hoặc `expires_at <= now()` ngay trong transaction PostgreSQL bất kể client gửi request trực tiếp, trả `422 Unprocessable Entity` (`JOB_CLOSED`). | Testcontainers concurrency test: đóng tin song song với `POST F03`, xác nhận tin bị từ chối với `422 JOB_CLOSED` sau khi job đóng. |
| `AC-BE-06` | `F03` trùng `(job_id, phone_hmac)` gộp chính xác vào `lead_f03_duplicate_group` và `lead_merge` không deadlock dưới tải song song. | Testcontainers multi-thread stress test (`ExecutorService` 16 luồng đồng thời) pass không lỗi deadlock/duplicate key. |
| `AC-BE-07` | Chỉnh sửa đồng thời CMS (`content_item`, `job`, `lead`) kiểm tra `If-Match` / `lock_version` (`428` khi thiếu header, `412` khi xung đột). | MockMvc + Testcontainers integration test xác nhận optimistic lock trên `/api/v1/cms/**`. |
| `AC-BE-08` | Outbox event ghi cùng transaction nghiệp vụ; worker claim bằng `FOR UPDATE SKIP LOCKED` và không giữ DB transaction trong lúc gọi Google Sheets/Astro webhook. | Testcontainers + WireMock integration test kiểm tra rollback đồng bộ khi lỗi domain và timeout/retry khi downstream `503`. |

---

## 10. References

### Tài liệu kiến trúc S3-PRE-02 liên quan
- [01 — System Context and Business Domains](./01-system-context-and-business-domains.md)
- [02 — Architecture Decision and Alternatives](./02-architecture-decision-and-alternatives.md)
- [03 — Repository and Source Organization](./03-repository-and-source-organization.md)
- [08 — Software Design Pattern Catalog](./08-software-design-pattern-catalog.md)
- [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md)
- [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md)
- [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md)
- [12 — Integration and Async Architecture](./12-integration-and-async-architecture.md)
- [14 — Testing Architecture](./14-testing-architecture.md)
- [16 — Dependency Decision Matrix](./16-dependency-decision-matrix.md)
- [19 — Coding Conventions](./19-coding-conventions.md)
- [20 — ADR Register](./20-adr-register.md)

### Tài liệu yêu cầu & mã nguồn hiện hữu
- [MDV2-REQ-01 — Master Requirements Specification](../../../docs/requirements/master-requirements.md)
- [MDV2-REQ-REG — Requirements Register](../../../docs/requirements/requirements-register.md)
- [MDV2-FUNC-01 — Functional Specification](../../../docs/specifications/functional/MDV2-FUNC-01.md)
- [MDV2-TECH-01 — Technical Specification](../../../docs/specifications/technical/MDV2-TECH-01.md)
- [Architecture Status](../../../docs/architecture/architecture-status.md)
- [Prototype CMS Store (`src/cms-demo-store.ts`)](../../../src/cms-demo-store.ts)
- [Prototype Demo Submissions (`src/demo-submissions.ts`)](../../../src/demo-submissions.ts)
- [Prototype Form Validation (`src/sharedformvalidation.ts`)](../../../src/sharedformvalidation.ts)
- [Prototype Attachment Picker (`src/AttachmentPicker.tsx`)](../../../src/AttachmentPicker.tsx)
- [Prototype Jobs Data (`src/jobs-data.ts`)](../../../src/jobs-data.ts)
