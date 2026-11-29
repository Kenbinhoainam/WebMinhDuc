# C2 — P2 Public SDD Candidate (`SPEC-PUB-01` → `SPEC-PUB-05`)

- **Mã tài liệu:** `MDV2-PUB-SDD-20261129-CANDIDATE`
- **Trạng thái:** **`CONDITIONAL PO APPROVAL — CHỜ H1.5 ROUND 2 XÁC NHẬN REV-C-01..07`** *(Phê duyệt có điều kiện của PO có hiệu lực sau khi Group H xác nhận đã xử lý đầy đủ `REV-C-01`–`07` tại H1.5 Round 2; chưa sửa source app, merge hay deploy).*
- **Nhóm lập:** Group C (`Refs #24`).
- **Code nền đối chiếu:** R2 PR #19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`.
- **Nguồn phụ thuộc đã pin:** Group A (`f0e82782`), Group B (`ae3cf862`), Group H1 (`199658f9`), **H1.5 Round 1 (`8f42717d`)**, CMS Approved Spec v1.0.1 (`1ae65b1d`), CMS PO Approval & Plan (`87c28d3e`), CMS W1 Contract (`334cf974`).
- **Tài liệu xử lý review & wireframe kèm theo:** [REVIEW-RESOLUTION.md](REVIEW-RESOLUTION.md) · [WIREFRAME-BOARD-PUB-01-05.svg](WIREFRAME-BOARD-PUB-01-05.svg).

---

## 0. Khung ràng buộc bất biến & Tập màn hình đại diện

### 0.1. Bất biến đã khóa (KHÔNG thay đổi trong `SPEC-PUB-01`–`05`)
1. **Pháp nhân & Nguồn:** Chỉ dùng **Công ty TNHH Nhân lực Minh Đức Vina** (`MST: 2400877085`, hotline `081 8919666`, email `vieclamminhduc2.vpv@gmail.com`). Không dùng `minhduccorp.com.vn`. Số liệu (`1.200+`, `80+`, `15+`, `95%`), 8 tin tuyển dụng (`MD001`–`MD008`), 3 chương trình tuyển sinh và 4 ảnh lãnh đạo tạm giữ đúng nhãn prototype/minh họa. *(Trên Google Maps Phúc Long `cid=10667900336702973064`, giữ tên hiển thị hiện tại `"Cty TNHH MD668 VINA"` kèm chú thích trung thực trên website; không suy diễn thành tên pháp nhân lịch sử nếu không có bằng chứng).*
2. **Kiến trúc thông tin & Ngôn ngữ:** Menu đúng **2 cấp (7 nhóm chính / 14 mục con)**, desktop ngang mở bằng hover không mũi tên cạnh nhãn, mobile dùng drawer; `/education*` active tại **`Dịch vụ`**. Public **5 ngôn ngữ có quốc kỳ** (`vi`, `en`, `zh-Hans`, `ko`, `ja`); ADMIN chỉ tiếng Việt (`DEC-CMS-02`).
3. **Biểu mẫu & Privacy:** Giữ nguyên trường bắt buộc/tùy chọn, quy tắc tệp (`JPG/JPEG/PNG/PDF/DOC/DOCX`, tối đa 3 tệp, `5 MB/tệp`, `15 MB` tổng thập phân) và biên nhận trong bộ nhớ phiên của **F01–F06** (`LOCK-07`), không dùng `localStorage`/`sessionStorage` cho leads/CMS (`DEC-CMS-05`), giữ `noindex`.
4. **Chuyển động & Reveal hai chiều:** Mọi chuyển động nằm trong thang `T0–T4` (`0/120/180/240/320ms`, `ease-out`); bảo toàn cơ chế `RevealFrame` lặp hai chiều có ngưỡng chống nhấp nháy, bảo vệ phần tử đang tương tác/focus và tắt hoàn toàn dưới `prefers-reduced-motion: reduce`; giữ mọi rail tự chạy có nút Pause nhìn thấy (`>=44px`).
5. **Hàng rào CMS (Không chặn D/E/F/G):** Không sửa hợp đồng `CMS-P01`–`P06`, `DEC-CMS-01`–`11`, `src/cms-public.ts`, danh sách 15 slug bài viết, `MD001`–`MD008` slugs, 3 slug tuyển sinh, 5 slug dịch vụ hay shell `/admin-demo`. Mọi đề xuất chạm tệp thuộc D/E/F chỉ được giao code **sau khi H1.5 Round 2 xác nhận và MASTER/D khóa thứ tự tích hợp sau CMS W2**.

### 0.2. Lý do chọn bộ 5 màn hình đại diện tối thiểu
5 SPEC dùng chung một hệ thống thiết kế (`16px` root, bảng màu xanh `#1b489d` / đỏ `#bd1e2d`, bo góc `8/12/16/999px`, chuyển động `T0–T4 <=320ms`) và phủ đủ 5 hành trình cốt lõi:
1. **Trang chủ (`/`)** → `SPEC-PUB-01` (cửa vào thương hiệu, video hero, điều hướng overlay).
2. **Dịch vụ B2B & F01 (`/services`, `/services/:slug`)** → `SPEC-PUB-02` (phễu chuyển đổi doanh nghiệp/FDI chính).
3. **Việc làm B2C & F03 (`/jobs`, `/jobs/:slug`, `/saved-jobs`, kèm nhịp nối từ `/`)** → `SPEC-PUB-03` (phễu tìm việc công nhân/tay nghề, đồng bộ `MD002`+`MD006` & tương thích `home-intro` / `F04`).
4. **Tuyển sinh & F05/F06 (`/education`, `/education/:slug`)** → `SPEC-PUB-04` (phễu đào tạo & vỏ hiển thị khớp trực tiếp `DEC-CMS-11` / `AC-CMS-05(4c)`).
5. **Template nội dung & Tin cậy (`/about-us`, `/contact`, `/news`, `404`)** → `SPEC-PUB-05` (uy tín pháp nhân, ảnh thật, 5 locale, kế hoạch dọn HR2B an toàn, `publishedSeq` & chuẩn hóa token/motion).

---

## `SPEC-PUB-01` — Hero Màn kết, Header Overlay & Vùng an toàn Submenu trên Trang chủ (`/`)

- **ID & Trạng thái:** `SPEC-PUB-01` · **`CONDITIONAL PO APPROVAL (`OPT-01A`) — CHỜ H1.5 ROUND 2`**
- **Phân loại thay đổi:** **Defect Fix (`FND-H1-02`, `REV-C-02`, `REV-C-06`)**.
- **Quyết định PO (`DEC-PUB-01`):** Approve **`OPT-01A`** (giữ video `16:9` & nền đặc v16; sửa pill logo, multi-layer top-veil và safe-zone submenu).

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** `IMP-01`, `DEC-UI-01`, Group H1 `FND-H1-02`, H1.5 Round 1 `REV-C-02` & `REV-C-06` (`8f42717d`), ảnh chụp `H1-hero-ended-1440x900.webp`, `H1-hero-ended-submenu-1440x900.webp`, code `src/sprint-navigation.css#L58-68`, `src/hero-media.css#L29-42`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. Khi video kết thúc hoặc tạm dừng (`data-show-brand="true"`), CSS gỡ bỏ nền trắng phía sau `.brand`, khiến logo xanh đậm `"MINH ĐỨC"` chìm trên cột kính tối của `flagship-atrium.webp` (`H1-hero-ended-1440x900.webp`).
  2. Khi mở hover submenu `"Dịch vụ"` (5 mục con, `bottom ≈ 312–336px`) ở trạng thái Hero Ended, bảng thả xuống che đè phần đỉnh của `.hero-finish-logo` (`top=267px` tại `1440×900`, `H1-hero-ended-submenu-1440x900.webp`).
- **Tác động hành trình:** `/` là cửa vào đầu tiên của khách hàng FDI (B2B) và người lao động (B2C); khắc phục triệt để độ đọc logo và chống chồng lấn submenu nâng độ hoàn thiện flagship ngay trên màn hình đầu tiên.

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng từ R2 (PO đã chốt giữ theo v16):**
  - Video gốc `132,13s` tự phát tắt tiếng, không lặp (`loop: false`), tỷ lệ `16:9` nguyên khung (`object-fit: contain`), nền đặc `#0d1d35`–`#1b3a66` (quy tắc v16).
  - Ngưỡng cuộn tạm dừng `>=80px`, 4 nút nhảy chương `44px` (`00:00`, `00:21`, `00:57`, `01:09`) có guard `loadedmetadata`.
  - Màn kết nền kiến trúc AI sáng `flagship-atrium.webp` (không hộp kính kín), logo gốc tách nền, slogan **`"Kết nối việc làm - kiến tạo tương lai"`** và đúng 2 CTA (`Gửi nhu cầu nhân lực`, `Tìm việc`), phát lại theo thao tác người dùng.
  - Header desktop trong suốt trên hero, chuyển kính sáng khi cuộn; mobile/tablet (`<1280px` hoặc `pointer: coarse <=1400px`) giữ hàng header trắng riêng `72px`/`80px`.
