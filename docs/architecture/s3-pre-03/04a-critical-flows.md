# 04a — Critical System Flows: Refined Specification (`S3-PRE-03`)

**Status:** `CANDIDATE — PENDING PO APPROVAL` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

Tài liệu này **thay thế các phần mâu thuẫn** của [13-end-to-end-system-flows.md](../s3-pre-02/13-end-to-end-system-flows.md), [09](../s3-pre-02/09-database-architecture-and-erd.md) và [12](../s3-pre-02/12-integration-and-async-architecture.md) cho 10 luồng được yêu cầu review. Kiến trúc nền: [04-refined-blueprint.md](./04-refined-blueprint.md). Finding ID: [02-findings.md](./02-findings.md). Nhãn `DEFAULT` = phương án mặc định có thể code với dữ liệu tổng hợp, PO xác nhận trong [06-po-decisions.md](./06-po-decisions.md) trước mốc ghi trong cột "Gate".

## 0. Nguyên tắc chung cho mọi luồng

| # | Quy tắc | Thay cho |
|---|---|---|
| G1 | Không gọi HTTP/AV/Sheets khi transaction DB đang mở. Thứ tự chuẩn: ① ngoài TX (parse, validate, scan) → ② một TX ngắn ở service → ③ sau commit (không có hàng đợi sự kiện ở MVP). | 07/08/13 mâu thuẫn |
| G2 | Audit ghi **đồng bộ** trong cùng TX qua `audit.AuditLog.record(AuditEntry)`; `AuditEntry` không chứa PII. | Listener Modulith / `@EventListener` / outbox |
| G3 | Không có outbox, không có Event Publication Registry, không có cache purge ở MVP (`S3R-ARC-02`, `S3R-ARC-04`). | `outbox_event`, `/internal/cache/purge`, LRU |
| G4 | Thời gian nghiệp vụ dùng `Clock` bean, vùng `Asia/Ho_Chi_Minh`; DB dùng `timestamptz` và `now()` trong câu lệnh khóa. | `Instant.now()`, `Asia/Bangkok` |
| G5 | Lỗi theo RFC 9457 với `type = https://minhducvina.vn/problems/{slug}`, trường mở rộng `code` (enum `ErrorCode` trong `shared`), `traceId`, `fieldErrors[]`. | `errorCode`/`code`, nhiều host |
| G6 | Mọi response CMS `Cache-Control: private, no-store`; public API `no-store` cho POST, `no-cache` cho GET. | `s-maxage=300` |

## 1. F01 — Yêu cầu cung ứng nhân lực (P1)

### 1.1 Trường dữ liệu (một từ điển cho DTO = cột DB = header Sheets = khóa i18n)

