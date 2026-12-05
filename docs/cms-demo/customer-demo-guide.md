# Hướng Dẫn Trình Diễn Khách Hàng (Customer Demo Guide) — CMS V5.1

> [!IMPORTANT]
> **Môi trường trình diễn mô phỏng (Prototype — `noindex`):** Toàn bộ thao tác dữ liệu được lưu cục bộ trên trình duyệt (`localStorage`) của phiên xem hiện tại, không kết nối máy chủ cơ sở dữ liệu thật và không gửi/lưu thông tin cá nhân (PII) thật ra bên ngoài.

---

## 1. Điểm truy cập & Đăng nhập trình diễn

| Điểm truy cập | Đường dẫn (Workers Preview root) | Đường dẫn (GitHub Pages `/WebMinhDuc/`) |
|---|---|---|
| Website công khai (đóng băng UI) | `/` | `/WebMinhDuc/` |
| Không gian Quản trị CMS V5.1 | `/admin-demo/` | `/WebMinhDuc/admin-demo/` |
| Xem trước nội dung CMS trên Website | Thêm `?demoPreview=1` vào trang công khai (ví dụ `/jobs?demoPreview=1`, `/news?demoPreview=1`, `/about-us?demoPreview=1#profile`) | `/WebMinhDuc/jobs?demoPreview=1`, `/WebMinhDuc/news?demoPreview=1`, `/WebMinhDuc/about-us?demoPreview=1#profile` |

### Thông tin đăng nhập trình diễn (Demo Access)

Khi phiên yêu cầu đăng nhập (`/admin-demo/login`), sử dụng một trong hai cách:
1. Bấm nút **"Điền nhanh tài khoản quản trị mẫu"** (tự điền `admin@minhduc.example` / `MinhDucDemo#2026`), sau đó bấm **"Đăng nhập Demo"**.
2. Tại bước xác thực 2 lớp (`/admin-demo/login/mfa-verify`), bấm **"Điền nhanh mã MFA mẫu (482910)"** rồi bấm **"Xác nhận mã (Demo)"**.

> [!TIP]
> Có thể bật/tắt **Giao diện Tối (Graphite Dark Mode)** ở góc trên bên phải CMS mà không ảnh hưởng tới giao diện Sáng của Website công khai khi quay lại qua nút **"Về Website công khai"**.

---

## 2. Kịch bản trình diễn End-to-End (10–15 phút)

### Kịch bản 1 (`DEMO-01`): Khách gửi nhu cầu trên Website → Tiếp nhận ngay tại Hộp thư CMS
1. Mở Website công khai tại mục **Gửi nhu cầu nhân lực** (`/#business-contact`).
2. Điền thông tin doanh nghiệp **mẫu/giả định** (tuyệt đối không dùng SĐT/email thật của khách hàng), bấm gửi.
3. Trên thẻ biên nhận hiện ra, bấm **"Xem hồ sơ mẫu"** → Trình duyệt chuyển thẳng sang `/admin-demo/leads?form=F01&highlight=...` với chi tiết hồ sơ vừa tạo mở sẵn, đồng thời làm mới (F5) vẫn giữ nguyên dữ liệu `200 OK`.
4. Kiểm chứng **Tổng quan** (`/admin-demo/dashboard`) và **Thông báo** (`/admin-demo/notifications`): số liệu tiếp nhận và nhật ký hoạt động tăng ngay lập tức.

### Kịch bản 2 (`DEMO-02`): Nộp trùng F03 → Tự động cảnh báo ở Hồ sơ trùng lặp
1. Mở một tin tuyển dụng bất kỳ (ví dụ `/jobs/cong-nhan-lap-rap-bac-ninh`), nộp hai hồ sơ ứng tuyển F03 liên tiếp (kể cả khi tải lại trang giữa 2 lần nộp) với **cùng số điện thoại mẫu**.
2. Mở `/admin-demo/leads/duplicates`: hệ thống tự động gom nhóm theo `mã vị trí + dấu vân tay SĐT (FNV-1a)` và bật **Giữ xuất dữ liệu (`DUPLICATE_REVIEW`)** cho tới khi quản trị viên bấm **"Gộp vào hồ sơ"** hoặc **"Giữ tách biệt & gỡ giữ xuất"**.

