# Hướng Dẫn Trình Diễn Khách Hàng (Customer Demo Guide) — CMS V5.1

> [!IMPORTANT]
> **Môi trường trình diễn mô phỏng (Prototype — `noindex`):** Toàn bộ thao tác dữ liệu (hồ sơ, bài viết, bản dịch, cài đặt, nhật ký thao tác và phiên đăng nhập demo) được lưu **cục bộ trên trình duyệt (`localStorage`)** của thiết bị hiện tại, không kết nối máy chủ cơ sở dữ liệu hay dịch vụ xác thực thật và sẽ được xóa sạch khi bấm **Đặt lại dữ liệu mẫu** hoặc xóa bộ nhớ trình duyệt. Tuyệt đối chỉ sử dụng tên, số điện thoại và email giả định trong toàn bộ buổi trình diễn.

---

## 1. Điểm truy cập & Đăng nhập trình diễn

| Điểm truy cập | Đường dẫn chính thức (GitHub Pages `/WebMinhDuc/`) | Cấu hình gắn gốc (`/` local/CI verify — không yêu cầu hosted Preview riêng) |
|---|---|---|
| Website công khai | `/WebMinhDuc/` | `/` |
| Không gian Quản trị CMS V5.1 | `/WebMinhDuc/admin-demo/` | `/admin-demo/` |
| Xem trước nội dung CMS trên Website | Thêm `?demoPreview=1` vào trang công khai (ví dụ `/WebMinhDuc/jobs?demoPreview=1`, `/WebMinhDuc/news?demoPreview=1`, `/WebMinhDuc/education?demoPreview=1`, `/WebMinhDuc/about-us?demoPreview=1#profile`) | `/jobs?demoPreview=1`, `/news?demoPreview=1`, `/education?demoPreview=1`, `/about-us?demoPreview=1#profile` |

### Thông tin đăng nhập trình diễn (Demo Access)

> [!NOTE]
> Xác thực 2 lớp (TOTP MFA) trong phiên bản này là **mô phỏng giao diện khách hàng** chạy hoàn toàn cục bộ trên trình duyệt; không thay thế xác thực máy chủ hoặc phân quyền đa vai trò sản xuất.

Khi phiên yêu cầu đăng nhập (`/admin-demo/login`), sử dụng một trong hai cách:
1. Bấm nút **"Điền nhanh tài khoản quản trị mẫu"** (tự điền thông tin tài khoản quản trị mẫu), sau đó bấm **"Đăng nhập Demo"**.
2. Tại bước xác thực 2 lớp (`/admin-demo/login/mfa-verify`), bấm **"Điền nhanh mã MFA mẫu (482910)"** rồi bấm **"Xác nhận mã (Demo)"**.

> [!TIP]
> Có thể chọn chế độ giao diện **Sáng / Tối / Theo hệ thống (`mdv.theme`)** ở góc trên bên phải CMS mà không làm ảnh hưởng tới giao diện Sáng của Website công khai khi quay lại qua nút **"Về Website công khai"**.

---

## 2. Kịch bản trình diễn End-to-End (10–15 phút)

### Kịch bản 1 (`DEMO-01`): Khách gửi F01 / F02 / F05 trên Website → Tiếp nhận & cập nhật tại CMS
1. Mở Website công khai tại mục **Gửi nhu cầu nhân lực** (`/#business-contact` — F01), trang **Chọn giờ tư vấn** (`/consultation` — F02), hoặc mục **Tư vấn tuyển sinh** (`/education?form=F05#dang-ky` — F05).
2. Điền thông tin doanh nghiệp hoặc ứng viên **mẫu/giả định** (không nhập SĐT/email thật của khách hàng), bấm gửi.
3. Trên thẻ biên nhận hiện ra, bấm **"Xem hồ sơ mẫu"** → Trình duyệt chuyển thẳng sang `/admin-demo/leads?form=...&highlight=...` với chi tiết hồ sơ vừa tạo mở sẵn, đồng thời làm mới (F5) vẫn giữ nguyên dữ liệu `200 OK`.
4. Trong ngăn chi tiết hồ sơ, chuyển **Trạng thái tiếp theo**, ghi chú xử lý và bấm **"Lưu cập nhật"**; số liệu tại **Tổng quan** (`/admin-demo/dashboard`) và **Thông báo** (`/admin-demo/notifications`) cập nhật đồng bộ trong khi `localStorage` chỉ lưu SĐT/email đã che.

### Kịch bản 2 (`DEMO-02`): Nộp trùng 3+ hồ sơ F03 → Ẩn danh hóa 1 hồ sơ → Kiểm soát giữ xuất nhất quán
1. Mở một tin tuyển dụng bất kỳ (ví dụ `/jobs/cong-nhan-lap-rap-bac-ninh`), nộp liên tiếp **3 hồ sơ ứng tuyển F03** với **cùng số điện thoại mẫu** (kể cả khi tải lại trang giữa các lần nộp).
2. Mở `/admin-demo/leads/duplicates`: nhóm trùng hiển thị **`3 hồ sơ`** kèm giữ xuất **`DUPLICATE_REVIEW`**.
3. Chuyển sang `/admin-demo/leads`, mở 1 trong 3 hồ sơ đó và chạy **"Ẩn danh hóa dữ liệu…"** (nhập mã hồ sơ `MDV-F03-...` để xác nhận). Sau khi tải lại trang, hồ sơ đã xóa giữ trạng thái `[ĐÃ XÓA]` và không hồi sinh từ cầu nối; quay lại `/leads/duplicates`, **2 hồ sơ còn lại vẫn giữ trạng thái chờ rà soát (`2 hồ sơ`)** cho tới khi bấm **"Gộp vào hồ sơ"** hoặc **"Giữ tách biệt & gỡ giữ xuất"**.

