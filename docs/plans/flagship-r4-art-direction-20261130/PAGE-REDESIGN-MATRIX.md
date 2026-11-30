# PAGE-REDESIGN-MATRIX — Đặc tả Nâng cấp Từng Trang & Section (P0 → Toàn bộ Hệ thống)

- **Tài liệu:** `PAGE-REDESIGN-MATRIX.md` · **Workstream:** Task R4 (Phase 5 — Page-by-Page Redesign)
- **Định hướng áp dụng:** **Hướng A — Industrial Precision Editorial**
- **Phân loại phạm vi:**
  - `IN_APPROVED_SDD`: Triển khai ngay trong **W1 / W2** theo `SPEC-PUB-01..05` (`AC-PUB-01..25`) đã duyệt.
  - `SPEC_PENDING_PO`: Đề xuất nâng cấp Flagship mới, chờ PO chốt tại `PO-DECISIONS.md` trước khi đưa vào W1/W2.

---

## PHẦN 1 — CÁC ROUTE ƯU TIÊN P0

### P0-1. Header & Hero Trang chủ (`/` — `Header.tsx`, `HomeHero.tsx`, `sprint-navigation.css`, `hero-media.css`)

- **Hiện trạng & Vấn đề (`AUD-IMG-01..04`):**
  - Khi sang màn kết sáng, nền trắng sau logo `.brand` biến mất làm chữ `"MINH ĐỨC"` chìm vào khung cửa kính tối; thiếu top-veil cho thanh menu ngang; submenu hover có nguy cơ chạm vùng logo giữa ở `1440×900`.
  - Ở `1024–1279px`, laptop bị đẩy sang hamburger drawer. Trên mobile `<=575px`, `.header-saved` bị `display: none`.
  - Dừng video (`data-stage="paused"`) cắt cứng sang màn kết; thiếu highlight chương video đang phát.
- **Thiết kế Nâng cấp & Wireframe mô tả:**
  ```text
  [DESKTOP 1440px — VIDEO PLAYING & END-CARD]
  +-----------------------------------------------------------------------------------+
  | [Logo Pill 104x60]   Trang chủ  Giới thiệu  Dịch vụ  Việc làm  Nội bộ  Tin  Liên hệ  [Q][B][VN v] |
  |   (Top-veil gradient 0..96px bảo vệ contrast >=4.5:1 cả khi video & end-card)     |
  +-----------------------------------------------------------------------------------+
  |  PLAYING: Khung video 16:9 nền Navy #10233d, controls góc dưới phải [Pause][Mute] |
  |  ENDED:   Ảnh kiến trúc sáng + Multi-layer Top-Veil + Center Scrim                |
  |           (Safe-zone top >= 324px @1440px để submenu 4 mục không chạm logo giữa)  |
  |                         [Logo Minh Đức tách nền]                                  |
  |                   "Kết nối việc làm - kiến tạo tương lai"                         |
  |                   [ Gửi nhu cầu nhân lực ↗ ]  [ Tìm việc ↗ ]                      |
  +-----------------------------------------------------------------------------------+
  |  HERO INTRO BAR (Container 1280px thống nhất, thay vì 1600px lệch trục):          |
  |  [H1 Display] + 4 Chapter Pills (highlight active chapter)  |  [CTA B2B] [CTA B2C]|
  +-----------------------------------------------------------------------------------+
  ```
- **AC đo được:**
  - `AC-PUB-01..04` (`IN_APPROVED_SDD`): Pill logo `104×60px` giữ ổn định trên cả playing & end-card; top-veil đảm bảo nav text `>=4.5:1`; submenu hover ở `1440×900` có khoảng hở `>=16px` phía trên logo giữa; giữ nguyên 7 nhóm / 14 mục con, 5 ngôn ngữ, video 16:9 không loop.
  - `AC-R4-HDR-01` (`IN_APPROVED_SDD` bugfix): Khôi phục `.header-saved` trên mobile `320/390px` (`>=44×44px`), sửa `.site-search input` có focus ring `--md-focus`, và thêm transition `T2` cho nav underline.
- **Mapping Wave / Owner:** **W1 — `UI-01`** (`sprint-navigation.css`, `hero-media.css`, `Header.tsx`).

