# CMS-PRODUCTION-READINESS

**SPEC_PENDING_PO · Kiến trúc tham chiếu · Next.js/TypeScript, Spring Boot, PostgreSQL, CMS viết riêng, VPS/Cloud tự quản lý**

| Ranh giới | Prototype | Flagship UI | Production sau khi duyệt |
|---|---|---|---|
| Data | Store/seed in-memory, reset phiên | Giữ store, UI đọc snapshot và phát lệnh qua adapter hiện có | API, DB, transaction, migration, backup/restore, trạng thái durable |
| Identity | ADMIN mô phỏng | ADMIN VI, trạng thái demo rõ | Nhiều tài khoản cá nhân vai trò ADMIN theo O01. Tách quyền theo công việc là phương án ADR. |
| Publish | Published runtime SPA trong cùng phiên | Nhãn buffer/draft/published/revision | Snapshot phát hành ổn định, cập nhật Public sau khi transaction thành công, phục hồi bằng bản ghi phát hành mới |
| Media | Whitelist asset mẫu, default metadata và alt/chú thích theo usage | Gallery/List, picker và đọc nguồn | Upload, quét tệp, derivatives, quyền sử dụng và lưu trữ riêng |
| Leads | F01–F06, dữ liệu giả, CSV client | Danh sách, lọc và detail hiện có | PII, tệp riêng tư, chính sách retention/export, phân quyền, xử lý trùng và tích hợp theo yêu cầu production |
| AI | AI mock từ Published, bốn kênh, nháp phiên | Hiển thị provenance và output tách nguồn lựa chọn | Tích hợp tạo nháp bốn kênh thuộc hạng mục mở rộng đã chọn. API/provider, giới hạn và lịch triển khai cần phê duyệt riêng. Tự đăng, video và AI dịch có scope riêng. |

