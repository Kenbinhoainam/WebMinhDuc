# 08 — Wave P1 Implementation Contracts: F01 Vertical Slice (`S3-PRE-03`)

**Status:** `CANDIDATE — NOT AUTHORIZED UNTIL S3-PO-01 + S3-PO-02 + P0 EXIT` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

**Lát cắt:** Astro `/services/labor-supply` (`FormF01Island`) → `POST /api/v1/public/forms/F01/submissions` → Spring `leads` + `audit` → PostgreSQL → CMS (đăng nhập password + TOTP) → hộp thư F01 (danh sách, chi tiết, đổi trạng thái, giao người xử lý, lịch sử). **Chỉ dữ liệu tổng hợp.** Quy tắc nghiệp vụ: [04a §1–2, §5](./04a-critical-flows.md). Thiết kế UI/UX và code chạy **song song** (P1-01 song song P1-02/P1-04; P1-03/P1-05/P1-07 tiêu thụ spec P1-01).

## 1. Sequence tổng

```mermaid
sequenceDiagram
    autonumber
    participant V as "Visitor"
    participant W as "Astro page + FormF01Island"
    participant B as "Spring backend"
    participant D as "PostgreSQL"
    participant A as "ADMIN (CMS)"
    V->>W: "Mở /services/labor-supply (prerender, 5 locale)"
    V->>W: "Điền F01 + consent, bấm Gửi"
    W->>B: "POST /api/v1/public/forms/F01/submissions + Idempotency-Key"
    B->>D: "INSERT lead, lead_detail, lead_status_history, audit_event (1 TX)"
    B-->>W: "201 {referenceCode}"
    A->>B: "POST /api/v1/cms/session → POST /cms/session/mfa"
    A->>B: "GET /api/v1/cms/leads?form=F01&status=NEW"
    A->>B: "PATCH /api/v1/cms/leads/{id} (If-Match) → IN_PROGRESS → CLOSED"
    B->>D: "UPDATE lead, INSERT history/note/audit (1 TX)"
```

## 2. API contract (nội dung chuẩn cho P0-07)

### 2.1 Operations

