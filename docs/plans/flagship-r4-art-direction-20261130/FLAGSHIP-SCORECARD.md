# FLAGSHIP-SCORECARD — Đánh giá Baseline theo Bằng chứng & Rubric Ứng viên 100 Điểm

- **Tài liệu:** `FLAGSHIP-SCORECARD.md` · **Workstream:** Task R4 (Phase 6 — Flagship Scorecard)
- **Baseline kiểm định:** Preview Cloudflare Workers `https://64a3562e-webminhduc.keybinhoainam.workers.dev/` · Nguồn `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` / `preview@24d8db82fb2331f7f1639c14121d9e4ce6246340`
- **Nguyên tắc chấm:** Kế thừa nguyên vẹn khung **[P3 Flagship Quality Scorecard](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md)** (PR `#41`). **Tuyệt đối không tự nâng điểm theo cảm nhận.** Trạng thái `Before` ghi nhận đúng bằng chứng thực tế từ 102 lượt Playwright + 14 ảnh chụp + 4 bản phản biện mã nguồn; trạng thái `After` giữ **`NOT_RUN`** cho đến khi `UI-07` nghiệm thu độc lập sau W3.

---

## 1. Bảng Đánh giá Baseline theo Khung P3 Hiện hành (11 Nhóm)

| # | Nhóm (P3 Scorecard) | Bằng chứng Baseline thực tế (Preview `2026-11-30`) | Before → After |
|---|---|---|---|
| 1 | **Visual và nhận diện** | **FAIL** — `AUD-IMG-03`: Logo mất pill trắng trên màn kết sáng chìm vào khung cửa kính; `AUD-IMG-09/10`: ảnh `/contact` cắt bảng hiệu & cắt ngang đầu nhân sự; `AUD-IMG-05`: grid dịch vụ 3+2 hẫng góc + màng tối đục; 15+ mã xanh & 5 mã đỏ hardcode ngoài token. | **`FAIL` → `NOT_RUN`** |
| 2 | **Typography / spacing / hierarchy** | **FAIL** — Home `scrollHeight` đo được `6,934px` @1440 / `8,804px` @390 (vượt trần `6,200px` / `7,900px` của `AC-PUB-14`); 5 container width lệch nhau (`1680/1440/1320/1280/1240/1200px`); 6 lỗi tương phản WCAG (`1.1:1` trên 404, `2.85:1`, `3.04:1`, `3.28:1`, `4.14:1`, `4.48:1`); chữ `9–11px` còn tồn tại. | **`FAIL` → `NOT_RUN`** |
| 3 | **Copy / UX Writing** | **FAIL** — Tên thương hiệu chưa thống nhất `"Minh Đức Vina"` trên `/about-us`, `/contact`, `/careers`; `/contact` thiếu chú thích `"Cty TNHH MD668 VINA"`; `/education` lặp nhãn minh họa 4 lần; `common.json:278` còn key `"Prototype · Hình ảnh tham chiếu từ HR2B"`. | **`FAIL` → `NOT_RUN`** |
| 4 | **B2B / B2C conversion** | **FAIL** — `App.tsx:122` truyền sai tên dịch vụ `'Cung ứng nhân lực'` không khớp `Contact.tsx:29`; `/consultation` bỏ rơi `date`/`time` và khóa `F02`; `JobsPages.tsx:615-621` ẩn `employmentType`/`skillLevel` trên seed; `EmptyJobs` thiếu Hotline; `Education` chương trình đóng chưa khóa F06 & F05 bỏ sót check; `MD002`/`MD006` chưa đồng bộ `"Bắc Ninh (Bắc Giang cũ)"`. | **`FAIL` → `NOT_RUN`** |
| 5 | **Micro-interactions và motion** | **FAIL** — 2 transition vượt trần T4 (`450ms`, `400ms` ở `info.css:2`) + 7 transition lệch thang (`150/160/200/260/300ms`); `motion.css:18` giữ `overflow: clip` trên `.motion-visible` cắt bóng card; `AUD-IMG-05/07/08` trắng trống section khi full-page; `AnimatedNumberGroup` flash `1200+→0→1200+`; thiếu Toast `T22` lưu việc. | **`FAIL` → `NOT_RUN`** |
| 6 | **Responsive** | **FAIL** — `0px` tràn ngang trên cả 102 lượt đo (`PASS` overflow), NHƯNG: 34 breakpoint rời rạc có xung đột off-by-1px; `.header-saved` bị ẩn `<=575px`; 6 ca touch target `<44px` trên mobile (`404`: `57×20`, `240×20`; `/education`: `40×44`; `/ja/jobs`: `42×44`; `/en/about-us`: `38×44`); nút chat nổi đè chữ ở `390px`; Hero nén còn `403px` ở `1024×768`. | **`FAIL` → `NOT_RUN`** |
| 7 | **A11y / keyboard / reduced motion** | **FAIL** — `styles.css:1` đặt `.site-search input { outline: none }` (fail WCAG 2.4.7); `Contact.tsx:138` thiếu `role="alert"` trên lỗi field; `Header.tsx:447` mở submenu ngay khi `Tab`; mở Search từ Drawer gây mất trả focus; 6 màu focus ring khác nhau; nút pause auto-rail thiếu `aria-pressed`. | **`FAIL` → `NOT_RUN`** |
| 8 | **Đa ngôn ngữ (5 locale)** | **FAIL** — 5 locale tải HTTP 200 và `0px` tràn ngang (`PASS` cơ bản), NHƯNG: `sprint-navigation.css:2` dùng `overflow-wrap: anywhere` làm gãy âm tiết tiếng Hàn; `max-width: 20ch` nén tiêu đề CJK; chữ `9–11px` mờ nét CJK; chưa đồng bộ EN ASCII `Hai Phong`/`Hai Duong` & tên `"Minh Đức Vina"` 5 locale (`AC-PUB-23`). | **`FAIL` → `NOT_RUN`** |
| 9 | **Nhất quán Design System** | **FAIL** — 4 lớp CSS chồng chéo (`styles.css` → `reference-base.css` → `page-system-v18.css` → route CSS); 4 biến thể `.btn-secondary`; 12+ class nút rời rạc; 404 vẫn dùng legacy `PageHero` (`AUD-IMG-12`); thiếu semantic tokens & thang elevation. | **`FAIL` → `NOT_RUN`** |
| 10 | **Hiệu năng / kỹ thuật** | **PARTIAL / FAIL** — Lab FCP `148–408ms`, `0` lỗi console, `0` request mạng `hr2b` trên Preview hiện tại (`PASS` runtime), NHƯNG: còn 22 entry HR2B chết trong `media-manifest.json` + 3 dead export (`uploads`, `assets`, `MEDIA`); chưa đo Lighthouse/CWV trên thiết bị thật & mạng di động 4G (`NOT_RUN`). | **`FAIL` (cleanup) / `NOT_RUN` (real device) → `NOT_RUN`** |
| 11 | **CMS integration** | **PASS (H2 Baseline)** — 16/16 AC, 30/30 subcases, 5/5 demos đã PASS ở H2 trên `7c02dbb4`; Preview `/admin-demo/` tải sạch (`AUD-IMG-13`, `FCP 148ms`). Cải tiến Flagship UX CMS nằm ở track `#46` (`SPEC_PENDING_PO`). | **`PASS` (H2) → `NOT_RUN` (W4 Regression)** |

