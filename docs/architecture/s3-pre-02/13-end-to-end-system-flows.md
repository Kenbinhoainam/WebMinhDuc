# 13 — End-to-End System Flows (14 Core Sequences)

**Document ID:** `S3-PRE-02-13`  
**Status:** Architecture Blueprint (Pre-Implementation Gate — `NOT APPROVED PRODUCTION BASELINE`)  
**Scope Owner:** A06 (Database & API Architecture) & A08 (Security & Integration Architecture)  
**Target Stack:** Astro `7.4.14` + React `19` Islands · React `19` + Vite `8` CMS · Spring Boot `4.2.0` · PostgreSQL `18.7` · ClamAV · Google Sheets API  

---

## 1. Purpose

Tài liệu này mô tả chi tiết **14 luồng hệ thống đầu-cuối (End-to-End System Flows)** của nền tảng **MinhDucWeb**, liên kết chặt chẽ giao diện người dùng (Public Web / CMS), Reverse Proxy (Caddy), tầng API OpenAPI `3.1.1` (Spring Boot), tầng lưu trữ ACID (PostgreSQL `18.7`), xử lý tệp/ClamAV, và tích hợp bất đồng bộ (Transactional Outbox, Astro Purge, Google Sheets 6 tab).

Mỗi luồng đều cung cấp **Mermaid `sequenceDiagram`** chuẩn hóa và bảng phân tích đầy đủ **11 tiêu chí kỹ thuật** (`Actor`, `Happy Path`, `Alternative Path`, `Failure Path`, `Validation`, `Authorization`, `Transaction Boundary`, `Data Changes`, `Error Handling`, `Retry Behavior`, `Acceptance Criteria`) để đội phát triển và QA dùng làm hợp đồng triển khai và kiểm thử tích hợp.

---

## 2. Scope

### 2.1 Trong phạm vi
Bao phủ trọn vẹn 14 luồng nghiệp vụ và vận hành lõi:
1. Doanh nghiệp gửi `F01`
2. Ứng viên gửi `F03`
3. `ADMIN` đăng nhập CMS (Session + MFA + CSRF rotation)
4. `ADMIN` tạo và chỉnh sửa nội dung (`If-Match` conflict check)
5. `Draft → Preview → Publish`
6. Public Website cập nhật sau Publish (`Outbox → Astro Purge → SSR Refresh`)
7. Job Expiration (đóng tin tự động/thủ công + chặn `F03` đồng thời)
8. Duplicate Application Review (nhóm trùng `F03` + khóa thứ tự khi gộp)
9. Google Sheets Export (`Preflight → Snapshot → 6-Tab Write → Reconciliation`)
10. Google Sheets Retry & Reconciliation (lỗi một phần/timeout → cảnh báo `ADMIN` → manual retry)
11. File Upload (`F04`/`F06` Quarantine → Magic-Byte → Sync ClamAV → Commit)
12. Private File Access (`ADMIN` auth + `no-store` + audited stream)
13. Translation Workflow (`vi` source → bản dịch nháp → duyệt → xuất bản / fallback `vi`)
14. Media Processing (tải ảnh biên tập → quét virus → duyệt quyền → tạo WebP → gắn slot)

### 2.2 Ngoài phạm vi
- Luồng mock in-memory của prototype (`src/demo-submissions.ts`, `src/cms-demo-store.ts`).
- Các luồng mở rộng chưa duyệt phạm vi thương mại (`AC-25`, `AC-26`, `AC-27`).

---

## 3. Current State

Trong prototype hiện tại trên nhánh `main`:
- Toàn bộ 14 luồng trên hoặc chưa tồn tại (đăng nhập CMS, MFA, Outbox, ClamAV, Private File Access, Google Sheets 6 tab, Astro cache purge), hoặc chỉ được giả lập cục bộ trong bộ nhớ trình duyệt (`createDemoSubmission` trong [`src/demo-submissions.ts`](../../../src/demo-submissions.ts) và `publishEntity` trong [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts)).
- Không có ranh giới transaction DB, không có cơ chế retry idempotent, và không có kiểm soát xung đột đồng thời giữa nhiều `ADMIN` hoặc giữa đóng job và ứng tuyển `F03`.

---

## 4. Proposed Design (14 End-to-End Flows)

---

### Flow 1 — Doanh nghiệp gửi `F01` (Business Workforce Demand)

```mermaid
sequenceDiagram
    autonumber
    actor B2B as "Doanh nghiệp (Public Island)"
    participant Proxy as "Caddy Proxy"
    participant API as "Spring Boot API"
    participant DB as "PostgreSQL 18.7"

    B2B->>B2B: "Sinh Idempotency-Key (UUIDv4) & validate client"
    B2B->>Proxy: "POST /api/v1/public/forms/F01/submissions + Idempotency-Key"
    Proxy->>API: "Forward (Rate Limit & Bot Port Check)"
    API->>DB: "BEGIN TX - Check lead_intake_key(F01, key_hash)"
    alt "Key đã tồn tại & payload_sha256 khớp"
        DB-->>API: "Return response_snapshot"
        API-->>B2B: "201 Created (Idempotency-Replayed: true)"
    else "Key mới"
        API->>DB: "INSERT lead + lead_private_data + lead_intake_key + audit_event"
        DB-->>API: "COMMIT TX"
        API-->>B2B: "201 Created (MDV-F01-..., Idempotency-Replayed: false)"
    end
```

1. **Actor:** Khách hàng doanh nghiệp (B2B) thao tác ẩn danh trên Public React Island (`minhducvina.vn`).
2. **Happy Path:** Client gửi `POST /api/v1/public/forms/F01/submissions` với 4 trường bắt buộc (`contactName`, `phone`, `location`, `notes`) và tối đa 6 trường tùy chọn (`companyName`, `email`, `position`, `quantity`, `shift`, `requiredDate`) kèm `Idempotency-Key`; API kiểm tra hợp lệ, ghi `lead`, `lead_private_data`, `lead_intake_key`, `audit_event`, trả `201` kèm `referenceCode`.
3. **Alternative Path:** Doanh nghiệp xuất phát từ trang dịch vụ truyền thêm `serviceCode` tùy chọn; hoặc gửi lại đúng `Idempotency-Key` + payload sau rớt mạng nhận `201` với `Idempotency-Replayed: true`.
4. **Failure Path:** Thiếu trường bắt buộc, số lượng `< 1`, sai định dạng SĐT VN, hoặc Bot check thất bại → trả `422`; tái sử dụng `Idempotency-Key` cho payload khác → `409 Conflict`.
5. **Validation:** Kiểm SĐT VN (`0|\+?84` + `[35789]` + 8 số), email tùy chọn, `quantity >= 1`, độ dài chuỗi, và xác minh Bot (`BotVerificationPort`).
6. **Authorization:** Anonymous public (`PermitAll`), không cấp session cookie; bị chặn nếu vượt rate limit Caddy/Bucket4j.
7. **Transaction Boundary:** Một ACID `@Transactional` bao trùm `lead_intake_key`, `lead`, `lead_private_data`, `lead_status_history` (`NEW`), và `audit_event`.
8. **Data Changes:** `+1 lead` (`form_code='F01'`), `+1 lead_private_data`, `+1 lead_intake_key`, `+1 lead_status_history`, `+1 audit_event` (không PII).
9. **Error Handling:** Chuẩn RFC 9457 (`application/problem+json`) kèm `fieldErrors` để Island focus đúng trường lỗi.
10. **Retry Behavior:** An toàn retry 100% khi giữ nguyên `Idempotency-Key` (mạng lỗi/503). Sửa form sẽ sinh key mới.
11. **Acceptance Criteria:** `D-05`, `AC-07`, `AC-08`, `AC-09`, `MDV2-FRM-001`.

---

### Flow 2 — Ứng viên gửi `F03` (Job Application)

