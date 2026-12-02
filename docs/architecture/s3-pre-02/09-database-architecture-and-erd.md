# 09 — Database Architecture and ERD (PostgreSQL 18.7 & Flyway 13.13.0)

**Document ID:** `S3-PRE-02-09`  
**Status:** Architecture Blueprint (Pre-Implementation Gate — `NOT APPROVED PRODUCTION BASELINE`)  
**Scope Owner:** A06 (Database & API Architecture)  
**Target Stack:** PostgreSQL `18.7` · Flyway `13.13.0` · Spring Boot `4.2.0` (Spring Modulith `2.2.0`)  

---

## 1. Purpose

Tài liệu này định nghĩa kiến trúc dữ liệu quan hệ, mô hình thực thể liên kết (Conceptual ERD và Logical ERD), lược đồ vật lý đề xuất (Physical Schema Candidate), chiến lược khóa chính, ranh giới `jsonb`, chính sách xóa dữ liệu theo từng bảng, cơ chế khóa đồng thời (Optimistic và Pessimistic Locking), đánh chỉ mục (indexing) và chính sách lưu trữ/sao lưu cho hệ thống production **MinhDucWeb**.

Mục tiêu cốt lõi của thiết kế cơ sở dữ liệu là biến **PostgreSQL 18.7** thành nguồn sự thật duy nhất (Single Source of Truth) đủ mạnh để đảm bảo toàn vẹn ACID cho cả ba luồng nghiệp vụ chính — public read/SEO đa ngôn ngữ, tiếp nhận 6 biểu mẫu `F01`–`F06` có tệp đính kèm và xử lý trùng lặp `F03`, cũng như quản trị CMS và xuất Google Sheets 6 tab — mà **không cần** phát sinh Redis, Meilisearch hay message broker rời tại giai đoạn MVP.

---

## 2. Scope

### 2.1 Trong phạm vi
- Thiết kế schema cho toàn bộ các module nghiệp vụ trong Spring Modulith (`content`, `jobs`, `leads`, `media`, `export`, `identity`, `audit`, `outbox`).
- Quản lý phiên bản schema bằng **Flyway 13.13.0** (`db/migration/V{N}__{description}.sql`).
- Chiến lược khóa chính (`UUIDv7` vs `BIGINT`), tách dữ liệu nhạy cảm PII (`lead_private_data`), chống trùng kỹ thuật (`lead_intake_key`) và chống trùng nghiệp vụ (`lead_f03_duplicate_group`).
- Giải pháp đồng thời cho 5 kịch bản tranh chấp dữ liệu trọng yếu.
- Lập chỉ mục phục vụ bộ lọc kết hợp `AC-05`, hàng đợi `LeadsPanel`, và polling `outbox_event`.
- Chính sách xóa dữ liệu (Hard Delete + Erasure Tombstone vs Archive vs Immutable) và lưu trữ/sao lưu (`AC-21`, `HD-02`, `HD-09`).

### 2.2 Ngoài phạm vi
- Dữ liệu mẫu trong bộ nhớ của prototype hiện tại (`src/`).
- Thiết kế bảng cho các tính năng chưa được PO duyệt phạm vi thương mại như A/B testing (`AC-25`), CRM đồng bộ hai chiều (`AC-26`), hoặc vector embedding cho AI (`AI-01..AI-10`, `AC-27`).
- Chốt thời hạn lưu giữ PII chính xác theo tháng/năm (đang mở tại `Issue #63` / `PO-R2-01` và `MDV2-DEC-010`).

---

## 3. Current State

Ở trạng thái prototype hiện tại (nhánh `main` tại `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`), hệ thống **không có** cơ sở dữ liệu quan hệ hay server persistence:

1. **Dữ liệu việc làm & nội dung tĩnh:** Định nghĩa trực tiếp dưới dạng TypeScript object/JSON trong [`src/jobs-data.ts`](../../../src/jobs-data.ts), `src/editorial-data.ts`, `src/education-data.ts` và [`src/media-manifest.json`](../../../src/media-manifest.json).
2. **CMS Demo Store:** [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts) và [`src/cms-demo-types.ts`](../../../src/cms-demo-types.ts) lưu snapshot bất biến trong RAM trình duyệt (`snapshot`, `history` Map). Mọi thao tác tạo nháp, duyệt bản dịch (`missing | draft | approved`) và xuất bản (`publishedSeq`) mất sạch khi tải lại trang.
3. **Form Submissions & Duplicate Check:** [`src/demo-submissions.ts`](../../../src/demo-submissions.ts) sinh mã giả lập `DEMO-0001` trong bộ nhớ phiên. [`src/admin-demo-data.ts`](../../../src/admin-demo-data.ts) cài đặt hàm `normalizePhone` (`phone.replace(/\D/g, '')`) và `duplicates` lọc trên mảng mẫu theo `(type === 'F03', linkId, normalizedPhone)`.
4. **File đính kèm:** [`src/AttachmentPicker.tsx`](../../../src/AttachmentPicker.tsx) và [`src/sharedformvalidation.ts`](../../../src/sharedformvalidation.ts) chỉ đọc metadata (`name`, `size`, `type`), không ghi byte tệp xuống đĩa hay DB.
5. **Audit & Auth:** Không có bảng tài khoản ADMIN, phiên đăng nhập hay nhật ký kiểm toán.

Khoảng cách này khẳng định toàn bộ tầng persistence của bản production phải được thiết kế mới hoàn toàn theo chuẩn ACID và tách biệt PII.

---

## 4. Proposed Design

### 4.1 Chiến lược Khóa chính: `UUIDv7` vs `BIGINT`

PostgreSQL 18 hỗ trợ hàm chuẩn **`uuidv7()`** (RFC 9562), sinh UUID 128-bit có 48-bit timestamp ở phần đầu (time-ordered). Chúng ta áp dụng quy tắc phân loại rõ ràng:

