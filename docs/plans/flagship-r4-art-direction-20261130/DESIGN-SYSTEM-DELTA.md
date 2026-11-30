# DESIGN-SYSTEM-DELTA — Hệ thống Design Tokens & Chuẩn hóa 15 Component Dùng chung

- **Tài liệu:** `DESIGN-SYSTEM-DELTA.md` · **Workstream:** Task R4 (Phase 4 — Design System)
- **Định hướng áp dụng:** **Hướng A — Industrial Precision Editorial** (dùng chung cho cả **Public Website** và **CMS Admin `/admin-demo/`**).
- **Nguyên tắc tương thích:** Không xóa bất kỳ class/DOM contract nào đang được test Public (`25 AC`), test CMS (`16 AC`) hoặc `src/i18n-runtime` sử dụng. Tách rõ token áp dụng ngay trong **W1 (Within Approved SDD)** và phần đề xuất mới (**`SPEC_PENDING_PO`**).

---

## 1. Kiến trúc Design Tokens (Single Source of Truth: `src/brand-colors.css` + `src/brand-type.css`)

### 1.1. Color Tokens (Xóa 15+ mã xanh & 5 mã đỏ hardcode)

| Nhóm | Token CSS | Giá trị Đề xuất | Hiện trạng / Delta | Contrast Check |
|---|---|---|---|---|
| **Surface** | `--md-surface` | `#ffffff` | Giữ nguyên | Base |
| | `--md-surface-mist` | `#f4f7fb` | Chuẩn hóa thay `#f6faff`, `#f2f7fc`, `#f5f8fc`, `#f6f6f6` | Base |
| | `--md-surface-blue` | `#eaf2fc` | Tinh chỉnh nhẹ từ `#eaf4ff` để bớt gắt pastel | Base |
| | `--md-surface-dark` | `#10233d` | **Kích hoạt sử dụng** (đậm hơn `#12263f` tăng contrast ảnh/chữ) | White text: **15.4:1** |
| | `--md-surface-dark-2` | `#173257` | Bề mặt thẻ/hover trên nền Navy đậm | White text: **12.5:1** |
| **Ink** | `--md-ink` | `#0f243d` | Đậm hơn `#183653` để chữ sắc nét chuẩn editorial | Trên `#fff`: **15.1:1** |
| | `--md-ink-strong` | `#0a192c` | Tiêu đề display & số liệu KPI | Trên `#fff`: **17.4:1** |
| | `--md-muted` | `#425b76` | Thay toàn bộ `#777`, `#888`, `#999`, `#666`, `#486178` | Trên `#fff`: **7.0:1** · Trên `#f4f7fb`: **6.5:1** |
| | `--md-ink-on-dark` | `#ffffff` | Chữ chính trên nền Navy/Scrim | **15.4:1** |
| | `--md-muted-on-dark` | `#c8d7ea` | Chữ phụ trên nền Navy (thay `#fff9` lỗi 3.04:1) | Trên `#10233d`: **10.6:1** |
| **Brand** | `--md-blue` | `#1b489d` | Giữ đúng màu logo Minh Đức | Trên `#fff`: **8.3:1** |
| | `--md-blue-hover` | `#143a7b` | Giữ nguyên | Trên `#fff`: **11.0:1** |
| | `--md-red` | `#bd1e2d` | Giữ đúng màu logo Minh Đức | White text: **6.1:1** |
| | `--md-red-hover` | `#971827` | Giữ nguyên (xóa `#d92129`, `#c92132`, `#a32130`, `#ac2633`) | White text: **8.2:1** |
| **Border** | `--md-rule` | `#d2dfee` | Mảnh & tinh tế hơn `#c6d9ec` | Hairline UI |
| | `--md-rule-strong` | `#9db4cc` | Viền hover card / divider mạnh | Non-text >= 2.1:1 |
| | `--md-control-border` | `#6c839c` | Viền input đạt WCAG 1.4.11 (`>= 3:1` trên trắng) | **3.8:1** |
| **Semantic (Mới)** | `--md-success` / `--md-success-bg` | `#157347` / `#e8f5ee` | Badge "Đang tuyển", receipt F01–F06 | **5.7:1** |
| | `--md-warning` / `--md-warning-bg` | `#8a5000` / `#fff6e5` | Banner minh họa, trạng thái Chờ duyệt | **6.3:1** |
| | `--md-danger` / `--md-danger-bg` | `#b42318` / `#fef0ef` | Lỗi form `role="alert"`, Đã đóng tuyển | **6.2:1** |
| | `--md-info` / `--md-info-bg` | `#1558b0` / `#ebf3ff` | Notice CMS, trạng thái thông tin | **6.9:1** |
| **Focus** | `--md-focus` | `#075fb9` | **1 token duy nhất** toàn site (xóa 5 màu focus lẻ) | `3px solid`, offset `3px` |

