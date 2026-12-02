# 06. Kiến trúc Design System & UI/UX (`packages/design-tokens` + Public/CMS UI)

**Document ID:** `MDV2-S3PRE02-06`  
**Role:** A04 — Design System & UI/UX Architecture  
**Status:** Architecture Blueprint (`S3-PRE-02`, RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY)  
**Visual Baseline:** Live (`prototype@994141da`, publish `4485f93bf689acf1719c9344c74369d68a0f5efb`) — **Tuyệt đối không dùng Flagship R4** (`feat/w1-ui01-*`, `integration/ui06-flagship-preview`)

---

## 1. Purpose

Tài liệu này định nghĩa kiến trúc **Design System** và tiêu chuẩn **UI/UX Engineering** thống nhất cho hệ thống **Minh Đức Vina**, kết nối mượt mà từ nền tảng giao diện đã kiểm chứng trên Live (`prototype@994141da`) sang kiến trúc tách đôi **Public Web (`apps/public-web` — Astro)** và **Custom CMS (`apps/cms` — React/Vite)**.

Kiến trúc hướng tới 4 mục tiêu:
1. Chuẩn hóa hệ thống token 3 tầng (`primitive → semantic → component`) trong **`packages/design-tokens`** bằng CSS Custom Properties thuần, kế thừa trọn vẹn bảng màu thương hiệu (`#1b489d`, `#bd1e2d`, `#12263f`), kiểu chữ (`Inter` / `Roboto` + CJK fallback) và nhịp chuyển động (`--motion-t0..t4`) từ Live baseline.
2. Cô lập ranh giới rõ ràng giữa **Shared Design Tokens**, **Public UI Components** (Zero-JS `.astro` + React Islands) và **CMS UI Components** (`Radix UI + CSS Modules`).
3. Bác bỏ chính thức hướng viết lại CSS sang Tailwind CSS cũng như loại bỏ hoàn toàn di sản css Flagship R4 ([src/flagshipvisual.css](../../../src/flagshipvisual.css)).
4. Chuẩn hóa quy trình thiết kế–triển khai–kiểm thử bắt buộc 6 bước: **`UX FLOW → UI DESIGN → COMPONENT CONTRACT → CODE → BROWSER REVIEW → VISUAL QA`**.

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Kiến trúc token 3 tầng trong `packages/design-tokens` kế thừa [src/brand-colors.css](../../../src/brand-colors.css) và [src/brand-type.css](../../../src/brand-type.css).
- Đánh giá phương pháp luận cấu trúc component & styling (Atomic Design, Headless Components, Compound Components, CSS Custom Properties, CSS Modules, Scoped Styles, Tailwind CSS, Storybook).
- Phân tách ranh giới Shared Design Tokens vs Public vs CMS, chiến lược loại bỏ Flagship R4.
- Ma trận responsive (`320..1920px` + 200% zoom), hệ thống chuyển động (`prefers-reduced-motion`, reversible reveal), đa ngôn ngữ 5 hệ chữ và chuẩn tiếp cận WCAG 2.1 AA.
- Quy trình kỹ thuật UI 6 giai đoạn và hợp đồng component (`Component Contract`).

### Ngoài phạm vi (Out-of-Scope)
- Chi tiết định tuyến SSR/Islands Astro (xem [04-astro-public-architecture.md](./04-astro-public-architecture.md)).
- Chi tiết nghiệp vụ & state management CMS (xem [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md)).
- Quy ước đặt tên class/lint chi tiết (xem [19-coding-conventions.md](./19-coding-conventions.md)).

---

## 3. Current State

Kiểm tra trực tiếp các tệp styling và UI trong repository (`main` @ `0ae3b3e4`):