[SDD gốc §7](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md#L379) · [Approval prototype](https://github.com/Kenbinhoainam/WebMinhDuc/pull/23)

## Domain models và entities đề xuất

| Entity / Type | Thuộc tính chính | Ràng buộc candidate |
|---|---|---|
| `ContentItem` | id, kind (Article / HomeIntro / ServiceBlock / Job / EducationProgram), stableKey, slug, draftRevisionId, currentPublicationId, rowVersion | Định danh ổn định. Unique theo loại/route với slug hiện hành. Chuyển slug/redirect nằm trong ADR riêng. |
| `ContentRevision` | id, itemId, revisionNo, typed payload, editorialState, createdBy/At | Dùng discriminated union theo kind ở TS và DTO tương ứng ở Spring Boot. Cột quan hệ cho id, kind, locale, status. JSONB versioned cho payload biên tập nếu phù hợp, có schema validation. |
| `TranslationRevision` | id, itemId, sourceRevisionId, locale (vi/en/zh-Hans/ko/ja), payload, reviewState, reviewer, reviewedAt, rowVersion | Khóa ngoại revision nguồn, unique theo revision/locale khi là head của tập. Ghi nhận stale khi VI đổi theo quyết định production. |
| `Publication` / `PublicationLocale` | itemId, sourceRevisionId, releaseId, actor, issuedAt; locale, translationRevisionId, resolvedLocale | Snapshot bất biến, trỏ approved versions khi phù hợp. Full publish transaction chốt pointer/revision/audit. Fallback VI có metadata rõ, UI có thể giải thích nguồn actual locale. |
| `JobProfile` / `EducationProfile` | id ổn định, relationship content item, route key, intake per published revision | Bảo vệ tương quan F03/F04 theo Job và F06 theo Program. Public intake check cùng revision dùng cho việc tiếp nhận. |
| `Lead` / `LeadAttachment` | id/receipt key, F01–F06 discriminant, linked entity, ownerId, status, rowVersion, metadata | Tách trường PII/tệp theo quyền. Trùng F03 là tín hiệu, dùng index theo Job và khóa tra cứu số đã chuẩn hoá theo chính sách. Không đặt unique cấm nhận F03 trùng. |
| `MediaAsset` / `MediaVariant` / `MediaUsage` | object key, checksum, MIME, dims, provenance, rights record, state; reference revision, role, alt, caption | Mặc định asset và văn bản thực tế theo usage. Origin, nguồn quyền, phạm vi, người duyệt, ngày hết hạn có bằng chứng. R4 đòi hỏi provenance/permission với hình mới. |
| `User` / `RoleAssignment` / `AuditEvent` | id cá nhân, role/capability, actor, action, entity, timestamp, correlationId, version refs | Audit theo sự kiện, giới hạn trường nhạy cảm. Ghi xuất bản, sửa quyền, tải/exports, phân công, sự kiện truy cập nhạy cảm theo chính sách dữ liệu. |
| `AiDraft` / `GenerationJob` | channel, status, revision, SourceRef(type,id,title,releaseId,publishedAt), provenance, job id | Backend resolve sourceRef từ bản đã xuất bản. Lưu output/phần sửa và request metadata được phép. Dữ liệu hồ sơ và secrets nằm ngoài đầu vào AI. |

## Boundaries và quy tắc lưu

| Boundary đề xuất | Contract |
|---|---|
| Admin Content API | `GET /admin/content` có filters/cursor. `GET /admin/content/{id}` trả draft + publication refs theo quyền. `PUT /admin/content/{id}/draft` theo expected version, lỗi field theo field path/locale. Publish dùng operation idempotency và validate exact revision một lần trong transaction. Dùng lỗi xung đột cập nhật + tải lại/so sánh bản nếu version lệch. |
| Public Content API | `GET /public/content/{kind}/{key}?locale=…` chỉ đọc projection đã published. Bản dịch có requestedLocale, resolvedLocale, revision/digest. Refresh cache Next.js sau sự kiện commit thành công với retry/idempotency, có cách xử lý stale cache. |
| Admin Leads API / Public forms | Public endpoint nhận đúng schema từng F01–F06, kiểm intake và spam ở backend. Admin endpoint phân trang/lọc, chỉnh assignment/trạng thái theo version, xuất cùng bộ lọc trong phạm vi quyền. Màn hình hiển thị lỗi cụ thể, giữ exact deep-link/receipt contract khi migrate. |
| Media service | Upload vào vùng cách ly, validate định dạng/kích cỡ, quét, tạo variant, duyệt quyền rồi cấp quyền dùng. Tệp hồ sơ qua endpoint kiểm quyền sau xác thực hoặc liên kết có thời hạn, segregated với media public. |
| Translation workflow | VI là nguồn; tạo revision dịch gắn source revision → biên tập → review → đủ điều kiện xuất bản → snapshot. Cho thấy trạng thái stale/chưa duyệt và public VI fallback. Tách quyền review/approve là phương án cần PO quyết định. |
| AI workspace | Spring Boot cấp việc tạo nháp từ snapshot đã xuất bản. Provider qua adapter, validation output, timeout/retry có idempotency, theo dõi usage/audit người thao tác. Output là draft, kiểm duyệt trước publish. |
| RBAC | Khởi điểm ADMIN với cá nhân hóa và nhật ký. Nếu mở rộng, có capability đọc/sửa/xuất bản, biên dịch/duyệt, phân công/xuất CSV, quản lý media và hệ thống. Spring Boot là chốt quyền ở mức API và object, frontend trình bày action theo quyền. |

```mermaid
flowchart TD
  A["CMS Next.js"] --> S["Admin API Spring Boot"]
  S --> D["PostgreSQL và audit"]
  S --> M["Media riêng và công khai"]
  S --> J["AI tạo nháp tùy chọn"]
  D --> P["Projection Published"]
  P --> W["Website Next.js"]
```

## Kế hoạch migrate và kiểm chứng

1. Giữ ổn định module contracts khi nâng UI. Liệt kê read/query, command, validation/error, sourceRef, publication và revision ở boundary. Kiểm thử adapter ghi rõ các side effect được phép cho từng môi trường.
2. Production ADR chốt schema, dữ liệu được phép import, roles, vòng dịch, publishing/cache, retention, quyền media và phạm vi AI. Chuẩn bị fixture tổng hợp, contract tests và migration thử ở môi trường riêng. Admin shell và UI component đọc typed view models từ adapter.
3. Diễn tập tạo bản nháp, publish đồng thời, conflict, retry và rollback bằng bản phát hành mới. Đối chiếu public fallback/SEO, F01–F06, quyền access theo tác vụ, nhật ký và restore database. Chỉ nhập nội dung có nguồn và quyền dùng đã được xác minh. Record demo/lead không thuộc dữ liệu chuyển sang production.