- **Thay đổi chính xác (`OPT-01A` — đã xử lý `REV-C-02` & `REV-C-06`):**
  1. **Giữ tấm đệm sáng bán trong suốt nhất quán cho `.brand` trên Hero Ended (`data-show-brand="true"`):** Áp dụng `background: rgba(255,255,255,0.92); backdrop-filter: blur(8px); border: 1px solid rgba(23,56,97,0.12); border-radius: var(--md-radius-md, 12px); padding: 5px 11px; box-shadow: 0 2px 10px rgba(16,29,52,0.10);` giữ nguyên kích thước `104×60px` như trạng thái playing để tránh giật layout khi chuyển pha.
  2. **Ghép 2 lớp gradient trên `.hero-brand-finish::after` (`REV-C-06`):** Không ghi đè dải scrim ngang trung tâm sẵn có tại `src/hero-media.css#L31`; khai báo đa lớp `background:` gồm **lớp trên** (top-veil dọc sáng nhẹ cho chữ header): `linear-gradient(to bottom, rgba(246,250,255,0.88) 0%, rgba(246,250,255,0.52) 110px, transparent 190px)` **ghép cùng lớp dưới** (scrim ngang trung tâm giữ nguyên tương phản slogan): `linear-gradient(90deg, #f3f8fd12, #f3f8fda8 38%, #f3f8fdb3 62%, #f3f8fd12)`.
  3. **Thông số safe-zone toán học chống đè submenu trên màn kết (`REV-C-02`):**
     - Nén đệm dọc `.desktop-subnav` (`padding: 8px`) và `.desktop-subnav a` (`min-height: 44px; padding: 8px 12px`, giữ chuẩn chạm `44px`, giới hạn chiều cao hộp `"Dịch vụ"` ở `bottom <= 324px`), thêm `backdrop-filter: blur(12px); box-shadow: 0 12px 32px rgba(18,38,63,0.16); z-index: 50;`.
     - **Tại `>=1440px`** (nơi `--hero-room = 94svh = 846px` tại `1440×900` và `.hero-end-card ≈ 350px`): chuyển `.hero-brand-finish` từ `place-items: center` sang **`align-content: start; justify-items: center; padding-top: clamp(324px, 37svh, 360px); padding-bottom: 72px;`** → tại `1440×900`, `heroFinishLogo.top = 333px >= subnav.bottom (<=324px)` và `heroEndCard.bottom ≈ 333 + 350 = 683px <= 846px` (cả 2 CTA nằm trọn trong fold với `>160px` khoảng thở phía dưới, thỏa đồng thời cả 2 vế của `AC-PUB-02`).
     - **Tại `1280×800`** (màn thấp): giữ `align-content: center; padding-top: clamp(112px, 13svh, 148px); padding-bottom: 72px;` để ưu tiên cả 2 CTA nằm gọn trong fold (`bottom <= 800px`) và `0px` chồng lấn lên `.hero-finish-slogan` & `.hero-actions`.

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/` (đủ 5 locale `/`, `/en/`, `/zh/`, `/ko/`, `/ja/`).
- **Components & CSS dự kiến chạm khi triển khai:** `src/sprint-navigation.css`, `src/hero-media.css` (không cần sửa JSX trong `src/Header.tsx` hay `src/HomeHero.tsx`).
- **Nội dung/Media/Locale (từ Group B `DLT-08`, `COPY-CANDIDATE.md` `CNT-006`):** Giữ nguyên bản dịch 5 locale cho slogan, thông điệp phụ, 4 nhãn chương và 2 CTA; không thêm chuỗi mới cần dịch.

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy màn kết:** (1) Logo Minh Đức Vina (`134–180px`) → (2) Slogan `clamp(30px, 3.6vw, 56px)` (`font-weight: 700`, `#1b489d`, `line-height: 1.12`) → (3) Dòng phụ `clamp(16px, 1.3vw, 20px)` (`#364f6a`) → (4) Hai CTA ngang hàng (`Gửi nhu cầu nhân lực` nền đỏ `--md-red #bd1e2d` chữ trắng; `Tìm việc` nền trắng `#ffffffeb` viền xanh `#1b489d`).
- **Trạng thái tương tác & biên:**
  - `Loading (before video is-ready)`: Poster WebP (`minhduc-poster-1s.webp`) giữ trọn khung `16:9` trong `.hero-media`, `0` nhảy chiều cao (CLS = 0) khi video chuyển `.is-ready`.
  - `Playing` (`data-show-brand="false"`): Header scrim tối mềm, `.brand` có pill trắng `rgba(255,255,255,0.95)`, chữ trắng, 4 nút chương + 2 CTA nằm dưới khung `16:9` trên nền `#f5f8fc`.
  - `Paused / Ended` (`data-show-brand="true"`): Header trong suốt trên dải top-veil sáng đa lớp, `.brand` giữ pill trắng `rgba(255,255,255,0.92)` không nhảy kích thước, chữ `#173861`, nút `Xem lại video` + `Bật/Tắt tiếng` góc dưới phải tránh launcher `SupportTools`.
  - `Scrolled` (`.is-scrolled`): Nền kính sáng `rgba(250,252,255,0.98)`, chữ `#183653`, `.brand` bỏ nền pill sạch.
  - `Submenu open` (`hover` hoặc `focus-within`): Bảng submenu rộng `min(340px, 90vw)`, bán kính `12px`, `z-index: 50`, đóng ngay bằng `Escape` và trả focus về trigger.
  - `No-JS / Reduced-data / Video error fallback`: Giữ hiển thị trực tiếp màn kết có logo + slogan + 2 CTA trên nền `#f2f7fc` không mất tương phản.

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **Breakpoints (`320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`):** `<1280px` giữ hàng header trắng tách riêng (`72px`/`80px`), màn kết tự giãn theo nội dung, 2 CTA xếp dọc `width: 100%` ở `<=520px`, `0px` tràn ngang; `>=1280px` giữ overlay + safe-zone.
- **Keyboard & Focus:** `Tab` qua logo → 7 mục chính (`Enter`/`Space`/`ArrowDown` mở submenu, `Escape` đóng) → Search/Saved/Locale → 2 CTA màn kết → Replay/Mute; `:focus-visible` `>=2px` tương phản cao.
- **200% Zoom & Reduced Motion:** Ở zoom `200%`, không cắt slogan hay che 2 CTA; khi `prefers-reduced-motion: reduce`, tắt hoàn toàn `@keyframes hero-space-settle` và `hero-brand-rise` (`0ms`, `T0`).

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-01` → `AC-PUB-04`)
- `AC-PUB-01`: Tương phản logo/chữ header trên màn kết (`1440×900`, `1920×1080`), giữ scrim ngang trung tâm + top-veil (`REV-C-06`), không nhảy kích thước `104×60px`, bỏ pill khi `.is-scrolled`.
- `AC-PUB-02`: Submenu `"Dịch vụ"` ở `1440×900`/`1920×1080` thỏa `subnav.bottom (<=324px) <= heroFinishLogo.top (>=333px)` VÀ `0px` đè slogan/CTA; ở `1280×800` giữ `0px` đè slogan/CTA và 2 CTA trong fold; `Escape` đóng & trả focus.
- `AC-PUB-03`: Mobile/tablet (`320×740`, `390×844`, `768×1024`, `1024×768`) + zoom `200%` + 5 locale: `0px` tràn ngang, mọi nút `>=44×44px`.
- `AC-PUB-04`: Loading poster `16:9` ổn định, `prefers-reduced-motion: reduce` tắt animation (`0ms`), lỗi tải video không tạo khung đen chết mất CTA.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Trạng thái PO
- **Phụ thuộc:** Không phụ thuộc nguồn bên ngoài.
- **Effort ước lượng:** `0.5–1 ngày` (chỉ CSS + Playwright rect/contrast regression).
- **Rủi ro hồi quy:** Thấp — kiểm tra kỹ chuyển pha `<1280px` và `.is-scrolled` không để khung nền thừa quanh logo.
- **Tác động CMS:** **Không chặn D/E/F/G.** Không sửa `Home.tsx`, `Header.tsx` (`SearchPanel`), hay `home-intro` block; đồng bộ `sprint-navigation.css` với **D** khi tích hợp.
- **Trạng thái PO (`DEC-PUB-01`):** **`CONDITIONAL APPROVAL (`OPT-01A`)`** — có hiệu lực sau khi H1.5 Round 2 xác nhận `REV-C-02` & `REV-C-06`.

---

## `SPEC-PUB-02` — Chuyển đổi Dịch vụ B2B: So sánh Mô hình trên Mobile (`/services`) & Thống nhất 1 Luồng F01 (`/services/:slug`)

- **ID & Trạng thái:** `SPEC-PUB-02` · **`CONDITIONAL PO APPROVAL (`OPT-02A` + `CNT-021..025`) — CHỜ H1.5 ROUND 2`**
- **Phân loại thay đổi:** **UX Defect Fix (Mobile comparison `390px`)** + **Unified F01 (`OPT-02A`)** + **Copy Candidate (`CNT-021..025`)**.
- **Quyết định PO (`DEC-PUB-02`):** Approve **`OPT-02A` + `CNT-021..025`** (mobile thẻ xếp cặp `0` cuộn ngang; 1 form F01 inline duy nhất cuối trang chi tiết dịch vụ).

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** `IMP-18`, `DEC-UI-09`, `FND-H1-05`, ảnh `H1-services-compare-390x844.webp` & `H1-services-compare-1440x900.webp`, log `h1-supplement.json` (`serviceDetailF01: {ctaButtons: 3, inlineForms: 1}`), Group B `COPY-CANDIDATE.md` (`CNT-021..025`), `src/pages/info/ServicesPages.tsx#L16-83,L205-228`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Trên `/services` (`390×844`):** Bảng so sánh 3 cột ép `min-width: 620px` trong hộp cuộn ngang tĩnh; caption bị cắt giữa chữ (`"...hai mô hình nhân lực ph"`), cột 2 cắt lửng và **toàn bộ cột 3 (`Cho thuê lao động`) bị khuất khỏi màn hình**.
  2. **Trên `/services/:slug` (4 dịch vụ B2B):** Trang đồng thời render nút mở **modal F01** ở đầu trang (`openContact`) và **biểu mẫu F01 inline đầy đủ** ở cuối trang (`<InfoContact/>`), tạo 2 luồng nhập nháp rời rạc.
  3. **Mô tả ngắn 5 dịch vụ (`CNT-021..025`):** Group B đã biên tập sắc nét hơn cho nhà máy/FDI mà vẫn không bịa SLA hay số giấy phép cho thuê lao động.
