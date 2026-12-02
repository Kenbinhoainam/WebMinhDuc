# 10 — API Architecture and Contracts (OpenAPI 3.1.1 Contract-First)

**Document ID:** `S3-PRE-02-10`  
**Status:** Architecture Blueprint (Pre-Implementation Gate — `NOT APPROVED PRODUCTION BASELINE`)  
**Scope Owner:** A06 (Database & API Architecture)  
**Target Stack:** OpenAPI `3.1.1` · Spring Boot `4.2.0` · Astro `7.4.14` SSR + React `19` Islands · React `19` + Vite `8` CMS · `openapi-typescript 7.13.0` + `openapi-fetch 0.17.0`  

---

## 1. Purpose

Tài liệu này xác định kiến trúc giao tiếp HTTP/REST theo phương pháp **Contract-First** với đặc tả **OpenAPI 3.1.1** (`contracts/openapi/openapi.yaml`), kết nối ba bề mặt ứng dụng của MinhDucWeb:
1. **Public Web (`minhducvina.vn`)** — Astro 7.4.14 Hybrid SSR + React 19 Islands.
2. **CMS Web (`cms.minhducvina.vn`)** — React 19 + Vite 8 SPA dành riêng cho vai trò `ADMIN`.
3. **Backend API** — Spring Boot 4.2.0 + Spring Modulith 2.2.0 trên PostgreSQL 18.7.

Thiết kế này kế thừa và tiến hóa từ đặc tả ứng viên P-ARCH (`docs/architecture/production/2026-11-30/OPENAPI-CONTRACT-CANDIDATE.yaml` trên nhánh lịch sử `docs/p-arch-production-20261130`, commit `14117ec5`), bổ sung quy chuẩn codegen TypeScript/Java trong monorepo `pnpm 12.25.1`, chuẩn lỗi **RFC 9457 (`application/problem+json`)**, bảo vệ đồng thời (`Idempotency-Key`, `ETag`/`If-Match`), và đặc tả chi tiết cho 8 nhóm endpoint trọng yếu.

---

## 2. Scope

### 2.1 Trong phạm vi
- Phân tách namespace `/api/v1/public/**`, `/api/v1/cms/**` và kênh nội bộ `/internal/**`.
- Chuẩn hóa phản hồi lỗi RFC 9457 (`ProblemDetails` mở rộng có `code`, `traceId`, `fieldErrors`).
- Quy tắc phân trang con trỏ (cursor pagination), kiểm soát đồng thời (`ETag`/`If-Match`), chống gửi lặp (`Idempotency-Key`), và multipart upload cho `F04`/`F06`.
- Pipeline sinh mã tự động (`openapi-typescript 7.13.0` + `openapi-fetch 0.17.0` → `packages/api-client`) và kiểm tra trôi hợp đồng (drift check) trong CI.
- Quy tắc tiến hóa tương thích ngược của `/api/v1`.
- Hợp đồng OpenAPI 3.1.1 minh họa + mã giả TypeScript và Java Spring Boot cho toàn bộ 8 endpoint bắt buộc.

### 2.2 Ngoài phạm vi
- Thay đổi các route prototype hiện có trên nhánh `main` (`src/`).
- Các tích hợp mở rộng chưa được PO duyệt phạm vi thương mại như webhook CRM bên ngoài (`AC-26`) hoặc API AI sinh nội dung (`AC-27`).
- Chốt domain literal cuối cùng (`minhducvina.vn` vs `cms.minhducvina.vn` dùng làm tên logic kiến trúc cho đến khi PO xác nhận DNS chính thức).

---

## 3. Current State

Trong mã nguồn hiện tại trên nhánh `main`:
- **Không có HTTP API server:** Toàn bộ dữ liệu đọc từ module TypeScript tĩnh ([`src/jobs-data.ts`](../../../src/jobs-data.ts), `src/editorial-data.ts`, `src/education-data.ts`).
- **6 form công khai gọi hàm in-memory:** [`src/Contact.tsx`](../../../src/Contact.tsx), [`src/Education.tsx`](../../../src/Education.tsx) và `src/JobsPages.tsx` gọi `createDemoSubmission()` trong [`src/demo-submissions.ts`](../../../src/demo-submissions.ts), chỉ tạo biên nhận phiên `DEMO-0001` và mất khi tải lại trang.
- **Validation chỉ chạy ở client:** [`src/sharedformvalidation.ts`](../../../src/sharedformvalidation.ts) và [`src/AttachmentPicker.tsx`](../../../src/AttachmentPicker.tsx) kiểm tra SĐT VN, email, giới hạn 3 tệp (`5,000,000` byte/tệp, `15,000,000` byte tổng) dựa trên metadata trình duyệt mà chưa gửi byte nào về máy chủ.
- **CMS đọc/ghi vào memory store:** [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts) không có xác thực phiên, không có `ETag`/`If-Match`, không có RFC 9457 error contract.
- **Tài liệu P-ARCH tiền nhiệm:** Đã phác thảo cấu trúc đường dẫn `/public/*` và `/cms/*` trên nhánh lịch sử `docs/p-arch-production-20261130`, nhưng cần chuẩn hóa lại cho mô hình Astro Hybrid SSR + React Islands + Vite CMS và bổ sung pipeline codegen `packages/api-client`.

---

## 4. Proposed Design

### 4.1 Phân tách Namespace & Chính sách Cache/Bảo mật

```mermaid
flowchart LR
    Pub["Public Origin (Astro 7.4 + Islands)"] -->|"GET/POST /api/v1/public/**"| Caddy["Caddy Reverse Proxy"]
    Cms["CMS Origin (React 19 + Vite 8)"] -->|"GET/POST/PUT/DELETE /api/v1/cms/**"| Caddy
    Caddy -->|"Same-Origin Proxy"| API["Spring Boot 4.2.0 API"]
    Caddy -.->|"403 Blocked at Edge"| Internal["/internal/** (Docker Network Only)"]
    API -->|"POST /internal/cache/purge"| Pub
```

