# CMS-ACCEPTANCE-CRITERIA — Tiêu chí nghiệm thu CMS mẫu (P2-CMS)

- **Mã tài liệu:** `MDV2-CMS-AC-v1.0.0-CANDIDATE`
- **Trạng thái kiểm thử hiện tại:** **`Chưa kiểm tra` (toàn bộ 15/15 AC — chưa có mã triển khai CMS mới, tuyệt đối không đánh dấu Pass)**
- **Ngày lập:** `28/11/2026`
- **Tài liệu liên kết:** [CMS-DEMO-SPEC.md](CMS-DEMO-SPEC.md) · [CMS-CURRENT-STATE.md](CMS-CURRENT-STATE.md) · [CMS-DECISIONS.md](CMS-DECISIONS.md)

> **Quy ước cấu trúc kiểm chứng:** Mọi AC đều theo chuẩn **Màn hình/URL → Dữ liệu và trạng thái ban đầu → Thao tác → Kết quả quan sát được**, gắn với mã phân hệ (`CMS-P01`..`CMS-P06`) và kịch bản trình diễn khách hàng (`DEMO-01`..`DEMO-05`).

---

## 1. Danh mục 15 tiêu chí nghiệm thu bắt buộc (`AC-CMS-01` → `AC-CMS-15`)

### `AC-CMS-01` — Giữ dữ liệu phiên khi chuyển giữa các khu vực CMS và quay lại
- **Phân hệ liên kết:** `CMS-P01`, `CMS-P02`, `CMS-P05` · **Kịch bản demo:** `DEMO-01`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=overview` → `?section=content` → `?section=leads` → `?section=overview` → `/` → `/admin-demo`
- **Dữ liệu và trạng thái ban đầu:** Phiên prototype mới mở (6 bản ghi mẫu `MD-001`..`MD-006`, 15 bài viết xuất bản mẫu, 8 tin việc làm, 3 chương trình tuyển sinh, 0 bản nháp AI).
- **Thao tác:**
  1. Mở `section=content`, lưu một bản nháp bài viết mới (`"Bản tin kiểm thử phiên"`).
  2. Chuyển sang `section=leads`, đổi trạng thái `MD-001` sang `Đang xử lý` và phân công `Lan (mẫu)`.
  3. Bấm nút `Xem website mẫu ↗` về `/`, sau đó quay lại `/admin-demo` trong cùng phiên SPA.
  4. Mở `section=content`, sửa tiêu đề bài viết nhưng **chưa bấm lưu** rồi bấm chuyển sang `section=jobs`.
  5. Tải lại toàn trang bằng `F5`.
- **Kết quả quan sát được:**
  - Sau bước 3: bài viết nháp và chỉnh sửa trên `MD-001` vẫn còn nguyên; KPI ở `section=overview` phản ánh đúng số mới (`1` bản nháp, số `Đang xử lý` tăng thêm `1`).
  - Tại bước 4: xuất hiện hộp thoại xác nhận `"Bạn có thay đổi chưa lưu"` (`Tiếp tục chỉnh sửa` / `Lưu nháp & rời đi` / `Bỏ thay đổi & rời đi`), không âm thầm mất nội dung đang gõ.
  - Sau bước 5 (`F5`): toàn bộ dữ liệu phiên quay về đúng trạng thái mẫu ban đầu; không có dữ liệu demo bị lưu ngầm trong `localStorage`/`sessionStorage`.

---

### `AC-CMS-02` — Tạo nội dung thiếu trường bắt buộc (Validation & không sinh bản ghi rỗng)
- **Phân hệ liên kết:** `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=content&tab=articles&edit=new`
- **Dữ liệu và trạng thái ban đầu:** Danh sách đang có đúng `15` bài viết; mở biểu mẫu tạo bài viết mới rỗng.
- **Thao tác:**
  1. Để trống `Tiêu đề`, `Tóm tắt` và `Nội dung chính`, sau đó bấm `Lưu bản nháp` và thử bấm `Xuất bản mẫu`.
  2. Điền mỗi `Tiêu đề` (`"A"` — dưới 5 ký tự) và thử lại.
  3. Quay về danh sách bài viết (`section=content&tab=articles`).
- **Kết quả quan sát được:**
  - Hệ thống chặn lưu/xuất bản; hiển thị thông báo lỗi cụ thể ngay dưới từng trường thiếu (`aria-invalid="true"`, gắn `aria-describedby`, `role="alert"`).
  - Focus bàn phím tự động di chuyển tới trường lỗi đầu tiên (`Tiêu đề`).
  - Danh sách bài viết vẫn giữ nguyên đúng `15` bản ghi, **không phát sinh bài viết rỗng hoặc slug rỗng**.

---

### `AC-CMS-03` — Tạo bài viết, chọn ảnh, lưu nháp, mở lại và xem trước đúng nội dung
- **Phân hệ liên kết:** `CMS-P02`, `CMS-P04` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=content&tab=articles&edit=new` → `/news`
- **Dữ liệu và trạng thái ban đầu:** Danh sách có `15` bài viết xuất bản mẫu.
- **Thao tác:**
  1. Nhập đủ `Tiêu đề` (`"Hướng dẫn chuẩn bị hồ sơ tuyển dụng nhà máy miền Bắc"`), chọn danh mục `Dành cho người lao động`, nhập `Tóm tắt` và 2 mục nội dung, nhập `Meta Title`/`Meta Description`.
  2. Bấm `Chọn ảnh từ Thư viện`, chọn ảnh thật Minh Đức (`team-flag-salute.webp`), nhập `Alt text` và `Caption`, xác nhận gắn vào bài.
  3. Bấm **`Lưu bản nháp`** (không bấm Xuất bản).
  4. Mở `/news` trên website mẫu để kiểm tra, sau đó quay lại `section=content`, mở lại đúng bài viết nháp vừa tạo và bấm **`Xem trước`**.
