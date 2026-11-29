# C2 — P2 Public SDD Candidate (`SPEC-PUB-01` → `SPEC-PUB-05`)

- **Mã tài liệu:** `MDV2-PUB-SDD-20261129-CANDIDATE`
- **Trạng thái:** **`CANDIDATE — CHỜ PO DUYỆT TỪNG MỤC`** *(không tự chuyển sang Approved; chưa lập kế hoạch code chi tiết hay sửa source app).*
- **Nhóm lập:** Group C (`Refs #24`).
- **Code nền đối chiếu:** R2 PR #19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`.
- **Nguồn phụ thuộc đã pin:** Group A (`f0e82782`), Group B (`ae3cf862`), Group H1 (`199658f9`), CMS Approved Spec v1.0.1 (`1ae65b1d`), CMS PO Approval & Plan (`87c28d3e`), CMS W1 Contract (`334cf974`).
- **Bảng wireframe minh họa kèm theo:** [WIREFRAME-BOARD-PUB-01-05.svg](WIREFRAME-BOARD-PUB-01-05.svg) *(sơ đồ vector có chú thích so sánh R2 vs Candidate; mọi chữ, dữ liệu và AC chính thức nằm trong bộ tài liệu Markdown này).*

---

## 0. Khung ràng buộc bất biến & Tập màn hình đại diện

### 0.1. Bất biến đã khóa (KHÔNG thay đổi trong `SPEC-PUB-01`–`05`)
1. **Pháp nhân & Nguồn:** Chỉ dùng **Công ty TNHH Nhân lực Minh Đức Vina** (`MST: 2400877085`, tên cũ `Công ty TNHH MD 668 VINA`, hotline `081 8919666`, email `vieclamminhduc2.vpv@gmail.com`). Không dùng `minhduccorp.com.vn`. Số liệu (`1.200+`, `80+`, `15+`, `95%`), 8 tin tuyển dụng (`MD001`–`MD008`), 3 chương trình tuyển sinh và 4 ảnh lãnh đạo tạm giữ đúng nhãn prototype/minh họa.
2. **Kiến trúc thông tin & Ngôn ngữ:** Menu đúng **2 cấp (7 nhóm chính / 14 mục con)**, desktop ngang mở bằng hover không mũi tên cạnh nhãn, mobile dùng drawer; `/education*` active tại **`Dịch vụ`**. Public **5 ngôn ngữ có quốc kỳ** (`vi`, `en`, `zh-Hans`, `ko`, `ja`); ADMIN chỉ tiếng Việt (`DEC-CMS-02`).
3. **Biểu mẫu & Privacy:** Giữ nguyên trường bắt buộc/tùy chọn, quy tắc tệp (`JPG/JPEG/PNG/PDF/DOC/DOCX`, tối đa 3 tệp, `5 MB/tệp`, `15 MB` tổng thập phân) và biên nhận trong bộ nhớ phiên của **F01–F06** (`LOCK-07`), không dùng `localStorage`/`sessionStorage` cho leads/CMS (`DEC-CMS-05`), giữ `noindex`.
4. **Chuyển động & Reveal hai chiều:** Mọi chuyển động nằm trong thang `T0–T4` (`0/120/180/240/320ms`, `ease-out`); bảo toàn cơ chế `RevealFrame` lặp hai chiều có ngưỡng chống nhấp nháy, bảo vệ phần tử đang tương tác/focus và tắt hoàn toàn dưới `prefers-reduced-motion: reduce`; giữ mọi rail tự chạy có nút Pause nhìn thấy (`>=44px`).
5. **Hàng rào CMS (Không chặn D/E/F/G):** Không sửa hợp đồng `CMS-P01`–`P06`, `DEC-CMS-01`–`11`, `src/cms-public.ts`, danh sách 15 slug bài viết, `MD001`–`MD008`, 3 slug tuyển sinh, 5 slug dịch vụ hay shell `/admin-demo`. Mọi đề xuất chạm tệp thuộc D/E/F chỉ được giao code **sau khi PO duyệt SPEC tương ứng và MASTER/D khóa thứ tự tích hợp sau CMS W2**.

### 0.2. Lý do chọn bộ 5 màn hình đại diện tối thiểu
5 SPEC dùng chung một hệ thống thiết kế (`16px` root, bảng màu xanh `#1b489d` / đỏ `#bd1e2d`, bo góc `8/12/16/999px`, chuyển động `T0–T4 <=320ms`) và phủ đủ 5 hành trình cốt lõi:
1. **Trang chủ (`/`)** → `SPEC-PUB-01` (cửa vào thương hiệu, video hero, điều hướng overlay).
2. **Dịch vụ B2B & F01 (`/services`, `/services/:slug`)** → `SPEC-PUB-02` (phễu chuyển đổi doanh nghiệp/FDI chính).
3. **Việc làm B2C & F03 (`/jobs`, `/jobs/:slug`, `/saved-jobs`, kèm nhịp nối từ `/`)** → `SPEC-PUB-03` (phễu tìm việc công nhân/tay nghề, cân bằng B2B/B2C & tương thích `home-intro` / `F04`).
4. **Tuyển sinh & F05/F06 (`/education`, `/education/:slug`)** → `SPEC-PUB-04` (phễu đào tạo & vỏ hiển thị khớp trực tiếp `DEC-CMS-11` / `AC-CMS-05`).
5. **Template nội dung & Tin cậy (`/about-us`, `/contact`, `/news`, `404`)** → `SPEC-PUB-05` (uy tín pháp nhân, ảnh thật, 5 locale, `publishedSeq` & chuẩn hóa token/motion).

---

## `SPEC-PUB-01` — Hero Màn kết, Header Overlay & Vùng an toàn Submenu trên Trang chủ (`/`)

- **ID & Trạng thái:** `SPEC-PUB-01` · **`CANDIDATE — PENDING PO APPROVAL`**
- **Phân loại thay đổi:** **Defect Fix (`FND-H1-02`)** + **PO Design Option tùy chọn (`OPT-01A/B`)**.
- **Quyết định PO liên quan:** `DEC-PUB-01`.

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** `IMP-01`, `DEC-UI-01`, Group H1 `FND-H1-02`, ảnh chụp `H1-hero-ended-1440x900.webp`, `H1-hero-ended-submenu-1440x900.webp`, `H1-hero-playing-1440x900.webp`, code `src/sprint-navigation.css#L58-68`, `src/hero-media.css#L29-42`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. Khi video kết thúc hoặc tạm dừng (`data-show-brand="true"`), CSS gỡ bỏ nền trắng phía sau `.brand`, khiến logo xanh đậm `"MINH ĐỨC"` nằm trực tiếp trên cột kính tối của ảnh nền `flagship-atrium.webp` → độ tương phản kém (`H1-hero-ended-1440x900.webp`).
  2. Khi mở hover submenu `"Dịch vụ"` (5 mục con cao `274px`, `y=62..336px`) ở trạng thái Hero Ended, bảng thả xuống che đè phần đỉnh của `.hero-finish-logo` (`top=267px`, chồng lấn `69px` tại `1440×900`, `H1-hero-ended-submenu-1440x900.webp`).
  3. Khi video đang phát ở desktop rộng (`>=1280px`), logo header nằm tại `x=54..136px` sát cạnh watermark `"MINH ĐỨC"` nướng sẵn trong video (`x≈140px`).
- **Tác động hành trình:** `/` là cửa vào đầu tiên của cả khách hàng FDI (B2B) và người lao động (B2C). Logo chìm hoặc bị menu che trực tiếp làm giảm cảm nhận flagship ở màn hình đầu tiên.

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng từ R2 (KHÔNG phá vỡ):**
  - Video gốc `132,13s` tự phát tắt tiếng, không lặp (`loop: false`), tỷ lệ `16:9` nguyên khung không cắt cảnh (`object-fit: contain`), nền đặc `#0d1d35`–`#1b3a66` (đúng quy tắc v16).
  - Ngưỡng cuộn tạm dừng `>=80px`, 4 nút nhảy chương `44px` (`00:00`, `00:21`, `00:57`, `01:09`) có guard `loadedmetadata`.
  - Màn kết thương hiệu nền kiến trúc AI sáng `flagship-atrium.webp` (không hộp kính kín), logo gốc tách nền, slogan **`"Kết nối việc làm - kiến tạo tương lai"`** và đúng 2 CTA (`Gửi nhu cầu nhân lực`, `Tìm việc`), phát lại theo thao tác người dùng.
  - Header desktop trong suốt trên hero, chuyển kính sáng khi cuộn; mobile/tablet (`<1280px` hoặc `pointer: coarse <=1400px`) giữ hàng header trắng riêng `72px`/`80px`.