| Nhóm bảng | Kiểu PK | Cơ chế sinh | Lý do kiến trúc |
|---|---|---|---|
| **Thực thể nghiệp vụ & tham chiếu ngoài** (`content_item`, `content_revision`, `job`, `job_option`, `lead`, `lead_attachment`, `lead_f03_duplicate_group`, `media_asset`, `admin_user`, `lead_export_run`, `lead_export_item`, `outbox_event`) | `UUID` (`UUIDv7`) | `DEFAULT uuidv7()` | **Time-ordered B-tree locality:** Giảm phân mảnh trang B-tree và WAL write amplification so với `UUIDv4` ngẫu nhiên. **Không lộ quy mô kinh doanh:** Không thể đoán tổng số đơn ứng tuyển hoặc bài viết qua URL/API (`/jobs/{id}`, `leadId`). **An toàn idempotency:** Có thể sinh trước ở tầng ứng dụng khi cần mà không đụng độ sequence. |
| **Bảng sự kiện append-only khối lượng cao** (`audit_event`, `publication_event`, `lead_status_history`) | `BIGINT` | `GENERATED ALWAYS AS IDENTITY` | Tiết kiệm 50% dung lượng khóa (8 bytes so với 16 bytes), cho phép thứ tự tuyệt đối (`published_seq`, `event_seq`) phục vụ cursor pagination tuần tự và đối soát kiểm toán không bị lệch timestamp giữa các luồng đồng thời. |
| **Bảng tra cứu danh mục & khóa tự nhiên** (`lead_status_catalog`, `lead_intake_key`, `spring_session`) | `VARCHAR` / Composite PK | Business Code hoặc `(form_code, key_hash)` | Tránh JOIN thừa cho các mã trạng thái cố định; tối ưu tra cứu khóa chống gửi lặp `O(log N)` trên một chỉ mục duy nhất. |

### 4.2 Phân tách Quan hệ và Ranh giới `jsonb`

Nguyên tắc thiết kế: **Mọi cột dùng để `WHERE`, `JOIN`, `ORDER BY`, `GROUP BY` hoặc kiểm tra ràng buộc bất biến (`CHECK`, `UNIQUE`, `FK`) BẮT BUỘC là cột quan hệ có kiểu dữ liệu tường minh.** `jsonb` chỉ được cấp phép cho đúng hai vị trí có kiểm soát phiên bản (`schema_version`):

1. **`content_revision.body` (`JSONB NOT NULL`) + `schema_version` (`SMALLINT NOT NULL`)**:
   - Lưu cấu trúc thân nội dung giàu định dạng theo `kind` (`ARTICLE`, `JOB`, `EDUCATION`, `BLOCK`, `PAGE`): danh sách `sections` (heading + paragraphs), `tasks`, `requirements`, `benefits`, cấu hình `seo` (`metaTitle`, `metaDescription`, `ogImageRef`), và `heroMediaRef`.
   - Tiêu đề (`title`), slug (`slug`), trạng thái (`status`), ngày hiển thị, hoặc các thuộc tính lọc của việc làm **không nằm ẩn trong `jsonb`**, mà nằm ở bảng quan hệ (`content_item`, `content_revision`, `job`, `job_option`).
2. **`lead_private_data.fields` (`JSONB NOT NULL`) + `schema_version` (`SMALLINT NOT NULL`)**:
   - Tách toàn bộ dữ liệu cá nhân (PII) và trường mở rộng của từng form (`F01`..`F06` như `company`, `email`, `location`, `jobRole`, `quantity`, `shift`, `needDate`, `program`, `notes`, `message`, `position`) ra khỏi bảng điều phối `lead`.
   - Cho phép ADMIN lọc/gán người xử lý/đếm trạng thái trên bảng `lead` mà không phải quét payload PII lớn, đồng thời cho phép xóa cứng (Hard Delete / PII Erasure) trên `lead_private_data` khi hết hạn lưu trữ mà vẫn giữ toàn vẹn thống kê kỹ thuật và `lead_erasure_tombstone`.

### 4.3 Conceptual ERD

```mermaid
flowchart LR
    Admin["Admin User (Identity)"] -->|creates / approves / publishes| Content["Content Item & Revisions"]
    Admin -->|uploads & licenses| Media["Media Asset & Usage Rights"]
    Content -->|specializes| Job["Job & Job Options"]
    Content -->|references| Media
    Public["Public User (B2B / B2C)"] -->|submits F01..F06| Lead["Lead & Private Data"]
    Job -->|receives F03| Lead
    Lead -->|attaches F04/F06| Attachment["Lead Attachment (Private FS)"]
    Lead -->|dedupes F03| DupGroup["F03 Duplicate Group"]
    Lead -->|exports 6 tabs| Export["Export Run & Items (Sheets)"]
    Content -->|emits| Outbox["Transactional Outbox"]
    Job -->|emits| Outbox
    Admin -->|logged in| Audit["Append-Only Audit Event"]
```

### 4.4 Logical ERD

