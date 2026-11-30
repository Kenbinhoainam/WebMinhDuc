# CMS-WORKFLOW-IMPROVEMENTS

**SPEC_PENDING_PO · Đếm thao tác theo source và mục tiêu, kiểm lại sau khi có candidate**

Một thao tác là một lần click/tap hoặc kích hoạt control bằng phím. Chuỗi nhập văn bản được ghi riêng theo trường. Số dưới đây loại trừ cuộn, thời gian đọc, tải trang và chọn nhiều trường tự do. “Hiện tại” là suy ra từ source và luồng H2, không phải dữ liệu đo người dùng. Với mobile, ghi thêm vị trí điều khiển và số lần cần cuộn ngang cho tác vụ chính.

| Tác vụ và điểm bắt đầu | Hiện tại → mục tiêu | Điều kiện quan sát |
|---|---|---|
| Overview → hồ sơ F03 xuất hiện trong queue | 1 → 1 | Queue xuất hiện sớm hơn, đúng hồ sơ mở trực tiếp và cảnh báo trùng hiển thị. |
| Article list → tạo bài → lưu nháp hợp lệ | 2 → 2 + nhập trường bắt buộc | Nút lưu nhìn thấy gần đầu editor ở 320 px, first-error focus nếu thiếu trường. |
| Article editor với buffer hợp lệ → Publish | 1 → 1 | Xuất bản nội dung đang nhập, không yêu cầu nháp trung gian. Enter của form vẫn lưu nháp. |
| Editor đã mở → Xem trước → chọn JA → chọn bản đã xuất bản | Tối đa 3 → tối đa 3 | Switch mode/locale giữ buffer. Đóng focus về nút mở. Public link giữ revision. |
| Editor → mở picker → gắn ảnh | 2 → 2 | Tìm kiếm nhập thêm nếu cần. Không thêm nút xác nhận. Kiểm alt/chú thích được sao chép riêng. |
| Media → mở chi tiết → lưu mặc định | 2 → 2 + nhập metadata | Gallery/List thêm một thao tác tùy chọn, giữ chung lọc và lựa chọn. |
| Editor đang dịch JA → đối chiếu trường VI rồi quay lại JA | 2 lần đổi locale nếu trường VI có trong panel → 0 desktop / tối đa 1 mobile mở tham chiếu | Nội dung VI đọc được trong ngữ cảnh đang dịch. Cuộn sâu hơn có thể cần ở layout hiện tại. |
| Job list → chỉnh trạng thái → xuất bản | 3 → 3 | Mở tin, đổi trạng thái, xuất bản. Lưu nháp thay publish giữ trạng thái public. |
| Overview → workspace Việc làm → tab Tuyển sinh → mở record | 3 → 3 mặc định · 2 nếu PO duyệt lối vào thẳng tab | Không đổi hình thức định danh chương trình. |
| Leads → đặt một filter → Xem → phân công → đổi trạng thái → ghi chú → đóng | 6 hành động ý định → 6, có thể thêm thao tác chọn native tùy thiết bị | Ghi chú tính cả phiên nhập. Detail giữ filter, feedback cập nhật, không phải cuộn ngang để tới Xem. |
| Leads đã lọc → xuất CSV | 1 → 1 | Thấy N trước khi xuất, đúng N record lọc và đúng encoding. |
| AI panel → chọn nguồn → tạo → Save hoặc Copy | 3 → 3 với mặc định | Điều kiện chọn loại nguồn/kênh theo luồng. Retry +1. Nháp mạng xã hội có lối tắt 1 lần bấm thay cho duyệt qua editor dài. |
| Dirty editor → đổi phân hệ → tiếp tục/lưu/bỏ | 2 → 2 | Nhánh lưu lỗi đóng dialog, ở editor, focus trường sai. Bỏ khôi phục lần lưu trước. |
| Bất kỳ phân hệ → khôi phục dữ liệu | 2 → 2 | Reset có xác nhận, sau khi thành công về Overview và báo reset. |

## Quy tắc truy hồi

- Mỗi review candidate ghi điểm bắt đầu và dataset seed, nơi thấy hành động đầu tiên, số lần click, số lần cuộn để tìm hành động và số hành vi lỗi/khôi phục. Đo riêng chuột, touch/emulation và bàn phím nếu áp dụng.
- Trước khi đóng detail hồ sơ đã thay owner, nếu record biến mất khỏi kết quả thì chuyển focus vào heading kết quả sau đóng. Khi đó người dùng vẫn biết thay đổi đã áp dụng.
- Dùng trạng thái trên màn hình để phản hồi kết quả thật. Khi clipboard lỗi, giữ output và gợi ý thao tác thủ công. Thử lại AI dùng nguồn và tùy chọn đang chọn, bỏ mô phỏng lỗi theo baseline, đồng thời bảo toàn sourceRef của output cũ đến khi tạo thành công.
- Lưu bản nháp xong, trạng thái website được hiển thị riêng. Sau reset hoặc tải cứng, phiên seed làm điểm bắt đầu mới. Lịch sử của bước trước dựa vào ma trận H2. [Ma trận](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/CMS-AC-MATRIX.csv)
