# CMS-DEMO-SPEC — Đặc tả CMS mẫu có tương tác cho Prototype Website Minh Đức V2 (P2-CMS)

- **Mã tài liệu:** `MDV2-CMS-SDD-v1.0.1-CANDIDATE` *(cập nhật theo review MASTER PR #21 `c1cba2b9` — xử lý R1–R6)*
- **Trạng thái:** `CANDIDATE_FOR_PO_APPROVAL` (**Chưa duyệt triển khai — chưa sửa mã nguồn**)
- **Ngày lập / cập nhật:** `28/11/2026`
- **Code baseline tham chiếu:** PR #19 `feat/mdv2-r2-flagship-redesign` @ `0bee09bfabafe5e6119906c05156f377eaa70133` (trên nền PR #12 @ `848458ea60900ceebaa8f131550cbf8d2417f1bc`)
- **Tài liệu liên kết:** [CMS-CURRENT-STATE.md](CMS-CURRENT-STATE.md) · [CMS-ACCEPTANCE-CRITERIA.md](CMS-ACCEPTANCE-CRITERIA.md) · [CMS-DECISIONS.md](CMS-DECISIONS.md)

---

## 1. Mục tiêu, Phạm vi đề xuất & Nguyên tắc thiết kế

### 1.1. Mục tiêu trình diễn khách hàng
Bổ sung **CMS mẫu có tương tác thực tế ngay trên nền prototype React + TypeScript + Vite hiện tại** để trình diễn cho **Công ty TNHH Nhân lực Minh Đức Vina** 3 năng lực cốt lõi:
1. **Quản trị nội dung website chủ động:** Biên tập bài viết, khối trang đại diện, tin việc làm, chương trình tuyển sinh, ảnh media và trạng thái dịch 5 ngôn ngữ — thấy rõ sự khác biệt giữa **Lưu nháp** và **Xuất bản mẫu** ngay trên website xem trước.
2. **Tiếp nhận & xử lý hồ sơ tập trung (F01–F06):** Bảo toàn trọn vẹn luồng gửi biểu mẫu B2B/B2C trên website → quản trị, lọc, phân công, cảnh báo trùng F03 và xuất CSV mẫu.
3. **Trợ lý AI tạo bản nháp có kiểm soát trong CMS:** Chức năng mở rộng đã được chọn; chọn nguồn có snapshot đã xuất bản mẫu → tạo bản nháp mô phỏng cho **Website, Facebook, Zalo và kịch bản TikTok** (không gọi API thật, không bịa số liệu, không tự xuất bản/đăng bài) → marketing chỉnh sửa và lưu sang CMS hoặc sao chép dùng ngay.

### 1.2. Nguyên tắc bắt buộc
- **Giao diện quản trị bằng tiếng Việt (`lang="vi"`):** Đã được PO chốt (`DEC-CMS-02`, khớp `L4`, `MDV2-REQ-01 §5`, `ADR-0001 §4`). Không tự nhân toàn bộ giao diện CMS sang 5 ngôn ngữ; thay vào đó CMS quản lý trạng thái nội dung của cả 5 ngôn ngữ công khai (`vi` làm gốc, `en`, `zh-Hans`, `ko`, `ja`).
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
│   └── &asset=<asset-id>                 └─ Ngăn chi tiết metadata mặc định & nơi dùng
├── ?section=leads                        [CMS-P05] Hồ sơ & Nhu cầu F01–F06 (tương thích ngược)
│   └── &type=F01..F06&id=<record-id>     └─ Bộ lọc hàng đợi & Modal chi tiết hồ sơ
└── ?section=ai                           [CMS-P06] Trợ lý nội dung AI mẫu (4 kênh)
    └── &source=<source-id>&channel=...   └─ Chọn nguồn đã xuất bản → Tạo nháp → Sửa → Lưu/Sao chép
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

#### Phạm vi nội dung chỉnh sửa ở đợt mẫu đầu tiên (`DEC-CMS-03` chờ PO duyệt — KHÔNG dựng page-builder kéo thả)
1. **Bài viết Tin tức & Cẩm nang (`tab=articles`):**
   - Kế thừa toàn bộ **15 bài viết** từ `src/editorial-data.ts` + `src/editorial-content.ts`, khởi tạo snapshot xuất bản mẫu `REV-SEED` với nhãn **`Đã duyệt làm mẫu demo`** *(chỉ phục vụ trình diễn, không suy ra đã xác minh để đăng thật)*.
   - Hỗ trợ **Tạo bài viết mới** và **Chỉnh sửa bài viết sẵn có**.
   - **Trường dữ liệu & Validation:**
     - `Tiêu đề` *(bắt buộc, tối thiểu 5 ký tự)*.
     - `Đường dẫn (Slug)` *(đề xuất `DEC-CMS-10` chờ PO duyệt: **khóa chỉ đọc slug của toàn bộ 15 bài seed** để bảo vệ liên kết seed & prerender; với bài tạo mới cho phép tự sinh từ tiêu đề và chỉnh tay `[a-z0-9-]`, kiểm tra không trùng slug đã có **trước lần `Xuất bản mẫu` đầu tiên**, sau lần xuất bản đầu tiên sẽ khóa chỉ đọc slug. Nếu PO yêu cầu cho đổi slug sau xuất bản thì cần đặc tả bổ sung định danh nội bộ, redirect URL cũ và cập nhật tham chiếu liên kết)*.
     - `Danh mục` *(bắt buộc: `Dành cho người lao động` | `Dành cho doanh nghiệp` | `Góc nhân sự`)*.
     - `Tóm tắt (Excerpt)` *(bắt buộc, tối thiểu 15 ký tự)*.
     - `Nội dung chính` *(bắt buộc, hỗ trợ trình biên tập theo cấu trúc mục rõ ràng: danh sách mục `Tiêu đề mục + Đoạn văn + Gạch đầu dòng tùy chọn`, thêm/xóa mục dễ hiểu cho đội marketing, không cần rich-text phức tạp dễ vỡ HTML)*.
     - `Ảnh đại diện` *(chọn qua Media Picker từ kho ảnh đã audit, khởi tạo `alt`/`caption` từ giá trị mặc định của Media và lưu độc lập theo từng bản chụp của bài viết — xem `CMS-P04`)*.
     - `SEO cơ bản` *(khối thu gọn/mở rộng: `Meta Title` gợi ý ≤ 60 ký tự + `Meta Description` gợi ý ≤ 160 ký tự có bộ đếm ký tự trực tiếp & khung xem trước Google snippet)*.
     - `Ngôn ngữ (5)` *(panel quản lý bản dịch & trạng thái duyệt 5 ngôn ngữ gắn theo từng snapshot `draftVersion`/`publishedVersion` — xem `CMS-P04`)*.
     - `Nguồn truy vết AI` *(chỉ hiện khi bài được tạo từ `CMS-P06`: hiển thị `sourceRef` gồm loại nguồn, mã/slug, tiêu đề và `revisionId` của bản nguồn đã dùng)*.
2. **Khối nội dung trang đại diện (`tab=blocks` — đúng 2 khối có kiểm soát):**
   - **Khối 1 — Thông điệp giới thiệu Trang chủ** *(kế thừa trực tiếp & nâng cấp từ ô textarea duy nhất hiện có của `AdminDemo.tsx`)*: Cho sửa tiêu đề phụ và đoạn giới thiệu doanh nghiệp hiển thị tại khối giới thiệu ngay dưới Hero trên `/` (không tác động Video Hero hay 4 chỉ số).
   - **Khối 2 — Giới thiệu tóm tắt 5 Dịch vụ** *(chọn 1 trong 5 dịch vụ hiện có trong `src/pages/info/data.ts` để chỉnh đoạn mô tả ngắn & điểm nhấn hiển thị trên `/services/:slug` và `ServiceShowcase`; không cho thêm/xóa/đổi slug 5 dịch vụ đã chốt)*.

#### Vòng đời trạng thái, Snapshot & Định danh phiên bản (`revisionId`)
Mỗi đối tượng nội dung (`articles`, `blocks`, cũng như `jobs` và `education` ở `CMS-P03`) lưu đồng thời 2 snapshot bất biến trong bộ nhớ phiên:
- `draftVersion`: bản biên tập nháp gần nhất (bao gồm đầy đủ nội dung VI, ảnh + `alt`/`caption` riêng của bài, SEO và bản dịch + cờ duyệt 5 ngôn ngữ).
- `publishedVersion`: bản đang hiển thị trên website xem trước (`null` đối với bài mới tạo chưa từng xuất bản), mang mã định danh phiên bản ổn định **`revisionId`** (`REV-SEED`, `REV-001`, `REV-002`…) kèm `publishedSeq` tăng dần và mốc thời gian `publishedAt` *(không dùng riêng nhãn `HH:MM` để phân biệt các revision)*.
- **3 trạng thái trực quan (phân biệt màu + icon + nhãn văn bản):**
  - `Nháp` (xám-xanh trung tính `#edf2f7` / `#334155`) — chưa xuất hiện trên website công khai (nếu bài đã có `publishedVersion` trước đó thì website vẫn giữ nguyên `publishedVersion` cũ, kèm nhãn phụ `"Có bản nháp chưa xuất bản"`).
  - `Chờ kiểm tra` (vàng hổ phách `--md-warning-bg #fef3c7` / `--md-warning-ink #78350f`) — sẵn sàng cho quản trị duyệt trước khi xuất bản; **chưa** thay đổi `publishedVersion` trên website công khai và **không** làm mới snapshot cho AI.
  - `Đã xuất bản mẫu` (xanh lá `--md-success` nền `#dcfce7` / chữ `#166534`) — `draftVersion` và `publishedVersion` đang đồng bộ tại `revisionId` mới nhất.

#### Quy tắc Lưu nháp, Xem trước, Xuất bản mẫu & Thứ tự hiển thị *(BẮT BUỘC ĐẶC TẢ — xử lý R2)*
1. **Khi bấm `Lưu bản nháp`:**
   - Kiểm tra hợp lệ trường bắt buộc; nếu hợp lệ thì lưu dữ liệu đang nhập vào `draftVersion` (không chạm `publishedVersion`), xóa cờ `isDirty` và hiển thị thông báo `role="status"`: `"Đã lưu bản nháp mẫu — chưa thay đổi website xem trước."`
   - **Bấm `Xem trước` trong CMS:** Mở Modal/Drawer Xem trước có nút chuyển rõ **`Bản nháp hiện tại`** vs **`Bản đang xuất bản`** (nếu có). Hiển thị đầy đủ tiêu đề, ảnh + `alt`/`caption`, danh mục, tóm tắt, các mục nội dung, bản dịch theo locale đang chọn và snippet SEO của đúng phiên bản đó.
   - Truy cập `/news`, `/news/:slug` hoặc `/` **không thấy thay đổi nháp này**.
2. **Khi bấm `Xuất bản mẫu` (xuất bản đúng nội dung đang thấy trong Editor):**
   - Kiểm tra hợp lệ **trực tiếp trên dữ liệu hiện hành đang hiển thị trong Editor** (kể cả phần người dùng vừa sửa sau lần lưu nháp gần nhất).
   - **Nếu không hợp lệ:** Chặn xuất bản, giữ nguyên người dùng ở Editor, hiển thị lỗi inline (`aria-invalid="true"`, `aria-describedby`, `role="alert"`), đưa focus vào trường lỗi đầu tiên, **không tạo bản ghi rỗng và giữ nguyên hoàn toàn `publishedVersion` trước đó**.
   - **Nếu hợp lệ:** Trong một thao tác nguyên tử, cập nhật đồng bộ cả `draftVersion` lẫn `publishedVersion` từ đúng dữ liệu đang thấy trong Editor, cấp `revisionId` mới (`REV-001`, `REV-002`…), tăng `publishedSeq`, xóa cờ `isDirty`, đổi trạng thái sang `Đã xuất bản mẫu` và hiển thị thông báo kèm nút **`Mở trang xem trước ↗`** (bắt buộc dùng điều hướng SPA `<Link>` để giữ bộ nhớ phiên).
   - **Quy tắc thứ tự bài viết & Nơi quan sát kết quả trên website xem trước (`DEC-CMS-10` chờ PO duyệt):**
     - **Bài viết mới hoặc bài vừa cập nhật xuất bản mẫu:** Sắp xếp ưu tiên theo `publishedSeq` giảm dần trong danh sách tin mới nên **xuất hiện xác định ở đầu trang 1 `/news`** (và đúng vị trí đầu khi lọc theo danh mục tương ứng) cùng **vị trí đầu khối tin mới nhất** trên `/` (`HomeEditorial`), đồng thời cập nhật kết quả tìm kiếm `Header` và hiển thị đầy đủ nội dung + ảnh + `alt`/`caption` + runtime `<title>`/`meta description` tại `/news/:slug`. **Không tự động ghi đè các khối nổi bật cố định (`leadArticle`, `featuredArticles`)** để tránh xáo trộn bố cục chuẩn.
     - **Lưu ý tải lại (`F5`) trên bài viết mới:** Vì bài tạo mới chỉ tồn tại trong bộ nhớ phiên SPA, nhấn `F5` trên URL `/news/<new-slug>` sẽ không khôi phục được bài đó (hiển thị trạng thái không tìm thấy theo quy tắc dữ liệu phiên).
     - **Khối Thông điệp giới thiệu Trang chủ:** Đoạn giới thiệu doanh nghiệp trên `/` cập nhật ngay nội dung `publishedVersion` mới mà không ảnh hưởng Video Hero hay 4 thẻ chỉ số.
     - **Khối Mô tả dịch vụ:** Đoạn tóm tắt trên `/services/:slug` (và `ServiceShowcase`) cập nhật ngay theo `publishedVersion`.
3. **Bảo vệ thay đổi chưa lưu (`Unsaved Changes Guard`):**
   - Khi `isDirty === true` mà người dùng bấm quay lại danh sách, đổi mục sidebar, chọn bài khác hoặc bấm `Xem website mẫu`, mở Modal xác nhận `"Bạn có thay đổi chưa lưu"` với 3 hành vi xác định rõ:
     - **`Tiếp tục chỉnh sửa`** (hoặc phím `Escape`): Đóng modal, giữ nguyên Editor và toàn bộ văn bản đang gõ, trả focus hợp lệ.
     - **`Lưu nháp & rời đi`**: Validate dữ liệu đang gõ — nếu hợp lệ thì lưu vào `draftVersion` (**không tự xuất bản**) rồi điều hướng sang đích đã chọn; nếu không hợp lệ thì đóng modal, **giữ người dùng ở lại Editor** và đưa focus vào trường lỗi đầu tiên.
     - **`Bỏ thay đổi & rời đi`**: Hủy thay đổi chưa lưu, rời sang đích đã chọn; lần mở lại bài này hiển thị đúng bản lưu gần nhất (`draftVersion` trước đó hoặc `publishedVersion`).

---

### 3.3. `CMS-P03` — Việc làm và Tuyển sinh

#### Nguyên tắc phiên bản & Ràng buộc bảo toàn nghiệp vụ F03/F04/F05/F06 (xử lý R1 & R4)
- **Mô hình phiên bản thống nhất:** Cả **8 tin việc làm** (`src/jobs-data.ts`) và **3 chương trình tuyển sinh** (`src/education-data.ts`) đều áp dụng tách biệt `draftVersion` / `publishedVersion` với mã `revisionId` (`REV-SEED` được khởi tạo là **`Đã duyệt làm mẫu demo`**). **Trạng thái mở/đóng tuyển dụng (`active`/`closed`) hay tuyển sinh (`open`/`closed`) độc lập với trạng thái duyệt nội dung** — một tin đang `active` không đồng nghĩa là bản nháp vừa sửa của nó đã được duyệt cho AI hay website công khai.
- **Tab Việc làm (`tab=jobs`):** Liệt kê đủ **8 tin từ `src/jobs-data.ts`** (`MD001`–`MD006` gắn nhãn `Tuyển lao động · F03`; `MD007`–`MD008` gắn nhãn `Tuyển nội bộ · F04`).
  - **Trường khóa chỉ đọc (bảo toàn liên kết):** `job.id` (`MD001`..`MD008`), `job.slug`, `job.internal` (phân loại F03/F04).
  - **Trường cho chỉnh sửa mẫu:** Tiêu đề vị trí, Khu công nghiệp, Địa điểm, Mức lương minh họa, Hình thức (`Chính thức`/`Thời vụ`), Tay nghề (`Phổ thông`/`Tay nghề`), Ca làm (`Ngày`/`Đêm`), Lịch làm (`Xoay ca`/`Cố định`), Mô tả/Yêu cầu/Quyền lợi, bản dịch 5 ngôn ngữ, và **Trạng thái tuyển dụng (`Đang tuyển / active` ↔ `Đã đóng / closed`)**.
  - **Tác động quan sát được khi Xuất bản mẫu & phạm vi hồi quy F03/F04:**
    - Đổi một tin đang mở (ví dụ `MD001` · F03 hoặc `MD007` · F04) sang `Đã đóng` → bấm `Xuất bản mẫu` → tin ẩn khỏi bộ lọc mặc định `Đang tuyển` trên `/jobs` (hoặc mục vị trí mở trên `/careers`), xuất hiện khi lọc `Đã đóng`; trang chi tiết `/jobs/:slug` hiển thị `"Vị trí đã đóng, không nhận ứng tuyển."` và **ẩn/khóa hoàn toàn CTA ứng tuyển F03/F04 trên desktop & thanh dính mobile** (bảo toàn 100% logic `JobsPages.tsx`).
    - Mở lại `MD005` (`ky-thuat-bao-tri-bac-ninh`) sang `Đang tuyển` → CTA ứng tuyển F03 hoạt động trở lại, giữ nguyên `job.id = MD005` khi gửi hồ sơ vào hàng đợi ADMIN.
- **Tab Tuyển sinh (`tab=education`):** Liệt kê đủ **3 chương trình từ `src/education-data.ts`** (`tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`).
  - **Trường khóa chỉ đọc:** `program.slug` (khóa `linkId` cho F05/F06).
  - **Trường cho chỉnh sửa mẫu:** Tên chương trình, Hình thức (`Từ xa`/`Chính quy`), Mô tả ngắn, Nội dung chi tiết, SEO cơ bản, bản dịch 5 ngôn ngữ, và **Trạng thái tuyển sinh mẫu (`Đang mở đăng ký / open` ↔ `Tạm đóng đăng ký / closed`)**.
  - **Hành vi mẫu mới đề xuất cho `Tạm đóng đăng ký` (`DEC-CMS-11` chờ PO duyệt — xử lý R4):**
    - Ghi rõ trạng thái **tạm đóng tuyển sinh** là **hành vi mẫu mới đề xuất bổ sung** cho demo `CMS-P03` (vì `src/Education.tsx:97-152` trên PR #19 chưa kiểm tra trạng thái đóng của chương trình khi gửi F06).
    - **Chặn theo chương trình đang chọn ở MỌI đường vào F06:** Tại cả trang danh sách `/education?form=F06`, trang chi tiết chương trình đóng `/education/<slug-đóng>?form=F06` lẫn trang chi tiết chương trình khác `/education/<slug-khác>?form=F06`, thao tác gửi **F06** phải kiểm tra trạng thái `publishedVersion` của **chương trình đang được chọn trong dropdown** tại thời điểm gửi:
      - Nếu chương trình đang chọn có trạng thái `Tạm đóng đăng ký`: hiển thị thông báo rõ lý do (`role="alert"`), **chặn gửi, không tạo biên nhận và không tăng số hồ sơ F06**.
      - Nếu người dùng chọn chương trình đang mở, hoặc chọn `"Chưa chọn"` (`""`) / `"Khác / Chưa rõ"` (`"other"`): xử lý theo đúng quy tắc F06 đã xác nhận.
    - **Bảo toàn F05 và cấu trúc trường:** Biểu mẫu **F05 (Tư vấn tuyển sinh)** vẫn tiếp tục nhận tư vấn bình thường; **không** thay đổi trường bắt buộc/tùy chọn hiện có của F05 và F06.

---

### 3.4. `CMS-P04` — Media và Bản dịch 5 ngôn ngữ

#### A. Media (tích hợp trong Editor + trang xem nhanh `section=media` — xử lý R3)
- **Kho ảnh kiểm duyệt sẵn (`DEC-CMS-06` chờ PO duyệt — không upload tệp thật / không lưu cloud):**
  - Nhóm 1 — **`Ảnh thật Minh Đức` (21 ảnh):** 3 ảnh hoạt động R2 + 4 ảnh lãnh đạo R2 (`public/assets/minhduc-r2/`), 6 ảnh v16 (`minhduc-v16/`), 6 ảnh v18 (`minhduc-v18/`), 2 ảnh khung phim doanh nghiệp (`minhduc-meeting-10s.webp`, `minhduc-working-60s.webp`).
  - Nhóm 2 — **`Ảnh minh họa / ý niệm AI` (4 ảnh):** `industrial-campus.webp`, `learning-space.webp` (trong `public/assets/minhduc-v18/` & `media-manifest.json`), cùng `business-team.webp`, `admissions-seminar.webp` (trong `public/assets/editorial/`) — bắt buộc hiện nhãn cảnh báo nguồn gốc: *"Ảnh ý niệm minh họa, không mô tả là cơ sở thật của Minh Đức."*
  - **Loại trừ tuyệt đối:** Toàn bộ 27 mục ảnh mirror HR2B cũ trong `media-manifest.json` **không được hiển thị** trong bộ chọn Media.
- **Quy tắc phiên bản cho `alt text` và `caption` (không gây thay đổi ngầm bài đã xuất bản):**
  - Metadata `defaultAlt` / `defaultCaption` lưu ở `section=media` **chỉ đóng vai trò giá trị mặc định tại thời điểm chọn gắn ảnh** vào nội dung mới.
  - Mỗi snapshot nội dung (`draftVersion` và `publishedVersion`) lưu bản sao độc lập `image: { assetId, src, alt, caption }` cho riêng bài đó.
  - Sửa mặc định ở `section=media` **không tự động/âm thầm cập nhật** bất kỳ bài viết nào đã xuất bản trước đó.
  - Sửa `alt` / `caption` trong Editor bài viết A chỉ lưu vào `draftVersion` của bài A; chỉ cập nhật trên `/news/<slug-A>` sau khi bấm `Xuất bản mẫu` bài A và **không làm thay đổi bài B dù dùng chung tệp ảnh**.
- **Thao tác hỗ trợ:** Lọc theo nguồn gốc (`Tất cả` / `Ảnh thật Minh Đức` / `Ảnh minh họa`), tìm theo tên/mô tả, xem ảnh lớn + kích thước gốc + danh sách nội dung đang dùng, sửa metadata mặc định (ở `section=media`) hoặc sửa `alt`/`caption` riêng cho bài (trong Editor/Media Picker).

#### B. Quản lý bản dịch 5 ngôn ngữ (tích hợp dạng Panel `"Ngôn ngữ (5)"` trong Editor — xử lý R3)
- **Nguyên tắc:** Tiếng Việt (`vi`) là nguồn gốc bắt buộc; 4 ngôn ngữ đích là `Anh (en)`, `Trung giản thể (zh-Hans)`, `Hàn (ko)`, `Nhật (ja)`. **Tuyệt đối không tự dịch bằng AI.**
- **Tách ranh giới nháp/xuất bản cho từng locale:**
  - Văn bản dịch và trạng thái (`missing` | `draft` | `approved`) của từng ngôn ngữ đích được lưu **bên trong mỗi `draftVersion` và `publishedVersion`** của bài viết/việc làm/tuyển sinh.
  - Website xem trước công khai và chế độ `"Bản đang xuất bản"` trong Preview **chỉ đọc `publishedVersion.translations[locale]`**.
  - **Bảo vệ bản dịch đã xuất bản trước đó:** Nếu bài viết đã có bản `JA` xuất bản `v1` (`approved`), khi ADMIN soạn bản nháp `JA v2` (dù đã `Lưu bản nháp` hay đã tích `Đánh dấu đã duyệt bản dịch` trên bản nháp nhưng **chưa bấm `Xuất bản mẫu`**), website công khai ở phiên `JA` vẫn giữ nguyên **`JA v1`**. Chỉ khi bấm **`Xuất bản mẫu`** thì bản `JA v2` mới thay thế `JA v1`.
- **Hành vi Fallback minh bạch (khớp `L2`/`L3` & `MDV2-LNG-002`):**
  - Chỉ fallback sang bản gốc tiếng Việt (kèm thanh nhãn rõ: *"Đang hiển thị bản gốc tiếng Việt — bản dịch [Ngôn ngữ] chưa có hoặc chưa được duyệt"*) khi `publishedVersion` của locale đích ở trạng thái `missing` hoặc chưa `approved`.
  - Hỗ trợ kiểm chứng tại **cả Modal Xem trước đa ngôn ngữ trong CMS** (chuyển nhanh cờ `VI | EN | ZH | KO | JA` trong phiên SPA) **lẫn public route SPA** khi phiên đang chạy dưới locale tương ứng *(lưu ý: đổi ngôn ngữ qua Header `<a href>` tải lại toàn trang sẽ reset bộ nhớ phiên theo quy tắc §6)*.

---

### 3.5. `CMS-P05` — Hồ sơ và Nhu cầu F01–F06 (`section=leads`)

Kế thừa trọn vẹn toàn bộ năng lực hiện có trên PR #19 và đồng bộ giao diện theo Design System PR #18:
- **Bảo toàn 100% nghiệp vụ hiện hành (`DEC-CMS-04` PO đã chốt `28/11/2026`):**
  - Nhận hồ sơ mẫu gửi từ website (`src/demo-submissions.ts`) cho đủ 6 biểu mẫu `F01–F06` với mã `DEMO-xxxx` + 6 bản ghi mẫu `MD-001`–`MD-006` (kèm `sampleEdits`).
  - 6 hàng đợi riêng biệt `F01`–`F06` + `Tất cả`, đồng bộ URL `?section=leads&type=...&id=...` và tương thích ngược các URL biên nhận cũ `/admin-demo?type=F01..F06&id=DEMO-xxxx`.
  - Giữ **3 trạng thái thống nhất (`Mới`, `Đang xử lý`, `Đã đóng`)** trong prototype; ma trận trạng thái chi tiết riêng từng biểu mẫu `H3` áp dụng ở bản production.
  - Tìm kiếm tự do + lọc `Nguồn`, `Phụ trách`, `Trạng thái` + nút `Xóa bộ lọc` khi rỗng.
  - Modal chi tiết hiển thị đầy đủ ngữ cảnh `fields`, cho cập nhật `Người phụ trách`, `Trạng thái`, `Kết quả xử lý`.
  - Cảnh báo trùng F03 (`normalizePhone(phone) + linkId`) không chặn xử lý — nâng cấp thêm huy hiệu cảnh báo nhỏ ngay trên hàng bảng F03 để dễ nhận diện trước khi mở modal.
  - Xuất CSV mẫu theo bộ lọc hiện tại (UTF-8 BOM, CRLF, chống formula injection) kèm thông báo trạng thái đã xuất.
  - Nút `Khôi phục mẫu` có hộp thoại xác nhận (`Hủy` / `Khôi phục mẫu`).
- **Cải tiến trình bày theo Design System:** Áp dụng token màu `--md-blue`, `--md-ink`, `--md-muted`, `--md-warning-bg/#fef3c7`, `--md-warning-ink/#78350f`, `--md-radius-lg` (`16px`), icon `lucide-react`, input `16px` tránh auto-zoom iOS.
- **Không tự quyết định phần ngoài phạm vi:** Không thêm nút gộp hồ sơ trùng, không giả lập kết nối Google Sheets thật, không thêm tải tệp CV thật.

---

### 3.6. `CMS-P06` — Trợ lý nội dung AI mẫu (`section=ai` — xử lý R1 & R6)

> **Tuyên bố phạm vi hiển thị cố định trên giao diện AI:**
> *"Chế độ mô phỏng AI (Demo) — Chức năng AI tạo bản nháp 4 kênh trong CMS là hạng mục mở rộng đã được chọn; prototype mô phỏng có kiểm soát từ bản đã xuất bản mẫu trong CMS. Không gọi API AI bên ngoài, không dùng API key, không phát sinh chi phí và không tự động đăng bài."*

#### Quy tắc nguồn & phiên bản AI được phép dùng (`DEC-CMS-09` chờ PO duyệt — xử lý R1)
1. **Chỉ đọc `publishedVersion`:** Trợ lý AI **tuyệt đối chỉ đọc snapshot `publishedVersion`** của nguồn hợp lệ (`articles`, `jobs`, `education`), **không bao giờ đọc `draftVersion`** hay thay đổi chưa xuất bản.
2. **Dữ liệu seed demo:** 15 bài viết, 8 việc làm và 3 chương trình khởi tạo sẵn `publishedVersion` (`REV-SEED`) với nhãn minh bạch **`Đã duyệt làm mẫu demo`** *(không suy ra đã đủ xác minh pháp lý/nghiệp vụ để đăng thật)*.
3. **Tách biệt trạng thái mở/đóng tuyển dụng khỏi trạng thái duyệt nội dung:** Việc làm đang `active` hay chương trình đang `open` không làm thay đổi quy tắc trên; nếu có bản nháp chỉnh sửa mới chưa xuất bản thì AI vẫn bỏ qua bản nháp đó.
4. **Phân biệt rõ 2 trạng thái nguồn có nháp:**
   - **Nguồn chưa từng xuất bản (`publishedVersion === null`, chỉ có `Nháp` / `Chờ kiểm tra`):** Chặn cứng (`disabled`), 0 bản nháp sinh ra, hiện cảnh báo (`role="alert"`) + nút **`Mở nguồn này trong CMS →`**.
   - **Nguồn đã có `publishedVersion` cũ (`REV-001`) nhưng đang có bản nháp chỉnh sửa mới (`draftVersion` chứa thay đổi B):** Vẫn cho phép tạo nháp AI từ đúng **`publishedVersion` (`REV-001`)**, đồng thời hiển thị nhãn thông báo rõ: *"Nguồn đang có bản nháp chưa xuất bản; AI chỉ sử dụng phiên bản đã xuất bản `REV-001`."*
5. **Truy vết phiên bản ổn định (`sourceRef`):** Lưu `{ sourceType, sourceId, sourceTitle, revisionId, publishedAt }`. Khi mở nguồn từ thẻ truy vết, hệ thống chỉ rõ đúng `revisionId` đã dùng (không dựa riêng vào mốc `HH:MM`).
6. **Phạm vi demo:** Chưa bổ sung luồng riêng cho nguồn "đã duyệt nhưng chưa xuất bản"; nếu PO cần luồng này sẽ mở quyết định phạm vi riêng.

#### Luồng tương tác 6 bước chi tiết
1. **Bước 1 — Chọn nguồn thông tin trong CMS:** Liệt kê nguồn từ `CMS-P02` (Bài viết) và `CMS-P03` (Việc làm, Tuyển sinh), hiển thị loại + mã/slug + `revisionId` hiện có (hoặc nhãn `Chưa xuất bản — bị chặn`).
2. **Bước 2 — Chọn kênh đầu ra (4 kênh bắt buộc):** `Website`, `Facebook`, `Zalo`, `Kịch bản TikTok` *(gắn nhãn rõ **"Kịch bản văn bản — không tạo video"**)*. Cho phép chọn cả 4 kênh (mặc định) hoặc từng kênh cụ thể.
3. **Bước 3 — Tùy chọn biên tập (gọn nhẹ, có kiểm soát):**
   - `Giọng điệu`: `Chuyên nghiệp B2B` | `Gần gũi tuyển lao động` | `Tư vấn tuyển sinh` (tự gợi ý theo loại nguồn).
   - `Độ dài`: `Ngắn gọn` | `Tiêu chuẩn`.
   - `Công tắc mô phỏng lỗi (DEC-CMS-07 chờ PO duyệt)`: Checkbox `"Mô phỏng lỗi kết nối AI"` ẩn gọn trong thanh công cụ mẫu để trình diễn trạng thái lỗi + nút **`Thử lại`**.
4. **Bước 4 — Tạo bản nháp mô phỏng (Deterministic Grounded Composer):**
   - Không gọi mạng/API; sinh văn bản cục bộ từ **đúng snapshot `publishedVersion`** của nguồn (tiêu đề, danh mục/KCN/hình thức, tóm tắt, các điểm chính trong `publishedVersion`, hotline/tên pháp nhân từ `src/company.ts`).
   - **Quy tắc chống bịa đặt (Anti-Fabrication Rule):** Chỉ sử dụng thông tin thực sự có trong `publishedVersion`; không tự bịa số liệu thống kê, mức lương, phụ cấp, ngày khai giảng, liên kết trường hay cam kết; chèn thẻ nhắc `[Marketing bổ sung thông tin đã xác minh nếu cần]` khi nguồn không có dữ liệu.
   - **Trạng thái vòng đời:** `idle` → `generating` (`~500ms`, `0ms` ở `prefers-reduced-motion: reduce`, `role="status"`) → `error` (khi bật mô phỏng lỗi: `role="alert"` + nút **`Thử lại`** giữ nguyên nguồn & tùy chọn) hoặc `ready`.
5. **Bước 5 — Marketing kiểm tra, truy vết nguồn và chỉnh sửa trực tiếp:**
   - Hiển thị **Thẻ truy vết nguồn (`sourceRef`)**: `Nguồn đã xuất bản: [Loại · Mã/Slug · Tiêu đề] · Phiên bản [revisionId]` + nút xem nguồn đúng phiên bản đã dùng.
   - Mọi bản nháp mang huy hiệu nổi bật: **`Bản nháp AI — Chưa duyệt / Chưa xuất bản`**.
   - **Cấu trúc đầu ra riêng từng kênh (chỉnh sửa trực tiếp được):**
     - **Website:** `Tiêu đề bài viết`, `Tóm tắt (Excerpt)`, `Nội dung phân mục` và `Meta Title / Meta Description`.
     - **Facebook:** `[Hook mở đầu]` → `[3–4 gạch đầu dòng thông tin chính từ nguồn]` → `[CTA liên hệ Công ty TNHH Nhân lực Minh Đức Vina]` → `[Hashtag chuẩn]`, kèm bộ đếm ký tự.
     - **Zalo:** `Tiêu đề ngắn`, `Tóm tắt 3–5 ý cốt lõi`, `Hướng dẫn thao tác & Hotline từ company.ts`.
     - **Kịch bản TikTok:** `Thời lượng gợi ý (30–45s)` + `Góc quay/Bối cảnh gợi ý` + các phân cảnh chỉnh sửa được (`0–3s Hook`, `3–15s Thông tin chính`, `15–30s Điểm nổi bật từ nguồn`, `30–40s CTA`), kèm ghi chú *"Đầu ra là kịch bản cho đội quay dựng/marketing, không phải tệp video."*
6. **Bước 6 — Handoff (Lưu vào CMS hoặc Sao chép thủ công):**
   - **Với bản nháp Website:** Nút **`Lưu thành bản nháp CMS & mở Editor`** → tạo bài mới trạng thái **`Nháp`** (`publishedVersion = null`) trong `CMS-P02` giữ trọn phần marketing vừa sửa + `sourceRef` (kèm `revisionId`), điều hướng sang `section=content&tab=articles&edit=<new-slug>`. **Không bao giờ tự chuyển sang `Đã xuất bản mẫu`.**
   - **Với Facebook / Zalo / Kịch bản TikTok:**
     - Nút **`Sao chép nội dung`** → `navigator.clipboard.writeText(editedText)` (có fallback), báo phản hồi **thành công hoặc thất bại thực tế** qua `role="status"` / `role="alert"`.
     - Nút **`Lưu vào danh sách nháp mạng xã hội`** → lưu bản đã sửa kèm `sourceRef` vào kho nháp phiên (`Nháp chờ marketing đăng thủ công`).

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
|  • [Đã xuất bản · REV-SEED] MD001         | [i] Truy vết nguồn: MD001 · Phiên bản REV-SEED        |
|  • [Chỉ có Nháp] Bài thử nghiệm (bị chặn) | [!] Trạng thái: BẢN NHÁP AI — CHƯA DUYỆT              |
|                                           |                                                       |
| [!] Nếu chọn nguồn chưa từng xuất bản:    | (Khi chọn Website:)                                   |
|  Hộp cảnh báo chặn + [Mở nguồn trong CMS] | Tiêu đề đề xuất: [__________________________________] |
|                                           | Tóm tắt:         [__________________________________] |
| 2. KÊNH ĐẦU RA                            | Nội dung nháp:   [__________________________________] |
|  [x] Website   [x] Facebook               | (Ghi chú: chỉ đọc publishedVersion; không tự bịa số)  |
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

## 6. Quy tắc dữ liệu mẫu, Phiên làm việc & Tương thích kỹ thuật (`DEC-CMS-05` chờ PO duyệt)

Đề xuất mặc định nhất quán hoàn toàn với `src/demo-submissions.ts` hiện có:

| Tình huống | Hành vi được đặc tả |
|---|---|
| **Cơ chế lưu trữ** | Store bộ nhớ phiên nội bộ (`src/cms-demo-store.ts` sử dụng `useSyncExternalStore` của React 19 — **0 dependency mới**), hoạt động song song với `src/demo-submissions.ts`. **Không dùng `localStorage`/`sessionStorage`** cho nội dung CMS hay hồ sơ F01–F06; không gửi dữ liệu ra mạng. |
| **Chuyển giữa 6 phân hệ CMS hoặc chuyển sang website mẫu rồi quay lại** | Toàn bộ dữ liệu phiên (bài viết tạo mới/chỉnh sửa, `draftVersion`/`publishedVersion` kèm `revisionId`, thay đổi việc làm/tuyển sinh, metadata mặc định Media & alt/caption từng bài, bản dịch 5 ngôn ngữ từng snapshot, bản nháp AI đã lưu, hồ sơ F01–F06 gửi thử và chỉnh sửa trên `MD-001..006`) **được giữ nguyên vẹn** miễn là điều hướng nội bộ SPA (qua `<Link>`). |
| **Tải lại trang (`F5`) hoặc mở tab mới** | Khôi phục hoàn toàn về bộ dữ liệu mẫu gốc ban đầu (không giữ tồn dư dữ liệu demo trên trình duyệt). Tải lại trên URL bài viết mới chỉ tồn tại trong phiên sẽ không phục hồi bài đó. |
| **Chuyển ngôn ngữ công khai qua `<a href>` trên Header** | Do kiến trúc hiện tại dùng `<a href>` đổi `BrowserRouter basename`, tải lại trang sẽ làm mới bộ nhớ phiên. Để kiểm chứng bản dịch/fallback mà không mất dữ liệu phiên, sử dụng trình Xem trước đa ngôn ngữ trong CMS hoặc thao tác trong phiên SPA đang chạy sẵn dưới locale tương ứng. |
| **Khôi phục mẫu (`Reset`)** | Luôn mở hộp thoại xác nhận: bấm `Hủy` / `Escape` giữ nguyên 100% dữ liệu; bấm `Khôi phục mẫu` đặt lại **đồng thời** cả `demo-submissions` (F01–F06) lẫn `cms-demo-store` (bài viết, khối trang, việc làm, tuyển sinh, metadata Media, bản dịch 5 ngôn ngữ, nháp AI) về trạng thái seed ban đầu. |
| **Phạm vi tác động của `Xuất bản mẫu`** | **Chỉ tác động lên runtime SPA trong tab trình duyệt hiện tại** (`/`, `/news`, `/news/:slug`, `/jobs`, `/jobs/:slug`, `/careers`, `/education`, `/education/:slug`, `/services/:slug`, tìm kiếm `Header` và `RouteMetadata`). **Không** ghi file lên đĩa, **không** thay đổi bản tĩnh GitHub Pages, **không** ảnh hưởng người dùng/tab khác. |
| **Rời Editor khi còn thay đổi chưa lưu** | Hiện hộp thoại xác nhận `Bạn có thay đổi chưa lưu` với 3 hành vi rõ (`Tiếp tục chỉnh sửa` / `Escape`; `Lưu nháp & rời đi` có validate, không tự xuất bản; `Bỏ thay đổi & rời đi`). |

### Ràng buộc tương thích kỹ thuật *(để đáp ứng AC đã cam kết — xử lý R5, không phải quyết định PO mới)*
1. **Runtime metadata & ranh giới locale ADMIN (`src/seo/RouteMetadata.tsx`):** `RouteMetadata.tsx:9-24` hiện đọc `document.title`, `meta[name="description"]` và `document.documentElement.lang` từ metadata tĩnh. Khi triển khai cần: (a) cập nhật runtime `title` & `meta description` cho bài viết mới/đã sửa từ `publishedVersion` của `cms-demo-store` để đạt `AC-CMS-04`; (b) ép `document.documentElement.lang = "vi"` và tiêu đề quản trị tiếng Việt trên `/admin-demo` (kể cả khi mở từ `/en|zh|ko|ja/admin-demo`) và khôi phục đúng `lang`/metadata của public route khi quay lại (`DEC-CMS-02`, `AC-CMS-16`); (c) **luôn giữ `noindex`** và không ghi thay đổi runtime thành bản xuất bản tĩnh.
2. **Tương thích SSR prerender với `useSyncExternalStore`:** Vì prototype chạy prerender tĩnh (`scripts/prerender.mjs`, `src/entry-server.tsx`), `cms-demo-store` phải cung cấp `getServerSnapshot` ổn định (trả cùng tham chiếu cho dữ liệu seed bất biến để tránh vòng lặp/lệch hydration theo chuẩn React `useSyncExternalStore`) và không truy cập `window`/`document`/`navigator` khi prerender.

---

## 7. Ranh giới Prototype CMS mẫu vs Production (theo `ADR-0001` PR #17 — xử lý R6)

| Khía cạnh | Prototype CMS mẫu (đợt này — sau khi duyệt) | Hệ thống Production (giai đoạn sau — `ADR-0001`) |
|---|---|---|
| **Nền tảng** | React 19 + TypeScript + Vite + React Router (giữ nguyên nền hiện hành) | Frontend Next.js + TypeScript; Backend/API **Spring Boot**; CMS viết riêng; PostgreSQL; VPS/Cloud tự quản lý |
| **Lưu trữ dữ liệu** | Bộ nhớ phiên (ephemeral in-memory), tải lại trang tự sạch | PostgreSQL có migration, transaction, audit log, sao lưu định kỳ |
| **Xác thực & Quyền** | Không đăng nhập; nhãn tĩnh `ADMIN mô phỏng` (1 loại vai trò) | Đăng nhập ADMIN bảo mật, phiên/token, nhiều tài khoản cá nhân cùng loại vai trò `ADMIN` (`O01`) |
| **Hồ sơ F01–F06 & Tệp** | Chỉ dữ liệu mẫu trong phiên, kiểm tra metadata tệp phía client | API nhận hồ sơ, chống spam, lưu tệp riêng tư không công khai URL (`F07`/`F09`), xuất Google Sheets 6 tab (`MDV2-EXP-001`), gộp trùng F03 (`O02`/`O03`) |
| **Media** | Kho ảnh WebP đã audit sẵn trong repo; chỉ sửa metadata mặc định & alt/caption trong phiên | Upload ảnh/tệp lên lưu trữ riêng tư/object storage có kiểm tra định dạng & tối ưu ảnh |
| **Trợ lý AI** | **Mô phỏng nội bộ có kiểm soát** từ `publishedVersion`, 0 gọi API, 0 API key, 0 chi phí; TikTok là kịch bản | **Chức năng AI tạo bản nháp bốn kênh trong CMS là hạng mục mở rộng đã được chọn.** Prototype mô phỏng; đặc tả kỹ thuật, hạn mức và tích hợp API thật qua backend Spring Boot được xử lý ở giai đoạn production sau khi duyệt tương ứng. *(Các tính năng chưa được chọn như tự đăng MXH, sinh video TikTok, dịch AI nằm ngoài phạm vi hiện tại.)* |
| **Xuất bản & SEO** | Cập nhật tức thời runtime SPA trong tab trình duyệt hiện tại, giữ `noindex` | Lưu DB, tái tạo ISR/SSG Next.js, cập nhật sitemap/canonical/hreflang thật |

---

## 8. Thành phần dùng chung & Tệp nguồn dự kiến kế thừa *(chỉ để đối chiếu — chưa lập đợt code)*

- **Tái sử dụng trực tiếp:** `src/shared.tsx` (`Modal`), `src/admin-demo-data.ts` (`sampleRecords`, `queueNames`, `normalizePhone`, `duplicates`, `toCsv`), `src/demo-submissions.ts`, `src/editorial-data.ts`, `src/editorial-content.ts`, `src/jobs-data.ts`, `src/education-data.ts`, `src/pages/info/data.ts`, `src/company.ts`, `src/media-manifest.json` (lọc bỏ 27 ảnh HR2B), `src/brand-colors.css`, `src/brand-type.css`, `lucide-react`.
- **Điểm cần nối reactive khi triển khai (sau duyệt SDD):** `src/Home.tsx` / `src/HomeEditorial.tsx`, `src/EditorialPages.tsx`, `src/JobsPages.tsx`, `src/CareersSections.tsx`, `src/Education.tsx`, `src/ServiceShowcase.tsx`, `src/pages/info/ServicesPages.tsx`, `src/Header.tsx`, `src/seo/RouteMetadata.tsx` (chuyển đọc từ mảng/metadata tĩnh sang đọc `publishedVersion` từ `cms-demo-store` tương thích SSR prerender).
- **Bộ test hiện có cần bảo vệ / cập nhật có kiểm soát khi triển khai:** `tests/admin-demo.mjs`, `tests/admin-interaction.mjs`, `tests/v14-forms-demo.mjs`, `tests/s2-other-pages.mjs`, `tests/s2-qa-extra.mjs`, `tests/s2-qa-flows.mjs`, `tests/s2-motion-browser-final.py`, `tests/editorial-content.mjs`, `tests/education-validation.mjs`.
