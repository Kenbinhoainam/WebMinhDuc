# CMS-ARCHITECTURE

**P-ARCH · Candidate · 30/11/2026.** CMS viết riêng gồm giao diện quản trị Next.js tiếng Việt và nghiệp vụ Spring Boot. CMS sản xuất có dữ liệu lưu bền vững, đăng nhập ADMIN, phân quyền theo thao tác nghiệp vụ và kiểm soát xuất bản. Giá trị hiển thị, trường biểu mẫu và quyền đưa vào MVP theo baseline đã duyệt qua Production Implementation Gate.

## 1. Đầu vào và giới hạn

| Nguồn | Dùng cho thiết kế |
| --- | --- |
| [Sprint 1 Requirements Register](https://github.com/Kenbinhoainam/WebMinhDuc/blob/175c2ccda5e352b95373c58d34118fead8892e55/docs/sprint-1/requirements-register.md) và [MDV2-REQ-01](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/requirements/master-requirements.md) | Xác nhận nhu cầu custom CMS, một loại tài khoản ADMIN, 5 locale, H1–H5, T1–T4, F01–F09. Master Requirements vẫn draft cho production. |
| [CMS spec từ PR #20](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) và [approval record PR #23](https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md) | Ràng buộc trải nghiệm CMS-P01–P06, 16 AC và DEC-CMS-01..11 cho prototype. Các nhãn Candidate/Pending trong snapshot cũ được giải quyết theo approval record đúng phạm vi prototype. |
| [PR #39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) và [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40) | Snapshot code prototype `7c02dbb4a60d8b1557a82680e183cdb52b43526f` dùng làm mốc mapping. Report H2 độc lập đã đạt 16/16 AC, 30/30 subcase và 5/5 demo tại tracker. Kết quả này phục vụ đối chiếu UX prototype và không cấp phê duyệt hệ thống production. |
| [Public SDD PR #37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) | Luồng công khai B2B/B2C, nguồn ảnh, CMS linkage tới form và metadata. DEC-PUB đã có hiệu lực prototype sau H1.5 Round 2 tại #40. |
| [Issue #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16) và [ADR-0001 PR #17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17) | Xác nhận Next.js/TypeScript, Java/Spring Boot, PostgreSQL, CMS viết riêng và VPS/Cloud tự quản lý. Các chi tiết triển khai trong tài liệu vẫn candidate. |

## 2. Thông tin quản trị và ownership

| Khu vực | Hành trình candidate | Module sở hữu và điểm cần triển khai |
| --- | --- | --- |
| Tổng quan · CMS-P01 | Hàng đợi hồ sơ mới, bản nháp cần xem, bản dịch chưa duyệt, trạng thái xuất. Mỗi chỉ số đưa tới danh sách tương ứng. | Next.js shell/layout riêng `/admin` và Spring Boot read models theo quyền. Tạo lượt đo và phân trang theo dữ liệu thật. |
| Content Model · CMS-P02 | Tạo/sửa bài viết, nhóm tin, ảnh và SEO. Mẫu khối kiểu rõ cho thông điệp giới thiệu Trang chủ, nội dung Dịch vụ và các trang đã duyệt. | Content quản lý item/revision. Services sở hữu phân loại/dữ liệu nghiệp vụ. Chính sách mở rộng giới hạn số mẫu khối trang và trường CMS đưa vào MVP. |
| Editorial Workflow · CMS-P02 | Lưu nháp, xem khác biệt, gửi kiểm tra, xuất bản chính xác revision được xác nhận. Phản hồi lỗi vào đúng trường và giữ thao tác đang làm. | Spring Boot quản lý revision bất biến, ETag và audit. Next.js quản lý form/editor state và điều hướng, gọi preview theo revision. |
| Media · CMS-P04 | Tìm/chọn ảnh, kiểm nguồn/quyền dùng, gắn nội dung, chỉnh alt/caption theo revision. Xem nội dung dùng ảnh. | Media sở hữu kho file sạch, metadata và trạng thái quyền. Tách asset website khỏi CV/tệp hồ sơ. Upload thật qua pipeline riêng và verifiable audit sau duyệt. |
| Translation · CMS-P04 | Tab `vi/en/zh-Hans/ko/ja`. Nhập/đối chiếu VI, duyệt từng revision, preview locale và hiển thị fallback trung thực. | Localization sở hữu trạng thái duyệt. Content publish kiểm đúng revision. Frontend tạo title/canonical/hreflang từ dữ liệu đã công bố. |
| Jobs · CMS-P03 | Lao động và Tuyển dụng nội bộ có mã ổn định, slug và phân nhóm. Người vận hành có thể duyệt nội dung và đóng/mở theo phạm vi phê duyệt. | Jobs sở hữu filter, trạng thái mở/đóng và hạn. Intake server kiểm job đang mở ở điểm nhận F03 và job nội bộ khi F04 gắn job. |
| Education · CMS-P03 | Biên tập chương trình và kiểm soát mở/đóng. Một nguồn dữ liệu dùng tại các điểm vào Tuyển sinh Công khai. | Education sở hữu chương trình. F05 là tư vấn và F06 là tiếp nhận sơ bộ. Trạng thái đóng của chương trình được kiểm riêng tại F06 khi PO chốt chuyển đổi quy tắc prototype. |
| Leads · CMS-P05 | Sáu hàng đợi, lọc, phân công/chuyển giao thủ công, cập nhật trạng thái, cảnh báo và gộp trùng, xuất và theo dõi kết nối. | Leads sở hữu record theo form, lịch sử, PII và duplicate key. Tệp riêng, audit, export và notifications qua các thành phần có quyền. |
| AI · CMS-P06 *(mở rộng)* | Chọn bài/việc/chương trình đã xuất bản, tạo nháp cho Website, Facebook, Zalo và kịch bản TikTok. Marketing rà soát rồi lưu nháp web hoặc dùng nội dung mạng xã hội thủ công. | AI integration tắt cho tới khi PO duyệt thương mại, provider, quota, retention và content safety. Định danh source revision dùng để đối chiếu nội dung. |
| User Administration | Tài khoản ADMIN cá nhân, kích hoạt/khóa, đổi chính sách truy cập và thu hồi phiên theo quyền. | Identity/Auth và Audit. Một loại tài khoản ADMIN. Owner/department là thuộc tính nghiệp vụ dùng phân công. |

## 3. Workflow biên tập và phát hành

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review
    Review --> Draft
    Review --> Published
    Published --> Draft
    Published --> Withdrawn
    Withdrawn --> Draft
```

- **Draft** — ADMIN nhập dữ liệu theo loại, validator API và preview. Thao tác rời editor có tiếp tục, lưu nháp hoặc bỏ phần chưa lưu, với hành vi bàn phím như AC-CMS-01/13. Lưu thành revision bất biến và cập nhật working pointer. Required fields của từng loại áp dụng theo spec, tin cậy dữ liệu từ backend.
- **Review** — Gửi kiểm tra với revision ID. Candidate giữ nhãn và trạng thái chờ kiểm tra của UX mẫu. PO chốt ai duyệt, tách người biên tập/người duyệt và khi nào một ADMIN được xác nhận trực tiếp. Bản dịch cần người chịu trách nhiệm tại Minh Đức duyệt đúng phiên bản.
- **Publication** — Người được phép xác nhận và gửi danh sách `{locale,revisionId}` cho bản đang xem. Sửa sau khi xem trước cần lưu thành revision mới, rồi xác nhận revision mới. Hai editor dùng `ETag/If-Match`, trả xung đột và đề nghị tải phiên bản mới trước khi thực hiện lại. Validation lỗi giữ dữ liệu đang công bố và báo lỗi đúng trường. Cập nhật trạng thái public, query projection, SEO và Next.js revalidation từ phiên bản đã commit.
- **Withdrawn** — Candidate có thao tác gỡ publication có lý do và vết lịch sử. Giữ dấu vết quyết định và chạy cập nhật trang liên quan. Quy tắc đáp trả public route, redirect, quyền gỡ và phục hồi cần được duyệt. Nếu từng phát hành, tiếp tục biên tập trên một working revision mới trong khi pointer public vẫn giữ bản hiện hành.
- **Preview** — Bật qua session ADMIN có quyền, route riêng có `Cache-Control: no-store`, `noindex` và audit khi cần. Reviewer so bản nháp đã lưu và bản đang xuất bản, chuyển locale trong cùng màn. Preview đang duyệt nhận ID chính xác. Preview/PR deploy và staging giữ nguyên Preview-First. CMS publication lên môi trường production chỉ mở theo quyền và release gate.

| Thao tác CMS Candidate | Hợp đồng |
| --- | --- |
| Lấy aggregate và kiểm revision | `GET /api/v1/cms/content/{contentId}`, nhận ETag và thông tin locale/revision. |
| Lưu nháp | `POST /api/v1/cms/content/{contentId}/revisions` với `If-Match`, locale, `sourceRevisionId` khi là bản dịch, block schema và `details` theo loại. |
| Duyệt bản dịch | `POST /api/v1/cms/content/{contentId}/revisions/{revisionId}/approval` với người thực hiện và revision đúng. Công bố là thao tác riêng. |
| Xuất bản | `POST /api/v1/cms/content/{contentId}/publication` với `If-Match` và danh sách locale + revision cần công bố trong một transaction. |
| Xem trước | `GET /api/v1/cms/content/{contentId}/preview?locale=...&revisionId=...`. Server kiểm quyền và quan hệ item–locale–revision. |

API CMS tập trung các thao tác biên tập thống nhất, còn các module nắm validation và quyền ghi aggregate của mình. Hợp đồng chuẩn ở [OPENAPI-CONTRACT-CANDIDATE.yaml](OPENAPI-CONTRACT-CANDIDATE.yaml) và [SPRING-BOOT-ARCHITECTURE.md](SPRING-BOOT-ARCHITECTURE.md).

## 4. Hàng đợi và trạng thái nghiệp vụ H3

Backend dùng một enum/catalog riêng theo form, hiển thị trạng thái tiếng Việt từ catalog và ghi history có actor. Arrows mô tả quy trình điển hình theo câu trả lời Sprint 1. Nhánh kết thúc có tên nghiệp vụ đã xác nhận. Chi tiết các cạnh chuyển hợp lệ, mở lại, lý do bắt buộc và người thao tác chờ PO duyệt.

| Form | Trình tự trạng thái | Nhánh thêm |
| --- | --- | --- |
| F01 · Nhu cầu doanh nghiệp | Mới (`NEW`) → Đã liên hệ (`CONTACTED`) → Đang làm rõ nhu cầu (`CLARIFYING`) → Đã gửi phương án/báo giá (`PROPOSAL_SENT`) → Hoàn tất (`COMPLETED`) | Không tiếp tục (`DISCONTINUED`) |
| F02 · Liên hệ chung | Mới (`NEW`) → Đang xử lý (`IN_PROGRESS`) → Đã hoàn tất (`COMPLETED`) | — |
| F03 · Ứng tuyển lao động | Mới (`NEW`) → Đã liên hệ (`CONTACTED`) → Hẹn phỏng vấn (`INTERVIEW_SCHEDULED`) → Đã đi làm (`STARTED_WORK`) | Không phù hợp (`NOT_SUITABLE`), Không liên lạc được (`UNREACHABLE`), Ứng viên rút (`WITHDRAWN`) |
| F04 · Ứng tuyển nội bộ | Mới (`NEW`) → Sàng lọc (`SCREENING`) → Phỏng vấn (`INTERVIEW`) → Đã nhận việc (`HIRED`) | Không đạt (`REJECTED`), Ứng viên rút (`WITHDRAWN`) |
| F05 · Tư vấn tuyển sinh | Mới (`NEW`) → Đã liên hệ (`CONTACTED`) → Đã tư vấn (`ADVISED`) → Hoàn tất (`COMPLETED`) | Không tiếp tục (`DISCONTINUED`) |
| F06 · Hồ sơ tuyển sinh | Mới (`NEW`) → Đang kiểm tra (`CHECKING`) → Cần bổ sung (`NEEDS_SUPPLEMENT`) → Đã chuyển đơn vị liên kết (`REFERRED_TO_PARTNER`) → Hoàn tất (`COMPLETED`) | Không tiếp tục (`DISCONTINUED`). Hoàn tất xử lý hồ sơ chỉ thể hiện công việc của Minh Đức. Việc xét nhận là quyết định của đơn vị liên kết. |

- **Phân công và truy cập.** ADMIN nhận hồ sơ, chỉ định hoặc chuyển người/bộ phận phụ trách, ghi thời gian và actor. Sáu queue có truy vấn trạng thái, nguồn, người phụ trách. Chi tiết hồ sơ/tệp và export phải xác thực. Public receipt chỉ chứa mã và kết quả tiếp nhận. Khi cần sửa/bổ sung, ADMIN thực hiện xác minh theo quy trình đã duyệt.
- **Gộp F03.** Dùng số điện thoại chuẩn hóa + mã tin ổn định, gắn cảnh báo nội bộ. Nhóm trùng chưa xử lý chặn xuất thủ công và theo lịch trong phạm vi lô đã duyệt. ADMIN so sánh, chọn bản chính và chọn giá trị xung đột theo quy tắc đã duyệt, ghi lịch sử nguồn. Idempotency chống gửi lặp được xử lý tại intake. Quy tắc trùng cho form khác đang chờ quyết định.
- **Sheets.** Một tab mỗi form, preflight trùng và quyền/kết nối, tùy chọn kiểm lại kết nối. ADMIN cấu hình lịch export hằng ngày và có thao tác xuất thủ công. Nếu lịch bị chặn/lỗi thì hiển thị lý do trong CMS và gửi email ADMIN, xử lý rồi chạy tay. Tài khoản, múi giờ, row key, cập nhật/sửa/gộp/xóa, mask cột, scope lỗi và manual output chờ PO. Export tabular cần escaping/ghi ô dạng dữ liệu để tránh công thức từ input. Bằng chứng chạy thử dùng sheet có quyền giới hạn với fixture tổng hợp.
- **F04/F06.** Tiếp nhận tệp tùy chọn tối đa ba, định dạng và dung lượng theo F07. Candidate quét tệp trong vùng riêng trước khi ghi hồ sơ, chỉ trả biên nhận khi đã có tệp sạch và DB đã commit. Quyền tải theo Security. Cùng PO chốt thông báo khi scan lỗi hoặc tệp bị từ chối và cách ứng viên thử lại hoặc bổ sung.
- **Nguồn/UTM.** Thu mã tham chiếu, thời điểm, nguồn/chiến dịch, hành trình và form theo kiểu dữ liệu tối thiểu trong contract. Dùng `UNKNOWN` khi thiếu. Tách metric click gọi/Zalo và kết quả hồ sơ thật. Thông báo không chứa file hay chi tiết PII.

## 5. Phân quyền theo nghiệp vụ

| Năng lực | Chính sách baseline candidate |
| --- | --- |
| CMS đọc và chỉnh sửa nội dung | ADMIN có phiên hợp lệ và chính sách module. Giữ kiểm tra server cho mọi thao tác. Giao diện chỉ trình bày hành động đã có quyền. |
| Duyệt bản dịch | Một loại ADMIN, quyền theo trách nhiệm vận hành nếu PO xác nhận. Ghi nhân sự duyệt, revision nguồn và revision đích. |
| Publish/gỡ xuất bản | Xác nhận thao tác và nguồn chính xác, ghi audit. Chốt với PO quyền production publisher và yêu cầu kiểm duyệt nội dung hoặc quyền ảnh. |
| Hồ sơ và tải tệp | ADMIN có quyền nghiệp vụ, xác định lead/file và session. Ghi audit cho đọc chi tiết, tải, gộp, sửa/xóa hợp lệ và xuất mà chỉ lưu mã tham chiếu kỹ thuật. |
| Quản trị ADMIN/xuất dữ liệu | Chốt người có quyền cấp tài khoản và truy cập Sheets/retention. Kiểm tra thao tác nhạy cảm, giữ session revocation, quyền service account riêng. |
| AI Integrations | Module feature flag và phạm vi dữ liệu duyệt riêng. Nguồn chỉ là snapshot nội dung công khai được chọn, lịch sử PII và CV nằm ngoài input. Muốn gửi dữ liệu ra provider cần decision và contract riêng. |

## 6. Chuyển UX mẫu thành production

| Có thể giữ hành vi UX | Production phải xây lại |
| --- | --- |
| Bố cục quản trị tiếng Việt, menu, responsive tables, overview điều hướng, editor và bộ chọn Media, guard thay đổi chưa lưu, trạng thái focus/Escape và reduced motion | Next.js layouts, server-verified session, app routes được bảo vệ, API error contract, pagination theo DB, WCAG và QA trên thiết bị theo baseline. |
| Lưu nháp/preview/publish, biên tập structured blocks, locale panel, alt/caption snapshot, search/filter và CTA mở public tương ứng | PostgreSQL revisions, Media upload/scan/references, API và optimistic concurrency, chính sách duyệt, cache invalidation, metadata, lịch sử. Dữ liệu được khôi phục sau reload từ DB. |
| Điều hướng sáu form và cảnh báo F03, chi tiết hồ sơ/assignment | Real PII intake, lọc và H3 theo từng form, hai loại gửi lặp/trùng nghiệp vụ, merge và audit, notification và Sheets. Link biên nhận public phải thiết kế riêng. |
| Luồng AI chọn snapshot đã công bố, truy vết và lưu nháp | Provider, quota, human review và bảo vệ dữ liệu cần duyệt. Template mô phỏng chỉ dùng fixture. Nguồn chưa từng công bố bị chặn. Lịch sử dùng đúng source revision. |
| Reset dữ liệu mẫu để trình diễn | Sandbox UAT với fixture, quy trình refresh môi trường phi production có quyền. Production dùng lifecycle, backup/restore và audit. |

## 7. Điều kiện chốt với PO và QA

- Khóa danh sách loại nội dung/trường ban đầu, 5 locale của các mục cố định lúc ra mắt, phạm vi các trang/khối chỉnh được, quyền Media, vai trò phê duyệt locale và chính sách translation stale.
- Khóa path production CMS, người cấp tài khoản, xuất bản/gỡ bài, tạm đóng F06, các cạnh H3, phụ trách theo form, quy tắc F03 và cổng Sheets, retention, quy trình xóa và đơn vị vận hành.
- Xác nhận độc lập AC-CMS-01–16 nào giữ UX để thành acceptance test production. Bổ sung API/DB tests cho đăng nhập và vai trò ADMIN, cạnh tranh chỉnh sửa/publish, render cache, guard F03/F06, quét/tải file có quyền, review và export trùng, audit, backup/restore và không rò PII.
- AI scope đưa chung batch quyết định thương mại và kỹ thuật. Chạy production AI sau duyệt riêng, người duyệt nội dung và danh sách dữ liệu được gửi đã xác nhận.