- **Thay đổi chính xác (Defect Fix — đề xuất mặc định `OPT-01A`):**
  1. **Giữ tấm đệm sáng bán trong suốt nhất quán cho `.brand` trên Hero Ended (`data-show-brand="true"`):** Áp dụng `background: rgba(255,255,255,0.92); backdrop-filter: blur(8px); border: 1px solid rgba(23,56,97,0.12); border-radius: var(--md-radius-md, 12px); padding: 5px 11px; box-shadow: 0 2px 10px rgba(16,29,52,0.10);` cùng kích thước `104×60px` như trạng thái playing để tránh giật layout khi chuyển pha `playing → ended`.
  2. **Thêm dải sáng nền nhẹ (top veil) ở vùng header trên màn kết:** Thêm gradient mềm phía đỉnh `.hero-brand-finish::after` (`linear-gradient(to bottom, rgba(246,250,255,0.88) 0%, rgba(246,250,255,0.52) 110px, transparent 190px)`) giúp toàn bộ 7 nhãn chữ xanh đậm `#173861` đạt tương phản `>= 7:1` trên mọi độ sáng cửa kính mà không biến header thành thanh đặc cứng.
  3. **Tạo vùng an toàn chống đè submenu trên màn kết (`>=1280px`):**
     - Nén đệm dọc của `.desktop-subnav` (`padding: 8px`) và `.desktop-subnav a` (`min-height: 44px; padding: 8px 12px`, giữ đúng chuẩn chạm `44px`), thêm lớp nền kính mờ tách lớp (`backdrop-filter: blur(12px); box-shadow: 0 12px 32px rgba(18,38,63,0.16)`).
     - Điều chỉnh vùng đệm đỉnh trực tiếp trên **`.hero-brand-finish`** (`padding-top: clamp(148px, 16vh, 196px); padding-bottom: 84px;` tại `>=1440px`; và `padding-top: clamp(112px, 13vh, 148px)` tại `1280×800`) cùng thu gọn nhẹ `gap` trong `.hero-end-card` sao cho: tại **`1440×900` và `1920×1080`**, mép dưới `.desktop-subnav` `"Dịch vụ"` nằm hoàn toàn phía trên đỉnh `.hero-finish-logo` (`subnav.bottom <= heroFinishLogo.top`) đồng thời cả 2 CTA vẫn nằm trọn trong fold (`bottom <= innerHeight`); tại **`1280×800`** (màn thấp), ưu tiên giữ cả 2 CTA nằm trọn trong fold và `0px` chồng lấn lên `.hero-finish-slogan` và `.hero-actions`.
- **PO Option tách riêng (không bắt buộc):**
  - `OPT-01A` (Mặc định): Giữ video gốc + nền đặc xanh navy v16 (chỉ sửa contrast logo + top-veil + safe-zone submenu).
  - `OPT-01B` (Phụ thuộc nguồn media): Nếu PO cung cấp bản dựng video không có watermark góc trên trái, thay video để bỏ hẳn va chạm thị giác `x≈140px`.

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/` (đủ 5 locale `/`, `/en/`, `/zh/`, `/ko/`, `/ja/`).
- **Components & CSS dự kiến chạm khi triển khai:** `src/sprint-navigation.css`, `src/hero-media.css` (không cần sửa JSX trong `src/Header.tsx` hay `src/HomeHero.tsx` cho `OPT-01A`).
- **Nội dung/Media/Locale (từ Group B `DLT-08`, `COPY-CANDIDATE.md` `CNT-006`):** Giữ nguyên bản dịch 5 locale cho slogan, thông điệp phụ, 4 nhãn chương và 2 CTA; không thêm chuỗi mới cần dịch.

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy màn kết:** (1) Logo Minh Đức Vina (`134–180px`) → (2) Slogan `clamp(30px, 3.6vw, 56px)` (`font-weight: 700`, `#1b489d`, `line-height: 1.12`) → (3) Dòng phụ `clamp(16px, 1.3vw, 20px)` (`#364f6a`) → (4) Hai CTA ngang hàng (`Gửi nhu cầu nhân lực` nền đỏ `--md-red #bd1e2d` chữ trắng; `Tìm việc` nền trắng `#ffffffeb` viền xanh `#1b489d`).
- **Trạng thái tương tác & biên:**
  - `Loading (before video is-ready)`: Poster WebP (`minhduc-poster-1s.webp`) giữ trọn khung `16:9` trong `.hero-media`, `0` nhảy chiều cao (CLS = 0) khi video chuyển `.is-ready`.
  - `Playing` (`data-show-brand="false"`): Header scrim tối mềm, `.brand` có pill trắng `rgba(255,255,255,0.95)`, chữ trắng, 4 nút chương + 2 CTA nằm dưới khung `16:9` trên nền `#f5f8fc`.
  - `Paused / Ended` (`data-show-brand="true"`): Header trong suốt trên dải top-veil sáng, `.brand` giữ pill trắng `rgba(255,255,255,0.92)` không nhảy kích thước, chữ `#173861`, nút `Xem lại video` + `Bật/Tắt tiếng` góc dưới phải tránh launcher `SupportTools`.
  - `Scrolled` (`.is-scrolled`): Nền kính sáng `rgba(250,252,255,0.98)`, chữ `#183653`, `.brand` bỏ nền pill sạch.
  - `Submenu open` (`hover` hoặc `focus-within`): Bảng submenu rộng `min(340px, 90vw)`, bán kính `12px`, `z-index: 50`, đóng ngay bằng `Escape` và trả focus về trigger.
  - `No-JS / Reduced-data / Video error fallback`: Giữ hiển thị trực tiếp màn kết có logo + slogan + 2 CTA trên nền `#f2f7fc` không mất tương phản.

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **Breakpoints (`320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`):** `<1280px` giữ hàng header trắng tách riêng (`72px`/`80px`), màn kết tự giãn theo nội dung, 2 CTA xếp dọc `width: 100%` ở `<=520px`, `0px` tràn ngang; `>=1280px` giữ overlay + safe-zone.
- **Keyboard & Focus:** `Tab` qua logo → 7 mục chính (`Enter`/`Space`/`ArrowDown` mở submenu, `Escape` đóng) → Search/Saved/Locale → 2 CTA màn kết → Replay/Mute; `:focus-visible` `>=2px` tương phản cao.
- **200% Zoom & Reduced Motion:** Ở zoom `200%`, không cắt slogan hay che 2 CTA; khi `prefers-reduced-motion: reduce`, tắt hoàn toàn `@keyframes hero-space-settle` và `hero-brand-rise` (`0ms`, `T0`).

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-01` → `AC-PUB-04`)
- `AC-PUB-01`: Tương phản logo/chữ header trên màn kết (`1440×900`, `1920×1080`), không nhảy kích thước `104×60px`, bỏ pill khi `.is-scrolled`.
- `AC-PUB-02`: Submenu `"Dịch vụ"` ở `1440×900`/`1920×1080` thỏa `subnav.bottom <= heroFinishLogo.top` VÀ `0px` đè slogan/CTA; ở `1280×800` giữ `0px` đè slogan/CTA và 2 CTA trong fold; `Escape` đóng & trả focus.
- `AC-PUB-03`: Mobile/tablet (`320×740`, `390×844`, `768×1024`, `1024×768`) + zoom `200%` + 5 locale: `0px` tràn ngang, mọi nút `>=44×44px`.
- `AC-PUB-04`: Loading poster `16:9` ổn định, `prefers-reduced-motion: reduce` tắt animation (`0ms`), lỗi tải video không tạo khung đen chết mất CTA.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Quyết định PO
- **Phụ thuộc:** Không phụ thuộc nguồn bên ngoài (trừ `OPT-01B` video sạch).
- **Effort ước lượng:** `0.5–1 ngày` (chỉ CSS + Playwright rect/contrast regression).
- **Rủi ro hồi quy:** Thấp — kiểm tra kỹ chuyển pha `<1280px` và `.is-scrolled` không để khung nền thừa quanh logo.
- **Tác động CMS:** **Không chặn D/E/F/G.** Không sửa `Home.tsx`, `Header.tsx` (`SearchPanel`), hay `home-intro` block; đồng bộ `sprint-navigation.css` với **D** khi tích hợp.
- **Quyết định PO:** Chốt `DEC-PUB-01` (`OPT-01A` vs `OPT-01B`; xác nhận giữ nền đặc `16:9` theo v16).

---

## `SPEC-PUB-02` — Chuyển đổi Dịch vụ B2B: So sánh Mô hình trên Mobile (`/services`) & Thống nhất 1 Luồng F01 (`/services/:slug`)

- **ID & Trạng thái:** `SPEC-PUB-02` · **`CANDIDATE — PENDING PO APPROVAL`**
- **Phân loại thay đổi:** **UX Defect Fix (Mobile comparison `390px`)** + **Conversion Architecture Proposal (Unified F01, `DEC-UI-09`)** + **Copy Candidate (`CNT-021..025`)**.
- **Quyết định PO liên quan:** `DEC-PUB-02`.

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** `IMP-18`, `DEC-UI-09`, `FND-H1-05`, ảnh `H1-services-compare-390x844.webp` & `H1-services-compare-1440x900.webp`, log `h1-supplement.json` (`serviceDetailF01: {ctaButtons: 3, inlineForms: 1}`), Group B `COPY-CANDIDATE.md` (`CNT-021..025`), `src/pages/info/ServicesPages.tsx#L16-83,L205-228`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Trên `/services` (`390×844`):** Bảng so sánh 3 cột ép `min-width: 620px` trong hộp cuộn ngang tĩnh; ảnh chụp thực tế cho thấy caption bị cắt giữa chữ (`"...hai mô hình nhân lực ph"`), cột 2 cắt lửng và **toàn bộ cột 3 (`Cho thuê lao động`) bị khuất khỏi màn hình** không có chỉ báo cuộn.
  2. **Trên `/services/:slug` (4 dịch vụ B2B):** Trang đồng thời render nút mở **modal F01** ở đầu trang (`openContact`) và **biểu mẫu F01 inline đầy đủ** ở cuối trang (`<InfoContact/>`), tạo 2 luồng nhập nháp rời rạc.
  3. **Mô tả ngắn 5 dịch vụ (`CNT-021..025`):** Group B đã biên tập sắc nét hơn cho nhà máy/FDI mà vẫn không bịa SLA hay số giấy phép cho thuê lao động.