1. **Token màu, bo góc & chuyển động ([src/brand-colors.css](../../../src/brand-colors.css)):**
   - Khai báo tại `:root`: `--md-surface: #ffffff`, `--md-surface-blue: #eaf4ff`, `--md-surface-soft: #f6faff`, `--md-surface-dark: #12263f`, `--md-ink: #183653`, `--md-ink-strong: #132a43`, `--md-muted: #486178`, `--md-blue: #1b489d`, `--md-blue-hover: #143a7b`, `--md-red: #bd1e2d`, `--md-red-hover: #971827`, `--md-rule: #c6d9ec`, `--md-control-border: #758ba1`, `--md-focus: #075fb9`.
   - Bo góc & khoảng cách: `--md-radius-sm: 8px`, `--md-radius-md: 12px`, `--md-radius-lg: 16px`, `--md-radius-pill: 999px`, `--md-radius-control`, `--md-radius-panel`, `--md-radius-card`, `--md-space-control: 8px`, `--md-space-group: 16px`, `--md-panel-shadow`.
   - Chiều cao header: `--header-height: 72px` (mobile) và `80px` (`@media (min-width: 768px)`).
   - Chuyển động: `--motion-t0: 0ms`, `--motion-t1: 120ms`, `--motion-t2: 180ms`, `--motion-t3: 240ms`, `--motion-t4: 320ms`, `--motion-ease: ease-out`; khi `@media (prefers-reduced-motion: reduce)` tự động gán `--motion-t1..t4: var(--motion-t0)`.
2. **Typography 5 ngôn ngữ ([src/brand-type.css](../../../src/brand-type.css)):**
   - Tự host WOFF2 variable fonts (`Inter` & `Roboto`, tách 2 `unicode-range` cho `vietnamese` và `latin`, `font-display: swap`).
   - Khai báo fallback CJK theo `html[lang="zh-Hans"]` (`Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`), `html[lang="ko"]` (`Noto Sans KR`, `Apple SD Gothic Neo`, `Malgun Gothic`), `html[lang="ja"]` (`Noto Sans JP`, `Hiragino Kaku Gothic ProN`, `Yu Gothic`).
3. **CSS hiện tại & Vấn đề cần xử lý:**
   - [src/styles.css](../../../src/styles.css), [src/home-reference.css](../../../src/home-reference.css), [src/jobs.css](../../../src/jobs.css), [src/info.css](../../../src/info.css), [src/admin-demo.css](../../../src/admin-demo.css), [src/admin-demo/editorial.css](../../../src/admin-demo/editorial.css) đang là các tệp CSS global ghép chung qua Vite bundle, dễ xảy ra xung đột selector khi ứng dụng mở rộng.
   - Tồn tại tệp [src/flagshipvisual.css](../../../src/flagshipvisual.css) sử dụng biến chưa đồng nhất (`--flagship-red`) — dấu vết của nhánh thử nghiệm R4/Flagship không được phê duyệt làm visual baseline.
4. **Thành phần tương tác & Tài liệu đặc tả ([MDV2-UX-01.md](../../specifications/ui-ux/MDV2-UX-01.md)):**
   - [src/shared.tsx](../../../src/shared.tsx): `Modal` hỗ trợ `inert` cho `#root`, focus trap bàn phím, `Escape` và trả focus về nút kích hoạt.
   - [src/PageMasthead.tsx](../../../src/PageMasthead.tsx): Chuẩn hóa first-screen masthead (`variant="photo"` và chuẩn).
   - [src/motion.tsx](../../../src/motion.tsx): `RevealFrame` và `startReveals()` hiện thực hóa reveal hai chiều (`IntersectionObserver`), tự khóa hiển thị khi có focus (`focusLocked`), không ẩn nội dung nếu JS lỗi.
   - `MDV2-UX-01.md` ghi nhận **88 Micro & Motion selections**, ma trận viewport kiểm thử (`320, 390, 430, 768, 820, 1024, 1280, 1440, 1920` + 200% zoom) và yêu cầu 5 ngôn ngữ không cắt chữ.

---

## 4. Proposed Design

### 4.1 Kiến trúc Token 3 Tầng (`packages/design-tokens`)

