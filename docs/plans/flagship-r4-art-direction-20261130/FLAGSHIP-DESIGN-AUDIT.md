# FLAGSHIP-DESIGN-AUDIT — Kiểm định Toàn diện Website Minh Đức Vina (Preview Baseline)

- **Tài liệu:** `FLAGSHIP-DESIGN-AUDIT.md` · **Workstream:** Task R4 (Phase 1 — Full Website Audit)
- **Mục tiêu kiểm định:** Preview Cloudflare Workers `https://64a3562e-webminhduc.keybinhoainam.workers.dev/` (đối chiếu nguồn `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` / `preview@24d8db82fb2331f7f1639c14121d9e4ce6246340`, Live `https://kenbinhoainam.github.io/WebMinhDuc/`).
- **Phương pháp & Công cụ thực chạy:**
  - Tự động hóa trình duyệt thực tế bằng **Playwright + Google Chrome 158.0.8127.36 (headless)** trên **102 tổ hợp route × viewport** phủ đủ **7 kích thước** (`320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`), 18 routes công khai + `/admin-demo/` và 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`).
  - Kiểm tra trực quan bằng mắt trên **14 ảnh chụp thực tế** (desktop/mobile, hero playing, hero end-card, submenu hover, scrolled header, 404, Admin Demo, JA mobile).
  - Phản biện mã nguồn độc lập bởi 4 chuyên gia: **Visual & Brand Critic**, **UI/UX Architect Critic**, **Interaction & Motion Critic**, **Accessibility & Responsive Critic**.

---

## 1. Tóm tắt Số liệu Đo thực tế trên Preview (102 lượt kiểm tra)

| Chỉ số đo thực tế trên Preview | Kết quả | Đánh giá |
|---|---|---|
| Tổng số lượt kiểm tra tự động (Route × Viewport) | **102 / 102 PASS (HTTP 200)** | Ổn định hạ tầng Cloudflare root mount |
| Lỗi tràn ngang (`scrollWidth > clientWidth`) | **0 / 102** (`0px` tràn ngang) | Tốt về kỹ thuật chống tràn ngang |
| Ảnh vỡ (`naturalWidth === 0`) / Lỗi Console / PageError | **0 / 102** | Không vỡ runtime; tuy nhiên còn 22 entry HR2B chết trong `media-manifest.json` |
| Nhảy cấp tiêu đề (`h1 → h3`) | **0 / 102** (mỗi route có đúng 1 `<h1>`) | Cấu trúc landmark tốt |
| Chiều cao Trang chủ `/` @ `1440×900` / `390×844` | **`6,934px`** @1440 · **`8,804px`** @390 · **`8,957px`** @320 | **FAIL mục tiêu SDD** (`<= 6,200px` @1440 / `<= 7,900px` @390 — dư +734px / +904px) |
| Chiều cao `/about-us` @ `1440×900` | **`8,669px`** (EN: `8,640px`) | Quá dài; nhiều section bị trắng trống khi full-page do `.motion-pending` |
| FCP đo tại lab (headless Chrome 1440px) | `148ms` (`/admin-demo/`) – `408ms` (`/`) | Tốt ở điều kiện lab (chưa đo thực tế mạng di động 4G) |
| Lỗi Touch Target `< 44×44px` trên Mobile `320/390px` | **6 ca trên 4 route** (`/nonexistent-404-test`: `57×20`, `240×20`; `/education`: `40×44`; `/ja/jobs`: `42×44`; `/en/about-us`: `38×44`) | **FAIL** trên trang `404` và breadcrumb/anchor ngắn |
| Số `@media` breakpoint khác nhau trong CSS | **34 width + 4 height + 1 container query** | **Nghiêm trọng** — phân mảnh cascade, xung đột `1024px`, `600px`, `640px`, `1000px` |
| Lỗi tương phản WCAG 1.4.3 (`< 4.5:1`) | **6 nhóm lỗi xác nhận** (`1.1:1` trên 404 breadcrumb, `2.85:1`, `3.04:1`, `3.28:1`, `4.14:1`, `4.48:1`) | **FAIL** cần sửa bắt buộc |

### Bảng Telemetry 7 Viewport — Trang chủ `/` (Đo trực tiếp trên Preview)

| Viewport | `scrollWidth` / `clientWidth` | `overflowPx` | `scrollHeight` | `headerHeight` | `heroHeight` | Desktop Nav (`display`) | Ghi nhận trực quan |
|---|---|---|---|---|---|---|---|
| `320×740` | `320 / 320` | `0px` | `8,957px` | `72px` | `621px` | `none` | Header chật, ẩn `.header-saved` (`styles.css:5`) |
| `390×844` | `390 / 390` | `0px` | `8,804px` | `72px` | `612px` | `none` | Vượt ngưỡng `7,900px` (+904px); nút chat nổi che chữ góc dưới phải |
| `768×1024` | `768 / 768` | `0px` | `7,231px` | `80px` | `699px` | `none` | Xung đột `styles.css:4` (`max-width:800px`) vs `sprint-navigation.css:47` |
| `1024×768` | `1024 / 1024` | `0px` | `5,702px` | `80px` | `403px` | `none` | Laptop 1024px bị ép dùng drawer; hero landscape bị nén thấp (`403px`) |
| `1280×800` | `1280 / 1280` | `0px` | `6,488px` | `80px` | `752px` | `block` | 7 mục menu ngang VI/EN bắt đầu sít ở `1280px` |
| `1440×900` | `1440 / 1440` | `0px` | `6,934px` | `80px` | `846px` | `block` | Vượt ngưỡng `6,200px` (+734px); logo chìm khi sang màn kết sáng |
| `1920×1080` | `1920 / 1920` | `0px` | `7,245px` | `80px` | `1,015px` | `block` | 5 trục container lệch nhau rõ rệt (`1680 / 1440 / 1320 / 1280 / 1240 / 1200px`) |

---

## 2. Phân tích Chuyên sâu theo 19 Hạng mục Kiểm định

### 1. Visual Identity (Nhận diện Thương hiệu)
- **Phát hiện thực tế:**
  - *Bằng chứng ảnh `home_endcard_1440px.png`:* Khi video dừng/kết thúc và chuyển sang màn kết sáng, nền trắng phía sau logo `.brand` biến mất (`sprint-navigation.css:65-67`), khiến chữ `"MINH ĐỨC"` màu xanh đậm nằm trực tiếp lên khung cửa kính tối góc trên trái — **gần như mất khả năng nhận diện**.
  - *Bằng chứng ảnh `home_fold_1440px.png`:* Ở giây `00:00`, có **3 logo Minh Đức** xuất hiện cùng lúc trong phần trên màn hình (pill logo header + watermark góc trái video + biển tường trong video).
  - *Bằng chứng mã:* `--md-surface-dark: #12263f` (`brand-colors.css:13`) hoàn toàn **không được dùng** trên giao diện Public; toàn bộ trang lặp lại 3 sắc trắng/xanh pastel (`#fff`, `#f6faff`, `#eaf4ff`), tạo cảm giác SaaS/AI đại trà.
  - *Tên thương hiệu không nhất quán:* Tiêu đề `/about-us` là `"Về Minh Đức"`, `/contact` là `"Liên hệ Minh Đức"`, `/careers` là `"Gia nhập đội ngũ Minh Đức"`, trong khi Footer và pháp nhân dùng `"Minh Đức Vina"`.

