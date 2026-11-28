# CMS-ACCEPTANCE-CRITERIA — Tiêu chí nghiệm thu CMS mẫu (P2-CMS)

- **Mã tài liệu:** `MDV2-CMS-AC-v1.0.1-CANDIDATE` *(cập nhật theo review MASTER PR #21 `c1cba2b9` — bổ sung đầy đủ nhánh R1–R5)*
- **Trạng thái kiểm thử hiện tại:** **`Chưa kiểm tra` (toàn bộ 16/16 AC — chưa có mã triển khai CMS mới, tuyệt đối không đánh dấu Pass)**
- **Ngày lập / cập nhật:** `28/11/2026`
- **Tài liệu liên kết:** [CMS-DEMO-SPEC.md](CMS-DEMO-SPEC.md) · [CMS-CURRENT-STATE.md](CMS-CURRENT-STATE.md) · [CMS-DECISIONS.md](CMS-DECISIONS.md)

> **Quy ước cấu trúc kiểm chứng:** Mọi AC đều theo chuẩn **Màn hình/URL → Dữ liệu và trạng thái ban đầu → Thao tác → Kết quả quan sát được**, gắn với mã phân hệ (`CMS-P01`..`CMS-P06`) và kịch bản trình diễn khách hàng (`DEMO-01`..`DEMO-05`). Không đánh dấu `Pass` khi chưa chạy thực tế trên mã nguồn đã triển khai.

---

## 1. Danh mục 16 tiêu chí nghiệm thu (`AC-CMS-01` → `AC-CMS-16`)

### `AC-CMS-01` — Giữ dữ liệu phiên và đầy đủ 3 nhánh hộp thoại bảo vệ thay đổi chưa lưu *(cập nhật R5)*
- **Phân hệ liên kết:** `CMS-P01`, `CMS-P02`, `CMS-P05` · **Kịch bản demo:** `DEMO-01`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=overview` → `?section=content` → `?section=leads` → `?section=overview` → `/` → `/admin-demo`
- **Dữ liệu và trạng thái ban đầu:** Phiên prototype mới mở (6 bản ghi mẫu `MD-001`..`MD-006`, 15 bài viết xuất bản mẫu `REV-SEED`, 8 tin việc làm, 3 chương trình tuyển sinh, 0 bản nháp AI).
- **Thao tác:**
  1. Mở `section=content`, tạo và lưu một bản nháp bài viết mới (`"Bản tin kiểm thử phiên"`).
  2. Chuyển sang `section=leads`, đổi trạng thái `MD-001` sang `Đang xử lý` và phân công `Lan (mẫu)`.
  3. Bấm nút `Xem website mẫu ↗` (SPA `<Link>`) về `/`, sau đó quay lại `/admin-demo` trong cùng phiên SPA.
  4. Mở lại bài nháp ở `section=content`, sửa tiêu đề thành chuỗi hợp lệ nhưng **chưa bấm lưu**, rồi bấm chuyển sang `section=jobs` để thử đủ 3 nút hộp thoại bảo vệ:
     - (4a) Bấm **`Tiếp tục chỉnh sửa`** (và thử tương tự bằng phím `Escape`).
     - (4b) Chuyển mục lại → bấm **`Lưu nháp & rời đi`** (lần 1 với dữ liệu hợp lệ; lần 2 xóa trống `Tiêu đề` cho không hợp lệ rồi bấm **`Lưu nháp & rời đi`**).
     - (4c) Sửa tiếp tiêu đề thành `"Thay đổi sẽ bỏ"`, bấm chuyển mục → bấm **`Bỏ thay đổi & rời đi`**, sau đó mở lại bài viết đó.
  5. Tải lại toàn trang bằng `F5`.
- **Kết quả quan sát được:**
  - Sau bước 3: bài viết nháp và chỉnh sửa trên `MD-001` vẫn còn nguyên; KPI ở `section=overview` phản ánh đúng số mới (`1` bản nháp, số `Đang xử lý` tăng thêm `1`).
  - Tại (4a): đóng hộp thoại, giữ nguyên Editor và văn bản đang gõ, không chuyển trang.
  - Tại (4b): khi dữ liệu hợp lệ thì lưu vào `draftVersion` (**không tự xuất bản**) rồi điều hướng sang `section=jobs`; khi dữ liệu không hợp lệ thì đóng hộp thoại, **ở lại Editor** và đưa focus vào trường lỗi đầu tiên (`Tiêu đề`).
  - Tại (4c): điều hướng sang đích đã chọn và khi mở lại bài viết sẽ hiển thị đúng bản lưu gần nhất (không còn chuỗi `"Thay đổi sẽ bỏ"`). Không có nhánh nào tự xuất bản bài ra website.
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

### `AC-CMS-03` — Tạo bài viết, quy tắc slug, chọn ảnh, lưu nháp, mở lại và xem trước đúng nội dung *(cập nhật R2)*
- **Phân hệ liên kết:** `CMS-P02`, `CMS-P04` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=content&tab=articles` (`edit=<seed-slug>` và `edit=new`) → `/news`
- **Dữ liệu và trạng thái ban đầu:** Danh sách có `15` bài viết seed xuất bản mẫu (`REV-SEED`).
- **Thao tác:**
  1. Mở bất kỳ bài seed nào (ví dụ 1 trong 15 bài gốc) kiểm tra trạng thái ô `Đường dẫn (Slug)` (theo đề xuất `DEC-CMS-10`).
  2. Mở `edit=new`, nhập `Tiêu đề` (`"Hướng dẫn chuẩn bị hồ sơ tuyển dụng nhà máy miền Bắc"`), chỉnh tay `Slug` trước lần xuất bản đầu tiên (`huong-dan-ho-so-mien-bac`), chọn danh mục `Dành cho người lao động`, nhập `Tóm tắt`, 2 mục nội dung và `Meta Title`/`Meta Description`.
  3. Bấm `Chọn ảnh từ Thư viện`, chọn ảnh thật Minh Đức (`team-flag-salute.webp`), nhập `Alt text` và `Caption`, xác nhận gắn vào bài.
  4. Bấm **`Lưu bản nháp`** (không bấm Xuất bản).
  5. Mở `/news` trên website mẫu bằng SPA `<Link>`, sau đó quay lại `section=content`, mở lại đúng bài viết nháp vừa tạo và bấm **`Xem trước`**.
- **Kết quả quan sát được:**
  - Ở bước 1: ô `Slug` của bài seed ở trạng thái chỉ đọc (theo `DEC-CMS-10`). Ở bước 2: bài tạo mới cho phép chỉnh `Slug` hợp lệ và kiểm tra không trùng slug đã tồn tại.
  - Sau bước 4: trạng thái bài là **`Nháp`** (`publishedVersion = null`), hiển thị thông báo đã lưu bản nháp mẫu.
  - Trên `/news` (bước 5): **chưa xuất hiện bài viết nháp này**.
  - Khi mở lại bài viết trong CMS: toàn bộ tiêu đề, slug, tóm tắt, 2 mục nội dung, ảnh, `alt`, `caption` và SEO giữ nguyên.
  - Trong cửa sổ **`Xem trước`** chế độ `Bản nháp hiện tại`: hiển thị đúng nội dung, ảnh, chú thích và nhãn rõ `"Bản xem trước NHÁP — chưa ảnh hưởng website mẫu"`.

---

### `AC-CMS-04` — Xuất bản đúng nội dung đang thấy, khóa slug sau xuất bản, thứ tự bài & runtime SEO *(cập nhật R2 & R5)*
- **Phân hệ liên kết:** `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=content&tab=articles&edit=huong-dan-ho-so-mien-bac` → `/news` → `/news/huong-dan-ho-so-mien-bac` → `/`
- **Dữ liệu và trạng thái ban đầu:** Bài viết nháp từ `AC-CMS-03` đang ở trạng thái `Nháp`; khối `Thông điệp giới thiệu Trang chủ` (`tab=blocks`) đang ở văn bản mặc định.
- **Thao tác:**
  1. Mở bài viết nháp từ `AC-CMS-03`, gõ bổ sung cụm `"(Bản cập nhật ngay trước xuất bản)"` vào tiêu đề **nhưng KHÔNG bấm `Lưu bản nháp`**, sau đó bấm thẳng **`Xuất bản mẫu`**.
  2. Kiểm tra ô `Slug` của bài viết vừa xuất bản và bấm nút **`Mở trang xem trước ↗`** (SPA `<Link>`) tới `/news/huong-dan-ho-so-mien-bac`, rồi mở `/news` và `/`.
  3. Quay lại bài viết trong CMS, xóa trống `Tiêu đề` (dữ liệu không hợp lệ) và bấm **`Xuất bản mẫu`**; sau đó mở lại `/news/huong-dan-ho-so-mien-bac`.
  4. Khôi phục tiêu đề hợp lệ thêm cụm `"[Bản nháp chỉnh sửa]"` rồi chỉ bấm **`Lưu bản nháp`** (không bấm Xuất bản). Mở `/news/huong-dan-ho-so-mien-bac` và mở `Xem trước` trong CMS để đối chiếu 2 chế độ.
  5. Mở `tab=blocks`, sửa `Thông điệp giới thiệu Trang chủ` và bấm thẳng **`Xuất bản mẫu`**, sau đó mở `/`.
- **Kết quả quan sát được:**
  - Sau bước 1–2: hệ thống xuất bản **chính xác nội dung đang thấy trong Editor** (có cụm `"(Bản cập nhật ngay trước xuất bản)"`), cấp `revisionId` mới (`REV-001`) và đồng bộ `draftVersion = publishedVersion`; ô `Slug` chuyển sang khóa chỉ đọc sau lần xuất bản đầu tiên (`DEC-CMS-10`).
  - Trên website xem trước: bài xuất hiện ở **vị trí đầu trang 1 `/news`** (và đầu danh sách khi lọc `Dành cho người lao động`), xuất hiện ở **đầu khối tin mới nhất** trên `/` (`HomeEditorial`) mà không phá các khối featured cố định, tìm thấy trong thanh tìm kiếm `Header`, và hiển thị đúng nội dung + ảnh + `alt`/`caption` + runtime `document.title` / `meta[name="description"]` (qua `RouteMetadata.tsx`, vẫn giữ `noindex`) tại `/news/huong-dan-ho-so-mien-bac`.
  - Sau bước 3 (dữ liệu không hợp lệ): chặn xuất bản, focus vào trường `Tiêu đề` lỗi và **bản đang xuất bản tại `/news/huong-dan-ho-so-mien-bac` giữ nguyên không thay đổi**.
  - Sau bước 4: trang công khai vẫn hiển thị bản xuất bản `REV-001` (không lộ chữ `"[Bản nháp chỉnh sửa]"`), còn `Xem trước` trong CMS cho chuyển rõ giữa `Bản nháp hiện tại` và `Bản đang xuất bản`.
  - Sau bước 5: đoạn giới thiệu doanh nghiệp trên `/` cập nhật đúng nội dung khối vừa sửa mà không ảnh hưởng Video Hero hay 4 thẻ chỉ số.

---

### `AC-CMS-05` — Chỉnh sửa/đóng tin việc làm (F03 & F04) và chặn F06 theo chương trình đóng ở mọi đường vào *(cập nhật R4)*
- **Phân hệ liên kết:** `CMS-P03` · **Kịch bản demo:** `DEMO-03`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=jobs` (`tab=jobs`, `tab=education`) → `/jobs`, `/jobs/:slug`, `/careers`, `/education?form=F06`, `/education/:slug?form=F06`, `/education?form=F05`
- **Dữ liệu và trạng thái ban đầu:** Phiên mới (seed); `MD001` (F03) và `MD007` (F04) đang `active`; 3 chương trình tuyển sinh đang `open`; số hồ sơ F06 ban đầu là `1` (`MD-006`).
- **Thao tác:**
  1. Mở chỉnh sửa `MD001` (F03) và `MD007` (F04): xác nhận `job.id`, `slug`, `internal` chỉ đọc; đổi mô tả và chuyển trạng thái sang **`Đã đóng (closed)`**, bấm **`Xuất bản mẫu`**.
  2. Kiểm tra `/jobs`, `/jobs/cong-nhan-lap-rap-bac-ninh`, `/careers` và `/jobs/chuyen-vien-tuyen-dung-bac-ninh` trên cả desktop (`1440px`) và mobile (`390px`).
  3. Mở `tab=education`, đóng chương trình `tu-xa-quan-tri` (`Tạm đóng đăng ký`) và bấm **`Xuất bản mẫu`**.
  4. Kiểm tra **mọi đường vào F06** và **F05**:
     - (4a) Vào `/education?form=F06`, chọn chương trình `tu-xa-quan-tri` trong dropdown, điền tên + số điện thoại hợp lệ → bấm gửi.
     - (4b) Vẫn ở `/education?form=F06`, đổi dropdown sang chương trình đang mở (`chinh-quy-cong-nghe`) → bấm gửi.
     - (4c) Vào trang chi tiết chương trình khác (`/education/chinh-quy-cong-nghe?form=F06`), đổi dropdown sang chương trình đóng `tu-xa-quan-tri` → bấm gửi; sau đó kiểm tra tương tự tại `/education/tu-xa-quan-tri?form=F06`.
     - (4d) Kiểm tra lựa chọn `"Chưa chọn"` / `"Khác / Chưa rõ"` trên F06 và kiểm tra gửi **F05 (Tư vấn tuyển sinh)** khi chọn `tu-xa-quan-tri`.
- **Kết quả quan sát được:**
  - `MD001` và `MD007` ẩn khỏi danh sách đang tuyển, hiện khi lọc `Đã đóng`; trên trang chi tiết hiển thị `"Vị trí đã đóng, không nhận ứng tuyển."` và **ẩn/khóa toàn bộ CTA ứng tuyển F03/F04 trên desktop và mobile**.
  - Tại (4a) và (4c) khi chọn chương trình đóng `tu-xa-quan-tri`: gửi F06 bị **chặn ở mọi đường vào**, hiển thị thông báo rõ lý do (`role="alert"`), **không tạo biên nhận và không tăng số hồ sơ F06**.
  - Tại (4b): khi đổi sang chương trình mở `chinh-quy-cong-nghe`, tạo thành công đúng **01 hồ sơ F06** (`DEMO-xxxx`) trong ADMIN.
  - Tại (4d): các lựa chọn `"Chưa chọn"` / `"Khác / Chưa rõ"` giữ đúng quy tắc hiện hành và biểu mẫu **F05 vẫn tiếp tục nhận tư vấn bình thường**; không thay đổi trường bắt buộc/tùy chọn của F05/F06.

---

### `AC-CMS-06` — Ranh giới nháp/xuất bản của ảnh Media, `alt text` và `caption` trên 2 bài dùng chung ảnh *(cập nhật R3)*
- **Phân hệ liên kết:** `CMS-P04`, `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=media` và `/admin-demo?section=content&tab=articles` → `/news/<slug-A>`, `/news/<slug-B>`
- **Dữ liệu và trạng thái ban đầu:** Kho Media mẫu gồm 21 ảnh thật Minh Đức và 4 ảnh ý niệm minh họa (0 ảnh mirror HR2B); chọn 2 bài viết đã xuất bản **A** và **B** cùng gắn ảnh `community-meeting.webp` với `alt`/`caption` ban đầu.
- **Thao tác:**
  1. Mở `section=media`, kiểm tra bộ lọc nguồn gốc và sửa `defaultAlt` / `defaultCaption` của `community-meeting.webp`. Kiểm tra `/news/<slug-A>` và `/news/<slug-B>`.
  2. Mở Editor bài **A**, đổi `Alt text` thành `"Alt mới của bài A"` và `Caption` thành `"Chú thích mới của bài A"`, chỉ bấm **`Lưu bản nháp`** (chưa xuất bản). Kiểm tra lại `/news/<slug-A>` và `/news/<slug-B>`.
  3. Bấm **`Xuất bản mẫu`** cho bài **A**. Kiểm tra lại DOM `<img alt="...">` và `<figcaption>` trên cả `/news/<slug-A>` lẫn `/news/<slug-B>`.
- **Kết quả quan sát được:**
  - Không có bất kỳ ảnh nào thuộc 27 mục mirror HR2B trong danh sách Media; 4 ảnh ý niệm AI có nhãn cảnh báo nguồn gốc rõ ràng.
  - Sau bước 1 (sửa mặc định ở Media): trang công khai của cả bài **A** và **B** **không bị thay đổi âm thầm**.
  - Sau bước 2 (chỉ lưu nháp bài A): trang công khai của cả **A** và **B** vẫn giữ nguyên `alt`/`caption` cũ; chỉ Preview bản nháp bài A thấy chuỗi mới.
  - Sau bước 3 (xuất bản mẫu bài A): **chỉ `/news/<slug-A>`** cập nhật đúng `<img alt="Alt mới của bài A">` và `<figcaption>Chú thích mới của bài A</figcaption>`, còn **`/news/<slug-B>` giữ nguyên hoàn toàn `alt`/`caption` cũ của bài B**.

---

### `AC-CMS-07` — Ranh giới nháp/xuất bản bản dịch 5 ngôn ngữ & fallback tiếng Việt trên CMS Preview và public SPA *(cập nhật R3 & R5)*
- **Phân hệ liên kết:** `CMS-P04`, `CMS-P02` · **Kịch bản demo:** `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/ja/admin-demo?section=content&tab=articles&edit=<slug>` (hoặc `/admin-demo?...`) → Modal Xem trước đa ngôn ngữ & public route SPA `/ja/news/<slug>`
- **Dữ liệu và trạng thái ban đầu:** Phiên SPA chạy ở locale công khai `ja` (hoặc kiểm tra qua Preview đa ngôn ngữ và public route SPA đúng phiên locale, không thực hiện reload qua `<a href>` của Header). Bài viết `<slug>` có `vi` gốc, `en` ở trạng thái `Chưa có bản dịch` (`missing`), và `ja` đã có bản dịch xuất bản **`JA v1`** (`approved`).
- **Thao tác:**
  1. Kiểm tra hiển thị ở `EN` (`missing`) và `JA` (`approved v1`) trên cả Modal Xem trước CMS lẫn public route SPA của phiên tương ứng.
  2. Mở tab `Ngôn ngữ (5)` → `JA`, sửa nội dung dịch thành **`JA v2`**, bấm **`Lưu bản nháp`** (và thử tích chọn **`Đánh dấu bản dịch này đã được kiểm duyệt`** trên bản nháp nhưng **chưa bấm `Xuất bản mẫu`**). Kiểm tra lại bản `JA` ở chế độ `"Bản đang xuất bản"` trong Preview và trên public route SPA `/ja/news/<slug>`.
  3. Bấm **`Xuất bản mẫu`**, sau đó kiểm tra lại cả Modal Xem trước CMS lẫn public route SPA `/ja/news/<slug>`.
- **Kết quả quan sát được:**
  - Tại bước 1: `EN` (`missing`) hiển thị **bản gốc tiếng Việt kèm nhãn thông báo fallback rõ ràng**; `JA` hiển thị chính xác **`JA v1`** không có nhãn fallback.
  - Tại bước 2: việc lưu nháp hoặc đánh dấu duyệt bản dịch `JA v2` khi chưa `Xuất bản mẫu` **không tự đổi website** — cả chế độ `"Bản đang xuất bản"` và public route SPA `/ja/news/<slug>` vẫn giữ nguyên **`JA v1`** (chỉ chế độ `"Bản nháp hiện tại"` trong CMS hiển thị `JA v2`).
  - Tại bước 3: sau khi `Xuất bản mẫu`, cả CMS Preview và public route SPA `/ja/news/<slug>` mới chuyển sang **`JA v2`**. Hoàn toàn không có tự dịch AI.

---

### `AC-CMS-08` — Chặn nguồn chưa từng xuất bản và cô lập bản nháp mới trong Trợ lý AI *(cập nhật R1)*
- **Phân hệ liên kết:** `CMS-P06`, `CMS-P02`, `CMS-P03` · **Kịch bản demo:** `DEMO-04`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=ai`
- **Dữ liệu và trạng thái ban đầu:** Trong CMS có (a) 1 bài viết mới chưa từng xuất bản (`publishedVersion = null`, ở trạng thái `Nháp` và thử đổi sang `Chờ kiểm tra`); (b) 1 bài viết đã xuất bản `A` (`REV-001`) vừa được sửa trường nhận diện thành `B` và **chỉ `Lưu bản nháp`**; (c) tin việc làm `MD001` (`REV-SEED`, đang `active`) vừa được sửa mức lương/mô tả thành `B-job` và **chỉ `Lưu bản nháp`**.
- **Thao tác:**
  1. Chọn bài viết chưa từng xuất bản ở trạng thái `Nháp`, sau đó ở trạng thái `Chờ kiểm tra`, thử kích hoạt nút `Tạo bản nháp mô phỏng` bằng chuột và bàn phím.
  2. Chọn bài viết đã xuất bản `A` (đang có bản nháp `B`) → tạo nháp AI; kiểm tra tương tự với `MD001` (đang có bản nháp `B-job`).
- **Kết quả quan sát được:**
  - Ở bước 1: với nguồn chưa có `publishedVersion` (`Nháp` và `Chờ kiểm tra`), nút tạo bị `disabled`, **0 bản nháp sinh ra**, hiện hộp cảnh báo (`role="alert"`) + liên kết mở nguồn trong CMS.
  - Ở bước 2: AI **không đọc `B` hay `B-job`** dù `MD001` đang ở trạng thái `active`; đầu ra và thẻ truy vết `sourceRef` phản ánh đúng **`A` (`REV-001`)** và **`MD001` (`REV-SEED`)**, kèm thông báo rõ nguồn đang có bản nháp chưa xuất bản.

---

### `AC-CMS-09` — Tạo đủ 4 kênh bản nháp AI từ snapshot đã xuất bản, cập nhật khi xuất bản mới & mô phỏng lỗi *(cập nhật R1)*
- **Phân hệ liên kết:** `CMS-P06`, `CMS-P02`, `CMS-P03` · **Kịch bản demo:** `DEMO-04`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=ai`
- **Dữ liệu và trạng thái ban đầu:** Tiếp nối từ `AC-CMS-08` (bài viết `A` `REV-001` có bản nháp `B`, và `MD001` `REV-SEED` có bản nháp `B-job`).
- **Thao tác:**
  1. Từ nguồn đã xuất bản (`MD001` `REV-SEED` và bài viết `A` `REV-001`), chọn đủ 4 kênh (`Website`, `Facebook`, `Zalo`, `Kịch bản TikTok`), chọn giọng điệu và độ dài, bấm **`Tạo bản nháp mô phỏng`**.
  2. Quay lại CMS bấm **`Xuất bản mẫu`** cho bản `B` (`REV-002`) và `B-job` (`REV-001`), quay lại `section=ai` tạo bản nháp mới.
  3. Bật công tắc demo `"Mô phỏng lỗi kết nối AI"`, bấm tạo để kiểm tra trạng thái lỗi, sau đó tắt công tắc và bấm **`Thử lại`**.
- **Kết quả quan sát được:**
  - Giao diện luôn hiển thị nhãn **`CHẾ ĐỘ MÔ PHỎNG AI`** (0 gọi API thật); lúc chạy hiện `role="status"` (0ms hoạt ảnh thừa khi `reduced-motion`).
  - Sinh đủ 4 kênh có cấu trúc riêng (**TikTok là kịch bản văn bản theo mốc giây, không phải video**); không tự bịa số liệu/lương/quyền lợi/cam kết ngoài snapshot đã xuất bản; mọi bản nháp mang nhãn **`Bản nháp AI — Chưa duyệt`**.
  - Ở bước 1: `sourceRef` ghi đúng `REV-SEED` / `REV-001` (nội dung `A`). Ở bước 2 (sau khi xuất bản `B` / `B-job`): lần tạo tiếp theo dùng chính xác nội dung `B` / `B-job` với `revisionId` mới (`REV-002` / `REV-001`). Mở liên kết nguồn từ thẻ truy vết hiển thị đúng định danh phiên bản đã dùng.
  - Ở bước 3: hiện thông báo lỗi `role="alert"` và nút `Thử lại`; bấm `Thử lại` thành công mà không mất nguồn/tùy chọn đã chọn.

---

### `AC-CMS-10` — Sửa bản nháp AI, lưu vào CMS hoặc sao chép giữ đúng phần chỉnh sửa và `sourceRef` *(cập nhật R1)*
- **Phân hệ liên kết:** `CMS-P06`, `CMS-P02` · **Kịch bản demo:** `DEMO-04`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo?section=ai` → `/admin-demo?section=content&tab=articles&edit=<ai-slug>`
- **Dữ liệu và trạng thái ban đầu:** Đã có đủ 4 bản nháp AI từ `AC-CMS-09` gắn `sourceRef` (`revisionId` cụ thể).
- **Thao tác:**
  1. Ở tab **Website**, sửa tiêu đề thêm cụm `"[Marketing đã hiệu đính]"` và chỉnh 1 đoạn thân bài; bấm **`Lưu thành bản nháp CMS & mở Editor`**.
  2. Quay lại `section=ai`, mở tab **Facebook** (và kiểm tra tương tự với **Zalo**, **Kịch bản TikTok**), sửa nội dung trực tiếp, sau đó bấm **`Sao chép nội dung`** và bấm **`Lưu vào danh sách nháp mạng xã hội`**.
  3. Kiểm thử thêm trường hợp quyền clipboard bị từ chối (mock `navigator.clipboard.writeText` reject).
- **Kết quả quan sát được:**
  - Sau bước 1: mở trình biên tập `CMS-P02` với bài mới ở trạng thái **`Nháp`** (`publishedVersion = null`, tuyệt đối **không** tự chuyển sang `Đã xuất bản mẫu`), giữ chính xác cụm `"[Marketing đã hiệu đính]"` và đoạn thân bài vừa sửa, kèm `sourceRef` chứa đúng `sourceId` và `revisionId` của nguồn đã dùng.
  - Sau bước 2: clipboard nhận chính xác văn bản đã chỉnh sửa kèm thông báo `role="status"` thành công; bản nháp mạng xã hội lưu kèm `sourceRef` trong phiên và không mất khi chuyển phân hệ.
  - Sau bước 3 (clipboard thất bại): hiển thị thông báo lỗi thực tế (`role="alert"`) hướng dẫn sao chép thủ công, **không báo giả là đã sao chép thành công**.

---

### `AC-CMS-11` — Bảo toàn đầy đủ 6 biểu mẫu F01–F06, URL biên nhận cũ, cảnh báo trùng F03 & CSV *(cập nhật R5)*
- **Phân hệ liên kết:** `CMS-P05` · **Kịch bản demo:** `DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/contact?form=F01`, `/contact?form=F02`, `/jobs/cong-nhan-lap-rap-bac-ninh` (F03), `/jobs/chuyen-vien-tuyen-dung-bac-ninh` (F04), `/education?form=F05`, `/education?form=F06` → `/admin-demo?type=F01..F06&id=DEMO-xxxx`
- **Dữ liệu và trạng thái ban đầu:** Phiên prototype mới (sau reset seed); `MD001` (F03), `MD007` (F04) và 3 chương trình tuyển sinh đang mở.
- **Thao tác:**
  1. Gửi mẫu lần lượt đủ **6 biểu mẫu `F01`, `F02`, `F03` (dùng số `000 000 0103` trùng chuẩn hóa với `MD-003` trên `MD001`), `F04`, `F05`, `F06`** từ website công khai.
  2. Bấm các liên kết biên nhận cũ (`/admin-demo?type=F01..F06&id=DEMO-xxxx`) để điều hướng vào ADMIN.
  3. Tại `section=leads`, kiểm tra từng hàng đợi `F01`–`F06`, tìm kiếm, lọc `Nguồn`/`Phụ trách`/`Trạng thái`, `Xóa bộ lọc`, cập nhật phụ trách/3 trạng thái/kết quả xử lý và bấm **`Xuất CSV mẫu`**.
- **Kết quả quan sát được:**
  - Toàn bộ 6 bản ghi `DEMO-xxxx` xuất hiện chính xác trong đúng 6 hàng đợi `F01`–`F06` với đủ thông tin `fields`; các URL biên nhận cũ tự động mở `section=leads` và đúng modal chi tiết.
  - Bản ghi F03 trùng số + `MD001` hiển thị cảnh báo trùng F03 (cả huy hiệu trên hàng bảng lẫn banner trong modal, không chặn thao tác); F05/F06 không kích hoạt cảnh báo trùng F03.
  - Xuất CSV mẫu chỉ chứa các dòng khớp bộ lọc hiện hành, giữ nguyên UTF-8 BOM, CRLF và chống công thức spreadsheet; các bộ test hồi quy sẵn có (`tests/admin-demo.mjs`, `tests/admin-interaction.mjs`, `tests/v14-forms-demo.mjs`) tiếp tục được kế thừa tương thích.

---

### `AC-CMS-12` — Khôi phục mẫu (Reset) trên toàn bộ 6 phân hệ gồm cả Media & Bản dịch *(cập nhật R5)*
- **Phân hệ liên kết:** `CMS-P01`, `CMS-P02`, `CMS-P03`, **`CMS-P04`**, `CMS-P05`, `CMS-P06` · **Kịch bản demo:** `DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo` (từ bất kỳ phân hệ nào)
- **Dữ liệu và trạng thái ban đầu:** Đã tạo thay đổi thực tế trên tất cả phân hệ: 1 bài viết mới xuất bản (`CMS-P02`), 1 tin việc làm bị đóng & 1 chương trình tuyển sinh tạm đóng (`CMS-P03`), **metadata mặc định Media + `alt`/`caption` bài viết + bản dịch 5 ngôn ngữ đã sửa (`CMS-P04`)**, 1 hồ sơ `DEMO-xxxx` gửi thử & 1 chỉnh sửa `MD-001` (`CMS-P05`), và 1 bản nháp AI đã lưu (`CMS-P06`).
- **Thao tác:**
  1. Bấm nút `Khôi phục mẫu` → trong hộp thoại xác nhận, bấm **`Hủy`** (và kiểm tra tương tự bằng phím `Escape`).
  2. Bấm `Khôi phục mẫu` lần nữa → bấm xác nhận **`Khôi phục mẫu`**.
  3. Kiểm tra lại cả 6 phân hệ (`overview`, `content`, `jobs`, `media`, `leads`, `ai`) và trang công khai `/news`, `/jobs`, `/education`.
- **Kết quả quan sát được:**
  - Sau bước 1 (`Hủy` / `Escape`): hộp thoại đóng, focus quay lại nút kích hoạt, **100% dữ liệu chỉnh sửa trong phiên (kể cả Media và bản dịch) được giữ nguyên**.
  - Sau bước 2–3 (`Xác nhận`): toàn bộ dữ liệu quay về đúng trạng thái seed ban đầu (6 bản ghi `MD-001`..`MD-006` nguyên bản, 15 bài viết `REV-SEED`, `MD001`/`MD007` mở lại `active`, `MD005` đóng `closed`, 3 chương trình tuyển sinh `open`, **metadata mặc định Media, `alt`/`caption` và bản dịch trở về đúng seed**, 0 nháp AI, bộ lọc trống), website xem trước phản ánh lại dữ liệu seed và hiện thông báo trạng thái đã khôi phục.

---

### `AC-CMS-13` — Sử dụng bằng bàn phím, Focus, Escape và Dialog
- **Phân hệ liên kết:** `CMS-P01`..`CMS-P06` · **Kịch bản demo:** `DEMO-01`..`DEMO-05`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/admin-demo` (mọi phân hệ, cả desktop và mobile drawer)
- **Dữ liệu và trạng thái ban đầu:** Điều hướng hoàn toàn không dùng chuột (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`).
- **Thao tác:**
  1. Dùng `Tab` đi qua skip-link `"Bỏ qua đến nội dung"`, thanh topbar, danh sách 6 mục sidebar (hoặc mở mobile drawer), bộ lọc, bảng dữ liệu (`.admin-table-wrap`), editor và các nút hành động.
  2. Mở từng hộp thoại: Modal chi tiết hồ sơ F01–F06, Modal Media Picker, Modal Xem trước nội dung, Modal xác nhận rời Editor khi chưa lưu (cả 3 nút như `AC-CMS-01`), Modal xác nhận Khôi phục mẫu.
  3. Kiểm tra `Tab`/`Shift+Tab` bên trong modal và nhấn `Escape` để đóng từng modal/drawer.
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
  1. Thực hiện trọn bộ thao tác: gửi F01–F06 (kèm chọn tệp thử), duyệt hồ sơ, xuất CSV, tạo & xuất bản mẫu bài viết, đóng việc làm & chương trình tuyển sinh, chỉnh alt ảnh & bản dịch, tạo đủ 4 bản nháp AI, sao chép và lưu vào CMS, sau đó bấm `Khôi phục mẫu`.
  2. Kiểm tra danh sách toàn bộ yêu cầu mạng phát sinh trong phiên và khóa trong `localStorage` / `sessionStorage`.