- **Tác động hành trình:** Phễu chuyển đổi doanh thu B2B chính. Đọc trọn 2 mô hình trên điện thoại và đi thẳng vào **1 biểu mẫu F01 duy nhất** loại bỏ ma sát chuyển đổi.

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng:**
  - Giữ đúng 5 dịch vụ Minh Đức (`labor-supply`, `labor-leasing`, `recruitment`, `college-admissions`, `hr-consulting`), icon `lucide-react`, 4 tiêu chí so sánh trung thực (không bịa SLA/cam kết, giữ `MDU-DEC-GATE-02`), bảng chi phí tham khảo, FAQ, và trường/validation F01 (`LOCK-07`).
  - Giữ rẽ nhánh riêng cho `college-admissions` dẫn sang `/education?form=F05#dang-ky` và `?form=F06#dang-ky`.
- **Thay đổi chính xác:**
  1. **So sánh 2 mô hình đáp ứng trên `/services`:**
     - **Desktop/Tablet (`>=768px`):** Giữ nguyên bảng 3 cột `table` ngữ nghĩa (`caption`, `thead`, `th scope="row"`), bổ sung nút chọn nhanh `"Tư vấn Cung ứng"` / `"Tư vấn Cho thuê"` gắn sẵn tên dịch vụ vào F01.
     - **Mobile (`<768px`, gồm `320×740` & `390×844`):** Chuyển bảng sang **bố cục thẻ so sánh theo từng tiêu chí (stacked criterion cards)** bằng CSS responsive dùng `data-label` trên 1 cấu trúc bảng ngữ nghĩa duy nhất: mỗi tiêu chí là 1 thẻ xếp cặp gồm `Giới thiệu & cung ứng nhân lực` và `Cho thuê lao động` hiển thị trọn vẹn **0 cuộn ngang, 0 cắt chữ**.
  2. **Thống nhất 1 luồng F01 duy nhất trên `/services/:slug` (đề xuất mặc định `OPT-02A`):**
     - Nút CTA chính ở đầu trang `"Gửi nhu cầu nhân lực"` (và các CTA phụ trong thân trang) **cuộn mượt (`scrollIntoView` tôn trọng `reduced-motion`) và đặt focus trực tiếp vào form F01 inline duy nhất ở cuối trang (`#service-inquiry`)** với trường `service` đã chọn sẵn — **không mở modal F01 thứ hai trùng lặp**.
     - *(Trang danh mục `/services` không có form inline nên nút `"Gửi nhu cầu nhân lực"` vẫn mở Modal F01 dùng chung).*
     - **Lựa chọn thay thế `OPT-02B`:** Bỏ form inline cuối trang chi tiết, chỉ dùng duy nhất Modal F01 từ mọi CTA.
  3. **Áp dụng copy ứng viên `CNT-021..025` (khi PO duyệt):** Nâng cấp mô tả ngắn & chi tiết 5 dịch vụ khớp hoàn toàn với **CMS Block 2 `service-<slug>`** (`CMS-P02` / `DEC-CMS-03`), giữ disclaimer pháp lý tại FAQ (`GAP-05`).

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/services`, `/services/labor-supply`, `/services/labor-leasing`, `/services/recruitment`, `/services/college-admissions`, `/services/hr-consulting` (5 locale).
- **Components & CSS dự kiến chạm:** `src/pages/info/ServicesPages.tsx`, `src/pages/info/services-reference.css`, `src/pages/info/data.ts` (copy mặc định), `src/i18n-catalogs/v18-services.json` + sinh lại 4 locale.
- **Tương thích CMS Block 2 (`CMS-P02` / `DEC-CMS-03` / `AC-CMS-07`):** Đọc `service-<slug>` từ `publishedVersion` qua `selectContentLocale(version, locale, 'published')`, bọc `<LocaleProvider value="vi">` tránh dịch chồng và hiện banner fallback VI khi bản dịch ngôn ngữ khác chưa `approved`.

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy `/services`:** Masthead ảnh → 5 thẻ dịch vụ (`ServiceDirectory`) → Khối phân biệt 2 mô hình (bảng `>=768px` / thẻ xếp cặp `<768px`) → 3 chỉ số mô phỏng có nhãn minh họa → CTA mở F01.
- **Hierarchy `/services/:slug`:** Masthead dịch vụ → Tổng quan + 1 CTA chính neo thẳng `#service-inquiry` + liên kết phụ nhóm việc làm → Khối quyết định theo dịch vụ → Quy trình phối hợp → Cơ cấu chi phí → FAQ → Khám phá dịch vụ khác → **1 biểu mẫu F01 duy nhất `#service-inquiry`**.
- **Trạng thái tương tác & biên:** Focus sau cuộn không bị header che (`scroll-margin-top: calc(var(--header-height) + 24px)`); lỗi inline + `aria-invalid="true"` + focus trường lỗi đầu tiên; thành công tạo `DEMO-xxxx` + SPA link `/admin-demo?type=F01&id=DEMO-xxxx`; chuỗi dài EN/JA/KO/ZH `overflow-wrap: anywhere`; ảnh thẻ dịch vụ lỗi giữ khung nền `--md-surface-dark` ổn định không sập chiều cao.

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** Thẻ so sánh xếp dọc 1 cột, đọc đủ 2 mô hình, `0px` tràn ngang, mọi CTA `>=44×44px` cách nhau `>=8px`.
- **`768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`:** Bảng 3 cột chuẩn tỷ lệ `22% / 39% / 39%`, tương phản chữ `#183653` trên `#ffffff`/`#f6faff` `>= 10:1`.
- **200% Zoom & Reduced Motion:** Tại `1440px` zoom `200%` (`720px` CSS), tự chuyển thẻ xếp dọc `<768px`; neo `#service-inquiry` dùng `behavior: 'auto'` khi `prefers-reduced-motion: reduce`.

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-05` → `AC-PUB-09`)
- `AC-PUB-05`: `/services` `320×740` & `390×844` (5 locale) hiển thị thẻ xếp cặp đọc đủ 2 mô hình, `0` cắt chữ, `0px` tràn ngang.
- `AC-PUB-06`: `/services` `768×1024`, `1024×768`, `1440×900`, `1920×1080` + zoom `200%` giữ bảng chuẩn / tự gập ở zoom `200%`, nút tư vấn chọn sẵn dịch vụ.
- `AC-PUB-07`: `/services/:slug` chỉ có đúng 1 form F01 `#service-inquiry` (hoặc 1 Modal nếu `OPT-02B`), CTA cuộn & focus đúng đích không bị header che.
- `AC-PUB-08`: F01 lỗi bắt buộc & thành công `DEMO-xxxx` đi SPA tới `/admin-demo`.
- `AC-PUB-09`: Tương thích CMS Block 2 `service-<slug>` (`CMS-P02`/`DEC-CMS-03`/`AC-CMS-07`) + banner fallback VI ở `/en/services/:slug`.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Quyết định PO
- **Phụ thuộc:** Chờ CMS **E (W2A)** hoàn tất nối `service-<slug>` trong `ServicesPages.tsx`.
- **Effort ước lượng:** `1–1.5 ngày`.
- **Rủi ro hồi quy:** Trung bình — kiểm lại `tests/s2-b2b-flows.mjs` và `tests/v14-forms-demo.mjs` sau khi PO chốt `OPT-02A` hoặc `OPT-02B`.
- **Tác động CMS (Tệp dùng chung):** Chạm `src/pages/info/ServicesPages.tsx` (**E**) và `src/i18n-catalogs/` (**D**). Không chặn E/F/G hiện tại.
- **Quyết định PO:** Chốt `DEC-PUB-02` (`OPT-02A` vs `OPT-02B`; duyệt copy `CNT-021..025`).