- **Kết quả quan sát được:**
  - Sau bước 3: trạng thái bài là **`Nháp`**, hiển thị thông báo đã lưu bản nháp mẫu.
  - Trên `/news` (bước 4): **chưa xuất hiện bài viết nháp này** (tách biệt rõ nháp và xuất bản).
  - Khi mở lại bài viết trong CMS: toàn bộ tiêu đề, slug, tóm tắt, 2 mục nội dung, ảnh, `alt`, `caption` và SEO giữ nguyên.
  - Trong cửa sổ **`Xem trước`** chế độ `Bản nháp hiện tại`: hiển thị đúng nội dung, ảnh, chú thích và nhãn rõ `"Bản xem trước NHÁP — chưa ảnh hưởng website mẫu"`.

---

### `AC-CMS-04` — Xuất bản mẫu và quan sát tác động trực tiếp trên website xem trước
- **Phân hệ liên kết:** `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=content&tab=articles&edit=<new-slug>` → `/news` → `/news/<new-slug>` → `/`
- **Dữ liệu và trạng thái ban đầu:** Bài viết nháp từ `AC-CMS-03` đang ở trạng thái `Nháp`; đồng thời khối `Thông điệp giới thiệu Trang chủ` (`tab=blocks`) đang ở văn bản mặc định.
- **Thao tác:**
  1. Mở bài viết nháp từ `AC-CMS-03`, bấm **`Xuất bản mẫu`**.
  2. Bấm liên kết `Mở trang xem trước ↗` tới `/news/<new-slug>`, sau đó mở `/news` và `/`.
  3. Quay lại bài viết trong CMS, sửa thêm cụm `"[Bản nháp chỉnh sửa]"` vào tiêu đề rồi chỉ bấm **`Lưu bản nháp`** (không bấm Xuất bản). Mở lại `/news/<new-slug>` và mở `Xem trước` trong CMS để so sánh 2 chế độ.
  4. Mở `tab=blocks`, sửa `Thông điệp giới thiệu Trang chủ` và bấm **`Xuất bản mẫu`**, sau đó mở `/`.