- **Tác động hành trình:** Phễu chuyển đổi doanh thu B2B chính. Đọc trọn 2 mô hình trên điện thoại và đi thẳng vào **1 biểu mẫu F01 duy nhất** loại bỏ ma sát chuyển đổi.

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng:**
  - Giữ đúng 5 dịch vụ Minh Đức (`labor-supply`, `labor-leasing`, `recruitment`, `college-admissions`, `hr-consulting`), icon `lucide-react`, 4 tiêu chí so sánh trung thực (không bịa SLA/cam kết, giữ `MDU-DEC-GATE-02`), bảng chi phí tham khảo, FAQ, và trường/validation F01 (`LOCK-07`).
  - Giữ rẽ nhánh riêng cho `/services/college-admissions` dẫn sang `/education?form=F05#dang-ky` và `?form=F06#dang-ky` (không render form F01 inline — `REV-C-06`).
- **Thay đổi chính xác (`OPT-02A` + `CNT-021..025`):**
  1. **So sánh 2 mô hình đáp ứng trên `/services`:**
     - **Desktop/Tablet (`>=768px`):** Giữ nguyên bảng 3 cột `table` ngữ nghĩa (`caption`, `thead`, `th scope="row"`), bổ sung nút chọn nhanh `"Tư vấn Cung ứng"` / `"Tư vấn Cho thuê"` gắn sẵn tên dịch vụ vào F01.
     - **Mobile (`<768px`, gồm `320×740` & `390×844`):** Chuyển bảng sang **bố cục thẻ so sánh theo từng tiêu chí (stacked criterion cards)** bằng CSS responsive dùng `data-label` trên 1 cấu trúc bảng ngữ nghĩa duy nhất: mỗi tiêu chí là 1 thẻ xếp cặp gồm `Giới thiệu & cung ứng nhân lực` và `Cho thuê lao động` hiển thị trọn vẹn **0 cuộn ngang, 0 cắt chữ**.
  2. **Thống nhất 1 luồng F01 duy nhất trên `/services/:slug` (`OPT-02A` đã chốt):**
     - Nút CTA chính ở đầu trang `"Gửi nhu cầu nhân lực"` (và các CTA phụ trong thân trang) **cuộn mượt (`scrollIntoView` tôn trọng `reduced-motion`) và đặt focus trực tiếp vào form F01 inline duy nhất ở cuối trang (`#service-inquiry`)** với trường `service` đã chọn sẵn — **không mở modal F01 thứ hai trùng lặp**.
     - *(Trang danh mục `/services` không có form inline nên nút `"Gửi nhu cầu nhân lực"` vẫn mở Modal F01 dùng chung).*
  3. **Áp dụng copy ứng viên `CNT-021..025`:** Nâng cấp mô tả ngắn & chi tiết 5 dịch vụ khớp hoàn toàn với **CMS Block 2 `service-<slug>`** (`CMS-P02` / `DEC-CMS-03`), giữ disclaimer pháp lý tại FAQ (`GAP-05`).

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
- `AC-PUB-06`: `/services` `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080` + zoom `200%` giữ bảng chuẩn / tự gập ở zoom `200%`, nút tư vấn chọn sẵn dịch vụ.
- `AC-PUB-07`: 4 trang chi tiết B2B chỉ có đúng 1 form F01 `#service-inquiry`, CTA cuộn & focus đúng đích; `/services/college-admissions` tiếp tục rẽ nhánh sang `/education?form=F05#dang-ky` & `?form=F06#dang-ky` (`0` form F01 inline — `REV-C-06`).
- `AC-PUB-08`: F01 lỗi bắt buộc & thành công `DEMO-xxxx` đi SPA tới `/admin-demo`.
- `AC-PUB-09`: Tương thích CMS Block 2 `service-<slug>` (`CMS-P02`/`DEC-CMS-03`/`AC-CMS-07`) + banner fallback VI ở `/en/services/:slug`.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Trạng thái PO
- **Phụ thuộc:** Chờ CMS **E (W2A)** hoàn tất nối `service-<slug>` trong `ServicesPages.tsx`.
- **Effort ước lượng:** `1–1.5 ngày`.
- **Rủi ro hồi quy:** Trung bình — cập nhật `tests/s2-b2b-flows.mjs` và `tests/v14-forms-demo.mjs` theo `OPT-02A`.
- **Tác động CMS (Tệp dùng chung):** Chạm `src/pages/info/ServicesPages.tsx` (**E**), `src/pages/info/data.ts` (**D + E**) và `src/i18n-catalogs/` (**D**). Không chặn E/F/G hiện tại.
- **Trạng thái PO (`DEC-PUB-02`):** **`CONDITIONAL APPROVAL (`OPT-02A` + `CNT-021..025`)`** — có hiệu lực sau khi H1.5 Round 2 xác nhận `REV-C-06`.

---

## `SPEC-PUB-03` — Phễu Việc làm B2C / F03 (`/jobs`, `/jobs/:slug`, `/saved-jobs`) & Nhịp đọc Trang chủ (`/`)