| Namespace | Đối tượng gọi | Xác thực & CSRF | Chính sách Cache |
|---|---|---|---|
| `/api/v1/public/**` (GET) | Astro SSR server & Public Islands | Anonymous (Rate limit theo IP/route) | `Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=60` + `ETag` (hoặc `no-store` với preview). |
| `/api/v1/public/forms/**` (POST) | Public Islands (`F01`–`F06`) | Anonymous + `Idempotency-Key` + Bot protection (chờ PO chốt) | `Cache-Control: no-store, private` |
| `/api/v1/cms/**` | CMS SPA (cùng origin `cms.minhducvina.vn`) | Cookie `__Host-mdv_admin` (Spring Session JDBC) + `X-CSRF-TOKEN` + `Origin` check (mọi lệnh ghi) | `Cache-Control: private, no-store` trên toàn bộ response CMS. |
| `/internal/**` | Chỉ giữa container nội bộ | HMAC-SHA256 + Shared Secret + Docker Network isolation (chặn tuyệt đối ở Caddy edge) | `Cache-Control: no-store` |

### 4.2 Chuẩn Lỗi RFC 9457 (`application/problem+json`)

Mọi phản hồi lỗi `4xx`/`5xx` (trừ trường hợp proxy gateway từ chối ở tầng TCP/TLS) đều trả `Content-Type: application/problem+json` theo RFC 9457:

```json
{
  "type": "https://api.minhducvina.vn/problems/validation-failed",
  "title": "Dữ liệu đầu vào không hợp lệ",
  "status": 422,
  "detail": "Trường bắt buộc chưa hợp lệ hoặc tin tuyển dụng đã đóng.",
  "instance": "/api/v1/public/forms/F03/jobs/01937c10-1111-7000-8000-000000000001/submissions",
  "code": "JOB_CLOSED",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "fieldErrors": [
    {
      "field": "jobId",
      "code": "JOB_NOT_ACTIVE",
      "message": "Tin tuyển dụng đã đóng hoặc hết hạn nhận hồ sơ."
    }
  ]
}
```

Bảng ánh xạ HTTP Status chuẩn:
- `400 Bad Request`: Sai cú pháp JSON, thiếu header bắt buộc (`Idempotency-Key` sai format), tham số query không hợp lệ.
- `401 Unauthorized`: Chưa đăng nhập hoặc session `__Host-mdv_admin` hết hạn / chưa hoàn tất MFA.
- `403 Forbidden`: Sai `X-CSRF-TOKEN`, sai `Origin`, hoặc chưa đủ điều kiện bước MFA.
- `404 Not Found`: Không tìm thấy tài nguyên (`slug`, `jobId`, `contentId`, `leadId`).
- `409 Conflict`: Trùng `slug` khi tạo mới, hoặc tái sử dụng `Idempotency-Key` với `payload_sha256` khác lần đầu.
- `412 Precondition Failed`: Header `If-Match` không khớp `ETag` hiện tại (`lock_version` cũ).
- `413 Payload Too Large`: Vượt quá 3 tệp, `> 5,000,000` bytes/tệp hoặc `> 15,000,000` bytes tổng.
- `415 Unsupported Media Type`: Sai `Content-Type` hoặc magic-byte/MIME không nằm trong allowlist (`jpg`, `jpeg`, `png`, `pdf`, `doc`, `docx`).
- `422 Unprocessable Entity`: Lỗi nghiệp vụ (`VALIDATION_ERROR`, `JOB_CLOSED`, `MALWARE_DETECTED`, `TRANSLATION_NOT_APPROVED`, `EXPORT_BLOCKED_DUPLICATES`).
- `428 Precondition Required`: Thiếu header `If-Match` trên API ghi/xuất bản CMS.
- `429 Too Many Requests`: Vượt giới hạn tần suất (kèm `Retry-After`).
- `503 Service Unavailable`: Lỗi hạ tầng tạm thời (ví dụ ClamAV scanner timeout khi xử lý `F04`/`F06`, cho phép client retry cùng `Idempotency-Key`).

### 4.3 Quy chuẩn Cross-Cutting (Pagination, Concurrency, Idempotency, Multipart)

1. **Cursor Pagination:** Mọi danh sách public và CMS dùng `cursor` (opaque Base64URL của `(sortKey, id)`) + `limit` (`default=20`, `max=100`). Response chuẩn gồm `{ items, pageInfo: { nextCursor, hasMore, limit } }`. Tránh hoàn toàn `page`/`offset` sâu gây lệch bản ghi khi có tin mới hoặc tốn chi phí DB.
2. **Optimistic Locking (`ETag` / `If-Match`):** Mọi GET chi tiết CMS trả header `ETag: "v{lock_version}"`. Mọi PUT/POST thay đổi trạng thái nội dung, việc làm, media hoặc duyệt bản dịch **bắt buộc** gửi `If-Match: "v{lock_version}"`.
3. **Idempotency-Key (`F01`–`F06`):** Client sinh UUIDv4 cho mỗi phiên nộp form (giữ nguyên khi người dùng bấm "Thử lại" do lỗi mạng/503, đổi key mới khi sửa nội dung hoặc bắt đầu lượt gửi mới). Server lưu `(form_code, key_hash, payload_sha256, response_snapshot)` vào `lead_intake_key`. Khi replay thành công trả HTTP `201` kèm header `Idempotency-Replayed: true`.
4. **Multipart `F04` / `F06`:** Hỗ trợ `multipart/form-data` gồm 1 part `payload` (`Content-Type: application/json`) và tối đa 3 part `attachments` (giới hạn chính xác `5,000,000` bytes/tệp, `15,000,000` bytes tổng; `F04`/`F06` không có tệp vẫn có thể gửi `application/json` thuần hoặc `multipart/form-data` chỉ có `payload`).

