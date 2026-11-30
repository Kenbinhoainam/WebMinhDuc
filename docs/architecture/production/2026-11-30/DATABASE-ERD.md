# DATABASE-ERD

**P-ARCH · Candidate · 30/11/2026.** Mô hình logic PostgreSQL phục vụ Production Implementation Gate. Định danh bên dưới là đề xuất thiết kế. Kiểu dữ liệu và cấu trúc cần được chốt với OpenAPI, chính sách lưu trữ và đặc tả nghiệp vụ trước migration đầu tiên.

## 1. Phạm vi và nguồn

- Xây trên nhu cầu Sprint 1 đã xác nhận, đặc biệt L1–L4, H1–H5, T1–T4, F01–F09. Sáu bộ trạng thái H3 thuộc nghiệp vụ production. Chi tiết cạnh chuyển trạng thái và phân công còn chờ đặc tả.
- PostgreSQL lưu dữ liệu nghiệp vụ bền vững. Spring Boot là nơi duy nhất ghi dữ liệu. Nội dung công khai đi qua public read service chỉ phục vụ bản đang xuất bản. Dữ liệu F01–F06 và tệp ứng viên có đường đọc riêng cho ADMIN.
- Trợ lý AI bốn kênh và trường truy vết là phần mở rộng đã chọn để mô phỏng. Schema AI chỉ triển khai khi có duyệt phạm vi và hợp đồng dữ liệu production. Giá trị seed, mã REV-SEED/DEMO và hồ sơ mẫu chỉ dùng fixture tổng hợp.
- Đối chiếu [Sprint 1 Requirements Register](https://github.com/Kenbinhoainam/WebMinhDuc/blob/175c2ccda5e352b95373c58d34118fead8892e55/docs/sprint-1/requirements-register.md), [MDV2-REQ-01](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/requirements/master-requirements.md), [Issue #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16), [ADR-0001 ở PR #17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17) và [CMS approval #23](https://github.com/Kenbinhoainam/WebMinhDuc/pull/23).

## 2. Nội dung, ngôn ngữ và Media

```mermaid
erDiagram
    direction TB
    CONTENT_ITEM ||--o{ CONTENT_LOCALE : groups
    CONTENT_LOCALE ||--o{ CONTENT_REVISION : versions
    CONTENT_REVISION ||--o| TRANSLATION_APPROVAL : approves
    CONTENT_REVISION ||--o{ CONTENT_REVISION_MEDIA : references
    MEDIA_ASSET ||--o{ CONTENT_REVISION_MEDIA : used_by
    CONTENT_ITEM ||--o{ PUBLICATION_EVENT : records
    CONTENT_ITEM ||--o| JOB : specializes
    JOB ||--o{ JOB_OPTION : offers
    CONTENT_REVISION ||--o{ JOB_REVISION_OPTION : versions
```

| Quan hệ | Trường chính và ràng buộc đề xuất |
| --- | --- |
| `content_item` | `id uuid PK`, `kind`, `route_namespace`, `slug`, `lock_version bigint`, `created_by`, `created_at timestamptz`, `archived_at`. `kind` theo enum contract đã chốt gồm các nhóm page, bài viết, dịch vụ, việc làm, tuyển sinh và cấu hình site. `UNIQUE(route_namespace, slug)` giữ slug lower-case chung qua locale, tránh trùng giữa các kind dùng cùng endpoint. Backend dẫn xuất namespace, public route tra đúng namespace bằng cấu hình đã phê duyệt. Thay slug đã công bố đi qua quyết định redirect và kiểm canonical. |
| `content_locale` | `(item_id, locale) PK`. Locale là `vi/en/zh-Hans/ko/ja`. FK composite cho `working_revision_id`, `review_requested_revision_id` nếu quy trình dùng hàng đợi kiểm tra và `published_revision_id` tới chính cặp `(item_id, locale)`. Các pointer có thể null theo lifecycle. Các FK vòng cài sau khi tạo bảng. Insert locale trước, insert revision, cập nhật pointer trong transaction. Gửi kiểm tra, trả về nháp và hoàn tất review ghi sự kiện gắn với revision cụ thể. |
| `content_revision` | `id uuid PK`, `item_id`, `locale`, `revision_no`, `parent_revision_id`, `source_revision_id` nếu là bản dịch, `title`, `summary`, `body jsonb` theo schema khối whitelist của loại nội dung, `schema_version`, `meta_title`, `meta_description`, `author_id`, `created_at`. `UNIQUE(item_id, locale, revision_no)` và `UNIQUE(item_id, locale, id)`. FK parent cùng locale. Source là revision `vi` của cùng item, được kiểm bằng FK composite với cột locale nguồn cố định. Giữ bản đã insert bất biến. |
| `translation_approval` | `revision_id PK/FK`, `approved_by`, `approved_at`, FK hoặc snapshot tham chiếu người phụ trách ngoại ngữ theo quyết định PO. Approval thuộc đúng revision và source VI đã đối chiếu. Tạo revision mới cần approval mới. Việc thu hồi bản đã phát hành là chuyển publication có audit. |
| `publication_event` | `id uuid PK`, `item_id`, `locale`, `previous_revision_id`, `revision_id`, `action`, `published_at`, `actor_id`. FK tới item/locale và cùng phạm vi revision. Giữ lịch sử xuất bản/gỡ xuất bản. Public projection lấy bản hiện hành từ pointer. Khóa revision giúp replay đúng nội dung và Media. |
| `media_asset` | `id uuid PK`, `object_key`, `object_version`, `sha256`, `mime_type`, `size_bytes`, `width`/`height`, `status`, `rights_state`, `provenance`, `default_alt`, `default_caption`. Khóa object bất biến, FK công khai chỉ trỏ rendition sạch/đã duyệt. Điều chỉnh mặc định Media chỉ áp dụng khi gắn ảnh tiếp theo. Thay file là asset/version mới. |
| `content_revision_media` | `(revision_id, slot_key) PK`, `asset_id FK`, `alt`, `caption`. Đồng nhất gắn ảnh theo slot. Dữ liệu mô tả lưu cố định theo revision. Giữ asset còn tham chiếu từ bản xuất bản/hồ sơ lịch sử theo chính sách và xử lý riêng yêu cầu gỡ quyền sử dụng. |

**Quy tắc xuất bản.** Mỗi thao tác ghi đối chiếu `If-Match` với `content_item.lock_version`. Xác nhận dữ liệu revision, quyền, source VI và Media sạch/được phép, dùng khóa item để tránh xuất bản cạnh tranh. Công bố nguyên tử danh sách locale và revision được chỉ định. Xuất bản tiếng Việt trước hoặc trong cùng transaction với các bản dịch. Cập nhật pointer, projection nghiệp vụ nếu có và `publication_event` cùng transaction. Chỉ yêu cầu Next.js revalidate sau commit. Khi revalidate lỗi, ghi việc cần thử lại theo cơ chế bền vững giới hạn và TTL đã thống nhất. Một revision đang công bố có thể giữ nguyên trong lúc working revision thay đổi.

**Quy tắc bản dịch.** Ngôn ngữ đích chỉ trả bản đã duyệt và đã xuất bản. Khi thiếu, public DTO trả `requestedLocale`, `contentLocale=vi` và `fallback=true` để hiển thị nhãn và quyết định metadata chuẩn. Candidate giữ bản dịch đã phát hành khi VI có revision mới và đánh dấu cần đối chiếu trong ADMIN. PO chốt tiêu chí buộc fallback khi bản dịch cũ có sai khác nghiệp vụ hoặc thông tin nhạy cảm về thời gian. Với Việc làm và Tuyển sinh, trạng thái mở/đóng lấy từ domain chung cho mọi locale.

**Khóa lọc nghiệp vụ.** `service`, `job` và `education_program` dùng `content_item_id PK/FK`, `code UNIQUE` và các cột kiểu rõ. `job` giữ `internal`, `status` và `expires_at`. `job_option` giữ khóa `(job_id, option_key)` và các chiều `region_code`, `industrial_zone_code`, `employment_type`, `skill_level`, `shift_type`, `work_schedule` theo từng phương án tuyển. `job_revision_option` giữ bộ phương án xác định bởi `(revision_id, option_key)` tại revision VI. Program có `status`, `delivery_mode`. Service có thứ tự và nhóm. Các thuộc tính nghiệp vụ nháp khác nằm trong bảng `job_revision_attributes`, `program_revision_attributes` và `service_revision_attributes` có FK tới revision VI. Khi publish VI, cập nhật trường trạng thái và thay tập phương án hiện hành trong cùng transaction, kèm FK `published_revision_id`. Public list dùng một `EXISTS` trên cùng một dòng phương án với toàn bộ predicate lọc, theo AC-05. F03 khóa hàng job và kiểm `expires_at` bằng đồng hồ máy chủ trước khi tạo bản ghi mới. F04 đối chiếu tin nội bộ nếu có job binding. F06 kiểm chương trình được chọn theo quy tắc PO duyệt.

## 3. ADMIN, hồ sơ và xuất dữ liệu

```mermaid
erDiagram
    direction TB
    ADMIN_USER ||--o{ ADMIN_SESSION : owns
    ADMIN_USER |o..o{ LEAD : assigned
    LEAD ||--o| LEAD_PRIVATE_DATA : contains
    LEAD ||--o{ LEAD_ATTACHMENT : references
    LEAD ||--o{ LEAD_HISTORY : records
    LEAD ||--o{ LEAD_EXPORT_ITEM : included
    LEAD_EXPORT_RUN ||--o{ LEAD_EXPORT_ITEM : tracks
```

| Quan hệ | Trường chính và ràng buộc đề xuất |
| --- | --- |
| `admin_user` / `admin_session` | Định danh ADMIN cá nhân ổn định, một role đã xác nhận. Trạng thái khóa tài khoản và khóa tham chiếu hệ xác thực. Session phía server, thời hạn/thu hồi theo tài liệu Security. Khi dùng session JDBC, dùng schema tương thích Spring Session theo bản đã khóa. FK tới actor giữ ID kỹ thuật kể cả khi tài khoản vô hiệu hóa. |
| `lead` | `id uuid PK`, `receipt_code UNIQUE` ngẫu nhiên, `form_code`, `status_code`, `assigned_admin_id` và/hoặc `department_code`, `job_id`, `program_id`, `service_id` tùy loại, `origin`, `created_at`, `updated_at`, `row_version`. FK composite `(form_code, status_code)` tới `lead_status_catalog` seed theo H3. Constraint F03 bắt buộc job và chỉ nhận loại ngoài nội bộ ở tầng nghiệp vụ. F05/F06 phân biệt không chọn, `OTHER` và `PROGRAM` cùng `program_id` bằng CHECK. FK có kiểm soát xóa để bảo toàn lịch sử nguồn. |
| `lead_private_data` | `lead_id PK/FK`, thông tin liên hệ và `fields jsonb` theo schema DTO từng biểu mẫu, `schema_version`. Các trường bắt buộc được kiểm ở API và invariants thiết yếu tại persistence. Nội dung tự do, kết quả xử lý, thông tin công ty và UTM/raw identifiers được phân loại theo Privacy. Chỉ nhận danh sách UTM cho phép, fallback nguồn `UNKNOWN`. Tách quyền truy cập và lưu trữ khỏi nội dung công khai. |
| `lead_attachment` | `id uuid PK`, `lead_id FK`, `slot_no` (1–3), `object_key UNIQUE`, `display_name`, MIME xác minh, size byte và checksum. `UNIQUE(lead_id, slot_no)` và giới hạn theo tệp. Kiểm tổng byte với khóa lead khi gắn tệp. Chỉ F04/F06. Candidate intake chỉ commit các tệp sạch đã xác minh. File staging/quarantine có trạng thái và TTL riêng. Download phải xác thực/quyền tại thời điểm tải. |
| `lead_history` / `audit_event` | Theo dõi sự kiện nhận, phân công/chuyển giao, đổi trạng thái, gộp, tải tệp, xuất và xóa. `event_id`, actor đã xác thực hoặc `SYSTEM`, ID nghiệp vụ, event type, thời điểm, mã kết quả/lý do, metadata danh sách cho phép và correlation ID. History giữ thay đổi trạng thái/owner. Audit không giữ thông tin liên hệ, nội dung CV hoặc URL tải. Dùng audit quyền ghi append-only cho application role. Xóa PII vẫn giữ vết tối thiểu theo chính sách. |
| `lead_intake_key` | `(form_code, key_hash) PK`, `request_digest` keyed, `lead_id FK`, `expires_at`. Cùng key/cùng request trả lại receipt nếu còn hiệu lực, khác request trả conflict. TTL chờ chốt. Khóa tách khỏi nhận diện trùng nghiệp vụ. Receipt là xác nhận tiếp nhận, không cấp quyền xem hồ sơ. |
| `lead_f03_duplicate_group` / `lead_merge` | Nhóm keyed HMAC của điện thoại chuẩn hóa và job ID, `(job_id, phone_token) UNIQUE` trên group, giữ key version phục vụ rotation. Nhiều lead cùng group vẫn được nhận. `lead_merge` liên kết hồ sơ nguồn và bản chính, actor, lý do, thời điểm. Trong transaction khóa group trước, kiểm phiên bản, từ chối tự gộp/gộp khác job/vòng liên kết, đánh dấu đã xử lý và audit. Quy tắc chọn bản chính/trường thắng và ẩn nguồn đang chờ PO. |
| `lead_export_run` / `lead_export_item` | Run ghi `id`, trigger manual/daily, destination key, danh sách `form_code`, thời điểm, trạng thái kiểm trùng/kết nối, actor, kết quả vận hành. Item giữ run, lead ID, phiên bản nghiệp vụ, khóa dòng từ xa, trạng thái và kết quả đối chiếu. Unique định danh chạy theo lịch và unique khóa idempotent cho thao tác dòng. Dùng sổ trạng thái để phân biệt lỗi ghi với phản hồi timeout. Bản xuất Google Sheets gồm sáu tab sau phê duyệt quyền và cột. Không giữ bản sao PII toàn bộ trong journal. Khi lỗi, notify ADMIN và cần retry thủ công. |
| `ai_draft` *(mở rộng)* | `id uuid PK`, `source_revision_id FK`, `channel`, `editor_id`, `generated_at`, nội dung nháp và `content_item_id` nếu chuyển thành bài nháp. Chỉ chọn nguồn đã công bố tại thời điểm tạo. Dùng snapshot nguồn + provenance để kiểm tra áp dụng hạn mức/quyền và trace. |

`F09` đã ghi nhận lưu tập trung, giai đoạn đầu xóa có ghi vết theo thao tác ADMIN. Thiết kế retention, quyền yêu cầu xóa, thời hạn xử lý và xử lý dữ liệu được phục hồi phải được chốt trước khi nhận dữ liệu thật. Tách dữ liệu nghiệp vụ cần xóa khỏi audit kỹ thuật. Quy trình xóa phải xử lý bảng PII, file gốc/rendition riêng, nhóm trùng và bản xuất liên quan. Có thể giữ record tombstone tối thiểu để đối chiếu audit/Sheets theo chính sách đã duyệt.

## 4. Chỉ mục và biên transaction

| Truy vấn hoặc thao tác | Candidate |
| --- | --- |
| Public đọc slug theo locale | Unique `(route_namespace, slug)` và PK `(item_id, locale)`. Khóa nguồn chung giữa các locale. Danh sách bài mới dựa trên thời điểm công bố locale và ID để phân trang ổn định. |
| Job list | Index candidate `job(internal,status,id)`, `job_option(region_code,job_id)` và `job_option(industrial_zone_code,job_id)`, cùng PK `(job_id,option_key)`. Kiểm thời hạn và toàn bộ điều kiện trên cùng phương án, đo EXPLAIN với cardinality dự kiến trước khi thêm index rộng. |
| Lead queue | `(form_code,status_code,created_at DESC,id)`, `(assigned_admin_id,status_code,created_at DESC,id)`, FK về job/program. Tìm kiếm PII giới hạn theo quyền và phải được đo trước khi mở truy vấn tự do. |
| History / audit | `(lead_id,occurred_at DESC,id)` và `(target_type,target_id,occurred_at DESC,id)`. Các FK thường join có index rõ. Tránh index dữ liệu riêng tư khi chưa có truy vấn thực tế. |
| Intake đồng thời | Trong một transaction tạo khóa gửi lặp theo idempotency, khóa/chốt tình trạng đối tượng, insert lead/PII/history và đánh dấu duplicate group. Yêu cầu trùng retry trả biên nhận cũ. Khi token F03 trùng khác yêu cầu, tạo record riêng vào cùng group. Chặn xuất theo gate nghiệp vụ, tránh báo trùng ra công khai. |
| External side effect | DB commit ghi ý định có trạng thái rồi worker bền vững xử lý redirect cache/scan/notify/export. Ưu tiên thực thi trong cùng modular monolith. Chuyển pointer và file có thể thất bại lệch nhau. Chỉ hiển thị bản đã commit và asset clean verified, dọn staged orphan theo TTL đã duyệt. |
| Kiểm soát trùng trước export | Chốt tập record và phiên bản trong transaction, kiểm group chưa xử lý theo phạm vi xuất đã duyệt. Handoff ra Sheets bằng trạng thái thao tác và reconciliation theo khóa dòng. Cùng khóa lịch chỉ có một run. Khóa job và nhóm trùng theo thứ tự thống nhất để tránh deadlock. |

## 5. Migration, backup và restore

- Candidate **Flyway SQL versioned migrations** vì nền PostgreSQL đơn lẻ cần kiểm soát trực tiếp enum catalog, FK composite, index và dữ liệu tham chiếu với diff dễ đọc. Liquibase có thể thêm giá trị nếu về sau cần change set đa DB hoặc quy trình tổ chức riêng. Flyway Validate kiểm checksum và lịch sử migration đã chạy. [Flyway Validate](https://documentation.red-gate.com/flyway/reference/commands/validate)
- Trình tự dự kiến sau gate: catalog locale/H3 và identity, content/revision/domain, Media, leads/private attachments/audit, integration jobs khi phạm vi tương ứng đã duyệt. Local/test dùng fixture tổng hợp và migration giống staging. Production migration qua job triển khai phân quyền DDL riêng. App role không có quyền đổi schema. Hibernate/JPA validate schema đã migrate. Kiểm migration từ DB rỗng và từ schema release liền trước.
- Dùng expand/contract cho thay đổi tương thích ngược, backfill theo phần có thể chạy lại, kiểm null/mismatch rồi mới bật constraint và dọn cột ở release sau. Migration đã áp dụng được giữ bất biến. Correction qua version mới. Rollback app theo image release trước nếu schema tương thích. Với destructive migration, cần restore rehearsal/forward fix trước khi release.
- Backup candidate qua base backup + WAL/PITR mã hóa lưu ngoài VPS, backup object store Media/tệp riêng và key/config cần cho phục hồi. Logical dump hỗ trợ kiểm tra định kỳ. Backup object theo ID/phiên bản bất biến và manifest tương thích với phục hồi DB. Định kỳ chạy restore vào môi trường cô lập, verify dữ liệu/migration, pointer–object checksum, quyền tệp riêng, hồ sơ đã xóa và hiệu lực bản export. Tắt outbound email/Sheets/revalidation trên DB phục hồi cho tới khi đối soát. RPO ≤ 1h/RTO ≤ 4h là mục tiêu candidate cần PO duyệt và đo thực tế. [PostgreSQL PITR](https://www.postgresql.org/docs/current/continuous-archiving.html)
- PO quyết định retention theo loại hồ sơ, revision/media/audit, nơi lưu backup, nguyên tắc bảo toàn khi gộp và xóa khỏi Sheets, phương án xử lý backup có dữ liệu phải xóa, owner diễn tập restore và trách nhiệm theo vai trò. Cần khớp [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md) và [DEVOPS-PLAN.md](DEVOPS-PLAN.md).

## 6. Tiêu chí kiểm tra thiết kế

1. DB từ chối publication pointer tới revision của item hoặc locale khác. Xác nhận public chỉ thấy revision đã xuất bản.
2. Thay đổi Media mặc định chỉ áp dụng khi gắn ảnh mới. Sửa alt/caption cho nội dung A không ảnh hưởng B dùng cùng asset.
3. Publish cạnh tranh trả lỗi phiên bản cho writer thua, không làm mất bản đã công bố. Close job cạnh tranh với F03 tạo thứ tự nhất quán dựa vào transaction commit. Retry của F03 đã commit trả lại biên nhận đã lưu, kể cả khi job đóng sau đó. Kiểm bộ lọc tổ hợp trên tin có nhiều phương án tuyển và điều kiện nằm ở hai phương án độc lập.
4. Hai F03 cùng normalized phone và job tạo hai lead, một nhóm trùng và kiểm chặn export chưa xử lý. Cùng phone khác job không bị gom. Retry HTTP dùng idempotency riêng trả duy nhất một biên nhận.
5. Lead status không thể dùng status code của form khác. Migration seed giữ nguyên 6 bộ trạng thái và sửa nhãn UI không đổi định danh status code.
6. Chạy thử quét và verify file F04/F06, quyền tải riêng, backup+restore gồm DB/objects/audit. Test tương thích schema với app trước khi triển khai. Chi tiết mẫu ca kiểm thử nằm trong [TEST-STRATEGY.md](TEST-STRATEGY.md).