```mermaid
sequenceDiagram
    autonumber
    actor Cand as "Ứng viên (Public Island)"
    participant API as "Spring Boot API"
    participant DB as "PostgreSQL 18.7"

    Cand->>API: "POST /api/v1/public/forms/F03/jobs/{jobId}/submissions + Idempotency-Key"
    API->>DB: "BEGIN TX - INSERT lead_intake_key(F03, key_hash, IN_PROGRESS, lead_id=NULL) ON CONFLICT DO NOTHING"
    alt "Key đã COMMITTED trước đó"
        DB-->>API: "Return cached receipt"
        API-->>Cand: "201 Created (Idempotency-Replayed: true)"
    else "Key mới (IN_PROGRESS)"
        API->>DB: "SELECT id, status, expires_at FROM job WHERE id = :jobId FOR UPDATE"
        alt "Job CLOSED hoặc expires_at <= NOW()"
            DB-->>API: "ROLLBACK TX"
            API-->>Cand: "422 Unprocessable Entity (JOB_CLOSED)"
        else "Job ACTIVE"
            API->>DB: "UPSERT lead_f03_duplicate_group(job_id, phone_hmac) -> submission_count"
            API->>DB: "If submission_count == 1 -> ELIGIBLE; If >= 2 -> PENDING_REVIEW & BLOCKED_DUPLICATE"
            API->>DB: "INSERT lead + lead_private_data + UPDATE lead_intake_key(COMMITTED, lead_id)"
            DB-->>API: "COMMIT TX"
            API-->>Cand: "201 Created (MDV-F03-...)"
        end
    end
```

1. **Actor:** Ứng viên công nhân/lao động (B2C) nộp đơn từ trang chi tiết việc làm (`/jobs/{slug}`).
2. **Happy Path:** Client gửi `name`, `phone` vào `jobId` gắn sẵn từ trang việc làm; server ghi trước `lead_intake_key` (`intake_status = 'IN_PROGRESS'`, `lead_id = NULL`) rồi khóa hàng `job`, thấy `ACTIVE` và còn hạn, chuẩn hóa SĐT về E.164 `+84` tính `phone_hmac`, `UPSERT` `lead_f03_duplicate_group` (`submission_count = 1` → giữ `NO_DUPLICATE` và `lead.export_eligibility = 'ELIGIBLE'`), lưu hồ sơ, cập nhật `lead_intake_key` thành `COMMITTED`, trả `201`.
3. **Alternative Path:** Ứng viên gửi lại do mất mạng (`Idempotency-Key` cũ) ngay cả khi tin tuyển dụng vừa đóng sau thời điểm commit ban đầu → trả `201` replay theo `AC-08`.
4. **Failure Path:** Tin tuyển dụng không tồn tại (`404`), đã `CLOSED` hoặc `expires_at <= NOW()` (`422 JOB_CLOSED`), hoặc sai SĐT (`422`).
5. **Validation:** Chỉ yêu cầu `name`, `phone` và `jobId` hợp lệ (tuyệt đối không đòi CV bắt buộc theo `MDV2-FRM-003`).
6. **Authorization:** Anonymous public + rate limit + Bot check.
7. **Transaction Boundary:** Ghi `lead_intake_key` (`IN_PROGRESS`, `lead_id = NULL` hoặc kèm `pg_advisory_xact_lock`) trước khi khóa `job` (`FOR UPDATE`), sau đó upsert `lead_f03_duplicate_group` và ghi `lead`, `lead_private_data`, cập nhật `lead_intake_key` (`COMMITTED`) trong 1 ACID transaction.
8. **Data Changes:** `+1 lead` (`form_code='F03'`, `job_id`), `+1 lead_private_data`, upsert `lead_f03_duplicate_group`: lần đầu `submission_count = 1` giữ `NO_DUPLICATE` và `ELIGIBLE`; chỉ khi `submission_count >= 2` mới chuyển nhóm sang `PENDING_REVIEW` và đánh dấu hồi tố các hồ sơ chưa xuất trong nhóm là `export_eligibility='BLOCKED_DUPLICATE'`.
9. **Error Handling:** `422 JOB_CLOSED` hiển thị thông báo rõ ràng kèm gợi ý quay lại danh sách việc làm đang mở.
10. **Retry Behavior:** Idempotent theo `Idempotency-Key`; lỗi `422 JOB_CLOSED` không retry.
11. **Acceptance Criteria:** `D-04`, `AC-06`, `AC-07`, `AC-08`, `AC-12`, `MDV2-FRM-003`.

---

### Flow 3 — `ADMIN` đăng nhập CMS (Session + MFA + CSRF Rotation)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "ADMIN Browser (CMS SPA)"
    participant Caddy as "Caddy Proxy"
    participant API as "Spring Security API"
    participant DB as "PostgreSQL (SPRING_SESSION)"

    Admin->>API: "GET /api/v1/cms/session (Stateless CookieCsrfTokenRepository)"
    API-->>Admin: "200 Anonymous + Stateless CSRF Cookie (Zero SPRING_SESSION row)"
    Admin->>Caddy: "POST /api/v1/cms/session (Origin + Sec-Fetch-Site + X-CSRF-TOKEN + user/pass)"
    Caddy->>API: "Forward Same-Origin"
    API->>API: "Verify Argon2id password_hash"
    API->>DB: "Create PRE_AUTH_MFA Session + Rotate SessionID & CSRF"
    API-->>Admin: "200 MFA_REQUIRED + Set-Cookie __Host-mdv_admin + new CSRF"
    Admin->>API: "POST /api/v1/cms/session/mfa (Cookie + X-CSRF-TOKEN + TOTP)"
    API->>API: "Verify TOTP RFC 6238"
    API->>DB: "Upgrade to ADMIN_AUTHENTICATED + Rotate SessionID & CSRF + audit_event"
    API-->>Admin: "200 ACTIVE + Set-Cookie __Host-mdv_admin (rotated) + new CSRF"
```

1. **Actor:** Nhân sự quản trị `ADMIN` truy cập `cms.minhducvina.vn`.
2. **Happy Path:** CMS tải trạng thái phiên + CSRF bootstrap → gửi username/password (bước 1) → nhận trạng thái `MFA_REQUIRED` + `challengeId` → nhập mã TOTP 6 số (bước 2) → xoay vòng Session ID & CSRF lần 2 → vào bảng điều khiển CMS.
3. **Alternative Path:** Nếu PO phê duyệt External OIDC IdP có sẵn MFA, bước 1–2 thay bằng Authorization Code + PKCE callback ở backend rồi vẫn cấp cookie `__Host-mdv_admin` trong `SPRING_SESSION`.
4. **Failure Path:** Sai mật khẩu hoặc sai TOTP quá 5 lần → `401`/`429` và khóa tạm tài khoản; thiếu `X-CSRF-TOKEN` hoặc sai `Origin` → `403`.
5. **Validation:** Password tối thiểu 12 ký tự, mã TOTP 6 chữ số, kiểm tra `challengeId` còn hạn (`5 phút`) và dùng một lần.
6. **Authorization:** Trạng thái `PRE_AUTH_MFA` chỉ gọi được `/cms/session/mfa` và `DELETE /cms/session`; mọi API CMS khác đều trả `403`.
7. **Transaction Boundary:** Lưu/cập nhật `SPRING_SESSION` + `audit_event` (ghi nhận `LOGIN_SUCCESS` / `LOGIN_FAILED`, không ghi password/TOTP).
8. **Data Changes:** Tạo/cập nhật bản ghi trong `SPRING_SESSION`, `SPRING_SESSION_ATTRIBUTES`, và `+1 audit_event`.
9. **Error Handling:** Thông báo lỗi đăng nhập chung chung (`Sai thông tin xác thực`), không tiết lộ tài khoản có tồn tại hay không.
10. **Retry Behavior:** Không tự động retry login; nếu hết hạn `challengeId`, quay lại bước 1.
11. **Acceptance Criteria:** `AC-16`, `MDV2-ADM-001`, `MDV2-SEC-01`.

---

### Flow 4 — `ADMIN` tạo và chỉnh sửa nội dung (`If-Match` Conflict Check)

```mermaid
sequenceDiagram
    autonumber
    actor AdminA as "ADMIN A (CMS)"
    actor AdminB as "ADMIN B (CMS)"
    participant API as "Spring Boot API"
    participant DB as "PostgreSQL 18.7"

    AdminA->>API: "GET /api/v1/cms/content/{id}"
    API-->>AdminA: "200 OK + ETag: v3"
    AdminB->>API: "GET /api/v1/cms/content/{id}"
    API-->>AdminB: "200 OK + ETag: v3"
    AdminA->>API: "POST /api/v1/cms/content/{id}/revisions (If-Match: v3)"
    API->>DB: "BEGIN TX - UPDATE content_item SET lock_version=4 WHERE id=:id AND lock_version=3"
    API->>DB: "INSERT content_revision (rev N+1) + UPDATE draft_revision_id + audit_event"
    DB-->>API: "COMMIT TX"
    API-->>AdminA: "201 Created + ETag: v4"
    AdminB->>API: "POST /api/v1/cms/content/{id}/revisions (If-Match: v3)"
    API->>DB: "BEGIN TX - UPDATE content_item ... WHERE lock_version=3 (0 rows)"
    DB-->>API: "ROLLBACK TX"
    API-->>AdminB: "412 Precondition Failed (VERSION_CONFLICT)"
