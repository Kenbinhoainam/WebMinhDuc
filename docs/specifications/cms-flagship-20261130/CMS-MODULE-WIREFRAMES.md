# CMS-MODULE-WIREFRAMES

**SPEC_PENDING_PO · Khung low-fidelity bằng dữ liệu giả lập**

Đọc bảng theo thứ tự dọc của màn hình. Header và dialog dùng mẫu trong [CMS-DESIGN-SYSTEM-CANDIDATE](CMS-DESIGN-SYSTEM-CANDIDATE.md). Các nút được mô tả để review SDD.

## Shell · Tổng quan

| Vùng | Desktop 1440 px | Mobile 320–390 px |
|---|---|---|
| Thanh trên | Brand ở sidebar. Workspace topbar có ADMIN mô phỏng, Xem website mẫu, Khôi phục mẫu | Hàng Menu + ADMIN mô phỏng. Xem website mẫu và Khôi phục mẫu trên hàng wrap khi cần. |
| Page header | Tổng quan · thông báo gọn về phiên, VI và 5 locale | Tổng quan · cùng thông báo trong flow, không chiếm chiều cao cố định. |
| Lưới | Việc cần xử lý là vùng rộng bên trái, Tạo bài / Mở AI ở vùng phụ. Dưới là bốn KPI đọc được | Việc cần xử lý → thao tác nhanh → KPI nhóm nhỏ. |
| Drawer | Điều hướng dọc theo nhóm. | Dialog Menu có tên, sáu đích, mục hiện tại. Đóng → trả focus Menu. |

## Nội dung · Danh sách và Editor

| Vùng | Desktop | Mobile |
|---|---|---|
| Danh sách | Bài viết / Khối nội dung → tiêu đề list và CTA tạo bài hợp lệ → record có tiêu đề, trạng thái biên tập và tình trạng website | Cùng hai tab → CTA → list từng record có Chỉnh sửa. Khối Trang chủ/Dịch vụ giữ nhóm hiện tại. |
| Editor header | Breadcrumb / Tiêu đề bản ghi. Hai dòng trạng thái **Bản đang chỉnh · Có thay đổi chưa lưu** và **Website đang hiển thị · REV-…**. Một nhóm **Lưu bản nháp · Xem trước nội dung · Xuất bản mẫu** | H1, hai ngữ cảnh trạng thái theo dòng, ba hành động wrap gần đầu. Link mở public chỉ khi đã có bản xuất bản. |
| Khu nhập liệu | Thông tin / Nội dung / SEO / Bản dịch. Cột phụ Ảnh đại diện, metadata, bản đang hiển thị | Thông tin → nội dung → ảnh → SEO → bản dịch. Các field đọc theo DOM và focus lỗi được mở vùng tương ứng. |
| Lỗi / rời editor | Summary khi lỗi nằm ở vùng chưa thấy, lỗi cạnh field. Dialog Tiếp tục chỉnh sửa / Lưu nháp & rời đi / Bỏ thay đổi & rời đi | Cùng ba nút, wrap hoặc dọc. Không có action mất khi bàn phím ảo hiện. |

## Media · Thư viện và Picker

| Vùng | Desktop | Mobile |
|---|---|---|
| Thư viện | Tìm theo tên/id/alt/chú thích → lọc nguồn → số kết quả → Gallery / Danh sách | Search và lọc wrap, Gallery một hoặc hai cột theo độ rộng. List một cột. |
| Chi tiết | Ảnh và metadata nguồn gốc → alt/chú thích mặc định hiện tại → Lưu | Ảnh có kích thước giới hạn, metadata và form nối tiếp. Giữ trang đang tìm khi đóng. |
| Picker | Overlay xung quanh Editor, lưới ảnh trong danh sách đang lọc → Chọn ảnh trên mỗi tile | Dialog một cột, cùng nhãn Chọn ảnh. Chọn → đóng, trả focus và giữ draft buffer. |

## Preview nội dung