---

### P0-2. Trang chủ (`/` — `Home.tsx`, `home-reference.css`, `ServiceShowcase.tsx`, `PartnersStrip.tsx`, `HomeEditorial.tsx`)

- **Hiện trạng & Vấn đề (`AUD-IMG-01, 04` + Telemetry):**
  - Tổng chiều cao `6,934px` @1440 / `8,804px` @390 (vượt trần `6,200px` / `7,900px`).
  - 5 container width lệch nhau; ảnh About bị cắt tròn `50%`; 4 KPI thiếu khung kiến trúc; khối B2C công nhân nhét giữa khối B2B Giải pháp; thiếu dải neo tối Navy để tạo nhịp Flagship.
- **Thiết kế Nâng cấp (Giữ nguyên 8 khối: 7 section `Home.tsx` + `Footer`, bảo toàn `home-intro` CMS Block 1):**
  1. **Hero 16:9 + Intro Bar** (`1280px` rail).
  2. **Giới thiệu Minh Đức Vina (`home-intro`):** Layout 2 cột `6fr / 6fr` trên nền `#ffffff`. Trái: Eyebrow có thanh đỏ `24×2px` + H2 + Copy chuẩn + 2 link (`Về Minh Đức Vina` / `Xem hồ sơ năng lực`). Phải: Đổi ảnh tròn `50%` thành **khung ảnh biên tập `4:3` bo `12px`** có thẻ địa bàn gọn (`Bắc Ninh · Quảng Ninh · Miền Bắc`) (`SPEC_PENDING_PO: DEC-R4-03`).
  3. **Dải Neo Quyền lực & 4 Chỉ số (Dark Navy Anchor Band `#10233d`):** Kích hoạt `--md-surface-dark` làm dải chứng minh năng lực gồm 4 ô KPI (`1.200+`, `80+`, `15+`, `95%`) ngăn cách bởi đường kẻ dọc mảnh `rgba(255,255,255,.14)`, chữ trắng + số `tabular-nums`, chú thích mẫu gọn 1 dòng bên dưới (`SPEC_PENDING_PO: DEC-R4-02`).
  4. **Giải pháp Nhân lực Toàn diện (B2B):** Carousel/Grid dịch vụ dùng directional bottom scrim sạch, tỷ lệ ảnh hợp lý hơn (`4:3` / `5:4`), CTA có arrow nudge `T1`. Thu gọn `.home-worker-strip` thành **1 dải B2C tách bạch** ngay bên dưới (nền `--md-surface-mist`, 3 cột ngang gọn 1 dòng + 2 nút `Tìm việc làm` / `Tuyển sinh`), giúp cắt **~750–900px** chiều cao thừa.
  5. **Video Thực địa (`HomeVideoGallery`):** Đồng bộ container `1280px`, chuẩn hóa transition `150ms → T1 (120ms)`.
  6. **Đối tác Tiêu biểu (`PartnersStrip`):** Rail tự chạy có nút Pause chuẩn pill `44px` (`aria-pressed`), thẻ logo viền mảnh `1px solid var(--md-rule)`.
  7. **Tin tức & Cẩm nang (`HomeEditorial`):** Đồng bộ container `1280px`, giữ `publishedSeq` không đè `leadArticle`.
  8. **Biểu mẫu B2B F01 (`#business-contact`) + Footer:** Đặt cột trái là **Tóm tắt Pháp nhân & Cam kết Tiếp nhận** (`MST: 2400877085`, 3 điểm tiếp nhận, Hotline `081 8919666`) + cột phải là **Form F01** đóng khung trắng `1px solid var(--md-rule)` chia rõ 2 nhóm trường trực quan.
- **AC đo được:**
  - `AC-PUB-14` (`IN_APPROVED_SDD`): Tổng chiều cao `/` `<= 6,200px` @1440px và `<= 7,900px` @390px; giữ đủ 8 khối + `home-intro` CMS Block 1; `0px` tràn ngang 7 viewport.
  - `AC-R4-HOME-01`: Mọi section canh thẳng 1 trục `1280px`; KPI không bị flash `1200+→0→1200+` lúc mount.