```

1. **Actor:** Hai nhân sự `ADMIN` biên tập nội dung trên CMS.
2. **Happy Path:** `ADMIN A` tạo `content_item` (`POST /cms/content`) hoặc lưu revision nháp mới (`POST /cms/content/{id}/revisions`) kèm `If-Match: "v3"` khớp DB; hệ thống tăng `lock_version` lên `4` và trả `ETag: "v4"`.
3. **Alternative Path:** Tạo bài viết mới hoàn toàn (`POST /cms/content`) chưa cần `If-Match`, trả về `201` cùng `ETag: "v1"`.
4. **Failure Path:** `ADMIN B` lưu đè với `If-Match: "v3"` cũ → `412 Precondition Failed`; quên gửi `If-Match` → `428 Precondition Required`; dữ liệu không đạt validation (`title < 5`, trùng `slug`) → `422`.
5. **Validation:** Kiểm tra `kind`, định dạng `slug` (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), không cho đổi `slug` sau khi đã từng xuất bản, validate JSON schema của `body`, và `media_asset.scan_status = 'CLEAN'`.
6. **Authorization:** Yêu cầu session `ADMIN` đã qua MFA + `X-CSRF-TOKEN` + `Origin`.
7. **Transaction Boundary:** ACID trên `content_item` (`lock_version`), `content_revision`, `content_locale_pointer.draft_revision_id`, và `audit_event`.
8. **Data Changes:** `lock_version + 1`, `+1 content_revision` (bất biến), cập nhật `draft_revision_id`, `+1 audit_event`.
9. **Error Handling:** Khi gặp `412`, CMS giữ bản nháp cục bộ trên màn hình `ADMIN B` và hiển thị hộp thoại so sánh/tải lại phiên bản `v4` để tránh mất công soạn thảo.
10. **Retry Behavior:** Không tự retry với `If-Match` cũ; người dùng phải tải lại `ETag` mới rồi mới gửi lại.
11. **Acceptance Criteria:** `AC-10`, `MDV2-CMS-001`.

---

### Flow 5 — `Draft → Preview → Publish`

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "ADMIN (CMS)"
    participant API as "Spring Boot API"
    participant Astro as "Astro SSR (public-web)"
    participant DB as "PostgreSQL 18.7"

    Admin->>API: "POST /api/v1/cms/content/{id}/preview-token (locale=vi, revisionId)"
    API-->>Admin: "201 PreviewToken (60s single-use) + previewUrl"
    Admin->>Astro: "Open previewUrl (GET /preview/{kind}/{id}?token=...)"
    Astro->>API: "GET /internal/preview/{kind}/{id}?token=... (HMAC + consume token)"
    API->>DB: "Consume single-use token + SELECT draft revision"
    API-->>Astro: "200 CmsPreviewDto"
    Astro-->>Admin: "200 Preview HTML (Cache-Control: private no-store, X-Robots-Tag: noindex)"
    Admin->>API: "POST /api/v1/cms/content/{id}/publish (If-Match: v4, viRevisionId, approvedForeign)"
    API->>DB: "BEGIN TX - Lock content_item (v4 -> v5)"
    API->>DB: "Validate vi revision + APPROVED foreign revisions + APPROVED media rights"
    API->>DB: "Update content_locale_pointer + INSERT publication_event + INSERT outbox_event"
    DB-->>API: "COMMIT TX"
    API-->>Admin: "200 Published (publishedSeq, ETag: v5)"
```

1. **Actor:** `ADMIN` xem trước trên Astro SSR và xuất bản nội dung trên CMS.
2. **Happy Path:** `ADMIN` xin cấp token xem trước 60 giây dùng một lần qua `POST /preview-token`, mở URL xem trước trên Astro SSR (`public-web` gọi `GET /internal/preview/{kind}/{id}?token=...` kèm `noindex, nofollow` và `private, no-store`), kiểm tra bố cục xong bấm Xuất bản (`POST /publish`) kèm `If-Match`; backend kiểm tra bản `vi`, các bản dịch ngoại ngữ đã `APPROVED`, quyền media `APPROVED`, cập nhật con trỏ xuất bản, tạo `publication_event` và `outbox_event` trong một transaction.
3. **Alternative Path:** Một số ngoại ngữ chưa dịch hoặc chưa duyệt → hệ thống vẫn cho xuất bản bản `vi`, tự động đặt `is_vi_fallback = TRUE` và trỏ `published_revision_id` về bản `vi` (hoặc lưu trạng thái fallback) theo `MDV2-LNG-002`.
4. **Failure Path:** Media gắn trong bài chưa được duyệt quyền (`PO-MEDIA-01`), bản ngoại ngữ được chỉ định chưa `APPROVED`, hoặc `If-Match` không khớp → rollback và trả `422`/`412`.
5. **Validation:** Xác minh toàn bộ trường bắt buộc của bản xuất bản (SEO title/description, image alt text, media rights).
6. **Authorization:** `ADMIN` + MFA + `X-CSRF-TOKEN` + `Origin`.
7. **Transaction Boundary:** Một ACID transaction duy nhất khóa `content_item`, cập nhật `content_locale_pointer`, ghi `publication_event`, `outbox_event` (`CONTENT_PUBLISHED`), và `audit_event`.
8. **Data Changes:** `content_item.lifecycle_status='PUBLISHED'`, `lock_version + 1`, cập nhật `content_locale_pointer`, `+1 publication_event` (`published_seq`), `+1 outbox_event`.
9. **Error Handling:** Trả RFC 9457 nêu rõ danh sách locale hoặc media chưa đủ điều kiện xuất bản.
10. **Retry Behavior:** Nếu mất kết nối mạng khi bấm Publish, kiểm tra `ETag` mới; không dùng auto-retry mù quáng để tránh ghi đè quyết định mới hơn.
11. **Acceptance Criteria:** `AC-04`, `AC-10`, `PO-MEDIA-01`, `MDV2-LNG-002`.

---

### Flow 6 — Public Website cập nhật sau Publish (`Outbox → Astro Purge → SSR Refresh`)

```mermaid
sequenceDiagram
    autonumber
    participant Worker as "Outbox Worker (Spring)"
    participant DB as "PostgreSQL 18.7"
    participant Astro as "Astro 7.4.14 SSR (public-web)"
    actor User as "Public Browser"

    Worker->>DB: "Poll outbox_event WHERE status=PENDING FOR UPDATE SKIP LOCKED"
    DB-->>Worker: "Claim CONTENT_PUBLISHED (lease 60s)"
    Worker->>Astro: "POST http://public-web:4321/internal/cache/purge (X-MDV-Timestamp + HMAC)"
    Astro->>Astro: "Verify HMAC & Timestamp (<=60s) + Purge Astro SSR Cache"
    Astro-->>Worker: "200 OK"
    Worker->>DB: "UPDATE outbox_event SET status=DONE"
    User->>Astro: "GET /news/{slug} (via Caddy Pass-Through TLS)"
    Astro->>Worker: "GET /api/v1/public/content/{slug}?locale=vi (Cache miss -> fetch API)"
    Worker-->>Astro: "200 Fresh DTO (publishedSeq)"
    Astro-->>User: "200 SSR HTML + ETag + s-maxage"
```

