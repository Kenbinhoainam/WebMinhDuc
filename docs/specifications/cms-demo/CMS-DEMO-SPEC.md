# CMS-DEMO-SPEC — Đặc tả CMS mẫu có tương tác cho Prototype Website Minh Đức V2 (P2-CMS)

- **Mã tài liệu:** `MDV2-CMS-SDD-v1.0.0-CANDIDATE`
- **Trạng thái:** `CANDIDATE_FOR_PO_APPROVAL` (**Chưa duyệt triển khai — chưa sửa mã nguồn**)
- **Ngày lập:** `28/11/2026`
- **Code baseline tham chiếu:** PR #19 `feat/mdv2-r2-flagship-redesign` @ `0bee09bfabafe5e6119906c05156f377eaa70133` (trên nền PR #12 @ `848458ea60900ceebaa8f131550cbf8d2417f1bc`)
- **Tài liệu liên kết:** [CMS-CURRENT-STATE.md](CMS-CURRENT-STATE.md) · [CMS-ACCEPTANCE-CRITERIA.md](CMS-ACCEPTANCE-CRITERIA.md) · [CMS-DECISIONS.md](CMS-DECISIONS.md)

---

## 1. Mục tiêu, Phạm vi đề xuất & Nguyên tắc thiết kế

### 1.1. Mục tiêu trình diễn khách hàng
Bổ sung **CMS mẫu có tương tác thực tế ngay trên nền prototype React + TypeScript + Vite hiện tại** để trình diễn cho **Công ty TNHH Nhân lực Minh Đức Vina** 3 năng lực cốt lõi:
1. **Quản trị nội dung website chủ động:** Biên tập bài viết, khối trang đại diện, tin việc làm, chương trình tuyển sinh, ảnh media và trạng thái dịch 5 ngôn ngữ — thấy rõ sự khác biệt giữa **Lưu nháp** và **Xuất bản mẫu** ngay trên website xem trước.
2. **Tiếp nhận & xử lý hồ sơ tập trung (F01–F06):** Bảo toàn trọn vẹn luồng gửi biểu mẫu B2B/B2C trên website → quản trị, lọc, phân công, cảnh báo trùng F03 và xuất CSV mẫu.
3. **Trợ lý AI tạo bản nháp có kiểm soát trong CMS:** Chọn nguồn đã duyệt → tạo bản nháp mô phỏng cho **Website, Facebook, Zalo và kịch bản TikTok** (không gọi API thật, không bịa số liệu, không tự xuất bản/đăng bài) → marketing chỉnh sửa và lưu sang CMS hoặc sao chép dùng ngay.