- **ID & Trạng thái:** `SPEC-PUB-03` · **`CONDITIONAL PO APPROVAL (Core + `OPT-03A` + `OPT-03B` [`MD002`+`MD006`]) — CHỜ H1.5 ROUND 2`**
- **Phân loại thay đổi:** **UX Enhancement (Empty/Closed CTA, F03 phone guidance, semantic status tokens, Home cadence)** + **PO Approved Options (`OPT-03A` `T22` toast, `OPT-03B` `MD002` + `MD006`)**.
- **Quyết định PO (`DEC-PUB-03`):** Approve **Core + `OPT-03A` + `OPT-03B`** (bật toast lưu việc; đồng bộ **cả `MD002` và `MD006`** sang `"Bắc Ninh (Bắc Giang cũ)"`).

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** `IMP-16`, `DEC-UI-07`, `FND-H1-01`, `FND-H1-05` (`homeHeight_1440=6934px`, `homeHeight_390=8804px`), H1.5 Round 1 `REV-C-01`, `REV-C-05`, `REV-C-07` (`8f42717d`), Group A `T22`, Group B `DLT-06`, `AC-CMS-05`, `src/JobsPages.tsx`, `src/jobs-data.ts#L25,29`, `src/Home.tsx`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Form ứng tuyển F03 (`/jobs/:slug`):** Thiếu dòng gợi ý định dạng SĐT Việt Nam (`VD: 0912 345 678`) trước khi bấm gửi.
  2. **Trạng thái rỗng & Tin đã đóng (`/jobs`, `/jobs/:slug`):** `<EmptyJobs>` thiếu lối gọi nhanh Hotline `081 8919666`; thẻ việc làm thiếu badge ngữ nghĩa `--md-success-bg`/`--md-success` (`Đang tuyển`) vs trung tính (`Đã đóng`); tin đóng (`MD005`, `MD007` khi CMS đóng) cần thông điệp đồng bộ theo Group B + nút quay lại tin mở.
  3. **Lưu việc làm (`T22`):** Chưa có toast xác nhận tại chỗ trên điện thoại.
  4. **Địa danh chưa đồng nhất trên cả 2 tin tuyển dụng (`REV-C-01` — phạm vi bổ sung `MD002` của PO):** Kiểm tra `src/jobs-data.ts` cho thấy có **HAI** bản ghi đang dùng `location: 'Bắc Giang'`:
     - **`MD002`** (`src/jobs-data.ts#L25`, `slug: 'kiem-tra-chat-luong-bac-giang'` — *Phạm vi PO bổ sung sau H1.5 Round 1*).
     - **`MD006`** (`src/jobs-data.ts#L29`, `slug: 'dong-goi-thoi-vu-bac-giang'`).
     Nếu chỉ đổi `MD006` mà bỏ sót `MD002`, dropdown `#jobs-location` sẽ xuất hiện đồng thời cả `"Bắc Giang"` lẫn `"Bắc Ninh (Bắc Giang cũ)"`.
  5. **Nhịp đọc Trang chủ `/` (`IMP-16`):** Chiều cao `6934px` (`1440×900`) / `8804px` (`390×844`) tạo khoảng cuộn dài giữa 7 section trong `Home.tsx` + `Footer` (8 khối).

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng từ R2:**
  - **Thanh chip bộ lọc `.jobs-filter-selection` / `.jobs-filter-chip` (`44×44px`), nút `"Xóa bộ lọc"`, khôi phục focus khi gỡ chip, bộ đếm `<p role="status" aria-live="polite">` (`src/JobsPages.tsx#L263-281`, `src/jobs.css#L74-79`) và nền `<EmptyJobs>` (`#L102-109`).**
  - Trạng thái loading hydration `"Đang đọc danh sách đã lưu…"` (`role="status"`, `JobsPages.tsx#L230`) trên `/saved-jobs`.
  - Giữ đủ 8 vị trí mẫu (`MD001`–`MD008`) và **giữ nguyên toàn bộ slug hiện hành** (`kiem-tra-chat-luong-bac-giang`, `dong-goi-thoi-vu-bac-giang`, ...) theo `DEC-CMS-10` / `W1-CONTRACT.md` để không gãy URL hay seed CMS; giữ tách biệt F04 `/careers`; giữ đủ **7 section trong `Home.tsx` + `Footer` (8 khối)** cùng slot `home-intro` (`CMS Block 1`).
  - Giữ nguyên trường, regex `validDemoPhone` (`LOCK-07`) và nhãn nút biên nhận F03 thực tế **`"Xem hồ sơ mẫu"`** (`src/JobsPages.tsx#L413`, `REV-C-07`); việc sửa seed `MD-003` cho `AC-CMS-11` (`FND-H1-01`) do **F+D** thực hiện.
- **Thay đổi chính xác (Core + `OPT-03A` + `OPT-03B` [`MD002`+`MD006`]):**
  1. **Nâng cấp thẻ việc làm, trạng thái rỗng & F03/F04 đóng tin (`/jobs`, `/jobs/:slug`, `/careers`):**
     - Badge trạng thái trên `JobCard` dùng token ngữ nghĩa (`--md-success-bg`/`--md-success` vs trung tính `--md-muted`), đồng bộ `jobs.css#L177` về `var(--motion-t2, 180ms)`.
     - Trong `<EmptyJobs>` (`0` kết quả): bổ sung nút phụ `Liên hệ Hotline 081 8919666` (`min-height: 44px`) bên cạnh `"Xóa bộ lọc"`.
     - Trong Modal F03/F04: thêm dòng gợi ý `#f03-phone-hint` nối `aria-describedby`: `"Số di động Việt Nam 10 số, ví dụ: 0912 345 678"` (5 locale).
     - Trang chi tiết tin đóng (`MD005` `/jobs/ky-thuat-bao-tri-bac-ninh`, hoặc tin F03/F04 như `MD007` `/jobs/chuyen-vien-tuyen-dung-bac-ninh` khi CMS đóng): hiển thị banner đóng tuyển theo Group B + nút quay lại tin đang mở + Hotline `081 8919666`, khóa `canSubmitForm === false`.
  2. **Điều tiết nhịp dọc Trang chủ `/`:** Chuẩn hóa khoảng đệm dọc trong `src/home-reference.css` và thu gọn hợp lý `.home-worker-strip` để giảm ~10–14% chiều cao (`<= 6200px` @1440 / `<= 7900px` @390), giữ đủ 7 section `Home.tsx` + `Footer` + `home-intro` CMS Block 1.
  3. **`OPT-03A` (`T22` — Saved-Job Toast, PO Conditional Approval):** Toast gọn góc dưới trái (`left: 16px; bottom: 16px`, tránh `SupportTools` góc dưới phải) trong `4s` (`role="status"`), nút `"Xem việc đã lưu"` (`>=44px`) + nút đóng `×`, dừng đếm khi hover/focus, tắt trượt khi `reduced-motion`.
  4. **`OPT-03B` (Phạm vi `MD002` + `MD006`, PO Conditional Approval — `REV-C-01`):**
     - Đồng bộ trường `location` của **cả `MD002` (`src/jobs-data.ts#L25`) và `MD006` (`src/jobs-data.ts#L29`)** từ `'Bắc Giang'` sang **`'Bắc Ninh (Bắc Giang cũ)'`** (giữ nguyên slug `kiem-tra-chat-luong-bac-giang` và `dong-goi-thoi-vu-bac-giang`).
     - Dropdown `#jobs-location` chỉ còn duy nhất 1 tùy chọn `"Bắc Ninh (Bắc Giang cũ)"` (`0` tùy chọn `"Bắc Giang"` rời rạc).
     - Điều kiện kiểm thử bắt buộc khi triển khai: cập nhật đồng bộ `tests/reviewer-locales.mjs`, `tests/jobs-sprint1.mjs` và sinh lại 4 tệp locale (`en`, `zh`, `ko`, `ja`) theo `COPY-CANDIDATE.md` §4.2 (`Bắc Ninh (formerly Bắc Giang)` / `北宁（原北江）` / `박닌(구 박장)` / `バクニン（旧バクザン）`).

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/jobs`, `/jobs/:slug`, `/saved-jobs`, `/careers`, `/` (5 locale).
- **Components & CSS dự kiến chạm:** `src/JobsPages.tsx`, `src/jobs.css`, `src/jobs-data.ts` (**phối hợp D + F**, vì `src/cms-demo-seeds.ts` của D import trực tiếp — `REV-C-05`), `src/Home.tsx`, `src/home-reference.css`, `src/i18n-catalogs/v18-jobs.json`, `src/i18n-catalogs/jobs.json`, `tests/reviewer-locales.mjs`, `tests/jobs-sprint1.mjs`.
- **Tương thích CMS (`CMS-P02/03`, `DEC-CMS-03/10`, `AC-CMS-05`):** Giữ `MD001`–`MD008` slugs/IDs, `canSubmitForm('F03'|'F04', id)`, `home-intro` (CMS Block 1), và `HomeEditorial` (`publishedSeq` không đè `leadArticle`).

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy `/jobs`:** Masthead → Bộ lọc chính/nâng cao → Thanh chip đang bật `.jobs-filter-selection` + số kết quả `role="status"` (kế thừa R2) → Thẻ việc làm với badge ngữ nghĩa → Khối Đồng hành & hỗ trợ người lao động.
- **Trạng thái biên:** *Loading* (`/saved-jobs` `"Đang đọc danh sách đã lưu…"` `role="status"`); *Active Filter Chips* (kế thừa R2, gỡ chip trả focus sang chip liền kề hoặc `#jobs-query`); *Empty (`0` kết quả)* (nút `"Xóa bộ lọc"` + Hotline `081 8919666`); *Closed Job* (`MD005` F03 & `MD007` F04 khóa nút nộp đơn + banner); *Error/Success F03* (gợi ý SĐT + biên nhận `DEMO-xxxx` + nút `"Xem hồ sơ mẫu"` + `"Tạo đơn thử mới"`).

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** Thanh chip tự xuống dòng gọn, mọi nút chip/Bookmark/Hotline đạt `>=44×44px`; `/ja/jobs/` & `/ko/jobs/` `0px` tràn ngang; toast `OPT-03A` neo góc dưới trái không đụng `SupportTools` góc dưới phải.
- **Keyboard, 200% Zoom & Reduced Motion:** Gỡ chip bằng `Enter`/`Space` khôi phục focus xác định (chip kế tiếp hoặc `#jobs-query`); ở zoom `200%`, thẻ việc làm xếp 1 cột sạch; `jobs.css#L177` đưa về `var(--motion-t2, 180ms)` và toast tắt trượt khi `prefers-reduced-motion: reduce`.

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-10` → `AC-PUB-14`)
- `AC-PUB-10`: Hồi quy chip bộ lọc `44px`, `role="status"`, khôi phục focus xác định trên `/jobs` & loading `/saved-jobs` (`320`, `390`, `1440px`, `vi/en/ja`).
- `AC-PUB-11`: Trạng thái rỗng `0` kết quả có đủ `"Xóa bộ lọc"` + `Hotline 081 8919666` (`>=44px`).
- `AC-PUB-12`: F03 tại `/jobs/cong-nhan-lap-rap-bac-ninh` (`MD001`) có `#f03-phone-hint`, chặn SĐT/tệp sai, tạo `DEMO-xxxx` kèm nút `"Xem hồ sơ mẫu"` (`REV-C-07`) & `"Tạo đơn thử mới"`.
- `AC-PUB-13`: Tin đóng F03 (`/jobs/ky-thuat-bao-tri-bac-ninh` `MD005`) & tin nội bộ đóng F04 (`/jobs/chuyen-vien-tuyen-dung-bac-ninh` `MD007` khi CMS đóng, `AC-CMS-05`) hiện banner/badge 5 locale, khóa nộp đơn.
- `AC-PUB-14`: Nhịp đọc `/` (`<=6200px` @1440 / `<=7900px` @390) + `home-intro` CMS Block 1 + `OPT-03A` (`T22` toast góc dưới trái) + `OPT-03B` (cả `MD002` và `MD006` hiển thị `"Bắc Ninh (Bắc Giang cũ)"`, dropdown `#jobs-location` không còn `"Bắc Giang"`, giữ nguyên 2 slug — `REV-C-01`).

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Trạng thái PO
- **Phụ thuộc:** Chờ CMS **F (W2B)** hoàn tất `JobsPages.tsx`, **E (W2A)** hoàn tất `Home.tsx`, và **D** đồng bộ `src/jobs-data.ts` với `src/cms-demo-seeds.ts` (`REV-C-05`).
- **Effort ước lượng:** `1.5–2 ngày`.
- **Rủi ro hồi quy:** Trung bình — giữ nguyên query params bộ lọc, 2 slug `MD002`/`MD006`, cập nhật `tests/reviewer-locales.mjs` & `tests/jobs-sprint1.mjs`.
- **Tác động CMS (Tệp dùng chung):** Chạm `src/JobsPages.tsx` (**F**), `src/jobs-data.ts` (**D + F**), `src/Home.tsx` (**E**). Không chặn CMS W1/W2.
- **Trạng thái PO (`DEC-PUB-03`):** **`CONDITIONAL APPROVAL (Core + `OPT-03A` + `OPT-03B` [`MD002`+`MD006`])`** — có hiệu lực sau khi H1.5 Round 2 xác nhận `REV-C-01`, `REV-C-05`, `REV-C-07`.

