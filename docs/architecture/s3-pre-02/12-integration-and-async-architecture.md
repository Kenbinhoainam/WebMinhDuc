# 12 — Integration and Async Architecture

**Document ID:** `S3-PRE-02-12`  
**Status:** Architecture Blueprint (Pre-Implementation Gate — `NOT APPROVED PRODUCTION BASELINE`)  
**Scope Owner:** A08 (Security & Integration Architecture)  
**Target Stack:** PostgreSQL `18.7` Transactional Outbox · Spring Boot `4.2.0` `@Scheduled` Workers · Google Sheets API v4 (6 Tabs) · Astro `7.4.14` Internal Purge Webhook  

---

## 1. Purpose

Tài liệu này thiết kế toàn bộ kiến trúc tích hợp ngoại vi và xử lý bất đồng bộ (Asynchronous Architecture) cho hệ thống **MinhDucWeb** theo triết lý **Lean Monolith — Zero Unnecessary Brokers at MVP**.

Mọi tác vụ nền và tích hợp ngoài (xuất Google Sheets 6 tab, làm mới cache Astro SSR sau khi xuất bản nội dung, xử lý biến thể ảnh WebP biên tập, thông báo quản trị) đều lấy bảng `outbox_event` và các bảng trạng thái trong **PostgreSQL 18.7** làm điểm tựa ACID, loại bỏ hoàn toàn độ phức tạp vận hành của Kafka, RabbitMQ, NATS, Redis hay Meilisearch ở giai đoạn MVP nhưng vẫn định rõ ngưỡng định lượng để mở rộng khi lưu lượng thực tế tăng trưởng.

---

## 2. Scope

### 2.1 Trong phạm vi
- Cơ chế **Transactional Outbox** (`outbox_event`) và worker phân tán dùng DB lease (`SELECT ... FOR UPDATE SKIP LOCKED`).
- Quy trình đồng bộ **Google Sheets 6 tab** (`F01`–`F06`) theo múi giờ `Asia/Ho_Chi_Minh`: Preflight, Frozen Snapshot, Out-of-tx Sync, Reconciliation và Manual Retry.
- Webhook vô hiệu hóa bộ nhớ đệm **Astro Cache Invalidation** (`POST /internal/cache/purge`) qua mạng nội bộ Docker ký HMAC-SHA256.
- Tách biệt pipeline xử lý Media biên tập (WebP derivatives + kiểm duyệt quyền sử dụng) với Private File Storage (`F04`/`F06`).
- Cô lập các dịch vụ có cổng phê duyệt (Gated Services): Email thông báo và AI (`AI-01..AI-10`).
- **Bảng Đánh giá Nhu cầu Hạ tầng (Infrastructure Need Assessment Table)** cho Redis, Meilisearch, Kafka, RabbitMQ, NATS và Object Storage (S3/MinIO).

### 2.2 Ngoài phạm vi
- Kết nối CRM hai chiều, SMS gateway hoặc webhook đối tác ngoài (`AC-26`, đang chờ phạm vi thương mại).
- Kích hoạt tính năng AI tự động hóa thực sự ở MVP (`AI-01..AI-10`, `AC-27`).

---

## 3. Current State

Trong prototype hiện tại trên nhánh `main`:
1. **Không có bất đồng bộ hay tích hợp thật:** [`src/admin-demo/LeadsPanel.tsx`](../../../src/admin-demo/LeadsPanel.tsx) chỉ hỗ trợ xuất CSV cục bộ trong trình duyệt qua `Blob` (`toCsv`), chưa kết nối Google Sheets API 6 tab.
2. **Không có cache invalidation:** [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts) gọi `recordPublication()` cập nhật trực tiếp bộ nhớ React client (`src/cms-public.ts`), không có quy trình SSR/cache purge giữa backend và Astro.
3. **Media tối ưu hóa tĩnh lúc build:** [`src/media-manifest.json`](../../../src/media-manifest.json) lưu trước danh sách các biến thể `.webp` (`480`, `960`, `1600`) được sinh bởi script Node (`scripts/optimize-media.mjs`) lúc build, chưa có pipeline xử lý động khi ADMIN upload ảnh mới.
4. **AI Mock cô lập:** `src/cms-demo-ai.ts` và `src/admin-demo/AiPanel.tsx` chỉ mô phỏng gợi ý văn bản mẫu trong prototype.