- **Mapping Wave / Owner:** **W1 (`UI-01`)** cho token/grid + **W2 (`UI-03`)** cho `Home.tsx` / `home-reference.css` (xếp sau CMS E).

---

### P0-3. Dịch vụ & Chi tiết Dịch vụ (`/services`, `/services/:slug` — `ServicesPages.tsx`, `ServiceShowcase.tsx`, `info.css`)

- **Hiện trạng & Vấn đề (`AUD-IMG-05, 06`):**
  - `/services`: 5 thẻ dịch vụ xếp lưới `3 + 2` để trống 1/3 góc dưới phải; lớp phủ đen đục `rgba(16,32,48,.58)` làm ảnh mờ xỉn; bảng so sánh 2 mô hình bị ép ngang trên mobile; dải số liệu cuối trang bị trống do `.motion-pending`.
  - `/services/:slug`: Dài `5,782px` (9–10 section), masthead phủ tối cắt chủ thể, modal tư vấn trùng lặp với form F01 cuối trang, truyền sai tên dịch vụ `'Cung ứng nhân lực'` (`App.tsx:122`).
- **Thiết kế Nâng cấp:**
  ```text
  [/services — ASYMMETRIC BENTO 2 + 3 GRID (1280px)]
  +-----------------------------------+  +-----------------------------------+
  | 01 · CỐT LÕI                      |  | 02 · CỐT LÕI                      |
  | Giới thiệu & cung ứng nhân lực    |  | Cho thuê lao động                 |
  | (Ảnh 16:10 sáng phía trên,        |  | (Ảnh 16:10 sáng phía trên,        |
  |  directional scrim đáy, CTA ↗)    |  |  directional scrim đáy, CTA ↗)    |
  +-----------------------------------+  +-----------------------------------+
  +---------------------+  +---------------------+  +---------------------+
  | 03 · Headhunt       |  | 04 · Tuyển sinh     |  | 05 · Setup & ERP    |
  | (4:3, scrim đáy)    |  | (4:3, scrim đáy)    |  | (4:3, scrim đáy)    |
  +---------------------+  +---------------------+  +---------------------+
  ```
  - **Bảng So sánh 2 Mô hình (`DEC-PUB-02 / OPT-02A`):** Desktop dùng bảng ngữ nghĩa sắc nét (header Navy `#10233d`, đường kẻ ngang mảnh); Mobile `<768px` tự chuyển sang **thẻ xếp cặp theo từng tiêu chí** (`0px` cuộn ngang).
  - **Chi tiết Dịch vụ (`/services/:slug`):** Chuyển masthead sang `PageMasthead` split-grid sáng `5fr/7fr` (giống `/education` `AUD-IMG-11` — bảo vệ ảnh thật & tăng contrast H1); chuẩn hóa đúng 1 luồng **F01 inline (`#service-inquiry`)** cuối 4 trang B2B, giữ nhánh `/services/college-admissions` dẫn về `/education?form=F05|F06#dang-ky`; đồng bộ `CNT-021..025`; sửa mặc định service `'Giới thiệu & cung ứng nhân lực'`.
- **AC đo được:** `AC-PUB-05..09` (`IN_APPROVED_SDD`) + `AC-R4-SVC-01` (bố cục 2+3 không còn ô trống hẫng trên `1024–1920px`, directional scrim giữ contrast chữ `>= 7:1`).
- **Mapping Wave / Owner:** **W2 — `UI-02`** (`ServicesPages.tsx`, `service-showcase.css`, `info.css`).

---

### P0-4. Việc làm, Chi tiết Việc làm & Việc đã lưu (`/jobs`, `/jobs/:slug`, `/saved-jobs` — `JobsPages.tsx`, `jobs.css`, `jobs-data.ts`)

- **Hiện trạng & Vấn đề (`AUD-IMG-07, 14`):**
  - Ảnh `"Gặp gỡ tại hội trường"` gắn lạc lõng trên masthead `/jobs`; nút `"Xem kết quả"` thừa vì lọc live; thiếu CTA trực tiếp trên `JobCard`; `employmentType`/`skillLevel` bị ẩn trên tin seed (`JobsPages.tsx:615-621`); thiếu nút Hotline trong `EmptyJobs`; thiếu gợi ý SĐT trong F03; không có toast khi lưu việc; `MD002`/`MD006` vẫn ghi `"Bắc Giang"` rời rạc.