---

## `SPEC-PUB-04` — Độ tin cậy & Trạng thái F05/F06 trên Tuyển sinh (`/education`, `/education/:slug`)

- **ID & Trạng thái:** `SPEC-PUB-04` · **`CONDITIONAL PO APPROVAL (TRỌN GÓI) — CHỜ H1.5 ROUND 2`**
- **Phân loại thay đổi:** **Design-System Defect Fix (`education.css#L27,33`)** + **Copy/Trust Consolidation (`DLT-07`/`CNT-030`)** + **Visual Spec cho `DEC-CMS-11` (`AC-CMS-05(4c)` F06 Closed-Program UI)**.
- **Quyết định PO (`DEC-PUB-04`):** Duyệt trọn gói `SPEC-PUB-04`.

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** Group B `DLT-07`, `COPY-CANDIDATE.md` (`CNT-030` & copy guard F06), `DEC-CMS-11` / `AC-CMS-05` (`1ae65b1d`), H1.5 Round 1 `REV-C-03` & `REV-C-05` (`8f42717d`), `src/education.css#L27,33`, `H1-F06-receipt-1440x900.webp`, `src/Education.tsx`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Lệch Design System (`src/education.css#L27,33`):** `.education-form-card` (dòng `27`) có `border-radius: 0` và viền đỉnh `#df4844`; `input`/`select`/`textarea` (dòng `33`) dùng `border-radius: 3px`.
  2. **Lặp nhãn minh họa dày đặc (`DLT-07`):** Cụm *"dữ liệu giả định"* / `"(minh họa)"` lặp trong mô tả, thẻ, `<option>` và hộp ghi chú.
  3. **Thiếu thiết kế UI cho trạng thái `Tạm đóng đăng ký` (`DEC-CMS-11` / `AC-CMS-05`):** R2 chưa có badge đóng tuyển trên thẻ, hộp cảnh báo `role="alert"` trên F06 tại **mọi đường vào** (kể cả khi mở trang chi tiết chương trình ĐANG MỞ rồi đổi dropdown sang chương trình ĐANG ĐÓNG — `AC-CMS-05(4c)` / `REV-C-03`), và nút 1 chạm chuyển sang F05 bảo toàn nháp.
  4. **Điều hướng hình thức học sơ sài:** `"Từ xa"` và `"Chính quy"` hiện là link gạch chân đơn điệu.

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng:**
  - Giữ đúng 3 chương trình mẫu (`tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`), 2 hình thức học (`Từ xa`, `Chính quy`), active nav tại **`Dịch vụ`** (`IMP-11`).
  - Giữ tab `F05` (`?form=F05#dang-ky`) và `F06` (`?form=F06#dang-ky`), đồng bộ URL, bảo toàn nháp (`drafts`), trường bắt buộc/tùy chọn và `AttachmentPicker` (`LOCK-07`).
  - Giữ quy tắc `DEC-CMS-11`: `""` (`Chưa chọn`) và `"other"` (`Khác / Chưa rõ`) vẫn nộp F06 bình thường; chỉ chặn F06 khi chương trình đang chọn ở `<select name="program">` có `publishedVersion.status === 'closed'` tại **mọi đường vào** (`/education?form=F06`, `/education/<closed-slug>?form=F06`, và `/education/<open-slug>?form=F06` khi người dùng đổi dropdown sang chương trình đóng — `AC-CMS-05(4c)`); `F05` luôn mở.