---

## 4. Proposed Design

### 4.1 Kiến trúc Tổng thể Outbox & Tích hợp

```mermaid
flowchart LR
    subgraph TX["Spring Boot ACID Transaction (PostgreSQL 18.7)"]
        Domain["Domain Write (Publish / Job / Export)"]
        Outbox["INSERT outbox_event (PENDING)"]
    end

    subgraph Worker["Spring @Scheduled Outbox Worker"]
        Poll["Poll via SELECT ... FOR UPDATE SKIP LOCKED + Lease"]
        Disp["Event Dispatcher (Idempotent Handlers)"]
    end

    Domain --> Outbox
    Outbox --> Poll
    Poll --> Disp
    Disp -->|"POST /internal/cache/purge (HMAC-SHA256)"| Astro["Astro 7.4.14 SSR Cache"]
    Disp -->|"OAuth / Service Account (Out-of-Tx)"| Sheets["Google Sheets API (6 Tabs F01..F06)"]
    Disp -->|"WebP Derivatives"| MediaFS["Public Media Volume"]
    Disp -.->|"Gated Port (PO Flag)"| Mail["Email Notification Adapter"]
```

### 4.2 Transactional Outbox (`outbox_event`) & DB Lease Worker

- **Cam kết nguyên tử:** Mọi sự kiện phát sinh từ thay đổi nghiệp vụ (`CONTENT_PUBLISHED`, `JOB_STATUS_CHANGED`, `MEDIA_DERIVATIVE_REQUESTED`, `ADMIN_ALERT_TRIGGERED`) được ghi vào `outbox_event` trong **cùng một ACID transaction** với thay đổi dữ liệu gốc. Không bao giờ có tình huống DB đã commit nhưng quên phát sự kiện (hoặc ngược lại).
- **Truy vấn worker an toàn đa instance:** Worker chạy theo chu kỳ ngắn (`@Scheduled(fixedDelayString = "1000")`) thực hiện claim lô nhỏ (ví dụ `batchSize = 20`):

```sql
WITH claimed AS (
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
FROM claimed
WHERE o.id = claimed.id
RETURNING o.*;
```

- **Retry & Dead Letter:** Nếu handler lỗi tạm thời (timeout mạng), worker tăng `attempt_count`, tính `next_attempt_at` theo Exponential Backoff (`10s → 30s → 2m → 10m`) và trả về `PENDING`. Sau tối đa `5` lần thử thất bại, chuyển sang `DEAD_LETTER` và tạo cảnh báo cho `ADMIN` trong CMS. (Riêng Google Sheets Export dùng máy trạng thái `lead_export_run` riêng để tuân thủ quy tắc **không tự động chạy bù ngầm**).

### 4.3 Đồng bộ Google Sheets 6 Tab (`F01`–`F06`)

Theo `MDV2-EXP-01`, `MDV2-EXP-02` và `AC-14`:
- **Cấu trúc đích:** Một Google Spreadsheet vận hành chứa đúng 6 tab riêng biệt tương ứng `F01`, `F02`, `F03`, `F04`, `F05`, `F06`.
- **Lịch chạy & Múi giờ:** Chạy thủ công theo nút bấm của `ADMIN` hoặc chạy định kỳ hằng ngày theo múi giờ **`Asia/Ho_Chi_Minh`** (`@Scheduled(cron = "0 0 18 * * *", zone = "Asia/Ho_Chi_Minh")` — giờ chạy cụ thể cấu hình qua tham số PO).