---

## `SPEC-PUB-03` — Phễu Việc làm B2C / F03 (`/jobs`, `/jobs/:slug`, `/saved-jobs`) & Nhịp đọc Trang chủ (`/`)

- **ID & Trạng thái:** `SPEC-PUB-03` · **`CANDIDATE — PENDING PO APPROVAL`**
- **Phân loại thay đổi:** **UX Enhancement (Empty/Closed CTA, F03 phone guidance, semantic status tokens, Home cadence)** + **PO Options (`OPT-03A` `T22` toast, `OPT-03B` `MD006` label)**.
- **Quyết định PO liên quan:** `DEC-PUB-03`.

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** `IMP-16`, `DEC-UI-07`, `FND-H1-01` (nhầm định dạng SĐT F03), `FND-H1-05` (`homeHeight_1440=6934px`, `homeHeight_390=8804px`), Group A `T22` (saved-job toast), Group B `DLT-06` (`MD006` `Bắc Giang` → `Bắc Ninh (Bắc Giang cũ)`), `AC-CMS-05` (khóa `F03`/`F04` khi đóng tin), `H1-B2C-filter-1440x900.webp`, `H1-support-jobs-390.webp`, `src/JobsPages.tsx`, `src/Home.tsx`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Form ứng tuyển F03 (`/jobs/:slug`):** Thiếu dòng gợi ý định dạng SĐT Việt Nam (`VD: 0912 345 678`) trước khi bấm gửi nên người dùng chỉ biết lỗi sau khi bị chặn submit (trực tiếp làm giảm ma sát như tình huống `FND-H1-01`).
  2. **Trạng thái rỗng & Tin đã đóng (`/jobs`, `/jobs/:slug`):** `<EmptyJobs>` hiện chỉ có nút `"Xóa bộ lọc"` mà thiếu lối gọi nhanh Hotline `081 8919666` cho công nhân muốn hỏi trực tiếp; thẻ việc làm dùng chấm màu tĩnh thay vì badge ngữ nghĩa `--md-success-bg`/`--md-success` (`Đang tuyển`) vs trung tính (`Đã đóng`); tin đóng (`MD005`, `MD007` khi CMS đóng) cần thông điệp đồng bộ theo copy Group B và nút quay lại danh sách đang mở.
  3. **Lưu việc làm (`T22`):** Bấm đánh dấu cập nhật huy hiệu góc trên phải nhưng không có xác nhận tại chỗ cho người dùng điện thoại.
  4. **Tính nhất quán địa danh (`DLT-06`):** `MD006` ghi `Bắc Giang`, lệch với quy ước `Bắc Ninh (Bắc Giang cũ)` trên `AboutPage.tsx` và `company.ts`.
  5. **Nhịp đọc Trang chủ `/` (`IMP-16`):** Sau khi thêm khối hỗ trợ người lao động (`SPEC-R2-05`), tổng chiều cao trang chủ tăng lên `6934px` (`1440×900`) / `8804px` (`390×844`), tạo khoảng cuộn dài giữa 7 section trong `Home.tsx` + `Footer` (8 khối).

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng từ R2 (KHÔNG làm lại những gì đã tốt):**
  - **Thanh chip bộ lọc đang bật `.jobs-filter-selection` / `.jobs-filter-chip` (`44×44px`), nút `"Xóa bộ lọc"`, khôi phục focus khi gỡ chip, bộ đếm `<p role="status" aria-live="polite">` (`src/JobsPages.tsx#L263-281`, `src/jobs.css#L74-79`) và cấu trúc nền `<EmptyJobs>` (`#L102-109`) ĐÃ TỒN TẠI trên R2 → giữ nguyên & kiểm hồi quy.**
  - Trạng thái loading hydration `"Đang đọc danh sách đã lưu…"` (`role="status"`, `JobsPages.tsx#L230`) trên `/saved-jobs`.
  - Giữ đủ 8 vị trí mẫu (`MD001`–`MD008`), tách riêng tuyển nội bộ (`MD007`, `MD008` tại `/careers`), giữ tin đóng `MD005` đọc được nhưng khóa F03, giữ toàn bộ bộ lọc KCN/loại việc/tay nghề/ca/xoay ca/trạng thái, lưu việc `saved-jobs.ts`, khối `Đồng hành & hỗ trợ người lao động`, và giữ nguyên **7 section trong `Home.tsx` + `Footer` (8 khối)** cùng slot `home-intro` (`CMS Block 1`).
  - Giữ nguyên trường & regex `validDemoPhone` của `F03`/`F04` (`LOCK-07`); việc sửa seed `MD-003` cho `AC-CMS-11` (`FND-H1-01`) do **F+D** thực hiện.