Toàn bộ token được đặt trong workspace package `packages/design-tokens` dùng **CSS Custom Properties** thuần (0 runtime JS, nhập trực tiếp qua `@import` theo thứ tự tầng):

```mermaid
flowchart LR
    L1["Layer 1: Primitive Tokens\n(Màu gốc, Spacing 4px, Font, Motion ms)"] --> L2["Layer 2: Semantic Tokens\n(--md-surface, --md-ink, --md-accent, --md-focus)"]
    L2 --> L3["Layer 3: Component Tokens\n(--md-btn-height, --md-header-height, --md-card-radius)"]
    L3 --> Pub["apps/public-web\n(Astro Scoped Styles)"]
    L3 --> Cms["apps/cms\n(CSS Modules + Radix UI)"]
```

| Tầng Token | Tệp nguồn (`packages/design-tokens/src/`) | Nội dung & Quy tắc |
|---|---|---|
| **Layer 1: Primitive** | `01-primitives.css` | Giá trị thô bất biến: `--md-p-blue-700: #1b489d`, `--md-p-blue-800: #143a7b`, `--md-p-red-600: #bd1e2d`, `--md-p-red-700: #971827`, `--md-p-navy-950: #12263f`, `--md-p-navy-800: #183653`, `--md-p-slate-600: #486178`, `--md-p-sky-50: #f6faff`, `--md-p-sky-100: #eaf4ff`, thang spacing `4px..64px`, radii `8/12/16/999px`, motion `0/120/180/240/320ms` |
| **Layer 2: Semantic** | `02-semantic.css` | Ánh xạ ngữ cảnh + giữ alias 100% tương thích Live: `--md-surface`, `--md-surface-soft`, `--md-surface-blue`, `--md-surface-dark`, `--md-ink`, `--md-ink-strong`, `--md-muted`, `--md-blue`, `--md-red`, `--md-rule`, `--md-control-border`, `--md-focus`, kèm token trạng thái WCAG AA (`--md-status-success-bg/ink`, `--md-status-warn-bg/ink`, `--md-status-danger-bg/ink`) |
| **Layer 3: Component** | `03-component.css` | Token cấp thành phần: `--md-header-height` (`72px`/`80px`), `--md-control-min-target: 44px`, `--md-btn-min-height: 46px`, `--md-radius-control`, `--md-radius-panel`, `--md-radius-card`, `--md-panel-shadow`, `--md-cms-sidebar-width: clamp(180px, 19vw, 258px)` |
| **Typography & Motion** | `04-typography.css`, `05-motion.css` | Kế thừa nguyên bản `@font-face` WOFF2 `Inter`/`Roboto` + stack `zh-Hans`/`ko`/`ja` từ [src/brand-type.css](../../../src/brand-type.css) và quy tắc `prefers-reduced-motion: reduce` |

### 4.2 Đánh giá Phương pháp luận Component & Styling

#### A. So sánh Phương pháp luận Component
| Phương pháp | Áp dụng cho hệ thống | Đánh giá & Quyết định |
|---|---|---|
| **Atomic Design** *(Atoms/Molecules/Organisms)* | Tham khảo tư duy phân cấp cho tài liệu, **không ép cấu trúc thư mục cứng** | Phân chia `atoms/molecules` dễ gây tranh cãi ranh giới; ưu tiên phân nhóm theo chức năng hiển thị ở Public và feature ở CMS |
| **Headless Components** (`Radix UI 1.8.1`) | **Áp dụng cho `apps/cms`** | Cung cấp sẵn state machine WAI-ARIA cho Dialog, Drawer, Tabs, Select, Tooltip mà không áp đặt CSS; giảm lỗi a11y ở các widget phức tạp |
| **Compound Components** | **Áp dụng có chọn lọc** (`DataTable`, `FormField`, `Modal`) | Tạo API declarative sạch (`<DataTable.Toolbar>`, `<DataTable.Pagination>`), tránh truyền hàng chục props phẳng |