```mermaid
flowchart TD
    Start["Trigger: Manual by ADMIN or Daily Schedule (Asia/Ho_Chi_Minh)"] --> Lease["1. Acquire DB Lease on lead_export_run"]
    Lease --> Preflight["2. Preflight: Check Sheets Creds/Tabs & F03 PENDING_REVIEW Duplicates"]
    Preflight -->|"Blocked (Creds Error or Unresolved Duplicates)"| FailPre["Mark BLOCKED/FAILED + Notify ADMIN (No Auto Catchup)"]
    Preflight -->|"Passed"| Snap["3. Commit Frozen Snapshot in lead_export_item (PENDING)"]
    Snap --> CallAPI["4. Out-of-Tx Batch Append/Upsert to Google Sheets (6 Tabs)"]
    CallAPI -->|"All Rows OK"| Done["5a. Reconcile SYNCED -> Run COMPLETED"]
    CallAPI -->|"Partial / Network Error"| Partial["5b. Reconcile SYNCED vs FAILED -> Mark PARTIAL_FAILED + Alert ADMIN"]
    Partial -->|"ADMIN Fixes Issue & Clicks Manual Retry"| Retry["6. Retry ONLY PENDING/FAILED Items of Same Run"]
```

**Các nguyên tắc an toàn bắt buộc của Sheets Sync:**
1. **Preflight kép & Guard đồng thời:** Trước khi ghi bất kỳ dòng nào lên Sheets, `TX1` kiểm tra không tồn tại `lead_export_run` ở trạng thái `FAILED` / `PARTIAL_FAILED` còn sở hữu các `lead_export_item` chưa `SYNCED` (buộc hoàn tất hoặc hủy/đóng run lỗi trước khi mở run mới), kiểm tra kết nối & quyền ghi vào cả 6 tab, và truy vấn `lead_f03_duplicate_group WHERE resolution_status = 'PENDING_REVIEW'`. Theo chính sách `S3-PO-05` (`MDV2-DEC-007`), hệ thống hỗ trợ tùy chọn **chặn theo từng tab (`F03` block)** — tức chặn các hồ sơ/tab `F03` đang có trùng lặp chưa xử lý mà không làm tắc nghẽn xuất các tab độc lập (`F01`, `F02`, `F04`, `F05`, `F06`) — hoặc chặn toàn lô nếu PO chọn chế độ nghiêm ngặt.
2. **Frozen Snapshot (`EXPORT_IN_PROGRESS`) & Formula Sanitization:** Trong `TX2`, chốt danh sách `lead_export_item` vào PostgreSQL đồng thời chuyển `lead.export_eligibility` từ `ELIGIBLE` → `EXPORT_IN_PROGRESS` (gắn `active_export_run_id`) trước khi gọi HTTP. Mọi giá trị text trong `row_snapshot` đều qua bộ lọc chống CSV/Spreadsheet Formula Injection (thêm tiền tố `'` nếu bắt đầu bằng `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`).
3. **Không giữ transaction DB khi gọi Google API:** Toàn bộ lời gọi HTTPS tới `sheets.googleapis.com` nằm ngoài DB transaction.
4. **Không tự động chạy bù im lặng (No Silent Auto-Catchup):** Nếu lịch chạy hằng ngày thất bại hoặc bị chặn, hệ thống đánh dấu `FAILED` / `PARTIAL_FAILED`, ghi `audit_event`, hiển thị cảnh báo đỏ trong CMS (và gửi email nếu bật), chờ `ADMIN` kiểm tra và bấm **Thử lại thủ công (Manual Retry)** trên đúng `export_run_id` đó (chỉ gửi các `lead_export_item` chưa `SYNCED`, tránh trùng dòng trên Google Sheets).

### 4.4 Webhook Vô hiệu hóa Cache Astro (`/internal/cache/purge`)

Khi `ADMIN` xuất bản hoặc cập nhật trạng thái tin tuyển dụng / bài viết:
1. Transaction xuất bản ghi `outbox_event` (`event_type = 'CONTENT_PUBLISHED'`, `idempotency_key`, `payload = { contentId, kind, slug, locales, publishedSeq }`).
2. Outbox Worker gửi `POST http://public-web:4321/internal/cache/purge` qua mạng nội bộ Docker (nhắm thẳng tới **bộ nhớ đệm SSR nội bộ của Astro Node runtime**, trong khi Caddy đóng vai trò **pass-through TLS reverse proxy** không lưu bản sao cache HTML riêng gây lệch trạng thái).
3. Request mang các header bảo mật:
   - `X-MDV-Timestamp`: Unix epoch seconds (từ chối nếu lệch quá `60s`).
   - `X-MDV-Signature`: `HMAC-SHA256(internalPurgeSecret, timestamp + "." + rawJsonBody)`.