- **Thay đổi chính xác:**
  1. **Nâng cấp thẻ việc làm, trạng thái rỗng & F03/F04 đóng tin (`/jobs`, `/jobs/:slug`, `/careers`):**
     - Nâng cấp badge trạng thái trên `JobCard` dùng token ngữ nghĩa (`Đang tuyển`: `--md-success-bg` / `--md-success`; `Đã đóng`: nền trung tính / `--md-muted`), giữ `jobs.css#L177` đồng bộ `var(--motion-t2, 180ms)` thay vì `160ms`.
     - Trong `<EmptyJobs>` (khi lọc ra `0` kết quả): bổ sung nút phụ `Liên hệ Hotline 081 8919666` (`min-height: 44px`) bên cạnh `"Xóa bộ lọc"`.
     - Trong Modal F03/F04: thêm dòng hướng dẫn ngắn dưới ô Số điện thoại (`id="f03-phone-hint"`, nối qua `aria-describedby`): `"Số di động Việt Nam 10 số, ví dụ: 0912 345 678"` (5 locale).
     - Trên trang chi tiết tin đã đóng (`MD005` ở `/jobs/ky-thuat-bao-tri-bac-ninh`, hoặc bất kỳ tin F03/F04 nào như `MD007` ở `/jobs/chuyen-vien-tuyen-dung-bac-ninh` bị CMS chuyển `closed`): hiển thị banner đóng tuyển theo đúng copy Group B (`"Vị trí này hiện đã tạm đóng tiếp nhận hồ sơ mẫu. Bạn có thể xem các vị trí đang mở khác hoặc liên hệ Hotline 081 8919666 để được tư vấn."`) + nút `"Xem việc đang tuyển"` (`/jobs?status=active#job-listings` hoặc `/careers` với tin nội bộ), khóa hoàn toàn F03/F04 (`canSubmitForm === false`).
  2. **Điều tiết nhịp dọc Trang chủ `/` (giữ đủ 7 section `Home.tsx` + `Footer` = 8 khối):**
     - Chuẩn hóa khoảng đệm dọc giữa các khối trong `src/home-reference.css` và thu gọn hợp lý chiều cao khối `.home-worker-strip` dưới 5 giải pháp để giảm tổng chiều cao trang chủ **~10–14%** (mục tiêu `<= 6200px` tại `1440×900` và `<= 7900px` tại `390×844`) mà không cắt nội dung hay phá kết nối CMS Block 1 (`home-intro`) và `HomeEditorial` (`publishedSeq`).
  3. **PO Options tách riêng trong `SPEC-PUB-03`:**
     - `OPT-03A` (**`T22` — Saved-Job Toast**): Hiển thị toast gọn góc dưới trái (`left: 16px; bottom: 16px`, tránh hoàn toàn cụm `SupportTools` góc dưới phải) trong `4s` (`role="status"`), có nút `"Xem việc đã lưu"` (`>=44px`) và nút đóng `×`; dừng đếm khi hover/focus; không trượt khi `reduced-motion`.
     - `OPT-03B` (**`GAP-01` / `DLT-06`**): Đổi nhãn hiển thị địa điểm `MD006` từ `Bắc Giang` sang `Bắc Ninh (Bắc Giang cũ)` (giữ nguyên slug `MD006` và cập nhật bộ lọc tương ứng sau kiểm test).

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/jobs`, `/jobs/:slug`, `/saved-jobs`, `/careers`, `/` (5 locale).
- **Components & CSS dự kiến chạm:** `src/JobsPages.tsx`, `src/jobs.css`, `src/jobs-data.ts` (nếu duyệt `OPT-03B`), `src/Home.tsx`, `src/home-reference.css`, `src/i18n-catalogs/v18-jobs.json`, `src/i18n-catalogs/jobs.json`.
- **Tương thích CMS (`CMS-P02/03`, `DEC-CMS-03/10`, `AC-CMS-05`):** Giữ `MD001`–`MD008` từ `cms-demo-store` (`publishedVersion`), `canSubmitForm('F03'|'F04', id)`, `home-intro` (CMS Block 1), và `HomeEditorial` (`publishedSeq` không đè `leadArticle`).

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy `/jobs`:** Masthead → Bộ lọc chính/nâng cao → Thanh chip đang bật `.jobs-filter-selection` + số kết quả `role="status"` (kế thừa R2) → Thẻ việc làm với badge ngữ nghĩa → Khối Đồng hành & hỗ trợ người lao động.
- **Trạng thái biên:** *Loading* (`/saved-jobs` `"Đang đọc danh sách đã lưu…"` `role="status"`); *Active Filter Chips* (kế thừa R2, gỡ chip trả focus sang chip liền kề hoặc `#jobs-query` theo `JobsPages.tsx#L271`); *Empty (0 kết quả)* (nút `"Xóa bộ lọc"` + Hotline `081 8919666`); *Closed Job* (`MD005` F03 & `MD007` F04 khóa nút nộp đơn + banner); *Error/Success F03* (gợi ý SĐT + biên nhận `DEMO-xxxx` + `"Tạo đơn thử mới"`).

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** Thanh chip tự xuống dòng gọn, mọi nút chip/Bookmark/Hotline đạt `>=44×44px`; `/ja/jobs/` & `/ko/jobs/` `0px` tràn ngang; toast `OPT-03A` (nếu bật) neo góc dưới trái không đụng `SupportTools` góc dưới phải.
- **Keyboard, 200% Zoom & Reduced Motion:** Gỡ chip bằng `Enter`/`Space` khôi phục focus xác định (chip kế tiếp hoặc `#jobs-query`); ở zoom `200%`, thẻ việc làm xếp 1 cột sạch; `jobs.css#L177` đưa về `var(--motion-t2, 180ms)` và toast tắt trượt khi `prefers-reduced-motion: reduce`.

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-10` → `AC-PUB-14`)
- `AC-PUB-10`: Kiểm hồi quy chip bộ lọc `44px`, `role="status"`, khôi phục focus xác định trên `/jobs` & trạng thái loading trên `/saved-jobs` (`320`, `390`, `1440px`, `vi/en/ja`).
- `AC-PUB-11`: Trạng thái rỗng `0` kết quả có đủ nút `"Xóa bộ lọc"` + nút `Hotline 081 8919666` (`>=44px`).
- `AC-PUB-12`: F03 tại `/jobs/cong-nhan-lap-rap-bac-ninh` (`MD001`) có gợi ý định dạng SĐT nối `aria-describedby`, chặn SĐT/tệp sai, tạo `DEMO-xxxx` khi hợp lệ.
- `AC-PUB-13`: Tin đóng F03 (`/jobs/ky-thuat-bao-tri-bac-ninh` `MD005`) và tin nội bộ đóng F04 (`/jobs/chuyen-vien-tuyen-dung-bac-ninh` `MD007` khi CMS đóng, `AC-CMS-05`) hiện banner/badge đúng 5 locale, khóa nộp đơn và có nút quay lại tin đang mở.
- `AC-PUB-14`: Nhịp đọc `/` (`<=6200px` @1440 / `<=7900px` @390) giữ đủ 7 section `Home.tsx` + `Footer`, bảo toàn `home-intro` CMS Block 1 (`CMS-P02`/`DEC-CMS-03`), cùng tùy chọn `OPT-03A` (`T22`) & `OPT-03B` (`MD006`).

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Quyết định PO
- **Phụ thuộc:** Chờ CMS **F (W2B)** hoàn tất `JobsPages.tsx` và **E (W2A)** hoàn tất `Home.tsx`.
- **Effort ước lượng:** `1.5–2 ngày`.
- **Rủi ro hồi quy:** Trung bình — giữ nguyên query params bộ lọc (`tests/s2-b2c.mjs`, 5 locale) và tách biệt F04 `/careers`.
- **Tác động CMS (Tệp dùng chung):** Chạm `src/JobsPages.tsx` (**F**) và `src/Home.tsx` (**E**). Không chặn CMS W1/W2.
- **Quyết định PO:** Chốt `DEC-PUB-03` (Core + bật/tắt `OPT-03A` toast `T22` và `OPT-03B` nhãn `MD006`).

---

## `SPEC-PUB-04` — Độ tin cậy & Trạng thái F05/F06 trên Tuyển sinh (`/education`, `/education/:slug`)

- **ID & Trạng thái:** `SPEC-PUB-04` · **`CANDIDATE — PENDING PO APPROVAL`**
- **Phân loại thay đổi:** **Design-System Defect Fix (`education.css#L27,33`)** + **Copy/Trust Consolidation (`DLT-07`/`CNT-030`)** + **Visual Spec cho `DEC-CMS-11` (`AC-CMS-05` F06 Closed-Program UI)**.
- **Quyết định PO liên quan:** `DEC-PUB-04`.

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** Group B `DLT-07`, `COPY-CANDIDATE.md` (`CNT-030` & copy guard F06), `DEC-CMS-11` / `AC-CMS-05` (`1ae65b1d`), `src/education.css#L27,33`, ảnh chụp `H1-F06-receipt-1440x900.webp`, `src/Education.tsx`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Lệch Design System (`src/education.css#L27,33`):** `.education-form-card` (dòng `27`) có `border-radius: 0` và viền đỉnh `#df4844` lệch `--md-red #bd1e2d` / `--md-radius-md 12px`; toàn bộ `input`/`select`/`textarea` (dòng `33`) vẫn dùng `border-radius: 3px` (bị bỏ sót khi R2 nâng cấp `/contact` lên `8px`).
  2. **Lặp nhãn minh họa dày đặc (`DLT-07`):** Cụm *"dữ liệu giả định"* / `"(minh họa)"` lặp lại trong giới thiệu, thẻ chương trình, từng `<option>` dropdown và hộp ghi chú form (`H1-F06-receipt-1440x900.webp`).
  3. **Thiếu thiết kế UI cho trạng thái `Tạm đóng đăng ký` (`DEC-CMS-11` / `AC-CMS-05`):** R2 chưa có thiết kế badge đóng tuyển trên thẻ chương trình, hộp cảnh báo `role="alert"` khi chọn chương trình đóng trong F06, và nút 1 chạm chuyển sang tab F05 mở mà bảo toàn nháp.
  4. **Điều hướng hình thức học sơ sài:** `"Từ xa"` và `"Chính quy"` hiện là link gạch chân đơn điệu (`H1-F06-receipt-1440x900.webp`).

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng:**
  - Giữ đúng 3 chương trình mẫu (`tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`), 2 hình thức học (`Từ xa`, `Chính quy`), active nav tại **`Dịch vụ`** (`IMP-11`).
  - Giữ cấu trúc tab `F05` (`?form=F05#dang-ky`) và `F06` (`?form=F06#dang-ky`), đồng bộ URL, bảo toàn nháp (`drafts`), trường bắt buộc/tùy chọn và kiểm tra tệp `AttachmentPicker` (`LOCK-07`).
  - Giữ quy tắc `DEC-CMS-11`: `""` (`Chưa chọn`) và `"other"` (`Khác / Chưa rõ`) vẫn nộp F06 bình thường; chỉ chặn F06 khi chương trình đang chọn có `publishedVersion.status === 'closed'`; `F05` luôn mở.