- **Thay đổi chính xác:**
  1. **Đồng bộ Design System cho `/education*`:** `.education-form-card` → `border-radius: 12px`, viền trên `4px solid var(--md-red)`; mọi `input`/`select`/`textarea` → `border-radius: 8px`, border `--md-control-border`; `.education-mode-links` → pill neo có bộ đếm (`Từ xa (2)`, `Chính quy (1)`, `min-height: 44px`, `border-radius: 999px`).
  2. **Hợp nhất công bố prototype thành 01 banner ngữ cảnh (`DLT-07` / `CNT-030`):** Đặt **01 banner minh bạch** ở đầu phần chương trình trên `/education` và `/education/:slug` theo câu chữ Group B `CNT-030`; gỡ lặp thừa `(minh họa)` trong mô tả thẻ và `<option>`.
  3. **Thiết kế đầy đủ UI trạng thái `Tạm đóng đăng ký` trên F06 & Lối chuyển F05 (`DEC-CMS-11` / `AC-CMS-05`):**
     - Badge trạng thái trên thẻ & chi tiết (`Đang mở nhận hồ sơ` `--md-success-bg`/`--md-success`; `Tạm đóng đăng ký` `--md-warning-bg`/`--md-warning-ink`).
     - Trong tab F06 ở bất kỳ đường vào nào (kể cả khi đang ở `/education/chinh-quy-cong-nghe?form=F06#dang-ky` rồi đổi dropdown sang `tu-xa-quan-tri` đang đóng — `REV-C-03`): hiện ngay hộp cảnh báo `role="alert"` (`tabIndex=-1`) với copy Group B + nút 1 chạm **`Chuyển sang Tư vấn tuyển sinh (F05)`** (`min-height: 44px`) mang theo họ tên, SĐT và chương trình đang chọn sang tab F05. Chặn submit F06 (`0` biên nhận `DEMO-xxxx`) và focus vào hộp `role="alert"`.

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/education`, `/education/tu-xa-quan-tri`, `/education/chinh-quy-cong-nghe`, `/education/tu-xa-ke-toan` (5 locale).
- **Components & CSS dự kiến chạm:** `src/Education.tsx` (**F**), `src/education.css`, `src/education-data.ts` (**phối hợp D + F**, vì `src/cms-demo-seeds.ts` của D import trực tiếp — `REV-C-05`), `src/i18n-catalogs/education.json` (**D**).
- **Tương thích CMS (`CMS-P03`, `DEC-CMS-11`, `AC-CMS-05`):** Khớp 1-1 với `canSubmitForm('F06', selectedProgram)` và `publishedVersion.status` do **F (W2B)** nối trong `Education.tsx`.

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Hierarchy `/education`:** Masthead ảnh ý niệm `learning-space.webp` → 01 Banner công bố dữ liệu minh họa → Pill nhảy nhanh `Từ xa (2)` / `Chính quy (1)` → Danh sách chương trình theo nhóm (badge `Đang mở`/`Tạm đóng`) → Khối biểu mẫu 2 cột (`F05` | `F06`).
- **Trạng thái tương tác & biên:** *Open* (F05/F06 tạo `DEMO-xxxx`); *Closed (`DEC-CMS-11` / `AC-CMS-05(4c)`)* (badge hổ phách, F05 gửi thành công, F06 hiện `role="alert"` + nút 1 chạm sang F05 + `0` biên nhận tại mọi đường vào); *File Error* (`>5 MB`/sai định dạng báo lỗi inline không mất text); *Draft Switching* (bảo toàn nháp giữa F05 ↔ F06); *Long locale text (`en`, `zh-Hans`, `ko`, `ja`)* không tràn ở `320px`.

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** Form 1 cột, 2 tab `F05`/`F06` chia đều (`min-height: 44px`), hộp cảnh báo F06 và nút chuyển F05 full-width `44px`, `0px` tràn ngang trên cả 5 locale.
- **Keyboard, 200% Zoom & Reduced Motion:** Hộp `role="alert"` nhận focus ngay khi F06 bị chặn submit; zoom `200%` xếp 1 cột gọn; không dùng hiệu ứng lắc/nhảy khi báo lỗi (`T0`–`T1`).

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-15` → `AC-PUB-19`)
- `AC-PUB-15`: Input `8px`, card `12px`, pill `44px`, đúng 01 banner minh họa, `0px` tràn ngang ở `320px`.
- `AC-PUB-16`: F06 với chương trình `closed` tại **cả 3 đường vào** (`/education?form=F06`, `/education/tu-xa-quan-tri?form=F06`, và `/education/chinh-quy-cong-nghe?form=F06` đổi dropdown sang `tu-xa-quan-tri` — `REV-C-03`), trên `320×740`, `390×844`, `1440×900` và cả 5 locale: hiện badge + `role="alert"`, chặn submit tạo `0` biên nhận, focus vào alert.
- `AC-PUB-17`: Nút chuyển 1 chạm từ cảnh báo F06 đóng sang tab F05 bảo toàn tên/SĐT/chương trình và gửi F05 thành công.
- `AC-PUB-18`: Chọn `""`, `"other"` hoặc chương trình đang mở trên F06 gửi thành công `DEMO-xxxx`.
- `AC-PUB-19`: Kiểm lỗi tệp `>5 MB` / `>3 tệp` + zoom `200%`.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Trạng thái PO
- **Phụ thuộc:** Phối hợp sát với **D + F (W2B)** trên `src/Education.tsx` và `src/education-data.ts` (`REV-C-05`).
- **Effort ước lượng:** `1 ngày`.
- **Rủi ro hồi quy:** Thấp — giữ nguyên tên field, URL query `?form=F05|F06` và quy tắc `""`/`"other"` (`tests/v14-forms-demo.mjs`, `AC-CMS-05`).
- **Tác động CMS (Tệp dùng chung):** Chạm `src/Education.tsx` (**F**), `src/education-data.ts` (**D + F**) và `src/i18n-catalogs/education.json` (**D**). Không chặn W2B.
- **Trạng thái PO (`DEC-PUB-04`):** **`CONDITIONAL APPROVAL (TRỌN GÓI)`** — có hiệu lực sau khi H1.5 Round 2 xác nhận `REV-C-03` & `REV-C-05`.

---

## `SPEC-PUB-05` — Template Nội dung, Tin cậy Pháp nhân, 5-Locale & Chuẩn hóa Token (`/about-us`, `/contact`, `/news`, `404`)

- **ID & Trạng thái:** `SPEC-PUB-05` · **`CONDITIONAL PO APPROVAL (+ `OPT-05A`) — CHỜ H1.5 ROUND 2`**
- **Phân loại thay đổi:** **Defect Fixes (`FND-H1-03`, `FND-H1-04`, `FND-H1-05`, `FND-H1-06`, `DLT-02`, `REV-C-04`, `REV-C-05`, `REV-C-07`)** + **Brand Copy Standardization (`DLT-05`)**.
- **Quyết định PO (`DEC-PUB-05`):** Approve **trọn gói + `OPT-05A`** (`Hai Phong`/`Hai Duong` ASCII trên `/en/about-us`); giữ nguyên tên hiển thị `"Cty TNHH MD668 VINA"` trên Google Maps Phúc Long kèm chú thích trung thực trên website (việc đổi trên Google Maps nằm ngoài code và không phải blocker prototype).

### 1. Vấn đề, nguồn và tác động hành trình
- **Nguồn:** H1 `FND-H1-03`–`06`, H1.5 Round 1 `REV-C-04`, `REV-C-05`, `REV-C-07` (`8f42717d`), Group B `DLT-02`, `DLT-05`, `COPY-CANDIDATE.md` (`CNT-002`, `CNT-015`, `CNT-033`), ảnh `H1-contact-1440x900.webp`, `H1-about-top-1440.webp`, code `src/pages/info/AboutPage.tsx#L20-26`, `src/masthead-photography.css#L71-74`, `src/pages/info/data.ts#L2-12`, `src/shared.tsx#L6,87`.
- **Thực trạng trên R2 (`0bee09bf`):**
  1. **Ảnh masthead `/contact` bị cắt bảng hiệu (`FND-H1-03`, `REV-C-07`):** `src/masthead-photography.css#L71-74` render ảnh dọc `contact-team.webp` (`3000×4000`, `3:4`) qua CSS `::after` background trong băng ngang, làm cắt nửa trên bảng hiệu và không có phần tử `<img>` ngữ nghĩa (`alt`, `naturalWidth`).
  2. **Ảnh masthead `/about-us` & thiếu neo Ban lãnh đạo:** Scrim đen đáy ảnh `team-flag-salute.webp` phủ tối gương mặt tập thể; `ChapterNav` bỏ sót `#leadership` (`SPEC-R2-04`).
  3. **Tên hiển thị trên Google Maps Phúc Long (`cid=10667900336702973064`):** Bản đồ nhúng hiển thị nhãn `"Cty TNHH MD668 VINA"` chưa có câu chú thích trung thực ngay cạnh thẻ địa chỉ.
  4. **Không đồng nhất tên thương hiệu 5 locale & địa danh EN (`DLT-05`, `FND-H1-04`):** Trộn `Minh Đức`/`Minh Đức Vina`/`明德`/`민득`/`ミンドゥック`; `/en/about-us` giữ dấu `Hải Phòng`/`Hải Dương`. *(Nút pause `FeaturedNews` tại `EditorialPages.tsx#L67` đã được dịch qua `@i18n` `v18-news.json` → không chạm `EditorialPages.tsx`.)*
  5. **Tồn dư kỹ thuật & HR2B (`IMP-07`, `IMP-10`, `IMP-20`, `REV-C-04`, `REV-C-05`):**
     - `NotFound` (`404`, `src/shared.tsx#L87`) vẫn dùng `.page-hero` cũ.
     - Còn 4 rule CSS ngoài thang `T0–T4`: `editorial-reference.css#L77` (`260ms`), `jobs.css#L177` (`160ms`), `home-video-gallery.css#L60-61` (`150ms`), `info.css#L68,76` (`animation: .3s`).
     - Còn **3 dead export HR2B** (`uploads` tại `src/pages/info/data.ts#L2`, `assets` tại `src/pages/info/data.ts#L3-12`, `MEDIA` tại `src/shared.tsx#L6`) và key cũ `"Prototype · Hình ảnh tham chiếu từ HR2B"` trong `src/i18n-catalogs/common.json#L278-282`.
     - **Phân định rõ CMS Media Picker (`REV-C-04`):** Kiểm tra `PR #32` (`334cf974`, `src/cms-demo-seeds.ts#L35-43`) xác nhận **D đã đăng ký trực tiếp** `business-team.webp` & `admissions-seminar.webp` đủ `21 ảnh thật + 4 ảnh ý niệm = 25` (`0` HR2B) độc lập khỏi `src/media-manifest.json`; trong khi `public/assets/editorial/` chỉ có file gốc đơn lẻ (không có `-480/-960` trong `public/optimized/`). Vì vậy **KHÔNG** chèn thiếu `variants` vào `src/media-manifest.json`.