4. Astro Node SSR server xác minh chữ ký, xóa trực tiếp các mục cache trong SSR cache của mình theo `routeKeys` bị ảnh hưởng (ví dụ `/jobs`, `/jobs/{slug}`, `/en/jobs/{slug}`, `/news/{slug}`, `/sitemap.xml`, trang chủ nếu là tin nổi bật) và trả `200 OK`. Nếu `public-web` container đang khởi động lại, Outbox Worker tự động retry theo exponential backoff mà không mất sự kiện cập nhật.

### 4.5 Pipeline Media Biên tập vs Private File Storage

- **Editorial Media (Công khai có kiểm soát):**
  1. `ADMIN` upload ảnh vào `POST /api/v1/cms/media` → qua Apache Tika + ClamAV sync scan.
  2. Tệp gốc sạch lưu vào vùng biên tập nguồn, phát sự kiện `MEDIA_DERIVATIVE_REQUESTED` vào `outbox_event`.
  3. Worker tạo các biến thể `.webp` chuẩn hóa theo bề rộng (`480px`, `960px`, `1600px`), loại bỏ EXIF GPS/nhạy cảm, ghi metadata `width_px`, `height_px`, `variants_manifest` vào `media_asset`.
  4. **Cổng quyền sử dụng (`PO-MEDIA-01`, `PO-MEDIA-02`):** Ảnh chỉ được phục vụ ra Public (`/media/public/**`) và cho phép gắn vào bài viết xuất bản khi `scan_status = 'CLEAN'` và `usage_status = 'APPROVED'`, đồng thời mang theo thuộc tính `origin_type` (`company` hoặc `illustration`).
- **Private Candidate Attachments (`F04` / `F06`):**
  - Không tạo biến thể công khai, không cấp URL công khai, lưu riêng tại volume `/var/lib/mdv/private-storage` (`0640`), chỉ đọc qua stream API xác thực `ADMIN`.

### 4.6 Các Dịch vụ Có Cổng Phê duyệt (Gated Email & Optional AI)

1. **Email Notifications (`NotificationPort`):** Khai báo abstraction gửi email thông báo cho `ADMIN` khi xuất Google Sheets lỗi hoặc có `F01` mới. Tại runtime, nếu cấu hình SMTP/SES chưa được PO cấp phép/cấu hình, hệ thống dùng `InAppAdminNotificationAdapter` (hiển thị banner + badge trong CMS) mà không làm lỗi luồng chính.
2. **AI Services (`AiAssistantPort` — `MDV2-AI-01`, `AC-27`):** Tắt mặc định (`mdv.ai.enabled=false`). Mọi khả năng hỗ trợ dịch nháp hay tóm tắt nếu được mua thêm ở phụ lục riêng sẽ giao tiếp qua `AiAssistantPort` với chế độ **chỉ tạo bản nháp chờ người duyệt (`DRAFT`)**, tuyệt đối không tự động xuất bản hoặc gửi PII ứng viên ra API AI ngoài.

### 4.7 Bảng Đánh giá Nhu cầu Hạ tầng (Infrastructure Need Assessment Table)