### 4.4 Pipeline Codegen & Kiểm soát Drift (`packages/api-client`)

```mermaid
flowchart LR
    Spec["contracts/openapi/openapi.yaml (OpenAPI 3.1.1)"] -->|"openapi-typescript 7.13.0"| Types["packages/api-client/src/schema.d.ts"]
    Types -->|"wraps"| Client["packages/api-client/src/client.ts (openapi-fetch 0.17.0)"]
    Client --> Astro["apps/public-web (Astro SSR + Islands)"]
    Client --> CMS["apps/cms (React 19 + Vite 8)"]
    Spec -->|"OpenAPI Generator / Contract Test"| Spring["apps/backend (Spring Boot 4.2.0)"]
```

- **Lệnh sinh mã trong monorepo (`pnpm 12.25.1`):**
  `pnpm --filter @minhduc/api-client generate` chạy `openapi-typescript ../../contracts/openapi/openapi.yaml -o src/schema.d.ts`.
- **CI Drift Gate (Bắt buộc trên mọi PR):**
  CI chạy `pnpm --filter @minhduc/api-client generate && git diff --exit-code packages/api-client` và chạy `Spring MockMvc / OpenAPI Validator` đối chiếu DTO Java với `contracts/openapi/openapi.yaml`. Mọi thay đổi API không cập nhật contract hoặc quên chạy codegen đều khiến CI thất bại.

### 4.5 Quy tắc Tiến hóa & Tương thích ngược `/api/v1`

- **Trong phạm vi `/api/v1` (Non-breaking only):** Chỉ cho phép thêm field tùy chọn (nullable/optional) trong response, thêm query param tùy chọn mới, hoặc thêm endpoint mới.
- **Cấm phá vỡ hợp đồng trong `/v1`:** Không xóa/đổi tên field response, không thu hẹp enum trả về, không biến field optional thành required trong request.
- **Thay đổi phá vỡ (Breaking Change):** Phải nâng tiền tố lên `/api/v2/...`, duy trì `/api/v1` song song trong thời gian chuyển tiếp và phát header `Deprecation: true` + `Sunset: <HTTP-date>` theo RFC 8594.

### 4.6 Đặc tả Chi tiết 8 Endpoint Trọng yếu (OpenAPI 3.1.1 + TypeScript + Java)

#### Endpoint 1 — Nộp Nhu cầu Doanh nghiệp (`F01`)
`POST /api/v1/public/forms/F01/submissions`

```yaml
paths:
  /public/forms/F01/submissions:
    post:
      operationId: submitF01
      tags: ["Public Intake"]
      parameters:
        - name: Idempotency-Key
          in: header
          required: true
          schema:
            type: string
            minLength: 16
            maxLength: 128
            pattern: "^[A-Za-z0-9_-]+$"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/F01SubmissionRequest"
      responses:
        "201":
          description: Đã tiếp nhận nhu cầu nhân lực hoặc replay idempotent.
          headers:
            Cache-Control: { schema: { type: string, example: "no-store, private" } }
            Idempotency-Replayed: { schema: { type: boolean } }
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/SubmissionReceipt"
        "400": { $ref: "#/components/responses/Problem400" }
        "409": { $ref: "#/components/responses/Problem409" }
        "422": { $ref: "#/components/responses/Problem422" }
        "429": { $ref: "#/components/responses/Problem429" }

components:
  schemas:
    F01SubmissionRequest:
      type: object
      additionalProperties: false
      required: [contactName, phone, location, notes]
      properties:
        contactName: { type: string, minLength: 1, maxLength: 160 }
        phone: { type: string, minLength: 9, maxLength: 20 }
        location: { type: string, minLength: 1, maxLength: 200 }
        notes: { type: string, minLength: 1, maxLength: 2000 }
        companyName: { type: ["string", "null"], maxLength: 200 }
        email: { type: ["string", "null"], format: email, maxLength: 254 }
        position: { type: ["string", "null"], maxLength: 160 }
        quantity: { type: ["integer", "null"], minimum: 1, maximum: 100000 }
        shift: { type: ["string", "null"], maxLength: 80 }
        requiredDate: { type: ["string", "null"], format: date }
        serviceCode: { type: ["string", "null"], maxLength: 80 }
        locale: { type: string, enum: ["vi", "en", "zh-Hans", "ko", "ja"], default: "vi" }
    SubmissionReceipt:
      type: object
      required: [leadId, referenceCode, formCode, status, receivedAt]
      properties:
        leadId: { type: string, format: uuid }
        referenceCode: { type: string, example: "MDV-F01-20261202-0001" }
        formCode: { type: string, enum: ["F01", "F02", "F03", "F04", "F05", "F06"] }
        status: { type: string, enum: ["NEW"] }
        receivedAt: { type: string, format: date-time }
```

```typescript
// TypeScript Client Pseudocode (packages/api-client + Public Island)
const { data, error, response } = await publicClient.POST('/public/forms/F01/submissions', {
  headers: { 'Idempotency-Key': idempotencyKey },
  body: { contactName, phone, location, notes, companyName, email, quantity, shift, requiredDate, locale }
});
```