---

## 2. Đề xuất Rubric Chấm điểm 100 Điểm (`CANDIDATE_PENDING_MASTER_PO_APPROVAL`)

> **Lưu ý quản trị:** Theo quy định của P3 Scorecard, **chưa tổng hợp thành điểm phần trăm chính thức** cho đến khi MASTER/PO phê duyệt bảng trọng số ứng viên dưới đây (`DEC-R4-06`). Bảng này chỉ định nghĩa tiêu chí đo lường khách quan để `UI-07` chấm đối chiếu Before/After ở W4.

| # | Trục Đánh giá | Trọng số Đề xuất | Tiêu chí đạt Điểm tối đa (Đo được bằng Evidence) | Cổng chặn bắt buộc (Hard Gate) |
|---|---|---|---|---|
| 1 | **Brand & Visual Craft** | **15%** | 100% token hóa (0 off-token hex), logo safe-zone ổn định mọi stage, ảnh thật đúng tỷ lệ/crop, directional scrim đạt AA, dải neo Navy cân bằng, lưới 2+3 không hẫng. | Không có lỗi cắt mặt/bảng hiệu (`AC-PUB-20/21`). |
| 2 | **Typography, Grid & Hierarchy** | **12%** | 1 trục container `1280px` thống nhất, 7 bậc chữ rõ ràng, `tabular-nums`, Home `<=6,200px` @1440 / `<=7,900px` @390, 0 chữ `<12px`. | Contrast `>= 4.5:1` mọi text chính & phụ. |
| 3 | **B2B / B2C UX & Conversion** | **15%** | Tách mạch B2B/B2C rõ, F01–F06 không lỗi mất field/service/closed-state, `JobCard` rõ thu nhập & CTA, `EmptyJobs` + Hotline, `MD002/006` đồng bộ. | 100% luồng F01–F06 tạo đúng `DEMO-xxxx` và chặn đúng lỗi. |
| 4 | **Design System & Component Parity** | **10%** | Xóa `PageHero` legacy, chuẩn hóa 15 component (Public + CMS dùng chung token), 0 override thừa xung đột. | 404 & Policy dùng `PageMasthead`. |
| 5 | **Interaction & Motion Discipline** | **10%** | 0 transition `>320ms`, 1 easing thống nhất, `RevealFrame` không cắt shadow/không trắng khi print, `AnimatedNumberGroup` không flash, Toast `T22` đạt AC. | `prefers-reduced-motion: reduce` PASS 100%; 5 hiệu ứng Sprint 2 giữ OFF. |
| 6 | **Responsive (320–1920px & 200% Zoom)** | **12%** | Thu gọn về 5 breakpoint chuẩn, `0px` tràn ngang mọi viewport + 200% zoom, 100% touch target `>=44×44px`, `SupportTools` không che nội dung. | 0 tràn ngang trên 7 viewport × 5 locale. |
| 7 | **Accessibility (WCAG 2.1 AA)** | **10%** | 1 focus ring `--md-focus` (gồm cả Search & Modal), `role="alert"` mọi lỗi form, `aria-pressed` mọi nút pause, không mở submenu khi mới Tab, Drawer→Search trả focus đúng. | 0 lỗi WCAG 2.1 AA cấp Critical/Serious. |
| 8 | **5-Locale Resilience** | **6%** | Parity 5 ngôn ngữ, tên `Minh Đức Vina` nhất quán, EN ASCII `Hai Phong`/`Hai Duong`, `ko` dùng `word-break: keep-all`, CJK `max-width: 16em`. | `audit:i18n` & `test:catalog` exit=0. |
| 9 | **Performance, Technical & CMS Regression** | **10%** | 0 dead HR2B trong manifest/export, `test:hydration` + `test:seo` + `tests/media.mjs` PASS, 16/16 CMS AC không hồi quy. | 0 console error, 0 broken image, 0 HR2B request. |
| | **TỔNG CỘNG (CANDIDATE)** | **100%** | **Ngưỡng đạt Flagship đề xuất:** `>= 90/100` VÀ **0 Hard Gate FAIL** VÀ **25/25 Public AC + 16/16 CMS AC PASS**. | — |