| Công nghệ | Phán quyết tại MVP | Use Case mục tiêu | Giải pháp PostgreSQL / Spring đơn giản hơn tại MVP | Ngưỡng định lượng để kích hoạt áp dụng (Trigger Condition) | Chi phí & Gánh nặng vận hành | Rủi ro nếu áp dụng sớm (Premature Adoption) |
|---|---|---|---|---|---|---|
| **Redis** | **`NOT NEEDED AT MVP`** | Cache session ADMIN, rate limit phân tán, cache HTML/DTO | **Spring Session JDBC** trên PostgreSQL 18.7; rate limit cục bộ qua Caddy + Bucket4j in-memory; HTTP cache ở Caddy/Astro SSR + `/internal/cache/purge`. | > 50 ADMIN đồng thời, hoặc cần > 2 instance Spring Boot sau load balancer với rate limit đồng bộ toàn cục (`> 500 req/s` dynamic API), hoặc p95 DB session lookup > 15 ms. | Thêm container/managed service (~15–30 USD/tháng), cấu hình eviction/persistence (RDB/AOF), giám sát bộ nhớ & HA sentinel. | Chia tách trạng thái phiên và dữ liệu giao dịch; nguy cơ mất session hoặc lệch cache khi không cấu hình đồng bộ đúng. |
| **Meilisearch** | **`NOT NEEDED AT MVP`** | Tìm kiếm full-text tin tuyển dụng và tra cứu hồ sơ CMS có lỗi gõ dấu | PostgreSQL `pg_trgm` + `unaccent` + chỉ mục tổ hợp `idx_job_option_ac05_filter` (phù hợp cho vài trăm–vài nghìn tin việc làm và < 100k lead). | Số lượng tin tuyển dụng active > 10,000 bản ghi hoặc tổng `lead` > 500,000 dòng khiến truy vấn tìm kiếm `pg_trgm` vượt p95 > 150 ms hoặc cần ranking/typo tolerance phức tạp. | Thêm engine Rust + volume index riêng, phải duy trì pipeline đồng bộ CDC/Outbox hai chiều, tốn RAM (~1–2 GB) và sao lưu riêng. | Dữ liệu hiển thị bị lệch (eventual consistency) khiến tin vừa đóng trên PostgreSQL vẫn xuất hiện trên kết quả search (`AC-06` hazard). |
| **Kafka** | **`NOT NEEDED AT MVP`** | Event streaming lưu lượng cực lớn, replay đa consumer | **PostgreSQL Transactional Outbox** (`outbox_event`) + `SKIP LOCKED` worker. | Lưu lượng sự kiện > 5,000 events/giây hoặc cần > 5 microservice độc lập tiêu thụ chung dòng sự kiện lịch sử dài hạn. | Cụm ZooKeeper/KRaft + Broker nặng nề (tối thiểu 4–8 GB RAM), schema registry, giám sát consumer lag, kỹ năng vận hành chuyên sâu. | Over-engineering nghiêm trọng cho 1 monolith Spring Modulith, làm chậm tiến độ giao hàng và tăng gấp nhiều lần chi phí VPS/Cloud. |
| **RabbitMQ** | **`NOT NEEDED AT MVP`** | Hàng đợi tác vụ nền (xuất Sheets, tạo WebP, gửi email) | **PostgreSQL Transactional Outbox** + Spring `@Scheduled` + DB lease. | Số lượng tác vụ bất đồng bộ > 500 jobs/phút liên tục hoặc cần định tuyến topic/fanout phức tạp giữa nhiều worker pool tách rời. | Thêm Erlang runtime broker, quản lý dead-letter exchange, clustering, mất tính nguyên tử nếu không dùng kèm Outbox pattern. | Vẫn phải viết Outbox để tránh dual-write problem giữa DB và RabbitMQ, tức là tốn công gấp đôi tại MVP. |
| **NATS** | **`NOT NEEDED AT MVP`** | Messaging độ trễ siêu thấp giữa nhiều microservices | Giao tiếp trực tiếp nội bộ Docker (`HTTP + HMAC`) giữa Spring Boot và Astro cho `/internal/cache/purge`, và Outbox cho tác vụ bền vững. | Kiến trúc chuyển sang > 5 dịch vụ phân tán cần RPC/pub-sub sub-millisecond vượt ngưỡng HTTP nội bộ. | Thêm cluster NATS JetStream, cấu hình TLS/auth nội bộ và theo dõi stream ack. | Tăng độ phức tạp mạng nội bộ mà không mang lại giá trị nghiệp vụ nào cho lưu lượng B2B/B2C hiện tại. |
| **Object Storage (S3 / MinIO)** | **`LOCAL FS + OFF-HOST BACKUP AT MVP / OBJECT STORAGE AT SCALE`** | Lưu trữ lâu dài CV `F04`/`F06`, tệp nguồn media và bản sao lưu | Volume cục bộ gắn ngoài webroot (`/var/lib/mdv/private-storage` và `public-media`, phân quyền chặt `0640`, `noexec`) kết hợp **Off-host Encrypted Backup** hằng ngày. Đóng gói qua interface `BinaryStoragePort`. | Tổng dung lượng tệp > 50 GB, hoặc triển khai > 1 node backend (multi-host horizontal scaling) đòi hỏi shared storage không gắn cục bộ một VPS. | MinIO tự host tốn thêm RAM/disk overhead và cấu hình bucket policy; S3 managed phát sinh chi phí egress/API request và phụ thuộc nhà cung cấp. | Thiết kế qua `BinaryStoragePort` ngay từ đầu giúp chuyển từ `LocalFsStorageAdapter` sang `S3StorageAdapter` sau này chỉ bằng cấu hình mà không sửa logic nghiệp vụ. |