1. **Actor:** Hệ thống nền Outbox Worker, Astro SSR Server (`public-web`) và người dùng Public.
2. **Happy Path:** Trong vòng ~1 giây sau khi Flow 5 commit, Outbox Worker lấy sự kiện `CONTENT_PUBLISHED`, ký HMAC-SHA256 gọi `POST http://public-web:4321/internal/cache/purge` qua mạng Docker nội bộ (nhắm thẳng vào cache SSR của Astro Node, trong khi Caddy chỉ làm pass-through TLS proxy); Astro xóa cache các route liên quan; lượt truy cập kế tiếp tới `/news/{slug}` nhận ngay nội dung mới từ API.
3. **Alternative Path:** Nếu trang không nằm trong cache SSR trước đó, lượt truy cập đầu tiên tự render từ API mới nhất mà không cần đợi purge.
4. **Failure Path:** Astro SSR tạm thời không phản hồi (đang deploy lại) hoặc chữ ký HMAC sai → Worker ghi lỗi, giữ `PENDING` để retry theo exponential backoff (tối đa 5 lần rồi `DEAD_LETTER` + cảnh báo `ADMIN`).
5. **Validation:** Astro kiểm tra `X-MDV-Timestamp` không lệch quá 60s và xác minh `X-MDV-Signature` theo constant-time comparison.
6. **Authorization:** `/internal/cache/purge` bị Caddy chặn `403` từ Internet; chỉ chấp nhận request nội bộ có chữ ký HMAC hợp lệ.
7. **Transaction Boundary:** Claim `outbox_event` (TX 1 ngắn) → gọi HTTP `/internal/cache/purge` (ngoài TX) → cập nhật `DONE`/`RETRY` (TX 2 ngắn).
8. **Data Changes:** `outbox_event.status` chuyển `PENDING → PROCESSING → DONE` (hoặc tăng `attempt_count`).
9. **Error Handling:** Lỗi quá 5 lần đưa vào `DEAD_LETTER` và hiển thị cảnh báo cho `ADMIN` kèm nút purge thủ công; lớp `s-maxage=300` đảm bảo cache tự làm mới chậm nhất sau 5 phút.
10. **Retry Behavior:** Exponential backoff (`10s, 30s, 2m, 10m`), an toàn tuyệt đối vì hành động purge cache là idempotent.
11. **Acceptance Criteria:** `AC-10`, `AC-01`, `AC-17`.

---

### Flow 7 — Job Expiration (Scheduled/Inline Close + Concurrent `F03` Rejection)

```mermaid
sequenceDiagram
    autonumber
    participant Cron as "Job Expiry Scheduler"
    actor Cand as "Ứng viên nộp F03 đồng thời"
    participant DB as "PostgreSQL 18.7"

    par "Thread A: Đóng tin hết hạn"
        Cron->>DB: "BEGIN TX - SELECT job WHERE status=ACTIVE AND expires_at <= NOW() FOR UPDATE SKIP LOCKED"
        Cron->>DB: "UPDATE job SET status=CLOSED, closed_at=NOW() + INSERT outbox_event(JOB_STATUS_CHANGED)"
        DB-->>Cron: "COMMIT TX (Thread A thắng)"
    and "Thread B: Ứng viên nộp F03"
        Cand->>DB: "BEGIN TX - SELECT id, status, expires_at FROM job WHERE id=:jobId FOR UPDATE"
        Note over Cand,DB: "Đợi khóa hàng của Thread A giải phóng"
        DB-->>Cand: "Nhận trạng thái status=CLOSED"
        Cand->>DB: "ROLLBACK TX"
        DB-->>Cand: "422 JOB_CLOSED"
    end
```

1. **Actor:** Tác vụ lịch hệ thống (`JobExpiryScheduler`) / `ADMIN` đóng tin thủ công, và Ứng viên nộp `F03` đồng thời.
2. **Happy Path:** Scheduler định kỳ (hoặc kiểm tra inline `expires_at <= NOW()` khi nộp `F03`) chuyển `job.status = 'CLOSED'`, phát `JOB_STATUS_CHANGED` vào `outbox_event` để purge cache trang việc làm trên Astro. Mọi request `F03` đến sau thời điểm đó bị từ chối `422 JOB_CLOSED`.
3. **Alternative Path:** Ngay cả khi cron chưa kịp chạy tới giây `expires_at`, giao dịch nộp `F03` luôn tự kiểm tra `expires_at <= NOW()` dưới khóa `FOR UPDATE` nên **vẫn từ chối tức thì** tại đúng millisecond hết hạn.
4. **Failure Path:** Nếu cả hai thread tranh chấp khóa hàng: thread nào lấy khóa trước thực hiện đúng trạng thái tại thời điểm commit; thread nộp `F03` sau luôn nhìn thấy `CLOSED` hoặc `expires_at <= NOW()`.
5. **Validation:** Kiểm tra đồng hồ máy chủ PostgreSQL `NOW()` (không tin đồng hồ trình duyệt).
6. **Authorization:** Scheduler nội bộ (`SYSTEM_WORKER`) hoặc `ADMIN` qua CMS API; `F03` là public endpoint.
7. **Transaction Boundary:** Khóa `job` (`FOR UPDATE`) + cập nhật trạng thái + ghi `outbox_event` + `audit_event` trong 1 ACID TX.
8. **Data Changes:** `job.status = 'CLOSED'`, `job.closed_at = NOW()`, `+1 outbox_event`, `+1 audit_event`.
9. **Error Handling:** Trả `422 JOB_CLOSED` chuẩn RFC 9457; trang Astro sau khi purge ẩn nút ứng tuyển và hiển thị trạng thái "Đã đóng".
10. **Retry Behavior:** Scheduler dùng `SKIP LOCKED` và chạy định kỳ mỗi phút nên tự hồi phục nếu bỏ lỡ 1 chu kỳ.
11. **Acceptance Criteria:** `AC-06`, `MDV2-JOB-002`.

---

### Flow 8 — Duplicate Application Review (`F03` Dedupe Group + Ordered Locking Merge)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "ADMIN (LeadsPanel)"
    participant API as "Spring Boot API"
    participant DB as "PostgreSQL 18.7"

    Admin->>API: "GET /api/v1/cms/leads/duplicate-groups?status=PENDING_REVIEW"
    API-->>Admin: "200 List groups (primary candidate + matched leads)"
    Admin->>API: "POST /api/v1/cms/leads/duplicate-groups/{groupId}/resolve (If-Match, primaryLeadId, action=MERGE)"
    API->>DB: "BEGIN TX - Lock duplicate_group FOR UPDATE"
    API->>DB: "SELECT * FROM lead WHERE duplicate_group_id=:groupId ORDER BY id ASC FOR UPDATE"
    Note over API,DB: "Deterministic UUID Ordering prevents deadlock"
    API->>DB: "Primary lead -> ELIGIBLE; Secondary leads -> MERGED_SKIP + merged_into_lead_id"
    API->>DB: "UPDATE group resolution_status=MERGED + INSERT lead_status_history + audit_event"
    DB-->>API: "COMMIT TX"
    API-->>Admin: "200 Group Resolved"