### 1.2. Typography Tokens

- **Giai đoạn W1 (Trong SDD hiện hành):** Giữ tự host `Inter` (Display) + `Roboto` (Body) + CJK fallback (`Noto Sans SC/KR/JP`), sửa lỗi root `font-size: 15px` và chuẩn hóa **7 bậc chữ cố định**:
- **Đề xuất PO (`DEC-R4-01`, `SPEC_PENDING_PO`):** Đổi Display → `Plus Jakarta Sans`, Body → `Be Vietnam Pro` (tự host `.woff2`, subset `vietnamese` + `latin`, `font-display: swap`).

| Token | Kích thước (`clamp`) | Line-height | Weight | Tracking (Latin / CJK) | Ứng dụng |
|---|---|---|---|---|---|
| `--text-display` | `clamp(2.25rem, 4.2vw, 3.75rem)` (`36–60px`) | `1.12` | `700` | `-0.03em` / `0` | Hero H1, Masthead H1 |
| `--text-h2` | `clamp(1.75rem, 2.8vw, 2.5rem)` (`28–40px`) | `1.18` | `700` | `-0.025em` / `0` | Section H2 |
| `--text-h3` | `clamp(1.25rem, 1.6vw, 1.5rem)` (`20–24px`) | `1.28` | `650` | `-0.015em` / `0` | Card Title, Subsection H3 |
| `--text-lead` | `clamp(1rem, 1.2vw, 1.125rem)` (`16–18px`) | `1.65` | `400` | `0` | Lead paragraph |
| `--text-body` | `1rem` (`16px`, tôn trọng browser zoom) | `1.65` | `400` | `0` | Nội dung chính |
| `--text-meta` | `0.875rem` (`14px`) | `1.5` | `500` | `0` | Breadcrumb, caption, metadata |
| `--text-eyebrow` | `0.75rem` (`12px` — **tuyệt đối không `<12px`**) | `1.4` | `700` | `0.08em` / `0.02em` | Eyebrow, badge label |

- **Quy tắc số học & đa ngôn ngữ bắt buộc:**
  - `font-variant-numeric: tabular-nums;` trên tất cả KPI, mức lương, timestamp, MST, mã hồ sơ `DEMO-xxxx`.
  - `html[lang="ko"] { word-break: keep-all; overflow-wrap: break-word; }` (sửa lỗi ngắt giữa âm tiết tiếng Hàn).
  - Bỏ `max-width: 20ch` trên CJK bằng `html:is([lang="zh-Hans"],[lang="ko"],[lang="ja"]) .md-page-masthead h1 { max-width: 16em; }`.

### 1.3. Spacing, Radius, Border, Shadow, Grid & Breakpoint Tokens