```java
// Spring Boot 4.2.0 Controller Pseudocode
@PostMapping("/api/v1/public/forms/F01/submissions")
public ResponseEntity<SubmissionReceipt> submitF01(
    @RequestHeader("Idempotency-Key") @Pattern(regexp = "^[A-Za-z0-9_-]{16,128}$") String idempotencyKey,
    @Valid @RequestBody F01SubmissionRequest request) {
  var result = leadIntakeService.submitF01(idempotencyKey, request);
  return ResponseEntity.status(HttpStatus.CREATED)
      .cacheControl(CacheControl.noStore().cachePrivate())
      .header("Idempotency-Replayed", Boolean.toString(result.replayed()))
      .body(result.receipt());
}
```

#### Endpoint 2 — Ứng tuyển Việc làm (`F03`)
`POST /api/v1/public/forms/F03/jobs/{jobId}/submissions`

- `jobId` (UUIDv7) truyền trên path và lấy từ tin tuyển dụng đang hiển thị (`MDV2-FRM-003`). Payload chỉ yêu cầu `name`, `phone` (không bịa thêm CV bắt buộc).

```yaml
paths:
  /public/forms/F03/jobs/{jobId}/submissions:
    post:
      operationId: submitF03
      tags: ["Public Intake"]
      parameters:
        - name: jobId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: Idempotency-Key
          in: header
          required: true
          schema: { type: string, minLength: 16, maxLength: 128 }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              additionalProperties: false
              required: [name, phone]
              properties:
                name: { type: string, minLength: 1, maxLength: 160 }
                phone: { type: string, minLength: 9, maxLength: 20 }
                locale: { type: string, enum: ["vi", "en", "zh-Hans", "ko", "ja"], default: "vi" }
      responses:
        "201":
          description: Đã ghi nhận hồ sơ ứng tuyển (hoặc replay idempotent).
          headers:
            Cache-Control: { schema: { type: string, example: "no-store, private" } }
            Idempotency-Replayed: { schema: { type: boolean } }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/SubmissionReceipt" }
        "404": { $ref: "#/components/responses/Problem404" }
        "409": { $ref: "#/components/responses/Problem409" }
        "422": { $ref: "#/components/responses/Problem422" }
```

```typescript
const { data, error } = await publicClient.POST('/public/forms/F03/jobs/{jobId}/submissions', {
  params: { path: { jobId } },
  headers: { 'Idempotency-Key': idempotencyKey },
  body: { name, phone, locale }
});
```

```java
@PostMapping("/api/v1/public/forms/F03/jobs/{jobId}/submissions")
public ResponseEntity<SubmissionReceipt> submitF03(
    @PathVariable UUID jobId,
    @RequestHeader("Idempotency-Key") String idempotencyKey,
    @Valid @RequestBody F03SubmissionRequest request) {
  var result = leadIntakeService.submitF03(jobId, idempotencyKey, request);
  return ResponseEntity.status(HttpStatus.CREATED)
      .cacheControl(CacheControl.noStore().cachePrivate())
      .header("Idempotency-Replayed", Boolean.toString(result.replayed()))
      .body(result.receipt());
}
```

#### Endpoint 3 — Danh sách Việc làm với Bộ lọc kết hợp (`AC-05`)
`GET /api/v1/public/jobs`

- Khi truyền đồng thời nhiều bộ lọc (`regionCode`, `industrialZoneCode`, `skillLevelCode`, `employmentTypeCode`, `shiftCode`, `scheduleCode`), tối thiểu một `job_option` đang hoạt động của tin tuyển dụng phải đồng thời thỏa mãn **tất cả** điều kiện (`EXISTS (SELECT 1 FROM job_option jo WHERE jo.job_id = j.id AND ...)`), kết hợp tìm từ khóa tự do `q` trên tiêu đề/mô tả qua `pg_trgm` / `unaccent`.

```yaml
paths:
  /public/jobs:
    get:
      operationId: listPublicJobs
      tags: ["Public Read"]
      parameters:
        - name: locale
          in: query
          schema: { type: string, enum: ["vi", "en", "zh-Hans", "ko", "ja"], default: "vi" }
        - name: q
          in: query
          schema: { type: string, maxLength: 120 }
          description: Từ khóa tìm kiếm theo tiêu đề, mã việc làm hoặc mô tả.
        - name: category
          in: query
          schema: { type: string, enum: ["GENERAL", "SKILLED", "INTERNAL"] }
        - name: regionCode
          in: query
          schema: { type: string, maxLength: 64 }
        - name: industrialZoneCode
          in: query
          schema: { type: string, maxLength: 64 }
        - name: skillLevelCode
          in: query
          schema: { type: string, maxLength: 32 }
        - name: employmentTypeCode
          in: query
          schema: { type: string, maxLength: 64 }
        - name: shiftCode
          in: query
          schema: { type: string, maxLength: 64 }
        - name: scheduleCode
          in: query
          schema: { type: string, maxLength: 64 }
        - name: status
          in: query
          schema: { type: string, enum: ["ACTIVE", "CLOSED", "ALL"], default: "ACTIVE" }
        - name: cursor
          in: query
          schema: { type: string, maxLength: 256 }
        - name: limit
          in: query
          schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
      responses:
        "200":
          description: Trang kết quả tin tuyển dụng đã công bố.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/PublicJobListResponse"
```

```typescript
const { data } = await publicClient.GET('/public/jobs', {
  params: { query: { locale, q, regionCode, industrialZoneCode, skillLevelCode, employmentTypeCode, shiftCode, scheduleCode, cursor, limit: 20 } }
});
```

```java
@GetMapping("/api/v1/public/jobs")
public ResponseEntity<PublicJobListResponse> listPublicJobs(@Valid JobFilterQuery query) {
  var page = publicJobQueryService.findPublishedJobs(query);
  return ResponseEntity.ok()
      .cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).sMaxAge(300, TimeUnit.SECONDS))
      .body(page);
}
```