### 1.2. Nguyên tắc bắt buộc
- **Giao diện quản trị bằng tiếng Việt (`lang="vi"`):** Tuân thủ quyết định đã xác nhận (`L4`, `MDV2-REQ-01 §5`, `ADR-0001 §4`). Không tự nhân toàn bộ giao diện CMS sang 5 ngôn ngữ; thay vào đó CMS quản lý trạng thái nội dung của cả 5 ngôn ngữ công khai (`vi` làm gốc, `en`, `zh-Hans`, `ko`, `ja`). *(Xem xử lý xung đột với PR #18 `AC-IMP-06` tại [CMS-DECISIONS.md](CMS-DECISIONS.md) `DEC-CMS-02`.)*
- **Một vai trò duy nhất:** `ADMIN mô phỏng` (không thêm RBAC đa vai trò hay đăng nhập thật).
- **Mọi nút hiển thị đều có hành vi được đặc tả:** Không tạo nút/mục trang trí vô tác dụng.
- **Giữ nguyên nền công nghệ prototype:** Không chuyển sang Next.js, không dựng Spring Boot API/PostgreSQL, không dùng `localStorage` để lưu hồ sơ/PII, không gọi API AI hoặc đăng bài ra ngoài.

---

## 2. Sitemap quản trị & Kiến trúc điều hướng

### 2.1. Cấu trúc URL & Điều hướng (không phá vỡ bảng 49 route prerender trong `src/seo/routes.ts`)
Giữ điểm vào duy nhất `/admin-demo` và dùng URL query chuẩn hóa để định tuyến nội bộ:

```text
/admin-demo
├── ?section=overview                     [CMS-P01] Tổng quan & Lối vào nhanh
├── ?section=content                      [CMS-P02] Quản lý nội dung website
│   ├── &tab=articles                     └─ Danh sách bài viết (15 bài sẵn có + tạo mới)
│   │   └── &edit=<slug|new>              └─ Trình biên tập bài viết (+ Media Picker + Ngôn ngữ 5)
│   └── &tab=blocks                       └─ Khối nội dung trang đại diện (2 khối kiểm soát)
│       └── &edit=<block-id>              └─ Trình biên tập khối trang
├── ?section=jobs                         [CMS-P03] Việc làm & Tuyển sinh
│   ├── &tab=jobs                         └─ 8 tin việc làm (MD001–MD008: F03 & F04)
│   │   └── &edit=<job-id>                └─ Trình sửa tin & bật/tắt Đang tuyển / Đã đóng
│   └── &tab=education                    └─ 3 chương trình tuyển sinh (F05 & F06)
│       └── &edit=<program-slug>          └─ Trình sửa chương trình & Mở / Tạm đóng
├── ?section=media                        [CMS-P04] Thư viện Media (kho ảnh đã audit)
│   └── &asset=<asset-id>                 └─ Ngăn chi tiết metadata, alt text, caption & nơi dùng
├── ?section=leads                        [CMS-P05] Hồ sơ & Nhu cầu F01–F06 (tương thích ngược)
│   └── &type=F01..F06&id=<record-id>     └─ Bộ lọc hàng đợi & Modal chi tiết hồ sơ
└── ?section=ai                           [CMS-P06] Trợ lý nội dung AI mẫu (4 kênh)
    └── &source=<source-id>&channel=...   └─ Chọn nguồn đã duyệt → Tạo nháp → Sửa → Lưu/Sao chép
```

> **Tương thích ngược URL biên nhận F01–F06:** Các liên kết hiện có từ website (`/admin-demo?type=F03&id=DEMO-0001`) không chứa `section=` sẽ tự động ánh xạ sang `section=leads`, mở thẳng đúng hàng đợi và modal chi tiết hồ sơ như hiện tại. Truy cập `/admin-demo` không có query sẽ mở `section=overview`.

---

## 3. Đặc tả chi tiết 6 phân hệ (`CMS-P01` → `CMS-P06`)

### 3.1. `CMS-P01` — Khung quản trị và Tổng quan

#### Kiến trúc layout đã chốt: Khung quản trị riêng trên `/admin-demo` (`DEC-CMS-01` — PO đã chốt `28/11/2026`)
| Tiêu chí | Phương án A — Khung quản trị riêng trên `/admin-demo` *(PO đã chốt)* | Phương án B — Giữ Header/Footer/SupportTools website hiện tại *(Không chọn)* |
|---|---|---|
| **Header & Menu** | Ẩn `<Header/>` marketing 7 nhóm trên `/admin-demo`; thay bằng **Admin Topbar** (`60px`) chứa nút mở drawer (mobile), tên phân hệ, huy hiệu `ADMIN mô phỏng`, nút `<Link to="/">Xem website mẫu ↗</Link>` (chuyển SPA giữ nguyên dữ liệu phiên) và nút `Khôi phục mẫu` | Giữ thanh điều hướng 7 nhóm marketing (`72–80px`) chồng phía trên sidebar quản trị |
| **Footer & SupportTools** | Ẩn `<Footer/>` và `<SupportTools/>` trên `/admin-demo` → loại bỏ hoàn toàn lỗi nút nổi che bảng/editor trên mobile (`IMP-08`) và loại bỏ 3 tầng thanh điều hướng (`IMP-03`) | Phải đẩy `padding-bottom: 84px`, nút hotline/Zalo nổi vẫn gây nhiễu ngữ cảnh quản trị |
| **Ảnh hưởng 48 trang công khai** | **0 ảnh hưởng** — chỉ xét `location.pathname === '/admin-demo'` trong `App.tsx`; toàn bộ 48 trang công khai giữ nguyên Header/Footer/SupportTools | 0 ảnh hưởng |
| **Routing & Bàn phím/A11y** | Giữ `<a className="skip-link" href="#main">` và `<main id="main" tabIndex={-1}>`; sidebar mobile mở dạng Drawer có focus-trap, `Escape` đóng & trả focus về nút kích hoạt (kế thừa chuẩn `CMP-01`/`MOT-02` và `AC-CMP-07` của PR #18) | Vẫn phải xử lý 2 nhóm menu cạnh tranh thứ tự `Tab` |

#### Nội dung màn Tổng quan (`?section=overview`)
- **Banner trạng thái mẫu (luôn hiển thị, gọn 1–2 dòng):** *"Không gian quản trị mẫu (Demo) — Dữ liệu chỉ lưu trong bộ nhớ phiên làm việc hiện tại, không gửi ra ngoài và không có đăng nhập/phân quyền thực."*
- **4 thẻ KPI trực tiếp từ dữ liệu phiên:**
  1. `Hồ sơ F01–F06` (tổng số + phụ đề `X hồ sơ Mới cần xử lý`) — bấm dẫn sang `section=leads`.
  2. `Nội dung website` (số bài `Đã xuất bản mẫu` + phụ đề `Y bản nháp / chờ kiểm tra`) — bấm dẫn sang `section=content`.
  3. `Việc làm & Tuyển sinh` (số tin `Đang tuyển` / tổng `8` tin + `3` chương trình) — bấm dẫn sang `section=jobs`.
  4. `Bản nháp AI phiên này` (số bản nháp đã tạo/lưu chờ marketing rà soát) — bấm dẫn sang `section=ai`.
- **Khối "Cần kiểm tra ngay" (Actionable Queue):** Tự động tổng hợp tối đa 5 mục ưu tiên thực tế từ phiên: hồ sơ `Mới` mới nhất (gồm cả `DEMO-xxxx` vừa gửi từ website), hồ sơ F03 có cảnh báo trùng số mẫu, bài viết đang ở `Nháp` / `Chờ kiểm tra`, và bài viết có bản dịch chưa duyệt. Mỗi dòng có nút dẫn thẳng tới đúng mục xử lý.
- **Khối "Lối tắt trình diễn":** 4 nút thực chức năng (`+ Tạo bài viết mới`, `Mở Trợ lý AI từ nguồn đã duyệt`, `Kiểm tra hồ sơ F01–F06`, `Xem website mẫu`).

---

### 3.2. `CMS-P02` — Quản lý nội dung website

#### Phạm vi nội dung chỉnh sửa ở đợt mẫu đầu tiên (có giới hạn rõ, KHÔNG dựng page-builder kéo thả)
1. **Bài viết Tin tức & Cẩm nang (`tab=articles`):**
   - Kế thừa toàn bộ **15 bài viết** từ `src/editorial-data.ts` + `src/editorial-content.ts` (khởi tạo trạng thái `Đã xuất bản mẫu`).
   - Hỗ trợ **Tạo bài viết mới** và **Chỉnh sửa bài viết sẵn có**.
   - **Trường dữ liệu & Validation:**
     - `Tiêu đề` *(bắt buộc, tối thiểu 5 ký tự)*.
     - `Đường dẫn (Slug)` *(tự sinh từ tiêu đề khi tạo mới, cho chỉnh tay, chuẩn hóa `[a-z0-9-]`, kiểm tra không trùng slug đã có; khóa chỉ đọc với 6 slug gốc đã bảo vệ bởi test)*.
     - `Danh mục` *(bắt buộc: `Dành cho người lao động` | `Dành cho doanh nghiệp` | `Góc nhân sự`)*.
     - `Tóm tắt (Excerpt)` *(bắt buộc, tối thiểu 15 ký tự)*.
     - `Nội dung chính` *(bắt buộc, hỗ trợ trình biên tập theo cấu trúc mục rõ ràng: danh sách mục `Tiêu đề mục + Đoạn văn + Gạch đầu dòng tùy chọn`, thêm/xóa mục dễ hiểu cho đội marketing, không cần rich-text phức tạp dễ vỡ HTML)*.
     - `Ảnh đại diện` *(chọn qua Media Picker từ kho ảnh đã audit, hiển thị preview + cho sửa `Alt text` và `Chú thích ảnh`)*.
     - `SEO cơ bản` *(khối thu gọn/mở rộng: `Meta Title` gợi ý ≤ 60 ký tự + `Meta Description` gợi ý ≤ 160 ký tự có bộ đếm ký tự trực tiếp & khung xem trước Google snippet)*.
     - `Ngôn ngữ (5)` *(panel quản lý trạng thái dịch 5 ngôn ngữ tích hợp ngay trong editor — xem `CMS-P04`)*.
     - `Nguồn truy vết AI` *(chỉ hiện khi bài được tạo từ `CMS-P06`: hiển thị huy hiệu `"Khởi tạo từ nháp AI — Nguồn: [ID/Tiêu đề]"` để đảm bảo minh bạch kiểm duyệt)*.
2. **Khối nội dung trang đại diện (`tab=blocks` — đúng 2 khối có kiểm soát):**
   - **Khối 1 — Thông điệp giới thiệu Trang chủ** *(kế thừa trực tiếp & nâng cấp từ ô textarea duy nhất hiện có của `AdminDemo.tsx`)*: Cho sửa tiêu đề phụ và đoạn giới thiệu doanh nghiệp hiển thị tại khối giới thiệu ngay dưới Hero trên `/` (không tác động Video Hero hay 4 chỉ số).
   - **Khối 2 — Giới thiệu tóm tắt 5 Dịch vụ** *(chọn 1 trong 5 dịch vụ hiện có để chỉnh đoạn mô tả ngắn & điểm nhấn hiển thị trên `/services/:slug`; không cho thêm/xóa/đổi slug 5 dịch vụ đã chốt)*.

#### Vòng đời trạng thái & Tách biệt tuyệt đối Nháp vs Xuất bản mẫu
Mỗi đối tượng nội dung lưu đồng thời 2 bản chụp trong bộ nhớ phiên:
- `draftVersion`: bản biên tập mới nhất sau khi bấm **`Lưu bản nháp`** hoặc **`Chuyển chờ kiểm tra`**.
- `publishedVersion`: bản đang hiển thị trên website xem trước (`null` đối với bài mới tạo chưa xuất bản).
- **3 trạng thái trực quan (phân biệt màu + icon + nhãn văn bản):**
  - `Nháp` (xám-xanh trung tính `#edf2f7` / `#334155`) — chưa xuất hiện trên website công khai (hoặc giữ nguyên bản xuất bản cũ nếu là bài đang sửa tiếp, kèm nhãn phụ `"Có bản nháp chưa xuất bản"`).
  - `Chờ kiểm tra` (vàng hổ phách `--md-warning-bg #fef3c7` / `--md-warning-ink #78350f`) — sẵn sàng cho quản trị duyệt trước khi xuất bản; **chưa** ảnh hưởng website công khai và **chưa** được AI chọn làm nguồn đã duyệt.
  - `Đã xuất bản mẫu` (xanh lá `--md-success` nền `#dcfce7` / chữ `#166534`) — đã đồng bộ `draftVersion → publishedVersion`.

#### Nơi người xem quan sát được kết quả sau khi Sửa / Xem trước / Xuất bản mẫu *(BẮT BUỘC ĐẶC TẢ)*
1. **Khi bấm `Lưu bản nháp`:**
   - Lưu vào `draftVersion`, hiển thị thông báo `role="status"`: `"Đã lưu bản nháp mẫu lúc HH:MM — chưa thay đổi website xem trước."`
   - **Bấm `Xem trước` trong CMS:** Mở Modal/Drawer Xem trước có nút chuyển rõ **`Bản nháp hiện tại`** vs **`Bản đang xuất bản`** (nếu có). Hiển thị đầy đủ tiêu đề, ảnh + `alt`/`caption`, danh mục, tóm tắt, các mục nội dung và snippet SEO của đúng phiên bản đang chọn.
   - Truy cập `/news`, `/news/:slug` hoặc `/` **chưa thấy nội dung nháp này** (chứng minh rõ biên giới an toàn trước xuất bản).
2. **Khi bấm `Xuất bản mẫu`:**
   - Kiểm tra hợp lệ tất cả trường bắt buộc; nếu thiếu trường sẽ chặn, hiển thị lỗi inline gắn `aria-describedby` và đưa focus vào trường lỗi đầu tiên (không tạo bản ghi rỗng).
   - Nếu hợp lệ: sao chép `draftVersion → publishedVersion`, đổi trạng thái sang `Đã xuất bản mẫu`, hiển thị thông báo kèm nút **`Mở trang xem trước ↗`** (SPA `<Link>`).
   - **Quan sát trực tiếp trên website xem trước (cùng phiên trình duyệt):**
     - Với **Bài viết mới hoặc đã sửa**: xuất hiện ngay trên trang danh sách `/news` (đúng danh mục, trang 1), cập nhật vào khối tin mới trên trang chủ `/` (`HomeEditorial`), cập nhật kết quả tìm kiếm trên `Header`, và hiển thị đầy đủ nội dung + ảnh + `alt`/`caption` + `<title>` SEO mới tại `/news/:slug`.
     - Với **Thông điệp giới thiệu Trang chủ**: đoạn văn tương ứng ở khối giới thiệu doanh nghiệp trên `/` cập nhật ngay nội dung mới.
     - Với **Mô tả dịch vụ**: đoạn tóm tắt trên `/services/:slug` tương ứng cập nhật ngay nội dung mới.
3. **Bảo vệ thay đổi chưa lưu (`Unsaved Changes Guard`):**
   - Nếu người dùng đã gõ sửa (`isDirty === true`) mà bấm quay lại danh sách, đổi mục sidebar, chọn bài khác hoặc bấm `Xem website mẫu`, hiển thị Modal xác nhận: `"Bạn có thay đổi chưa lưu"` với 3 nút: `Tiếp tục chỉnh sửa` (mặc định), `Lưu nháp & rời đi`, `Bỏ thay đổi & rời đi`.

---

### 3.3. `CMS-P03` — Việc làm và Tuyển sinh

#### Phạm vi & Ràng buộc bảo toàn nghiệp vụ F03/F04/F05/F06
- **Tab Việc làm (`tab=jobs`):** Liệt kê đủ **8 tin từ `src/jobs-data.ts`** (`MD001`–`MD006` gắn nhãn `Tuyển lao động · F03`; `MD007`–`MD008` gắn nhãn `Tuyển nội bộ · F04`).
  - **Trường khóa chỉ đọc (bảo toàn liên kết):** `job.id` (`MD001`..`MD008`), `job.slug`, `job.internal` (phân loại F03/F04).
  - **Trường cho chỉnh sửa mẫu:** Tiêu đề vị trí, Khu công nghiệp, Địa điểm, Mức lương minh họa, Hình thức (`Chính thức`/`Thời vụ`), Tay nghề (`Phổ thông`/`Tay nghề`), Ca làm (`Ngày`/`Đêm`), Lịch làm (`Xoay ca`/`Cố định`), Mô tả/Yêu cầu/Quyền lợi, Trạng thái dịch 5 ngôn ngữ, và **Trạng thái tuyển dụng (`Đang tuyển / active` ↔ `Đã đóng / closed`)**.
  - **Tác động quan sát được khi Xuất bản mẫu:**
    - Đổi một tin đang mở (ví dụ `MD001`) sang `Đã đóng` → bấm `Xuất bản mẫu` → mở `/jobs`: tin bị ẩn khỏi bộ lọc mặc định `Đang tuyển` và xuất hiện khi lọc `Đã đóng`; mở `/jobs/cong-nhan-lap-rap-bac-ninh`: hiển thị thông báo `"Vị trí đã đóng, không nhận ứng tuyển."`, **ẩn/khóa hoàn toàn CTA ứng tuyển F03 trên desktop và thanh dính mobile** (bảo toàn 100% logic `JobsPages.tsx`).
    - Mở lại `MD005` (`ky-thuat-bao-tri-bac-ninh`) sang `Đang tuyển` → CTA ứng tuyển F03 hoạt động trở lại, giữ nguyên `job.id = MD005` khi gửi hồ sơ vào hàng đợi ADMIN.
- **Tab Tuyển sinh (`tab=education`):** Liệt kê đủ **3 chương trình từ `src/education-data.ts`** (`tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`).
  - **Trường khóa chỉ đọc:** `program.slug` (khóa `linkId` cho F05/F06).
  - **Trường cho chỉnh sửa mẫu:** Tên chương trình, Hình thức (`Từ xa`/`Chính quy`), Mô tả ngắn, Nội dung chi tiết, SEO cơ bản, Trạng thái dịch 5 ngôn ngữ, và **Trạng thái tuyển sinh mẫu (`Đang mở đăng ký / open` ↔ `Tạm đóng đăng ký / closed`)**.
  - **Tác động quan sát được khi Xuất bản mẫu:** Mở `/education/:slug` thấy tiêu đề/mô tả cập nhật; nếu ở trạng thái `Tạm đóng đăng ký`, trang chi tiết hiển thị huy hiệu `"Tạm đóng nhận hồ sơ mẫu"`, khóa nút gửi **F06 (Hồ sơ tuyển sinh)** cho chương trình đó nhưng vẫn giữ nguyên trường/validation của F05/F06 không thay đổi nghiệp vụ đã xác nhận.

---

### 3.4. `CMS-P04` — Media và Bản dịch 5 ngôn ngữ

#### A. Media (tích hợp trong Editor + trang xem nhanh `section=media`)
- **Kho ảnh kiểm duyệt sẵn (không upload tệp thật / không lưu cloud):**
  - Nhóm 1 — **`Ảnh thật Minh Đức` (21 ảnh):** 3 ảnh hoạt động R2 + 4 ảnh lãnh đạo R2 (`public/assets/minhduc-r2/`), 6 ảnh v16 (`minhduc-v16/`), 6 ảnh v18 (`minhduc-v18/`), 2 ảnh khung phim doanh nghiệp (`minhduc-meeting-10s.webp`, `minhduc-working-60s.webp`).
  - Nhóm 2 — **`Ảnh minh họa / ý niệm AI` (4 ảnh):** `industrial-campus.webp`, `learning-space.webp` (trong `public/assets/minhduc-v18/` & `media-manifest.json`), cùng `business-team.webp`, `admissions-seminar.webp` (trong `public/assets/editorial/`) — bắt buộc hiện nhãn cảnh báo nguồn gốc: *"Ảnh ý niệm minh họa, không mô tả là cơ sở thật của Minh Đức."*
  - **Loại trừ tuyệt đối:** Toàn bộ 27 mục ảnh mirror HR2B cũ trong `media-manifest.json` **không được hiển thị** trong bộ chọn Media.
- **Thao tác hỗ trợ:**
  - Lọc theo nhóm nguồn gốc (`Tất cả` / `Ảnh thật Minh Đức` / `Ảnh minh họa`) và tìm theo tên/mô tả.
  - Xem ảnh lớn + metadata: tên tệp, kích thước gốc (`width × height`), nhóm nguồn gốc, danh sách nội dung đang sử dụng, `Alt text` mặc định và `Caption` mặc định.
  - Chỉnh sửa `Alt text` và `Caption` ngay trong ngăn Media hoặc ngay trong Modal Media Picker khi gắn ảnh vào bài viết (`CMS-P02`).
  - **Tác động quan sát được:** Ảnh mới, thuộc tính `alt` và chú thích `<figcaption>` hiển thị chính xác trong bản xem trước CMS và trên `/news/:slug` sau khi xuất bản mẫu.

#### B. Quản lý bản dịch 5 ngôn ngữ (tích hợp trực tiếp dạng Panel `"Ngôn ngữ (5)"` trong Editor — không dựng hệ thống quản lý bản dịch tách rời cồng kềnh)
- **Nguyên tắc:** Tiếng Việt (`vi`) là nguồn gốc bắt buộc; 4 ngôn ngữ đích là `Anh (en)`, `Trung giản thể (zh-Hans)`, `Hàn (ko)`, `Nhật (ja)`.
- **Trạng thái hiển thị từng ngôn ngữ:**
  - `Nguồn gốc (VI)`: nội dung chính biên tập ở cột trái/tab VI.
  - `Đã duyệt` (`approved`): bản dịch đã được ADMIN xác nhận → hiển thị trực tiếp khi xem ngôn ngữ đó.
  - `Bản nháp dịch` (`draft`): bản dịch đang soạn/chờ duyệt → **không tự xuất bản** trên trang ngôn ngữ đích.
  - `Chưa có bản dịch` (`missing`): chưa có nội dung dịch.
- **Hành vi Fallback minh bạch (khớp `L2`/`L3` & `MDV2-LNG-002`):**
  - Trong **Xem trước đa ngôn ngữ** ngay tại Editor (chuyển cờ `VI | EN | ZH | KO | JA` để kiểm thử nhanh mà không mất phiên do tải lại trang!) và trên trang công khai: nếu ngôn ngữ đích đang ở trạng thái `Chưa có bản dịch` hoặc `Bản nháp dịch`, hệ thống hiển thị **nội dung gốc tiếng Việt kèm thanh nhãn rõ ràng**: *"Đang hiển thị bản gốc tiếng Việt — bản dịch [Ngôn ngữ] chưa có hoặc chưa được duyệt."*
  - Chỉ khi ADMIN nhập bản dịch và bật xác nhận thủ công **`Đánh dấu đã duyệt bản dịch`** (kèm `Xuất bản mẫu`), bản xem trước ngôn ngữ đích mới hiển thị văn bản đã dịch. **Tuyệt đối không tự dịch bằng AI.**

---

### 3.5. `CMS-P05` — Hồ sơ và Nhu cầu F01–F06 (`section=leads`)

Kế thừa trọn vẹn toàn bộ năng lực hiện có trên PR #19 và đồng bộ giao diện theo Design System PR #18:
- **Bảo toàn 100% nghiệp vụ hiện hành:**
  - Nhận hồ sơ mẫu gửi từ website (`src/demo-submissions.ts`) với mã `DEMO-xxxx` + 6 bản ghi mẫu `MD-001`–`MD-006` (kèm `sampleEdits`).
  - 6 hàng đợi riêng biệt `F01`–`F06` + `Tất cả`, đồng bộ URL `?section=leads&type=...&id=...`.
  - Tìm kiếm tự do + lọc `Nguồn`, `Phụ trách`, `Trạng thái` + nút `Xóa bộ lọc` khi rỗng.
  - Modal chi tiết hiển thị đầy đủ ngữ cảnh `fields`, cho cập nhật `Người phụ trách`, `Trạng thái`, `Kết quả xử lý`.
  - Cảnh báo trùng F03 (`normalizePhone(phone) + linkId`) không chặn xử lý — nâng cấp thêm huy hiệu cảnh báo nhỏ ngay trên hàng bảng F03 để dễ nhận diện trước khi mở modal.
  - Xuất CSV mẫu theo bộ lọc hiện tại (UTF-8 BOM, CRLF, chống formula injection) kèm thông báo trạng thái đã xuất.
  - Nút `Khôi phục mẫu` có hộp thoại xác nhận (`Hủy` / `Khôi phục mẫu`).
- **Cải tiến trình bày theo Design System:** Áp dụng token màu `--md-blue`, `--md-ink`, `--md-muted`, `--md-warning-bg/#fef3c7`, `--md-warning-ink/#78350f`, `--md-radius-lg` (`16px`), icon `lucide-react`, input `16px` tránh auto-zoom iOS.
- **Không tự quyết định phần ngoài phạm vi:** Không thêm nút gộp hồ sơ trùng, không giả lập kết nối Google Sheets thật, không thêm tải tệp CV thật.

---

### 3.6. `CMS-P06` — Trợ lý nội dung AI mẫu (`section=ai`)

> **Tuyên bố phạm vi hiển thị cố định trên giao diện AI:**
> *"Chế độ mô phỏng AI (Demo) — Tạo bản nháp có kiểm soát từ thông tin đã duyệt trong CMS mẫu. Không gọi API AI bên ngoài, không dùng API key, không phát sinh chi phí và không tự động đăng bài."*

#### Luồng tương tác 6 bước chi tiết
1. **Bước 1 — Chọn nguồn thông tin trong CMS:**
   - Bộ chọn nguồn liệt kê các mục hiện có từ `CMS-P02` (Bài viết) và `CMS-P03` (Việc làm, Tuyển sinh), mỗi mục hiển thị rõ loại + mã/slug + huy hiệu trạng thái (`Đã xuất bản mẫu / Đã duyệt`, `Chờ kiểm tra`, `Nháp`).
   - **Cơ chế chặn nguồn chưa duyệt (bắt buộc):**
     - Khi người dùng chọn một mục đang ở trạng thái **`Nháp`** hoặc **`Chờ kiểm tra`**, nút `Tạo bản nháp mô phỏng` chuyển sang `disabled`, đồng thời hiển thị hộp cảnh báo màu hổ phách (`role="alert"`): *"Không thể tạo bản nháp AI từ nguồn chưa duyệt (`Nháp` / `Chờ kiểm tra`). Vui lòng kiểm tra và xuất bản mẫu nguồn này trước."* kèm liên kết **`Mở nguồn này trong CMS →`**.
2. **Bước 2 — Chọn kênh đầu ra (4 kênh bắt buộc):**
   - `Website` (bản nháp bài viết CMS)
   - `Facebook` (bản nháp bài đăng fanpage)
   - `Zalo` (bản nháp tin Zalo OA / nhóm tuyển dụng)
   - `Kịch bản TikTok` *(gắn nhãn rõ **"Kịch bản văn bản — không tạo video"**)*
   - Cho phép chọn **tất cả 4 kênh cùng lúc** (mặc định khi demo tổng quan) hoặc chọn từng kênh cụ thể để trình diễn.
3. **Bước 3 — Tùy chọn biên tập (gọn nhẹ, có kiểm soát):**
   - `Giọng điệu`: `Chuyên nghiệp B2B` | `Gần gũi tuyển lao động` | `Tư vấn tuyển sinh` (tự gợi ý theo loại nguồn).
   - `Độ dài`: `Ngắn gọn` | `Tiêu chuẩn`.
   - `Tùy chọn trình diễn lỗi (Demo Toggle ẩn gọn trong thanh công cụ mẫu)`: Checkbox `"Mô phỏng lỗi kết nối AI"` giúp người trình bày demo được trạng thái lỗi + nút **`Thử lại`**.
4. **Bước 4 — Tạo bản nháp mô phỏng (Deterministic Grounded Composer):**
   - Không gọi mạng/API; sinh văn bản cục bộ từ **đúng dữ liệu hiện tại của nguồn đã duyệt** (tiêu đề, danh mục/KCN/hình thức, tóm tắt, các điểm chính từ nội dung nguồn, hotline/tên pháp nhân từ `src/company.ts`).
   - **Quy tắc chống bịa đặt (Anti-Fabrication Rule):**
     - Chỉ sử dụng thông tin thực sự có trong bản nguồn đã duyệt.
     - Không tự bịa con số thống kê, mức lương, phụ cấp, ngày khai giảng, liên kết trường hay cam kết việc làm nếu nguồn không có; chèn thẻ nhắc rõ ràng như `[Marketing bổ sung thông tin đã xác minh nếu cần]`.
   - **Các trạng thái vòng đời rõ ràng:**
     - `idle` (chờ chọn nguồn & kênh)
     - `generating` (`~500ms` ở chế độ bình thường, `0ms` lập tức ở `prefers-reduced-motion: reduce`; thông báo `role="status"`: `"Đang tổng hợp bản nháp mô phỏng từ nguồn đã duyệt..."`)
     - `error` (khi bật mô phỏng lỗi: hiện hộp lỗi `role="alert"` + nút **`Thử lại`** giữ nguyên nguồn và tùy chọn đã chọn)
     - `ready` (hiển thị 4 tab/thẻ kết quả theo cấu trúc riêng từng kênh).
5. **Bước 5 — Marketing kiểm tra, truy vết nguồn và chỉnh sửa trực tiếp:**
   - Mọi bản nháp đều hiển thị **Thẻ truy vết nguồn (Provenance Bar)**: `Nguồn đã duyệt: [Loại · Mã/Slug · Tiêu đề] · Phiên bản xuất bản lúc [HH:MM]` + nút xem nhanh nguồn gốc.
   - Mọi bản nháp đều mang huy hiệu nổi bật: **`Bản nháp AI — Chưa duyệt / Chưa xuất bản`**.
   - **Cấu trúc đầu ra riêng từng kênh (tất cả đều chỉnh sửa trực tiếp được):**
     - **Website:** Ô sửa `Tiêu đề bài viết`, `Tóm tắt (Excerpt)`, `Nội dung phân mục` và `Meta Title / Meta Description`.
     - **Facebook:** Ô sửa toàn văn gồm `[Hook mở đầu]` → `[3–4 gạch đầu dòng thông tin chính từ nguồn]` → `[CTA liên hệ Công ty TNHH Nhân lực Minh Đức Vina]` → `[Hashtag chuẩn]`, kèm bộ đếm ký tự.
     - **Zalo:** Ô sửa bản tin ngắn gọn dễ đọc trên điện thoại (`Tiêu đề ngắn`, `Tóm tắt 3–5 ý cốt lõi`, `Hướng dẫn thao tác & Hotline từ company.ts`).
     - **Kịch bản TikTok:** Khung kịch bản văn bản có cấu trúc gồm `Thời lượng gợi ý (30–45s)` + `Góc quay/Bối cảnh gợi ý` + các phân cảnh có thể chỉnh sửa (`0–3s Hook`, `3–15s Vấn đề/Thông tin chính`, `15–30s Điểm nổi bật từ nguồn`, `30–40s CTA`), kèm ghi chú *"Đầu ra là kịch bản cho đội quay dựng/marketing, không phải tệp video."*
6. **Bước 6 — Handoff (Lưu vào CMS hoặc Sao chép thủ công):**
   - **Với bản nháp Website:** Nút **`Lưu thành bản nháp CMS & mở Editor`** → tạo một bài viết mới trạng thái **`Nháp`** trong `CMS-P02` chứa **chính xác toàn bộ phần marketing vừa sửa** + metadata `sourceRef` (truy về nguồn gốc), rồi điều hướng sang `section=content&tab=articles&edit=<new-slug>`. **Không bao giờ tự chuyển sang `Đã xuất bản mẫu`.**
   - **Với Facebook / Zalo / Kịch bản TikTok:**
     - Nút **`Sao chép nội dung`** → gọi `navigator.clipboard.writeText(editedText)` (có fallback nếu clipboard API bị chặn), báo phản hồi **thành công hoặc thất bại thực tế** qua `role="status"` / `role="alert"`.
     - Nút **`Lưu vào danh sách nháp mạng xã hội`** → lưu bản đã sửa vào kho nháp phiên (`Nháp chờ marketing đăng thủ công`) để đối chiếu lại khi quay lại `section=ai`.

---

## 4. Wireframe mô tả các màn hình chính

### 4.1. Khung tổng thể & Màn Tổng quan (`CMS-P01` — Desktop `1440px`)

```text
+---------------------------------------------------------------------------------------------------+
| [Logo] MINH ĐỨC VINA · CMS MẪU      |  Tổng quan                     | [ADMIN mô phỏng]           |
|                                     |                                | [Xem website mẫu ↗] [Reset]|
+----------------------+----------------------------------------------------------------------------+
| KHÔNG GIAN QUẢN TRỊ  | [i] CHẾ ĐỘ MẪU: Dữ liệu lưu trong bộ nhớ phiên. Không gửi/đăng ra ngoài.   |
|                      |                                                                            |
| > [●] Tổng quan      | +----------------+ +----------------+ +----------------+ +---------------+ |
|   [ ] Nội dung web   | | Hồ sơ F01–F06  | | Nội dung web   | | Việc làm & TS  | | Nháp AI phiên | |
|   [ ] Việc làm & TS  | |      06        | |    15 xuất bản | |  7 mở / 1 đóng | |      00       | |
|   [ ] Thư viện Media | |  3 Mới cần xem | |  0 Nháp/Chờ    | |  3 CT tuyển    | |  Chờ rà soát  | |
|   [ ] Hồ sơ F01–F06  | +----------------+ +----------------+ +----------------+ +---------------+ |
|   [ ] Trợ lý AI mẫu  |                                                                            |
|                      | +-- CẦN KIỂM TRA NGAY -------------------+ +-- LỐI TẮT TRÌNH DIỄN -------+ |
|                      | | • [F01] MD-001 · Doanh nghiệp mẫu A    | | [+ Tạo bài viết mới]        | |
|                      | |   Mới · Chưa phân công        [Mở →]   | | [✦ Tạo nháp AI từ nguồn]    | |
|                      | | • [F03] MD-003 · Ứng viên mẫu C        | | [▤ Mở hàng đợi F01–F06]     | |
|                      | |   Mới · Tin MD001             [Mở →]   | | [↗ Xem website mẫu]         | |
| -------------------- | | • [Dịch] Bài viết mới chưa duyệt EN/JA | +-----------------------------+ |
| Bản trình diễn SDD   | |   Chờ duyệt bản dịch          [Mở →]   |                                 |
| Giao diện: Tiếng Việt| +----------------------------------------+                                 |
+----------------------+----------------------------------------------------------------------------+
```
*(Mobile `390px`: Ẩn sidebar sang Drawer mở từ nút `☰ Menu quản trị` trên Topbar; KPI xếp lưới 2×2; 2 khối bên dưới xếp dọc 1 cột; `0px` tràn ngang.)*

### 4.2. Trình biên tập nội dung (`CMS-P02` + `CMS-P04` — Desktop `1440px`)

```text
+---------------------------------------------------------------------------------------------------+
| ← Quay lại danh sách | Chỉnh sửa bài viết · [Huy hiệu: Nháp / Có thay đổi chưa lưu]               |
|                      | [Xem trước (Nháp/Xuất bản)] [Lưu bản nháp] [Chuyển chờ KT] [Xuất bản mẫu] |
+-------------------------------------------------------------------+-------------------------------+
| [Tab: Nội dung chính (VI)] [Tab: SEO cơ bản] [Tab: Ngôn ngữ (5)]  | THUỘC TÍNH & ẢNH ĐẠI DIỆN     |
|                                                                   | Trạng thái: [Nháp]            |
| Tiêu đề bài viết *                                                | Xuất bản gần nhất: Chưa có    |
| [_______________________________________________________________] |                               |
| Đường dẫn (Slug) *                                                | Danh mục *                    |
| /news/ [________________________________________________________] | [Dành cho người lao động   v] |
|                                                                   |                               |
| Tóm tắt (Excerpt) *                                               | Ảnh đại diện                  |
| [_______________________________________________________________] | +---------------------------+ |
|                                                                   | |  [Xem trước ảnh WebP]     | |
| Nội dung theo mục *                                               | |  Nhãn: Ảnh thật Minh Đức  | |
| +-- Mục 1 -------------------------------------------- [Xóa] ---+ | +---------------------------+ |
| | Tiêu đề mục: [______________________________________________] | | [Chọn ảnh từ Thư viện]      |
| | Đoạn văn:    [______________________________________________] | | Alt text (bắt buộc nếu có): |
| | Gạch đầu dòng (mỗi dòng 1 ý): [_____________________________] | | [_________________________] |
| +---------------------------------------------------------------+ | Chú thích ảnh (Caption):      |
| [+ Thêm mục nội dung]                                             | [_________________________] |
+-------------------------------------------------------------------+-------------------------------+
```

### 4.3. Tab Ngôn ngữ (5) trong Editor (`CMS-P04`)

```text
+---------------------------------------------------------------------------------------------------+
| Quản lý 5 ngôn ngữ công khai (Tiếng Việt là nguồn gốc · Không tự dịch AI)                         |
| [🇻🇳 VI · Nguồn gốc] [🇬🇧 EN · Đã duyệt] [🇨🇳 ZH · Nháp dịch] [🇰🇷 KO · Chưa có] [🇯🇵 JA · Chưa có] |
+---------------------------------------------------------------------------------------------------+
| Đang chọn: Tiếng Hàn (KO) · Trạng thái: [Chưa có bản dịch]                                        |
| [!] Khi xem trang /ko/..., khách truy cập sẽ thấy bản gốc tiếng Việt kèm nhãn thông báo fallback. |
|                                                                                                   |
| Bản gốc tiếng Việt (đối chiếu):               | Bản dịch tiếng Hàn (nhập/kiểm tra thủ công):      |
| Tiêu đề VI: ...                               | Tiêu đề KO: [_________________________________]   |
| Tóm tắt VI: ...                               | Tóm tắt KO: [_________________________________]   |
|                                               | [ ] Đánh dấu bản dịch này đã được kiểm duyệt      |
|                                               | [Xem trước trang ở ngôn ngữ KO]                   |
+---------------------------------------------------------------------------------------------------+
```

### 4.4. Trợ lý nội dung AI mẫu (`CMS-P06` — Desktop `1440px`)

```text
+---------------------------------------------------------------------------------------------------+
| [✦ CHẾ ĐỘ MÔ PHỎNG AI] Không gọi API thật · Không phát sinh phí · Marketing kiểm duyệt & đăng tay |
+-------------------------------------------+-------------------------------------------------------+
| 1. CHỌN NGUỒN THÔNG TIN                   | KẾT QUẢ BẢN NHÁP MÔ PHỎNG                             |
| Lọc: [Tất cả | Bài viết | Việc làm | TS]  | [Website] [Facebook] [Zalo] [Kịch bản TikTok (văn bản)]|
| [v] Chọn nguồn:                           |                                                       |
|  • [Đã xuất bản] MD001 · Công nhân lắp ráp| [i] Truy vết nguồn: MD001 · Phiên bản đã duyệt 14:20  |
|  • [Nháp] Bài viết thử nghiệm (bị chặn)   | [!] Trạng thái: BẢN NHÁP AI — CHƯA DUYỆT              |
|                                           |                                                       |
| [!] Nếu chọn nguồn Nháp/Chờ kiểm tra:     | (Khi chọn Website:)                                   |
|  Hộp cảnh báo chặn + [Mở nguồn trong CMS] | Tiêu đề đề xuất: [__________________________________] |
|                                           | Tóm tắt:         [__________________________________] |
| 2. KÊNH ĐẦU RA                            | Nội dung nháp:   [__________________________________] |
|  [x] Website   [x] Facebook               | (Ghi chú: không tự bịa lương/số liệu ngoài nguồn)     |
|  [x] Zalo      [x] Kịch bản TikTok        |                                                       |
|                                           | Hành động:                                            |
| 3. TÙY CHỌN BIÊN TẬP                      | • Website: [Lưu thành bản nháp CMS & mở Editor →]     |
|  Giọng điệu: [Gần gũi tuyển lao động  v]  | • FB/Zalo/TikTok: [Sao chép nội dung] [Lưu nháp phiên]|
|  Độ dài:     [Tiêu chuẩn              v]  |   (Phản hồi clipboard thành công/thất bại thực tế)    |
|  [ ] Mô phỏng lỗi AI (tùy chọn demo)      |                                                       |
|                                           |                                                       |
| [✦ Tạo bản nháp mô phỏng]                 |                                                       |
+-------------------------------------------+-------------------------------------------------------+
```

---

## 5. Design System, Tiếp cận (A11y) & Chuyển động kế thừa từ PR #18 / PR #19

Kế thừa trực tiếp từ `DESIGN-SYSTEM-SPEC.md` (PR #18) và `src/brand-colors.css` / `src/brand-type.css` (PR #19). *(Lưu ý triển khai: 6 token ngữ nghĩa `--md-on-dark`, `--md-success`, `--md-warning-bg`, `--md-warning-ink`, `--md-shadow-card`, `--md-shadow-overlay` đã chốt trong PR #18 `DESIGN-SYSTEM-SPEC.md` và chưa khai báo trong `0bee09bf:src/brand-colors.css` sẽ được bổ sung vào `src/brand-colors.css` khi thực thi.)*
- **Màu sắc ngữ nghĩa:**
  - Nền không gian quản trị: `--md-surface-soft` (`#f6faff`) / thẻ `--md-surface` (`#ffffff`), viền `--md-rule` (`#c6d9ec`), viền ô nhập liệu `--md-control-border` (`#758ba1`, độ tương phản ≥ 3.4:1).
  - Sidebar tối thương hiệu: `--md-surface-dark` (`#12263f`), mục đang chọn `--md-blue` (`#1b489d`) + chữ trắng `--md-on-dark` (`#ffffff`).
  - Hành động chính (Xuất bản mẫu / Tạo nháp AI): `--md-blue` (`#1b489d`, hover `#143a7b`); hành động hủy/nguy hiểm (Xác nhận Khôi phục mẫu / lỗi validation): `--md-red` (`#bd1e2d`, hover `#971827`).
  - Trạng thái: Đã xuất bản / Đang tuyển (`--md-success #166534` trên `#dcfce7`), Chờ kiểm tra / Cảnh báo trùng / Chưa duyệt (`--md-warning-ink #78350f` trên `--md-warning-bg #fef3c7`), Nháp (`#334155` trên `#edf2f7`).
  - Vòng focus bàn phím: `3px solid var(--md-focus #075fb9)`, `outline-offset: 3px`.
- **Typography:** Root cố định `1rem = 16px`; `--font-display` / `--font-body` (`Inter` / `Roboto` / `system-ui`); toàn bộ `input`, `select`, `textarea` tối thiểu **`16px`** (chống auto-zoom iOS); độ rộng cột đọc văn bản `≤ 72ch`. Không dùng lại `Montserrat` hay `Google Sans Flex`.
- **Bo góc, đổ bóng & Icon:** 4 bậc `--md-radius-sm` (`8px`), `--md-radius-md` (`12px`), `--md-radius-lg` (`16px`), `--md-radius-pill` (`999px`); 2 bậc bóng `--md-shadow-card`, `--md-shadow-overlay`; icon đồng nhất từ `lucide-react` (`strokeWidth: 1.75`, `18–20px`).
- **Chuyển động & Reduced-Motion:** Tuân thủ token `T0 (0ms)`, `T1 (120ms)`, `T2 (180ms)`, `T3 (240ms)` từ `MOTION-SPECIFICATION.md`. Trong `prefers-reduced-motion: reduce`, mọi chuyển cảnh/modal/drawer/AI generating chuyển tức thời `0ms` không nhấp nháy.
- **Responsive & Bàn phím:** Hỗ trợ sạch `320px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`; không tràn ngang toàn trang (bảng cuộn ngang trong `.admin-table-wrap` có `tabIndex={0}`); vùng bấm tối thiểu `44×44px`; toàn bộ modal/drawer có focus-trap, `Escape` đóng và khôi phục focus đúng phần tử mở.

---

## 6. Quy tắc dữ liệu mẫu & Phiên làm việc (State Model)

Đề xuất mặc định nhất quán hoàn toàn với `src/demo-submissions.ts` hiện có:

| Tình huống | Hành vi được đặc tả |
|---|---|
| **Cơ chế lưu trữ** | Store bộ nhớ phiên nội bộ (`src/cms-demo-store.ts` sử dụng `useSyncExternalStore` của React 19 — **0 dependency mới**), hoạt động song song với `src/demo-submissions.ts`. **Không dùng `localStorage`/`sessionStorage`** cho nội dung CMS hay hồ sơ F01–F06; không gửi dữ liệu ra mạng. |
| **Chuyển giữa 6 phân hệ CMS hoặc chuyển sang website mẫu rồi quay lại** | Toàn bộ dữ liệu phiên (bài viết tạo mới/chỉnh sửa, bản nháp vs bản xuất bản, thay đổi việc làm/tuyển sinh, metadata ảnh, bản dịch 5 ngôn ngữ, bản nháp AI đã lưu, hồ sơ F01–F06 gửi thử và chỉnh sửa trên `MD-001..006`) **được giữ nguyên vẹn** miễn là điều hướng nội bộ SPA (qua `<Link>`). |
| **Tải lại trang (`F5`) hoặc mở tab mới** | Khôi phục hoàn toàn về bộ dữ liệu mẫu gốc ban đầu (không giữ tồn dư dữ liệu demo trên trình duyệt). |
| **Chuyển ngôn ngữ công khai qua `<a href>` trên Header** | Do kiến trúc hiện tại dùng `<a href>` đổi `BrowserRouter basename`, tải lại trang sẽ làm mới bộ nhớ phiên. Do đó, trong CMS Editor cung cấp **trình xem trước chuyển nhanh 5 ngôn ngữ ngay trong phiên SPA** để trình diễn fallback/duyệt dịch mà không mất dữ liệu phiên. |
| **Khôi phục mẫu (`Reset`)** | Luôn mở hộp thoại xác nhận: bấm `Hủy` giữ nguyên 100% dữ liệu; bấm `Khôi phục mẫu` đặt lại **đồng thời** cả `demo-submissions` (F01–F06) lẫn `cms-demo-store` (bài viết, khối trang, việc làm, tuyển sinh, media metadata, nháp AI) về trạng thái khởi tạo ban đầu. |
| **Phạm vi tác động của `Xuất bản mẫu`** | **Chỉ tác động lên runtime SPA trong tab trình duyệt hiện tại** (`/`, `/news`, `/news/:slug`, `/jobs`, `/jobs/:slug`, `/careers`, `/education`, `/education/:slug`, `/services/:slug`, và tìm kiếm `Header`). **Không** ghi file lên đĩa, **không** thay đổi bản tĩnh GitHub Pages, **không** ảnh hưởng người dùng/tab khác. |
| **Rời Editor khi còn thay đổi chưa lưu** | Hiện hộp thoại xác nhận `Bạn có thay đổi chưa lưu` (`Tiếp tục chỉnh sửa` / `Lưu nháp & rời đi` / `Bỏ thay đổi & rời đi`). |

---

## 7. Ranh giới Prototype CMS mẫu vs Production (theo `ADR-0001` PR #17)

| Khía cạnh | Prototype CMS mẫu (đợt này — sau khi duyệt) | Hệ thống Production (giai đoạn sau — `ADR-0001`) |
|---|---|---|
| **Nền tảng** | React 19 + TypeScript + Vite + React Router (giữ nguyên nền hiện hành) | Frontend Next.js + TypeScript; Backend/API **Spring Boot**; CMS viết riêng; PostgreSQL; VPS/Cloud tự quản lý |
| **Lưu trữ dữ liệu** | Bộ nhớ phiên (ephemeral in-memory), tải lại trang tự sạch | PostgreSQL có migration, transaction, audit log, sao lưu định kỳ |
| **Xác thực & Quyền** | Không đăng nhập; nhãn tĩnh `ADMIN mô phỏng` (1 loại vai trò) | Đăng nhập ADMIN bảo mật, phiên/token, nhiều tài khoản cá nhân cùng loại vai trò `ADMIN` (`O01`) |
| **Hồ sơ F01–F06 & Tệp** | Chỉ dữ liệu mẫu trong phiên, kiểm tra metadata tệp phía client | API nhận hồ sơ, chống spam, lưu tệp riêng tư không công khai URL (`F07`/`F09`), xuất Google Sheets 6 tab (`MDV2-EXP-001`), gộp trùng F03 (`O02`/`O03`) |
| **Media** | Kho ảnh WebP đã audit sẵn trong repo; chỉ sửa alt/caption trong phiên | Upload ảnh/tệp lên lưu trữ riêng tư/object storage có kiểm tra định dạng & tối ưu ảnh |
| **Trợ lý AI** | **Mô phỏng nội bộ có kiểm soát**, 0 gọi API, 0 API key, 0 chi phí; TikTok là kịch bản | Tích hợp LLM qua backend Spring Boot có giới hạn hạn mức/chi phí, nhật ký kiểm duyệt, bảo mật dữ liệu doanh nghiệp (phạm vi tùy chọn riêng `AI-01`) |
| **Xuất bản & SEO** | Cập nhật tức thời runtime SPA trong tab trình duyệt hiện tại | Lưu DB, tái tạo ISR/SSG Next.js, cập nhật sitemap/canonical/hreflang thật |

---

## 8. Thành phần dùng chung & Tệp nguồn dự kiến kế thừa *(chỉ để đối chiếu — chưa lập đợt code)*

- **Tái sử dụng trực tiếp:** `src/shared.tsx` (`Modal`), `src/admin-demo-data.ts` (`sampleRecords`, `queueNames`, `normalizePhone`, `duplicates`, `toCsv`), `src/demo-submissions.ts`, `src/editorial-data.ts`, `src/editorial-content.ts`, `src/jobs-data.ts`, `src/education-data.ts`, `src/pages/info/data.ts`, `src/company.ts`, `src/media-manifest.json` (lọc bỏ 27 ảnh HR2B), `src/brand-colors.css`, `src/brand-type.css`, `lucide-react`.
- **Điểm cần nối reactive khi triển khai (sau duyệt SDD):** `src/Home.tsx` / `src/HomeEditorial.tsx`, `src/EditorialPages.tsx`, `src/JobsPages.tsx`, `src/CareersSections.tsx`, `src/Education.tsx`, `src/ServiceShowcase.tsx`, `src/pages/info/ServicesPages.tsx`, `src/Header.tsx` (chuyển đọc từ mảng tĩnh top-level sang đọc snapshot từ `cms-demo-store`).
- **Bộ test hiện có cần bảo vệ / cập nhật có kiểm soát khi triển khai:** `tests/admin-demo.mjs`, `tests/admin-interaction.mjs`, `tests/v14-forms-demo.mjs`, `tests/s2-other-pages.mjs`, `tests/s2-qa-extra.mjs`, `tests/s2-qa-flows.mjs`, `tests/s2-motion-browser-final.py`, `tests/editorial-content.mjs`.