```mermaid
erDiagram
    ADMIN_USER {
        uuid id PK
        text username UK
        text display_name
        text password_hash
        boolean mfa_enabled
        text status
        timestamptz created_at
    }

    CONTENT_ITEM {
        uuid id PK
        text kind
        text canonical_slug UK
        bigint lock_version
        text lifecycle_status
        uuid current_vi_draft_id
        uuid current_vi_published_id
        timestamptz archived_at
        timestamptz created_at
    }

    CONTENT_REVISION {
        uuid id PK
        uuid content_item_id FK
        text locale
        integer revision_no
        uuid source_vi_revision_id FK
        text title
        text summary
        text approval_status
        smallint schema_version
        jsonb body
        uuid created_by FK
        uuid approved_by FK
        timestamptz created_at
    }

    CONTENT_LOCALE_POINTER {
        uuid content_item_id PK,FK
        text locale PK
        uuid draft_revision_id FK
        uuid published_revision_id FK
        boolean is_vi_fallback
        timestamptz updated_at
    }

    PUBLICATION_EVENT {
        bigint published_seq PK
        uuid content_item_id FK
        text trigger_action
        uuid actor_id FK
        timestamptz published_at
    }

    JOB {
        uuid id PK
        uuid content_item_id UK,FK
        text job_code UK
        text category
        boolean is_internal
        text status
        text salary_display
        timestamptz expires_at
        timestamptz archived_at
        bigint lock_version
    }

    JOB_OPTION {
        uuid id PK
        uuid job_id FK
        text region_code
        text industrial_zone_code
        text skill_level_code
        text employment_type_code
        text shift_code
        text schedule_code
        boolean is_active
    }

    MEDIA_ASSET {
        uuid id PK
        text origin_type
        text media_type
        text scan_status
        text usage_status
        text storage_key
        text sha256_hex
        integer width_px
        integer height_px
        jsonb variants_manifest
        timestamptz archived_at
    }

    LEAD {
        uuid id PK
        text reference_code UK
        text form_code
        text source_channel
        uuid job_id FK
        uuid content_item_id FK
        text status_code FK
        uuid assigned_admin_id FK
        text phone_hmac
        uuid duplicate_group_id FK
        boolean is_duplicate_primary
        text export_eligibility
        uuid active_export_run_id FK
        bigint lock_version
        timestamptz created_at
    }

    LEAD_PRIVATE_DATA {
        uuid lead_id PK,FK
        text contact_name
        text phone_normalized
        text email
        smallint schema_version
        jsonb fields
        timestamptz retention_until
    }

    LEAD_ATTACHMENT {
        uuid id PK
        uuid lead_id FK
        text original_filename
        text detected_mime
        integer byte_size
        text sha256_hex
        text scan_status
        text storage_key
        timestamptz created_at
    }

    LEAD_INTAKE_KEY {
        text form_code PK
        text key_hash PK
        text payload_sha256
        text intake_status
        uuid lead_id FK
        integer response_status
        jsonb response_snapshot
        timestamptz expires_at
    }

    LEAD_F03_DUPLICATE_GROUP {
        uuid id PK
        uuid job_id FK
        text phone_hmac
        integer submission_count
        text resolution_status
        uuid primary_lead_id FK
        uuid resolved_by FK
        timestamptz resolved_at
    }

    LEAD_STATUS_HISTORY {
        bigint id PK
        uuid lead_id FK
        text from_status
        text to_status
        uuid from_owner_id
        uuid to_owner_id
        text note
        uuid actor_id FK
        timestamptz changed_at
    }

    LEAD_EXPORT_RUN {
        uuid id PK
        text trigger_mode
        text status
        text lease_owner
        timestamptz lease_expires_at
        timestamptz snapshot_cutoff_at
        integer total_items
        integer synced_items
        integer failed_items
        text failure_code
        uuid triggered_by FK
        timestamptz created_at
    }

    LEAD_EXPORT_ITEM {
        uuid id PK
        uuid export_run_id FK
        uuid lead_id FK
        text form_code
        text item_status
        text sheet_tab
        text sheet_row_ref
        text error_code
        jsonb row_snapshot
        timestamptz updated_at
    }

    OUTBOX_EVENT {
        uuid id PK
        text idempotency_key UK
        text aggregate_type
        uuid aggregate_id
        text event_type
        jsonb payload
        text status
        integer attempt_count
        timestamptz next_attempt_at
        text lease_owner
        timestamptz locked_until
        timestamptz created_at
    }

    AUDIT_EVENT {
        bigint id PK
        uuid actor_id
        text actor_type
        text action
        text resource_type
        text resource_id
        text outcome
        text trace_id
        jsonb metadata_non_pii
        timestamptz occurred_at
    }

    ADMIN_USER ||--o{ CONTENT_REVISION : "authors/approves"
    CONTENT_ITEM ||--o{ CONTENT_REVISION : "has revisions"
    CONTENT_ITEM ||--o{ CONTENT_LOCALE_POINTER : "maps 5 locales"
    CONTENT_ITEM ||--o{ PUBLICATION_EVENT : "publishes"
    CONTENT_ITEM ||--o| JOB : "specializes"
    JOB ||--o{ JOB_OPTION : "filtered by AC-05"
    JOB ||--o{ LEAD : "F03 target"
    JOB ||--o{ LEAD_F03_DUPLICATE_GROUP : "scopes dedupe"
    LEAD ||--o| LEAD_PRIVATE_DATA : "isolates PII"
    LEAD ||--o{ LEAD_ATTACHMENT : "holds <=3 files"
    LEAD }o--o| LEAD_F03_DUPLICATE_GROUP : "grouped in"
    LEAD ||--o{ LEAD_STATUS_HISTORY : "tracks changes"
    LEAD_EXPORT_RUN ||--o{ LEAD_EXPORT_ITEM : "freezes snapshot"
    LEAD ||--o{ LEAD_EXPORT_ITEM : "exported in"
```

### 4.5 Physical Schema Candidate (Flyway SQL DDL Snippets)

Quy ước đặt tên migration Flyway `13.13.0`:
- `V1__init_identity_and_session.sql` (`admin_user`, `spring_session`, `spring_session_attributes`)
- `V2__init_content_and_media.sql` (`media_asset`, `content_item`, `content_revision`, `content_locale_pointer`, `publication_event`)
- `V3__init_jobs_and_options.sql` (`job`, `job_option`)
- `V4__init_leads_and_dedupe.sql` (`lead_status_catalog`, `lead_f03_duplicate_group`, `lead`, `lead_private_data`, `lead_attachment`, `lead_intake_key`, `lead_status_history`, `lead_erasure_tombstone`)
- `V5__init_export_outbox_audit.sql` (`lead_export_run`, `lead_export_item`, `outbox_event`, `audit_event`)

Dưới đây là DDL vật lý đại diện cho các bảng lõi trên PostgreSQL 18.7:

```sql
-- V2__init_content_and_media.sql (trích lược)
CREATE TABLE content_item (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    kind                    VARCHAR(24) NOT NULL CHECK (kind IN ('PAGE', 'ARTICLE', 'SERVICE', 'JOB', 'EDUCATION', 'BLOCK')),
    canonical_slug          VARCHAR(160) NOT NULL UNIQUE,
    lock_version            BIGINT NOT NULL DEFAULT 1,
    lifecycle_status        VARCHAR(24) NOT NULL DEFAULT 'DRAFT' CHECK (lifecycle_status IN ('DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED')),
    archived_at             TIMESTAMPTZ NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE content_revision (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    content_item_id         UUID NOT NULL REFERENCES content_item(id),
    locale                  VARCHAR(16) NOT NULL CHECK (locale IN ('vi', 'en', 'zh-Hans', 'ko', 'ja')),
    revision_no             INTEGER NOT NULL CHECK (revision_no > 0),
    source_vi_revision_id   UUID NULL REFERENCES content_revision(id),
    title                   VARCHAR(300) NOT NULL,
    summary                 TEXT NOT NULL DEFAULT '',
    approval_status         VARCHAR(24) NOT NULL DEFAULT 'DRAFT' CHECK (approval_status IN ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'STALE', 'REJECTED')),
    is_stale_from_vi        BOOLEAN NOT NULL DEFAULT FALSE,
    schema_version          SMALLINT NOT NULL DEFAULT 1,
    body                    JSONB NOT NULL,
    created_by              UUID NOT NULL REFERENCES admin_user(id),
    approved_by             UUID NULL REFERENCES admin_user(id),
    approved_at             TIMESTAMPTZ NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_content_revision_seq UNIQUE (content_item_id, locale, revision_no),
    CONSTRAINT chk_foreign_needs_vi_source CHECK (
        (locale = 'vi' AND source_vi_revision_id IS NULL) OR
        (locale <> 'vi' AND source_vi_revision_id IS NOT NULL)
    )
);

CREATE TABLE content_locale_pointer (
    content_item_id         UUID NOT NULL REFERENCES content_item(id),
    locale                  VARCHAR(16) NOT NULL CHECK (locale IN ('vi', 'en', 'zh-Hans', 'ko', 'ja')),
    draft_revision_id       UUID NULL REFERENCES content_revision(id),
    published_revision_id   UUID NULL REFERENCES content_revision(id),
    is_vi_fallback          BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (content_item_id, locale)
);
```

```sql
-- V3__init_jobs_and_options.sql (trích lược)
CREATE TABLE job (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    content_item_id         UUID NOT NULL UNIQUE REFERENCES content_item(id),
    job_code                VARCHAR(32) NOT NULL UNIQUE,
    category                VARCHAR(24) NOT NULL CHECK (category IN ('GENERAL', 'SKILLED', 'INTERNAL')),
    is_internal             BOOLEAN NOT NULL DEFAULT FALSE,
    status                  VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED', 'ARCHIVED')),
    salary_display          VARCHAR(120) NOT NULL DEFAULT '',
    expires_at              TIMESTAMPTZ NULL,
    closed_at               TIMESTAMPTZ NULL,
    archived_at             TIMESTAMPTZ NULL,
    lock_version            BIGINT NOT NULL DEFAULT 1,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE job_option (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    job_id                  UUID NOT NULL REFERENCES job(id),
    region_code             VARCHAR(64) NOT NULL,
    industrial_zone_code    VARCHAR(64) NOT NULL DEFAULT '',
    skill_level_code        VARCHAR(32) NOT NULL DEFAULT '',
    employment_type_code    VARCHAR(64) NOT NULL,
    shift_code              VARCHAR(64) NOT NULL,
    schedule_code           VARCHAR(64) NOT NULL DEFAULT '',
    is_active               BOOLEAN NOT NULL DEFAULT TRUE
);

-- Chỉ mục tổ hợp phục vụ bộ lọc kết hợp AC-05 trên cùng một recruitment option
CREATE INDEX idx_job_option_ac05_filter
    ON job_option (region_code, industrial_zone_code, skill_level_code, employment_type_code, shift_code, schedule_code, job_id)
    WHERE is_active = TRUE;

CREATE INDEX idx_job_active_expires
    ON job (status, expires_at)
    WHERE status = 'ACTIVE';
```

```sql
-- V4__init_leads_and_dedupe.sql (trích lược)
CREATE TABLE lead_f03_duplicate_group (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    job_id                  UUID NOT NULL REFERENCES job(id),
    phone_hmac              CHAR(64) NOT NULL,
    submission_count        INTEGER NOT NULL DEFAULT 1 CHECK (submission_count >= 1),
    resolution_status       VARCHAR(24) NOT NULL DEFAULT 'NO_DUPLICATE'
                            CHECK (resolution_status IN ('NO_DUPLICATE', 'PENDING_REVIEW', 'MERGED', 'KEPT_SEPARATE')),
    primary_lead_id         UUID NULL,
    resolved_by             UUID NULL REFERENCES admin_user(id),
    resolved_at             TIMESTAMPTZ NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_f03_dedupe_job_phone UNIQUE (job_id, phone_hmac)
);

CREATE TABLE lead (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    reference_code          VARCHAR(32) NOT NULL UNIQUE,
    form_code               VARCHAR(8) NOT NULL CHECK (form_code IN ('F01', 'F02', 'F03', 'F04', 'F05', 'F06')),
    source_channel          VARCHAR(64) NOT NULL DEFAULT 'WEBSITE',
    job_id                  UUID NULL REFERENCES job(id),
    content_item_id         UUID NULL REFERENCES content_item(id),
    status_code             VARCHAR(32) NOT NULL REFERENCES lead_status_catalog(code),
    assigned_admin_id       UUID NULL REFERENCES admin_user(id),
    phone_hmac              CHAR(64) NOT NULL,
    duplicate_group_id      UUID NULL REFERENCES lead_f03_duplicate_group(id),
    is_duplicate_primary    BOOLEAN NOT NULL DEFAULT TRUE,
    merged_into_lead_id     UUID NULL REFERENCES lead(id),
    export_eligibility      VARCHAR(24) NOT NULL DEFAULT 'ELIGIBLE'
                            CHECK (export_eligibility IN ('ELIGIBLE', 'BLOCKED_DUPLICATE', 'MERGED_SKIP', 'EXPORT_IN_PROGRESS', 'EXPORTED', 'ERASED')),
    active_export_run_id    UUID NULL,
    lock_version            BIGINT NOT NULL DEFAULT 1,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_f03_requires_job CHECK (form_code <> 'F03' OR job_id IS NOT NULL)
);

CREATE TABLE lead_private_data (
    lead_id                 UUID PRIMARY KEY REFERENCES lead(id) ON DELETE CASCADE,
    contact_name            VARCHAR(160) NOT NULL,
    phone_normalized        VARCHAR(32) NOT NULL,
    email                   VARCHAR(254) NULL,
    schema_version          SMALLINT NOT NULL DEFAULT 1,
    fields                  JSONB NOT NULL DEFAULT '{}'::jsonb,
    retention_until         TIMESTAMPTZ NOT NULL
);

CREATE TABLE lead_intake_key (
    form_code               VARCHAR(8) NOT NULL,
    key_hash                CHAR(64) NOT NULL,
    payload_sha256          CHAR(64) NOT NULL,
    intake_status           VARCHAR(16) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (intake_status IN ('IN_PROGRESS', 'COMMITTED')),
    lead_id                 UUID NULL REFERENCES lead(id) ON DELETE CASCADE,
    response_status         SMALLINT NULL,
    response_snapshot       JSONB NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at              TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (form_code, key_hash)
);

CREATE TABLE lead_erasure_tombstone (
    lead_id                 UUID PRIMARY KEY,
    form_code               VARCHAR(8) NOT NULL,
    erasure_reason          VARCHAR(64) NOT NULL CHECK (erasure_reason IN ('RETENTION_EXPIRED', 'DATA_SUBJECT_REQUEST', 'INVALID_TEST_PURGE')),
    erased_by               UUID NULL REFERENCES admin_user(id),
    erased_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

```sql
-- V5__init_export_outbox_audit.sql (trích lược)
CREATE TABLE outbox_event (
    id                      UUID PRIMARY KEY DEFAULT uuidv7(),
    idempotency_key         VARCHAR(128) NOT NULL UNIQUE,
    aggregate_type          VARCHAR(48) NOT NULL,
    aggregate_id            UUID NOT NULL,
    event_type              VARCHAR(64) NOT NULL,
    payload                 JSONB NOT NULL,
    status                  VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'DONE', 'DEAD_LETTER')),
    attempt_count           INTEGER NOT NULL DEFAULT 0,
    next_attempt_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    lease_owner             VARCHAR(80) NULL,
    locked_until            TIMESTAMPTZ NULL,
    last_error_code         VARCHAR(64) NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_outbox_poll
    ON outbox_event (next_attempt_at, created_at)
    WHERE status = 'PENDING';