| Canonical | Prototype (`src/Contact.tsx`) | Kiểu | Bắt buộc | Max | Quy tắc | Nguồn |
|---|---|---|---|---|---|---|
| `contactName` | `name` | string trim | **Có** | 120 | không rỗng sau trim | MR §3 F01; `sharedformvalidation.ts:17` |
| `phone` | `phone` | string → lưu `phone_e164` | **Có** | 20 (raw) | bỏ `[\s.()-]`; `DEFAULT` F01/F02 chấp nhận di động **hoặc** cố định: `^\+84(?:[35789]\d{8}\|2\d{9})$` sau chuẩn hóa `0…`/`84…` → `+84…` | MR; `sharedformvalidation.ts:12`; GAP landline → `S3-PO-06` |
| `location` | `location` | string | **Có** | 200 | không rỗng | MR; `Contact.tsx:82` |
| `notes` | `notes` | text | **Có** | 2000 | không rỗng | MR; `Contact.tsx:83` |
| `companyName` | `company` | string | Không | 200 | trim | MR |
| `email` | `email` | string | Không | 254 | `^[^\s@]+@[^\s@]+\.[^\s@]+$`, lower-case | MR; `sharedformvalidation.ts:13` |
| `position` | `jobrole` | string | Không | 160 | trim | MR |
| `quantity` | `quantity` | integer | Không | — | `1..10000` (`DEFAULT` trần) | MR; `Contact.tsx:84-85` |
| `shiftCode` | `shift` | enum | Không | — | `DAY`, `NIGHT`, `ROTATING`, `OTHER` | MR; `Contact.tsx:168-169` |
| `requiredDate` | `needdate` | ISO date | Không | — | `DEFAULT`: hôm nay (ICT) ≤ d ≤ hôm nay + 2 năm | MR |
| `serviceCode` | `service` | enum | Không (ngữ cảnh) | — | `STAFFING_SUPPLY`, `LABOR_LEASING`, `HEADHUNT_SKILLED`, `ENROLLMENT`, `ORG_SETUP_SOFTWARE`; preselect từ CTA. **Không tính vào "6 trường tùy chọn"** của MR — là ngữ cảnh hệ thống, PO xác nhận ở `S3-PO-05` | `Contact.tsx:28-31`; finding `S3R-REQ-02` |
| `consent` + `consentVersion` | (không có) | bool + string | **Có** | 32 | `consent == true`; `consentVersion` phải bằng phiên bản notice hiện hành (P1: `DEMO-PRIVACY-0`, trang `/privacy-policy` tổng hợp); lệch → `422 CONSENT_VERSION_OUTDATED` (client tải lại notice) | Nghị định 13/2023; `S3R-SEC-01`; gate dữ liệu thật `S3-PO-07` |
| `locale` | (route) | enum | Hệ thống | — | `vi`, `en`, `zh-Hans`, `ko`, `ja` | MDV2-LNG |
| `sourcePath` | `location.pathname` | string | Hệ thống | 300 | chỉ path, bỏ query/hash | AC-09/AC-18 |
| `website` | (mới) | string | Honeypot | không giới hạn schema | phải rỗng; nếu có giá trị (mọi độ dài) → trả `201` giả với `referenceCode` ngẫu nhiên đúng định dạng, **không lưu, không audit** (không báo hiệu cho bot), tăng metric `mdv_honeypot_hits` | `DEFAULT` đến `S3-PO-06` |

Header `Idempotency-Key` bắt buộc, `^[A-Za-z0-9_-]{16,128}$`; thiếu → `400 IDEMPOTENCY_KEY_REQUIRED`.

### 1.2 Sequence

```mermaid
sequenceDiagram
    autonumber
    participant U as "Browser (F01 island)"
    participant C as "Caddy (staging/live) / Astro dev proxy (local)"
    participant API as "Spring leads + audit"
    participant DB as "PostgreSQL"
    U->>C: "POST /api/v1/public/forms/F01/submissions + Idempotency-Key"
    C->>API: "forward (X-Forwarded-For từ proxy tin cậy)"
    API->>API: "① Rate limit theo IP (Bucket4j) → 429"
    API->>API: "① Bean Validation + F01Policy.normalize() (phone E.164, trim) → 422"
    API->>API: "① Rate limit theo IP + phone_e164 đã chuẩn hóa → 429"
    API->>API: "① payload_sha256 = SHA-256(canonical JSON của DTO đã chuẩn hóa)"
    API->>DB: "② BEGIN TX → INSERT lead ... ON CONFLICT (form_code, idempotency_key_hash) DO NOTHING RETURNING id"
    alt "Inserted"
        API->>DB: "INSERT lead_detail, lead_status_history(CREATED), audit_event(LEAD_CREATED) → COMMIT"
        API-->>U: "201 {referenceCode, formCode, receivedAt}"
    else "Conflict"
        API->>DB: "SELECT reference_code, payload_sha256 FROM lead WHERE form_code and idempotency_key_hash match → COMMIT"
        alt "Same hash"
            API-->>U: "201 same body + Idempotency-Replayed: true"
        else "Different hash"
            API-->>U: "409 IDEMPOTENCY_KEY_REUSED"
        end
    end
```

### 1.3 Failure, race, retry, authz, consistency