```

1. **Actor:** Nhân sự `ADMIN` rà soát và xử lý trùng lặp `F03` trong CMS.
2. **Happy Path:** `ADMIN` mở danh sách nhóm trùng `F03` (cùng `job_id` + `phone_hmac`), đối chiếu thông tin các hồ sơ, chọn 1 hồ sơ chính (`primaryLeadId`) và bấm Gộp (`MERGE`); hệ thống khóa nhóm và toàn bộ các dòng `lead` theo thứ tự `id ASC`, đánh dấu hồ sơ chính `ELIGIBLE`, các hồ sơ phụ `MERGED_SKIP`, cập nhật nhóm `MERGED`.
3. **Alternative Path:** `ADMIN` xác định là hai người dùng thực tế khác nhau dùng chung số máy bàn/người thân → chọn `KEEP_SEPARATE` (`resolution_status = 'KEPT_SEPARATE'`), mở khóa `export_eligibility = 'ELIGIBLE'` cho các hồ sơ được giữ.
4. **Failure Path:** Có hồ sơ mới trùng vừa được nộp vào nhóm trong lúc `ADMIN` đang xem → `ETag`/`If-Match` trên nhóm không khớp trả `412 Precondition Failed` buộc `ADMIN` tải lại danh sách đủ hồ sơ trước khi gộp.
5. **Validation:** `primaryLeadId` bắt buộc phải thuộc chính `duplicate_group_id` đó; không cho gộp hồ sơ đã `ERASED`.
6. **Authorization:** `ADMIN` + MFA + `X-CSRF-TOKEN` + `Origin`.
7. **Transaction Boundary:** ACID trên `lead_f03_duplicate_group`, các dòng `lead` trong nhóm (khóa theo `ORDER BY id ASC`), `lead_status_history`, và `audit_event`.
8. **Data Changes:** Cập nhật `lead.export_eligibility`, `lead.is_duplicate_primary`, `lead.merged_into_lead_id`, `lead_f03_duplicate_group.resolution_status`, `+N lead_status_history`, `+1 audit_event`.
9. **Error Handling:** `412` yêu cầu làm mới modal đối chiếu trùng lặp.
10. **Retry Behavior:** Không tự retry khi `412`; an toàn khi retry với `If-Match` sau lỗi mạng `503`.
11. **Acceptance Criteria:** `AC-12`, `AC-13`, `MDV2-DUP-001`.

---

### Flow 9 — Google Sheets Export (`Preflight → Snapshot → 6-Tab Write → Reconciliation`)

```mermaid
sequenceDiagram
    autonumber
    participant Trigger as "ADMIN / Daily Cron (Asia/Ho_Chi_Minh)"
    participant API as "Export Service"
    participant DB as "PostgreSQL 18.7"
    participant Sheets as "Google Sheets API (6 Tabs)"

    Trigger->>API: "Start Export Run (MANUAL or SCHEDULED)"
    API->>DB: "TX1: Check no unresolved FAILED/PARTIAL_FAILED run + Acquire Lease"
    API->>DB: "Preflight Check: count PENDING_REVIEW F03 duplicate groups (S3-PO-05)"
    API->>Sheets: "Preflight Check: verify OAuth/SA & 6 tabs F01..F06 exist"
    alt "Preflight Blocked (Active Unresolved Run / Sheets Error / Full-Batch Block)"
        API->>DB: "Mark run BLOCKED/FAILED + INSERT ADMIN_ALERT"
        API-->>Trigger: "422 / Alert ADMIN (No Silent Auto-Catchup)"
    else "Preflight Passed (or Per-Tab F03 Block per S3-PO-05)"
        API->>DB: "TX2: Freeze eligible leads (lead.export_eligibility ELIGIBLE -> EXPORT_IN_PROGRESS) + lead_export_item(PENDING)"
        DB-->>API: "COMMIT Snapshot"
        API->>Sheets: "Out-of-Tx: Batch Append per eligible tab"
        Sheets-->>API: "200 OK (Updated Row Ranges)"
        API->>DB: "TX3: Reconcile lead_export_item=SYNCED, lead=EXPORTED, run=COMPLETED"
        API-->>Trigger: "200 Export Summary"
    end
```

1. **Actor:** `ADMIN` (bấm xuất thủ công) hoặc Daily Cron (`Asia/Ho_Chi_Minh`).
2. **Happy Path:** `TX1` kiểm tra không có `lead_export_run` `FAILED`/`PARTIAL_FAILED` nào còn giữ `lead_export_item` chưa `SYNCED`, lấy lease độc quyền `lead_export_run` → chạy Preflight (kiểm tra kết nối Google Sheets 6 tab & nhóm trùng `F03` `PENDING_REVIEW` theo `S3-PO-05`: hỗ trợ chặn riêng tab/bản ghi `F03` hoặc chặn cả lô) → `TX2` đóng băng danh sách hồ sơ hợp lệ vào `lead_export_item` (`PENDING`) và chuyển `lead.export_eligibility` từ `ELIGIBLE` → `EXPORT_IN_PROGRESS` (gắn `active_export_run_id`) → ghi 6 tab Google Sheets ngoài transaction → `TX3` đối soát `SYNCED`, `lead = 'EXPORTED'` và chốt `COMPLETED`.
3. **Alternative Path:** Theo `S3-PO-05`, nếu còn trùng `F03` chưa duyệt và PO chọn chế độ chặn theo tab `F03`, các tab `F01`, `F02`, `F04`, `F05`, `F06` vẫn xuất bình thường trong khi hồ sơ `F03` giữ nguyên `BLOCKED_DUPLICATE`. Nếu không có hồ sơ mới nào đủ điều kiện xuất → đóng run nhanh với `total_items = 0`, `status = 'COMPLETED'`.
4. **Failure Path:** Đang có run khác giữ lease hoặc đang tồn tại run `FAILED`/`PARTIAL_FAILED` chưa xử lý xong (`409 EXPORT_RUN_UNRESOLVED`); Preflight phát hiện lỗi quyền Google Sheets hoặc toàn lô bị chặn → run chuyển `FAILED`/`BLOCKED` và thông báo `ADMIN`.
5. **Validation:** Sanitize toàn bộ ô text bắt đầu bằng `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`; kiểm tra sự hiện diện của đủ 6 tab `F01`–`F06`.
6. **Authorization:** `ADMIN` + MFA + CSRF (nếu manual) hoặc `SYSTEM_WORKER` (nếu scheduled); Service Account chỉ cấp quyền trên đúng Spreadsheet đích.
7. **Transaction Boundary:** Chia 3 transaction ngắn (TX1 lấy lease → Preflight HTTP → TX2 commit snapshot → Sheets HTTP → TX3 đối soát kết quả); không giữ khóa DB khi gọi Google API.
8. **Data Changes:** `+1 lead_export_run`, `+N lead_export_item`, cập nhật `lead.export_eligibility = 'EXPORTED'`, `+1 audit_event`.
9. **Error Handling:** Lỗi Preflight ghi rõ `failure_code` (`SHEETS_AUTH_ERROR`, `UNRESOLVED_F03_DUPLICATES`).
10. **Retry Behavior:** Tuyệt đối **không tự động chạy bù ngầm** khi scheduled run thất bại; chuyển sang Flow 10 chờ `ADMIN` xử lý.
11. **Acceptance Criteria:** `AC-14`, `MDV2-EXP-01`, `MDV2-EXP-02`.

---

### Flow 10 — Google Sheets Retry & Reconciliation (Failure → `ADMIN` Notify → Manual Retry)

```mermaid
sequenceDiagram
    autonumber
    participant API as "Export Service"
    participant DB as "PostgreSQL 18.7"
    participant Sheets as "Google Sheets API"
    actor Admin as "ADMIN (CMS)"

    Note over API,Sheets: "Giả sử Flow 9 ghi xong tab F01..F03 nhưng timeout ở F04"
    API->>DB: "TX3: Mark F01..F03 SYNCED (lead=EXPORTED), F04..F06 FAILED (lead stays EXPORT_IN_PROGRESS), run PARTIAL_FAILED"
    API->>DB: "INSERT outbox_event (ADMIN_ALERT_TRIGGERED)"
    DB-->>Admin: "CMS Alert Banner + Optional Gated Email"
    Admin->>Admin: "Kiểm tra nguyên nhân (mạng / quyền / tab) & khắc phục"
    Admin->>API: "POST /api/v1/cms/exports/runs/{runId}/retry (If-Match + CSRF)"
    API->>DB: "TX4: Acquire Lease on same runId + Load ONLY items WHERE item_status != SYNCED"
    API->>Sheets: "Check/Upsert by reference_code for remaining F04..F06 items"
    Sheets-->>API: "200 OK"
    API->>DB: "TX5: Update remaining items SYNCED -> lead=EXPORTED -> run COMPLETED + audit_event"
    API-->>Admin: "200 Run Reconciled & Completed"