- **Kết quả quan sát được:**
  - Sau bước 1–2: bài viết đổi sang **`Đã xuất bản mẫu`**; xuất hiện ngay trên `/news` (đúng danh mục), xuất hiện ở khối tin mới trang chủ `/`, tìm thấy trong thanh tìm kiếm Header, và hiển thị đầy đủ tiêu đề/nội dung/ảnh/SEO `<title>` tại `/news/<new-slug>`.
  - Sau bước 3: trang `/news/<new-slug>` vẫn hiển thị **bản đã xuất bản trước đó** (không lộ chữ `"[Bản nháp chỉnh sửa]"`), còn `Xem trước` trong CMS cho phép chuyển giữa `Bản nháp hiện tại` (có chữ chỉnh sửa) và `Bản đang xuất bản` (chưa có chữ chỉnh sửa).
  - Sau bước 4: đoạn giới thiệu doanh nghiệp trên `/` hiển thị đúng nội dung khối vừa xuất bản mẫu, không làm hỏng Video Hero hay 4 thẻ chỉ số.

---

### `AC-CMS-05` — Chỉnh sửa/đóng tin việc làm mẫu và xác minh preview + CTA ứng tuyển
- **Phân hệ liên kết:** `CMS-P03` · **Kịch bản demo:** `DEMO-03`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=jobs&tab=jobs&edit=MD001` → `/jobs` → `/jobs/cong-nhan-lap-rap-bac-ninh`
- **Dữ liệu và trạng thái ban đầu:** Tin `MD001` (`cong-nhan-lap-rap-bac-ninh`, `F03`) đang có trạng thái `Đang tuyển (active)`.
- **Thao tác:**
  1. Mở chỉnh sửa `MD001`, xác nhận các trường hệ thống `ID = MD001`, `slug`, `Loại = Tuyển lao động (F03)` ở trạng thái chỉ đọc.
  2. Đổi mức lương minh họa/mô tả và chuyển trạng thái từ `Đang tuyển` sang **`Đã đóng (closed)`**, bấm **`Xuất bản mẫu`**.
  3. Mở `/jobs` (bộ lọc mặc định) và bật bộ lọc `Đã đóng`; sau đó mở `/jobs/cong-nhan-lap-rap-bac-ninh` trên cả desktop (`1440px`) và mobile (`390px`).
  4. Kiểm tra tương tự với 1 chương trình tuyển sinh (`tu-xa-quan-tri` ở `tab=education`): chuyển sang `Tạm đóng đăng ký` → mở `/education/tu-xa-quan-tri`.
- **Kết quả quan sát được:**
  - `MD001` ẩn khỏi danh sách mặc định `Đang tuyển` trên `/jobs` và xuất hiện khi lọc `Đã đóng`.
  - Trang `/jobs/cong-nhan-lap-rap-bac-ninh` hiển thị mô tả mới cùng thông báo `"Vị trí đã đóng, không nhận ứng tuyển."`; **nút ứng tuyển F03 trên desktop và thanh ứng tuyển cố định trên mobile đều bị ẩn/khóa**.
  - Trang `/education/tu-xa-quan-tri` giữ nguyên `slug` và trường F05/F06, hiển thị trạng thái tạm đóng nhận hồ sơ mẫu và khóa gửi hồ sơ F06 cho chương trình đã đóng.

---

### `AC-CMS-06` — Chọn ảnh, đổi alt text/caption, gắn vào bài và quan sát kết quả
- **Phân hệ liên kết:** `CMS-P04`, `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=media` và `/admin-demo?section=content&tab=articles&edit=<slug>` → `/news/<slug>`
- **Dữ liệu và trạng thái ban đầu:** Kho Media mẫu gồm 21 ảnh thật Minh Đức và 4 ảnh ý niệm minh họa (0 ảnh mirror HR2B).
- **Thao tác:**
  1. Mở `section=media`, kiểm tra bộ lọc nhóm nguồn gốc (`Ảnh thật Minh Đức` vs `Ảnh minh họa / ý niệm AI`).
  2. Mở một bài viết trong `CMS-P02`, bấm `Chọn ảnh từ Thư viện`, chọn ảnh `community-meeting.webp` (`Ảnh thật Minh Đức`).
  3. Đổi `Alt text` thành `"Tập thể Minh Đức Vina họp triển khai kế hoạch nhân lực"` và `Caption` thành `"Hoạt động kết nối nhân sự Minh Đức Vina (ảnh thật dự án)"`, lưu và bấm **`Xuất bản mẫu`**.
  4. Mở `/news/<slug>` và kiểm tra DOM `<img alt="...">` cùng `<figcaption>`.
- **Kết quả quan sát được:**
  - Không có bất kỳ ảnh nào mang nguồn HR2B xuất hiện trong danh sách Media; ảnh ý niệm AI có nhãn cảnh báo nguồn gốc rõ ràng.
  - Trên bản xem trước CMS và trên `/news/<slug>`: ảnh hiển thị đúng `community-meeting.webp`, thuộc tính `alt` của thẻ `<img>` khớp chính xác chuỗi mới nhập, và chú thích `<figcaption>` khớp `Caption` mới.

---

### `AC-CMS-07` — Nội dung có bản dịch thiếu/chưa duyệt hiển thị đúng fallback và trạng thái
- **Phân hệ liên kết:** `CMS-P04`, `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=content&tab=articles&edit=<new-slug>` (Tab `Ngôn ngữ (5)`)
- **Dữ liệu và trạng thái ban đầu:** Bài viết mới tạo từ `AC-CMS-04` có `vi` là `Nguồn gốc (VI)`, `en` ở trạng thái `Chưa có bản dịch`, `ja` có văn bản nhập thử nhưng **chưa đánh dấu duyệt** (`Bản nháp dịch`).
- **Thao tác:**
  1. Tại tab `Ngôn ngữ (5)`, kiểm tra trạng thái hiển thị của đủ 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`).
  2. Mở `Xem trước` trong Editor và lần lượt chọn xem ở ngôn ngữ `EN` (`Chưa có bản dịch`) và `JA` (`Bản nháp dịch`).
  3. Quay lại tab `Ngôn ngữ (5)` → `JA`, tích chọn **`Đánh dấu bản dịch này đã được kiểm duyệt`**, bấm `Xuất bản mẫu`, rồi mở lại `Xem trước` ở `JA`.