#### B. So sánh Phương pháp luận Styling & Công cụ
| Công cụ / Phương pháp | Ưu điểm | Nhược điểm | Quyết định |
|---|---|---|---|
| **CSS Custom Properties (`packages/design-tokens`)** | Chuẩn W3C, 0 KB JS runtime, kế thừa trực tiếp `brand-colors.css` Live | Không có type-check tên biến nếu thiếu Stylelint | **CHỌN (Nền tảng chung)** |
| **Astro Scoped Styles (`<style>` trong `.astro`)** | Tự động hash scope theo component, 0 runtime, CSS nhỏ nhất cho từng trang | Chỉ dùng trong file `.astro` | **CHỌN cho `apps/public-web`** |
| **CSS Modules (`*.module.css`)** | Cô lập class 100% trong React SPA, hỗ trợ Vite native, dễ migrate từ `admin-demo/*.css` | Cần quy ước camelCase/kebab-case nhất quán | **CHỌN cho `apps/cms`** |
| **Tailwind CSS** | Tiện ích nhanh cho prototype mới | **Sẽ phải viết lại toàn bộ CSS đã tinh chỉnh kỹ từ Live (`styles.css`, `home-reference.css`, `jobs.css`, `info.css`)**, dễ gây sai lệch pixel với Live baseline | **TỪ CHỐI (KHÔNG viết lại sang Tailwind)** |
| **Storybook** | Tài liệu trực quan component độc lập | Tốn công bảo trì server/build riêng ở quy mô đội nhỏ MVP | **HOÃN (Phase 2 nếu > 40 primitives)** — MVP dùng Playwright Visual Gallery & Component Contract tests |

### 4.3 Phân tách Ranh giới Component: Shared Tokens vs Public vs CMS

| Tầng sở hữu | Đường dẫn Monorepo | Thành phần bên trong | Quy tắc phụ thuộc |
|---|---|---|---|
| **1. Shared Design Tokens** | `packages/design-tokens` | CSS Tokens 3 tầng (`01`–`05`), WOFF2 fonts, quy tắc `:focus-visible`, `@media (prefers-reduced-motion)` | **0% phụ thuộc React hay Astro**. Cả Public và CMS cùng import |
| **2. Public Web Components** | `apps/public-web/src/components/` | `.astro` shells & progressive vanilla `<script>` (`SiteHeader`, `SupportTools`, `HomeHero`, `AnimatedMetric`, `PageMasthead`, `ServiceCards`, `JobCard`, `EditorialCard`, `SiteFooter`) + React Islands (`JobsFilterIsland`, `SavedJobsIsland`, `FormF01F02Island`, `JobApplyIsland`, `EducationFormIsland`) | Giữ nguyên tinh thần visual **Live (`prototype@994141da`)**. Cấm import từ `apps/cms`; trang nội dung thuần `0 KB` React |
| **3. CMS Components** | `apps/cms/src/shared/components/` & `features/*/components/` | `AdminShell`, `DataTable` (TanStack Table), `RichTextEditor` (Tiptap), `RadixModal/Drawer/Select/Tabs`, `StatusBadge`, `ConflictDialog`, `Toast` | Tối ưu mật độ thông tin quản trị (`clamp`, bảng 730px+ cuộn ngang). Cấm import từ `apps/public-web` |

### 4.4 Từ chối chính thức Flagship R4 (`src/flagshipvisual.css`)

1. Nhánh `feat/w1-ui01-*`, `integration/ui06-flagship-preview` và tệp [src/flagshipvisual.css](../../../src/flagshipvisual.css) **bị loại bỏ khỏi kiến trúc sản xuất**.
2. Token lỗi thời `--flagship-red` và các layout override của R4 không được phép migrate sang `packages/design-tokens` hay `apps/public-web`.
3. Mọi đối chiếu hình ảnh (`Visual QA`) chỉ lấy **Live (`prototype@994141da`, publish `4485f93bf689acf1719c9344c74369d68a0f5efb`)** làm chuẩn mực giao diện gốc, tuân thủ Quyết định v14–v24 trong [AGENTS.md](../../../AGENTS.md).