| Tình huống | Hành vi bắt buộc | Test |
|---|---|---|
| 2 request song song cùng key, cùng payload | Đúng 1 `lead`; cả hai nhận `201` cùng `referenceCode` | 16 luồng song song trên Testcontainers |
| Cùng key, payload khác (kể cả khác thứ tự key JSON → **không** coi là khác vì hash trên DTO chuẩn hóa) | `409` chỉ khi giá trị khác | unit + IT |
| Mạng đứt sau commit, client gửi lại cùng key | Replay `201` | IT |
| DB down | `503 SERVICE_UNAVAILABLE`, `Retry-After: 30`; client giữ key, nút "Gửi lại" | IT với container dừng |
| `referenceCode` trùng (xác suất thấp) | `reference_code UNIQUE`; sinh lại tối đa 3 lần trong cùng TX bằng savepoint; format `MDV-F01-` + 6 ký tự Crockford base32 ngẫu nhiên (không lộ số lượng) | unit với generator cố định |
| Rate limit | `30/10 phút/IP` và `5/10 phút/(IP+phone)`, cấu hình `mdv.rate-limit.*`; `429` + `Retry-After` | IT |
| Authz | Endpoint public thuộc `SecurityFilterChain` riêng (stateless, **không CSRF**, không session — §5); CORS **tắt** (same-origin); body JSON form ≤ 32 KB → `413 PAYLOAD_TOO_LARGE` (filter giới hạn theo route; mặc định toàn cục 1 MB, route upload P4 16 MB); content-type khác JSON → `415 UNSUPPORTED_MEDIA_TYPE` | IT: POST không cookie/không token → 201 |
| Hash | `idempotency_key_hash` = SHA-256 hex của chuỗi key gốc (key ngẫu nhiên, không cần salt). `payload_sha256` = SHA-256 của JSON chuẩn hóa từ DTO **sau** normalize: key sắp xếp theo thứ tự chữ cái, bỏ trường null/vắng mặt, bỏ `website`, UTF-8, không khoảng trắng | unit với vector cố định |
| Bucket map | Bucket4j trong `ConcurrentHashMap` có giới hạn 50.000 khóa, dọn khóa hết hạn mỗi 10 phút (`@Scheduled`) | unit |
| Ghi nhận PII | Log không chứa tên/phone/email/notes; chỉ `referenceCode`, `formCode`, `traceId` | log-capture test |

### 1.4 Màn hình thành công (5 ngôn ngữ)

Tiêu đề "Đã gửi nhu cầu nhân lực" (+ 4 bản dịch), `referenceCode`, nhãn dịch vụ, một câu bước tiếp theo trung tính. **Không** cam kết SLA gọi lại (GAP, không tự đặt), **không** hiển thị lại PII, **không** link `/admin-demo` (có trong prototype `Contact.tsx:142-149`, phải bỏ). Nút "Gửi yêu cầu khác" reset form và sinh `Idempotency-Key` mới.

## 2. F01 — CMS Inbox lifecycle (P1)

| Từ → Đến | Ai | Điều kiện | Gate |
|---|---|---|---|
| (submit) → `NEW` | public | tạo history (actor null) | — |
| `NEW` → `IN_PROGRESS` | ADMIN | assignee tùy chọn | `DEFAULT`, xác nhận `S3-PO-05` |
| `IN_PROGRESS` → `CLOSED` | ADMIN | `resultNote` bắt buộc (prototype "Kết quả xử lý"); `closeReason` tùy chọn `COMPLETED`, `NOT_SUITABLE`, `SPAM`, `UNREACHABLE` | `DEFAULT` |
| `NEW` → `CLOSED` | ADMIN | `closeReason` bắt buộc | `DEFAULT` |
| `CLOSED` → `IN_PROGRESS` | ADMIN | `note` bắt buộc (mở lại); `close_reason` được xóa về null | `DEFAULT` |
| đổi assignee | ADMIN | ghi history from/to | `DEFAULT` |

- Mọi thay đổi dùng `PATCH /api/v1/cms/leads/{id}` + `If-Match: "v{version}"`; thiếu → `428`, lệch → `412`; chuyển trạng thái sai → `422 INVALID_STATUS_TRANSITION`.
- Ghi chú tự do (`resultNote`, `note`) lưu trong `lead_note` (xóa được khi erasure), **không** trong `lead_status_history` (append-only, không free text) — sửa `S3R-DATA-04`.
- Mở chi tiết lead ghi `audit_event(LEAD_VIEWED)` (truy cập PII).
- Danh sách: offset/limit (≤100) + `total` + `counts.byStatus` (prototype hiển thị tổng — `LeadsPanel.tsx:150-177`). Không cursor ở CMS.
- CSV export của prototype: **không** đưa vào P1 (Sheets là kênh export; gate `S3-PO-10`).