```

1. **Actor:** `ADMIN` và Export Service.
2. **Happy Path:** Run trước bị `PARTIAL_FAILED` do rớt mạng ở tab `F04`; các tab `F01`–`F03` đã được ghi nhận `SYNCED`. `ADMIN` nhận cảnh báo, kiểm tra, rồi bấm **Thử lại thủ công** trên chính `runId` đó; hệ thống chỉ đọc lại các `lead_export_item` có trạng thái `FAILED`/`PENDING`, đối chiếu `reference_code` trên Sheets (tránh nhân đôi nếu Google đã nhận request trước khi timeout) rồi ghi tiếp và chốt `COMPLETED`.
3. **Alternative Path:** Nếu lỗi từ Preflight (`total_items = 0`, chưa kịp đóng băng snapshot), nút Retry thực hiện lại Preflight và tạo snapshot mới cho run đó.
4. **Failure Path:** Lần manual retry vẫn gặp lỗi Google API → giữ nguyên các mục đã `SYNCED`, giữ trạng thái `PARTIAL_FAILED` và ghi `error_code` mới nhất để `ADMIN` xử lý tiếp.
5. **Validation:** Chỉ cho phép retry trên `run` ở trạng thái `FAILED` hoặc `PARTIAL_FAILED`; kiểm tra `lease_expires_at` tránh 2 `ADMIN` bấm retry cùng lúc.
6. **Authorization:** `ADMIN` + MFA + `X-CSRF-TOKEN` + `Origin`.
7. **Transaction Boundary:** TX4 kiểm tra & gia hạn lease; Sheets API chạy ngoài TX; TX5 cập nhật trạng thái từng item và run.
8. **Data Changes:** Cập nhật `lead_export_item.item_status` (`FAILED → SYNCED`), `lead_export_run.status` (`PARTIAL_FAILED → COMPLETED`), cập nhật `lead.export_eligibility = 'EXPORTED'`, `+1 audit_event`.
9. **Error Handling:** Mọi lỗi item đều lưu `error_code` ngắn gọn (không lưu token Google) để hiển thị rõ tab/dòng bị kẹt.
10. **Retry Behavior:** Manual-only theo yêu cầu `MDV2-EXP-02`; idempotent theo `reference_code` của từng `lead_export_item`.
11. **Acceptance Criteria:** `AC-14`, `MDV2-EXP-02`.

---

### Flow 11 — File Upload (`F04` / `F06` Quarantine → Magic-Byte → Sync AV Scan → Commit)

```mermaid
sequenceDiagram
    autonumber
    actor User as "Ứng viên F04 / Học viên F06"
    participant API as "Spring Boot API"
    participant Tika as "Apache Tika"
    participant Quar as "Quarantine FS"
    participant Clam as "ClamAV (clamd)"
    participant DB as "PostgreSQL 18.7"
    participant Priv as "Private Storage"

    User->>API: "POST /public/forms/F04|F06/submissions (multipart + Idempotency-Key)"
    API->>API: "Check count<=3, each<=5MB, total<=15MB (else 413)"
    API->>Tika: "Detect magic-byte MIME per file"
    alt "Sai định dạng thực tế"
        API-->>User: "415 / 422 UNSUPPORTED_FILE_TYPE"
    end
    API->>Quar: "Stream to UUIDv7 temp files"
    API->>Clam: "Sync INSTREAM Scan"
    alt "Nhiễm mã độc"
        API->>Quar: "Delete temp files"
        API-->>User: "422 MALWARE_DETECTED"
    else "ClamAV timeout / down"
        API->>Quar: "Delete temp files"
        API-->>User: "503 SCANNER_UNAVAILABLE (Retryable with same key)"
    else "Sạch (CLEAN)"
        API->>DB: "BEGIN TX - Verify Idempotency + INSERT lead + lead_private_data + lead_attachment"
        API->>Priv: "ATOMIC_MOVE UUIDv7 files quarantine/ -> private-storage/ (same POSIX mount, before COMMIT)"
        alt "ATOMIC_MOVE OK"
            API->>DB: "COMMIT TX"
            API-->>User: "201 Created (Receipt)"
        else "Move Error"
            API->>DB: "ROLLBACK TX + Cleanup quarantine/"
            API-->>User: "503 Storage Error (Retryable)"
        end
    end
```

1. **Actor:** Ứng viên nội bộ (`F04`) hoặc người nộp hồ sơ tuyển sinh (`F06`).
2. **Happy Path:** Người dùng gửi multipart gồm `payload` JSON và 1–3 tệp (`JPG/JPEG/PNG/PDF/DOC/DOCX`). Server stream qua `spring.servlet.multipart.location` (trỏ **cùng POSIX mount** `/var/lib/mdv/` với `quarantine/` và `private-storage/`), kiểm tra giới hạn byte, xác minh magic-byte bằng Apache Tika, lưu vào `quarantine/`, quét virus đồng bộ qua `clamd`, sau đó mở transaction ghi DB, thực hiện `ATOMIC_MOVE` từ `quarantine/` sang `private-storage/` **trước khi `COMMIT`**, rồi trả `201`.
3. **Alternative Path:** Người dùng không đính kèm tệp nào (tất cả tệp đều tùy chọn ở `F04`/`F06`) → bỏ qua bước Quarantine/ClamAV, xử lý như form JSON thuần.
4. **Failure Path:** Quá 3 tệp / `>5,000,000` bytes / `>15,000,000` bytes (`413`); file giả đuôi (`415`/`422`); phát hiện mã độc (`422`); `clamd` quá tải/tạm ngưng (`503`). Nếu `ATOMIC_MOVE` hoặc `COMMIT` gặp lỗi, rollback TX DB và dọn tệp tạm (hoặc xóa tệp vừa chuyển trong `finally`).
5. **Validation:** Kiểm tra kép phần mở rộng + MIME + magic bytes Tika; đặt tên tệp lưu trữ bằng `UUIDv7` (cấm dùng tên gốc trên đường dẫn đĩa).
6. **Authorization:** Anonymous public + rate limit + Bot check.
7. **Transaction Boundary:** Toàn bộ I/O đọc stream và quét ClamAV chạy **trước và ngoài** DB transaction; chỉ khi tất cả tệp `CLEAN` mới mở ACID TX ghi `lead`, `lead_private_data`, `lead_attachment`, `lead_intake_key`.
8. **Data Changes:** `+1 lead`, `+1 lead_private_data`, `+K lead_attachment` (`K <= 3`, lưu `sha256_hex`, `storage_key`, `scan_status='CLEAN'`), `+K` tệp vật lý trong Private Storage.
9. **Error Handling:** Mọi nhánh lỗi (`413`, `415`, `422`, `503`) đều phải dọn sạch tệp tạm trong khối `finally` để không rò rỉ rác trong Quarantine.
10. **Retry Behavior:** Khi nhận `503` do `clamd` tạm ngưng, client giữ nguyên `Idempotency-Key` để thử lại an toàn.
11. **Acceptance Criteria:** `AC-07`, `AC-15`, `AC-16`, `MDV2-FRM-007`.

---

### Flow 12 — Private File Access (`ADMIN` Auth + `no-store` + Audited Stream)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "ADMIN Browser (CMS)"
    participant API as "Spring Boot API"
    participant DB as "PostgreSQL 18.7"
    participant Priv as "Private Storage"

    Admin->>API: "GET /api/v1/cms/leads/{leadId}/attachments/{attId} (Cookie __Host-mdv_admin)"
    API->>DB: "Validate SPRING_SESSION (ADMIN_AUTHENTICATED)"
    alt "Chưa đăng nhập / Hết hạn / Chưa MFA"
        API-->>Admin: "401 Unauthorized / 403 Forbidden"
    else "Hợp lệ"
        API->>DB: "SELECT lead_attachment WHERE id=:attId AND lead_id=:leadId"
        API->>DB: "INSERT audit_event (action=ATTACHMENT_DOWNLOADED, resource_id=:attId)"
        API->>Priv: "Open read stream via storage_key & verify non-erased"
        API-->>Admin: "200 OK (Content-Disposition: attachment, nosniff, private no-store)"
    end
```

