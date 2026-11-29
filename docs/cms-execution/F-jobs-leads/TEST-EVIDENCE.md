# Bằng chứng và ma trận test · F

**Source F `c10042bfe671cd97320f4d083061a555cf14a675`; stage-start W1 `c73dc1301b7f39985c87e520fb50ac8c96dc56f1`.** AC runtime của F vẫn `NOT_RUN`. Cloud phiên F failed/offline và lệnh shell bị từ chối trước khi Node thực thi. GitHub tree ở W1 không có workflow để tự chạy trên nhánh này. [Gate và lệnh baseline W1 chạy bằng runner khác](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7249797005) · [AC chính thức](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md)

## Đã chạy trên nguồn F

| Kiểm tra | Môi trường / phạm vi | Actual |
|---|---|---|
| TypeScript strict | Microsoft TypeScript 5.9.3 compiler core trong V8, 66 tệp TS/TSX của F overlay, 64 tại W1 baseline, 59 lib TS và hai khai báo harness. Dùng tùy chọn repo và hệ tệp ảo. React/ReactDOM/csstype declarations, Router và Lucide declarations mô phỏng trong harness. | PASS · 0 diagnostic ở cả hai lần. |
| TSX transpile và JS syntax | TypeScript 5.9.2 transpileModule, năm tệp TSX cuối; V8 kiểm cú pháp [test F](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c10042bfe671cd97320f4d083061a555cf14a675/tests/cms-jobs-leads.mjs) sau khi bỏ import. | PASS · 5 tệp TSX emit JS, 0 lỗi cú pháp test. |
| Hồi quy jobs-logic và admin-demo | Thân test W1 `tests/jobs-logic.mjs` chạy với V8 adapters cho FS/vm, dùng đúng source job và TypeScript transpile. `tests/admin-demo.mjs` chạy W1 helper và validator chuyển sang JS. | PASS · 22 case trên W1 và F; các assertion W1 về MD-003, phone fixture và CSV đều đạt. |
| Editor JobsPanel | Source TSX F và W1 store/seed thật trong V8, hooks/JSX/Router/guard mô phỏng. | PASS · 24 assertion về 8/3, khóa ID, buffer, dirty, save/publish, revision, validation, bản dịch, SEO và reset. |
| Selector Jobs/Careers | Source filter/projection F với R2 fixture và W1 locale selector, hooks mô phỏng. | PASS · 19 assertion về danh sách mở/đóng/đã lưu, MD005 mở lại, nháp cô lập và fallback toàn phần/từng mục. |
| Education F05/F06 và locale | Body submit từ source, store/API mô phỏng từ contract, snapshot đổi trạng thái và form data giả lập. Phần form của source cuối giữ nguyên so với lần chạy kiểm submit. | PASS · 18 assertion submit/form và 13 assertion projection/locale. F06 chặn zero record/receipt qua ba entry; lựa chọn mở tạo bản ghi, F05 và lựa chọn tùy chọn hoạt động trong harness. |
| Leads filters, duplicate và CSV | Trích filter source F và helper W1 với adapter fixture. | PASS · 21 assertion gồm queue, filter kết hợp, chuẩn hóa MD-003, không trùng khác type/job, CSV, live status và F01 label wiring. |
| Rà độc lập | Đối chiếu năm tệp TSX với contract trước khi commit. | Phát hiện fallback body của locale partial và vùng chạm summary. Đã bổ sung trong source cuối. |

Các kiểm tra V8 kiểm logic và khớp kiểu. Nghiệm thu giao diện cần Node/JSDOM và Chromium theo từng ca bên dưới.

## Chưa chạy bằng runner dự án

| Lệnh | Trạng thái ở F |
|---|---|
| `npm ci`, `npm run build` | BLOCKED_RUNTIME · shell không khả dụng. |
| `node tests/cms-jobs-leads.mjs`, `npm test`, `npm run test:sprint`, `node tests/v14-forms-demo.mjs` | NOT_RUN · bộ module đã viết; chỉ chạy logic tách riêng như trên. |
| `npm run test:hydration`, `npm run test:review`, `npm run test:seo`, `npm run test:catalog` | NOT_RUN · chờ runner với lockfile và build output. |
| Chromium và ma trận responsive/keyboard | NOT_RUN · cần bản D lắp panel, 320–1920px, zoom 200% và giảm chuyển động. |

## Ma trận UAT cho D/H

Mỗi lần chạy ghi SHA thực tế, route, locale/viewport, fixture, các bước, expected, actual và link evidence. Expected dưới đây chạy từ seed reset hoặc từ trạng thái chỉ định.

| AC / ca | Route và môi trường | Thao tác & expected | Actual ở F |
|---|---|---|---|
| 05 · Jobs MD001, MD007, MD005 | ADMIN jobs, `/jobs?status=closed`, `/careers?status=closed`, deep link detail · VI · 1440×900, 390×844 | Lưu nháp đóng MD001/MD007 rồi xác minh chúng còn mở. Xuất bản đóng và kiểm list mặc định, filter closed, nút inline/sticky, detail vẫn truy cập. Mở lại MD005 và gửi đúng ID. Chặn submit nếu đóng trong lúc form đang mở. | NOT_RUN |
| 05 · F06/F05 | `/education?form=F06`, chi tiết `chinh-quy-cong-nghe` và `tu-xa-quan-tri` với F06, F05 ở list · VI và smoke en/zh/ko/ja · 1440×900, 390×844 | Đóng published `tu-xa-quan-tri`. Chọn đóng qua từng đường, có role alert và focus, snapshot ID/count giữ nguyên, không receipt. Đổi đóng→mở gửi đúng một F06. F05 cho chương trình đóng thêm đúng một F05. Rỗng/`other` giữ hành vi cũ. | NOT_RUN |
| 11 · Receipt và filters | F01/F02 contact, F03/F04 detail MD001/MD007, F05/F06 education, URLs legacy `/admin-demo?type=Fxx&id=DEMO-xxxx` · VI · 1440×900, 390×844 | Bấm receipt đủ sáu flow. Tìm/lọc/phân công/status/result, xác nhận trong cùng SPA. Kiểm F01 số lượng optional, từ chối 0, hiển thị 50. Check huy hiệu/banner F03. CSV chỉ chứa dòng đang lọc, BOM, CRLF, escape và formula guard. | NOT_RUN |
| 11 · MD-003 | Adapter và public MD001 · VI · 1440×900, 390×844 | Adapter dùng literal `000 000 0103`. Public dùng `0900 000 103` và `0900.000.103` cho hai receipt trùng. Literal bị validator từ chối, ghi như chênh lệch fixture. [Disposition D/H](https://github.com/Kenbinhoainam/WebMinhDuc/issues/27#issuecomment-7249389821) | NOT_RUN trong browser F |
| 12/13 · Guard, modal, reset | ADMIN jobs/leads · VI · 1440×900, 390×844 | Sửa và mở guard bằng tab, link hoặc Back. Thử 3 nhánh guard; validation focus. Modal detail/drawer trap focus, Escape trả focus. Reset Hủy/Escape giữ snapshot, Xác nhận đưa jobs/programs/MD-001–006 và form queue về seed. | NOT_RUN |
| 14/15 · Responsive, storage và network | ADMIN jobs/leads, public forms · VI · 320×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, zoom 200% | Bảng cuộn cục bộ; document không tràn, control ≥44px và input ≥16px; giảm chuyển động. Gửi F01–F06 với tệp giả không có upload hoặc gửi dữ liệu ngoài. Hồ sơ không ghi storage. | NOT_RUN |
