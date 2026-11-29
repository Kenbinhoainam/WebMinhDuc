# Bàn giao chuẩn bị triển khai F · CMS-P03/P05

**WAITING_W1_CONTRACT.** Đã rà source W1 v1.0, lập yêu cầu tích hợp và chuẩn bị test. Chưa mở nhánh code module, chưa có build hoặc UAT. Hai lượt đọc độc lập đã đối chiếu ma trận nghiệm thu và điểm nối W1. [Receipt](RECEIPT.md) · [Integration requests](INTEGRATION-REQUESTS.md) · [Test evidence](TEST-EVIDENCE.md)

## Phạm vi code khi nhận stage-start

| Tệp | Nội dung cần thực hiện |
|---|---|
| `src/admin-demo/JobsPanel.tsx` | Xuất named `JobsPanel`. Liệt kê 8 jobs và 3 programs, editor buffer xử lý việc lưu nháp và xuất bản mẫu. Khóa job ID, slug, nhóm F03/F04 và program slug. Dùng cùng buffer cho lưu/publish, hiển thị trường lỗi và đưa focus bằng guard W1. Quản lý các trường job/program, SEO chương trình và bản dịch theo spec đã duyệt. |
| `src/admin-demo/LeadsPanel.tsx`, `src/admin-demo/jobs-leads.css` | Xuất named `LeadsPanel`. Kế thừa sáu queue, receipt deep-link, bộ lọc, thông tin hồ sơ và cập nhật tức thời. Duy trì ba trạng thái, thêm huy hiệu trùng ở hàng F03 và giữ cảnh báo modal. Xuất đúng tập lọc, báo trạng thái tải CSV, giữ focus và cuộn bảng trong vùng. |
| `src/JobsPages.tsx`, `src/CareersSections.tsx` | Đọc cùng published snapshot cho mặc định `active`, bộ lọc đóng, menu/liên kết, vị trí nội bộ, chi tiết, job liên quan và danh sách lưu. Giữ `filterJobs` tương thích với các caller/test hiện hành. MD001/MD007 sau publish đóng phải mất CTA ở desktop và thanh dính mobile, còn deep link. Khi mở lại MD005, F03 gửi đúng ID. Kiểm observer CTA trên cùng slug khi trạng thái đổi và guard ở submit nếu UI ứng tuyển đã mở. |
| `src/Education.tsx` | Cập nhật directory/detail/options từ published snapshot. Trong F06 đọc chương trình đang chọn ngay lúc submit. Báo lỗi với `role="alert"`, liên kết lỗi với dropdown, giữ dữ liệu và cho thử lại khi đổi chương trình. Kiểm trước `createDemoSubmission` và trước khóa cờ chống gửi lặp. Giữ form F05, lựa chọn trống/`other`, trường/tệp và đúng receipt URL. |
| `src/admin-demo-data.ts` | Tái dùng `duplicates`, `normalizePhone`, `toCsv` và dữ liệu seed; chỉ sửa khi cần cho queue/serialize đúng acceptance. |
| `tests/cms-jobs-leads.mjs` | Bổ sung hồi quy hành vi với store thật và harness tương ứng của repo. Kiểm source đã build trong ma trận trình duyệt trước khi bàn H2. [Kịch bản](TEST-EVIDENCE.md) |

Reference mã hiện tại để đối chiếu sau gate. [Jobs list/detail/form](https://github.com/Kenbinhoainam/WebMinhDuc/blob/334cf974946031d405308644b3f39becf995fbda/src/JobsPages.tsx) · [Careers](https://github.com/Kenbinhoainam/WebMinhDuc/blob/334cf974946031d405308644b3f39becf995fbda/src/CareersSections.tsx) · [Education](https://github.com/Kenbinhoainam/WebMinhDuc/blob/334cf974946031d405308644b3f39becf995fbda/src/Education.tsx) · [Queue helpers](https://github.com/Kenbinhoainam/WebMinhDuc/blob/334cf974946031d405308644b3f39becf995fbda/src/admin-demo-data.ts)

## Tiếp quản

1. **D/MASTER** xác nhận runner, chạy lockfile build/prerender/hydration và browser smoke theo receipt D. Công bố full SHA `READY_FOR_MODULES` ở #25 kèm contract/fixtures. Nếu có sửa W1, D ghi SHA và diff mới. [W1 handoff](https://github.com/Kenbinhoainam/WebMinhDuc/blob/334cf974946031d405308644b3f39becf995fbda/docs/cms-execution/D-core/INTEGRATION-HANDOFF.md)
2. **F** đối chiếu ancestry với R2, diff và contract mới nhất, tạo worktree/branch code sạch từ đúng SHA đã công bố, ghi receipt nhận writer cho danh sách tệp trên. Rà yêu cầu F-03/F-04 với D/E/H để giữ hợp đồng public, locale và fixture nghiệm thu. [Integration requests](INTEGRATION-REQUESTS.md)
3. **F** triển khai, chạy các lệnh và ca liên quan có actual/expected, commit/push, đọc lại remote SHA/diff. Draft PR module vào `feat/cms-demo-v1` với `Refs #27` và `Refs #24`, kèm exports và evidence. **D** nhận panel, chạy lại trên nhánh tích hợp. **H** kiểm AC trên SHA tích hợp sau khi toàn bộ module có mặt.

Checkpoint chặng tài liệu bàn lại cho D/MASTER. Quyền viết code F chờ release gate từ D.