1. **Actor:** Nhân sự `ADMIN` đã xác thực MFA trên CMS.
2. **Happy Path:** `ADMIN` bấm tải tệp đính kèm trong chi tiết hồ sơ `F04`/`F06`; backend kiểm tra phiên hợp lệ, xác minh quan hệ `(leadId, attId)`, ghi bản ghi kiểm toán `audit_event`, mở luồng đọc trực tiếp từ Private Storage (không qua Caddy static serve) và stream về trình duyệt với header chống cache và chống inline execution.
3. **Alternative Path:** Tệp đã bị xóa theo quy trình retention/yêu cầu xóa PII (`lead.export_eligibility = 'ERASED'`) → trả `410 Gone` hoặc `404` và ghi nhận `audit_event`.
4. **Failure Path:** Truy cập không có cookie `__Host-mdv_admin` hợp lệ → `401`; tệp vật lý bị thất lạc/hỏng checksum → ghi log cảnh báo hệ thống và trả `500`/`404` theo RFC 9457.
5. **Validation:** Kiểm tra định dạng `UUIDv7` của `leadId` và `attId`, không nhận đường dẫn tệp từ URL.
6. **Authorization:** Bắt buộc `ADMIN_AUTHENTICATED` (đã qua MFA); không có public signed URL.
7. **Transaction Boundary:** Transaction ngắn ghi nhận `audit_event` trước/cùng lúc bắt đầu stream file (không giữ transaction trong suốt quá trình truyền byte tải xuống).
8. **Data Changes:** `+1 audit_event` (`actor_id`, `action='ATTACHMENT_DOWNLOADED'`, `resource_id=attId`, `trace_id`, không ghi tên ứng viên).
9. **Error Handling:** Luôn gắn `Content-Disposition: attachment; filename="..."` (đã sanitize ASCII/RFC 5987), `X-Content-Type-Options: nosniff`, và `Cache-Control: private, no-store` để trình duyệt không lưu cache hay chạy script trong SVG/HTML/PDF.
10. **Retry Behavior:** HTTP GET idempotent, hỗ trợ tải lại bình thường khi còn phiên.
11. **Acceptance Criteria:** `AC-16`, `MDV2-SEC-01`.

---

### Flow 13 — Translation Workflow (`vi` Source → Draft Translation → Approval → Publish / Fallback)

```mermaid
sequenceDiagram
    autonumber
    actor Editor as "ADMIN Biên tập / Duyệt dịch"
    participant API as "Spring Boot API"
    participant DB as "PostgreSQL 18.7"

    Editor->>API: "POST /api/v1/cms/content/{id}/revisions (locale=en, sourceViRevisionId, If-Match)"
    API->>DB: "Validate sourceViRevisionId belongs to same content_item & locale=vi"
    API->>DB: "INSERT content_revision (approval_status=PENDING_REVIEW) + lock_version+1"
    API-->>Editor: "201 Revision Draft Created (ETag updated)"
    Editor->>API: "POST /api/v1/cms/content/{id}/revisions/{revId}/approval (If-Match, decision=APPROVED)"
    API->>DB: "Check sourceViRevisionId == current VI draft/published + UPDATE approval_status=APPROVED"
    API-->>Editor: "200 Approved (ETag updated)"
    Note over API,DB: "Khi Publish (Flow 5): Locale APPROVED được xuất bản; locale DRAFT/MISSING đặt is_vi_fallback=TRUE"
```

1. **Actor:** `ADMIN` biên tập nội dung và duyệt bản dịch (`en`, `zh-Hans`, `ko`, `ja`).
2. **Happy Path:** Sau khi có bản gốc `vi`, biên tập viên tạo bản dịch nháp cho ngoại ngữ (liên kết chặt với `sourceViRevisionId`), người phụ trách duyệt chuyển `approval_status = 'APPROVED'`, rồi trong bước Publish (Flow 5), các ngôn ngữ đã duyệt được công bố; ngôn ngữ chưa có/chưa duyệt tự động fallback về bản gốc `vi` kèm cờ `is_vi_fallback = true` để Astro gắn nhãn minh bạch (`lang="vi"` + thông báo trung thực).
3. **Alternative Path:** Bản gốc `vi` được chỉnh sửa thành revision mới sau khi bản `en` đã duyệt trước đó → trong cùng transaction lưu bản `vi`, backend tự động cập nhật `approval_status = 'STALE'` và `is_stale_from_vi = TRUE` cho các bản dịch ngoại ngữ đang trỏ tới `source_vi_revision_id` cũ (khớp lược đồ [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md)), hiển thị cảnh báo lệch nguồn để `ADMIN` rà soát lại.
4. **Failure Path:** Thử duyệt bản dịch khi tiêu đề/tóm tắt rỗng hoặc thiếu `sourceViRevisionId` → `422`; xung đột phiên bản → `412`.
5. **Validation:** Ngôn ngữ ngoại ngữ bắt buộc `sourceViRevisionId IS NOT NULL`; duyệt yêu cầu đầy đủ `title`, `summary`, và các section không rỗng (tương đương rule trong [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts)).
6. **Authorization:** `ADMIN` + MFA + `X-CSRF-TOKEN` + `Origin` (hỗ trợ lưu người duyệt `approved_by` để phân định trách nhiệm dù chỉ có 1 vai trò `ADMIN` theo `MDV2-ADM-001`).
7. **Transaction Boundary:** ACID trên `content_item.lock_version`, `content_revision`, `content_locale_pointer`, và `audit_event`.
8. **Data Changes:** `+1 content_revision`, cập nhật `approval_status`, `approved_by`, `approved_at`, `content_locale_pointer`, `+1 audit_event`.
9. **Error Handling:** Báo lỗi RFC 9457 rõ locale và trường thiếu khi duyệt.
10. **Retry Behavior:** An toàn retry với `If-Match` hiện hành.
11. **Acceptance Criteria:** `AC-04`, `MDV2-LNG-001`, `MDV2-LNG-002`.

---

### Flow 14 — Media Processing (Editorial Upload → AV Scan → Rights Gating → WebP Derivatives → Slot Binding)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "ADMIN (MediaPanel)"
    participant API as "Spring Boot API"
    participant Clam as "ClamAV"
    participant DB as "PostgreSQL 18.7"
    participant Worker as "Media Outbox Worker"
    participant PubFS as "Public Media Volume"

    Admin->>API: "POST /api/v1/cms/media (file + originType + usageEvidenceRef)"
    API->>API: "Tika Magic-Byte + Size + Image Bomb Dimension Check"
    API->>Clam: "Sync AV Scan"
    Clam-->>API: "CLEAN"
    API->>DB: "BEGIN TX - INSERT media_asset (usage_status=PENDING_RIGHTS) + INSERT outbox_event(MEDIA_DERIVATIVE)"
    API-->>Admin: "201 Media Created (PROCESSING_VARIANTS)"
    Worker->>DB: "Claim MEDIA_DERIVATIVE outbox_event"
    Worker->>PubFS: "Strip EXIF + Generate WebP (480, 960, 1600)"
    Worker->>DB: "UPDATE media_asset SET variants_manifest=... + outbox DONE"
    Admin->>API: "PUT /api/v1/cms/media/{mediaId}/rights (If-Match, usageStatus=APPROVED)"
    API->>DB: "UPDATE media_asset SET usage_status=APPROVED + audit_event"
    API-->>Admin: "200 Ready to Bind in Content Slots"