### Kịch bản 3 (`DEMO-03`): Đăng tin tuyển dụng & Chương trình tuyển sinh → Sandbox `?demoPreview=1`
1. Mở `/admin-demo/jobs`, bấm **"Tạo tin tuyển dụng"**, chọn trạng thái **"Đang tuyển"** và lưu; hoặc mở `/admin-demo/admissions-internal` để tạo chương trình đào tạo (`F06`) hoặc vị trí nội bộ (`F04`).
2. Mở `/jobs?demoPreview=1` hoặc `/education?demoPreview=1`: nội dung mới hiển thị kèm thanh biểu ngữ **CMS Demo Preview**.
3. Mở `/jobs` và `/education` (không có `?demoPreview=1`): danh sách công khai mặc định vẫn giữ nguyên độc lập, không lộ bản nháp trình diễn.

### Kịch bản 4 (`DEMO-04`): Xưởng AI → Biên tập xuất bản & Bảo vệ Snapshot / Bản dịch đã duyệt
1. Mở `/admin-demo/ai`, chọn chip gợi ý (ví dụ *"Tuyển KCN Bắc Ninh"*), bấm **"Tạo bản nháp mẫu"**, đánh dấu đủ **3 ô kiểm duyệt biên tập viên** và bấm **"Chuyển sang Biên tập"**.
2. Trong Trình soạn thảo (`/admin-demo/articles/art-...`), thao tác tuần tự quy trình: **Gửi duyệt** → **Duyệt bài** → **Xuất bản**.
3. Để minh họa cơ chế bảo vệ bản đang hiển thị (`publishedSnapshot`): chỉnh sửa tiêu đề một bài đã xuất bản (như `art-03`) rồi bấm **"Lưu nháp"** trong menu tùy chọn; trang `/news/<slug>?demoPreview=1` và bản dịch tiếng Anh đã duyệt (`/en/news/<slug>?demoPreview=1`) vẫn hiển thị nguyên vẹn phiên bản đã xuất bản, trong khi ngôn ngữ chưa duyệt hoặc `STALE` (`/zh/news/<slug>?demoPreview=1`) sẽ hiển thị thông báo quay về bản gốc tiếng Việt an toàn.

### Kịch bản 5 (`DEMO-05`): Quản trị Dịch vụ & Hồ sơ năng lực (`/about-us#profile`)
1. Mở `/admin-demo/services`, chuyển sang tab **"Hồ sơ năng lực doanh nghiệp"**, chỉnh sửa tiêu đề và bấm **"Lưu cấu hình hồ sơ"**.
2. Tải lại trang để kiểm tra lưu bền vững, sau đó mở `/about-us?demoPreview=1#profile` để xem khối Hồ sơ năng lực cập nhật hiển thị trực tiếp ngay đầu mục.

### Kịch bản 6 (`DEMO-06`): Kiểm tra chữ ký ảnh nhị phân, Tải ảnh cục bộ (`blob:`) & Xóa an toàn
1. Mở `/admin-demo/media`, bấm **"Tải ảnh lên"**. Hệ thống kiểm tra cả phần mở rộng, MIME và **12 byte chữ ký nhị phân (magic bytes)** của JPG/PNG/WebP — tệp giả mạo SVG/HTML gắn đuôi `.png` sẽ bị từ chối ngay trước khi lưu.
2. Chọn tệp `.png`/`.jpg`/`.webp` hợp lệ (`≤ 5 MB`), nhập **Alt text** và bấm **"Lưu vào thư viện"**: ảnh hiển thị qua URL `blob:` cục bộ (`Chỉ phiên hiện tại`) và không lưu nhị phân ảnh hay `blob:` URL vào `localStorage`. Bấm vào thẻ ảnh và chọn **"Xóa tài sản"** để giải phóng bộ nhớ.

### Kịch bản 7 (`DEMO-07`): Xuất báo cáo CSV & Excel nhị phân (`.xlsx`) + Workbook 6 tab
1. Mở `/admin-demo/exports`, đánh dấu **"Xác nhận đã rà soát thông tin PII được che một phần (SĐT che)"**.
2. Chọn **XLSX** → **"Tạo tệp xuất XLSX (mẫu)"**, chuyển sang **CSV** → **"Tạo tệp xuất CSV"** (UTF-8 BOM), hoặc bấm **"Xem mô phỏng 6 tab"** / **"Tải workbook 6 tab (.xlsx)"** để trình bày cấu trúc 6 sheet `F01–F06` (đã loại bỏ hồ sơ ẩn danh hóa/giữ trùng và vô hiệu hóa công thức `= + - @`).

### Kịch bản 8 (`DEMO-08`): Đồng hồ mô phỏng, Đồng bộ đa tab, Đăng xuất & Đặt lại dữ liệu gốc
1. Mở `/admin-demo/system/states`, bấm **"+7 ngày mô phỏng"** để xem ngày giả lập chuyển từ `04/12/2026` sang `11/12/2026`, làm mới bộ đếm hết hạn và báo cáo.
2. Mở menu tài khoản **"Thảo Vy"** ở góc trên bên phải:
   - Chọn **"Đăng xuất (Demo)"** để minh họa luồng khóa toàn bộ route biên tập/CMS, kiểm tra báo lỗi mật khẩu trống và đăng nhập lại kèm bước MFA mô phỏng.
   - Khi mở cùng lúc nhiều tab CMS trong trình duyệt, thao tác **"Đặt lại dữ liệu mẫu"** → **"Đặt lại ngay"** đồng bộ sạch dữ liệu trên các tab khác theo thời gian thực để sẵn sàng cho lượt trình bày tiếp theo.
