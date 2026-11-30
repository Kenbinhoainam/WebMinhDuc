# RESPONSIVE-DESIGN-SPEC — Đặc tả Đáp ứng 7 Viewport (`320–1920px`), 200% Zoom & 5 Ngôn ngữ

- **Tài liệu:** `RESPONSIVE-DESIGN-SPEC.md` · **Workstream:** Task R4 (Accessibility & Responsive Specification)
- **Mục tiêu:** Thay thế 34 breakpoint rời rạc hiện tại bằng **5 mốc chuẩn mobile-first**, bảo đảm `0px` tràn ngang, `>= 44×44px` touch target, WCAG 2.1 AA ở mọi viewport (`320`, `390`, `768`, `1024`, `1280`, `1440`, `1920px`), `200%` zoom và đầy đủ 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`).

---

## 1. Hệ thống 5 Breakpoint Chuẩn (Xóa 34 Breakpoint Cũ & Lỗi Off-by-1px)

| Token Mốc | Media Query (Mobile-First) | Thiết bị mục tiêu | Số cột Grid | Container Max-Width | Padding ngang |
|---|---|---|---|---|---|
| **Base** | `< 480px` | Compact Mobile (`320×740`, `390×844`) | 4 cột (`12px` gap) | `100%` | `16px` |
| **`sm`** | `@media (min-width: 480px)` | Large Mobile (`480–767px`) | 4 cột (`16px` gap) | `100%` | `20px` |
| **`md`** | `@media (min-width: 768px)` | Tablet Portrait (`768×1024`) | 8 cột (`20px` gap) | `100%` | `24px` |
| **`lg`** | `@media (min-width: 1024px)` | Tablet Landscape / Small Laptop (`1024×768`) | 12 cột (`24px` gap) | `100%` | `32px` |
| **`xl`** | `@media (min-width: 1280px)` | Desktop Chuẩn (`1280×800`, `1440×900`) | 12 cột (`24px` gap) | `1280px` (Header `1440px`) | `40px` |
| **`2xl`** | `@media (min-width: 1440px)` | Wide Desktop (`1440px`, `1920×1080`) | 12 cột (`28px` gap) | `1280px` (Header `1440px`) | `40px` |

> **Quy tắc chống xung đột:** Không bao giờ dùng đồng thời `max-width: 1024px` và `min-width: 1024px`. Khi bắt buộc dùng upper bound, luôn dùng `< Mốc - 0.02px` (ví dụ `max-width: 767.98px`, `max-width: 1023.98px`, `max-width: 1279.98px`).

---

## 2. Hành vi Chi tiết trên 7 Viewport Bắt buộc

| Viewport | Header & Navigation | Hero Trang chủ (`/`) | Masthead & Grids (Services / Jobs / Contact) | Rủi ro đã phát hiện & Cách khóa |
|---|---|---|---|---|
| **`320×740`** | Row cố định `72px`; Logo `60px`, Search `44px`, Saved `44px` (**khôi phục**), Language `44px` (chỉ cờ khi `<=360px`), Menu `44px`; gap `4px`. | Video 16:9 full-width; H1 + 4 chapter pills xếp 2×2 + 2 CTA full-width `>=48px`. | Mọi grid xếp 1 cột; bảng so sánh `/services` → **thẻ xếp cặp**; tab F05/F06 xếp 1 cột hoặc wrap gọn không vỡ chữ. | Xóa `.header-saved{display:none}` (`styles.css:5`); bỏ `1fr 1fr` cứng trên `.education-form-tabs` (`education.css:49`) khi `<380px`. |
| **`390×844`** | Row `72px`; đủ chỗ cho cờ + mã ngôn ngữ (`VI`) và badge số việc đã lưu. | Tổng trang `/` **`<= 7,900px`** (giảm từ `8,804px`). | Ảnh `/contact` là thẻ `<img>` `4:3` rõ bảng hiệu & mặt người (xóa lỗi cắt trán `AUD-IMG-10`). | Thêm `padding-bottom: 72px` cuối `<main>` để nút chat nổi `SupportTools` không đè lên CTA/địa chỉ (`contact_390px.png`). |
| **`768×1024`** | Row `80px`; vẫn dùng Drawer để tránh 7 mục menu ngang bị gãy dòng; khôi phục đầy đủ nút utility. | Video 16:9 + Intro Bar 2 cột cân đối. | Services Bento: 2 cột đều; Jobs filter: 2 cột; `.ed-feature` vẫn xếp dọc (`<1024px`) tránh chật như hiện tại. | Xóa xung đột `styles.css:4` (`max-width:800px`) và `jobs.css:10` (`max-width:53%` ép masthead). |
| **`1024×768`** | **Sửa dead cascade `sprint-navigation.css:52 vs 98`:** Giữ sticky light header sạch (`80px`) với Drawer cho `1024–1279px` (tránh 7 mục VI/EN bị gãy ở 1024px) **HOẶC** chỉ bật overlay transparent trên Hero từ `>=1280px` đồng nhất. | Sửa lỗi Hero bị nén xuống `403px` ở `1024×768` (`hero-media.css:181,192`): giữ khung video 16:9 thoải mái thay vì ép 2 cột hẹp. | Split masthead `5fr/7fr` kích hoạt; Services Bento 2+3; Contact 2 cột (Map trái, Info/Form phải). | Xóa rule trùng `min-width:1024px` bị ghi đè ngay bởi `max-width:1279px`. |
| **`1280×800`** | Bật **7 nhóm menu ngang** + hover submenu 2 cấp; tinh chỉnh `gap: clamp(10px, 1.4vw, 28px)` và `font-size: clamp(14px, 1vw, 16px)` để VI (65 ký tự) & EN (52 ký tự) luôn thoáng. | Header overlay trong suốt trên video 16:9 + pill logo `104×60px`. | Toàn bộ section khóa trục `1280px` (padding ngang `40px`). | Không để chữ nav sát biên ở VI/EN. |
| **`1440×900`** | Menu ngang 7 nhóm rộng rãi; submenu safe-zone `padding-top: clamp(324px, 37svh, 360px)` trên màn kết sáng (`DEC-PUB-01`). | Tổng trang `/` **`<= 6,200px`** (giảm từ `6,934px`); Hero height `~810px` cân đối fold. | Mọi trang dùng chung `1280px` content rail; `/admin-demo/` sidebar `256px` + main fluid. | Pill logo `104×60px` giữ nguyên khi chuyển sang màn kết sáng (`AUD-IMG-03`). |
| **`1920×1080`** | Header shell khóa tối đa `1440px` (không kéo dãn `1680px` lệch với thân trang). | Video 16:9 căn giữa trên nền Navy `#10233d` sắc nét, không vỡ tỷ lệ. | Toàn bộ section căn giữa ở `1280px` tạo khung biên tập sang trọng, không trải dài quá khổ đọc. | Xóa tình trạng 5 trục container lệch nhau (`1680/1440/1320/1280/1240/1200px`). |