- **Kết quả quan sát được:**
  - Giao diện quản trị giữ nguyên tiếng Việt (`lang="vi"`), chỉ phần nội dung hiển thị trạng thái 5 ngôn ngữ.
  - Khi xem trước `EN` và `JA` (lúc chưa duyệt): **không** hiển thị văn bản nháp chưa duyệt của `JA`; cả hai đều hiển thị **bản gốc tiếng Việt kèm nhãn thông báo fallback rõ ràng** (*"Đang hiển thị bản gốc tiếng Việt — bản dịch chưa có hoặc chưa được duyệt"*).
  - Sau bước 3 (đã duyệt `JA`): xem trước `JA` hiển thị chính xác văn bản tiếng Nhật đã duyệt và ẩn nhãn fallback; hoàn toàn không có tính năng tự dịch bằng AI.

---

### `AC-CMS-08` — Chọn nguồn chưa duyệt trong Trợ lý AI bị chặn rõ ràng
- **Phân hệ liên kết:** `CMS-P06` · **Kịch bản demo:** `DEMO-04`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=ai`
- **Dữ liệu và trạng thái ban đầu:** Trong `CMS-P02` có ít nhất 1 bài viết ở trạng thái `Nháp` và 1 bài ở trạng thái `Chờ kiểm tra`.
- **Thao tác:**
  1. Chọn bài viết trạng thái `Nháp` làm nguồn trong `CMS-P06`.
  2. Thử kích hoạt thao tác `Tạo bản nháp mô phỏng` (bằng chuột và bàn phím).
  3. Chuyển sang chọn bài viết trạng thái `Chờ kiểm tra`.
- **Kết quả quan sát được:**
  - Ở cả hai trường hợp (`Nháp` và `Chờ kiểm tra`): nút `Tạo bản nháp mô phỏng` ở trạng thái `disabled`, hệ thống **không sinh bất kỳ bản nháp nào**.
  - Hiển thị hộp cảnh báo rõ ràng (`role="alert"`) giải thích AI chỉ được tạo bản nháp từ nguồn đã duyệt/xuất bản mẫu, kèm liên kết dẫn trực tiếp sang nguồn đó trong CMS để kiểm tra/duyệt.

---

### `AC-CMS-09` — Chọn nguồn đã duyệt trong Trợ lý AI tạo được đủ 4 loại bản nháp mô phỏng
- **Phân hệ liên kết:** `CMS-P06` · **Kịch bản demo:** `DEMO-04`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=ai`
- **Dữ liệu và trạng thái ban đầu:** Nguồn `MD001` (hoặc một bài viết `Đã xuất bản mẫu`) đang ở trạng thái đã duyệt.
- **Thao tác:**
  1. Chọn nguồn đã duyệt, chọn đủ 4 kênh (`Website`, `Facebook`, `Zalo`, `Kịch bản TikTok`), chọn giọng điệu và độ dài.
  2. Bấm **`Tạo bản nháp mô phỏng`**.
  3. Bật tùy chọn demo `"Mô phỏng lỗi AI"`, bấm tạo lại để kiểm tra trạng thái lỗi, sau đó tắt tùy chọn lỗi và bấm **`Thử lại`**.