- **Kết quả quan sát được:**
  - **0 yêu cầu mạng** gửi tới bất kỳ API AI bên ngoài nào (OpenAI, Anthropic, Google Gemini API, v.v.), **0 yêu cầu** tới Facebook/Zalo/TikTok/Google Sheets/backend API, **0 yêu cầu** upload tệp.
  - Không yêu cầu biến môi trường API key; không ghi hồ sơ F01–F06, nội dung CMS hay bản nháp AI vào `localStorage` / `sessionStorage` (chỉ giữ duy nhất khóa `minhduc.saved-jobs.v1` sẵn có của tính năng lưu việc làm).

---

### `AC-CMS-16` — Ranh giới giao diện ADMIN tiếng Việt khi vào từ URL locale khác & quay lại public đúng locale *(bổ sung theo R5)*
- **Phân hệ liên kết:** `CMS-P01`, `CMS-P04` · **Kịch bản demo:** `DEMO-01`, `DEMO-02`
- **Trạng thái kiểm thử:** `Chưa kiểm tra`
- **Màn hình / URL:** `/en/admin-demo` (và `/ja/admin-demo`) → `/en/` (hoặc `/ja/news`) bằng điều hướng SPA
- **Dữ liệu và trạng thái ban đầu:** Phiên trình duyệt truy cập trực tiếp `/en/admin-demo` hoặc đi từ biên nhận form ở trang `/en/contact` sang `/en/admin-demo`.
- **Thao tác:**
  1. Mở `/en/admin-demo` (và kiểm tra tương tự `/ja/admin-demo`). Kiểm tra ngôn ngữ giao diện CMS, thuộc tính `document.documentElement.lang`, `document.title`, thẻ `meta[name="robots"]` (`noindex`) và bảng điều khiển `Ngôn ngữ (5)` trong Editor.
  2. Chuyển xem trước nội dung sang `EN` hoặc `JA` bên trong CMS.
  3. Bấm nút `Xem website mẫu ↗` (điều hướng SPA trong cùng phiên) để quay lại trang công khai của phiên locale đó (`/en/` hoặc `/ja/`).