## 3. F03 — Ứng tuyển việc làm (P3)

1. ① Ngoài TX: validate, chuẩn hóa phone (F03–F06 chỉ di động), hash payload.
2. ② TX: `INSERT lead … ON CONFLICT` (như F01; replay trước khi kiểm tra job — đúng như `09:555`).
3. Kiểm tra job **trong TX**: `SELECT … FROM job WHERE stable_code = ? FOR SHARE` và job phải thỏa **tất cả**: đã publish (`publication_status = PUBLISHED`), `open_status = OPEN`, `is_internal = false`, `expires_at IS NULL OR expires_at > now()`.
   - Không tồn tại/chưa publish → `404 JOB_NOT_FOUND`; nội bộ → `422 JOB_NOT_ELIGIBLE` (ứng viên nội bộ dùng F04); hết hạn/đóng → `422 JOB_CLOSED`.
   - `FOR SHARE` (không phải `FOR UPDATE`): nhiều ứng viên không chặn nhau; thao tác đóng job (`UPDATE … SET open_status='CLOSED'`) chờ các share lock → tuyến tính hóa tại khóa dòng job (`AC-BE-05`).
4. Upsert nhóm trùng (xem §6), insert `lead_detail`, history, audit; commit.
5. `expires_at` = cuối ngày hạn nộp theo `Asia/Ho_Chi_Minh` (`23:59:59.999+07:00`) — `DEFAULT`, xác nhận `S3-PO-05`.

## 4. Job expiration (P3) — đã đơn giản hóa

- **Bỏ** scheduler mỗi phút + outbox `JOB_STATUS_CHANGED` + purge (`S3R-ARC-04`).
- Public query tính `can_apply` tại thời điểm đọc (`open_status='OPEN' AND (expires_at IS NULL OR expires_at > now())`); trang job SSR không cache HTML → hiển thị đúng ở request kế tiếp.
- Bảo đảm cứng `AC-06` ở bước submit (§3, khóa `FOR SHARE` + so sánh `now()` của DB).
- Tùy chọn: job đêm `02:00 ICT` cập nhật `open_status='CLOSED'` cho job quá hạn để CMS lọc dễ (idempotent, không cần khóa phân tán vì một JVM; `@Scheduled` + `SELECT … FOR UPDATE SKIP LOCKED` phòng chồng chéo khi restart).

## 5. CMS Authentication (P1)

```mermaid
stateDiagram-v2
    [*] --> ANONYMOUS
    ANONYMOUS --> MFA_REQUIRED: "POST /cms/session (password OK)"
    ANONYMOUS --> MFA_ENROLL_REQUIRED: "password OK, chưa có TOTP"
    MFA_ENROLL_REQUIRED --> ACTIVE: "POST /cms/session/mfa/enrollment/confirm"
    MFA_REQUIRED --> ACTIVE: "POST /cms/session/mfa (TOTP OK)"
    MFA_REQUIRED --> ANONYMOUS: "5 lần sai → khóa 15 phút"
    ACTIVE --> ANONYMOUS: "DELETE /cms/session hoặc idle 30 phút / tuyệt đối 8 giờ"
```