```

1. **Actor:** `ADMIN` quản lý thư viện media biên tập.
2. **Happy Path:** `ADMIN` tải ảnh lên kèm `originType` (`company` = ảnh thật Minh Đức, hoặc `illustration` = ảnh minh họa ý niệm AI) và tham chiếu bằng chứng bản quyền (`usageEvidenceRef`). Server kiểm tra magic-byte, kích thước, quét ClamAV đồng bộ, lưu `media_asset` (`PENDING_RIGHTS`) và xếp hàng Outbox tạo biến thể WebP (`480`, `960`, `1600`). Sau khi `ADMIN` xác nhận quyền sử dụng (`APPROVED`), ảnh mới được phép gắn và xuất bản trên Public Web (với nhãn minh bạch nếu là `illustration`).
3. **Alternative Path:** Thu hồi quyền sử dụng (`REVOKED`) đối với ảnh đang có vấn đề bản quyền → các bài viết mới không thể gắn ảnh này và kích hoạt cảnh báo thay thế ảnh cho bài viết đang dùng nó.
4. **Failure Path:** Ảnh nhiễm mã độc (`422`), ảnh có kích thước pixel vượt ngưỡng chống decompression bomb (`422`), hoặc cố gắn ảnh chưa `APPROVED` vào bài viết đem Publish (`422 MEDIA_RIGHTS_REQUIRED`).
5. **Validation:** Kiểm tra magic-byte ảnh (`image/jpeg`, `image/png`, `image/webp`), kích thước tối đa pixel, bắt buộc `originType` và `defaultAlt`.
6. **Authorization:** `ADMIN` + MFA + `X-CSRF-TOKEN` + `Origin`.
7. **Transaction Boundary:** TX1 lưu metadata `media_asset` + `outbox_event` sau khi ClamAV trả `CLEAN`; Worker xử lý WebP ngoài TX rồi cập nhật `variants_manifest` ở TX2; TX3 duyệt quyền `APPROVED`.
8. **Data Changes:** `+1 media_asset`, cập nhật `variants_manifest`, `usage_status`, `+1 outbox_event`, `+1 audit_event`, ghi các file `.webp` vào Public Media Volume.
9. **Error Handling:** Nếu worker tạo WebP lỗi, retry theo backoff và giữ trạng thái `VARIANTS_FAILED` để `ADMIN` tải lại ảnh nguồn chuẩn.
10. **Retry Behavior:** Tác vụ sinh WebP của Outbox Worker idempotent (ghi đè an toàn theo `mediaId` + kích thước).
11. **Acceptance Criteria:** `AC-10`, `AC-23`, `PO-MEDIA-01`, `PO-MEDIA-02`.

---

## 5. Alternatives

1. **Dùng Event Choreography thuần túy (nhiều microservice phát/nhận message qua Kafka) cho 14 luồng trên:**
   - *Bác bỏ:* Chia nhỏ quá mức làm mất tính nguyên tử ACID (ví dụ giữa bước khóa `job` và ghi `lead`, hoặc giữa xuất bản đa ngôn ngữ và tạo `publication_event`), khó debug end-to-end và tăng rủi ro lỗi nhất quán dữ liệu ở MVP.
2. **Thực hiện quét ClamAV và tạo biến thể WebP đồng bộ hoàn toàn trong HTTP request cho mọi luồng:**
   - *Bác bỏ:* Quét ClamAV đồng bộ **cần thiết** cho `F04`/`F06` và upload ảnh để chặn mã độc ngay cửa ngõ, nhưng sinh 3 kích thước WebP tốn CPU nên được tách sang Outbox Worker (Flow 14) để không kéo dài HTTP request của `ADMIN`.

---

## 6. Trade-offs

- **Tách 3 Transaction ngắn trong Google Sheets Export (Flow 9–10):** Tăng nhẹ số lượng trạng thái trên bảng `lead_export_run`/`lead_export_item`, đổi lại loại bỏ hoàn toàn nguy cơ treo connection pool PostgreSQL khi Google API phản hồi chậm.
- **Tạo sẵn các bảng `lead_intake_key`, `lead_f03_duplicate_group`, `outbox_event`, `audit_event` ngay từ MVP:** Tăng kích thước schema khởi tạo (5 file Flyway migration) nhưng tránh phải tái cấu trúc dữ liệu đau đớn khi vận hành thực tế.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Lỗi `COMMIT` DB ngay sau `ATOMIC_MOVE` tệp ở Flow 11** | Thấp | `quarantine/` và `private-storage/` nằm trên **cùng một POSIX mount** (`ATOMIC_MOVE` trước `COMMIT`); nếu `COMMIT` ném ngoại lệ, khối `catch/finally` xóa ngay tệp `UUIDv7` vừa di chuyển để không tạo file mồ côi. |
| **Luồng Export kéo dài vượt quá `lease_expires_at` nếu số dòng quá lớn** | Thấp–TB | Gia hạn heartbeat lease theo từng batch 100 dòng gửi sang Google Sheets và chia chunk ghi hợp lý. |
| **Người dùng public gặp lỗi `412` giả nếu Astro cache chưa kịp làm mới** | Thấp | `/public/**` không dùng `If-Match`; riêng `F03` kiểm tra lại trực tiếp `job` trên PostgreSQL nên luôn chính xác tuyệt đối bất kể trạng thái cache. |

---

## 8. Implementation Guidance

1. Dùng bảng 14 luồng trên làm **Test Matrix** cho bộ kiểm thử tích hợp end-to-end (Spring Boot Testcontainers + WireMock cho Google Sheets + container `clamd` + Astro SSR).
2. Mọi bước chuyển trạng thái quan trọng (`F01`/`F03` receipt, `Publish`, `Job Close`, `Duplicate Merge`, `Export Run`, `File Download`) phải gắn cùng `traceId` xuyên suốt từ Caddy → Astro/CMS → Spring Boot → Outbox Worker → `audit_event`.
3. Đảm bảo toàn bộ thông báo lỗi hiển thị trên UI Public (Astro Islands) và CMS (React Vite) ánh xạ trực tiếp từ `code` trong RFC 9457 và hỗ trợ đầy đủ 5 ngôn ngữ ở Public Web (`vi`, `en`, `zh-Hans`, `ko`, `ja`).

---

## 9. Acceptance Criteria

| Nhóm luồng | Tiêu chí nghiệm thu tổng hợp |
|---|---|
| **Flow 1, 2, 11** | Đủ 6 form `F01`–`F06` chạy thông end-to-end; `Idempotency-Key` chống gửi lặp (`AC-08`); `F03` chặn job đóng dưới tranh chấp đồng thời (`AC-06`); `F04`/`F06` kiểm tra byte, Tika, ClamAV đồng bộ (`AC-15`). |
| **Flow 3, 12** | CMS yêu cầu `__Host-mdv_admin` + MFA + `X-CSRF-TOKEN` + `Origin`; tải tệp private ghi `audit_event` và trả `private, no-store` (`AC-16`). |
| **Flow 4, 5, 6, 13, 14** | Kiểm soát xung đột `If-Match`/`412`; xuất bản đa ngôn ngữ nguyên tử với fallback `vi` trung thực (`AC-04`); Outbox purge cache Astro tức thì; media chỉ xuất bản khi `CLEAN` + `APPROVED` (`AC-10`, `PO-MEDIA-01`). |
| **Flow 7, 8, 9, 10** | Đóng job hết hạn kịp thời (`AC-06`); phát hiện & gộp trùng `F03` an toàn không deadlock (`AC-12`, `AC-13`); xuất Google Sheets 6 tab qua preflight + snapshot + manual retry không trùng dòng (`AC-14`). |

---

## 10. References

1. [Master Requirements (`MDV2-REQ-01`)](../../requirements/master-requirements.md)
2. [Requirements Register (`MDV2-REQ-REG`)](../../requirements/requirements-register.md)
3. [Acceptance Baseline (`MDV2-AC-01`)](../../acceptance/acceptance-baseline.md)
4. [Functional Specification (`MDV2-FUNC-01`)](../../specifications/functional/MDV2-FUNC-01.md)
5. [Public/Private Boundaries](../../governance/privacy-boundaries.md)
6. Prototype source references: [`src/Contact.tsx`](../../../src/Contact.tsx), [`src/Education.tsx`](../../../src/Education.tsx), [`src/AttachmentPicker.tsx`](../../../src/AttachmentPicker.tsx), [`src/demo-submissions.ts`](../../../src/demo-submissions.ts), [`src/admin-demo/LeadsPanel.tsx`](../../../src/admin-demo/LeadsPanel.tsx), [`src/admin-demo/MediaPanel.tsx`](../../../src/admin-demo/MediaPanel.tsx), [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts)
7. Tài liệu liên kết trong bộ `S3-PRE-02`: [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md), [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md), [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md), [12 — Integration and Async Architecture](./12-integration-and-async-architecture.md)