| operationId | Method & path (`servers: /api/v1`) | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| `getMeta` | `GET /public/meta` | — | — | `200 Meta` | — |
| `submitF01` | `POST /public/forms/F01/submissions` | — | header `Idempotency-Key`; body `F01SubmissionRequest` (`additionalProperties: false`, ≤ 32 KB) | `201 SubmissionReceipt`; header `Idempotency-Replayed: true` khi replay; `Cache-Control: no-store` | 400 `MALFORMED_REQUEST`, `IDEMPOTENCY_KEY_REQUIRED`; 409 `IDEMPOTENCY_KEY_REUSED`; 413 `PAYLOAD_TOO_LARGE`; 415 `UNSUPPORTED_MEDIA_TYPE`; 422 `VALIDATION_FAILED`, `CONSENT_REQUIRED`, `CONSENT_VERSION_OUTDATED`; 429 `RATE_LIMITED`; 503 `SERVICE_UNAVAILABLE` |
| `getSession` | `GET /cms/session` | — (không tạo session) | — | `200 SessionState` (đặt cookie `XSRF-TOKEN` nếu chưa có) | — |
| `login` | `POST /cms/session` | CSRF + Origin | `LoginRequest {username, password}` | `200 SessionState` (`MFA_REQUIRED` hoặc `MFA_ENROLL_REQUIRED`), tạo session | 401 `INVALID_CREDENTIALS`; 403 `CSRF_OR_ORIGIN_INVALID`; 429 `LOGIN_THROTTLED` |
| `verifyMfa` | `POST /cms/session/mfa` | session (MFA pending) + CSRF | `{code: "^\\d{6}$"}` | `200 SessionState{state: ACTIVE}` (đổi session id) | 401 `INVALID_MFA_CODE`; 403 `CSRF_OR_ORIGIN_INVALID`; 429 `LOGIN_THROTTLED` |
| `startMfaEnrollment` | `POST /cms/session/mfa/enrollment` | session (`MFA_ENROLL_REQUIRED`) + CSRF | — | `200 {otpauthUri, secretBase32}` | 403; 409 `MFA_ALREADY_ENROLLED` |
| `confirmMfaEnrollment` | `POST /cms/session/mfa/enrollment/confirm` | như trên | `{code}` | `200 SessionState{ACTIVE}` | 401 `INVALID_MFA_CODE`; 403 |
| `logout` | `DELETE /cms/session` | session + CSRF | — | `204` | 403 |
| `listAdmins` | `GET /cms/admins` | ACTIVE | — | `200 AdminSummary[]` | 401 `UNAUTHENTICATED` |
| `listLeads` | `GET /cms/leads` | ACTIVE | query `form` (`F01` P1), `status`, `assigneeId`, `q` (≤100, tìm ref/tên/SĐT chuẩn hóa từng phần), `from`, `to` (date), `offset` (≥0), `limit` (1–100, mặc định 25), `sort` (`createdAt,desc` mặc định) | `200 LeadPage {items: LeadSummary[], total, counts: {byStatus}}` | 400 `MALFORMED_REQUEST`; 401 |
| `getLead` | `GET /cms/leads/{leadId}` | ACTIVE | — | `200 LeadDetail` + `ETag: "v{n}"`; ghi audit `LEAD_VIEWED` | 401; 404 `LEAD_NOT_FOUND` |
| `updateLead` | `PATCH /cms/leads/{leadId}` | ACTIVE + CSRF | header `If-Match`; `LeadUpdateRequest` (ít nhất một trường) | `200 LeadDetail` + ETag mới | 401; 403; 404; 412 `VERSION_CONFLICT`; 422 `INVALID_STATUS_TRANSITION`, `VALIDATION_FAILED`; 428 `PRECONDITION_REQUIRED` |
| `getLeadHistory` | `GET /cms/leads/{leadId}/history` | ACTIVE | — | `200 LeadHistoryEntry[]` (mới nhất trước) | 401; 404 |

Mọi response `/cms/**`: `Cache-Control: private, no-store`. Response lỗi: `application/problem+json`.

### 2.2 Schemas (trích, nguồn chuẩn khi viết YAML)