#### Endpoint 4 — Chi tiết Việc làm (`Job Detail`)
`GET /api/v1/public/jobs/{slug}`

```yaml
paths:
  /public/jobs/{slug}:
    get:
      operationId: getPublicJobBySlug
      tags: ["Public Read"]
      parameters:
        - name: slug
          in: path
          required: true
          schema: { type: string, pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" }
        - name: locale
          in: query
          schema: { type: string, enum: ["vi", "en", "zh-Hans", "ko", "ja"], default: "vi" }
      responses:
        "200":
          description: Chi tiết tin tuyển dụng kèm trạng thái mở/đóng và fallback ngôn ngữ.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/PublicJobDetail"
        "404": { $ref: "#/components/responses/Problem404" }

components:
  schemas:
    PublicJobDetail:
      type: object
      required: [jobId, jobCode, slug, status, canApply, requestedLocale, resolvedLocale, isViFallback, title, summary, options, body]
      properties:
        jobId: { type: string, format: uuid }
        jobCode: { type: string, example: "MD001" }
        slug: { type: string }
        category: { type: string, enum: ["GENERAL", "SKILLED", "INTERNAL"] }
        status: { type: string, enum: ["ACTIVE", "CLOSED"] }
        canApply: { type: boolean }
        expiresAt: { type: ["string", "null"], format: date-time }
        requestedLocale: { type: string }
        resolvedLocale: { type: string }
        isViFallback: { type: boolean }
        title: { type: string }
        summary: { type: string }
        salaryDisplay: { type: string }
        options:
          type: array
          items:
            type: object
            required: [regionCode, industrialZoneCode, employmentTypeCode, shiftCode]
            properties:
              regionCode: { type: string }
              industrialZoneCode: { type: string }
              employmentTypeCode: { type: string }
              shiftCode: { type: string }
              scheduleCode: { type: string }
        body:
          type: object
          required: [tasks, requirements, benefits]
          properties:
            tasks: { type: array, items: { type: string } }
            requirements: { type: array, items: { type: string } }
            benefits: { type: array, items: { type: string } }
```

```typescript
// Astro SSR Loader
const { data, response } = await publicClient.GET('/public/jobs/{slug}', {
  params: { path: { slug }, query: { locale } }
});
if (response.status === 404) return Astro.redirect('/404', 404);
```

```java
@GetMapping("/api/v1/public/jobs/{slug}")
public ResponseEntity<PublicJobDetail> getPublicJob(
    @PathVariable String slug,
    @RequestParam(defaultValue = "vi") CmsLocale locale) {
  return ResponseEntity.ok(publicJobQueryService.getBySlug(slug, locale));
}
```

#### Endpoint 5 — Tạo & Lưu Nháp Nội dung CMS (`Content Draft`)
`POST /api/v1/cms/content` và `POST /api/v1/cms/content/{contentId}/revisions`

```yaml
paths:
  /cms/content/{contentId}/revisions:
    post:
      operationId: createCmsContentRevision
      tags: ["CMS Editorial"]
      security: [{ cmsSession: [], csrfToken: [] }]
      parameters:
        - name: contentId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: If-Match
          in: header
          required: true
          schema: { type: string, example: "\"v3\"" }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              additionalProperties: false
              required: [locale, title, summary, body]
              properties:
                locale: { type: string, enum: ["vi", "en", "zh-Hans", "ko", "ja"] }
                sourceViRevisionId: { type: ["string", "null"], format: uuid }
                title: { type: string, minLength: 5, maxLength: 300 }
                summary: { type: string, maxLength: 1000 }
                body: { type: object }
      responses:
        "201":
          description: Đã lưu revision nháp mới và tăng lock_version.
          headers:
            ETag: { schema: { type: string, example: "\"v4\"" } }
            Cache-Control: { schema: { type: string, example: "private, no-store" } }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/CmsRevisionDto" }
        "412": { $ref: "#/components/responses/Problem412" }
        "422": { $ref: "#/components/responses/Problem422" }
        "428": { $ref: "#/components/responses/Problem428" }
```

```typescript
const { data, response, error } = await cmsClient.POST('/cms/content/{contentId}/revisions', {
  params: { path: { contentId }, header: { 'If-Match': currentEtag } },
  headers: { 'X-CSRF-TOKEN': csrfToken },
  body: { locale: 'vi', title, summary, body }
});
```

```java
@PostMapping("/api/v1/cms/content/{contentId}/revisions")
public ResponseEntity<CmsRevisionDto> saveDraftRevision(
    @PathVariable UUID contentId,
    @RequestHeader(value = "If-Match", required = false) String ifMatch,
    @Valid @RequestBody CreateRevisionRequest request,
    @AuthenticationPrincipal AdminPrincipal admin) {
  long expectedVersion = ETagParser.requireStrongVersion(ifMatch); // throws 428 if missing
  var saved = editorialCommandService.createRevision(contentId, expectedVersion, request, admin.id());
  return ResponseEntity.status(HttpStatus.CREATED)
      .eTag("\"v" + saved.newLockVersion() + "\"")
      .cacheControl(CacheControl.noStore())
      .body(saved.revision());
}
```

#### Endpoint 6 — Xem trước Nội dung CMS (`Content Preview Token` & `Astro SSR Preview`)
`POST /api/v1/cms/content/{contentId}/preview-token` · `GET /internal/preview/{kind}/{id}?token=...`

- Để xem trước bản nháp trên đúng layout **Astro SSR (`apps/public-web`)** vượt ranh giới origin (`cms.minhducvina.vn` → `minhducvina.vn`) mà không chia sẻ cookie `__Host-mdv_admin`, CMS xin cấp một **opaque preview token dùng một lần (TTL 60 giây)** từ Spring Boot (`POST /cms/content/{contentId}/preview-token`). Astro SSR nhận request xem trước và gọi nội bộ `GET /internal/preview/{kind}/{id}?token=...` (xác thực HMAC + tiêu thụ token 1 lần), trả HTML với `Cache-Control: private, no-store` và `X-Robots-Tag: noindex, nofollow`.