| Quy tắc | Giá trị `DEFAULT` (xác nhận `S3-PO-04` trước tài khoản thật) |
|---|---|
| Lưu phiên | Spring Session JDBC (`spring-boot-starter-session-jdbc`); session chỉ tạo **sau** bước password đúng → không có hàng `SPRING_SESSION` cho khách ẩn danh |
| Cookie phiên | staging/live: `__Host-mdv_admin; Secure; HttpOnly; SameSite=Strict; Path=/`. Local (`http://localhost`): `mdv_admin` không `Secure` — chỉ profile `local`; test cấu hình khẳng định profile `prod` dùng `__Host-` |
| Filter chains | Hai `SecurityFilterChain`: `@Order(1)` `securityMatcher("/api/v1/public/**")` — stateless, CSRF tắt, không session, `permitAll` (file `shared/internal/web/PublicSecurityConfig.java`, owner P0-04); `@Order(2)` `securityMatcher("/api/v1/cms/**")` — session + CSRF + Origin (file `identity/internal/web/CmsSecurityConfig.java`, owner P1-04). Mọi path khác `denyAll` |
| CSRF | **Một** cơ chế cho CMS: `csrf(c -> c.spa())` của Spring Security (cookie `XSRF-TOKEN` đọc được bởi JS, header `X-XSRF-TOKEN`) áp cho **mọi** method không an toàn dưới `/api/v1/cms/**` (login, MFA, enrollment, logout, PATCH) + kiểm `Origin` thuộc `mdv.security.allowed-origins` (local: `http://localhost:5173`, `http://cms.localhost`; staging/prod: `https://<cms host>`); bỏ phương án hai repository (`S3R-SEC-06`) |
| Timeout | Idle 30 phút (`server.servlet.session.timeout`); tuyệt đối 8 giờ: attribute `authenticatedAt` trong session, filter của `identity` vô hiệu session quá hạn (P1-04) |
| Password | `DelegatingPasswordEncoder` mặc định `{bcrypt}` cost 12; tối thiểu 12 ký tự; Argon2id chỉ khi PO yêu cầu (thêm `bcprov`) |
| TOTP | RFC 6238, SHA-1, 6 số, bước 30 s, chấp nhận ±1 bước; secret mã hóa AES-GCM bằng khóa từ env `MDV_TOTP_KEY`; chống dùng lại cùng mã trong cùng bước (`last_totp_step`) |
| Khóa tài khoản | Đếm theo cặp `(username, client IP)`: 5 lần sai (password hoặc TOTP) trong 15 phút → cặp đó bị chặn 15 phút (`429 LOGIN_THROTTLED` + `Retry-After`) — kẻ tấn công từ IP khác không khóa được ADMIN. Lỗi password luôn chung chung `401 INVALID_CREDENTIALS`. Chỉ rate-limit `POST /cms/session*`, **không** `GET /cms/session` |
| Quy tắc tài khoản | ADMIN không tự khóa/xóa chính mình; không thể khóa ADMIN active cuối cùng; reset password/MFA của ADMIN khác có audit; không có credential trong migration production |
| Rotation | Đổi session ID sau password và sau MFA (`changeSessionId`) |
| Bootstrap admin | Local: Flyway location `db/seed-dev` (chỉ profile `local`/`test`) tạo `admin@example.com` với mật khẩu dev và TOTP secret tổng hợp ghi trong `apps/backend/docs/bootstrap-admin.md` (owner P1-04). Staging/live: lệnh one-off `--mdv.bootstrap-admin` đọc env, chỉ chạy khi bảng rỗng — **trước staging** |
| Recovery codes / MFA reset | Trước staging (task P2-SEC); bất kỳ ADMIN reset MFA của ADMIN khác, có audit |
| OIDC | Nếu PO chọn IdP ở `S3-PO-04`: thêm `spring-boot-starter-oauth2-client` làm đường đăng nhập chính, giữ local+TOTP làm break-glass — không đổi phần còn lại |

## 6. Duplicate application F03 (P3/P4)

- Khóa nhóm: `lead_f03_duplicate_group UNIQUE (job_id, phone_e164)`; bỏ `phone_hmac` + pepper (plaintext phone đã nằm trong cùng DB nên HMAC không bảo vệ thêm — `S3R-DATA-06`).
- Lần nộp đầu: `submission_count = 1`, `review_status = NO_DUPLICATE`. Từ lần 2: `ON CONFLICT DO UPDATE SET submission_count = submission_count + 1, review_status = 'PENDING_REVIEW'`.
- **Chỉ lead mới** bị gắn `export_hold = DUPLICATE_REVIEW`; lead đã xuất/đang xuất giữ nguyên trạng thái. Nhóm đã `RESOLVED` được mở lại khi có lần nộp mới.
- Gộp: ADMIN chọn survivor; khóa các lead theo thứ tự UUID tăng dần (`FOR UPDATE`), lead nguồn → `MERGED` (ẩn khỏi queue mặc định, không xuất), ghi chú gộp vào survivor, audit. Có `lock_version` trên group để dùng `If-Match`.
- Prototype chỉ cảnh báo không chặn xử lý (`LeadsPanel.tsx:50`): production **không chặn xử lý**, chỉ chặn **xuất Sheets** của lead mới cho đến khi review.
- Erasure: xóa phone khỏi `lead_detail`; nếu nhóm không còn lead → xóa nhóm.