```yaml
F01SubmissionRequest:
  type: object
  additionalProperties: false
  required: [contactName, phone, location, notes, consent, consentVersion, locale, sourcePath]
  properties:
    contactName:   {type: string, minLength: 1, maxLength: 120}
    phone:         {type: string, minLength: 9, maxLength: 20}
    location:      {type: string, minLength: 1, maxLength: 200}
    notes:         {type: string, minLength: 1, maxLength: 2000}
    companyName:   {type: string, maxLength: 200}
    email:         {type: string, maxLength: 254, format: email}
    position:      {type: string, maxLength: 160}
    quantity:      {type: integer, minimum: 1, maximum: 10000}
    shiftCode:     {type: string, enum: [DAY, NIGHT, ROTATING, OTHER]}
    requiredDate:  {type: string, format: date}
    serviceCode:   {type: string, enum: [STAFFING_SUPPLY, LABOR_LEASING, HEADHUNT_SKILLED, ENROLLMENT, ORG_SETUP_SOFTWARE]}
    consent:       {type: boolean, const: true}
    consentVersion:{type: string, maxLength: 32}
    locale:        {type: string, enum: [vi, en, zh-Hans, ko, ja]}
    sourcePath:    {type: string, maxLength: 300, pattern: "^/[^?#]*$"}
    website:       {type: string, description: "honeypot — server returns a fake 201 (random referenceCode, not stored) when non-empty (04a §1.1)"}
SubmissionReceipt:
  type: object
  required: [referenceCode, formCode, receivedAt]
  properties:
    referenceCode: {type: string, pattern: "^MDV-F0[1-6]-[0-9A-HJKMNP-TV-Z]{6}$"}
    formCode:      {type: string, enum: [F01]}
    receivedAt:    {type: string, format: date-time}
SessionState:
  type: object
  required: [state]
  properties:
    state: {type: string, enum: [ANONYMOUS, MFA_REQUIRED, MFA_ENROLL_REQUIRED, ACTIVE]}
    admin: {$ref: AdminSummary}
AdminSummary: {type: object, required: [id, displayName], properties: {id: {type: string, format: uuid}, displayName: {type: string}}}
LeadSummary:
  type: object
  required: [id, referenceCode, formCode, contactName, phone, status, createdAt, version]
  properties:
    id: {type: string, format: uuid}
    referenceCode: {type: string}
    formCode: {type: string, enum: [F01]}
    contactName: {type: string}
    phone: {type: string, description: "E.164"}
    companyName: {type: [string, "null"]}
    status: {type: string, enum: [NEW, IN_PROGRESS, CLOSED]}
    assignee: {oneOf: [{$ref: AdminSummary}, {type: "null"}]}
    sourcePath: {type: string}
    locale: {type: string}
    createdAt: {type: string, format: date-time}
    version: {type: integer}
LeadDetail:
  allOf:
    - $ref: LeadSummary
    - type: object
      properties:
        f01: {$ref: F01Fields}          # location, notes, email, position, quantity, shiftCode, requiredDate, serviceCode
        consentVersion: {type: string}
        consentedAt: {type: string, format: date-time}
        closeReason: {type: [string, "null"], enum: [COMPLETED, NOT_SUITABLE, SPAM, UNREACHABLE, null]}
        notes: {type: array, items: {$ref: LeadNote}}   # ghi chú xử lý, mới nhất trước
LeadUpdateRequest:
  type: object
  additionalProperties: false
  minProperties: 1
  properties:
    status: {type: string, enum: [NEW, IN_PROGRESS, CLOSED]}
    assigneeId: {type: [string, "null"], format: uuid}
    note: {type: string, maxLength: 2000}          # bắt buộc khi đóng (resultNote) hoặc mở lại
    closeReason: {type: string, enum: [COMPLETED, NOT_SUITABLE, SPAM, UNREACHABLE]}
LeadHistoryEntry:
  type: object
  required: [at, kind]
  properties:
    at: {type: string, format: date-time}
    kind: {type: string, enum: [CREATED, STATUS_CHANGED, ASSIGNED, NOTE_ADDED]}
    actor: {oneOf: [{$ref: AdminSummary}, {type: "null"}]}
    fromStatus: {type: [string, "null"]}
    toStatus: {type: [string, "null"]}
    fromAssigneeId: {type: [string, "null"]}
    toAssigneeId: {type: [string, "null"]}
```

### 2.3 Error catalog P1 (`ErrorCode` enum = OpenAPI `ProblemDetails.code` enum)