### 2. Phần kế thừa từ R2/P2 & Phần thay đổi chính xác
- **Kế thừa nguyên trạng:**
  - Giữ toàn bộ 4 neo menu Giới thiệu (`/about-us#profile`, `#history`, `#partners`, `#achievements`) + redirect `/e-brochure` (v24), 4 lãnh đạo khung `4:5` (`50% 20%`), 4 ảnh thật `#activities`, 3 địa chỉ/hotline/email/MST `2400877085`, 15 bài viết seed `/news` với slug khóa (`DEC-CMS-10`), `FeaturedNews` `@i18n`, 3 sự kiện mẫu `/events` ngoài CMS W1 (`DEC-CMS-03`), và payload/URL biên nhận `createDemoSubmission` (`/admin-demo?type=F01|F02&id=DEMO-xxxx`, `AC-CMS-11`).
- **Thay đổi chính xác:**
  1. **Sửa Masthead `/contact` (chuyển sang `<img>` thực — `REV-C-07`) & `/about-us` + neo `#leadership`:**
     - **`/contact`:** Gỡ hoàn toàn background CSS `::after` trên `.contact-page-v18` (`src/masthead-photography.css#L71-74`) và chuyển sang **split-card masthead chứa thẻ `<img src="..." alt="..." />` thực** tôn trọng tỷ lệ ảnh gốc (`3:4` hoặc `4:3`, bo góc `12px`, `0` cắt bảng hiệu; mobile xếp ảnh ngay dưới chữ, `max-height: 280px`). Tiêu đề đổi sang `"Liên hệ Minh Đức Vina"`.
     - **`/contact` (thẻ Phúc Long — ghi chú trung thực không suy diễn pháp nhân lịch sử):** Giữ nguyên iframe Google Maps `cid=10667900336702973064` và thêm ngay dưới địa chỉ Phúc Long dòng chú thích trung thực: *"Tên hiển thị hiện tại trên Google Maps: `Cty TNHH MD668 VINA` — địa điểm tiếp nhận của Công ty TNHH Nhân lực Minh Đức Vina (MST: 2400877085)."* (Việc cập nhật tên trên Google Maps nằm ngoài code và không phải blocker prototype.)
     - **`/about-us`:** Thu gọn scrim đáy `<= 34%` (hoặc đặt tiêu đề `"Về Minh Đức Vina"` trên dải sáng dưới ảnh) với `object-position: 50% 35%` để sáng rõ bảng hiệu lẫn mặt tập thể; thêm mục **`Ban lãnh đạo` (`#leadership`)** vào `ChapterNav` nội trang (giữ đúng 7/14 menu chính).
  2. **Chuẩn hóa thương hiệu 5-Locale (`DLT-05`) & `OPT-05A` (PO Conditional Approval):**
     - Thống nhất Latin **`Minh Đức Vina`** trong tiêu đề chính, metadata, Footer (`Khám phá Minh Đức Vina`) và mobile drawer trên cả 5 ngôn ngữ.
     - Áp dụng **`OPT-05A`** tại `/en/about-us`: dùng ASCII chuẩn quốc tế (`Hai Phong`, `Hai Duong`) để vượt qua bộ quét dấu tiếng Việt tự động (`FND-H1-04`).
  3. **Kế hoạch dọn tài nguyên HR2B an toàn có kiểm tham chiếu (`REV-C-04`, `REV-C-05`):**
     - **Bước 1 — Bắt buộc kiểm tham chiếu trước khi xóa:** Trước khi xóa bất kỳ export, key hay tệp vật lý nào, chạy `git grep` trên toàn bộ `src/`, `tests/`, `scripts/` để xác nhận `0` trang/component/test đang sử dụng, tuyệt đối không làm hỏng trang hoặc `responsiveImage()`.
     - **Bước 2 — Dọn 3 dead code export & 1 key i18n thừa (đã kiểm `0` caller trên `0bee09bf`):**
       - Xóa `export const uploads` (`src/pages/info/data.ts#L2`) và `export const assets` (`src/pages/info/data.ts#L3-12`).
       - Xóa `export const MEDIA` (`src/shared.tsx#L6`).
       - Xóa key `"Prototype · Hình ảnh tham chiếu từ HR2B"` (`src/i18n-catalogs/common.json#L278-282`) và sinh lại 4 locale (chuẩn hóa nhãn `"Prototype · Nội dung minh họa"`).
     - **Bước 3 — Tách bạch `media-manifest.json` & 27 tệp HR2B lịch sử (`REV-C-04`):**
       - Whitelist **`21 ảnh thật + 4 ảnh ý niệm = 25` (`0` HR2B)** cho `DEC-CMS-06` được kiểm chứng trực tiếp trên **CMS Media Picker / `src/cms-demo-seeds.ts`** (do **D** sở hữu, H2 kiểm tại `AC-CMS-06`) — không đòi hỏi chèn `editorial/*.webp` vào `src/media-manifest.json`. *(Nếu D về sau cần `responsiveImage()` cho 2 ảnh `editorial/`, phải sinh tệp derivative hợp lệ hoặc khai báo `variants: [{width: 960, src: '/WebMinhDuc/assets/editorial/...'}]` trỏ đúng tệp hiện có và kiểm qua `tests/media.mjs`.)*
       - **Không xóa hàng loạt** 27 tệp trong `public/optimized/mirror/www.hr2b.com/` hay các entry trong `src/media-manifest.json` trước khi rà soát `0` tham chiếu từ `tests/media.mjs`, `scripts/optimize-media.mjs` và các tài liệu flagship lịch sử; đảm bảo `0` request runtime chứa `hr2b`.
  4. **Thống nhất `404` & Token/Motion (`IMP-07`, `IMP-10`, `IMP-20`):**
     - Chuyển `NotFound` (`src/shared.tsx#L87`) sang `<PageMasthead eyebrow="404" ...>` với 2 CTA `>=44px` (`Về trang chủ`, `Tìm việc làm`).
     - Bổ sung semantic tokens vào `src/brand-colors.css` (`--md-success`, `--md-success-bg`, `--md-warning-bg`, `--md-warning-ink`, `--md-on-dark`, `--md-shadow-card`, `--md-shadow-overlay`), đưa 4 rule CSS (`editorial-reference.css#L77`, `jobs.css#L177`, `home-video-gallery.css#L60-61`, `info.css#L68,76`) về `var(--motion-t1..t4)` (`<=320ms`), giữ bảo vệ `RevealFrame` hai chiều chống nhấp nháy.

### 3. Route, Component, Nội dung, Media & Locale
- **Routes:** `/about-us`, `/contact`, `/news`, `/404`, Footer toàn site (5 locale).
- **Components & CSS dự kiến chạm:**
  - *Độc lập CMS (có rào `AC-CMS-11` trên `Contact.tsx`):* `src/pages/info/AboutPage.tsx`, `src/pages/info/about-reference.css`, `src/Contact.tsx` *(chỉ đổi masthead sang `<img>` & thêm chú thích Google Maps Phúc Long; **giữ nguyên `createDemoSubmission` payload & URL biên nhận `/admin-demo?type=F01|F02&id=DEMO-xxxx`** — `REV-C-05`)*, `src/contact-reference.css`, `src/masthead-photography.css`, `src/Footer.tsx`, `src/brand-colors.css`, `src/home-video-gallery.css`, `src/info.css`, `src/editorial-reference.css` (**không chạm `src/EditorialPages.tsx`**).
  - *Phối hợp D:* `src/shared.tsx` (`NotFound` + xóa dead `MEDIA`), `src/pages/info/data.ts` (xóa dead `uploads`/`assets`), `src/i18n-catalogs/common.json` + sinh lại 4 locale. *(Không chạm `src/media-manifest.json` trừ khi D chủ động cập nhật `variants` hợp lệ cùng `tests/media.mjs`.)*