### 2. Typography (Hệ thống Chữ)
- `Inter` + `Roboto` (`brand-type.css:38-39`) gần như trùng tính cách, thiếu thẩm quyền biên tập B2B.
- 3 tầng override `font-size` gốc (`15px` ở `styles.css:1` → `16px` ở `reference-base.css:3` → `16px` ở `page-system-v18.css:2`) và 5 trọng số display không nhất quán (`650`, `680`, `700`, `740`, `750`).
- Chữ siêu nhỏ `9px–11px` còn tồn tại trong `styles.css:1,5` và `info.css:2,4` (`.eyebrow`, `.breadcrumb`, `.demo-note`, `.form-disclaimer`), gây mờ nét chữ Hán/Nhật/Hàn.
- `max-width: 20ch` trên `h1` (`page-system-v18.css:12`) nén tiêu đề CJK (`zh-Hans`, `ko`, `ja`) xuống còn ~10–11 ký tự/dòng.

### 3. Grid & Alignment (Lưới & Căn lề)
- **5 trục bề rộng xung đột trên cùng một website:** Header `1680px` (`sprint-navigation.css:19`) · Hero intro `1600px` (`hero-media.css:44`) · Home sections `1320px` (`home-reference.css:1`) · Home News `1280px` (`home-editorial.css:7`) · Masthead & Footer `1240px` (`page-system-v18.css:5`, `footer-reference.css:2`) · `.container` `1200px` (`reference-base.css:33`).
- *Bằng chứng ảnh `services_1440px.png`:* Grid 5 dịch vụ xếp `3 + 2`, để lại một khoảng trống **1/3 màn hình bị hẫng** ở góc dưới phải.