- **Thiết kế Nâng cấp:**
  - **Masthead `/jobs`:** Bỏ kiểu dán ảnh góc phải lạc lõng; dùng `PageMasthead` minimal gọn hoặc split `5fr/7fr` hài hòa (đưa ảnh thực địa vào khung `4:3` đồng bộ ở khối *Đồng hành người lao động* với fix không bị `.motion-pending` trắng xóa).
  - **Thanh Tìm việc (Sticky-ready Filter Bar):** Khung trắng bo `12px`, viền `1px solid var(--md-rule)`, `--shadow-sm`; lọc nhanh theo 3 cột: *Từ khóa*, *Địa điểm (Bắc Ninh (Bắc Giang cũ), Thái Nguyên, Quảng Ninh...)*, *Nút Bộ lọc nâng cao* có badge đếm số filter đang bật; thanh chip đang chọn `>=44px` có trả focus xác định.
  - **Thẻ Việc làm (`JobCard` — Layout 3 vùng quét trong 2 giây):**
    - Trái: Mã `MD001` + `<Badge tone="success">Đang tuyển</Badge>` (hoặc `danger` nếu Đóng) + Tiêu đề H3 + KCN & Tỉnh.
    - Giữa: **Mức thu nhập in đậm `tabular-nums`** (`8–11 triệu/tháng`) + Chip hình thức & ca (`Toàn thời gian · Xoay ca`).
    - Phải: Nút **Lưu việc** (`44×44px`, có micro-pop + **Toast `T22`** góc dưới trái) + nút phụ **`Xem & Ứng tuyển ↗`** (`>=44px`).
  - **Chi tiết & F03 (`/jobs/:slug`):** Luôn hiển thị đủ `employmentType` & `skillLevel` (sửa bug `job.localized`); thêm `#f03-phone-hint` nối `aria-describedby`; thêm đường gọi nhanh **Hotline `081 8919666` / Zalo** trong modal F03 và `EmptyJobs`; đồng bộ banner đóng tuyển (`MD005`, `MD007`).
- **AC đo được:** `AC-PUB-10..14` (`IN_APPROVED_SDD`) + `AC-R4-JOB-01` (sửa bug ẩn `employmentType`/`skillLevel`, thêm CTA trực tiếp trên `JobCard`, Toast `T22` góc dưới trái không đụng `SupportTools`).
- **Mapping Wave / Owner:** **W2 — `UI-03`** (phối hợp `UI-06` / D+F trên `jobs-data.ts`).

---

### P0-5. Giới thiệu (`/about-us` — `AboutPage.tsx`, `about-reference.css`, `info.css`)

- **Hiện trạng & Vấn đề (`AUD-IMG-08`):**
  - Trang dài `8,669px`; tiêu đề là `"Về Minh Đức"` (chưa thống nhất `"Về Minh Đức Vina"`); `ChapterNav` thiếu `#leadership`; 6 section giữa bị trắng xóa trong full-page capture do `.motion-pending`; `AboutTeam` ẩn mô tả 2 câu trong Modal; có 2 auto-rail riêng biệt.
- **Thiết kế Nâng cấp:**
  - **Masthead `/about-us`:** Tiêu đề `"Về Minh Đức Vina"`; scrim đáy `<= 34%` chiều cao ảnh bảo vệ rõ khuôn mặt tập thể (`AC-PUB-21`); breadcrumb tích hợp trong masthead.
  - **`ChapterNav` (Sticky pill rail):** Bổ sung đủ neo `#leadership` ("Ban lãnh đạo") bên cạnh 4 neo gốc (`#profile`, `#history`, `#partners`, `#achievements`) — giữ nguyên menu Header 7 nhóm / 14 mục con; `Escape` trên mobile đóng menu và trả focus.
  - **Khối `#leadership` & `AboutTeam`:** 4 thẻ lãnh đạo khung `4:5` (`object-position: 50% 20%`), bóng đổ không bị `overflow: clip` cắt cụt; hiển thị mô tả vai trò trực tiếp trên thẻ đội ngũ thay vì ép mở Modal (`SPEC_PENDING_PO: DEC-R4-04`).
  - **Tối ưu chiều cao:** Rút gọn khoảng đệm thừa để đưa `/about-us` từ `8,669px` xuống `<= 6,500px` @1440px.