- **Kết quả quan sát được:**
  - Giao diện luôn hiển thị nhãn rõ **`CHẾ ĐỘ MÔ PHỎNG AI`** (không gọi API thật).
  - Trong lúc chạy hiện trạng thái `Đang tổng hợp...` (`role="status"`, không hoạt ảnh thừa khi bật `reduced-motion`).
  - Khi hoàn tất: sinh đủ 4 bản nháp có cấu trúc riêng đúng kênh (**TikTok là kịch bản văn bản theo mốc giây, không phải video**); mỗi bản đều có **Thẻ truy vết về đúng nguồn đã chọn**, mang nhãn **`Bản nháp AI — Chưa duyệt`**, và **không tự bịa số liệu/mức lương/quyền lợi/cam kết ngoài nguồn** (dùng thẻ nhắc xác minh khi nguồn không có thông tin).
  - Khi bật mô phỏng lỗi: hiện thông báo lỗi `role="alert"` và nút `Thử lại`; bấm `Thử lại` phục hồi thành công mà không mất nguồn/tùy chọn đã chọn.

---

### `AC-CMS-10` — Sửa bản nháp AI, lưu vào CMS hoặc sao chép giữ đúng phần chỉnh sửa
- **Phân hệ liên kết:** `CMS-P06`, `CMS-P02` · **Kịch bản demo:** `DEMO-04`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=ai` → `/admin-demo?section=content&tab=articles&edit=<ai-slug>`
- **Dữ liệu và trạng thái ban đầu:** Đã có đủ 4 bản nháp AI từ `AC-CMS-09`.
- **Thao tác:**
  1. Ở tab **Website**, sửa tiêu đề thêm cụm `"[Marketing đã hiệu đính]"` và chỉnh 1 đoạn thân bài; bấm **`Lưu thành bản nháp CMS & mở Editor`**.
  2. Quay lại `section=ai`, mở tab **Facebook** (và kiểm tra tương tự với **Zalo**, **Kịch bản TikTok**), sửa nội dung trực tiếp, sau đó bấm **`Sao chép nội dung`** và bấm **`Lưu vào danh sách nháp mạng xã hội`**.
  3. Kiểm thử thêm trường hợp quyền clipboard bị từ chối (mock `navigator.clipboard.writeText` reject).
- **Kết quả quan sát được:**
  - Sau bước 1: chuyển sang trình biên tập `CMS-P02` với bài mới ở trạng thái **`Nháp`** (tuyệt đối **không** tự chuyển thành `Đã xuất bản mẫu`), giữ chính xác cụm `"[Marketing đã hiệu đính]"` và đoạn thân bài vừa sửa, kèm thẻ truy vết về nguồn gốc AI.
  - Sau bước 2: clipboard nhận chính xác văn bản đã chỉnh sửa của kênh tương ứng kèm thông báo `role="status"` thành công; bản nháp mạng xã hội được lưu trong phiên và không biến mất khi đổi phân hệ.
  - Sau bước 3 (khi clipboard thất bại): hiển thị thông báo lỗi thực tế (`role="alert"`) hướng dẫn sao chép thủ công, **không báo giả là đã sao chép thành công**.

---

### `AC-CMS-11` — Gửi F01/F03 từ website mẫu và tìm thấy đúng bản ghi trong ADMIN
- **Phân hệ liên kết:** `CMS-P05` · **Kịch bản demo:** `DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/contact?form=F01` & `/jobs/cong-nhan-lap-rap-bac-ninh` → `/admin-demo?section=leads`
- **Dữ liệu và trạng thái ban đầu:** Phiên prototype mới; tin `MD001` đang mở (`active`).
- **Thao tác:**
  1. Từ `/contact?form=F01`, gửi 1 nhu cầu nhân lực mẫu (ví dụ `Công ty Kiểm thử B2B`, số `000-000-0991`), ghi nhận mã biên nhận `DEMO-xxxx` rồi bấm liên kết vào ADMIN trên biên nhận.
  2. Quay sang `/jobs/cong-nhan-lap-rap-bac-ninh` (`MD001`), gửi 1 đơn ứng tuyển F03 mẫu với số điện thoại **`000 000 0103`** (trùng chuẩn hóa với `MD-003` cùng `linkId = MD001`), rồi mở `/admin-demo?type=F03&id=<DEMO-yyyy>`.
  3. Tại `section=leads`, kiểm tra lọc hàng đợi, tìm kiếm theo mã/số mẫu, đổi phụ trách/trạng thái/kết quả xử lý và bấm **`Xuất CSV mẫu`**.
- **Kết quả quan sát được:**
  - Cả 2 bản ghi `DEMO-xxxx` (F01) và `DEMO-yyyy` (F03) xuất hiện chính xác trong hàng đợi tương ứng với đủ thông tin `fields` đã nhập; liên kết biên nhận cũ `/admin-demo?type=F03&id=...` vẫn mở đúng `section=leads` và modal chi tiết.
  - Bản ghi F03 trùng số + `MD001` hiển thị **cảnh báo trùng F03** (không chặn thao tác cập nhật phụ trách/trạng thái/kết quả).
  - Xuất CSV mẫu chỉ chứa các dòng khớp bộ lọc hiện hành, giữ nguyên UTF-8 BOM, CRLF và chống công thức spreadsheet.

---

### `AC-CMS-12` — Khôi phục mẫu (Reset): Hủy giữ nguyên, Xác nhận khôi phục đầy đủ
- **Phân hệ liên kết:** `CMS-P01`, `CMS-P02`, `CMS-P03`, `CMS-P05`, `CMS-P06` · **Kịch bản demo:** `DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo` (từ bất kỳ phân hệ nào)
- **Dữ liệu và trạng thái ban đầu:** Đã có thay đổi thực tế trong phiên: 1 bài viết mới xuất bản, 1 tin việc làm bị đóng, 1 bản nháp AI đã lưu, 1 hồ sơ `DEMO-xxxx` gửi thử và 1 chỉnh sửa trên `MD-001`.
- **Thao tác:**
  1. Bấm nút `Khôi phục mẫu` → trong hộp thoại xác nhận, bấm **`Hủy`** (và kiểm tra tương tự khi nhấn phím `Escape`).
  2. Bấm `Khôi phục mẫu` lần nữa → bấm nút xác nhận **`Khôi phục mẫu`**.
  3. Kiểm tra lại `section=overview`, `section=content`, `section=jobs`, `section=leads`, `section=ai` và trang `/news`, `/jobs`.
- **Kết quả quan sát được:**
  - Sau bước 1 (`Hủy` / `Escape`): hộp thoại đóng, focus quay lại nút kích hoạt, **100% dữ liệu chỉnh sửa trong phiên được giữ nguyên**.
  - Sau bước 2–3 (`Xác nhận`): toàn bộ dữ liệu quay về đúng bộ mẫu ban đầu (6 bản ghi `MD-001`..`MD-006` nguyên bản, 15 bài viết gốc, `MD001` mở lại `active`, `MD005` đóng `closed`, 0 nháp AI, bộ lọc trống), website xem trước phản ánh lại dữ liệu gốc và hiện thông báo trạng thái đã khôi phục.

---

### `AC-CMS-13` — Sử dụng bằng bàn phím, Focus, Escape và Dialog
- **Phân hệ liên kết:** `CMS-P01`..`CMS-P06` · **Kịch bản demo:** `DEMO-01`..`DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo` (mọi phân hệ, cả desktop và mobile drawer)
- **Dữ liệu và trạng thái ban đầu:** Điều hướng hoàn toàn không dùng chuột (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`).
- **Thao tác:**
  1. Dùng `Tab` đi qua skip-link `"Bỏ qua đến nội dung"`, thanh topbar, danh sách 6 mục sidebar (hoặc mở mobile drawer), bộ lọc, bảng dữ liệu (`.admin-table-wrap`), editor và các nút hành động.
  2. Mở từng hộp thoại: Modal chi tiết hồ sơ F01–F06, Modal Media Picker, Modal Xem trước nội dung, Modal xác nhận rời Editor khi chưa lưu, Modal xác nhận Khôi phục mẫu.
  3. Kiểm tra `Tab`/`Shift+Tab` bên trong modal và nhấn `Escape` để đóng từng modal.