| code | HTTP | type slug | Tiêu đề VI (CMS) |
|---|---|---|---|
| `MALFORMED_REQUEST` | 400 | `malformed-request` | Yêu cầu không hợp lệ |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | `idempotency-key-required` | Thiếu khóa gửi |
| `UNAUTHENTICATED` | 401 | `unauthenticated` | Cần đăng nhập |
| `INVALID_CREDENTIALS` | 401 | `invalid-credentials` | Tên đăng nhập hoặc mật khẩu không đúng |
| `INVALID_MFA_CODE` | 401 | `invalid-mfa-code` | Mã xác thực không đúng |
| `CSRF_OR_ORIGIN_INVALID` | 403 | `csrf-or-origin-invalid` | Phiên không hợp lệ, tải lại trang |
| `LEAD_NOT_FOUND` | 404 | `lead-not-found` | Không tìm thấy hồ sơ |
| `IDEMPOTENCY_KEY_REUSED` | 409 | `idempotency-key-reused` | Khóa gửi đã dùng cho nội dung khác |
| `MFA_ALREADY_ENROLLED` | 409 | `mfa-already-enrolled` | Đã đăng ký xác thực hai bước |
| `VERSION_CONFLICT` | 412 | `version-conflict` | Hồ sơ đã được người khác cập nhật |
| `VALIDATION_FAILED` | 422 | `validation-failed` | Dữ liệu chưa hợp lệ |
| `CONSENT_REQUIRED` | 422 | `consent-required` | Cần đồng ý chính sách dữ liệu |
| `CONSENT_VERSION_OUTDATED` | 422 | `consent-version-outdated` | Chính sách dữ liệu đã cập nhật, vui lòng xem lại |
| `PAYLOAD_TOO_LARGE` | 413 | `payload-too-large` | Dữ liệu gửi quá lớn |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | `unsupported-media-type` | Định dạng không được hỗ trợ |
| `INVALID_STATUS_TRANSITION` | 422 | `invalid-status-transition` | Không thể chuyển trạng thái này |
| `PRECONDITION_REQUIRED` | 428 | `precondition-required` | Thiếu phiên bản hồ sơ |
| `RATE_LIMITED` | 429 | `rate-limited` | Gửi quá nhanh, thử lại sau |
| `LOGIN_THROTTLED` | 429 | `login-throttled` | Tạm khóa đăng nhập 15 phút |
| `SERVICE_UNAVAILABLE` | 503 | `service-unavailable` | Hệ thống tạm gián đoạn |
| `INTERNAL_ERROR` | 500 | `internal-error` | Lỗi hệ thống |

`fieldErrors[].code` dùng: `REQUIRED`, `TOO_LONG`, `INVALID_FORMAT`, `INVALID_PHONE`, `OUT_OF_RANGE`, `INVALID_DATE`. Frontend dịch theo `code`, không hiển thị `message` thô cho người dùng public.

## 3. Database P1 (migration owner trong ngoặc)

```sql
-- V…__identity_create_admin_account.sql  (P1-04)
create table admin_account (
  id uuid primary key,
  username varchar(254) not null unique,            -- email định danh
  display_name varchar(120) not null,
  password_hash varchar(200) not null,              -- {bcrypt}
  status varchar(16) not null default 'ACTIVE' check (status in ('ACTIVE','DISABLED')),
  totp_secret_enc bytea null,                       -- AES-GCM, khóa MDV_TOTP_KEY
  totp_enrolled_at timestamptz null,
  last_totp_step bigint null,
  last_login_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version bigint not null default 0
);
create table login_throttle (                       -- (username, ip) theo cửa sổ 15 phút
  username varchar(254) not null, client_ip inet not null,
  failures int not null default 0, window_started_at timestamptz not null, blocked_until timestamptz null,
  primary key (username, client_ip)
);
-- V…__identity_spring_session.sql (P1-04): DDL chuẩn schema-postgresql.sql của Spring Session 4.2 (spring_session, spring_session_attributes)

-- V…__leads_create_lead.sql  (P1-02)
create table lead (
  id uuid primary key,
  reference_code varchar(16) not null unique,
  form_code varchar(3) not null check (form_code in ('F01','F02','F03','F04','F05','F06')),
  status varchar(16) not null default 'NEW' check (status in ('NEW','IN_PROGRESS','CLOSED')),
  close_reason varchar(16) null check (close_reason in ('COMPLETED','NOT_SUITABLE','SPAM','UNREACHABLE')),
  assignee_id uuid null references admin_account(id),
  locale varchar(8) not null check (locale in ('vi','en','zh-Hans','ko','ja')),
  source_path varchar(300) not null,
  consent_version varchar(32) not null,
  consented_at timestamptz not null,
  idempotency_key_hash char(64) not null,
  payload_sha256 char(64) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version bigint not null default 0,
  constraint ux_lead_idempotency unique (form_code, idempotency_key_hash)
);
create index ix_lead_form_status_created on lead (form_code, status, created_at desc);
create table lead_detail (                           -- PII, xóa được (erasure P4)
  lead_id uuid primary key references lead(id) on delete cascade,
  contact_name varchar(120) not null,
  phone_e164 varchar(16) not null,
  email varchar(254) null,
  company_name varchar(200) null,
  location varchar(200) null,
  position varchar(160) null,
  quantity int null check (quantity between 1 and 10000),
  shift_code varchar(12) null check (shift_code in ('DAY','NIGHT','ROTATING','OTHER')),
  required_date date null,
  service_code varchar(24) null check (service_code in ('STAFFING_SUPPLY','LABOR_LEASING','HEADHUNT_SKILLED','ENROLLMENT','ORG_SETUP_SOFTWARE')),
  notes text null check (char_length(notes) <= 2000)
);
create index ix_lead_detail_phone on lead_detail (phone_e164);
create table lead_note (
  id uuid primary key, lead_id uuid not null references lead(id) on delete cascade,
  author_id uuid not null references admin_account(id), body text not null check (char_length(body) <= 2000),
  created_at timestamptz not null default now()
);
create table lead_status_history (                   -- append-only, không free text
  id bigint generated always as identity primary key,
  lead_id uuid not null references lead(id) on delete cascade,
  kind varchar(16) not null check (kind in ('CREATED','STATUS_CHANGED','ASSIGNED','NOTE_ADDED')),
  actor_id uuid null references admin_account(id),
  from_status varchar(16) null, to_status varchar(16) null,
  from_assignee_id uuid null, to_assignee_id uuid null,
  at timestamptz not null default now()
);
```