---

## 5. Alternatives

1. **Dùng Spring `@Async` thuần bộ nhớ thay cho `outbox_event`:**
   - *Bác bỏ:* Nếu container Spring Boot khởi động lại hoặc OOM ngay sau khi DB commit xuất bản bài viết hoặc đóng job, sự kiện purge cache Astro bị mất vĩnh viễn dẫn đến public website hiển thị dữ liệu cũ.
2. **Đồng bộ Google Sheets trực tiếp theo từng lần người dùng bấm Gửi form (Real-time per-submission write):**
   - *Bác bỏ:* Google Sheets API có rate limit nghiêm ngặt (`~60 writes/phút/project`), độ trễ cao (300–1500 ms) và sẽ làm hỏng trải nghiệm nộp form `F03` trên di động hoặc lọt bản ghi trùng `F03` chưa qua kiểm duyệt của ADMIN (`AC-12`, `AC-13`, `AC-14`). Batch export theo lịch/thủ công qua `lead_export_run` giải quyết triệt để vấn đề này.
3. **Dùng Polling định kỳ từ Astro sang Spring Boot thay cho Push Purge Webhook:**
   - *Bác bỏ:* Nếu TTL ngắn (5s) sẽ gây tải vô ích lên backend; nếu TTL dài (10 phút) sẽ vi phạm kỳ vọng bài viết/tin tuyển dụng mới đóng xuất hiện chậm trên Public Web sau khi `ADMIN` bấm Publish. Push webhook qua `/internal/cache/purge` đạt độ trễ cập nhật dưới 1–2 giây mà giữ được TTL cache cao khi không có thay đổi.

---

## 6. Trade-offs

- **PostgreSQL Outbox Polling (`1s` delay):** Có độ trễ lan truyền khoảng `0.5–1.5 giây` từ lúc `ADMIN` bấm Publish đến khi Astro nhận `/internal/cache/purge` (chấp nhận được hoàn toàn cho CMS doanh nghiệp), đổi lại **loại bỏ 100% broker rời** và đảm bảo không mất sự kiện.
- **Local Filesystem qua `BinaryStoragePort` ở MVP:** Ràng buộc backend chạy single-node (vertical scaling) ở giai đoạn đầu, đổi lại tiết kiệm chi phí hạ tầng và đơn giản hóa sao lưu đồng bộ giữa DB và thư mục tệp; sẵn sàng nâng cấp lên S3/MinIO qua adapter pattern khi đạt trigger.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Hết hạn OAuth / thu hồi quyền Service Account trên Google Sheets** | Cao | Bước Preflight của `lead_export_run` kiểm tra quyền ghi trước khi chốt `SYNCED`; lỗi ngay tại Preflight không làm mất dữ liệu `lead` trong PostgreSQL và tạo cảnh báo ADMIN để manual retry sau khi cấp lại quyền. |
| **Google Sheets bị người dùng sửa tay cấu trúc cột/tên tab** | Trung bình | Khóa bảo vệ range/header trên Sheets cho tài khoản vận hành (protected ranges); Preflight xác nhận sự tồn tại của đủ 6 tên tab (`F01`..`F06`) trước khi ghi. |
| **Astro container tạm không phản hồi khi Outbox gửi `/internal/cache/purge`** | Thấp–TB | Outbox worker retry với exponential backoff; ngoài ra Caddy/Astro vẫn có `s-maxage` hữu hạn (ví dụ `300s`) làm lớp bảo hiểm tối đa cho cache public. |
| **Đầy ổ đĩa do biến thể WebP hoặc tệp upload** | Trung bình | Giám sát ngưỡng sử dụng disk (cảnh báo ở `70%` và `85%`), áp dụng TTL dọn thư mục Quarantine và thực thi chính sách retention `PO-R2-01` khi được duyệt. |