- **AC đo được:** `AC-PUB-21`, `AC-PUB-23` (`IN_APPROVED_SDD`) + `0` section bị cắt shadow hoặc ẩn khi focus.
- **Mapping Wave / Owner:** **W2 — `UI-05`**.

---

### P0-6. Liên hệ & Đặt lịch Tư vấn (`/contact`, `/consultation` — `Contact.tsx`, `Consultation.tsx`, `contact-reference.css`)

- **Hiện trạng & Vấn đề (`AUD-IMG-09, 10`):**
  - Ảnh `contact-team.webp` (dọc `3:4`) dùng qua `::after` bị cắt mất bảng hiệu (`1440px`) và cắt ngang trán nhân sự (`390px`).
  - Chưa có chú thích trung thực cho `"Cty TNHH MD668 VINA"` trên Google Maps Phúc Long.
  - `Contact.tsx:138` thiếu `role="alert"` trên lỗi inline; `/consultation` mất dữ liệu `date`/`time` và khóa ở `F02`.
- **Thiết kế Nâng cấp:**
  - **Masthead `/contact` (`DEC-PUB-05 / AC-PUB-20`):** Tiêu đề `"Liên hệ Minh Đức Vina"`; chuyển sang `PageMasthead` split-card với thẻ **`<img>` thực có `alt`**, gỡ hoàn toàn `::after` (`backgroundImage: none`), tỷ lệ `4:3` bảo toàn trọn vẹn bảng hiệu & khuôn mặt trên mọi viewport `320–1920px`.
  - **Cột Thông tin & Bản đồ:** Hiển thị chú thích trung thực ngay dưới địa chỉ Phúc Long (*"Điểm tiếp nhận trên Google Maps hiện hiển thị tên Cty TNHH MD668 VINA — thuộc Công ty TNHH Nhân lực Minh Đức Vina, MST: 2400877085"*); đánh dấu active card khi chọn tab bản đồ; cả 7 liên kết bản đồ/chỉ đường đạt `min-height: 44px`.
  - **Biểu mẫu F01/F02 & `/consultation`:** Bổ sung `role="alert"` cho mọi lỗi field; giữ nguyên `createDemoSubmission` & URL biên nhận `/admin-demo?type=F02&id=DEMO-xxxx` (`AC-CMS-11`); cho phép `/consultation` gắn thông tin ngày/giờ vào ghi chú payload và cho phép chọn nhu cầu B2B (F01) hoặc Chung (F02).
- **AC đo được:** `AC-PUB-20`, `AC-CMS-11` (`IN_APPROVED_SDD`).
- **Mapping Wave / Owner:** **W2 — `UI-05`**.

---

## PHẦN 2 — TOÀN BỘ CÁC ROUTE & TRẠNG THÁI CÒN LẠI

