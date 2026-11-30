# 04 · Kiến trúc frontend Next.js

**Trạng thái: CANDIDATE · 30/11/2026.** Đích thiết kế là website public và UI của CMS tự phát triển. Các hợp đồng API, yêu cầu thương mại, thông số thiết bị và thiết kế Flagship cuối cần được khóa theo Production Implementation Gate.

## Ranh giới và cấu trúc ứng dụng

| Ranh giới | Trách nhiệm dự kiến |
|---|---|
| `apps/web/src/app/(public)/[locale]/` | Root layout public gắn `html lang`, header/footer, skip link, routes, metadata, sitemap và trang lỗi. Server Components mặc định. |
| `apps/web/src/app/(admin)/admin/` | Root layout ADMIN tiếng Việt. Login, bàn làm việc, editor, preview nội bộ và inbox trên host ADMIN. Mọi dữ liệu theo phiên dùng `no-store`. Private preview không được lập chỉ mục. |
| `apps/web/src/features/` | UI theo nghiệp vụ `navigation`, `content`, `services`, `jobs`, `education`, `forms`, `cms`. Giữ page mỏng, tách component render từ component tương tác. |
| `apps/web/src/components/`, `styles/`, `i18n/` | Button, Field, Dialog, Badge, Card, Breadcrumb, Pagination, media, danh mục chuỗi giao diện và CSS tokens. Chia CSS theo thành phần để kiểm soát cascade. |
| `apps/web/src/lib/api/` | Client typed từ OpenAPI, hàm server-only cho URL nội bộ, timeout, locale, cache và mã lỗi. Không tự tạo logic nghiệp vụ hoặc cache dữ liệu ADMIN trong module scope. |
| Spring Boot | Nguồn chuẩn của dữ liệu CMS, bản xuất bản, phân quyền, trạng thái tin/chương trình, nghiệp vụ và validation. Browser đi qua reverse proxy cùng origin API, SSR gọi Spring qua mạng nội bộ. |

