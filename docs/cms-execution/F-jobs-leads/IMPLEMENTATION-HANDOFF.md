# Bàn giao F · Việc làm, tuyển sinh và hồ sơ

**Source F đã viết cho W1 v1.0.1.** [Contract W1](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c73dc1301b7f39985c87e520fb50ac8c96dc56f1/docs/cms-execution/D-core/W1-CONTRACT.md) · [Gate D](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7249797005) · [Test evidence](TEST-EVIDENCE.md)

| Phần | Thực hiện |
|---|---|
| ADMIN Việc làm & Tuyển sinh | `JobsPanel` cung cấp 8 jobs và 3 programs, editor VI, thông tin gốc, SEO chương trình và bản dịch. Job ID/slug/nhóm F03/F04 và program slug chỉ đọc. Lưu nháp và publish dùng buffer qua store W1. Dirty editor dùng guard chung. |
| Public Việc làm | Danh sách, bộ lọc, đã lưu, liên kết nội bộ và chi tiết dùng cùng snapshot published. Bản đóng giữ deep link, xuất hiện trong bộ lọc đóng và bỏ CTA inline/sticky. Hàm gửi kiểm store lại tại thời điểm submit. Mở lại dùng nguyên mã công việc. |
| Public Tuyển sinh | Directory, detail và dropdown dùng publication. F06 đọc lựa chọn hiện tại từ `FormData` và chặn submission/receipt trước khi tạo bản ghi. Thông báo nằm tại trường và giữ dữ liệu nhập. F05, lựa chọn rỗng, `other` và rules tệp/email/phone theo baseline. |
| ADMIN Hồ sơ & Nhu cầu | `LeadsPanel` nhận F01–F06 qua adapter, tìm/lọc theo hàng đợi, nguồn, phụ trách và trạng thái, giữ query receipt. Modal dùng chung chứa fields, lượng F01, assignee, ba trạng thái và kết quả. Cảnh báo F03 ở hàng lẫn chi tiết. Export dùng `toCsv` của R2/W1, đúng tập lọc và có thông báo trạng thái. |
| Kiểm thử | `tests/cms-jobs-leads.mjs` dùng React, Router, JSDOM, store và adapter thật của checkout. Nó mở JobsPanel dưới EditorGuard và LeadsPanel ở slot của AdminShell. Bộ test trình duyệt và kiểm trên shell thật thuộc D/H ở bước tích hợp. |

Code và test ở `c10042bfe671cd97320f4d083061a555cf14a675`, parent `c73dc1301b7f39985c87e520fb50ac8c96dc56f1`. [Diff bộ mã](https://github.com/Kenbinhoainam/WebMinhDuc/compare/c73dc1301b7f39985c87e520fb50ac8c96dc56f1...c10042bfe671cd97320f4d083061a555cf14a675) · [Module test](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c10042bfe671cd97320f4d083061a555cf14a675/tests/cms-jobs-leads.mjs)

## Tiếp quản

1. **D** đọc lại SHA remote và diff PR F. Import hai named panels trong thư mục `src/admin-demo/`. Thay Jobs fallback và slot legacy như [F-01](INTEGRATION-REQUESTS.md). Giữ `resetCmsSession`, `EditorGuard`, `Modal`, ADMIN VI và liên kết receipt. Hai panel đã import CSS module riêng.
2. **D/H** chạy `npm ci`, `npm run build`, `node tests/cms-jobs-leads.mjs`, `npm test`, `npm run test:sprint`, `node tests/v14-forms-demo.mjs`, hydration, review/SEO và Chromium theo [ma trận](TEST-EVIDENCE.md). Dùng SHA bất biến để ghi kết quả và phân biệt baseline W1 với kết quả tích hợp.
3. **H** nghiệm thu AC05/11 và phần liên quan 12/13/14/15 trên SHA tích hợp. Ghi riêng FND-H1-01 MD-003, FND-H1-06 headcount, zero submission/receipt cho F06 bị chặn, hai trạng thái CTA ở mobile, drawer/reset/focus và bảng hẹp. Issue #27 tiếp tục theo dõi acceptance.