```yaml
paths:
  /cms/content/{contentId}/preview-token:
    post:
      operationId: mintCmsPreviewToken
      tags: ["CMS Editorial"]
      security: [{ cmsSession: [], csrfToken: [] }]
      parameters:
        - name: contentId
          in: path
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [locale]
              properties:
                locale: { type: string, enum: ["vi", "en", "zh-Hans", "ko", "ja"] }
                revisionId: { type: ["string", "null"], format: uuid }
      responses:
        "201":
          description: Cấp token xem trước dùng 1 lần (hạn 60 giây).
          headers:
            Cache-Control: { schema: { type: string, example: "private, no-store" } }
          content:
            application/json:
              schema:
                type: object
                required: [previewToken, previewUrl, expiresAt]
                properties:
                  previewToken: { type: string }
                  previewUrl: { type: string, format: uri }
                  expiresAt: { type: string, format: date-time }

  /internal/preview/{kind}/{id}:
    get:
      operationId: consumeInternalPreview
      tags: ["Internal SSR"]
      description: Chỉ cho phép Astro SSR server gọi trên mạng Docker nội bộ (kèm X-MDV-Signature HMAC + single-use token).
      parameters:
        - name: kind
          in: path
          required: true
          schema: { type: string, enum: ["page", "article", "service", "job", "education", "block"] }
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: token
          in: query
          required: true
          schema: { type: string, minLength: 32, maxLength: 128 }
      responses:
        "200":
          description: Bản dựng xem trước theo locale yêu cầu (hoặc VI fallback).
          headers:
            Cache-Control: { schema: { type: string, example: "private, no-store" } }
            X-Robots-Tag: { schema: { type: string, example: "noindex, nofollow" } }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/CmsPreviewDto" }
        "401": { $ref: "#/components/responses/Problem401" }
```

```typescript
// CMS SPA xin token -> mở tab xem trước trên Astro SSR
const { data } = await cmsClient.POST('/cms/content/{contentId}/preview-token', {
  params: { path: { contentId } },
  headers: { 'X-CSRF-TOKEN': csrfToken },
  body: { locale: 'en', revisionId }
});
window.open(data.previewUrl, '_blank', 'noopener');
```

```java
@PostMapping("/api/v1/cms/content/{contentId}/preview-token")
public ResponseEntity<PreviewTokenResponse> mintPreviewToken(
    @PathVariable UUID contentId,
    @Valid @RequestBody PreviewRequest request,
    @AuthenticationPrincipal AdminPrincipal admin) {
  var minted = editorialPreviewService.mintSingleUseToken(contentId, request, admin.id(), Duration.ofSeconds(60));
  return ResponseEntity.status(HttpStatus.CREATED)
      .cacheControl(CacheControl.noStore())
      .body(minted);
}

@GetMapping("/internal/preview/{kind}/{id}")
public ResponseEntity<CmsPreviewDto> consumeInternalPreview(
    @PathVariable String kind,
    @PathVariable UUID id,
    @RequestParam String token) {
  return ResponseEntity.ok()
      .cacheControl(CacheControl.noStore())
      .header("X-Robots-Tag", "noindex, nofollow")
      .body(editorialPreviewService.consumeTokenAndRender(kind, id, token));
}
```

#### Endpoint 7 — Xuất bản Đa ngôn ngữ Nguyên tử (`Content Publish`)
`POST /api/v1/cms/content/{contentId}/publish`

```yaml
paths:
  /cms/content/{contentId}/publish:
    post:
      operationId: publishCmsContent
      tags: ["CMS Editorial"]
      security: [{ cmsSession: [], csrfToken: [] }]
      parameters:
        - name: contentId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: If-Match
          in: header
          required: true
          schema: { type: string, example: "\"v4\"" }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              additionalProperties: false
              required: [viRevisionId]
              properties:
                viRevisionId: { type: string, format: uuid }
                approvedForeignRevisions:
                  type: object
                  additionalProperties: { type: string, format: uuid }
                  description: Map từ locale (en, zh-Hans, ko, ja) sang revisionId đã APPROVED.
      responses:
        "200":
          description: Đã xuất bản nguyên tử và xếp hàng purge cache Astro qua Outbox.
          headers:
            ETag: { schema: { type: string, example: "\"v5\"" } }
            Cache-Control: { schema: { type: string, example: "private, no-store" } }
          content:
            application/json:
              schema:
                type: object
                required: [contentId, publishedSeq, publishedAt, fallbackLocales]
                properties:
                  contentId: { type: string, format: uuid }
                  publishedSeq: { type: integer, format: int64 }
                  publishedAt: { type: string, format: date-time }
                  fallbackLocales: { type: array, items: { type: string } }
        "412": { $ref: "#/components/responses/Problem412" }
        "422": { $ref: "#/components/responses/Problem422" }
        "428": { $ref: "#/components/responses/Problem428" }
```

```typescript
const { data } = await cmsClient.POST('/cms/content/{contentId}/publish', {
  params: { path: { contentId }, header: { 'If-Match': currentEtag } },
  headers: { 'X-CSRF-TOKEN': csrfToken },
  body: { viRevisionId, approvedForeignRevisions }
});
```