- **Spacing scale (8pt grid):** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 24px`, `--space-6: 32px`, `--space-7: 48px`, `--space-8: 64px`, `--space-9: 88px`. Section padding chuẩn: `clamp(48px, 6vw, 84px)`.
- **Radius scale (chỉ 4 mức — xóa `6/9/10/18/20/24/25/30px`):**
  - `--md-radius-sm: 8px` (input, select, textarea, badge vuông, thumbnail nhỏ)
  - `--md-radius-md: 12px` (card tiêu chuẩn, masthead photo, table container, alert banner)
  - `--md-radius-lg: 16px` (modal panel, dropdown panel, featured bento card)
  - `--md-radius-pill: 999px` (primary/secondary button, chip, tag, tab pill)
- **Shadow / Elevation ladder (3 mức):**
  - `--shadow-sm: 0 1px 3px rgba(16, 35, 61, 0.06), 0 1px 2px rgba(16, 35, 61, 0.04);` (card nghỉ)
  - `--shadow-md: 0 8px 24px rgba(16, 35, 61, 0.10), 0 2px 6px rgba(16, 35, 61, 0.04);` (card hover, sticky header, toast)
  - `--shadow-lg: 0 20px 48px rgba(16, 35, 61, 0.18), 0 4px 12px rgba(16, 35, 61, 0.06);` (dropdown, modal, drawer)
- **Unified Container Grid (xóa 5 trục lệch nhau):**
  - `--container-content: min(1280px, calc(100% - clamp(32px, 5vw, 80px)));` (mọi section Public: Hero intro, About, Services, Jobs, Partners, News, Contact, Footer)
  - `--container-wide: min(1440px, calc(100% - clamp(24px, 4vw, 64px)));` (Header bar)
  - `--container-reading: 760px;` (Article prose, Policy)
- **Unified Breakpoints (thu gọn từ 34 xuống 5 mốc mobile-first, 0 xung đột off-by-1px):**
  - `sm: 480px` (`<480px` = compact mobile `320/390`)
  - `md: 768px` (tablet portrait)
  - `lg: 1024px` (tablet landscape / compact laptop)
  - `xl: 1280px` (standard desktop — 7-group horizontal nav)
  - `2xl: 1440px` (wide desktop / 1920px rail)
- **Motion & Focus Tokens:**
  - `--motion-t0: 0ms`, `--motion-t1: 120ms`, `--motion-t2: 180ms`, `--motion-t3: 240ms`, `--motion-t4: 320ms`.
  - `--motion-ease: cubic-bezier(0.22, 1, 0.36, 1);` (khớp đồng nhất với JS cubic ease-out).
  - `--motion-ease-exit: cubic-bezier(0.4, 0, 1, 1);`
  - `--focus-ring: 0 0 0 3px var(--md-focus);` (offset `3px` qua `outline: 3px solid var(--md-focus); outline-offset: 3px;`).

---

## 2. Chuẩn hóa 15 Reusable Components (Public + CMS)

| # | Component | Hiện trạng phân mảnh | Đặc tả Chuẩn hóa Flagship (Giữ nguyên 100% tính năng) | Mapping Wave |
|---|---|---|---|---|
| 1 | **Header** | Logo mất pill trên màn kết; thiếu top-veil; `.header-saved` bị ẩn `<=575px`; nav active `/education` sai sang Dịch vụ | Giữ pill `104×60px` ổn định trên cả video & màn kết (`DEC-PUB-01`); thêm top-veil gradient nhẹ cho màn kết; khôi phục `.header-saved` trên mobile (dùng compact badge); sửa `sectionHasChild` theo quyết định IA; thêm `transition: transform var(--motion-t2)` cho underline | W1 (`UI-01`) |
| 2 | **Footer** | Nền xanh pastel nối liền body; newsletter dùng native validation; thiếu safe-zone logo | Giữ cấu trúc 3 cột + thanh pháp nhân đáy; chuyển dải legal đáy sang `--md-surface-dark` (`#10233d`) sâu sắc nét; đồng bộ nút newsletter theo `Button` variant `outline`; thêm `noValidate` + inline status đồng nhất | W1 (`UI-01`) / W2 (`UI-05`) |
| 3 | **Button** | 12+ class nút rời rạc; 4 biến thể `.btn-secondary`; `.btn:active` dùng inset border cứng | Chuẩn hóa 5 variant: `primary` (Red `#bd1e2d`), `secondary` (Blue outline `#1b489d` trên nền sáng / White outline trên nền tối), `ghost`, `danger`, `quiet`; `min-height: 44px` (48px cho Hero/Form CTA); active `scale(0.985)` ở `T0`; arrow icon nudge `2px` ở `T1` | W1 (`UI-01`) |
| 4 | **Card** | 7 loại card khác radius (`12/16/18/20px`), shadow và padding | 3 archetype chuẩn: (a) **Editorial Photo Card** (directional bottom scrim `0%→45%→88%`, radius `12px`); (b) **Structured Data Card** (nền `#fff`, `1px solid var(--md-rule)`, `--shadow-sm`, hover `--shadow-md` + border `--md-rule-strong`); (c) **Dark Proof Tile** (`--md-surface-dark-2` trên nền Navy) | W1 (`UI-01`) + W2 |
| 5 | **Page Masthead** | `PageMasthead` song song legacy `PageHero` (404) và raw `PolicyPage`; ảnh `/contact` dùng `::after` bị cắt đầu | **Xóa bỏ `PageHero`**, quy hoạch 100% trang (gồm `404` & `PolicyPage`) về `PageMasthead` với 2 variant: `split` (5fr/7fr như `/education`, dùng `<img>` thực có `alt` & `aspect-ratio: 4/3`) và `minimal` (không ảnh, có dải sương kiến trúc nhẹ). Hỗ trợ breadcrumb đa cấp `<ol><li>` với `min-height: 44px` | W1 (`UI-01`) + W2 (`UI-05`) |
| 6 | **Section Header** | Mỗi trang tự viết `<h2>` + `<p>` + link lệch nhau | Chuẩn hóa 1 cấu trúc: Eyebrow (có thanh đỏ `24×2px` bên trái) + `<h2>` (`--text-h2`) + Lead (`max-width: 60ch`) + Optional Right Action Link (`min-height: 44px`). Căn trái mặc định cho nhịp editorial, căn giữa chỉ khi khối đối xứng | W1 (`UI-01`) |
| 7 | **Form & Fields** | 4 kiểu markup form; `Contact` thiếu `role="alert"`; radius `8px` vs `9px`; 4 kiểu Receipt | Input/Select/Textarea chuẩn `min-height: 44px`, `border-radius: 8px`, border `--md-control-border`, focus border `--md-blue` + focus ring `--md-focus`; lỗi inline luôn dùng `role="alert"` + `aria-describedby`; **1 mẫu `<FormReceipt>` thống nhất** (Success icon + mã `DEMO-xxxx` + nút xem Admin Demo + nút tạo đơn mới) | W2 (`UI-02/03/04/05`) |
| 8 | **Modal** | 1 kích thước cố định `.modal-panel`, thiếu focus ring khi panel nhận focus | Thêm 3 size `sm (480px)` / `md (640px)` / `lg (840px)`; sticky header với nút đóng `44×44px`; giữ `inert` trên `#root` và sửa race-condition khi chuyển từ Drawer → Search (`Header.tsx:582`); hiện focus ring khi `:focus-visible` | W1 (`UI-01`) |
| 9 | **Drawer** | Dùng `rem` HR2B cũ (`19.427rem`), số mục `#999` fail contrast `2.85:1` | Chiều rộng `min(380px, 92vw)`, padding `24px`, số mục đổi sang `--md-muted` (`7.0:1`), giữ tách biệt link + disclosure button `44×44px` + `Escape` trả focus | W1 (`UI-01`) |
| 10 | **Badge** | 6 class badge khác nhau; trạng thái đóng F06 chỉ là `<strong>` trần | `<Badge tone="neutral|info|success|warning|danger">` dùng semantic tokens, `font-size: 12px` (`font-weight: 600`), padding `4px 10px`, radius `999px` (status) hoặc `6px` (code/tag) | W1 (`UI-01`) |
| 11 | **Tabs / Segmented** | Trộn lẫn `role="tablist"` và 6 biến thể `role="group"` + `aria-pressed` | Phân biệt rõ: **Tabs** (`role="tablist"` + mũi tên trái/phải) cho chuyển panel nội dung (`About History`, `Contact Map`), **Segmented Control** (`role="group"`, `min-height: 44px`, bo `999px`, nền `--md-surface-mist`, active nền `--md-blue` chữ trắng) cho chuyển form F01/F02, F05/F06, bộ lọc News | W1 (`UI-01`) + W2 |
| 12 | **Accordion** | 3 cách làm (FAQ state + `inert`, `<details>` TOC, custom filter disclosure) | Thống nhất visual: đường kẻ `1px solid var(--md-rule)`, trigger `min-height: 48px`, icon chevron xoay `180deg` mượt ở `T2 (180ms)` | W2 (`UI-02/05`) |
| 13 | **Table** | `.ed-reader-table` thiếu scroll wrapper; bảng so sánh dịch vụ tràn mobile | `<DataTable>` desktop: header nền `--md-surface-dark` hoặc `--md-surface-blue`, zebra nhẹ `--md-surface-mist`, viền ngang mảnh `1px`, bọc `overflow-x: auto` + `tabIndex={0}` + `role="region"`. Riêng bảng so sánh `/services` `<768px` chuyển thành **thẻ xếp cặp theo tiêu chí** (`DEC-PUB-02`) | W2 (`UI-02/05`) |
| 14 | **Search** | `.site-search input { outline: none }` fail WCAG; kết quả phẳng 40+ dòng không phân nhóm | Thêm `:focus-within` ring `--md-focus` cho khung `.site-search`; phân nhóm kết quả theo 4 mục (*Trang & Dịch vụ*, *Việc làm*, *Tuyển sinh*, *Tin tức & Hoạt động*), giới hạn tối đa 5 mục/nhóm + hỗ trợ phím `ArrowDown`/`ArrowUp` + debounce `aria-live` `search-summary` | W1 (`UI-01`) |
| 15 | **Notification / Toast** | Chưa có primitive toast toàn cục | Triển khai **Saved-Job Toast `T22`** (`DEC-PUB-03 / OPT-03A`): neo góc dưới trái (`left: 16px; bottom: 16px`, tránh `SupportTools` góc dưới phải), `role="status"`, tự ẩn sau `4s`, pause khi hover/focus, có nút `"Xem việc đã lưu"` (`>=44px`) + nút đóng `×`, tắt trượt dưới `reduced-motion`. Tái dùng pattern cho thông báo CMS & Copy link | W2 (`UI-03`) + CMS (`#46`) |