Mỗi migration P1 kết thúc bằng `GRANT` cho `${appRole}` theo [04 §9](./04-refined-blueprint.md) (`SELECT, INSERT, UPDATE` trên `admin_account`, `login_throttle`, `lead`, `lead_detail`, `lead_note`, Spring Session (+`DELETE`); chỉ `SELECT, INSERT` trên `lead_status_history`). `on delete cascade` chỉ phục vụ erasure (P4); role ứng dụng không có quyền `DELETE` trên `lead_status_history` ngoài cascade từ `lead`. Seed tổng hợp (`db/seed-dev`): 1 admin `admin@example.com` (P1-04), 12 lead F01 với SĐT `+8490000000x`, công ty `Công ty DEMO-000x` (P1-02).

## 4. UI/UX spec (bàn giao bởi P1-01, tiêu thụ bởi P1-03/05/07)

### 4.1 Trang `/services/labor-supply` + `FormF01Island`

- **Bố cục & nhận diện:** dùng CSS Live (`styles/live`) và cấu trúc khối form của prototype `src/Contact.tsx` (nhãn, nhóm trường, nút đỏ thương hiệu, khoảng cách hiện có). Không phong cách mới; khác biệt duy nhất: checkbox consent + liên kết chính sách, honeypot ẩn (`aria-hidden`, `tabindex=-1`, ngoài màn hình).
- **Thứ tự trường:** Người liên hệ*, Số điện thoại*, Email, Doanh nghiệp, Địa điểm làm việc*, Vị trí cần tuyển, Số lượng, Ca làm việc, Ngày cần người, Dịch vụ quan tâm (preselect), Ghi chú*, Consent*.
- **Trạng thái:** idle → submitting (nút disabled + spinner + `aria-busy`) → success (thay form bằng biên nhận, focus vào tiêu đề) / lỗi trường (thông báo dưới trường, `aria-describedby`, focus trường lỗi đầu tiên, tóm tắt lỗi `role="alert"`) / lỗi hệ thống 503/429 (banner + "Gửi lại" giữ nguyên dữ liệu và Idempotency-Key) / 409 (thông báo trung tính, sinh key mới khi người dùng sửa).
- **Validation client** = `@minhduc/form-validation` (cùng test vector với server); server vẫn là nguồn quyết định.
- **A11y:** nhãn hiển thị cho mọi trường, `autocomplete` (`name`, `tel`, `email`, `organization`), mục tiêu chạm ≥ 44 px, tương phản AA, không JS: khối `<noscript>` thông báo cần bật JavaScript hoặc gọi số hotline tổng hợp (không giả lập gửi). Liên kết consent trỏ `/privacy-policy` (trang notice tổng hợp `DEMO-PRIVACY-0`, prerender 5 locale).
- **i18n:** nhãn/lỗi/biên nhận ở `apps/public-web/src/i18n/{vi,en,zh-Hans,ko,ja}.json` khóa `form.f01.*`, `form.common.*`; bản `vi` theo prototype; 4 bản dịch là nháp có cờ `needsReview: true` chờ người duyệt (`S3-PO-03`).
- **Responsive:** 320–1920 px không tràn ngang; 375 px một cột; ≥ 1024 px hai cột như prototype.