---

## 8. Implementation Guidance

1. **Đóng gói Port & Adapter:**
   - `BinaryStoragePort` (`LocalFsStorageAdapter` ở MVP, sẵn sàng `S3StorageAdapter`).
   - `SheetsExportGateway` (triển khai bằng Google API Java Client + Google Auth Service Account JSON từ Secret Manager, chạy hoàn toàn ngoài `@Transactional`).
   - `PublicCachePurgeClient` (dùng Spring `RestClient` với connect/read timeout `3s` tới `http://public-web:4321/internal/cache/purge`, nhắm thẳng Astro Node SSR cache).
2. **Idempotent Sheets Write:** Trên mỗi tab `F01`..`F06`, cột đầu tiên luôn là `reference_code` (hoặc `lead_id`). Trước khi `append`, kiểm tra hoặc dùng logic upsert theo `reference_code` để đảm bảo manual retry không tạo hai hàng giống nhau nếu mạng bị ngắt ngay sau khi Google đã ghi thành công.
3. **Image Processing Library:** Dùng thư viện Java thuần nhẹ hoặc `libvips`/`webp-imageio` trong container backend/worker để chuyển đổi JPEG/PNG sang WebP (`480`, `960`, `1600`) có giới hạn kích thước pixel tối đa (chống image bomb/decompression bomb!).

---

## 9. Acceptance Criteria

| Mã nghiệm thu | Tiêu chí kiểm chứng Tích hợp & Bất đồng bộ |
|---|---|
| `AC-14` | Xuất đủ 6 tab `F01`–`F06`; Preflight phát hiện mất kết nối hoặc còn trùng `F03` chưa xử lý; giả lập lỗi mạng giữa chừng tạo `PARTIAL_FAILED` + thông báo ADMIN; bấm Manual Retry hoàn tất đúng các dòng còn thiếu mà không nhân đôi dòng đã ghi. |
| `AC-10`, `AC-06` | Sau khi Publish nội dung hoặc đóng `job` trong CMS, `outbox_event` kích hoạt `/internal/cache/purge` thành công và trang Astro public phản ánh trạng thái mới trong vài giây mà không cần restart container. |
| `AC-15`, `PO-MEDIA-01` | Media upload tạo đủ biến thể WebP, ảnh chưa `APPROVED` quyền sử dụng bị chặn xuất bản ra public; tệp `F04`/`F06` chỉ nằm tại Private Storage. |
| `AC-27`, `MDV2-AI-01` | Hệ thống vận hành đầy đủ toàn bộ chức năng MVP khi tắt `AiAssistantPort`, không cài đặt Redis/Meilisearch/Kafka/RabbitMQ/NATS. |

---

## 10. References

1. [Master Requirements (`MDV2-REQ-01`)](../../requirements/master-requirements.md)
2. [Requirements Register (`MDV2-REQ-REG`)](../../requirements/requirements-register.md)
3. [Acceptance Baseline (`MDV2-AC-01`)](../../acceptance/acceptance-baseline.md)
4. [Decision and Change Register (`MDV2-DEC-01`)](../../decisions/decision-log.md)
5. [Technical Specification (`MDV2-TECH-01`)](../../specifications/technical/MDV2-TECH-01.md)
6. Prototype source references: [`src/admin-demo/LeadsPanel.tsx`](../../../src/admin-demo/LeadsPanel.tsx), [`src/admin-demo-data.ts`](../../../src/admin-demo-data.ts), [`src/media-manifest.json`](../../../src/media-manifest.json), [`src/cms-demo-store.ts`](../../../src/cms-demo-store.ts)
7. Tài liệu liên kết trong bộ `S3-PRE-02`: [09 — Database Architecture and ERD](./09-database-architecture-and-erd.md), [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md), [11 — Security and Privacy Architecture](./11-security-and-privacy-architecture.md), [13 — End-to-End System Flows](./13-end-to-end-system-flows.md)