### 4. Spacing (Khoảng cách)
- `brand-colors.css:31-32` chỉ có **2 token spacing** (`--md-space-control: 8px`, `--md-space-group: 16px`), không có thang khoảng cách section/card/stack chuẩn.
- Nhịp dọc Trang chủ quá dài (`6,934px` @1440; `8,804px` @390) do `.home-worker-strip` nhồi thêm 3 thẻ dài bên trong section Giải pháp.

### 5. Layout Density (Mật độ Bố cục)
- `/services/:slug` (`services_labor-supply`: `5,782px`) xếp tới **9–10 section liên tiếp**, lặp lại cả Partners + Testimonial + Explore Services + Form F01 dài 11 trường.
- `/about-us` dài `8,669px`, chứa tới 2 thanh auto-rail riêng biệt (`HistorySection` và `AboutMilestones`) và vẫn giấu mô tả đội ngũ trong `Modal`.
- `/careers` (`5,491px`) xếp **4 carousel riêng biệt** trên một trang (`CareersSections.tsx:223-247`), gây mệt mỏi khi quét thông tin.

### 6. Visual Hierarchy (Thứ bậc Thị giác)
- *Bằng chứng ảnh `education_1440px.png` vs `services_labor-supply_1440px.png`:* Masthead tách cột sáng (`5fr / 7fr`) của `/education` rõ ràng và sang trọng vượt trội so với masthead phủ tối toàn khung của `/services/labor-supply`.
- Trên `/jobs` (`jobs_1440px.png`), bức ảnh `"Gặp gỡ tại hội trường"` dính dải caption đen ở góc phải trông như "dán ảnh PowerPoint" lên nền sáng.

### 7. Color (Màu sắc)
- Phát hiện **15+ mã xanh hardcode ngoài token** (`#101d34`, `#0d1d35`, `#20478f`, `#173b6c`, `#183b62`, `#244962`, `#173861`...) và **5 mã đỏ ngoài token** (`#d92129`, `#c92132`, `#a32130`, `#ac2633`, `#b20000`).
- Thiếu hoàn toàn nhóm **Semantic Color Tokens** (`success`, `warning`, `danger`, `info`).

### 8. Contrast (Tương phản)
- **FAIL nghiêm trọng (`~1.1:1`) — Bằng chứng ảnh `nonexistent-404-test_1440px.png`:** Liên kết `"Trang chủ"` trong breadcrumb trên banner 404 tối có màu xanh navy đậm (`#183653`) trên nền xám đen (`#262626`), gần như tàng hình!
- **FAIL `2.85:1`:** `.drawer-nav .nav-number` & icon (`#999` trên `#fff`, `styles.css:1`).
- **FAIL `3.04:1`:** `.cta-inner p` (`#fff9` trên `#bd1e2d`, `styles.css:1`).
- **FAIL `3.28:1`:** `.info-history-track button` (`#888` trên `#f6f6f6`, `info.css:2`).
- **FAIL `4.14:1` / `4.48:1`:** Nhóm chữ phụ `#777` trong `styles.css:1` và `info.css:2`.
- **Rủi ro trên ảnh nền:** `.hero-brand-finish` (`#364f6a` trên nền sáng `#f3f8fdb3` qua vùng kính chói) và `.service-gallery-card` (phủ tối đục toàn thẻ làm mất chiều sâu ảnh).