### 4.2 CMS

- **Login:** 2 bước (password → TOTP 6 số, `inputmode="numeric"`, `autocomplete="one-time-code"`); màn đăng ký TOTP ở P1 hiển thị **secret dạng text (nhóm 4 ký tự) + liên kết `otpauth://`** — không QR vì chưa có thư viện QR trong ma trận đã duyệt (thêm qua cập nhật 03a nếu PO/UX yêu cầu); lỗi chung chung; thông báo throttle có thời gian chờ.
- **Inbox F01 (`/leads?form=F01`):** KPI theo trạng thái; bộ lọc (trạng thái, người xử lý, khoảng ngày, ô tìm kiếm); bảng semantic `<table>` cột: Mã, Người liên hệ, SĐT, Doanh nghiệp, Trạng thái (badge), Người xử lý, Ngày nhận (ICT); phân trang offset; trạng thái rỗng/đang tải/lỗi; URL giữ bộ lọc (query params).
- **Chi tiết (drawer Radix Dialog hoặc route `/leads/:id`):** toàn bộ trường F01 nhãn tiếng Việt, consent version + thời điểm, nguồn + ngôn ngữ; điều khiển: trạng thái (chỉ hiện chuyển hợp lệ), người xử lý, ghi chú (bắt buộc khi đóng/mở lại), lý do đóng; lịch sử dạng timeline; xung đột `412` → hộp thoại "Tải lại bản mới".
- Visual: CSS CMS Live (`admin-demo*.css`) + Radix không style riêng ngoài token; tiếng Việt; bàn phím đầy đủ, focus visible, Escape đóng drawer.

## 5. Tasks