- **Kết quả quan sát được:**
  - Mọi phần tử tương tác đều có vòng focus nhìn rõ (`3px solid #075fb9`, không bị che khuất).
  - Khi mở bất kỳ modal/drawer nào: focus đi vào bên trong hộp thoại, không bị thoát focus ra nền sau (`inert`/focus-trap), không có 2 overlay mở chồng nhau.
  - Khi nhấn `Escape`: hộp thoại đóng tức thời, gỡ `inert` và **trả focus đúng về nút đã mở hộp thoại** (hoặc heading hợp lệ nếu nút kích hoạt không còn trên DOM).

---

### `AC-CMS-14` — Responsive trên các kích thước đại diện và không tràn ngang toàn trang
- **Phân hệ liên kết:** `CMS-P01`..`CMS-P06` · **Kịch bản demo:** `DEMO-01`..`DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** Tất cả 6 phân hệ `/admin-demo?section=overview|content|jobs|media|leads|ai` (bao gồm trạng thái mở Editor và mở Modal)
- **Dữ liệu và trạng thái ban đầu:** Kiểm tra tại các kích thước từ `RESPONSIVE-MATRIX.md` (PR #18): `320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080` và mức thu phóng `200%`.
- **Thao tác:**
  1. Mở lần lượt 6 phân hệ và các modal chính ở từng kích thước viewport.
  2. Đo `document.documentElement.scrollWidth <= window.innerWidth`, kiểm tra vùng chạm `>= 44×44px` của nút/ô nhập liệu và cỡ chữ input `>= 16px`.
  3. Kiểm tra chế độ `prefers-reduced-motion: reduce`.
- **Kết quả quan sát được:**
  - `0px` tràn ngang toàn trang trên mọi kích thước kiểm tra; các bảng rộng cuộn ngang gọn bên trong `.admin-table-wrap`.
  - Không có thanh công cụ nổi che khuất nút hành động hay bảng; bố cục 2 cột (Editor / AI) tự xếp dọc mạch lạc trên `< 1024px`.
  - Toàn bộ điều khiển đạt tối thiểu `44×44px`, cỡ chữ input `>= 16px`, và tôn trọng `prefers-reduced-motion: reduce`.

---

### `AC-CMS-15` — Xác minh 0 lời gọi AI API thật, 0 đăng bài ngoài và 0 lưu trữ ngầm PII
- **Phân hệ liên kết:** `CMS-P01`..`CMS-P06` · **Kịch bản demo:** Toàn bộ kịch bản demo
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** Toàn bộ phiên thao tác qua `/contact`, `/jobs/*`, `/education/*` và `/admin-demo?section=*`
- **Dữ liệu và trạng thái ban đầu:** Mở DevTools Network (hoặc bộ chặn mạng Playwright `page.on('request')`) và kiểm tra `localStorage` / `sessionStorage`.
- **Thao tác:**
  1. Thực hiện trọn bộ thao tác: gửi F01/F03/F04/F06 (kèm chọn tệp thử), duyệt hồ sơ, xuất CSV, tạo & xuất bản mẫu bài viết, đóng việc làm, chỉnh alt ảnh, tạo đủ 4 bản nháp AI, sao chép và lưu vào CMS, sau đó bấm `Khôi phục mẫu`.
  2. Kiểm tra danh sách toàn bộ yêu cầu mạng phát sinh trong phiên và khóa trong `localStorage` / `sessionStorage`.
- **Kết quả quan sát được:**
  - **0 yêu cầu mạng** gửi tới bất kỳ API AI bên ngoài nào (OpenAI, Anthropic, Google Gemini API, v.v.), **0 yêu cầu** tới Facebook/Zalo/TikTok/Google Sheets/backend API, **0 yêu cầu** upload tệp.
  - Không yêu cầu biến môi trường API key; không ghi hồ sơ F01–F06, nội dung CMS hay bản nháp AI vào `localStorage` / `sessionStorage` (chỉ giữ duy nhất khóa `minhduc.saved-jobs.v1` sẵn có của tính năng lưu việc làm).

---

## 2. Ma trận liên kết Kịch bản trình diễn khách hàng ↔ Phân hệ ↔ AC

| Mã kịch bản demo | Mục tiêu trình diễn trước khách hàng | Phân hệ tham gia | AC kiểm chứng |
|---|---|---|---|
| `DEMO-01` | Tổng quan không gian quản trị tiếng Việt, điều hướng và giữ phiên | `CMS-P01` | `AC-CMS-01`, `AC-CMS-13`, `AC-CMS-14` |
| `DEMO-02` | Tạo bài viết, chọn ảnh thật & sửa alt/caption, kiểm tra bản dịch 5 ngôn ngữ, phân biệt Lưu nháp vs Xuất bản mẫu trên website | `CMS-P02`, `CMS-P04` | `AC-CMS-02`, `AC-CMS-03`, `AC-CMS-04`, `AC-CMS-06`, `AC-CMS-07` |
| `DEMO-03` | Cập nhật & đóng/mở tin tuyển dụng/tuyển sinh, xem tác động khóa CTA ứng tuyển | `CMS-P03` | `AC-CMS-05` |
| `DEMO-04` | Trợ lý AI mô phỏng trong CMS: chặn nguồn chưa duyệt, tạo nháp 4 kênh từ nguồn đã duyệt, sửa và chuyển vào CMS / sao chép | `CMS-P06`, `CMS-P02` | `AC-CMS-08`, `AC-CMS-09`, `AC-CMS-10`, `AC-CMS-15` |
| `DEMO-05` | Luồng khép kín Website F01/F03 → Hàng đợi ADMIN → cảnh báo trùng F03 → CSV mẫu → Khôi phục mẫu | `CMS-P05`, `CMS-P01` | `AC-CMS-11`, `AC-CMS-12`, `AC-CMS-15` |