### 9. Imagery (Hình ảnh)
- **Lỗi cắt ảnh nghiêm trọng — Bằng chứng ảnh `contact_390px.png` & `contact_1440px.png`:** Ảnh dọc `contact-team.webp` (`3000×4000`, tỷ lệ `3:4`) bị ép vào dải ngang `::after` trên `/contact`: bản `390px` **cắt ngang trán/đầu nhân sự**, bản `1440px` **cắt mất nửa trên bảng hiệu `MINH ĐỨC VINA`** và phủ sương trắng nhạt nhòa.
- Ảnh Home About (`recruitment-field.webp`, `3:4`) bị cắt tròn `border-radius: 50%` (`home-reference.css:19`).
- Ảnh 16:9 của 5 dịch vụ bị ép vào khung gần vuông `aspect-ratio: 1.03` (`service-showcase.css:30`), mất ~43% chiều ngang khung hình.
- **Tồn dư HR2B trong mã nguồn:** 22 entry HR2B trong `src/media-manifest.json`, 3 dead export (`uploads`, `assets`, `MEDIA`) trong `src/pages/info/data.ts` & `src/shared.tsx`, và 1 key `"Prototype · Hình ảnh tham chiếu từ HR2B"` trong `common.json:278-282`.

### 10. Iconography (Hệ thống Biểu tượng)
- Lucide icons dùng không đồng nhất kích thước (`17/18/20/22px`) và `stroke-width` (chỉ có `service-showcase.css:62` đặt `1.65`). Thẻ công nhân thả icon trần không khung, còn thẻ dịch vụ dùng khung kính mờ. Một số icon trang trí trong `Header.tsx` & `shared.tsx` thiếu `aria-hidden="true"`.

### 11. Navigation (Điều hướng)
- **Lỗi mâu thuẫn IA/Active state (`navigation.ts:39, 48-49` — Bằng chứng ảnh `education_1440px.png`):** Người dùng bấm **Việc làm → Tuyển sinh** (`/education`), nhưng thanh header lại gạch đỏ mục **Dịch vụ**!
- Laptop `1024–1279px` bị ẩn menu ngang, phải dùng hamburger drawer.
- `SearchPanel` (`Header.tsx:76-142`) trả danh sách phẳng không phân nhóm, không giới hạn số kết quả và không hỗ trợ phím mũi tên Lên/Xuống.
- Trên mobile `<=575px`, `styles.css:5` ẩn `.header-saved` (`display:none`).

### 12. CTA (Kêu gọi Hành động)
- `.btn-secondary` có **4 hình dáng khác nhau** tùy file CSS (`styles.css`, `reference-base.css`, `hero-media.css`, `home-reference.css`).
- Trên `JobCard` (`jobs_1440px.png`) thiếu CTA trực tiếp `"Xem & Ứng tuyển"`, buộc người dùng đoán việc click vào tiêu đề.
- `/contact` (`contact_1440px.png`) mặc định mở tab `"Liên hệ chung"` (F02) thay vì ưu tiên B2B F01 hoặc làm rõ 2 lựa chọn ngay đầu biểu mẫu.

### 13. Content Rhythm (Nhịp điệu Nội dung)
- Home (`Home.tsx:64-91`) trộn khối B2C công nhân (`home-worker-strip`) vào giữa section B2B `"Giải pháp nhân lực toàn diện"`.
- `/education` lặp cảnh báo minh họa tới **4 lần** cộng `(minh họa)` trong từng `<option>` và nút `"Mô phỏng gửi..."`.
- Bản đồ Google Maps Phúc Long (`contact_1440px.png`) hiển thị `"Cty TNHH MD668 VINA"` nhưng **chưa có dòng chú thích trung thực** ngay bên dưới địa chỉ Phúc Long theo quyết định PO.

### 14. Micro-interactions (Vi tương tác)
- `.btn:active` dùng `box-shadow: inset 0 0 0 2px currentColor` (`styles.css:36`) thô và cứng; mũi tên CTA trong `ButtonLink` không có phản hồi dịch chuyển khi hover.
- Bấm nút Lưu việc (`.job-save`) **không có toast xác nhận** hay thông báo `aria-live="polite"`.
- Đường gạch chân đỏ `.desktop-nav-heading > a::after` (`sprint-navigation.css:78-82`) và `.support-panel` (`SupportTools.css:3`) bật/tắt đột ngột không có transition.