| Route | Phát hiện hiện trạng | Thiết kế Nâng cấp & Wireframe Intent | AC & Phân loại | Wave / Owner |
|---|---|---|---|---|
| **`/education`, `/education/:slug`** | Split masthead đã đẹp (`AUD-IMG-11`), nhưng lặp nhãn minh họa 4 lần; chương trình đóng không khóa form/CTA; F05 thiếu check `canSubmitForm`; active nav gạch nhầm "Dịch vụ"; link `"Từ xa"` chỉ rộng `40px`. | Giữ nguyên split masthead đẹp làm chuẩn mẫu; gộp 4 cảnh báo thành **01 Banner ngữ cảnh duy nhất** (`CNT-030`); chương trình đóng hiển thị `<Badge tone="danger">Tạm đóng đăng ký</Badge>` + hộp cảnh báo `role="alert"` kèm nút 1 chạm chuyển sang F05 bảo toàn nháp (`DEC-PUB-04`); sửa padding link `"Từ xa"` `>=44px`; xử lý active nav (`DEC-R4-05`). | `AC-PUB-15..19` (`IN_APPROVED_SDD`) | **W2 — `UI-04`** |
| **`/news`, `/news/:slug`, `/events`, `/events/:slug`** | Phân trang chỉ 3 bài/trang; `.ed-reader-table` thiếu scroll wrapper; `.ed-feature-pause` cần kiểm i18n 5 locale; `PolicyPage` không dùng `PageMasthead`; empty state là `<p>` trần. | Giữ layout biên tập `1280px` (prose `760px`), bọc `.ed-reader-table` trong `DataTable` scroll wrapper; nâng cấp empty state thành card có nút quay lại tất cả bài viết; chuyển `PolicyPage` sang `PageMasthead` minimal; giữ `publishedSeq` không đè `leadArticle`. | `AC-PUB-22` (`IN_APPROVED_SDD`) | **W2 — `UI-05`** (không đụng `EditorialPages.tsx` ngoài scope đã duyệt nếu chưa có receipt UI-06) |
| **`/careers`** | 4 carousel xếp chồng gây mệt (`5,491px`); tiêu đề `"Gia nhập đội ngũ Minh Đức"`; hardcode `MD007`/`MD008`. | Chuẩn hóa tiêu đề `"Gia nhập đội ngũ Minh Đức Vina"`; gộp nhịp dọc gọn hơn (chuyển 1–2 khối tĩnh sang lưới 3 cột sạch thay vì 4 carousel liên tiếp — `SPEC_PENDING_PO`); đồng bộ badge & nút pause rail. | `AC-PUB-13`, `AC-PUB-23` | **W2 — `UI-03` / `UI-05`** |
| **`/partners`, `/testimonials`** | Layout sạch nhưng card đối tác thiếu hairline consistency với Home. | Đồng bộ thẻ đối tác dùng token `--md-rule` & `--shadow-sm` thống nhất với `PartnersStrip`. | `AC-PUB-23` | **W2 — `UI-05`** |
| **`404` (`*`) & Resource 404** | **Lỗi nặng (`AUD-IMG-12`):** Còn dùng legacy `.page-hero` tối; breadcrumb `"Trang chủ"` contrast `1.1:1`; lặp `"404"` 2 lần; link `"Tìm việc làm"` chỉ cao `20px`. | Chuyển 100% sang `PageMasthead` minimal sáng (`AC-PUB-24`); xóa lặp `"404"`; giữ đúng 1 `<h1>`; 2 nút khôi phục `"Về trang chủ"` (`primary`, `>=48px`) + `"Tìm việc làm"` (`secondary`, `>=48px`) + lối tắt mở Tìm kiếm. | `AC-PUB-24` (`IN_APPROVED_SDD`) | **W2 — `UI-05`** |
| **`/admin-demo/` (CMS Demo — `#46`)** | Nền tảng sidebar Navy `#10233d` rất khớp Hướng A (`AUD-IMG-13`), nhưng nút thô chưa dùng shared Button, thiếu badge semantic, không có toast khi lưu/đổi trạng thái Lead, bảng `min-width: 730px` trên mobile. | Dùng chung **Design Tokens Hướng A** (`brand-colors.css`); chuẩn hóa topbar header với `<Badge tone="info">ADMIN mô phỏng · VI</Badge>`, nút `Xem website mẫu` (`secondary`) và `Khôi phục mẫu` (`ghost/danger`); dùng `<Toast>` cho thao tác lưu/publish/CSV; liên kết ngược `linkId` từ Lead về trang Public. **Giữ nguyên 100% hành vi in-memory DEMO & 16 AC CMS.** | `SPEC_PENDING_PO` (đồng bộ với Issue `#46`) | **CMS UX Track (`#46`)** |
| **Global States (Loading / Image Error / SupportTools)** | `LoadingRoute` trơ 1 dòng chữ; nút chat nổi đè nội dung mobile `390px`. | Thêm khung skeleton giữ chiều cao tối thiểu `60vh` cho `LoadingRoute`; ảnh lỗi giữ `aspect-ratio` trên nền `--md-surface-mist` (`AC-PUB-24`); đặt `SupportTools` gọn hơn ở mobile (`bottom: 16px; right: 12px`, thêm `padding-bottom: 72px` ở cuối trang để không bao giờ che CTA/Footer). | `AC-PUB-24`, `AC-PUB-25` | **W1 (`UI-01`)** |