- **Thay đổi chính xác:**
  1. **Đồng bộ Design System cho `/education*`:**
     - `.education-form-card` → `border-radius: var(--md-radius-md, 12px); border: 1px solid var(--md-rule); border-top: 4px solid var(--md-red); box-shadow: 0 8px 24px rgba(18,38,63,0.06);`.
     - Toàn bộ `input`/`select`/`textarea` → `border-radius: var(--md-radius-sm, 8px)` và border `--md-control-border #758ba1`.
     - Chuyển `.education-mode-links` thành **nhóm pill neo có bộ đếm** (`Từ xa (2)`, `Chính quy (1)`) đạt `min-height: 44px`, bo `999px`.
  2. **Hợp nhất công bố prototype thành 01 banner ngữ cảnh (`DLT-07` / `CNT-030`):**
     - Đặt **01 banner minh bạch** ở đầu phần chương trình trên `/education` và `/education/:slug` theo đúng câu chữ Group B `CNT-030`: *"Dữ liệu chương trình tuyển sinh trên prototype mang tính minh họa, chưa gắn với cơ sở đào tạo cụ thể. Vui lòng xác nhận lịch học, điều kiện và học phí thực tế trước khi đăng ký."*
     - Bỏ lặp thừa chữ `(minh họa)` trong mô tả thẻ và nhãn `<option>` của dropdown (vẫn giữ nhắc nhập dữ liệu giả ở khung hướng dẫn biểu mẫu).
  3. **Thiết kế đầy đủ UI trạng thái `Tạm đóng đăng ký` trên F06 & Lối chuyển F05 (`DEC-CMS-11` / `AC-CMS-05`):**
     - Trên thẻ chương trình (`/education`) & đầu trang chi tiết (`/education/:slug`): hiển thị badge trạng thái (`Đang mở nhận hồ sơ` dùng `--md-success-bg`/`--md-success`; `Tạm đóng đăng ký` dùng `--md-warning-bg #fef3c7`/`--md-warning-ink #78350f`).
     - Trong tab F06 khi chương trình đang chọn có trạng thái `closed`: hiển thị hộp cảnh báo nội tuyến `role="alert"` (`tabIndex=-1`) với copy Group B (*"Chương trình này hiện đang tạm đóng tiếp nhận hồ sơ đăng ký (mẫu). Bạn vẫn có thể chuyển sang tab Tư vấn tuyển sinh (F05) để để lại câu hỏi."*), kèm nút 1 chạm **`Chuyển sang Tư vấn tuyển sinh (F05)`** (`min-height: 44px`) mang theo họ tên, SĐT và chương trình đã chọn sang tab F05. Chặn submit F06 (`0` biên nhận `DEMO-xxxx`) và chuyển focus vào hộp `role="alert"`. Đổi dropdown sang chương trình mở / `""` / `"other"` sẽ ẩn cảnh báo và cho gửi F06 bình thường.

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/education`, `/education/tu-xa-quan-tri`, `/education/chinh-quy-cong-nghe`, `/education/tu-xa-ke-toan` (5 locale).
- **Components & CSS dự kiến chạm:** `src/Education.tsx`, `src/education.css`, `src/education-data.ts` (nếu duyệt `DLT-07`), `src/i18n-catalogs/education.json` (chuỗi F06 closed-program guard 5 locale từ `COPY-CANDIDATE.md` §4.2).
- **Tương thích CMS (`CMS-P03`, `DEC-CMS-11`, `AC-CMS-05`):** Khớp 1-1 với `canSubmitForm('F06', selectedProgram)` và `publishedVersion.status` do **F (W2B)** nối trong `Education.tsx`.

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy `/education`:** Masthead ảnh ý niệm `learning-space.webp` (giữ chú thích ảnh ý niệm) → 01 Banner công bố dữ liệu minh họa → Pill nhảy nhanh `Từ xa (2)` / `Chính quy (1)` → Danh sách chương trình theo nhóm (badge `Đang mở`/`Tạm đóng`) → Khối biểu mẫu 2 cột (`F05` | `F06`).
- **Trạng thái tương tác & biên:** *Open* (F05/F06 tạo `DEMO-xxxx`); *Closed (`DEC-CMS-11`)* (badge hổ phách, F05 gửi thành công, F06 hiện `role="alert"` + nút 1 chạm sang F05 + `0` biên nhận); *File Error* (tệp `>5 MB`/sai định dạng báo lỗi inline không mất text); *Draft Switching* (giữ nguyên dữ liệu giữa F05 ↔ F06); *Long locale text (`en`, `zh-Hans`, `ko`, `ja`)* tự xuống dòng sạch không vỡ hộp alert.

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** Form 1 cột, 2 tab `F05`/`F06` chia đều (`min-height: 44px`), hộp cảnh báo F06 và nút chuyển F05 full-width `44px`, `0px` tràn ngang trên cả 5 locale.
- **Keyboard, 200% Zoom & Reduced Motion:** Hộp `role="alert"` nhận focus ngay khi F06 bị chặn submit; zoom `200%` xếp 1 cột gọn; không dùng hiệu ứng lắc/nhảy khi báo lỗi (`T0`–`T1`).

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-15` → `AC-PUB-19`)
- `AC-PUB-15`: Input `8px`, card `12px`, pill `44px`, đúng 01 banner minh họa, `0px` tràn ngang ở `320px`.
- `AC-PUB-16`: F06 với chương trình `closed` tại `320×740`, `390×844`, `1440×900` trên cả 5 locale (`vi`, `en`, `zh-Hans`, `ko`, `ja`) hiện badge + `role="alert"`, chặn submit tạo `0` biên nhận, focus vào alert.
- `AC-PUB-17`: Nút chuyển 1 chạm từ cảnh báo F06 đóng sang tab F05 bảo toàn tên/SĐT/chương trình và gửi F05 thành công.
- `AC-PUB-18`: Chọn `""`, `"other"` hoặc chương trình đang mở trên F06 gửi thành công `DEMO-xxxx`.
- `AC-PUB-19`: Kiểm lỗi tệp `>5 MB` / `>3 tệp` + zoom `200%`.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Quyết định PO
- **Phụ thuộc:** Phối hợp sát với **F (W2B)** trên `src/Education.tsx`.
- **Effort ước lượng:** `1 ngày`.
- **Rủi ro hồi quy:** Thấp — giữ nguyên tên field, URL query `?form=F05|F06` và quy tắc `""`/`"other"` (`tests/v14-forms-demo.mjs`, `AC-CMS-05`).
- **Tác động CMS (Tệp dùng chung):** Chạm `src/Education.tsx` (**F**) và `src/i18n-catalogs/education.json` (**D**). Không chặn W2B; trực tiếp làm rõ vỏ hiển thị cho `AC-CMS-05`.
- **Quyết định PO:** Chốt `DEC-PUB-04` (gộp 01 banner `DLT-07`, đồng bộ CSS token và giao diện chặn F06 + nút chuyển F05).

---

## `SPEC-PUB-05` — Template Nội dung, Tin cậy Pháp nhân, 5-Locale & Chuẩn hóa Token (`/about-us`, `/contact`, `/news`, `404`)