### 4. Thiết kế chi tiết (Hierarchy, Layout, Typography, States)
- **Masthead `/about-us`:** Ảnh `team-flag-salute.webp` giữ rõ bảng hiệu và mặt tập thể; bên dưới là breadcrumb + `ChapterNav` 6 mục nội trang.
- **Masthead `/contact`:** Split-card với tiêu đề `"Liên hệ Minh Đức Vina"` + mô tả bên trái và thẻ `<img>` thực có `alt` bên phải (`0` cắt bảng hiệu); bên dưới giữ 2 cột Bản đồ (có chú thích trung thực tên hiển thị Google Maps) + Thông tin pháp nhân/Form F02/F01.
- **Trang `404`:** `<PageMasthead>` đồng nhất + 2 CTA `Về trang chủ` / `Tìm việc làm` (`>=44px`).
- **Trạng thái biên:** *Missing/Broken `<img>` fallback* giữ `aspect-ratio` trên `--md-surface-blue`; *Long CMS article titles* (`>=90` ký tự) không tràn thẻ ở `320px`; *CMS `publishedSeq`* không ghi đè `leadArticle`/`featuredArticles` (`DEC-CMS-10`).

### 5. Responsive, Accessibility, 200% Zoom & Reduced Motion
- **`320×740` & `390×844`:** `ChapterNav` giữ nút accordion `"Đến một mục"` `>=44px` có `Escape` trả focus; ảnh `<img>` `/contact` xếp dọc dưới chữ, `0px` tràn ngang; 4 ảnh lãnh đạo giữ khung `4:5` (`50% 20%`).
- **`768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`:** Tương phản chữ tiêu đề `>= 4.5:1`; 7 link bản đồ/chỉ đường `/contact` giữ `>=44px`.
- **200% Zoom, Bi-directional Reveal & Reduced Motion:** `RevealFrame` tái hiện hai chiều không nhấp nháy ở ngưỡng, không ẩn phần tử chứa `:focus-within`, tắt hẳn dưới `prefers-reduced-motion: reduce`; `0` transition/animation công khai vượt `320ms` (`T4`).

### 6. AC tóm tắt (`PUBLIC-AC-CANDIDATE.md`: `AC-PUB-20` → `AC-PUB-25`)
- `AC-PUB-20`: `/contact` (`320`–`1440px`) render `<img>` masthead thực (`naturalWidth > 0`, gỡ CSS `::after`, `0` cắt bảng hiệu — `REV-C-07`), chú thích trung thực tên hiển thị Google Maps `"Cty TNHH MD668 VINA"`, 7 link `44px`, tiêu đề `"Liên hệ Minh Đức Vina"`.
- `AC-PUB-21`: `/about-us` scrim `<=34%` (hoặc thanh tiêu đề dưới ảnh) + neo `#leadership` + giữ 7/14 menu chính + `Escape` mobile `ChapterNav`.
- `AC-PUB-22`: Hồi quy `/news` & `/` 5 locale (`FeaturedNews` pause `@i18n`, tiêu đề dài `320px`, `publishedSeq` không ghi đè `leadArticle`/`featuredArticles`).
- `AC-PUB-23`: Chuẩn hóa `Minh Đức Vina` 5 locale (`DLT-05`), `0` key HR2B trong catalog, `OPT-05A` (`Hai Phong`, `Hai Duong`) tại `/en/about-us`.
- `AC-PUB-24`: `404` dùng `.md-page-masthead` + kiểm trạng thái lỗi tải `<img>` giữ `aspect-ratio`.
- `AC-PUB-25`: Kiểm tĩnh CSS `T0–T4 <=320ms`, `0` dead export HR2B (`uploads`, `assets`, `MEDIA` — `REV-C-05`), `0` request mạng `hr2b`, tách bạch kiểm whitelist `21+4=25` tại `cms-demo-seeds.ts` / `AC-CMS-06` (`REV-C-04`), kiểm `tests/media.mjs` không hỏng trang nào, bảo toàn `RevealFrame` hai chiều & `test:hydration`/`test:seo` `exit=0`.

### 7. Phụ thuộc, Effort, Rủi ro, Tác động CMS & Trạng thái PO
- **Phụ thuộc:** Không phụ thuộc nguồn ngoài (cập nhật Google Maps Phúc Long nằm ngoài code và không phải blocker prototype).
- **Effort ước lượng:** `1–1.5 ngày`.
- **Rủi ro hồi quy:** Thấp — chạy `tests/about-anchors.mjs`, `tests/media.mjs`, `test:seo`, `test:hydration`, `audit:i18n`, và kiểm `AC-CMS-11` trên `/contact`.
- **Tác động CMS:** **Không chặn.** Không chạm `EditorialPages.tsx` hay phá `media-manifest.json`.
- **Trạng thái PO (`DEC-PUB-05`):** **`CONDITIONAL APPROVAL (+ `OPT-05A`)`** — có hiệu lực sau khi H1.5 Round 2 xác nhận `REV-C-04`, `REV-C-05`, `REV-C-07`.

---

## 6. Tổng hợp tác động tệp dùng chung gửi MASTER / D (Chỉ triển khai sau H1.5 Round 2 & CMS W2)

> **Cảnh báo chống xung đột sở hữu:** Group C **KHÔNG** chỉnh sửa mã nguồn trong task này. Bảng dưới đây đã cập nhật theo `REV-C-04` và `REV-C-05` (`8f42717d`) để MASTER và **D (Core Integrator)** phân luồng an toàn sau H1.5 Round 2, bảo đảm **0 xung đột với CMS W1/W2 (D/E/F/G)**.

| SPEC | Tệp riêng / Độc lập CMS | Tệp dùng chung với CMS (Phải phối hợp chủ sở hữu) | Rào bảo vệ 16 AC CMS |
|---|---|---|---|
| `SPEC-PUB-01` | `src/hero-media.css` | `src/sprint-navigation.css` (rà soát cùng **D** ở `Header.tsx`) | `0` ảnh hưởng `SearchPanel` hay `home-intro` |
| `SPEC-PUB-02` | `src/pages/info/services-reference.css` | `src/pages/info/ServicesPages.tsx` (**E**), `src/pages/info/data.ts` (**D + E**), `src/i18n-catalogs/v18-services.json` (**D**) | Giữ hook `service-<slug>` (`CMS-P02`, `DEC-CMS-03`, `AC-CMS-04`/`07`) |
| `SPEC-PUB-03` | `src/jobs.css`, `src/home-reference.css` | `src/JobsPages.tsx` (**F**), `src/jobs-data.ts` (**D + F** — imported by `cms-demo-seeds.ts`), `src/Home.tsx` (**E**), `src/i18n-catalogs/*jobs*.json` (**D**), `tests/reviewer-locales.mjs` & `tests/jobs-sprint1.mjs` (**D + H**) | Giữ `MD001`–`MD008` slugs, `canSubmitForm('F03'|'F04')` (`AC-CMS-05`), `home-intro` (`DEC-CMS-03`), `AC-CMS-11` |
| `SPEC-PUB-04` | `src/education.css` | `src/Education.tsx` (**F**), `src/education-data.ts` (**D + F** — imported by `cms-demo-seeds.ts`), `src/i18n-catalogs/education.json` (**D**) | Khớp trực tiếp `DEC-CMS-11` / `AC-CMS-05(4c)` |
| `SPEC-PUB-05` | `src/pages/info/AboutPage.tsx`, `src/pages/info/about-reference.css`, `src/Contact.tsx` *(rào bắt buộc: không đổi `createDemoSubmission` payload hay URL biên nhận `/admin-demo?type=F01|F02&id=DEMO-xxxx` cho `AC-CMS-11`)*, `src/contact-reference.css`, `src/masthead-photography.css`, `src/Footer.tsx`, `src/brand-colors.css`, `src/home-video-gallery.css`, `src/info.css`, `src/editorial-reference.css` | `src/shared.tsx` (**D** — `NotFound` + xóa dead `MEDIA`), `src/pages/info/data.ts` (**D + E** — xóa dead `uploads`/`assets`), `src/i18n-catalogs/common.json` (**D** — xóa key HR2B) | **Không chạm `EditorialPages.tsx` hay `media-manifest.json`**; whitelist `21+4=25` kiểm trên `cms-demo-seeds.ts` (`AC-CMS-06`); bảo toàn `DEC-CMS-10` & `AC-CMS-11` |