### 4.5 Chuẩn Responsive, Motion, 5-Locale Typography & WCAG 2.1 AA

1. **Ma trận Responsive (Content-Driven Breakpoints):**
   - Kiểm thử bắt buộc trên 9 độ rộng đại diện: `320px`, `390px`, `430px` (mobile), `768px`, `820px` (tablet), `1024px`, `1280px`, `1440px` (laptop/desktop), `1920px` (wide) + **200% browser zoom** với **0px tràn ngang (`scrollWidth <= innerWidth`)**.
   - Header: Desktop (`>= 1024px` hoặc breakpoint menu ngang) hiển thị 7 nhóm + 14 submenu hover bằng CSS; Mobile dùng Drawer có nút mở >= `44×44px`.
   - Bảng so sánh dịch vụ và bảng Leads CMS dùng container cuộn ngang `tabIndex={0}` + `role="region" aria-label="..."` để người dùng bàn phím có thể cuộn.
2. **Hệ thống Chuyển động (88 Micro & Motion Guardrails):**
   - Chỉ animate các thuộc tính GPU composite (`transform`, `opacity`) trong ngưỡng `--motion-t1..t4` (`120–320ms ease-out`).
   - `RevealFrame` giữ nguyên cơ chế **progressive enhancement**: HTML mặc định luôn hiển thị (`opacity: 1`); JS chỉ gắn `motion-pending` khi `IntersectionObserver` sẵn sàng và hỗ trợ reveal 2 chiều không nhấp nháy ở ngưỡng; focus bên trong phần tử khóa vĩnh viễn trạng thái hiển thị (`focusLocked`).
   - Mọi rail tự chạy (`PartnersStrip`, `FeaturedNews`, `VideoGallery`) phải có nút **Tạm dừng (Pause)** nhìn thấy được và tự tắt khi `prefers-reduced-motion: reduce`.
3. **Typography & Bố cục 5 Ngôn ngữ:**
   - Tiếng Việt, Anh, Trung Giản thể (`zh-Hans`), Hàn (`ko`), Nhật (`ja`) sử dụng font fallback chuyên biệt qua `html[lang="..."]` và `<article lang={contentLocale}>` khi hiển thị nội dung fallback.
   - Văn bản dài (nhãn tiếng Anh/Việt hoặc chuỗi CJK không dấu cách) phải có `overflow-wrap: anywhere` hoặc `min-width: 0` trong Grid/Flex để không phá vỡ card và nút CTA.
4. **WCAG 2.1 AA:**
   - Độ tương phản chữ/nền >= `4.5:1` (chữ lớn >= `3:1`); kiểm tra riêng màu chữ placeholder, badge trạng thái và văn bản trên nền hero/photo masthead (qua scrim gradient).
   - Mọi nút/link/input chạm tối thiểu `44×44px`; vòng focus rõ ràng `:focus-visible { outline: 3px solid var(--md-focus); outline-offset: 2px..4px }`.

### 4.6 Quy trình Kỹ thuật UI 6 Giai đoạn Bắt buộc

Mọi thay đổi UI/UX mới hoặc migrate component từ prototype sang production **bắt buộc** đi qua tuần tự 6 cổng sau:

```mermaid
flowchart LR
    S1["1. UX FLOW\n(Hành trình, Edge/Error states, A11y keyboard)"] --> S2["2. UI DESIGN\n(Đối chiếu Live baseline, 5 locales, 320..1920px)"]
    S2 --> S3["3. COMPONENT CONTRACT\n(Props, Tokens, ARIA, Hydration directive)"]
    S3 --> S4["4. CODE\n(Design Tokens + Astro Scoped / CSS Modules)"]
    S4 --> S5["5. BROWSER REVIEW\n(Desktop/Mobile, Keyboard, Reduced Motion)"]
    S5 --> S6["6. VISUAL QA\n(Screenshot diff vs Live + 200% zoom + 0 tràn ngang)"]
```

