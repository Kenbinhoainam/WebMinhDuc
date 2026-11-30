# Kiến trúc Spring Boot

**Baseline đề xuất** · `P-ARCH v0.1.0-candidate` · 30/11/2026 · [OpenAPI candidate](OPENAPI-CONTRACT-CANDIDATE.yaml) · [Theo dõi Issue #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16)

## Ranh giới triển khai

Một modular monolith Spring Boot phục vụ API public và CMS custom. Next.js sở hữu trải nghiệm, routing, kết xuất HTML/SEO và giao diện ADMIN. Spring Boot sở hữu kiểm tra dữ liệu, phân quyền, workflow, projection công khai, giao dịch và tích hợp. PostgreSQL là nguồn dữ liệu nghiệp vụ. Reverse proxy định tuyến API theo hostname và prefix, chỉ các container nội bộ truy cập cổng Java. Local và staging dùng cấu hình/dữ liệu thử riêng. Môi trường thật sẽ theo quyết định hạ tầng của PO.

Ứng viên cho đầu ngày 01/12 là Temurin JDK `21.0.13.1+2`, Spring Boot `4.2.0` và Maven Wrapper pin Maven `3.10.2`, dùng JVM để chạy. Dùng dependency management của Spring Boot, phiên bản plugin và image digest được pin sau khi kiểm tra BOM, JDBC driver, Jakarta, Session, Flyway, lỗ hổng dependency và CI. Maven Enforcer kiểm phiên bản toolchain. Các pin là candidate theo ADR register. [Yêu cầu hệ thống Spring Boot](https://docs.spring.io/spring-boot/system-requirements.html) · [Lộ trình hỗ trợ Java](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)

Một Maven project cho API, tổ chức package theo module. Trong module, controller nhận/biên dịch DTO, application service điều phối use case và ranh giới giao dịch, domain giữ invariant, persistence adapter sở hữu truy vấn và mapping. Dùng Spring MVC, Bean Validation, Spring Security, Spring Session JDBC, Spring Data JPA cho aggregate và SQL có tham số cho projection/inbox/locking đặc thù. Migrations chạy theo Flyway track và dùng các role PostgreSQL riêng theo môi trường. Kiểm phụ thuộc package trong CI. [Spring Session JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html)

| Module | Sở hữu | Giao tiếp |
| --- | --- | --- |
| `identity` | Sign-in, MFA, session, ADMIN định danh, vô hiệu hóa tài khoản và thu hồi phiên | Cấp principal và phiên cho CMS. Mỗi tài khoản mang loại quyền `ADMIN`. Bộ phận/phụ trách là thuộc tính hồ sơ |
| `content` | Page, article, navigation, site settings, slug, revision và publication pointer | Tạo snapshot public đã duyệt. Dùng cho cả loại nội dung do `services`, `jobs`, `education` quản lý |
| `services` | Năm nhóm dịch vụ, taxonomy và projection dịch vụ | Trả DTO dịch vụ và context F01. CTA đăng ký tuyển sinh dẫn về nhóm education |
| `jobs` | Mã việc ổn định, loại việc, vị trí, các phương án tuyển dụng, hạn và trạng thái nhận hồ sơ | Trả danh mục/chi tiết. Một phương án tuyển dụng phải đồng thời khớp tất cả bộ lọc KCN, địa bàn, hình thức và ca được chọn (AC-05). Cung cấp xác minh tuyển dụng trong giao dịch intake F03/F04 |
| `education` | Định danh chương trình, nội dung và quy tắc nhận F05/F06 | Trả danh mục/chi tiết và chính sách theo chương trình. F06 là ghi nhận hồ sơ sơ bộ |
| `leads` | Tiếp nhận F01–F06, idempotency, inbox, trạng thái, phân công, xử lý trùng và xóa có truy vết | Dùng jobs/education cho điều kiện nhận. Cung cấp snapshot xuất có phạm vi qua API nội bộ |
| `media` | Tệp biên tập, quyền sử dụng, bản dẫn xuất, pipeline kiểm tra tệp, tệp hồ sơ riêng | Nội dung public chỉ xuất media đã duyệt quyền/công bố. Tệp hồ sơ tải qua CMS có kiểm tra quyền và audit |
| `translation` | `vi` gốc, quan hệ revision nguồn, xác nhận duyệt bản ngôn ngữ đích | `content` công bố qua một giao dịch. Người duyệt ngoại ngữ do PO chỉ định |
| `seo` | Validation và projection title/description, canonical/hreflang, redirect/robots và dữ liệu cấu trúc có căn cứ | Next.js dựng metadata và sitemap từ projection. Định danh canonical thực tế theo URL map được duyệt |
| `audit` | Lịch sử append-only cho thao tác quan trọng và vòng đời | Payload chỉ metadata cần thiết, actor, action, resource, thời điểm, kết quả, correlation ID và lý do phù hợp |
| `delivery` | Notifications ADMIN, xuất Sheets, cấu hình lịch và đối soát | Worker cùng ứng dụng chạy ngoài giao dịch xử lý hồ sơ. Mọi lần chạy xuất có run ID và lịch sử |
| `ai` | Adapter gợi ý/dịch với giới hạn dữ liệu, quy trình duyệt và kiểm chi phí | Chỉ kích hoạt dưới phạm vi được duyệt. Kết quả đi vào revision nháp và quy trình duyệt chuẩn |

`content` cung cấp vòng đời chung và công cụ ghi revision. Rules kiểu dịch vụ, tuyển dụng và tuyển sinh thuộc module tương ứng, nhận qua các API nội bộ. Nội dung, media, lead và identity giữ quyền sở hữu entity. Controller trả DTO bất biến qua Java record có ràng buộc. Các khóa liên module đi qua UUID ổn định. Dữ liệu phân tích và Sheets không điều khiển các giao dịch nghiệp vụ.

## Hợp đồng API và phiên

| Nhóm | Convention candidate |
| --- | --- |
| Public read | `GET /api/v1/public/site`, `/content/{slug}`, `/services[/{slug}]`, `/jobs[/{slug}]`, `/education[/{slug}]`. Locale tường minh gồm `vi`, `en`, `zh-Hans`, `ko`, `ja`. Projection giúp phân biệt `requestedLocale`, `contentLocale`, `fallback`. Collection sắp xếp ổn định và `limit` hữu hạn, phân trang cursor |
| Public intake | `POST /api/v1/public/forms/F0x/submissions`, riêng F03 dùng `/api/v1/public/forms/F03/jobs/{jobId}/submissions`. Payload và tệp đúng nhóm. Bắt buộc `Idempotency-Key` opaque cho retry kỹ thuật. `201` có mã hồ sơ sau commit. Không có endpoint tra cứu public bằng mã hồ sơ hoặc điện thoại |
| CMS | `/api/v1/cms/**` trên origin CMS. `GET`, `POST`, `DELETE /session`, local MFA candidate `/session/mfa`. Tất cả response CMS, kể cả lỗi và preview, có `Cache-Control: no-store`. Chỉ CMS được trả dữ liệu riêng |
| Đồng thời | Dùng ETag mạnh theo version item hoặc lead trên thao tác chỉnh sửa. Mutations cần `If-Match`. `428` thiếu precondition và `412` bản cũ. Xử lý thao tác gộp qua expected version của mọi hồ sơ trong request và khóa theo thứ tự UUID |
| Lỗi | `application/problem+json` với HTTP status, `code` ổn định, `traceId` và `fieldErrors` theo JSON pointer hoặc tên phần multipart. Không lộ stack trace, credential hay PII. `400` sai cú pháp, `422` vi phạm schema/semantic, `409` xung đột workflow hoặc idempotency, `413` quá dung lượng, `429` hạn mức, `503` phụ thuộc tạm ngưng |
| Tương thích | `/v1` cho hợp đồng REST hiện tại. Review diff OpenAPI trước khi merge. Sinh hoặc kiểm client TypeScript từ hợp đồng đã duyệt. Field/enum mới cần kiểm khả năng tương thích với consumer hiện tại. Breaking change cần version mới, thời gian chuyển và kế hoạch bỏ route được duyệt |

Đề xuất Spring Security với phiên server-side lưu trong PostgreSQL, cookie `__Host-mdv_admin` host-only, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`. CMS origin không bật CORS cho trình duyệt. Unsafe methods CMS yêu cầu origin hợp lệ và `X-CSRF-TOKEN` từ phiên, gồm login, logout và multipart. Khi dùng cơ chế đăng nhập local candidate, đăng nhập bước đầu chỉ trả challenge, MFA đạt mới được cấp phiên ADMIN. Rotate session ID và CSRF khi thay đổi trạng thái xác thực, invalidation khi logout, khóa tài khoản hoặc thu hồi phiên. Tiêu chuẩn thời gian sống, bước tuyển tài khoản, MFA/recovery và lựa chọn IdP do PO chốt. [Spring Security CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html) · [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)

## Revision, bản dịch và xuất bản

1. `POST /cms/content` tạo item có ID/slug ổn định. `POST /cms/content/{contentId}/revisions` tạo revision bất biến, chỉ rõ locale và revision nguồn `vi` khi tạo bản ngoại ngữ. Content blocks, SEO và trường có cấu trúc được kiểm theo `kind`. Dùng `If-Match` tránh hai ADMIN ghi đè ở cùng lúc.
2. `POST /cms/content/{contentId}/revisions/{revisionId}/approval` ghi ai duyệt chính revision, đúng locale, revision nguồn và kết quả. Người có trách nhiệm duyệt ngôn ngữ là quy trình vận hành cần PO xác định. Hệ thống giữ một loại tài khoản ADMIN. Trình preview cần phiên và noindex. Kết quả dịch chưa duyệt ở khu vực CMS.
3. `POST /cms/content/{contentId}/publication` đẩy danh sách revision đã chọn theo locale trong một giao dịch cùng trường có cấu trúc, audit và tín hiệu invalidate bền vững. Kiểm `vi` có hiệu lực, foreign revision đã được duyệt, ràng buộc loại nội dung và media. Ngoại ngữ chưa xuất bản rơi về `vi` có nhãn và metadata phù hợp. Nếu đã có bản ngoại ngữ được duyệt khi nguồn VI đổi, candidate giữ bản đã công bố, ADMIN thấy trạng thái cần rà soát. Chính sách stale translation cần PO chốt.
4. Gỡ publication bằng lệnh có `If-Match`. Chặn gỡ `vi` nếu còn ngoại ngữ công bố cho cùng item. Chỉ cho gỡ đồng bộ khi quy trình gỡ toàn bộ được duyệt. Rollback công bố bằng revision đã duyệt còn hợp lệ, qua cùng các điều kiện và audit. Public list, detail và sitemap đọc cùng nguồn projection. Tiến trình revalidation chạy sau commit, có retry vận hành và TTL dự phòng. Cần test quy tắc gỡ bài/quyền media sai trong SLA được duyệt.

[Master Requirements candidate](https://github.com/Kenbinhoainam/WebMinhDuc/blob/main/docs/requirements/master-requirements.md) · [Public SDD PR #37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) · [CMS integration PR #39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39)

## Intake F01–F06

| Form | Bắt buộc | Tùy chọn và ràng buộc |
| --- | --- | --- |
| F01 | `contactName`, `phone`, `location`, `notes` | `companyName`, `email`, `jobPosition`, `quantity`, `shift`, `requiredDate`. `serviceId` là context phân tích tùy chọn ở request metadata, được xác minh với dịch vụ hiện hữu |
| F02 | `fullName`, `phone` | `email`, `message`. Thiếu nội dung được tiếp nhận như yêu cầu gọi lại |
| F03 | `fullName`, `phone` và `jobId` lấy từ URL endpoint theo chi tiết việc công khai | Không có CV. Server đọc việc đang mở/hạn nhận và lưu mã việc từ dữ liệu server, cùng transaction với hồ sơ |
| F04 | `fullName`, `phone`, `position` | `email`, CV. `position` là trường đã chốt, cách chọn vị trí từ tin nội bộ và reference xác minh cần PO duyệt |
| F05 | `fullName`, `phone` | `program` có thể vắng mặt, chọn chương trình, hoặc chọn Khác/Chưa rõ và nhập nhu cầu |
| F06 | `fullName`, `phone` | `email`, `program`, tệp hồ sơ. Quy tắc đóng nhận kiểm tại server, theo chương trình và chính sách được duyệt. Lưu sơ bộ |

F04/F06 có JSON cho ca thiếu tệp hoặc multipart với `payload` JSON và tối đa ba tệp `attachments` lặp. Candidate dùng 5.000.000 byte/tệp, tổng tối đa 15.000.000 byte, cộng giới hạn riêng cho multipart overhead. JPG/JPEG/PNG/PDF/DOC/DOCX được đối chiếu extension, MIME và nhận dạng nội dung. Staging file riêng, quét trước khi tiếp nhận, chỉ xác nhận sau khi đối tượng sạch sẵn sàng và giao dịch hồ sơ đã commit. Khi scan/backend tạm lỗi trả thất bại có thể retry bằng idempotency key. Tệp staging mồ côi được dọn theo TTL riêng. Phương án xử lý rủi ro định dạng DOC/DOCX, scanner, dung lượng byte và retention cần duyệt. Download yêu cầu ADMIN, tệp trạng thái sạch và được gắn với hồ sơ được truy cập. [Sprint 1 Requirements Register](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/sprint1-closure-20261127/docs/sprint-1/requirements-register.md) · [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

Ranh giới giao dịch tiếp nhận lưu hồ sơ, lịch sử đầu tiên và receipt idempotency cùng lúc. Lưu hash fingerprint có khóa cho payload chuẩn hóa và digest tệp, không ghi request raw vào log. Retry trùng key, scope và nội dung trả cùng receipt đã commit, kể cả khi tin đã đóng sau lần nhận (AC-08). Key mới xét trạng thái tin hiện tại. Cùng key với nội dung khác trả `409`. Chỉnh payload sau lỗi validation cần key mới. Kho dữ liệu khóa/unique ngăn hai lần insert cùng key, có test request đồng thời. F03 khóa thêm nhóm `(jobId, fingerprint(phone chuẩn hóa))` để serialize tạo/merge và preflight. Hai submission khác idempotency key vẫn được lưu để ADMIN xử lý trùng. Định dạng số, ngữ cảnh quốc gia, nhận diện source/campaign, thời hạn giữ key, rate limit, nội dung báo lỗi và notice/đồng ý xử lý dữ liệu cần được duyệt trước khi tiếp nhận thật.

## Hồ sơ, gộp và Sheets

| Hàng đợi | Mã trạng thái đề xuất theo H3 |
| --- | --- |
| F01 | `NEW`, `CONTACTED`, `CLARIFYING`, `PROPOSAL_SENT`, `COMPLETED`, `DISCONTINUED` |
| F02 | `NEW`, `IN_PROGRESS`, `COMPLETED` |
| F03 | `NEW`, `CONTACTED`, `INTERVIEW_SCHEDULED`, `STARTED_WORK`, `NOT_SUITABLE`, `UNREACHABLE`, `WITHDRAWN` |
| F04 | `NEW`, `SCREENING`, `INTERVIEW`, `HIRED`, `REJECTED`, `WITHDRAWN` |
| F05 | `NEW`, `CONTACTED`, `ADVISED`, `COMPLETED`, `DISCONTINUED` |
| F06 | `NEW`, `CHECKING`, `NEEDS_SUPPLEMENT`, `REFERRED_TO_PARTNER`, `COMPLETED`, `DISCONTINUED` |

Status codes bám danh sách nghiệp vụ. Chuyển trạng thái, bỏ qua/mở lại, lý do bắt buộc và người chịu trách nhiệm cần đặc tả workflow. Phân công thủ công, audit ghi các thay đổi với metadata tối thiểu. ADMIN sửa hoặc bổ sung hồ sơ sau xác minh theo policy cần duyệt. Nếu sửa số điện thoại ở F03, giao dịch khóa cả nhóm trùng cũ và mới để cập nhật đồng thời. F06 chuyển đối tác hoặc hoàn tất vẫn là kết quả xử lý nội bộ, không xác nhận được tuyển.

Gộp hồ sơ F03 theo số chuẩn hóa và mã tin ổn định. ADMIN xem trùng, chọn bản chính và quy tắc điền xung đột, xem trước các hồ sơ/version bị ảnh hưởng rồi xác nhận. Khóa hàng theo thứ tự và kiểm lại version cùng nhóm trùng trong một giao dịch. Ghi lineage bản chính/bản đã gộp và audit. Phương án xử lý xung đột, rollback, xóa/tệp sau gộp và ảnh hưởng các dòng Sheets cần PO duyệt.

Manual export và daily export cùng preflight trùng chưa xử lý, quyền/kết nối Google và mapping sáu tab. Job có ID và nhãn `MANUAL`/`SCHEDULED`, nhận runner lease trong DB, đóng băng snapshot theo run ID rồi giao tiếp Sheets ngoài giao dịch. Dùng khóa dòng logic theo mã hồ sơ/tab và cập nhật mang tính idempotent sau khi chốt mapping. Đối soát khi có partial success hoặc API timeout. Dự phòng serialization preflight với gộp bằng version/snapshot và kiểm lại nhóm trùng trước lúc dispatch. Nếu lịch bị chặn/thất bại, tạo notification CMS + email cho ADMIN, chờ nút xuất thủ công sau xử lý. Kiểm tra kết nối độc lập vẫn để preflight kiểm trùng đầy đủ. Cần PO duyệt cả tài khoản/quyền, timezone IANA, giờ lịch, scope bị chặn, cập nhật một phần, thứ tự export và dữ liệu nào được phép sang Sheets.

[Sprint 1 H1–H5, T1–T4, F09](https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/sprint1-closure-20261127/docs/sprint-1/requirements-register.md#snapshot-c%C3%A2u-tr%E1%BA%A3-l%E1%BB%9Di-t%E1%BB%95ng-h%E1%BB%A3p)

## Kiểm thử và cổng mở code

- Unit tests cho validation, stage transition, hợp nhất locale/publication, closed-job và export plans. Integration test PostgreSQL thật bằng Testcontainers với Flyway từ trống và từ baseline đã phát hành, assertions cho concurrency/idempotency/audit/release visibility.
- Contract tests xác thực status/schema/header của cả Next.js và Spring Boot. Kiểm real 401/403, CSRF login/logout/update, conditional 412/428, cache no-store, schema và form exact-field, timeout/retry Scanner/Sheets giả lập, không rò PII vào log.
- Sau gate, lát cắt Sprint 1 candidate gồm đọc dịch vụ, gửi F01 vào DB thử và ADMIN đã xác thực xem hàng đợi F01, dùng fixture tổng hợp. Danh mục việc, F03 và kiểm hành vi đóng tin/trùng đi theo lát cắt kế tiếp. Các biểu mẫu, tệp và export đi theo backlog và acceptance riêng.
- PO duyệt phiên bản kiến trúc, phạm vi Sprint đầu, auth/permission, API, migration và môi trường. Trước dữ liệu thật phải có chính sách quyền riêng tư, quyền media, khóa/dedupe, retention và runbook đã duyệt. Prototype code và QA #39 cung cấp UX và case hồi quy. [Baseline QA và Planning Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40) · [Production stack PR #17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17)