- **Kết quả quan sát được:**
  - Tại `/en/admin-demo` và `/ja/admin-demo`: toàn bộ giao diện quản trị hiển thị **tiếng Việt**, `document.documentElement.lang === "vi"`, `document.title` là tiêu đề quản trị tiếng Việt, giữ `noindex`, và hiện ghi chú ngắn gọn về quy ước giao diện quản trị tiếng Việt (`DEC-CMS-02`).
  - Locale xem trước nội dung trong Editor hoạt động **độc lập hoàn toàn** với giao diện tiếng Việt của CMS.
  - Khi quay lại public route (`/en/` hoặc `/ja/`) bằng điều hướng SPA: `document.documentElement.lang` khôi phục đúng `en` / `ja`, nội dung công khai và dữ liệu phiên đã xuất bản mẫu vẫn hiển thị đúng theo locale công khai tương ứng.

---

## 2. Ma trận liên kết Kịch bản trình diễn khách hàng ↔ Điều kiện seed/reset ↔ AC *(cập nhật R5)*

| Mã kịch bản demo | Điều kiện tiên quyết / Reset seed | Mục tiêu trình diễn trước khách hàng | Phân hệ tham gia | AC kiểm chứng |
|---|---|---|---|---|
| `DEMO-01` | Bắt đầu từ phiên seed sạch (hoặc chạy `Reset` trước khi mở kịch bản) | Tổng quan không gian quản trị tiếng Việt, ranh giới locale ADMIN, giữ phiên & 3 nút guard chưa lưu | `CMS-P01` | `AC-CMS-01`, `AC-CMS-13`, `AC-CMS-14`, `AC-CMS-16` |
| `DEMO-02` | Bắt đầu từ seed (`15` bài `REV-SEED`) | Tạo bài viết, khóa slug, chọn ảnh & tách `alt`/`caption` giữa 2 bài, tách nháp/xuất bản bản dịch 5 ngôn ngữ, xuất bản đúng nội dung đang thấy | `CMS-P02`, `CMS-P04` | `AC-CMS-02`, `AC-CMS-03`, `AC-CMS-04`, `AC-CMS-06`, `AC-CMS-07` |
| `DEMO-03` | Bắt đầu từ seed (`MD001`/`MD007` mở, 3 CT tuyển sinh mở). **Bắt buộc `Reset` sau khi kết thúc** để mở lại `MD001` cho `DEMO-04`/`DEMO-05` | Đóng/mở việc làm F03 & F04 khóa CTA ứng tuyển; tạm đóng tuyển sinh chặn F06 theo chương trình được chọn ở mọi đường vào trong khi F05 tiếp tục tư vấn | `CMS-P03` | `AC-CMS-05` |
| `DEMO-04` | Bắt đầu từ seed sạch (`MD001` đang mở `REV-SEED`) | Trợ lý AI mô phỏng trong CMS: chặn nguồn chỉ có nháp, chỉ đọc `publishedVersion` khi có nháp mới, tạo đủ 4 kênh (TikTok là kịch bản), mô phỏng lỗi/thử lại, sửa và lưu CMS / sao chép | `CMS-P06`, `CMS-P02`, `CMS-P03` | `AC-CMS-08`, `AC-CMS-09`, `AC-CMS-10`, `AC-CMS-15` |
| `DEMO-05` | Bắt đầu từ seed sạch (`MD001`, `MD007`, 3 CT tuyển sinh đều mở) | Luồng khép kín đủ 6 biểu mẫu F01–F06 → Hàng đợi ADMIN → cảnh báo trùng F03 → CSV mẫu → Khôi phục mẫu toàn bộ (gồm Media & bản dịch) | `CMS-P05`, `CMS-P04`, `CMS-P01` | `AC-CMS-11`, `AC-CMS-12`, `AC-CMS-15` |