Một Next runtime sau reverse proxy với virtual host public và ADMIN riêng. Proxy chỉ cho phép nhánh ADMIN/API CMS trên host ADMIN và nhánh public/API public trên host public. Spring tái kiểm quyền ở mỗi thao tác quản trị. Các route handler Next giới hạn chức năng thuộc frontend như cache. Bản pin candidate là Node.js `24.22.3` LTS, Next.js `16.4.6` Active LTS và TypeScript `6.0.3`. Kiểm advisory, tương thích build và lockfile tại Implementation Gate trước khi khóa phiên bản. [Next.js Support Policy](https://nextjs.org/support-policy) · [Node.js release schedule](https://nodejs.org/en/about/previous-releases) · [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)

## Route, locale và dữ liệu

- Giữ các URL public có bằng chứng trong [ma trận chuyển đổi](PROTOTYPE-MIGRATION-MATRIX.md) làm phương án ưu tiên. URL mặc định tiếng Việt không prefix. Đề xuất ánh xạ `/en`, `/zh`, `/ko`, `/ja` đến locale API `en`, `zh-Hans`, `ko`, `ja`. Proxy Next rewrite riêng URL VI vào segment nội bộ và redirect URL `/vi/...` nhận từ browser về canonical khi tương đương. Giữ một registry route để điều hướng, locale switch, redirect và SEO dùng chung slug/locale. Kiểm thử chạy thực tế với query, fragment, trailing slash, redirect lặp và route lỗi trước khi thông qua ADR. [i18n của Next.js](https://nextjs.org/docs/app/guides/internationalization)
- Dùng danh mục dịch UI theo key kiểm được trong CI, format ngày/số với `Intl` và timezone nghiệp vụ đã chốt. Spring trả `requestedLocale`, `contentLocale`, `fallback`. Bản dịch chỉ đọc từ revision đã xuất bản. Nội dung thiếu bản dịch hiển thị nội dung VI, thuộc tính `lang="vi"` ở vùng tương ứng và nhãn rõ ràng. Nếu cả locale yêu cầu và VI đều thiếu bản xuất bản, trả `404`. Không lấy nội dung từ một ngôn ngữ thứ ba. Selector locale giữ path, bộ lọc và fragment đã hỗ trợ. Bản dịch slug nếu PO duyệt phải có ánh xạ từ ID chuẩn.
- Duy trì 7 nhóm/14 mục con, giữ neo About, phân biệt nhánh dịch vụ tuyển sinh và hồ sơ tuyển sinh dùng chung nguồn dữ liệu. `aria-current` cho đúng mục đang đứng. Bộ lọc jobs dùng URL riêng (`skillLevel`, phân trang, bộ lọc đã chốt) và tải lại qua điều hướng Next. API dùng taxonomy ID ổn định, hiển thị nhãn đã dịch. Alpha của phiên bản cũ được kiểm rồi ánh xạ ở biên URL, không dùng chuỗi tên tỉnh hoặc nhãn tay nghề làm khóa dữ liệu.

| Tuyến | Render và cache candidate | Xử lý tương tác |
|---|---|---|
| Home, About, Contact, Services, News, Events, Partners, chính sách | HTML server cho nội dung published. Cache công khai TTL ngắn 60 giây tham chiếu. Giới hạn cardinality theo locale/slug, chỉ cache query có trong danh sách cho phép. Trang LCP hiển thị headline/poster ngay. TTL là tham số kỹ thuật để đo trước UAT. | Header drawer, video, carousel, accordion và form là client islands. |
| Jobs, Careers, Education và chi tiết | Layout/content ít biến động có thể cache riêng. API trạng thái đang nhận, filter hiện hành và trang có CTA gửi dùng `no-store` lúc đầu. Sau POST, trạng thái đóng/mở do Spring xác định tại commit. UI tải lại trạng thái khi nhận `409`. | Bộ lọc URL, lưu việc theo thiết bị nếu được duyệt, điều hướng form theo việc/chương trình. |
| `/saved-jobs` | Server render khung. Đọc danh sách ID sau hydration, giữ loading trung thực. Truy vấn lại trạng thái và kết quả đã public. | Nếu production duyệt lưu trên thiết bị, dùng key có version chỉ chứa ID, xử lý storage bị chặn và sync tab. Không lưu PII, hồ sơ, credential hoặc dữ liệu CMS. |
| `/admin` và preview draft | Render tự động theo phiên. `Cache-Control: private, no-store`. Quyền đọc preview và revision kiểm ở Spring. Preview dừng tại nội dung đúng revision/locale, có badge bản nháp và noindex. | Form editor, kiểm dirty, hủy/tiếp tục/lưu và giải quyết xung đột. Refresh danh sách sau mutation thành công. |

Chỉ đặt `use client` ở trải nghiệm cần state, event hoặc Web APIs. Dữ liệu private qua server API wrapper và boundary `server-only`. Sử dụng `loading.tsx`, `error.tsx` và `not-found.tsx` cho trạng thái rõ ràng. Với detail SEO, kiểm tồn tại trước khi stream và đo HTTP status trên staging. Cache dùng scope locale + resource. Publish/unpublish dùng tín hiệu sau commit để xóa cache liên quan, có TTL dự phòng. Thử lại khi việc xóa cache thất bại. Runbook cần khả năng xóa cache hoặc tạm chuyển `no-store` khi có lệnh gỡ khẩn cấp do quyền nội dung hoặc PII. Multi-instance cache chỉ triển khai khi có nhu cầu vận hành đã xác nhận. [Server và Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [Next.js cache revalidation](https://nextjs.org/docs/app/getting-started/revalidating)

## Forms và CMS

1. F01–F06 dùng quy tắc đã duyệt theo form trong OpenAPI. UI hiển thị lỗi theo field qua `aria-invalid` và `aria-describedby`, đưa focus vào lỗi đầu tiên, giữ dữ liệu nhập trong state khi validation thất bại và có thông báo vùng sống. Public submit dùng `/api/v1/public/forms/{formCode}/submissions`, riêng F03 dùng `/api/v1/public/forms/F03/jobs/{jobId}/submissions`. Mỗi lần gửi chủ đích tạo một `Idempotency-Key`, dùng lại khi thử lại sau timeout với cùng payload, tạo key mới khi sửa payload. Chỉ render biên nhận công khai sau khi API xác nhận commit. UI tránh chứa PII trong URL, analytics hoặc lỗi trình duyệt.
2. F01 giữ khóa dịch vụ ổn định khi biên tập đổi tên. F03 và F04 gửi tham chiếu vị trí theo contract, F06 gửi lựa chọn chương trình khi có. API kiểm lại trạng thái và loại mục tiêu trong transaction. F05 giữ luồng tư vấn độc lập và giữ nháp UI nếu người dùng chuyển từ F06 đóng. Candidate tuân thủ các trường Sprint 1 với F06 `program` tùy chọn. Quyết định nếu cần thay đổi, loại tệp và tích hợp Sheets nằm trong batch PO. Nếu duyệt upload, UI kiểm extension/size để báo lỗi sớm và xác nhận sau khi Spring kiểm tệp và ghi hồ sơ thành công.
3. CMS dùng phiên Spring và CSRF cùng origin `/api/v1/cms/**`. Lấy phiên qua `/api/v1/cms/session`, CSRF theo hợp đồng bảo mật. UI tạo/sửa revision, preview, publish qua API. Xung đột editor dựa version/ETag nếu contract duyệt. Chỉ coi thao tác publish hoàn tất khi API thành công và hiển thị revision đã publish. Chi tiết inbox chỉ tải theo quyền và không chèn dữ liệu cá nhân vào cache, log hoặc payload UI thừa.

## SEO, media và trải nghiệm

- `generateMetadata` và JSON-LD đọc cùng projection với nội dung. Canonical dựa hostname production đã duyệt, alternate/hreflang cho biến thể published có bản dịch thật và `x-default` về VI nếu duyệt. Trang fallback hiển thị VI trung thực và loại khỏi sitemap/hreflang, canonical trỏ bản VI tương đương. Loại trang private, preview, nội dung draft và query bộ lọc/saved khỏi sitemap. JobPosting chỉ xuất từ tin thực hợp lệ đang nhận, đồng bộ bỏ schema sau khi đóng/hết hạn. `robots`, canonical và CI test kiểm URL không lộ hostname preview. [Next.js Metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)
- Port cấu trúc Hero, Masthead, EditorialCard, PartnerLogo, ServiceShowcase cùng style tokens đã chốt và có quyền. Quy về token màu/chữ/khoảng cách/radius/focus/duration, vars có vai trò rõ. Shape/layout tương thích vi/en/zh-Hans/ko/ja, text 200% zoom, touch, bàn phím, reduced motion và focus hiển thị. Clip/tạm dừng carousel khi khuất hoặc khi có focus. Giữ video 16:9 và điều kiện màn kết theo quyết định hiện hành, kiểm lại sau W1–W5. Dùng poster responsive có kích thước cố định, phát video theo khả năng thiết bị. Lỗi video vẫn có CTA và nội dung. Kiểm font bản quyền và glyph cần thiết trước khi đóng gói, không kéo toàn bộ ngôn ngữ vào chunk đầu.
- Ảnh public qua danh sách URL media đã duyệt, đúng kích thước và `srcset`, alt/caption theo ngữ cảnh và locale, giữ fallback khi ảnh lỗi. Phân quyền host route CMS và kiểm header ở proxy. Preview production có kiểm quyền, dữ liệu tổng hợp, URL + SHA + artifact digest trước PO. Kết quả performance/accessibility đo thực tế ở QA, và ngưỡng UAT thuộc quyết định PO.

## Đầu vào cần PO và ghi nhận giới hạn

| Chủ đề | Hệ quả |
|---|---|
| URL/locale/redirect, hành trình tuyển sinh và nội dung điều hướng B2B/B2C | Khóa route registry, nguồn danh mục và mapping acceptance trước mở story route. |
| Chính sách F01–F06, đăng ký đóng, tệp, saved jobs, sự kiện/đặt lịch | Chốt phạm vi từng story và hợp đồng. `/consultation` hiện có trải nghiệm chọn giờ mô phỏng, yêu cầu nguồn lịch thật trước khi cam kết đặt chỗ. |
| Quyền ảnh/film/logo, dữ liệu doanh nghiệp, bộ hợp đồng locale và reviewer | Chốt asset manifest, số liệu thật, phiên bản dịch và chữ ký owner trước release content. |
| Baseline Flagship đã duyệt, visual variants, performance và real-device matrix | Điền design-to-code mapping theo SHA + preview revision ở W5. Foundation và contract có thể review độc lập. |

Đối chiếu từ GitHub. [MDV2-REQ-01](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/requirements/master-requirements.md) · [Public SDD #37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) · [CMS #39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) · [“Revised Flagship” trên #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224)