Mỗi **Component Contract (Giai đoạn 3)** phải xác định rõ: (a) Tên & Owner tệp, (b) Danh sách `--md-*` tokens sử dụng, (c) Hydration mode (`.astro` Zero-JS hay `*Island.tsx` + directive), (d) Trạng thái (`default`, `hover`, `focus-visible`, `disabled`, `loading`, `empty`, `error`), (e) Quy tắc bàn phím & ARIA, (f) Hành vi 5 ngôn ngữ & `prefers-reduced-motion`.

---

## 5. Alternatives

| Lựa chọn | Phương án cân nhắc | Lý do quyết định |
|---|---|---|
| **Hệ thống CSS** | Viết lại toàn bộ bằng **Tailwind CSS** vs **CSS Custom Properties + Scoped/Modules** | **Giữ CSS Custom Properties + Scoped/Modules**: Tránh chi phí viết lại hàng nghìn dòng CSS đã kiểm chứng pixel trên Live và giữ file CSS tối giản cho Astro |
| **UI Primitives CMS** | Tự viết tay mọi Modal/Select/Tabs cho CMS vs **Radix UI `1.8.1`** | **Chọn Radix UI cho CMS**: Tiện ích quản trị có nhiều dropdown, tabs, dialog phức tạp; Radix giải quyết triệt để portal, focus management và ARIA |
| **Visual Documentation** | Cài **Storybook** ngay MVP vs **Playwright Visual Harness + Component Contract** | **Hoãn Storybook**: Tránh duy trì 2 công cụ build/preview song song khi đội triển khai tập trung hoàn thiện MVP theo [Preview-First Policy](../../operations/preview-first-policy.md) |

---

## 6. Trade-offs

1. **CSS Modules + Astro Scoped vs Utility-First (Tailwind):** Không có các utility class viết nhanh trong JSX, đổi lại kiểm soát chính xác cascade, tách sạch HTML khỏi class dài dòng và bảo toàn 100% cấu trúc DOM/CSS của Live baseline.
2. **Không dùng Radix UI ở `apps/public-web`:** Public Web dùng HTML native + Astro `<style>` + `Modal` nhẹ đã có cho Search/Form/Drawer để giữ payload JS tối thiểu; chỉ CMS mới nạp Radix UI.
3. **Quy trình 6 bước thêm khâu `COMPONENT CONTRACT`:** Tăng nhẹ thời gian chuẩn bị trước khi code, nhưng triệt tiêu tình trạng hai agent/dev sửa đè CSS chung hoặc quên `prefers-reduced-motion` và `zh-Hans` wrapping.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Trôi lệch token (Token Drift) giữa Public và CMS** | Trung bình | Cấm hardcode mã màu hex (`#...`) trong `apps/public-web` và `apps/cms` qua Stylelint rule; mọi màu/radius/shadow phải đi qua `--md-*` của `packages/design-tokens` |
| **Xung đột thứ tự import CSS làm vỡ cascade** | Trung bình | Quy định thứ tự import cố định tại entrypoint: `01-primitives` → `02-semantic` → `03-component` → `04-typography` → `05-motion` → `base` → component styles |
| **Tái nhiễm style từ Flagship R4** | Thấp | Xóa/cô lập `src/flagshipvisual.css` trong kế hoạch migration ([17-source-audit-and-migration-strategy.md](./17-source-audit-and-migration-strategy.md)); CI grep cấm từ khóa `--flagship-` |
| **FOUT / CLS khi tải font tiếng Việt & CJK** | Trung bình | Preload `inter-vietnamese` & `roboto-vietnamese` WOFF2 trên Public Web; đặt `font-display: swap` và `line-height` ổn định cho cả 5 locale |