```java
@PostMapping("/api/v1/cms/content/{contentId}/publish")
public ResponseEntity<PublishResultDto> publishContent(
    @PathVariable UUID contentId,
    @RequestHeader(value = "If-Match", required = false) String ifMatch,
    @Valid @RequestBody PublishContentRequest request,
    @AuthenticationPrincipal AdminPrincipal admin) {
  long expectedVersion = ETagParser.requireStrongVersion(ifMatch);
  var result = editorialPublishService.publishAtomic(contentId, expectedVersion, request, admin.id());
  return ResponseEntity.ok()
      .eTag("\"v" + result.newLockVersion() + "\"")
      .cacheControl(CacheControl.noStore())
      .body(result.dto());
}
```

#### Endpoint 8 — Xác thực Phiên CMS & MFA (`/cms/session`, `/cms/session/mfa`)
`POST /api/v1/cms/session` · `POST /api/v1/cms/session/mfa` · `GET /api/v1/cms/session` · `DELETE /api/v1/cms/session`

```yaml
paths:
  /cms/session:
    get:
      operationId: getCmsSession
      tags: ["CMS Session"]
      responses:
        "200":
          description: Trạng thái phiên hiện tại và CSRF token cho CMS SPA.
          headers:
            Cache-Control: { schema: { type: string, example: "private, no-store" } }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/SessionState" }
    post:
      operationId: loginCmsSession
      tags: ["CMS Session"]
      security: [{ csrfToken: [] }]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [username, password]
              properties:
                username: { type: string, minLength: 3, maxLength: 80 }
                password: { type: string, format: password, minLength: 12, maxLength: 128 }
      responses:
        "200":
          description: Đăng nhập bước 1 thành công, yêu cầu bước MFA (hoặc đã xác thực).
          headers:
            Set-Cookie: { schema: { type: string, example: "__Host-mdv_admin=...; Path=/; HttpOnly; Secure; SameSite=Lax" } }
            Cache-Control: { schema: { type: string, example: "private, no-store" } }
          content:
            application/json:
              schema: { $ref: "#/components/schemas/SessionState" }
        "401": { $ref: "#/components/responses/Problem401" }
        "429": { $ref: "#/components/responses/Problem429" }
    delete:
      operationId: logoutCmsSession
      tags: ["CMS Session"]
      security: [{ cmsSession: [], csrfToken: [] }]
      responses:
        "204": { description: Đã hủy phiên trong PostgreSQL và xóa cookie. }

  /cms/session/mfa:
    post:
      operationId: verifyCmsMfa
      tags: ["CMS Session"]
      security: [{ cmsSession: [], csrfToken: [] }]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [challengeId, code]
              properties:
                challengeId: { type: string, format: uuid }
                code: { type: string, pattern: "^[0-9]{6}$" }
      responses:
        "200":
          description: MFA thành công, xoay vòng session ID và CSRF token.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/SessionState" }
        "401": { $ref: "#/components/responses/Problem401" }
        "422": { $ref: "#/components/responses/Problem422" }
```

```typescript
// Login + MFA Flow in Vite CMS
const { data: step1 } = await cmsClient.POST('/cms/session', {
  headers: { 'X-CSRF-TOKEN': bootstrapCsrf },
  body: { username, password }
});
if (step1?.state === 'MFA_REQUIRED') {
  const { data: active } = await cmsClient.POST('/cms/session/mfa', {
    headers: { 'X-CSRF-TOKEN': step1.csrfToken },
    body: { challengeId: step1.mfaChallengeId, code: totpCode }
  });
}
```

```java
@PostMapping("/api/v1/cms/session/mfa")
public ResponseEntity<SessionState> verifyMfa(
    @Valid @RequestBody MfaVerifyRequest request,
    HttpServletRequest httpReq, HttpServletResponse httpRes) {
  var state = cmsAuthService.completeMfaAndRotateSession(request, httpReq, httpRes);
  return ResponseEntity.ok()
      .cacheControl(CacheControl.noStore())
      .body(state);
}
```

---

## 5. Alternatives

1. **GraphQL thay cho REST OpenAPI 3.1.1:**
   - *Bác bỏ:* Phức tạp hóa HTTP caching (Caddy/CDN/Astro GET caching), multipart upload (`F04`/`F06`), và tăng diện tích tấn công (query depth/introspection) so với số lượng endpoint hữu hạn của MinhDucWeb.
2. **Code-First (sinh OpenAPI từ Javadoc/Annotations Java) thay cho Contract-First:**
   - *Bác bỏ:* Khiến team frontend (Astro + Vite CMS) bị phụ thuộc vào tiến độ viết controller Spring Boot và dễ phát sinh breaking change ngoài ý muốn khi tái cấu trúc Java DTO. Contract-First giúp chốt hợp đồng song song trước khi viết code.
3. **Đưa CMS và Public API chung một origin và dùng chung Bearer JWT:**
   - *Bác bỏ:* Tăng nguy cơ lộ token qua XSS trên trang public; tách biệt origin `cms.minhducvina.vn` và dùng session cookie `__Host-mdv_admin` an toàn hơn hẳn (xem chi tiết tại [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md)).

---

## 6. Trade-offs