## 7. Google Sheets export (P4)

| Quy tắc | Quyết định |
|---|---|
| Cơ chế | `lead_export_run` + `lead_export_item` (đã có ở 09); **không** dùng outbox. Kích hoạt: `@Scheduled(cron = "${mdv.export.cron}", zone = "Asia/Ho_Chi_Minh")` + nút thủ công `POST /api/v1/cms/exports` |
| Một run tại một thời điểm | `CREATE UNIQUE INDEX ux_export_one_active ON lead_export_run ((true)) WHERE status = 'IN_PROGRESS'` → run thứ hai `409 EXPORT_ALREADY_RUNNING` |
| Phạm vi | Lead `NEW/IN_PROGRESS/CLOSED` chưa xuất, không có `export_hold`. Lead đang `DUPLICATE_REVIEW` bị bỏ qua và **đếm** trong preflight/summary (một quy tắc duy nhất — bỏ hai chế độ chặn tab/chặn toàn run, `S3R-FLOW-05`) |
| Ngữ nghĩa | `DEFAULT`: **append-once log** theo `reference_code` (upsert nếu dòng đã có); thay đổi trạng thái sau khi xuất không đồng bộ ngược ở MVP — PO xác nhận `S3-PO-10` |
| Giao dịch | TX1 preflight + chọn + snapshot → HTTP ngoài TX → TX2 ghi kết quả từng item; lỗi → run `FAILED`, admin notification hàng ngày đến khi xử lý; **retry thủ công** (đúng MR §4) |
| Bảo mật cell | Sanitize công thức (`=`, `+`, `-`, `@` → tiền tố `'`) như `src/admin-demo-data.ts:15-18` |
| Erasure | Xóa PII trong DB **và** ghi đè dòng Sheets qua `sheet_row_ref` bằng `[ĐÃ XÓA]`; nếu Sheets lỗi → item erasure chờ retry thủ công (`S3R-DATA-04`) |
| Quota | Google Sheets API 300 req/phút/project, 60 req/phút/user — batch `values.batchUpdate` theo tab |

## 8. Upload security F04/F06 (P4)

