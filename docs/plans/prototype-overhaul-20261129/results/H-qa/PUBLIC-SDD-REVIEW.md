# PUBLIC-SDD-REVIEW — Biên bản Review độc lập Đặc tả Giao diện Công khai (Chặng H1.5)

- **Nhóm thực hiện:** H — QA độc lập, demo và hồ sơ nghiệm thu (`Refs #24`, `Refs #22`)
- **Trạng thái chặng H1.5 hiện tại (Round 2):** **`READY_FOR_IMPLEMENTATION_PLANNING` (`7/7 REV-C-01..07 PASS` · Toàn bộ điều kiện `PO Conditional Approval` đã được đáp ứng — không yêu cầu PO duyệt lại)**
  - *Lịch sử Round 1:* `CHANGES_REQUESTED` (`1 BLOCKING`, `4 MAJOR`, `2 MINOR`) trên PR `#37` @ `b69e4fe017bb0f3c37d182b0b38697f37cb60d0c` (ghi nhận tại PR `#33` @ `8f42717d3612ff23fd3e641e7fd9b4ae6cf3fd58`).
  - *Phiên bản SDD đã kiểm & đạt Round 2 (Pinned Spec SHA):* PR [#37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) (`docs/c-public-sdd-overhaul-20261129`) @ **`dae729523003654cc00b52e96f0cb33af70ece9e`** (`7/7` tệp trong `results/C-design/`, `0` tệp ngoài phạm vi).
- **Ngày hoàn tất Round 2:** `2026-11-29`
- **Nguồn đối chiếu độc lập đã pin:**
  - **Code nền R2:** PR `#19` @ `0bee09bfabafe5e6119906c05156f377eaa70133` (đọc trực tiếp `src/jobs-data.ts`, `src/company.ts`, `src/pages/info/AboutPage.tsx`, `src/pages/info/data.ts`, `src/sprint-navigation.css`, `src/hero-media.css`, `src/education.css`, `src/masthead-photography.css`, `src/media.ts`, `src/media-manifest.json`, `src/shared.tsx`, `public/assets/editorial/`, `tests/reviewer-locales.mjs`, `tests/jobs-sprint1.mjs`).
  - **H1 Evidence:** PR `#33` @ `199658f9d71b23e6989e633668ae8130bb9ee2ed` (`R2-BASELINE-QA.md`, `FINDINGS.csv`, `evidence/`).
  - **Group A Governance Crosswalk:** PR `#31` @ `f0e82782f8eae228087c3c04798e6bcf93d68546`.
  - **Group B Content/Media/Locale:** PR `#30` @ `ae3cf8623f95d7240a08f4f984d2328968a4f939`.
  - **CMS Approved Spec & PO Approval:** PR `#20` @ `1ae65b1daad8471576551fa461e997f696bf4cbb` · PR `#23` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`.
  - **CMS W1 Core Contract & Active W2 Branches:** PR `#32` @ `334cf974946031d405308644b3f39becf995fbda` (`W1-CONTRACT.md`, `src/cms-demo-seeds.ts`, `src/App.tsx`), đối chiếu diff nhánh `origin/feat/cms-e-editorial` và `origin/feat/cms-g-ai-mock`.

> **Ranh giới thẩm quyền (bắt buộc):**
> 1. H1.5 chỉ đánh giá độc lập về kỹ thuật, tính đúng nguồn, tính kiểm chứng được và rào chống xung đột CMS của 5 SPEC (`SPEC-PUB-01`–`05`) & 25 AC (`AC-PUB-01`–`25`). **H tuyệt đối không tự duyệt thiết kế thay Project Owner (`PO Approved`)** và **không biến biên bản review đặc tả thành lệnh cho phép sửa mã nguồn ứng dụng**.
> 2. H không sửa code app và không sửa tệp của Nhóm C; toàn bộ `AC-PUB-01`–`25` giữ trạng thái `NOT_RUN`, toàn bộ `AC-CMS-01`–`16` giữ `NOT_RUN` cho tới khi D bàn giao Integration SHA ở chặng H2.

---

## 1. Tổng hợp chấm điểm 7 cổng kiểm định (`SDD-CHK-01` → `SDD-CHK-07`)

| Cổng | Hạng mục kiểm định | Kết quả Round 1 | Tóm tắt bằng chứng đối chiếu |
|---|---|---|---|
| **SDD-CHK-01** | Pháp nhân, địa danh & nguồn dữ liệu | **CONDITIONAL (`1 MAJOR`)** | **Đạt pháp nhân:** Giữ chuẩn `Công ty TNHH Nhân lực Minh Đức Vina`, `MST: 2400877085`, `0` tham chiếu `minhduccorp.com.vn`, giữ nhãn prototype/tạm cho 4 chỉ số và 4 ảnh lãnh đạo, không bịa SLA/giấy phép. **Thiếu sót địa danh (`REV-C-01`):** `OPT-03B` chỉ nêu đổi `MD006` (`Bắc Giang`) mà **bỏ sót `MD002`** (`src/jobs-data.ts#L25`, `location: 'Bắc Giang'`). |
| **SDD-CHK-02** | Ranh giới baseline đã chốt | **PASS** | Giữ nguyên sitemap 2 cấp 7 nhóm / 14 mục con, 5 ngôn ngữ công khai có quốc kỳ, ADMIN chỉ tiếng Việt (`DEC-CMS-02`), F01–F06 giữ trường/quy tắc tệp/bộ nhớ phiên, `noindex`, `/education*` active tại `Dịch vụ`. |
| **SDD-CHK-03** | Tính quan sát & kiểm thử được của `AC-PUB-01`–`25` | **CONDITIONAL (`2 MAJOR`, `2 MINOR`)** | Cả 25 AC viết đúng khung Route/Viewport/Locale → Trạng thái đầu → Thao tác → Kết quả đo được. Tuy nhiên: (a) công thức `padding-top` trong `SPEC-PUB-01` mâu thuẫn toán học với `AC-PUB-02` tại `1440×900` (`REV-C-02`); (b) `AC-PUB-16` thiếu đường vào đổi dropdown từ trang chương trình đang mở sang chương trình đóng theo `AC-CMS-05(4c)` (`REV-C-03`); (c) lệch nhãn nút `"Xem hồ sơ mẫu"` vs `"Xem hồ sơ mẫu F03"` và CSS `::after` vs `<img>` (`REV-C-07`). |
| **SDD-CHK-04** | Trạng thái biên (Edge states) | **PASS** *(kèm `REV-C-01`, `REV-C-03`)* | Đủ loading (`/saved-jobs`, Hero poster), empty (`<EmptyJobs>`), error (F01/F03/F06 + tệp >5 MB + `<img>` lỗi), closed (`MD005`, `MD007`, chương trình đóng F06), tiêu đề bài viết dài `>=90` ký tự tại `320px`, 5 locale. |
| **SDD-CHK-05** | Responsive, 200% Zoom, A11y & Motion | **PASS** *(kèm `REV-C-02`, `REV-C-06`)* | Bao phủ 7 kích thước (`320`–`1920px`), `200%` zoom, vùng chạm `>=44×44px`, `Escape` trả focus, thang `T0–T4 <=320ms`, bảo toàn `RevealFrame` hai chiều chống nhấp nháy & `:focus-within` & `reduced-motion`. Xác minh `sprint-navigation.css#L98` đúng là sticky header trắng ở `<1280px` (gồm `1024×768`). |
| **SDD-CHK-06** | Quyền Media & Tương thích CMS | **BLOCKED (`1 BLOCKING`, `1 MAJOR`)** | **Blocking (`REV-C-04`):** `SPEC-PUB-05` & `AC-PUB-25` yêu cầu đăng ký `business-team.webp` & `admissions-seminar.webp` vào `src/media-manifest.json` để đủ `25` ảnh CMS Picker, trong khi (1) CMS W1 (`334cf974`, `src/cms-demo-seeds.ts#L35-43`) **đã đăng ký trực tiếp** 2 ảnh này (`21+4=25`, `0` HR2B) độc lập khỏi `media-manifest.json`, và (2) `public/assets/editorial/` không có file variant `-480/-960` nên thêm sai cấu trúc vào `media-manifest.json` sẽ làm gãy `responsiveImage()`. |
| **SDD-CHK-07** | Phân tách Defect/Proposal & File Ownership | **CONDITIONAL (`1 MAJOR`)** | Phân tách tốt Defect vs PO Option và xếp sau CMS W2 (xác nhận `origin/feat/cms-e-editorial` đang sửa `Home.tsx` & `ServicesPages.tsx`). Tuy nhiên (`REV-C-05`): (a) sót 2 dead export HR2B là `uploads` (`src/pages/info/data.ts#L2`) và `MEDIA` (`src/shared.tsx#L6`); (b) `jobs-data.ts` & `education-data.ts` được `src/cms-demo-seeds.ts` (**D**) import nên thuộc sở hữu phối hợp **D + F**, không chỉ F; (c) cần ghi rõ rào không đổi payload/URL biên nhận `AC-CMS-11` khi chạm `Contact.tsx`. |

---

## 2. Kết quả Review theo từng SPEC (`SPEC-PUB-01` → `SPEC-PUB-05`)

| SPEC ID | Tên đề xuất từ C | Input SHA (C) | AC liên kết | Tóm tắt nhận xét theo mức độ | Trạng thái review kỹ thuật H1.5 (Round 1) | Quyết định PO |
|---|---|---|---|---|---|---|
| **`SPEC-PUB-01`** | Hero Màn kết, Header Overlay & Vùng an toàn Submenu (`/`) | `b69e4fe0` | `AC-PUB-01`–`04` | **1 MAJOR (`REV-C-02`)**, **1 MINOR (`REV-C-06`)**: Công thức `padding-top: clamp(148px, 16vh, 196px)` với `place-items: center` tính ra `heroFinishLogo.top ≈ 280px` vẫn bị `.desktop-subnav` (`312–336px`) đè ở `1440×900`; `.hero-brand-finish::after` đã có scrim ngang nên phải xếp lớp multi-background. | **`CHANGES_REQUESTED`** | `PENDING_PO` *(sau re-review)* |
| **`SPEC-PUB-02`** | Dịch vụ B2B: So sánh Mobile (`/services`) & Thống nhất 1 Luồng F01 (`/services/:slug`) | `b69e4fe0` | `AC-PUB-05`–`09` | **0 BLOCKING / 0 MAJOR / 1 MINOR (`REV-C-06`)**: Đặc tả chắc chắn, giải quyết đúng lỗi cắt cột 3 trên `390px` và trùng 2 form F01, tương thích CMS Block 2 `service-<slug>` (`AC-CMS-07`). Chỉ bổ sung 1 dòng hồi quy cho `/services/college-admissions` trong `AC-PUB-07`. | **`PASS_WITH_MINOR`** | `PENDING_PO` |
| **`SPEC-PUB-03`** | Phễu Việc làm B2C/F03 (`/jobs*`) & Nhịp đọc Trang chủ (`/`) | `b69e4fe0` | `AC-PUB-10`–`14` | **2 MAJOR (`REV-C-01`, `REV-C-05`)**, **1 MINOR (`REV-C-07`)**: `OPT-03B` chỉ đổi `MD006` mà bỏ sót `MD002` (`src/jobs-data.ts#L25` cũng có `location: 'Bắc Giang'`); `jobs-data.ts` chia sẻ với `cms-demo-seeds.ts` (**D + F**); nhãn nút biên nhận F03 thực tế là `"Xem hồ sơ mẫu"`. | **`CHANGES_REQUESTED`** | `PENDING_PO` *(sau re-review)* |
| **`SPEC-PUB-04`** | Tuyển sinh & Trạng thái F05/F06 (`/education*`) | `b69e4fe0` | `AC-PUB-15`–`19` | **2 MAJOR (`REV-C-03`, `REV-C-05`)**: `AC-PUB-16` thiếu ca đường vào `AC-CMS-05(4c)` (mở `/education/chinh-quy-cong-nghe?form=F06` rồi đổi dropdown sang `tu-xa-quan-tri` đang đóng); `education-data.ts` chia sẻ với `cms-demo-seeds.ts` (**D + F**). Phần UI token & banner `CNT-030` đạt tốt. | **`CHANGES_REQUESTED`** | `PENDING_PO` *(sau re-review)* |
| **`SPEC-PUB-05`** | Template Nội dung, Tin cậy Pháp nhân, 5-Locale & DS (`/about-us`, `/contact`, `/news`, `404`) | `b69e4fe0` | `AC-PUB-20`–`25` | **1 BLOCKING (`REV-C-04`)**, **1 MAJOR (`REV-C-05`)**, **1 MINOR (`REV-C-07`)**: Xung đột `media-manifest.json` vs `cms-demo-seeds.ts` (`334cf974`) và thiếu file variant trong `public/assets/editorial/`; sót 2 dead export HR2B (`uploads` & `MEDIA`); `AC-PUB-20` cần ghi rõ chuyển từ CSS `::after` sang `<img>` nếu đo `naturalWidth`. | **`BLOCKED_NEEDS_FIX`** | `PENDING_PO` *(sau re-review)* |

---

## 3. Danh mục chi tiết phát hiện & Đề xuất sửa cụ thể cho Nhóm C (`REV-C-01` → `REV-C-07`)

### 3.1. Lỗi BLOCKING (Phải sửa trước khi trình PO / giao code)

- **`REV-C-04` (`BLOCKING` — `SDD-CHK-06` · `SPEC-PUB-05` §2.3, §3, §6 & `AC-PUB-25`):**
  - **Vấn đề đã xác minh từ code:** C yêu cầu đăng ký `editorial/business-team.webp` và `editorial/admissions-seminar.webp` vào `src/media-manifest.json` để hoàn tất `21 + 4 = 25` ảnh cho CMS Media Picker (`DEC-CMS-06`). Tuy nhiên:
    1. Kiểm tra trực tiếp CMS W1 (`PR #32` @ `334cf974`, `src/cms-demo-seeds.ts#L35-43`): Nhóm D **đã đăng ký trực tiếp** 2 ảnh này trong `cms-demo-seeds.ts` (`illustrations = new Set(['industrial-campus', 'learning-space', 'business-team', 'admissions-seminar'])`), đạt đủ `21 ảnh thật + 4 ảnh ý niệm = 25` và loại `27` mục HR2B **không phụ thuộc `src/media-manifest.json`**.
    2. Kiểm tra `public/assets/editorial/` trên `0bee09bf`: chỉ tồn tại 2 tệp gốc đơn lẻ (`business-team.webp`, `admissions-seminar.webp`), **không có** tệp derivative `-480.webp`/`-960.webp` trong `public/optimized/`. Trong khi đó `src/media.ts#L16-20` (`responsiveImage`) đọc bắt buộc mảng `variants[]` từ `src/media-manifest.json`. Nếu thêm thiếu `variants` hoặc trỏ tới đường dẫn `/optimized/` không tồn tại sẽ gây lỗi runtime ảnh hoặc gãy bộ test media.
  - **Đề xuất sửa cụ thể cho Nhóm C:**
    1. Tách rõ trong `SPEC-PUB-05` & `AC-PUB-25`: việc kiểm chứng whitelist `21 + 4 = 25` ảnh (`0` HR2B) cho `DEC-CMS-06` thực hiện trên **CMS Media Picker / `src/cms-demo-seeds.ts`** (do D sở hữu, H2 kiểm tại `AC-CMS-06`).
    2. Nếu vẫn muốn đăng ký 2 ảnh `editorial/` vào `src/media-manifest.json` cho `responsiveImage()`, phải ghi rõ yêu cầu **hoặc** sinh tệp derivative hợp lệ **hoặc** khai báo `variants: [{width: 960, src: '/WebMinhDuc/assets/editorial/...'}]` trỏ đúng tệp đang tồn tại, và giao **D** kiểm cùng `tests/media.mjs`.

### 3.2. Lỗi MAJOR (Cần C cập nhật để bảo đảm tính đúng dữ liệu, tính kiểm chứng được & chống xung đột)

- **`REV-C-01` (`MAJOR` — `SDD-CHK-01`, `SDD-CHK-04` · Địa danh `MD002` + `MD006` trong `SPEC-PUB-03`, `AC-PUB-14`, `P1-DELTA-REVIEW.md`, `PO-DECISIONS.md`, `SVG`):**
  - **Vấn đề đã xác minh từ code:** Kiểm tra `src/jobs-data.ts` trên `0bee09bf` cho thấy có **HAI** tin tuyển dụng dùng `location: 'Bắc Giang'`:
    - `MD002` (`src/jobs-data.ts#L25`): `slug: 'kiem-tra-chat-luong-bac-giang'`, `location: 'Bắc Giang'`.
    - `MD006` (`src/jobs-data.ts#L29`): `slug: 'dong-goi-thoi-vu-bac-giang'`, `location: 'Bắc Giang'`.
    Do Group B (`DLT-06`/`GAP-01`) chỉ ghi `MD006`, C kế thừa nguyên văn chỉ sửa `MD006`. Nếu PO duyệt `OPT-03B` theo bản hiện tại, dropdown `#jobs-location` trên `/jobs` sẽ hiển thị **đồng thời cả `Bắc Giang` (từ `MD002`) lẫn `Bắc Ninh (Bắc Giang cũ)` (từ `MD006`)**, gây mâu thuẫn dữ liệu nặng hơn hiện trạng và làm gãy các bài test `tests/reviewer-locales.mjs#L17` / `tests/jobs-sprint1.mjs#L74` nếu không cập nhật đồng bộ.
  - **Đề xuất sửa cụ thể cho Nhóm C:** Cập nhật `OPT-03B` trên cả 5 tệp (`SPEC-PUB-03`, `AC-PUB-14`, `P1-DELTA-REVIEW.md`, `PO-DECISIONS.md`, `SVG`) thành đồng bộ **cả `MD002` và `MD006`** sang `Bắc Ninh (Bắc Giang cũ)` (giữ nguyên slug `kiem-tra-chat-luong-bac-giang` & `dong-goi-thoi-vu-bac-giang` theo `DEC-CMS-10`/`W1-CONTRACT.md` để không gãy URL), đồng thời ghi rõ điều kiện cập nhật `tests/reviewer-locales.mjs` và `tests/jobs-sprint1.mjs` + 4 locale generate.

- **`REV-C-02` (`MAJOR` — `SDD-CHK-03`, `SDD-CHK-05` · Mâu thuẫn toán học CSS trong `SPEC-PUB-01` §2.3 vs `AC-PUB-02` tại `1440×900`):**
  - **Vấn đề đã xác minh bằng số đo H1:** Tại `1440×900`, `--hero-room = 94svh = 846px`, `.hero-end-card` cao `350px`, và `.desktop-subnav` của `"Dịch vụ"` (5 mục con, gồm 2 mục dài 2 dòng) có `bottom ≈ 312–336px`. Với đề xuất của C (`padding-top: clamp(148px, 16vh, 196px); padding-bottom: 84px;` kết hợp `place-items: center`), tại `900px` thì `16vh = 144px` → `clamp` lấy `148px`, nên đỉnh `.hero-finish-logo` rơi vào `148 + (846 - 148 - 84 - 350)/2 = 280px` — **vẫn bị `.desktop-subnav` (`bottom = 312–336px`) đè `32–56px`**, trực tiếp không đạt `AC-PUB-02` (`subnav.bottom <= heroFinishLogo.top`)!
  - **Đề xuất sửa cụ thể cho Nhóm C:** Chỉnh thông số layout trong `SPEC-PUB-01` §2.3 cho `>=1440px` sao cho thỏa toán học cả 2 vế của `AC-PUB-02` (ví dụ: bỏ căn giữa thuần hoặc đặt `padding-top: clamp(324px, 37svh, 360px); align-content: start; padding-bottom: 72px;` — khi đó tại `1440×900`: `logo.top = 333px >= subnav.bottom`, `card.bottom = 333 + 350 = 683px <= 846px`, cả 2 CTA vẫn nằm gọn trong fold với hơn `160px` khoảng thở phía dưới).

- **`REV-C-03` (`MAJOR` — `SDD-CHK-03`, `SDD-CHK-06` · `SPEC-PUB-04` / `AC-PUB-16` thiếu đường vào `AC-CMS-05(4c)`):**
  - **Vấn đề:** `AC-CMS-05` bước `(4c)` (đã được PO duyệt tại `1ae65b1d`) yêu cầu kiểm chứng chặn F06 tại **mọi đường vào**, bao gồm việc đang ở **trang chi tiết của một chương trình ĐANG MỞ (`/education/chinh-quy-cong-nghe?form=F06`) rồi đổi dropdown sang chương trình ĐANG ĐÓNG (`tu-xa-quan-tri`)**. `AC-PUB-16` hiện chỉ liệt kê `/education?form=F06` và `/education/tu-xa-quan-tri?form=F06`.
  - **Đề xuất sửa cụ thể cho Nhóm C:** Bổ sung route `/education/chinh-quy-cong-nghe?form=F06#dang-ky` (đổi `<select name="program">` sang `tu-xa-quan-tri` đang đóng) vào cột Màn hình & Thao tác của `AC-PUB-16`, xác nhận hộp `role="alert"` + nút 1 chạm sang F05 xuất hiện ngay và submit tạo `0` biên nhận.

- **`REV-C-05` (`MAJOR` — `SDD-CHK-07` · Sót dead export HR2B & thiếu phối hợp chủ sở hữu D trong §6):**
  - **Vấn đề đã xác minh từ code:**
    1. `SPEC-PUB-05` §2.3 & `AC-PUB-25` chỉ nêu xóa `export const assets` trong `src/pages/info/data.ts`, nhưng **bỏ sót 2 dead export HR2B khác**: `export const uploads = '/WebMinhDuc/mirror/www.hr2b.com/wp-content/uploads/'` (`src/pages/info/data.ts#L2`) và `export const MEDIA = '/WebMinhDuc/mirror/www.hr2b.com/wp-content/uploads/'` (`src/shared.tsx#L6`).
    2. Trong bảng §6 (`SPEC-PUB-03` & `SPEC-PUB-04`), C gắn `src/jobs-data.ts` và `src/education-data.ts` chỉ dưới quyền **F**, nhưng kiểm tra `PR #32` (`334cf974`) cho thấy `src/cms-demo-seeds.ts` (do **D** sở hữu) import trực tiếp hai tệp này để dựng seed CMS. Do đó mọi sửa đổi trên `jobs-data.ts`/`education-data.ts` phải qua phối hợp **D + F**.
    3. Bảng §6 xếp `src/Contact.tsx` là "Độc lập CMS" — cần bổ sung ghi chú rào **không thay đổi `createDemoSubmission` payload hay URL biên nhận `/admin-demo?type=F01|F02&id=DEMO-xxxx`** để không làm hồi quy `AC-CMS-11`.
  - **Đề xuất sửa cụ thể cho Nhóm C:** Bổ sung `uploads` (`data.ts#L2`) và `MEDIA` (`shared.tsx#L6`) vào danh sách dọn rác HR2B của `SPEC-PUB-05` & `AC-PUB-25`; đổi chủ sở hữu phối hợp của `jobs-data.ts` và `education-data.ts` trong §6 sang **`D + F`**; thêm ghi chú rào `AC-CMS-11` bên cạnh `src/Contact.tsx`.

### 3.3. Lỗi MINOR (Hoàn thiện độ chính xác kỹ thuật)

- **`REV-C-06` (`MINOR` — `SPEC-PUB-01` §2.2 & `SPEC-PUB-02` `AC-PUB-07`):**
  1. `src/hero-media.css#L31` đã dùng `.hero-brand-finish::after` cho dải scrim ngang trung tâm (`linear-gradient(90deg, ...)`). C nên ghi rõ **ghép 2 lớp `background:` trên `.hero-brand-finish::after`** (top veil dọc + scrim ngang trung tâm hiện có) để người triển khai không ghi đè làm mất độ tương phản slogan giữa ảnh.
  2. Trong `AC-PUB-07`, thêm 1 câu hồi quy xác nhận `/services/college-admissions` tiếp tục rẽ nhánh sang `/education?form=F05#dang-ky` và `?form=F06#dang-ky` (không render form F01 inline).
- **`REV-C-07` (`MINOR` — `SPEC-PUB-03` `AC-PUB-12` & `SPEC-PUB-05` `AC-PUB-20`):**
  1. Trên R2 (`src/JobsPages.tsx#L413`), nhãn nút biên nhận F03 là **`"Xem hồ sơ mẫu"`** (không có đuôi `F03`). `AC-PUB-12` bước (3) viết `"Xem hồ sơ mẫu F03"` → đề xuất đổi lại khớp thực tế `"Xem hồ sơ mẫu"` (hoặc ghi rõ đổi nhãn 5 locale nếu muốn đồng nhất với F01/F02).
  2. Trên R2 (`src/masthead-photography.css#L71-74`), ảnh masthead `/contact` hiện render qua CSS `::after` background chứ không phải thẻ `<img>`. `AC-PUB-20` yêu cầu đo `naturalWidth > 0` → C nên ghi rõ trong `SPEC-PUB-05` §2.1 rằng bố cục split-card `/contact` **chuyển ảnh masthead sang thẻ `<img>` thực có `alt` và gỡ `::after` trên `.contact-page-v18`**.

---

## 4. Bảng Quyết định Cuối cùng ngắn gọn trình Project Owner (`DEC-PUB-01` → `DEC-PUB-05`)

> **Trạng thái cổng trình PO:** Bảng dưới đây tổng hợp ngắn gọn 5 quyết định thiết kế công khai để MASTER trình PO **sau khi Nhóm C xử lý 1 lỗi Blocking (`REV-C-04`) và 4 lỗi Major (`REV-C-01`, `02`, `03`, `05`) và H1.5 xác nhận Re-review PASS**. Không có dòng nào được tự đánh `PO Approved` ở đây; mọi code public redesign chỉ mở contract sau khi PO chốt từng dòng và D khóa thứ tự tích hợp sau CMS W2.

| Mã quyết định | Phạm vi & Giá trị mang lại | Khuyến nghị kỹ thuật (C + H1.5) | Điều kiện tiên quyết từ H1.5 | Các lựa chọn để PO chốt (chọn độc lập từng dòng) |
|---|---|---|---|---|
| **`DEC-PUB-01`** (`SPEC-PUB-01`) | Sửa logo Header chìm trên nền kính ở Hero Ended & chống submenu `"Dịch vụ"` đè logo giữa trên `/` (`0.5–1 ngày`, chỉ CSS, không chặn CMS). | Duyệt **`OPT-01A`** (giữ video `16:9` & nền đặc v16; giữ pill sáng `104×60px` + top-veil đa lớp + safe-zone `>=324px`). | Chờ C sửa công thức `padding-top` (`REV-C-02`) & multi-layer scrim (`REV-C-06`). | `[ ] Approve OPT-01A` · `[ ] Approve OPT-01A + OPT-01B (PO cung cấp video không watermark)` · `[ ] Hold` |
| **`DEC-PUB-02`** (`SPEC-PUB-02`) | Chuyển bảng so sánh `Cung ứng` vs `Cho thuê` sang thẻ xếp cặp trên mobile `<768px` (hết cắt cột 3) + thống nhất 1 luồng F01 trên `/services/:slug` + copy `CNT-021..025` (`1–1.5 ngày`, xếp sau CMS **E**). | Duyệt **`OPT-02A` + `CNT-021..025`** (1 form F01 inline `#service-inquiry` cuối trang chi tiết; giữ nguyên CMS Block 2 `service-<slug>`). | Đạt kỹ thuật (`PASS_WITH_MINOR`; chỉ bổ sung 1 dòng hồi quy `college-admissions`). | `[ ] Approve OPT-02A + CNT-021..025` · `[ ] Approve OPT-02B (chỉ dùng Modal F01)` · `[ ] Hold` |
| **`DEC-PUB-03`** (`SPEC-PUB-03`) | Gợi ý SĐT VN trên F03, Hotline trong `<EmptyJobs>`, badge ngữ nghĩa, đồng bộ tin đóng F03/F04 (`MD005`/`MD007`) & rút gọn ~10–14% nhịp cuộn `/` giữ đủ 7 section + Footer (`1.5–2 ngày`, xếp sau CMS **E + F**). | Duyệt **Core + `OPT-03A` (`T22` toast góc dưới trái) + `OPT-03B` (đổi cả `MD002` & `MD006` sang `Bắc Ninh (Bắc Giang cũ)`)**. | Chờ C mở rộng `OPT-03B` cho **cả `MD002` & `MD006`** (`REV-C-01`) và ghi phối hợp **D + F** (`REV-C-05`). | `[ ] Approve Core + OPT-03A + OPT-03B (MD002+MD006)` · `[ ] Approve Core only` · `[ ] Hold` |
| **`DEC-PUB-04`** (`SPEC-PUB-04`) | Đồng bộ token `/education*` (`8px` input, `12px` card, pill `44px`), gộp lặp nhãn minh họa thành 01 banner (`CNT-030`), hoàn thiện UI chặn F06 khi chương trình đóng + nút 1 chạm sang F05 (`1 ngày`, phối hợp CMS **D + F**). | Duyệt **trọn gói `SPEC-PUB-04`** (khớp trực tiếp `DEC-CMS-11` / `AC-CMS-05`). | Chờ C bổ sung ca đường vào `AC-CMS-05(4c)` vào `AC-PUB-16` (`REV-C-03`) & chủ sở hữu `D + F` (`REV-C-05`). | `[ ] Approve SPEC-PUB-04` · `[ ] Hold` |
| **`DEC-PUB-05`** (`SPEC-PUB-05`) | Sửa cắt bảng hiệu masthead `/contact` & scrim mặt tập thể `/about-us`, thêm neo `#leadership`, chú thích tên cũ cạnh Maps Phúc Long, chuẩn hóa `Minh Đức Vina` 5 locale (`DLT-05`), dọn rác HR2B, chuyển `404` sang `<PageMasthead>`, đưa 4 rule CSS về `T1–T4` (`1–1.5 ngày`, không chạm `EditorialPages.tsx`). | Duyệt **trọn gói `SPEC-PUB-05` + `OPT-05A`** (`Hai Phong`/`Hai Duong` ASCII trên `/en/about-us`). | **Bắt buộc** C gỡ xung đột `media-manifest.json` vs `cms-demo-seeds.ts` (`REV-C-04` Blocking) & thêm `uploads`/`MEDIA` (`REV-C-05`). | `[ ] Approve + OPT-05A (ASCII EN)` · `[ ] Approve + OPT-05B (giữ dấu EN)` · `[ ] Hold` · *(Ngoài code web: PO xác nhận kế hoạch đổi tên pin Google Maps Phúc Long `cid=10667900336702973064`)* |

---

## 5. Kết quả H1.5 Round 2 Re-review (`PR #37` @ `dae729523003654cc00b52e96f0cb33af70ece9e`)

- **Phạm vi kiểm lại độc lập:** Toàn bộ diff `b69e4fe017bb0f3c37d182b0b38697f37cb60d0c..dae729523003654cc00b52e96f0cb33af70ece9e` trên nhánh `docs/c-public-sdd-overhaul-20261129` (PR `#37`, `7` tệp trong `results/C-design/`, **`0` tệp ngoài phạm vi**): `REVIEW-RESOLUTION.md` (mới), `P1-DELTA-REVIEW.md`, `P2-PUBLIC-SDD-CANDIDATE.md`, `PUBLIC-AC-CANDIDATE.md`, `PO-DECISIONS.md`, `RECEIPT-AND-HANDOFF.md`, `WIREFRAME-BOARD-PUB-01-05.svg` (`SVG_XML_OK`).
- **Kết luận H1.5 Round 2:** **`READY_FOR_IMPLEMENTATION_PLANNING`** cho phiên bản Public SDD tại **`dae729523003654cc00b52e96f0cb33af70ece9e`** (`7/7 REV-C-01..07 PASS`, `0` lỗi mới, `0` mở rộng phạm vi ngoài 5 quyết định PO Conditional Approval). **Không yêu cầu PO duyệt lại**; không tự sửa code app; việc triển khai chỉ bắt đầu sau khi MASTER/D chốt hợp đồng sở hữu tệp và xếp thứ tự sau CMS W2.

### 5.1. Bảng xác minh từng mục `REV-C-01` → `REV-C-07`

| Review ID | Mức độ Round 1 | Kết quả Round 2 | Bằng chứng xác minh trực tiếp trên `dae729523003654cc00b52e96f0cb33af70ece9e` |
|---|---|---|---|
| **`REV-C-01`** | `MAJOR` | **`PASS`** | Quét toàn bộ 7 tệp xác nhận `OPT-03B` đã mở rộng đồng bộ cho **cả `MD002` (`src/jobs-data.ts#L25`) và `MD006` (`#L29`)** sang `"Bắc Ninh (Bắc Giang cũ)"` (`0` dòng cũ chỉ còn `MD006` đơn lẻ). `AC-PUB-14` kiểm rõ dropdown `#jobs-location` còn đúng 1 mục `"Bắc Ninh (Bắc Giang cũ)"` và `0` mục `"Bắc Giang"` riêng lẻ, giữ nguyên 2 slug (`kiem-tra-chat-luong-bac-giang`, `dong-goi-thoi-vu-bac-giang`), cập nhật `tests/reviewer-locales.mjs` & `tests/jobs-sprint1.mjs` và sinh lại 4 locale. |
| **`REV-C-02`** | `MAJOR` | **`PASS`** | `SPEC-PUB-01` §2.3, `AC-PUB-02`, `PO-DECISIONS.md` và `WIREFRAME-BOARD-PUB-01-05.svg` đã bỏ hoàn toàn `clamp(148px, 16vh, 196px)` cho `>=1440px`, chuyển sang `align-content: start; padding-top: clamp(324px, 37svh, 360px); padding-bottom: 72px;` và giữ `.desktop-subnav` `bottom <= 324px` (`heroFinishLogo.top = 333px >= 324px`, `heroEndCard.bottom ≈ 683px <= 846px`). Cấu hình riêng cho `1280×800` bảo vệ 2 CTA trong fold. |
| **`REV-C-03`** | `MAJOR` | **`PASS`** | `SPEC-PUB-04` và `AC-PUB-16` đã bổ sung tường minh đủ **3 đường vào `AC-CMS-05(4c)`**, bao gồm đường vào (3) `/education/chinh-quy-cong-nghe?form=F06#dang-ky` (trang chương trình ĐANG MỞ) đổi `<select name="program">` sang `tu-xa-quan-tri` đang đóng → hiện ngay `role="alert"` + nút 1 chạm sang F05, submit tạo `0` biên nhận `DEMO-xxxx`. |
| **`REV-C-04`** | `BLOCKING` | **`PASS`** | Đã gỡ hoàn toàn yêu cầu sửa `src/media-manifest.json` cho mục đích CMS Media Picker trên cả `P1-DELTA-REVIEW.md`, `P2-PUBLIC-SDD-CANDIDATE.md` (§1.5, §2.3, §3, §6), `PUBLIC-AC-CANDIDATE.md` (`AC-PUB-25`), `PO-DECISIONS.md` và SVG. Xác nhận whitelist `21 ảnh thật + 4 ảnh ý niệm = 25` (`0` HR2B) cho `DEC-CMS-06` kiểm chứng trực tiếp trên `src/cms-demo-seeds.ts` (`PR #32` @ `334cf974`) tại `AC-CMS-06` (H2), không tạo rủi ro gãy `responsiveImage()` hay `tests/media.mjs`. |
| **`REV-C-05`** | `MAJOR` | **`PASS`** | (1) Bổ sung đủ cả **3 dead export HR2B** (`uploads` `data.ts#L2`, `assets` `data.ts#L3-12`, `MEDIA` `shared.tsx#L6`) kèm bước `git grep` kiểm tham chiếu trước khi xóa (`P2-PUBLIC-SDD-CANDIDATE.md#L288,305-306`, `AC-PUB-25`); (2) Đổi chủ sở hữu phối hợp `src/jobs-data.ts` & `src/education-data.ts` sang **`D + F`** và `src/pages/info/data.ts` sang **`D + E`** (`P2-PUBLIC-SDD-CANDIDATE.md#L357-359`); (3) Bổ sung rào bắt buộc trên `src/Contact.tsx` giữ nguyên `createDemoSubmission` payload & URL biên nhận `/admin-demo?type=F01|F02&id=DEMO-xxxx` cho `AC-CMS-11` (`AC-PUB-20`, §6). |
| **`REV-C-06`** | `MINOR` | **`PASS`** | (1) `SPEC-PUB-01` §2.2 & `AC-PUB-01` ghi rõ ghép **2 lớp `background:`** trên `.hero-brand-finish::after` (top-veil dọc + scrim ngang trung tâm sẵn có `src/hero-media.css#L31`); (2) `SPEC-PUB-02` & `AC-PUB-07` bổ sung nhánh kiểm (b) cho `/services/college-admissions` (`0` form F01 inline, giữ rẽ nhánh `?form=F05#dang-ky` & `?form=F06#dang-ky`). |
| **`REV-C-07`** | `MINOR` | **`PASS`** | (1) `AC-PUB-12` bước (3) & `SPEC-PUB-03` đã sửa khớp nhãn thực tế **`"Xem hồ sơ mẫu"`** (`src/JobsPages.tsx#L413`, `0` chuỗi cũ `"Xem hồ sơ mẫu F03"`); (2) `SPEC-PUB-05` & `AC-PUB-20` ghi tường minh gỡ CSS `::after` (`backgroundImage === 'none'`) trên `.contact-page-v18` và chuyển ảnh masthead `/contact` sang **thẻ `<img>` thực có `alt`** để đo `naturalWidth > 0`. |

### 5.2. Xác minh 5 quyết định PO Conditional Approval, Nhất quán tài liệu & Kiểm soát phạm vi

| Hạng mục kiểm định Round 2 | Kết quả | Chi tiết xác minh |
|---|---|---|
| **5 quyết định PO Conditional Approval (`DEC-PUB-01`–`05`)** | **`PASS`** | `PO-DECISIONS.md` ghi trung thực `CONDITIONAL APPROVAL` cho cả 5 dòng đúng phương án PO đã chọn (`OPT-01A`, `OPT-02A + CNT-021..025`, `Core + OPT-03A + OPT-03B (MD002+MD006)`, trọn gói `SPEC-PUB-04`, `SPEC-PUB-05 + OPT-05A`), không tự đánh H1.5 Round 2 Pass và không yêu cầu PO duyệt lại. |
| **Tên hiển thị Google Maps Phúc Long (`cid=10667900336702973064`)** | **`PASS`** | Toàn bộ 7 tệp đã chuẩn hóa chú thích trung thực về tên hiển thị hiện tại `"Cty TNHH MD668 VINA"` trên Google Maps thuộc điểm tiếp nhận của `Công ty TNHH Nhân lực Minh Đức Vina` (`MST: 2400877085`), **không suy diễn thành tên pháp nhân lịch sử** nếu không có bằng chứng; ghi rõ cập nhật Google Maps nằm ngoài code và không phải blocker prototype. |
| **Phạm vi dọn tài nguyên HR2B an toàn** | **`PASS`** | Phân tách 3 bước an toàn (`git grep` trước khi xóa; chỉ xóa 3 dead export `0`-caller + 1 key `common.json#L278-282`; **không xóa hàng loạt** 27 file lịch sử HR2B hay đụng `media-manifest.json`; xác minh `tests/media.mjs` `exit=0`). |
| **Nhất quán 5 SPEC ↔ 25 AC ↔ SVG ↔ CMS đã duyệt (`1ae65b1d`, `334cf974`)** | **`PASS`** | Toàn bộ `SPEC-PUB-01`–`05`, `AC-PUB-01`–`25`, `PO-DECISIONS.md`, `P1-DELTA-REVIEW.md`, `REVIEW-RESOLUTION.md` và `WIREFRAME-BOARD-PUB-01-05.svg` (XML hợp lệ) khớp nhau 100%; bảo toàn toàn bộ ranh giới `CMS-P01`–`P06`, `DEC-CMS-01`–`11`, `AC-CMS-05(4c)`, `AC-CMS-06`, `AC-CMS-11` và giữ `25/25 AC-PUB = NOT_RUN`, `16/16 AC-CMS = NOT_RUN`. |
| **Kiểm soát phát sinh phạm vi ngoài quyết định PO** | **`PASS`** | `0` hạng mục phát sinh ngoài quyết định PO (`MDU-DEC-GATE-01` giữ OFF; `GAP-02`–`06` giữ ở Production Gate; refactor `styles.css`/`info.css` & 66 duplicate keys giữ ở backlog hậu CMS; `FND-H1-01`/`FND-H1-06` giữ đúng owner F+D+H). |

---

## 6. Bước tiếp theo sau H1.5 Round 2

1. **MASTER / Group D (Public Implementation Planning):** Phiên bản Public SDD tại PR `#37` @ `dae729523003654cc00b52e96f0cb33af70ece9e` đạt **`READY_FOR_IMPLEMENTATION_PLANNING`**. MASTER & D dùng bảng §6 của `P2-PUBLIC-SDD-CANDIDATE.md` để lập contract sở hữu tệp triển khai Public sau khi tích hợp CMS W2 ổn định (không yêu cầu PO duyệt lại 5 `DEC-PUB`).
2. **Nhóm H (`H2 — CMS & Integration QA`):** Giữ `AC-CMS-01`–`16 = NOT_RUN` và `AC-PUB-01`–`25 = NOT_RUN`; H2 chỉ bắt đầu khi **Group D** bàn giao một **CMS Integration SHA cố định**.