- **Quy trình Contract-First thêm 1 bước cập nhật YAML + chạy `openapi-typescript`:** Làm PR thay đổi API dài hơn vài phút nhưng đổi lại **Zero type mismatch** giữa TypeScript (Astro + CMS) và Java, tự động kiểm soát bởi CI drift check.
- **Tách riêng DTO public (không chứa PII, cacheable) và DTO CMS (full revision + lock_version, `no-store`):** Tạo thêm một số schema ánh xạ ở tầng Spring Boot, nhưng loại bỏ hoàn toàn nguy cơ rò rỉ bản nháp chưa duyệt hoặc dữ liệu nội bộ ra trang public.
- **Cursor pagination không hỗ trợ nhảy thẳng tới "Trang 47":** Chấp nhận đánh đổi UX nhảy trang ngẫu nhiên (không cần thiết cho job board hay CMS queue) để đảm bảo hiệu năng `O(log N)` ổn định khi dữ liệu tăng trưởng.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Contract drift giữa `openapi.yaml` và Java Controller thực tế** | Cao | Bắt buộc chạy Spring Boot OpenAPI schema diff / MockMvc contract validation + `git diff --exit-code packages/api-client` trong CI. |
| **Client quên gửi hoặc gửi lại `Idempotency-Key` cũ cho payload mới** | Trung bình | Frontend hook tự sinh UUID mới mỗi lần reset/sửa payload; backend băm SHA-256 thân request và trả `409 Conflict` ngay nếu key trùng nhưng payload khác. |
| **CSRF token hết hạn giữa lúc ADMIN đang soạn bài dài** | Trung bình | CMS dùng cơ chế auto-save nháp cục bộ tạm thời hoặc refresh `GET /api/v1/cms/session` an toàn trước khi mất phiên, kết hợp cảnh báo phiên sắp hết hạn. |
| **Multipart `F04`/`F06` quá tải bộ nhớ JVM nếu nhận tệp lớn đồng thời** | Cao | Cấu hình `spring.servlet.multipart.max-file-size=5000000B` và `max-request-size=16000000B`, đặt `spring.servlet.multipart.location` trỏ về **cùng POSIX mount** với `quarantine/` và `private-storage/` để stream trực tiếp ra đĩa và `ATOMIC_MOVE` không phát sinh lỗi `EXDEV`. |

---

## 8. Implementation Guidance

1. Đặt file hợp đồng gốc tại `contracts/openapi/openapi.yaml` và chia `$ref` theo domain nếu vượt 1.500 dòng (`contracts/openapi/paths/*.yaml`, `schemas/*.yaml`), bundle lại bằng Redocly/OpenAPI CLI trước khi chạy `openapi-typescript`.
2. Cấu hình package `@minhduc/api-client` trong workspace `pnpm 12.25.1` xuất ra hai helper factory `createPublicClient(baseUrl)` và `createCmsClient(baseUrl)` (luôn bật `credentials: 'include'` cho `apps/cms` và tự gắn `X-CSRF-TOKEN`).
3. Trên Spring Boot `4.2.0`, cài đặt `@RestControllerAdvice` chuẩn hóa toàn bộ exception (`MethodArgumentNotValidException`, `OptimisticLockingFailureException`, `MaxUploadSizeExceededException`, Domain Exceptions) về đúng schema `ProblemDetails` RFC 9457 kèm `traceId` từ Micrometer Tracing.
4. Viết bộ Contract Integration Test bằng RestAssured / MockMvc cho đủ 8 endpoint trên (bao gồm happy path, `409`, `412`, `422`, `428`, `413`, `415`).

---

## 9. Acceptance Criteria

| Mã nghiệm thu | Tiêu chí kiểm chứng API & Contract |
|---|---|
| `AC-05` | `GET /api/v1/public/jobs` trả đúng danh sách khi kết hợp mọi tổ hợp filter trên cùng `job_option`, không trả tin đã đóng khi `status=ACTIVE`. |
| `AC-06` | `POST /api/v1/public/forms/F03/jobs/{jobId}/submissions` trả `422` (`JOB_CLOSED`) khi tin đã đóng hoặc quá `expiresAt`. |
| `AC-07`, `AC-15` | Toàn bộ 6 endpoint `/public/forms/F01..F06` kiểm tra đúng trường bắt buộc/tùy chọn; `F04`/`F06` chặn file vượt 3 tệp / `5,000,000` bytes / `15,000,000` bytes (`413`) hoặc sai định dạng thực (`415`/`422`). |
| `AC-08` | Gửi lặp với cùng `Idempotency-Key` và payload trả `201` + `Idempotency-Replayed: true`; cùng key khác payload trả `409`. |
| `AC-10`, `AC-11` | Toàn bộ endpoint `/api/v1/cms/**` trả `401` nếu chưa đăng nhập/MFA, `403` nếu thiếu `X-CSRF-TOKEN`, `428`/`412` nếu thiếu/sai `If-Match`. |
| `HD-04` | `contracts/openapi/openapi.yaml` vượt qua OpenAPI 3.1.1 linter, codegen `packages/api-client` sạch diff trên CI, toàn bộ endpoint trả lỗi chuẩn RFC 9457. |

---

## 10. References

1. [Master Requirements (`MDV2-REQ-01`)](../../requirements/master-requirements.md)
2. [Requirements Register (`MDV2-REQ-REG`)](../../requirements/requirements-register.md)
3. [Acceptance Baseline (`MDV2-AC-01`)](../../acceptance/acceptance-baseline.md)
4. [Functional Specification (`MDV2-FUNC-01`)](../../specifications/functional/MDV2-FUNC-01.md)
5. [Technical Specification (`MDV2-TECH-01`)](../../specifications/technical/MDV2-TECH-01.md)
6. Prototype source references: [`src/sharedformvalidation.ts`](../../../src/sharedformvalidation.ts), [`src/AttachmentPicker.tsx`](../../../src/AttachmentPicker.tsx), [`src/Contact.tsx`](../../../src/Contact.tsx), [`src/Education.tsx`](../../../src/Education.tsx), [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts)
7. P-ARCH Historical Reference (read-only): `docs/architecture/production/2026-11-30/OPENAPI-CONTRACT-CANDIDATE.yaml` trên nhánh lịch sử `docs/p-arch-production-20261130` (commit `14117ec5`).
8. Tài liệu liên kết trong bộ `S3-PRE-02`: [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md), [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md), [13 — End-to-End System Flows](./13-end-to-end-system-flows.md)