1. Trước scan: tra cứu idempotency **read-only** (replay không scan lại).
2. Giới hạn: ≤ 3 tệp, ≤ `5,000,000` byte/tệp, tổng ≤ `15,000,000` byte (`DEFAULT`, `S3-PO-06`); quá số tệp → `422 TOO_MANY_FILES` (không phải 413); quá kích thước request → 413 từ Spring multipart.
3. Kiểm tra magic byte bằng `tika-core` (PDF, JPG/JPEG, PNG, DOC, DOCX); từ chối macro (`.docm`, OLE2 macro qua clamd `AlertOLE2Macros yes`).
4. Ghi vào `quarantine/` → clamd `INSTREAM` timeout 15 s; AV không sẵn sàng → **fail-closed** `503 SCAN_UNAVAILABLE`; nếu AV bị tắt bằng cấu hình → endpoint upload trả `503 UPLOADS_DISABLED` (không bao giờ nhận tệp chưa quét).
5. TX ngắn: insert lead + `lead_attachment`; move nguyên tử (cùng POSIX mount) trước commit; lỗi → xóa tệp.
6. Sweeper mỗi giờ xóa tệp `private-storage/` > 1 giờ không có hàng `lead_attachment`.
7. Tải về: chỉ ADMIN, stream qua backend, `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, audit `ATTACHMENT_DOWNLOADED`.

## 9. Content Draft → Preview → Publish & Public refresh (P2)

- Mô hình đơn giản hóa (`S3R-DATA-07`): `content_item(id, kind, slug, status, archived_at, version)` + `content_translation(item_id, locale, draft jsonb, published jsonb, status MISSING|DRAFT|APPROVED|STALE, source_vi_version, version, updated_by, approved_by, published_at)` + `content_publication_log` (append-only, không PII).
- Version **theo `(item, locale)`** → biên tập viên EN và JA không chặn nhau.
- Preview **không dùng token** (`S3R-FLOW-03`): Caddy trên `cms.<domain>` chuyển `/preview/*` tới `public-web`; route Astro `/preview/[kind]/[id]?locale=` SSR chuyển tiếp header `Cookie` của phiên CMS sang backend `GET /api/v1/cms/content/{id}/preview?locale=` (xác thực bằng phiên ADMIN có sẵn, GET nên không cần CSRF). Response `private, no-store`, `X-Robots-Tag: noindex`. Reload và đổi 5 locale hoạt động; không token trong URL/log; không bảng `preview_token`. Route `/preview/*` trên host public trả 404. Host CMS cũng chuyển `/_astro/*` tới `public-web` để trang preview tải được asset (đặc tả trong task contract P2).
- Publish: `POST /api/v1/cms/content/{id}/publication` (`If-Match` của item) → một TX: copy `draft → published` cho `vi` và mọi locale `APPROVED`; locale `STALE` không được publish (hiển thị fallback `vi` trung thực, `noindex`, canonical → `vi`) trừ khi ADMIN chọn "giữ bản dịch (thay đổi nhỏ)" — có audit.
- `STALE` chỉ được đặt khi **publish** bản `vi` mới (không phải khi lưu nháp `vi`).
- Public refresh: không cache HTML → nội dung mới thấy ở request kế tiếp. Không `/internal/cache/purge`, không HMAC webhook, không dead-letter.

## 10. Translation workflow (P2)

| Trạng thái | Nghĩa | Chuyển |
|---|---|---|
| `MISSING` | chưa có bản dịch | → `DRAFT` khi lưu |
| `DRAFT` | đang soạn | → `APPROVED` (bất kỳ ADMIN, ghi `approved_by`; four-eyes không bắt buộc — một role) |
| `APPROVED` | sẵn sàng publish | → `STALE` khi `vi` publish phiên bản mới |
| `STALE` | lệch bản `vi` đã publish | → `DRAFT`/`APPROVED` sau khi rà |

Bỏ `PENDING_REVIEW`, `REJECTED`, `is_stale_from_vi` (trùng nghĩa). Dịch máy/AI không tự publish (`S3-PO-12` DEFERRED). Ai duyệt từng ngôn ngữ thật: `S3-PO-03`.

## 11. Bảng nhất quán cuối (ERD ↔ API ↔ Flow) cho P1

| Bảng (P1) | API dùng | Flow |
|---|---|---|
| `admin_account` (+ `totp_secret_enc`, `totp_enrolled_at`, `last_totp_step`, `last_login_at`, `status ACTIVE\|DISABLED`, `version`) + `login_throttle(username, client_ip, failures, window_started_at, blocked_until)` | `/cms/session*`, `/cms/admins` | §5 |
| `spring_session`, `spring_session_attributes` (DDL chuẩn Spring Session, migration riêng) | cookie | §5 |
| `lead` (`id uuid`, `reference_code UNIQUE`, `form_code`, `status`, `assignee_id`, `locale`, `source_path`, `consent_version`, `consented_at`, `idempotency_key_hash`, `payload_sha256`, `version`, `created_at`, `updated_at`; `UNIQUE(form_code, idempotency_key_hash)`) | `POST …/F01/submissions`, `/cms/leads*` | §1, §2 |
| `lead_detail` (1:1, toàn bộ trường PII/form dạng cột có kiểu; P1 chỉ có cột F01) | như trên | §1 |
| `lead_note` (xóa được) | `PATCH /cms/leads/{id}` | §2 |
| `lead_status_history` (append-only, không free text) | `GET /cms/leads/{id}/history` | §2 |
| `audit_event` (append-only, không PII) | — | G2 |

Đặc tả cột chính xác, constraint và migration owner: [08-p1-contracts.md](./08-p1-contracts.md) §3.