| Task | Scope | Exclusions | Dependencies | Allowed paths | Deliverables | Acceptance | Test plan | Evidence | Agent |
|---|---|---|---|---|---|---|---|---|---|
| **P1-01 UI/UX design** | Spec + trạng thái trực quan §4: wireframe chú thích (Markdown + PNG từ HTML tĩnh dùng CSS Live), bảng nhãn 5 ngôn ngữ (vi chuẩn, 4 bản nháp), checklist a11y, golden kỳ vọng cho 4 viewport | Không code app | P0-06 | `docs/design/p1/**` | Spec, PNG trạng thái, `labels.f01.json` | Mọi trường/trạng thái §4 có hình; đối chiếu golden Live: không đổi token/typography; PO-facing tóm tắt khác biệt (consent, honeypot) | Review chéo P1-03, P1-07 | SHA, ảnh | UI/UX Design Agent (Gemini Pro / Claude Sonnet) |
| **P1-02 Backend F01 intake** | Migration `lead*` §3, `leads` module: `F01Policy` (normalize/validate), `LeadIntakeService` (TX, ON CONFLICT, reference code), `PublicFormController`, Bucket4j filter (IP thật, miễn mạng nội bộ), honeypot, audit `LEAD_CREATED`, seed-dev 12 lead | Không CMS API, không F02–F06 | P0 exit | `apps/backend/src/main/java/com/minhduc/web/leads/**` trừ `leads/internal/web/cms/**` và `leads/internal/application/inbox/**`; `apps/backend/src/main/resources/db/migration/V*__leads_*.sql`; `db/seed-dev/V*__leads_*.sql`; test tương ứng | Endpoint `submitF01` | Đúng contract (harness `ContractConformanceTest` của P0-10 xanh cho `submitF01`); 16 luồng cùng key → 1 lead; payload khác → 409; consent false → 422; test vector chung pass; log không PII; 31 POST/10 phút từ một IP → 429 | JUnit + Testcontainers; MockMvc; concurrency test | SHA, log test | Backend Agent A (Codex / Claude Opus) |
| **P1-03 Astro F01 page + island** | Route `/services/labor-supply` + 4 locale (prerender), `FormF01Island.tsx` (`client:visible`), gọi `@minhduc/api-client`, Idempotency-Key `crypto.randomUUID()` theo lần gửi, trạng thái §4.1, i18n 5 ngôn ngữ | Không header/menu đầy đủ (dùng khung tối thiểu từ CSS Live), không modal toàn site (P2) | P0 exit; P1-01 (spec); contract P0-07 | `apps/public-web/src/pages/**/services/labor-supply*`, `apps/public-web/src/pages/**/privacy-policy*`, `apps/public-web/src/islands/FormF01Island*`, `apps/public-web/src/components/forms/**`, `apps/public-web/src/i18n/**` | Trang + island + test | JS island ≤ 35 KB gzip (không tính React runtime dùng chung); axe 0 serious/critical; Playwright: gửi thành công hiển thị `referenceCode`, lỗi trường hiển thị đúng, 503 giữ dữ liệu; visual so spec P1-01 ≤ ngưỡng | Vitest (island), Playwright (P1-08 dùng lại) | SHA, báo cáo bundle, ảnh 4 viewport × 5 locale | Frontend Agent A |
| **P1-04 Backend identity** | Migration `admin_account`, `login_throttle`, Spring Session; `identity/internal/web/CmsSecurityConfig.java` (`@Order(2)` cho `/api/v1/cms/**`, session sau password, `csrf.spa()`, Origin allowlist, cookie theo profile, timeout tuyệt đối 8 giờ), `SessionController`, `TotpService` (RFC 6238 + test vector Appendix B), AES-GCM secret, throttle, `AdminDirectoryApi` (cho `leads`), `listAdmins`, seed-dev admin, lệnh `--mdv.bootstrap-admin` (khung, chỉ chạy khi bảng rỗng), tài liệu `apps/backend/docs/bootstrap-admin.md` | Không OIDC, không recovery codes (trước staging) | P0 exit | `apps/backend/src/main/java/com/minhduc/web/identity/**`, `db/migration/V*__identity_*.sql`, `db/seed-dev/V*__identity_*.sql`, `apps/backend/docs/bootstrap-admin.md`, test tương ứng | 7 operation session/admin | Không hàng `spring_session` sau `GET /cms/session` ẩn danh; mutation thiếu token → 403; Origin sai → 403; profile `prod` cookie `__Host-mdv_admin; Secure; HttpOnly; SameSite=Strict`; đổi session id sau password và sau MFA; 5 lần sai → 429 cho cặp (username, IP), IP khác vẫn đăng nhập được; mã TOTP dùng lại cùng bước bị từ chối; `rg -i password db/migration` không có credential | JUnit + `spring-security-test` + Testcontainers | SHA, log | Backend Agent B (Codex / Claude Opus) |
| **P1-05 CMS login & MFA UI** | Màn login, MFA, enrollment (secret dạng text + liên kết `otpauth://`, không QR), route guard theo `SessionState`, logout, xử lý 401 toàn cục → về login | Không quản trị tài khoản | P0 exit; P1-01; contract | `apps/cms/src/features/auth/**` (route đã được P0-03 đăng ký) | UI + test | Đăng nhập E2E bằng admin seed-dev + TOTP tính từ secret tổng hợp; bàn phím đầy đủ; axe sạch | Vitest + RTL; Playwright (P1-08) | SHA, ảnh | Frontend Agent B |
| **P1-06 Backend CMS leads API** | `LeadInboxService` (list/filter/count, detail + audit `LEAD_VIEWED`, update theo transition map, note, history), `CmsLeadController`, ETag/If-Match | Không export, không dedupe | P1-02 (entity), P1-04 (security) | `apps/backend/src/main/java/com/minhduc/web/leads/internal/web/cms/**`, `…/leads/internal/application/inbox/**`, test tương ứng; yêu cầu thay đổi entity → gửi P1-02 | 4 operation leads | Bảng chuyển trạng thái test tham số hóa; thiếu If-Match → 428; lệch → 412; đóng thiếu note → 422; tìm theo SĐT chuẩn hóa từng phần; mọi response `private, no-store`; danh sách ≤ 100 | JUnit + Testcontainers + MockMvc | SHA, log | Backend Agent A (sau P1-02) |
| **P1-07 CMS inbox UI** | Danh sách, bộ lọc, KPI, chi tiết, cập nhật, lịch sử, xử lý 412 (§4.2) | Không CSV export | P1-01; P1-05 (shell auth); contract | `apps/cms/src/features/leads/**` | UI + test | Luồng NEW → IN_PROGRESS → CLOSED → mở lại trên dữ liệu seed; URL giữ bộ lọc; axe sạch; 375 px dùng được | Vitest + RTL; Playwright (P1-08) | SHA, ảnh | Frontend Agent B |
| **P1-08 QA: E2E, a11y, contract, visual** | Playwright `f01-slice.spec.ts` (gửi F01 → đăng nhập CMS + TOTP → thấy lead mới → xử lý → đóng), axe trên 3 trang, `ContractConformanceTest` toàn bộ P1, visual 4 viewport × (vi, en) so P1-01, kiểm 5 locale trang F01, báo cáo QA độc lập | Không sửa code app (báo lỗi về owner) | P1-02..07 | `tests/e2e/specs/p1/**`, `apps/backend/src/test/java/com/minhduc/web/contract/**` (mở rộng harness P0-10), `docs/qa/p1/**` | Spec + báo cáo | E2E xanh trên chromium + webkit + firefox; 0 axe serious/critical; contract diff 0; báo cáo liệt kê PASS/FAIL/NOT_RUN trung thực | CI job `e2e` | Link run, báo cáo | QA Agent (độc lập với tác giả) |
| **P1-09 Preview = staging (có điều kiện)** | `compose.prod.yaml` (override staging), `deploy-preview.yml` (SSH, image digest, môi trường GitHub được bảo vệ), Basic Auth, diagnostic bar (`/api/v1/public/meta`), `noindex` | Không Live | `S3-PO-09` + P1-08 | `infra/compose/compose.prod.yaml`, `infra/caddy/**` (staging), `.github/workflows/deploy-preview.yml` | Preview URL | Preview hiển thị F01 → inbox từ một commit; `source_sha` + digest khớp; `/internal/*`, `/actuator/*` → 404 từ ngoài; `nmap` chỉ 22/80/443 | Smoke từ ngoài | URL, revision, digest | DevOps Agent; nếu chưa có `S3-PO-09` → ghi `BLOCKED_PREVIEW_CONFIG` |

## 6. Exit criteria Wave P1

- [ ] Toàn bộ P1-01..P1-08 có PR, remote SHA, CI xanh trên commit tích hợp; báo cáo QA độc lập (P1-08).
- [ ] Không dữ liệu thật; seed chỉ `example.com`/`DEMO-`/`+8490000000x`.
- [ ] Bảo toàn nhận diện Live: visual diff trang F01 so golden/spec trong ngưỡng; không tệp HR2B mirror.
- [ ] Preview evidence (P1-09) **hoặc** `BLOCKED_PREVIEW_CONFIG` minh bạch kèm Playwright report/video từ CI.
- [ ] Danh sách giả định (`DEFAULT` trong [04a](./04a-critical-flows.md)) được nêu lại cho PO xác nhận trước staging có tài khoản thật, gồm các **thay đổi hành vi so với prototype**: F01 nhận số cố định; thêm consent bắt buộc; bỏ link `/admin-demo` ở màn thành công; bỏ CSV export trong inbox; bỏ tên người xử lý giả (dùng tài khoản ADMIN thật).