CREATE TABLE audit_event (
    id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id                UUID NULL,
    actor_type              VARCHAR(24) NOT NULL CHECK (actor_type IN ('ADMIN', 'PUBLIC_ANON', 'SYSTEM_WORKER')),
    action                  VARCHAR(64) NOT NULL,
    resource_type           VARCHAR(48) NOT NULL,
    resource_id             VARCHAR(80) NOT NULL,
    outcome                 VARCHAR(24) NOT NULL CHECK (outcome IN ('SUCCESS', 'DENIED', 'CONFLICT', 'FAILURE')),
    trace_id                VARCHAR(64) NOT NULL,
    metadata_non_pii        JSONB NOT NULL DEFAULT '{}'::jsonb,
    occurred_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 4.6 Chính sách Soft Delete vs Hard Delete theo từng bảng

Không sử dụng cột `deleted_at` tràn lan trên toàn bộ cơ sở dữ liệu vì làm phức tạp mọi truy vấn `JOIN`, `UNIQUE` constraint và dễ gây rò rỉ dữ liệu cá nhân quá hạn lưu trữ. Bảng chính sách từng thực thể:

| Bảng | Chính sách xóa | Cơ chế thực thi & lý do |
|---|---|---|
| `lead_private_data`, `lead_attachment` | **Hard Delete + Erasure Tombstone** | Khi hết hạn lưu giữ PII (`PO-R2-01`) hoặc có yêu cầu xóa dữ liệu cá nhân: xóa cứng hàng `lead_private_data`, xóa tệp vật lý trên Private Storage, xóa nội dung snapshot PII trong `lead_export_item` (`SET row_snapshot = '{"erased":true}'::jsonb`), cập nhật `lead.export_eligibility = 'ERASED'`, `lead.phone_hmac = 'ERASED_' || encode(gen_random_bytes(8),'hex')`, ẩn danh hóa `lead_f03_duplicate_group.phone_hmac` ngay khi mọi `lead` thuộc nhóm đó đều đã `ERASED`, và ghi `lead_erasure_tombstone`. Bảo vệ quyền riêng tư tuyệt đối theo `MDV2-SEC-01`. |
| `content_item`, `job`, `media_asset` | **Archive (`archived_at` + `status = 'ARCHIVED'`)** | Không xóa cứng sau khi đã từng xuất bản hoặc có liên kết `lead`/`publication_event`, nhằm bảo vệ khóa ngoại lịch sử, tránh tái sử dụng slug gây nhầm lẫn SEO (`410 Gone` hoặc redirect), và giữ bằng chứng xuất bản. |
| `content_revision`, `publication_event`, `lead_status_history`, `audit_event` | **Immutable / Append-Only** | Cấm `UPDATE` và `DELETE` ở mức quyền DB role của ứng dụng (`REVOKE UPDATE, DELETE ON audit_event, publication_event, lead_status_history FROM app_rw`). |
| `lead_intake_key` | **TTL Hard Delete** | Dọn theo lô (`DELETE FROM lead_intake_key WHERE expires_at < NOW()`) bởi worker bảo trì định kỳ sau khi qua cửa sổ idempotency (ví dụ 30 ngày). |
| `spring_session` | **TTL Hard Delete** | Spring Session JDBC tự động xóa session hết hạn (`DELETE FROM SPRING_SESSION WHERE EXPIRY_TIME < ?`). |

### 4.7 Năm Kịch bản Đồng thời Trọng yếu (Optimistic & Pessimistic Locking)

| # | Kịch bản tranh chấp | Cơ chế khóa đề xuất | Hành vi khi xảy ra xung đột |
|---|---|---|---|
| **1** | **Tin tuyển dụng hết hạn đúng millisecond có người nộp `F03`** | **Pessimistic Row Lock (`SELECT ... FOR UPDATE`)** trên dòng `job` mục tiêu + kiểm tra `NOW()` của server PostgreSQL trong cùng `@Transactional` ghi `lead`. | Giao dịch nộp `F03` thực hiện `SELECT id, status, expires_at FROM job WHERE id = :jobId FOR UPDATE`. Nếu job hết hạn (`expires_at <= NOW()`) hoặc đã `CLOSED`, trả về `422 Unprocessable Entity` (`JOB_CLOSED`, `AC-06`). **Ngoại lệ `AC-08`:** Nếu `lead_intake_key` đã tồn tại và commit trước đó, trả lại receipt `201` đã lưu (`Idempotency-Replayed: true`) trước khi khóa bảng `job`. |
| **2** | **Hai request `F03` gửi đồng thời (double-click hoặc hai tab cùng SĐT + cùng Job)** | **2 lớp:** (a) Chống gửi lặp kỹ thuật bằng `lead_intake_key` (`PK (form_code, key_hash)` với `lead_id` nullable khi `intake_status = 'IN_PROGRESS'`, kết hợp `INSERT ... ON CONFLICT DO NOTHING` trước khi tạo `lead` rồi cập nhật `COMMITTED`); (b) Chống trùng nghiệp vụ bằng `lead_f03_duplicate_group` (`UNIQUE (job_id, phone_hmac)` + `submission_count`). Thực hiện `INSERT INTO lead_f03_duplicate_group (job_id, phone_hmac, submission_count, resolution_status) VALUES (:jobId, :phoneHmac, 1, 'NO_DUPLICATE') ON CONFLICT (job_id, phone_hmac) DO UPDATE SET submission_count = lead_f03_duplicate_group.submission_count + 1, resolution_status = 'PENDING_REVIEW', updated_at = NOW() RETURNING id, submission_count` + `SELECT ... FOR UPDATE`. Khi ADMIN gộp hồ sơ, khóa các dòng `lead` theo **thứ tự `id ASC` (Deterministic UUID Ordering)**. | (a) Cùng `Idempotency-Key` + cùng payload SHA-256 → trả `201` replay; cùng key khác payload → `409 Conflict`. (b) **Lần nộp đầu tiên (`submission_count = 1`)** giữ nguyên `resolution_status = 'NO_DUPLICATE'` và `lead.export_eligibility = 'ELIGIBLE'`. **Chỉ khi `submission_count >= 2`**, hệ thống mới chuyển nhóm sang `PENDING_REVIEW` và cập nhật hồi tố các `lead` chưa xuất trong nhóm sang `export_eligibility = 'BLOCKED_DUPLICATE'` cho đến khi ADMIN xử lý gộp (`AC-12`, `AC-13`). |
| **3** | **Hai ADMIN cùng chỉnh sửa / xuất bản một `content_item`** | **Optimistic Locking** qua cột `content_item.lock_version`, ánh xạ trực tiếp sang HTTP `ETag: "v{lock_version}"` và bắt buộc header `If-Match` trên mọi lệnh ghi CMS (`POST /revisions`, `POST /publish`, `POST /archive`). | `UPDATE content_item SET lock_version = lock_version + 1, updated_at = NOW() WHERE id = :id AND lock_version = :expected`. Thiếu `If-Match` → `428 Precondition Required`; `lock_version` không khớp (`0 rows`) → rollback và trả `412 Precondition Failed` kèm ETag mới để CMS cảnh báo ADMIN tải lại bản mới nhất. |
| **4** | **Xuất bản đa ngôn ngữ nguyên tử (Multi-Locale Atomic Publish)** | Trong **1 ACID transaction**: khóa `content_item` (`FOR UPDATE` + `lock_version`), xác nhận có revision `vi` hợp lệ, khóa các `content_revision` ngoại ngữ được chọn ở trạng thái `APPROVED` có `source_vi_revision_id` khớp (ngôn ngữ thiếu/chưa duyệt bật cờ `is_vi_fallback = TRUE`), cập nhật `content_locale_pointer`, chèn `publication_event` và chèn `outbox_event` (`CONTENT_PUBLISHED`). | Toàn bộ 5 locale chuyển trạng thái nhất quán trong cùng commit hoặc rollback toàn phần nếu một revision ngoại ngữ vừa bị thay đổi/thu hồi duyệt hoặc `If-Match` sai (`MDV2-LNG-002`, `AC-04`). |
| **5** | **Lỗi / Thử lại xuất Google Sheets (`lead_export_run`)** | **DB Lease + Frozen Snapshot + Run Guard:** Trong `TX1` Preflight, lấy lease trên `lead_export_run` (chỉ 1 run `IN_PROGRESS`), **chặn không cho khởi tạo run mới nếu đang tồn tại run `FAILED` / `PARTIAL_FAILED` còn sở hữu `lead_export_item` chưa `SYNCED`**, và tái kiểm tra `lead_f03_duplicate_group` (`PENDING_REVIEW`) theo chính sách `S3-PO-05` (tùy chọn chặn riêng tab `F03` hoặc cả lô). Trong `TX2`, đóng băng các hồ sơ đủ điều kiện vào `lead_export_item` (`PENDING`) đồng thời chuyển `lead.export_eligibility` từ `ELIGIBLE` → `EXPORT_IN_PROGRESS` (gắn `active_export_run_id`), commit snapshot rồi mới gọi Google Sheets API ngoài giao dịch. | Nếu mạng/Google API lỗi giữa chừng, các dòng đã ghi được đối soát `SYNCED` (`lead` → `EXPORTED`), dòng lỗi giữ `FAILED` (`lead` giữ `EXPORT_IN_PROGRESS`), run chuyển `PARTIAL_FAILED`/`FAILED` và phát `ADMIN_ALERT`. Không tự động chạy bù ngầm; không run mới nào được phép cướp các hồ sơ đó cho đến khi ADMIN xử lý và bấm **manual retry** trên chính `export_run_id` đó. |

### 4.8 Chiến lược Chỉ mục (Indexing) & Lưu trữ/Sao lưu

| Bảng | Chỉ mục đề xuất | Mục đích truy vấn |
|---|---|---|
| `job_option` | `idx_job_option_ac05_filter` (`region_code, industrial_zone_code, skill_level_code, employment_type_code, shift_code, schedule_code, job_id`) `WHERE is_active = TRUE` | Đáp ứng bộ lọc đa điều kiện `AC-05` (gồm cả `skill_level_code` và `schedule_code`) trên cùng một recruitment option mà không bị full table scan. |
| `lead` | `idx_lead_queue_cursor` (`form_code, status_code, created_at DESC, id DESC`) | Phục vụ phân trang cursor cho 6 hàng đợi riêng biệt trong `LeadsPanel` và lọc theo trạng thái. |
| `lead` | `idx_lead_owner_created` (`assigned_admin_id, created_at DESC`) `WHERE assigned_admin_id IS NOT NULL` | Lọc nhanh danh sách hồ sơ theo nhân sự phụ trách. |
| `lead_f03_duplicate_group` | `uq_f03_dedupe_job_phone` (`job_id, phone_hmac`) + `idx_f03_pending_review` (`resolution_status`) `WHERE resolution_status = 'PENDING_REVIEW'` | Tra cứu trùng tức thì lúc submit F03 (`O(log N)`) và bước Preflight của Google Sheets Export. |
| `outbox_event` | `idx_outbox_poll` (`next_attempt_at, created_at`) `WHERE status = 'PENDING'` | Partial index giữ kích thước chỉ mục nhỏ gần bằng 0 khi hàng đợi rỗng, phục vụ `SELECT ... FOR UPDATE SKIP LOCKED`. |
| `content_revision` | `idx_revision_item_locale` (`content_item_id, locale, revision_no DESC`) | Truy xuất lịch sử phiên bản và kiểm tra `source_vi_revision_id` khi duyệt bản dịch. |

**Lưu trữ, Sao lưu & Phục hồi (`AC-21`, `HD-02`, `HD-09`):**
- **Daily Base Backup + Continuous WAL Archiving (PITR):** Sao lưu cơ sở dữ liệu hằng ngày (pg_basebackup / pgBackRest) kết hợp lưu trữ WAL mã hóa tại vùng lưu trữ ngoài máy chủ (off-host encrypted backup) để phục hồi theo điểm thời gian (Point-in-Time Recovery).
- **RPO / RTO & Thời hạn lưu giữ PII:** Các ngưỡng RPO/RTO và thời hạn giữ `lead_private_data` (ví dụ 12/24 tháng) giữ trạng thái `[PENDING_PO_DECISION]` theo `Issue #63` (`PO-R2-01`) và `MDV2-DEC-010`, không bịa đặt SLA chưa duyệt.
- **Kiểm diễn khôi phục định kỳ:** Chạy kịch bản restore vào môi trường staging biệt lập để xác minh tính toàn vẹn FK giữa DB và Private File Storage trước khi bàn giao `AC-21`.

---

## 5. Alternatives

1. **Dùng hoàn toàn `UUIDv4` ngẫu nhiên làm PK cho mọi bảng:**
   - *Bác bỏ:* Gây phân mảnh nặng B-tree index và tăng I/O WAL khi bảng `lead`, `content_revision`, `outbox_event` tăng trưởng. `UUIDv7` giữ tính không đoán được mà vẫn có thứ tự thời gian.
2. **Lưu toàn bộ form `F01`–`F06` và cấu trúc `Job` trong một bảng `documents(id, data jsonb)` kiểu NoSQL trên PostgreSQL:**
   - *Bác bỏ:* Mất toàn vẹn khóa ngoại (`job_id` trong `F03`), khó ép buộc kiểm tra bất biến `AC-05` (tất cả tiêu chí lọc khớp trên cùng một `job_option`), khó tách quyền truy cập PII khỏi metadata thống kê và dễ phát sinh lỗi schema drift.
3. **Dùng Soft Delete (`deleted_at`) cho toàn bộ bảng kể cả `lead` và `lead_attachment`:**
   - *Bác bỏ:* Vi phạm nguyên tắc tối thiểu hóa và quyền xóa dữ liệu cá nhân (`MDV2-SEC-01`, `PO-R2-01`). Dữ liệu cá nhân quá hạn phải được xóa thực sự khỏi bảng chính và bản sao lưu theo vòng đời quy định, chỉ giữ `lead_erasure_tombstone` phi-PII.

---

## 6. Trade-offs

- **Tách `lead` và `lead_private_data` (1:1) + `lead_erasure_tombstone`:** Tăng thêm 1 lần `JOIN` khi ADMIN mở chi tiết hồ sơ, đổi lại cô lập hoàn toàn dữ liệu PII, giảm rủi ro lộ PII trong các truy vấn đếm/thống kê/audit và đơn giản hóa quy trình xóa dữ liệu cá nhân theo yêu cầu pháp lý.
- **Khóa bi quan `SELECT ... FOR UPDATE` trên `job` khi nộp `F03`:** Có thể tạo hàng đợi khóa ngắn nếu hàng trăm ứng viên nộp cùng một millisecond vào đúng một tin tuyển dụng hot; tuy nhiên tin tuyển dụng chỉ lock một hàng trong vài millisecond của giao dịch INSERT nhanh (không bao gồm AV scan — AV scan chạy trước giao dịch DB hoặc lưu kết quả trước khi khóa `job`!), đảm bảo không bao giờ lọt hồ sơ vào tin đã đóng (`AC-06`).
- **Không dùng full-text search engine rời (Meilisearch) ở MVP:** Tìm kiếm tiêu đề/mô tả việc làm và lead dùng PostgreSQL `pg_trgm` / `unaccent` + B-tree index đủ nhanh cho quy mô vài nghìn tin và hàng chục nghìn lead, giảm chi phí vận hành và đồng bộ hai nguồn dữ liệu.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Giữ khóa DB trong khi chờ ClamAV scan hoặc gọi Google Sheets API** | Cao | Tách I/O mạng/AV ra **ngoài** transaction khóa `job`/`export_run`. AV scan tệp F04/F06 hoàn tất trước khi mở transaction ghi `lead` & khóa `job`; Google Sheets gọi ngoài transaction sau khi commit snapshot `lead_export_item`. |
| **Deadlock khi nhiều ADMIN gộp nhiều nhóm `F03` chồng chéo** | Trung bình | Bắt buộc khóa các `lead.id` và `lead_f03_duplicate_group.id` theo thứ tự tăng dần (`ORDER BY id ASC`) trong repository trước khi cập nhật trạng thái gộp. |
| **Phình to bảng `lead_intake_key` và `outbox_event`** | Thấp–TB | Dùng partial index cho `outbox_event WHERE status = 'PENDING'` và job bảo trì dọn `lead_intake_key` hết hạn (`expires_at < NOW()`) + lưu trữ/xóa `outbox_event` trạng thái `DONE` quá 30 ngày. |
| **Sai lệch giữa `phone_hmac` khi xoay khóa HMAC (key rotation)** | Trung bình | Gắn `hmac_key_version` (hoặc tái tính theo batch khi xoay pepper) để không làm gãy phát hiện trùng lặp `F03` đang mở. |

---

## 8. Implementation Guidance

1. **Flyway Baseline & Verification:** Bật `spring.flyway.validate-on-migrate=true`, chạy Testcontainers PostgreSQL 18.7 trong CI để kiểm chứng toàn bộ script `V1__..V5__` trên DB trắng trước mỗi PR merge.
2. **Thứ tự Transaction cho F04/F06 có tệp đính kèm:**
   - Bước 1: Đọc multipart (cấu hình `spring.servlet.multipart.location` trỏ cùng POSIX mount với `quarantine/` và `private-storage/`) → kiểm tra kích thước & Tika magic-byte → lưu vào `quarantine/` → gọi ClamAV sync (ngoài DB transaction).
   - Bước 2: Mở `@Transactional` → kiểm tra/insert `lead_intake_key` (`intake_status = 'IN_PROGRESS'`, `lead_id = NULL`) → khóa `job` (nếu F03) → upsert `lead_f03_duplicate_group` → ghi `lead`, `lead_private_data`, `lead_attachment`, cập nhật `lead_intake_key` (`COMMITTED`, `lead_id`), `outbox_event`, `audit_event` → di chuyển `ATOMIC_MOVE` từ `quarantine/` sang `private-storage/` **trước `COMMIT`** (nếu move lỗi thì rollback TX DB và dọn `quarantine/`).
3. **Chuẩn hóa số điện thoại nhất quán (VN E.164 `+84`):** Backend (Java) chuẩn hóa bắt buộc số điện thoại Việt Nam về định dạng E.164 `+84` + 9 chữ số (`^\+84[35789]\d{8}$`, ví dụ `0900 000 000` và `84900000000` đều quy về `+84900000000`) trước khi tính `phone_hmac = HMAC-SHA256(pepper, e164Phone)`. *Lưu ý khác biệt có chủ đích:* hàm `normalizePhone` đơn giản `phone.replace(/\D/g, '')` trong [`src/admin-demo-data.ts`](../../../src/admin-demo-data.ts) của prototype không quy đổi đầu `0` sang `84`, nên production phải chuẩn hóa về `+84` thống nhất để tránh bỏ sót trùng lặp `F03` giữa các cách nhập `09...` và `+849...`.
4. **Quy tắc `lock_version`:** Sử dụng `@Version` (hoặc explicit `WHERE lock_version = :v` trong **Spring Data JPA + JdbcClient**) cho `content_item`, `job`, `lead`; mọi endpoint CMS ghi phải đọc `If-Match` và ánh xạ sang `lock_version`.

---

## 9. Acceptance Criteria

| Mã nghiệm thu liên quan | Tiêu chí kiểm chứng ở tầng Cơ sở dữ liệu |
|---|---|
| `AC-04`, `MDV2-LNG-002` | Một lần Publish cập nhật đồng thời `content_locale_pointer`, `publication_event` và `outbox_event` trong 1 ACID transaction; bản dịch chưa `APPROVED` luôn mang cờ `is_vi_fallback = TRUE`. |
| `AC-05` | Truy vấn kết hợp `regionCode`, `industrialZoneCode`, `employmentTypeCode`, `shiftCode` sử dụng index `idx_job_option_ac05_filter` khớp trên cùng 1 hàng `job_option` (`is_active = TRUE`), có EXPLAIN ANALYZE xác nhận trong test tích hợp. |
| `AC-06` | Test đồng thời (2 thread: thread A đóng `job`, thread B nộp `F03`) đảm bảo thread B bị chặn `422` nếu commit đóng diễn ra trước, không bao giờ tồn tại `lead` F03 hợp lệ trỏ tới `job` đã `CLOSED`/`expires_at <= NOW()`. |
| `AC-08`, `AC-09` | Gửi lặp cùng `Idempotency-Key` trả về đúng `lead_id` và `response_snapshot` đã lưu trong `lead_intake_key` (ngay cả khi `job` đóng sau đó); 6 `form_code` tách biệt rõ ràng và khóa ngoại `job_id` bắt buộc cho `F03`. |
| `AC-12`, `AC-13`, `AC-14` | Hai submission `F03` đồng thời cùng `(job_id, phone_hmac)` tạo đúng 1 nhóm `lead_f03_duplicate_group`; `lead_export_run` đóng băng snapshot `lead_export_item` không mất dòng và hỗ trợ manual retry không trùng dòng trên Sheets. |
| `AC-16`, `AC-21`, `HD-02` | `audit_event` không chứa trường PII; lệnh `ERASE` xóa sạch `lead_private_data` + tệp và ghi `lead_erasure_tombstone`; quy trình restore từ base backup + WAL chạy thông trên môi trường kiểm thử. |

---

## 10. References

1. [Master Requirements (`MDV2-REQ-01`)](../../requirements/master-requirements.md)
2. [Requirements Register (`MDV2-REQ-REG`)](../../requirements/requirements-register.md)
3. [Acceptance Baseline (`MDV2-AC-01`)](../../acceptance/acceptance-baseline.md)
4. [Decision and Change Register (`MDV2-DEC-01`)](../../decisions/decision-log.md)
5. [Public/Private Boundaries](../../governance/privacy-boundaries.md)
6. [Functional Specification (`MDV2-FUNC-01`)](../../specifications/functional/MDV2-FUNC-01.md)
7. [Technical Specification (`MDV2-TECH-01`)](../../specifications/technical/MDV2-TECH-01.md)
8. Prototype source references: [`src/jobs-data.ts`](../../../src/jobs-data.ts), [`src/cms-demo-types.ts`](../../../src/cms-demo-types.ts), [`src/demo-submissions.ts`](../../../src/demo-submissions.ts), [`src/admin-demo-data.ts`](../../../src/admin-demo-data.ts)
9. Tài liệu liên kết trong bộ `S3-PRE-02`: [07 — Spring Boot Architecture](./07-spring-boot-architecture.md), [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md), [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md), [12 — Integration and Async Architecture](./12-integration-and-async-architecture.md), [13 — End-to-End System Flows](./13-end-to-end-system-flows.md)