- **ID & Trạng thái:** `SPEC-PUB-05` · **`CANDIDATE — PENDING PO APPROVAL`**
- **Phân loại thay đổi:** **Defect Fixes (`FND-H1-03`, `FND-H1-04`, `FND-H1-05`, `FND-H1-06`, `DLT-01`, `DLT-02`)** + **Brand Copy Standardization (`DLT-05`, `GAP-01`)**.
- **Quyết định PO liên quan:** `DEC-PUB-05`.

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** H1 `FND-H1-03` (`IMP-12c`, `IMP-14`), `FND-H1-04` (`IMP-06`), `FND-H1-05` (`IMP-07`, `IMP-10`, `IMP-13`), `FND-H1-06` (`IMP-20`), Group B `DLT-01`, `DLT-02`, `DLT-05`, `COPY-CANDIDATE.md` (`CNT-002`, `CNT-015`, `CNT-033`), ảnh chụp `H1-contact-1440x900.webp`, `H1-about-top-1440.webp`, `H1-drawer-390x844.webp`, code `src/pages/info/AboutPage.tsx#L20-26`, `src/masthead-photography.css#L71-74`, `src/shared.tsx#L87`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Ảnh masthead `/contact` bị cắt bảng hiệu (`FND-H1-03`, `H1-contact-1440x900.webp`):** `src/masthead-photography.css#L71-74` ép ảnh dọc `contact-team.webp` (`3000×4000`, `3:4`) vào dải masthead ngang nên cắt mất nửa trên bảng hiệu `"CÔNG TY TNHH NHÂN LỰC..."`.
  2. **Ảnh masthead `/about-us` & thiếu neo Ban lãnh đạo (`H1-about-top-1440.webp`, `AboutPage.tsx#L20-26`):** Dải scrim đen ở đáy ảnh `team-flag-salute.webp` phủ tối gương mặt tập thể; thanh `ChapterNav` chỉ có 5 mục (`profile`, `history`, `partners`, `activities`, `achievements`) mà bỏ sót `#leadership` (Ban lãnh đạo — `SPEC-R2-04`).
  3. **Tên cũ trên Google Maps Phúc Long (`FND-H1-03`):** Trong khi chờ PO cập nhật hồ sơ Google Business Profile (`cid=10667900336702973064`), bản đồ nhúng vẫn hiện pin `Cty TNHH MD668 VINA` chưa có câu giải thích ngay cạnh thẻ địa chỉ.
  4. **Không đồng nhất tên thương hiệu 5 locale & địa danh EN (`DLT-05`, `FND-H1-04`):** Tên thương hiệu trộn `Minh Đức` / `Minh Đức Vina` / `明德` / `민득` / `ミンドゥック` ở heading/metadata (`Về Minh Đức`, `Liên hệ Minh Đức`, `Khám phá Minh Đức`); `/en/about-us` giữ dấu `Hải Phòng`/`Hải Dương` bị scanner H1 gắn cờ. *(Ghi nhận trung thực: nút pause `FeaturedNews` tại `EditorialPages.tsx#L67` đã được dịch qua `@i18n` `v18-news.json`, nên không phải lỗi code và không cần chạm `EditorialPages.tsx`; chỉ cần kiểm hồi quy runtime `/news` 5 locale cùng `publishedSeq`.)*
  5. **Tồn dư kỹ thuật & Design System (`IMP-07`, `IMP-10`, `IMP-20`, `DLT-01`, `DLT-02`):**
     - `NotFound` (`404`, `src/shared.tsx#L87`) vẫn dùng `.page-hero` cũ thay vì `<PageMasthead>`.
     - Còn 4 rule CSS ngoài thang `T0–T4`: `editorial-reference.css#L77` (`260ms`), `jobs.css#L177` (`160ms`), `home-video-gallery.css#L60-61` (`150ms`), và `info.css#L68,76` (`animation: .3s`). *(Lưu ý: `AboutPage.tsx#L119-123` đã kiểm `prefers-reduced-motion` để chuyển `'instant'`; chỉ cần chuẩn hóa nhịp cuộn khi motion bật về `<=320ms`.)*
     - Còn rác HR2B tĩnh (`assets` export chết trong `src/pages/info/data.ts`, key `"Prototype · Hình ảnh tham chiếu từ HR2B"` trong `common.json`) và thiếu 2 ảnh ý niệm (`editorial/business-team.webp`, `editorial/admissions-seminar.webp`) trong `media-manifest.json` để đủ `21 ảnh thật + 4 ảnh ý niệm = 25` cho CMS Media Picker (`DEC-CMS-06`).

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng:**
  - Giữ toàn bộ 4 neo menu Giới thiệu (`/about-us#profile`, `#history`, `#partners`, `#achievements`) + redirect `/e-brochure` (v24), giữ 4 lãnh đạo (`SPEC-R2-04`) khung `4:5` (`object-position: 50% 20%`), giữ 4 ảnh thật `#activities`, giữ 3 địa chỉ/hotline/email/MST `2400877085`, giữ 15 bài viết seed `/news` với slug khóa (`DEC-CMS-10`), `FeaturedNews` đã có bản dịch `@i18n`, và 3 sự kiện mẫu `/events` ngoài CMS W1 (`DEC-CMS-03`).
  - **Không xóa hàng loạt** 27 tệp lịch sử HR2B trong `public/optimized/mirror/` (giữ loại khỏi CMS Media Picker theo `DEC-CMS-06`).