---

## 8. Implementation Guidance

1. **Tạo package `packages/design-tokens`:**
   - Xuất entrypoint `packages/design-tokens/index.css` nhập tuần tự 5 tệp tầng token.
   - Giữ nguyên toàn bộ tên biến `--md-*` đang có trong [src/brand-colors.css](../../../src/brand-colors.css) để quá trình chuyển các tệp CSS từ `src/*.css` sang `apps/public-web` và `apps/cms` diễn ra trơn tru, không gãy biến.
2. **Chuyển đổi CSS hiện có:**
   - `src/admin-demo.css`, `src/admin-demo/*.css` → tách thành `*.module.css` tương ứng trong `apps/cms/src/features/*` và `shared/components/*`.
   - `src/styles.css`, `src/home-reference.css`, `src/jobs.css`, `src/info.css`, `src/education.css`, `src/editorial-reference.css` → chuẩn hóa thành `base.css` (reset + `.container`/`.section`/`.btn`) + `<style>` scoped trong các file `.astro` của `apps/public-web`.
3. **Checklist cho từng PR UI:**
   - Có link tới `Component Contract`?
   - Đã chạy kiểm tra 9 viewport (`320..1920px`) + 200% zoom?
   - Đã test bàn phím thuần (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) và `prefers-reduced-motion: reduce`?
   - Đã chụp ảnh đối chiếu 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`)?

---

## 9. Acceptance Criteria

- [ ] **AC-DS-01 (3-Layer Tokens):** `packages/design-tokens` tách đủ 3 tầng `primitive → semantic → component`, kế thừa 100% giá trị từ [src/brand-colors.css](../../../src/brand-colors.css) & [src/brand-type.css](../../../src/brand-type.css), 0 mã màu hardcode ngoài tầng primitive.
- [ ] **AC-DS-02 (R4 Exclusion):** `0` tham chiếu tới `flagshipvisual.css` hoặc `--flagship-*` trong code mới; kết quả visual QA khớp Live baseline (`prototype@994141da`).
- [ ] **AC-DS-03 (Separation & No Tailwind):** `apps/public-web` dùng Astro Scoped Styles + tokens; `apps/cms` dùng CSS Modules + Radix UI + tokens; `0` phụ thuộc Tailwind CSS.
- [ ] **AC-DS-04 (Responsive & 5 Locales):** `0` lỗi tràn ngang ở cả 9 viewport `320..1920px` và 200% zoom trên cả 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`).
- [ ] **AC-DS-05 (Accessibility & Motion):** Đạt WCAG 2.1 AA contrast (`>= 4.5:1`), mọi control `>= 44×44px`, tất cả hiệu ứng dừng/tức thời khi bật `prefers-reduced-motion: reduce` và nội dung vẫn đọc được 100% khi không có JS.

---

## 10. References

- [03-repository-and-source-organization.md](./03-repository-and-source-organization.md)
- [04-astro-public-architecture.md](./04-astro-public-architecture.md)
- [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md)
- [14-testing-architecture.md](./14-testing-architecture.md)
- [17-source-audit-and-migration-strategy.md](./17-source-audit-and-migration-strategy.md)
- [19-coding-conventions.md](./19-coding-conventions.md)
- [UX/UI Specification (MDV2-UX-01)](../../specifications/ui-ux/MDV2-UX-01.md)
- [Preview-First Policy](../../operations/preview-first-policy.md)
- Source hiện tại: [src/brand-colors.css](../../../src/brand-colors.css), [src/brand-type.css](../../../src/brand-type.css), [src/styles.css](../../../src/styles.css), [src/flagshipvisual.css](../../../src/flagshipvisual.css), [src/motion.tsx](../../../src/motion.tsx), [src/shared.tsx](../../../src/shared.tsx), [src/PageMasthead.tsx](../../../src/PageMasthead.tsx), [src/admin-demo.css](../../../src/admin-demo.css)