### 15. Motion (Chuyển động)
- **2 lỗi vượt trần T4 (`>320ms`):** `info.css:2` dùng `.45s` (`450ms`) và `.4s` (`400ms`).
- **7 lỗi lệch thang T0–T4:** `150ms`, `160ms`, `200ms`, `260ms`, `300ms` và delay `140ms` ngoài bậc `40/80/120ms`.
- **Lỗi hiển thị nghiêm trọng trên trang dài — Bằng chứng ảnh `about-us_1440px.png`, `services_1440px.png`, `jobs_1440px.png`:** `[data-reveal].motion-pending { opacity: 0 }` khiến toàn bộ phần tử ngoài viewport hiện tại trắng xóa khi chụp toàn trang/in/cuộn nhanh; đồng thời `[data-reveal-frame].motion-visible { overflow: clip }` (`motion.css:18`) cắt cụt bóng đổ card sau khi đã reveal xong!
- `AnimatedNumberGroup` (`motion.tsx:189,287`) có 1-frame flash `1200+ → 0+ → 1200+` khi nằm trong viewport lúc mount.
- Dừng video Hero (`data-stage="paused"`) bị cắt cứng sang màn kết không có fade T2.

### 16. Loading (Trạng thái Tải)
- `LoadingRoute()` (`App.tsx:92-94`) và `SavedJobsPage` (`JobsPages.tsx:274`) chỉ là dòng chữ đơn điệu, chưa có skeleton giữ chiều cao khung (dễ gây layout shift khi đổi lazy route).
- Google Maps `<iframe>` trên `/contact` không có skeleton tải.

### 17. Empty / Error / Success / Closed States (Trạng thái Biên)
- `Contact.tsx:138` thiếu `role="alert"` trên lỗi inline `<small className="field-error">`.
- `EducationDetailPage` (`Education.tsx:277, 286`) cho chương trình đã đóng vẫn để nguyên CTA & form mở, và `F05` bỏ sót kiểm tra `canSubmitForm` (`Education.tsx:188`).
- `EmptyJobs` thiếu nút Hotline `081 8919666` bên cạnh `"Xóa bộ lọc"`; `NewsPage` / `EventsPage` empty state chỉ là 1 thẻ `<p>` trơ; `ProgramDirectory` không có empty state.
- Có tới **4 kiểu giao diện biên nhận (Receipt)** khác nhau giữa `Contact`, `Jobs`, `Education`, `Consultation`.
- Trang `404` (`nonexistent-404-test_1440px.png`) là nơi duy nhất còn dùng legacy `PageHero`, lặp `"404"` 2 lần.

### 18. Accessibility (Khả năng Tiếp cận)
- **FAIL WCAG 2.4.7:** `.site-search input { outline: none }` (`styles.css:1`) xóa hoàn toàn vòng focus khi gõ tìm kiếm; `.modal-panel { outline: none }` ẩn focus khung hộp thoại.
- **Focus ring không nhất quán:** 6 kiểu outline khác nhau (`3px --md-focus`, `2px currentColor`, `2px #a32130`, `3px #1b5d9e`, `2px --md-blue`, `3px #245c91`).
- Mở Search từ Mobile Drawer (`Header.tsx:582-586`) gây race condition gỡ `inert` và mất vị trí trả focus về `.menu-button`.
- `Header.tsx:447` mở submenu ngay khi `Tab` (`onFocus`) gây che nội dung phía dưới.
- `html[lang=ko]` dùng `overflow-wrap: anywhere` (`sprint-navigation.css:2`) làm ngắt từ tiếng Hàn giữa âm tiết (phải là `word-break: keep-all`).

### 19. Conversion (Chuyển đổi B2B & B2C)
- **Lỗi âm thầm mất dịch vụ mặc định F01 (`App.tsx:122, 157` vs `Contact.tsx:29`):** Nút tư vấn truyền `'Cung ứng nhân lực'` không khớp giá trị option `'Giới thiệu & cung ứng nhân lực'`.
- **Lỗi mất dữ liệu đặt lịch (`Consultation.tsx:109`):** Chọn ngày/giờ trên `/consultation` nhưng không truyền vào payload `demo-submissions`, và khóa cứng ở `F02` khiến khách B2B không đặt lịch tư vấn F01 được.
- **Lỗi mất metadata việc làm (`JobsPages.tsx:615-621`):** `employmentType` và `skillLevel` chỉ hiện khi `job.localized` có giá trị, vô tình ẩn trên các tin seed mặc định.
- **Lỗi nút chat nổi che nội dung mobile (`contact_390px.png`, `home_fold_390px.png`, `ja_jobs_390px.png`):** Nút đỏ góc phải dưới đè lên chữ địa chỉ/thẻ việc trên màn hình 390px.