| Vùng | Desktop | Mobile |
|---|---|---|
| Header dialog | Xem trước nội dung / nhãn record / Đóng. Nhóm **Bản nháp đang chỉnh · Bản đã xuất bản** và nhóm locale riêng. | Header và Đóng nhìn thấy. Hai nhóm điều khiển chia dòng. |
| Điều kiện | “Đang xem JA · đang dùng bản tiếng Việt” hoặc “Bản xuất bản · REV-… · JA” từ state thực | Cùng nghĩa theo thứ tự mode → locale hiển thị → revision/fallback. |
| Nội dung | Render trong vùng chính, dưới có **Mẫu hiển thị SEO**. | Nội dung một cột, cuộn trong dialog, text và nút không che nhau. |

## Bản dịch trong record

| Vùng | Desktop | Mobile |
|---|---|---|
| Locale | VI nguồn và EN/ZH/KO/JA: trạng thái trong nháp và trạng thái đang hiển thị theo từng dòng | List locale mang cùng hai nhãn, chọn một locale để sửa. |
| Editor | Bên trái ngôn ngữ chọn + các trường đã duyệt, bên phải tham chiếu tiếng Việt | Tham chiếu VI có nút mở gọn trên form dịch, giữ giá trị đã nhập. |
| Validation | Lỗi “Bản dịch Tiếng Nhật: tiêu đề…” mở đúng locale và focus trường lỗi. | Cùng hành vi và feedback, cuộn tới focus khi cần. |

## Việc làm · Tuyển sinh

| Vùng | Desktop | Mobile |
|---|---|---|
| Tabs danh sách | Việc làm / Tuyển sinh · hàng có tên, mã, trạng thái biên tập, tiếp nhận website, revision, Chỉnh sửa. | Một cột, ưu tiên tên và tiếp nhận. Trạng thái biên tập, revision và Chỉnh sửa theo sau. |
| Editor | Thông tin → Nội dung → Bản dịch. Trạng thái tiếp nhận ghi kèm trước và sau dự kiến. Lưu nháp / Xuất bản mẫu ở vùng hành động. | Nhóm thông tin và tác động F03/F04 hoặc F06 trên cùng flow với điều khiển. F05 được nêu riêng khi cần. |

## Hồ sơ · Nhu cầu

| Vùng | Desktop | Mobile |
|---|---|---|
| Danh sách | Tất cả / F01–F06 với tên nghiệp vụ → Search và filter → số kết quả, Xuất CSV mẫu → bảng có cột Xem | Hàng đợi và filter wrap/stack, nút Xuất CSV và Xem hiện mà không cuộn ngang. |
| Chi tiết | Drawer modal: mã hồ sơ / loại / nguồn → cảnh báo nếu có → Liên hệ mẫu và nội dung đã nhận → Phụ trách / Trạng thái / Ghi chú và phản hồi phiên | Sheet modal toàn chiều cao khả dụng. Cùng thứ tự đọc, hành động Đóng rõ ràng. |
| Kết quả sau sửa | Đã cập nhật trong phiên. Giữ hồ sơ đang mở, danh sách lọc tính lại, đặt focus hợp lệ khi đóng. | Như desktop, control Xem thay thế bằng focus heading nếu hàng biến mất. |

## AI Composer

| Vùng | Desktop | Mobile |
|---|---|---|
| Thiết lập | Loại nguồn / nguồn → trạng thái duyệt và revision đã xuất bản → kênh, các tuỳ chọn hiện có → Tạo bản nháp mẫu. Mô phỏng lỗi đặt dưới nhóm cài đặt demo. | Một cột. Báo nguồn chưa xuất bản hoặc pending draft sát selector. |
| Kết quả | Tiêu đề kết quả + sourceRef, status phiên, các tab kênh Website/Facebook/Zalo/LinkedIn → editor của kênh → Sao chép / Lưu nháp phù hợp | Luồng nguồn → output. Báo nguồn đang chọn khác nguồn kết quả bằng text. Kênh chưa có output được giải thích. |
| Kho nháp và lỗi | Liên kết trong trang Nháp mạng xã hội (n) → danh sách. Lỗi có Thử lại, giữ output cũ cùng sourceRef và buffer. | Truy cập danh sách không phải cuộn qua hết editor. Duy trì focus hợp lệ khi mở/đóng. |