- **Thay đổi chính xác:**
  1. **Sửa Masthead `/contact` & `/about-us` + neo `#leadership`:**
     - **`/contact`:** Chuyển masthead sang **bố cục split card giữ nguyên tỷ lệ ảnh gốc** (desktop: tiêu đề `"Liên hệ Minh Đức Vina"` + mô tả bên trái, khung ảnh `3:4` hoặc ảnh ngang `4:3` bên phải bo góc `12px` hiển thị trọn bảng hiệu, `object-fit: cover; object-position: 50% 15%` hoặc ảnh ngang chuẩn; mobile xếp ảnh ngay dưới chữ, `max-height: 280px`).
     - **`/contact` (thẻ Phúc Long):** Thêm dòng chú thích pháp nhân minh bạch ngay dưới địa chỉ Phúc Long: *"Pháp nhân hiện tại: Công ty TNHH Nhân lực Minh Đức Vina (tên cũ trên bản đồ Google: Công ty TNHH MD 668 VINA)."*
     - **`/about-us`:** Thu gọn chiều cao scrim đáy xuống `<= 34%` (hoặc đặt thanh tiêu đề `"Về Minh Đức Vina"` xuống dải nền sáng ngay dưới ảnh) và chỉnh `object-position: 50% 35%` để sáng rõ cả bảng hiệu phía trên lẫn hàng mặt tập thể phía dưới; thêm mục **`Ban lãnh đạo` (`#leadership`)** vào `ChapterNav` nội trang (giữ nguyên 4 mục con trong menu chính 7/14 không đổi sitemap).
  2. **Chuẩn hóa thương hiệu 5-Locale (`DLT-05`) & Địa danh EN (`FND-H1-04`):**
     - Thống nhất dùng Latin **`Minh Đức Vina`** trong tiêu đề chính, metadata, Footer (`Khám phá Minh Đức Vina`) và tiêu đề mobile drawer trên cả 5 ngôn ngữ theo bảng thuật ngữ Group B (`COPY-CANDIDATE.md` §4.1).
     - Chốt quy ước địa danh EN tại `/en/about-us` theo PO: **`OPT-05A`** (ASCII chuẩn quốc tế `Hai Phong`, `Hai Duong` vượt qua bộ quét dấu tự động) vs **`OPT-05B`** (giữ dấu `Hải Phòng`, `Hải Dương` và thêm danh sách ngoại lệ proper-noun vào scanner H1).
  3. **Dọn rác HR2B, thống nhất `404`, đồng bộ Token/Motion & `media-manifest.json` (`DLT-01`, `DLT-02`, `IMP-07`, `IMP-10`, `IMP-20`):**
     - Chuyển `NotFound` (`src/shared.tsx#L87`) sang `<PageMasthead eyebrow="404" ...>` với 2 nút hành động chính `>=44px` (`Về trang chủ`, `Tìm việc làm`).
     - Bổ sung semantic tokens vào `src/brand-colors.css` (`--md-success`, `--md-success-bg`, `--md-warning-bg`, `--md-warning-ink`, `--md-on-dark`, `--md-shadow-card`, `--md-shadow-overlay`), đưa 4 rule CSS (`editorial-reference.css#L77`, `jobs.css#L177`, `home-video-gallery.css#L60-61`, `info.css#L68,76`) về thang `var(--motion-t1..t4)` (`<=320ms`), giữ bảo vệ `RevealFrame` hai chiều chống nhấp nháy.
     - Xóa dead export `assets` (9 URL HR2B) trong `src/pages/info/data.ts` và key cũ `"Prototype · Hình ảnh tham chiếu từ HR2B"` trong `src/i18n-catalogs/common.json` (chuẩn hóa `"Prototype · Nội dung minh họa"`).
     - Đăng ký 2 ảnh ý niệm `editorial/business-team.webp` và `editorial/admissions-seminar.webp` vào `src/media-manifest.json` để hoàn tất đúng **`21 ảnh thật + 4 ảnh ý niệm = 25`** cho CMS Media Picker (`DEC-CMS-06`), giữ loại trừ 27 mục HR2B lịch sử.

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/about-us`, `/contact`, `/news`, `/404`, Footer toàn site (5 locale).
- **Components & CSS dự kiến chạm:**
  - *Độc lập CMS:* `src/pages/info/AboutPage.tsx`, `src/pages/info/about-reference.css`, `src/Contact.tsx`, `src/contact-reference.css`, `src/masthead-photography.css`, `src/Footer.tsx`, `src/brand-colors.css`, `src/home-video-gallery.css`, `src/info.css`, `src/editorial-reference.css` (chỉ 1 dòng transition `260ms → --motion-t3` và radius token; **không chạm `src/EditorialPages.tsx`**).
  - *Phối hợp D (shared/manifest/catalog):* `src/shared.tsx` (`NotFound`), `src/pages/info/data.ts` (xóa dead export), `src/media-manifest.json` (`+2` ảnh ý niệm), `src/i18n-catalogs/common.json` + sinh lại 4 locale.

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Masthead `/about-us`:** Ảnh `team-flag-salute.webp` giữ rõ bảng hiệu và mặt tập thể; bên dưới là breadcrumb + `ChapterNav` 6 mục nội trang (`Hồ sơ năng lực`, `Quá trình hình thành`, `Ban lãnh đạo`, `Đối tác tiêu biểu`, `Hoạt động tập thể`, `Thành tựu và dấu ấn`).
- **Masthead `/contact`:** Tiêu đề `"Liên hệ Minh Đức Vina"` + mô tả ngắn bên trái, ảnh khung giữ nguyên tỷ lệ tự nhiên bên phải (`0` cắt bảng hiệu); bên dưới giữ 2 cột Bản đồ (có chú thích tên cũ Phúc Long) + Thông tin pháp nhân/Form F02/F01.
- **Trang `404`:** `<PageMasthead>` đồng nhất + 2 CTA `Về trang chủ` / `Tìm việc làm` (`>=44px`).
- **Trạng thái biên:** *Missing/Broken `<img>` fallback* giữ nguyên tỷ lệ khung ảnh trên nền `--md-surface-blue` không sập layout; *Long CMS article titles* trên `/news` và `/` (`HomeEditorial`) dùng `overflow-wrap: anywhere` / `line-clamp` thoáng không tràn thẻ tại `320px`; *CMS `publishedSeq`* đưa bài mới lên đầu `/news` trang 1 và danh sách mới nhất `/` mà **không ghi đè** `leadArticle`/`featuredArticles` (`DEC-CMS-10`).

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** `ChapterNav` giữ nút accordion `"Đến một mục"` `>=44px` có phím `Escape` trả focus; ảnh `/contact` xếp dọc dưới chữ, `0px` tràn ngang; 4 ảnh lãnh đạo giữ khung `4:5` (`50% 20%`).
- **`768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`:** Tương phản chữ tiêu đề `>= 4.5:1`; 7 link bản đồ/chỉ đường `/contact` giữ `>=44px`.
- **200% Zoom, Bi-directional Reveal & Reduced Motion:** `RevealFrame` tái hiện mượt khi cuộn vào/ra viewport không nhấp nháy ở ngưỡng, không ẩn phần tử đang có focus bàn phím, tắt hẳn dưới `prefers-reduced-motion: reduce`; `0` transition/animation công khai vượt `320ms` (`T4`).

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-20` → `AC-PUB-25`)
- `AC-PUB-20`: `/contact` (`320`, `390`, `768`, `1024`, `1280`, `1440px`) masthead giữ tỷ lệ không cắt bảng hiệu + chú thích tên cũ Phúc Long + 7 link `44px` + tiêu đề `"Liên hệ Minh Đức Vina"`.
- `AC-PUB-21`: `/about-us` scrim `<=34%` (hoặc thanh tiêu đề dưới ảnh) giữ sáng mặt tập thể + neo `#leadership` + giữ đúng 7/14 menu chính + `Escape` trên mobile `ChapterNav`.
- `AC-PUB-22`: Kiểm hồi quy `/news` & `/` 5 locale (`FeaturedNews` pause đã dịch `@i18n`, tiêu đề bài viết dài `320px` không tràn, `publishedSeq` không ghi đè `leadArticle`/`featuredArticles` theo `DEC-CMS-10`).
- `AC-PUB-23`: Chuẩn hóa `Minh Đức Vina` 5 locale (`DLT-05`), `0` chuỗi HR2B trong catalog, chốt `OPT-05A/B` tại `/en/about-us`.
- `AC-PUB-24`: `404` dùng `.md-page-masthead` + kiểm trạng thái ảnh fallback khi `<img>` lỗi (`naturalWidth === 0`, giữ `aspect-ratio`, không sập layout).
- `AC-PUB-25`: Kiểm tĩnh CSS `T0–T4 <=320ms`, `0` dead HR2B trong `data.ts`, `media-manifest.json` đủ `21+4=25` ảnh CMS Picker (`DEC-CMS-06`), bảo toàn `RevealFrame` hai chiều chống nhấp nháy & `reduced-motion`, `test:hydration` & `test:seo` `exit=0`.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Quyết định PO
- **Phụ thuộc:** Không phụ thuộc nguồn ngoài (riêng cập nhật tên Google Maps Phúc Long ngoài web thuộc PO/khách hàng).
- **Effort ước lượng:** `1–1.5 ngày`.
- **Rủi ro hồi quy:** Thấp — chạy lại `tests/about-anchors.mjs`, `test:seo`, `test:hydration`, `audit:i18n`.
- **Tác động CMS:** **Tích cực & Không chặn.** Không còn chạm `src/EditorialPages.tsx`; bổ sung 2 ảnh ý niệm vào `media-manifest.json` (`DLT-01`) trực tiếp hoàn thiện danh mục 25 ảnh của `DEC-CMS-06`.
- **Quyết định PO:** Chốt `DEC-PUB-05` (masthead `/contact` & `/about-us`, chuẩn hóa `Minh Đức Vina` 5 locale `DLT-05`, chọn `OPT-05A` vs `OPT-05B`, và kế hoạch cập nhật Google Maps CID Phúc Long ngoài web).

---

## 6. Tổng hợp tác động tệp dùng chung gửi MASTER / D (Chỉ xử lý sau khi PO duyệt)

> **Cảnh báo chống xung đột sở hữu:** Group C **KHÔNG** chỉnh sửa mã nguồn trong task này. Bảng dưới đây liệt kê **đầy đủ mọi tệp dự kiến chạm** để MASTER và **D (Core Integrator)** phân luồng sau khi PO duyệt từng `SPEC-PUB-01`–`05`, bảo đảm **0 xung đột với luồng CMS W1/W2 (D/E/F/G)**.

| SPEC | Tệp riêng / Độc lập CMS (Có thể chạy ngay sau PO duyệt) | Tệp dùng chung với CMS (Phải xếp sau W2 hoặc qua D) | Rủi ro & Tương thích 16 AC CMS |
|---|---|---|---|
| `SPEC-PUB-01` | `src/hero-media.css` | `src/sprint-navigation.css` (rà soát cùng **D** ở `Header.tsx`) | Không (`0` ảnh hưởng `SearchPanel` hay `home-intro`) |
| `SPEC-PUB-02` | `src/pages/info/services-reference.css` | `src/pages/info/ServicesPages.tsx` (**E**), `src/pages/info/data.ts` (**D/E**), `src/i18n-catalogs/v18-services.json` (**D**) | Phải giữ hook `service-<slug>` (`CMS-P02`, `DEC-CMS-03`, `AC-CMS-04`/`07`) |
| `SPEC-PUB-03` | `src/jobs.css`, `src/home-reference.css` | `src/JobsPages.tsx` (**F**), `src/jobs-data.ts` (**F**), `src/Home.tsx` (**E**), `src/i18n-catalogs/*jobs*.json` (**D**) | Phải giữ `MD001`–`MD008`, `canSubmitForm('F03'|'F04')` (`AC-CMS-05`), `home-intro` (`CMS-P02`, `DEC-CMS-03`, `AC-CMS-04`/`07`), `AC-CMS-11` |
| `SPEC-PUB-04` | `src/education.css` | `src/Education.tsx` (**F**), `src/education-data.ts` (**F**), `src/i18n-catalogs/education.json` (**D**) | Khớp trực tiếp & làm rõ vỏ UI cho `DEC-CMS-11` / `AC-CMS-05` |
| `SPEC-PUB-05` | `src/pages/info/AboutPage.tsx`, `src/pages/info/about-reference.css`, `src/Contact.tsx`, `src/contact-reference.css`, `src/masthead-photography.css`, `src/Footer.tsx`, `src/brand-colors.css`, `src/home-video-gallery.css`, `src/info.css`, `src/editorial-reference.css` | `src/shared.tsx` (**D** — `NotFound`), `src/pages/info/data.ts` (**D** — xóa dead export), `src/media-manifest.json` (**D** — `+2` ảnh), `src/i18n-catalogs/common.json` (**D**) | **Không chạm `EditorialPages.tsx`**; hỗ trợ trực tiếp `DEC-CMS-06` (`21+4=25` ảnh) và `DEC-CMS-10` |