### Kịch bản 3 (`DEMO-03`): Đăng tin tuyển dụng mới → Kiểm chứng Sandbox `?demoPreview=1`
1. Mở `/admin-demo/jobs`, bấm **"Tạo tin tuyển dụng"**, chọn trạng thái **"Đang tuyển"** và lưu.
2. Mở `/jobs?demoPreview=1` (hoặc bấm liên kết xem trước từ CMS): tin mới hiển thị kèm thanh biểu ngữ **CMS Demo Preview**.
3. Mở `/jobs` (không có `?demoPreview=1`): danh sách công khai mặc định vẫn được bảo vệ nguyên vẹn, không bị thay đổi bởi phiên demo.

### Kịch bản 4 (`DEMO-04`): Xưởng AI → Duyệt bài biên tập → Xuất bản Tin tức & Đa ngôn ngữ
1. Mở `/admin-demo/ai`, chọn chip gợi ý (ví dụ *"Tuyển KCN Bắc Ninh"*), bấm **"Tạo bản nháp mẫu"**.
2. Đánh dấu đủ **3 ô kiểm duyệt biên tập viên** ở cột phải rồi bấm **"Chuyển sang Biên tập"**.
3. Trong Trình soạn thảo (`/admin-demo/articles/art-...`), thao tác tuần tự quy trình 4 bước: **Gửi duyệt** → **Duyệt bài** → **Xuất bản**.
4. Mở `/news?demoPreview=1`: bài viết vừa xuất bản xuất hiện trên trang Tin tức xem trước. Có thể bổ sung bản dịch đa ngôn ngữ (`EN`, `ZH`, `KO`, `JA`) tại `/admin-demo/translations`.

### Kịch bản 5 (`DEMO-05`): Quản trị Dịch vụ & Hồ sơ năng lực (`/about-us#profile`)
1. Mở `/admin-demo/services`, chuyển sang tab **"Hồ sơ năng lực doanh nghiệp"**, chỉnh sửa tiêu đề và bấm **"Lưu cấu hình hồ sơ"**.
2. Tải lại trang để kiểm tra lưu bền vững, sau đó mở `/about-us?demoPreview=1#profile` để xem phần Hồ sơ năng lực cập nhật hiển thị trực tiếp ngay đầu mục.

### Kịch bản 6 (`DEMO-06`): Tải ảnh cục bộ (Session-Only `blob:`) & Kiểm tra an toàn bộ nhớ
1. Mở `/admin-demo/media`, bấm **"Tải ảnh lên"**, chọn một tệp `.png`/`.jpg`/`.webp` (`≤ 5 MB`), nhập **Alt text** và bấm **"Lưu vào thư viện"**.
2. Ảnh hiển thị tức thời qua URL `blob:` cục bộ (nhãn `Chỉ phiên hiện tại`), **tuyệt đối không lưu nhị phân ảnh vào `localStorage`**. Bấm vào thẻ ảnh và chọn **"Xóa tài sản"** để giải phóng bộ nhớ.

### Kịch bản 7 (`DEMO-07`): Xuất báo cáo CSV & Excel nhị phân (`.xlsx`) + Mô phỏng 6 tab Google Sheets
1. Mở `/admin-demo/exports`, chọn định dạng **XLSX**, đánh dấu **"Xác nhận đã rà soát thông tin PII được che một phần (SĐT che)"** và bấm **"Tạo tệp xuất XLSX (mẫu)"** để tải tệp `.xlsx` OOXML thật (có vô hiệu hóa công thức `= + - @`).
2. Bấm **"Xem mô phỏng 6 tab"** hoặc **"Tải workbook 6 tab (.xlsx)"** để trình bày cấu trúc 6 sheet `F01–F06` tách biệt.

### Kịch bản 8 (`DEMO-08`): Đồng hồ mô phỏng (+1 / +7 ngày), Đăng xuất & Đặt lại dữ liệu gốc
1. Mở `/admin-demo/system/states`, bấm **"+7 ngày mô phỏng"** để xem ngày giả lập chuyển từ `04/12/2026` sang `11/12/2026`, làm mới countdown hết hạn tin tuyển dụng và biểu đồ báo cáo.
2. Trên thanh đầu trang bên phải, mở menu tài khoản **"Thảo Vy"**:
   - Chọn **"Đăng xuất (Demo)"** để minh họa luồng bảo vệ phiên demo & kiểm tra lỗi bỏ trống mật khẩu.
   - Sau khi đăng nhập lại, chọn **"Đặt lại dữ liệu mẫu"** → **"Đặt lại ngay"** để xóa sạch toàn bộ dữ liệu trình diễn trong phiên và đưa Website + CMS về trạng thái chuẩn ban đầu trước lượt trình bày tiếp theo.