---

## 3. Danh mục Bằng chứng Ảnh chụp Thực tế đã Kiểm tra

Tất cả ảnh được chụp trực tiếp trên Preview (`https://64a3562e-webminhduc.keybinhoainam.workers.dev/`) ngày `2026-11-30` bằng Playwright + Chrome 158:

| Mã bằng chứng | Route & Viewport | Phát hiện trực quan chính được xác nhận |
|---|---|---|
| `AUD-IMG-01` | `/` · `1440×900` (Playing) | 3 logo cạnh tranh đầu trang; thanh hero-intro gọn nhưng tách rời 1600px vs 1320px bên dưới |
| `AUD-IMG-02` | `/` · `1440×900` (Submenu Hover) | Submenu `"Giới thiệu"` thả xuống sát vùng trung tâm; cần safe-zone `>=324px` trên màn kết |
| `AUD-IMG-03` | `/` · `1440×900` (End-card) | **Lỗi nghiêm trọng:** Pill trắng sau logo biến mất, chữ `"MINH ĐỨC"` chìm vào khung cửa kính tối; thiếu top-veil cho header |
| `AUD-IMG-04` | `/` · `390×844` (Mobile Fold) | Bố cục hero mobile tốt (`612px`), nhưng tổng trang `8,804px` quá dài và nút chat nổi đè chữ góc dưới phải |
| `AUD-IMG-05` | `/services` · `1440×900` | Grid 5 dịch vụ bị hẫng `3+2`; màng phủ tối đục trên ảnh; khối chỉ số cuối trang trắng trống do `.motion-pending` |
| `AUD-IMG-06` | `/services/labor-supply` · `1440×900` | Full-bleed masthead tối che mất chủ thể; trang dài `5,782px` (9–10 section) |
| `AUD-IMG-07` | `/jobs` · `1440×900` | Ảnh `"Gặp gỡ tại hội trường"` lạc lõng ở masthead; khung ảnh khối Đồng hành bị trắng trống do `.motion-pending`; thiếu nút Apply trên card |
| `AUD-IMG-08` | `/about-us` · `1440×900` | Tổng cao `8,669px`; 6 khối giữa trang trắng xóa trong full-page capture vì `.motion-pending { opacity: 0 }` |
| `AUD-IMG-09` | `/contact` · `1440×900` | Ảnh `::after` cắt mất nửa trên bảng hiệu `MINH ĐỨC VINA`; Maps hiện `"Cty TNHH MD668 VINA"` chưa có chú thích; form mặc định F02 |
| `AUD-IMG-10` | `/contact` · `390×844` | **Lỗi cắt ảnh nghiêm trọng:** Dải ảnh bị ép mảnh cắt ngang trán/đầu nhân sự; nút chat nổi đè lên khối địa chỉ |
| `AUD-IMG-11` | `/education` · `1440×900` | Split masthead `5fr/7fr` rất sạch & đáng nhân rộng; nhưng nav gạch đỏ nhầm mục **"Dịch vụ"** thay vì **"Việc làm"** |
| `AUD-IMG-12` | `/nonexistent-404-test` · `1440×900` | Legacy `.page-hero` tối; breadcrumb `"Trang chủ"` chìm (`~1.1:1`); lặp `"404"` 2 lần; link `"Tìm việc làm"` chỉ cao `20px` |
| `AUD-IMG-13` | `/admin-demo/` · `1440×900` | Sidebar Navy `#10233d` + nền sáng tạo sự đồng bộ tốt với Hướng A; cần chuẩn hóa button, badge trạng thái và icon |
| `AUD-IMG-14` | `/ja/jobs` · `390×844` | Tiếng Nhật không tràn ngang (`0px`), nhưng breadcrumb `"ホーム"` chỉ rộng `42px` (`<44px`) và nút chat nổi đè góc phải |