---

## 3. Quy tắc `200%` Zoom (WCAG 1.4.4 / 1.4.10) & Touch Targets (`>= 44×44px`)

1. **Tôn trọng cỡ chữ trình duyệt (`rem` thuần):**
   - Xóa các rule khóa cứng `font-size: 15px` (`styles.css:1`) và `font-size: 16px` (`reference-base.css:3`, `page-system-v18.css:2`, `jobs.css:2`) trên `:root`/`html`; đặt `html { font-size: 100%; }` và dùng `rem` cho mọi typography/spacing.
   - Ở `200%` zoom trên màn hình `1280×720` (`640×360` CSS px), bố cục tự gập về 1 cột sạch, `0px` tràn ngang, mọi bảng (`info-fee-table`, `ed-reader-table`, `admin-table-wrap`) có thanh cuộn ngang cục bộ (`overflow-x: auto`).
2. **Triệt tiêu 100% Touch Target `< 44×44px`:**
   - Sửa ngay 6 ca đã đo trên Preview:
     - `404` (`AUD-IMG-12`): chuyển sang `PageMasthead` + 2 nút `min-height: 48px`.
     - Breadcrumb ngắn (`Home` `38×44`, `ホーム` `42×44`, `Từ xa` `40×44`): thêm `min-width: 44px; min-height: 44px; justify-content: center` hoặc `padding-inline: 8px` (bù margin âm `-8px` để không lệch lưới thị giác).
   - Sửa các rule CSS tiềm ẩn: `.info-pagination button` (`40px → 44px`), `.text-link` / `.info-text-link` (`min-height: 44px; display: inline-flex; align-items: center`), `.checkbox-label` (`min-height: 44px`), `.info-tabs button` (`min-height: 44px`), `.info-toc a` (`min-height: 44px`).

---

## 4. Đặc tả Chịu tải 5 Ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`)

| Ngôn ngữ | Quy tắc CSS & Typography bắt buộc | Kiểm soát Layout Stress |
|---|---|---|
| **`vi` (Tiếng Việt)** | Dấu thanh kép (`ệ, ữ, ẳ`) cần `line-height >= 1.15` cho Display H1 và `>= 1.65` cho Body; không dùng `overflow: hidden` quá sát dòng tiêu đề. | 7 mục menu dài nhất (65 ký tự) — dùng tiêu chuẩn test độ khít ở `1280px`. |
| **`en` (Tiếng Anh)** | Dùng `overflow-wrap: break-word` (thay `anywhere` để không bẻ gãy từ ASCII giữa chừng); giữ ASCII `Hai Phong`, `Hai Duong` (`OPT-05A`). | Subnav dài (`"Organizational structure and business software setup"`) wrap tối đa 2 dòng trong `max-width: 340px`. |
| **`zh-Hans` (Trung giản thể)** | `word-break: normal; overflow-wrap: break-word; line-break: strict;`; cỡ chữ tối thiểu `>= 12px` (xóa toàn bộ `9–11px`); `h1 max-width: 16em` (thay `20ch`). | 7 mục menu ngắn (20 ký tự) — dùng `justify-content: center; gap: clamp(20px, 2.6vw, 44px)` thay `space-evenly` để menu không bị kéo dãn rời rạc. |
| **`ko` (Tiếng Hàn)** | **Bắt buộc `word-break: keep-all; overflow-wrap: break-word;`** (sửa lỗi ngắt giữa âm tiết tại `sprint-navigation.css:2`). | Cỡ chữ tối thiểu `>= 12px`; kiểm tra `/ko/jobs` và `/ko/about-us` không vỡ nút tab. |
| **`ja` (Tiếng Nhật)** | `word-break: normal; line-break: strict; overflow-wrap: break-word;`; cỡ chữ tối thiểu `>= 12px`; `h1 max-width: 16em`. | Đảm bảo breadcrumb `"ホーム"` và chip lọc `/ja/jobs` đạt `>= 44×44px` và `0px` tràn ngang ở `320/390px`. |
