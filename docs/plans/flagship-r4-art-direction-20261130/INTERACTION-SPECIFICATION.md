# INTERACTION-SPECIFICATION — Ngôn ngữ Chuyển động & Vi tương tác Flagship

- **Tài liệu:** `INTERACTION-SPECIFICATION.md` · **Workstream:** Task R4 (Interaction & Motion Specification)
- **Nguyên tắc cốt lõi:** Chuyển động phục vụ **định hướng không gian và phản hồi xúc giác** — nhanh, dứt khoát, không phô trương, không chặn LCP, không chiếm cuộn, **100% tuân thủ `prefers-reduced-motion: reduce`** và **không thêm thư viện animation bên ngoài**.
- **Ràng buộc bất biến:** Giữ **OFF** toàn bộ 5 hiệu ứng đã khóa từ Sprint 2 (`MDU-DEC-GATE-01`: `MI02-4`, `MI03-4`, `MO05-1`, `MO08-2`, `MS01-4`).

---

## 1. Motion Grammar & Sửa Toàn bộ Lỗi Vượt Trần `T0–T4`

### 1.1. Thang Thời lượng & Đường cong Chuẩn (`src/brand-colors.css`)

| Token | Thời lượng | Đường cong (`Easing`) | Ứng dụng chuẩn |
|---|---|---|---|
| `--motion-t0` | `0ms` | — | Phản hồi nhấn tức thì (`:active`), `prefers-reduced-motion: reduce` |
| `--motion-t1` | `120ms` | `var(--motion-ease)` | Hover màu/viền nút, arrow icon nudge, bookmark toggle, filter chip |
| `--motion-t2` | `180ms` | `var(--motion-ease)` | Submenu dropdown, nav underline, accordion chevron, toast xuất hiện, hero pause fade |
| `--motion-t3` | `240ms` | `var(--motion-ease)` | Bidirectional `RevealFrame` entrance, Modal/Drawer panel vào, page hero subtle settle |
| `--motion-t4` | `320ms` | `var(--motion-ease)` | Ngưỡng trần tối đa (màn kết Hero brand finish, chuyển tab lớn). **Cấm mọi UI transition `>320ms`.** |

- **Thống nhất Easing giữa CSS và JS:**
  - `--motion-ease: cubic-bezier(0.22, 1, 0.36, 1);` (khớp chính xác hàm `1 - (1 - p)^3` trong `src/motion.tsx:223` và `src/useHomeCarousel.ts:193`).
  - `--motion-ease-exit: cubic-bezier(0.4, 0, 1, 1);` (cho ẩn panel/toast).
- **Lưới Stagger tối đa:** `40ms / 80ms / 120ms` (tổng stagger không vượt quá `300ms` theo quyết định v16).

### 1.2. Bảng Dọn dẹp 9 Transition Lệch Chuẩn (`AC-PUB-25`)

| Tệp & Dòng hiện tại | Giá trị lỗi hiện tại | Giá trị chuẩn hóa mới |
|---|---|---|
| `src/info.css:2` (`.info-service-card > img`) | `450ms ease` (**Vượt T4 +130ms**) | `var(--motion-t3) var(--motion-ease)` (`240ms`) |
| `src/info.css:2` (`.info-news-image > img`) | `400ms` (**Vượt T4 +80ms**) | `var(--motion-t3) var(--motion-ease)` (`240ms`) |
| `src/info.css:68, 76` (`.info-history-slide`) | `300ms ease` | `var(--motion-t3) var(--motion-ease)` (`240ms`) |
| `src/editorial-reference.css:77` (`.ed-row-photo img`) | `260ms cubic-bezier(.2,.65,.3,1)` | `var(--motion-t3) var(--motion-ease)` (`240ms`) |
| `src/info.css:2` (`.info-tabs button`, `.info-faq-item svg`) | `200ms` | `var(--motion-t2) var(--motion-ease)` (`180ms`) |
| `src/styles.css:1` (legacy `.site-header`) | `200ms` | Xóa rule trùng (đã dùng `var(--motion-t2)` ở `sprint-navigation.css:11`) |
| `src/jobs.css:177` (`.job-card h3 a > svg`) | `160ms ease-out` | `var(--motion-t1) var(--motion-ease)` (`120ms`) |
| `src/home-video-gallery.css:60-61` | `150ms ease-out` | `var(--motion-t1) var(--motion-ease)` (`120ms`) |
| `src/hero-media.css:76-77` (`.hero-finish-message`) | `delay: 140ms` (tổng 460ms) | `delay: 80ms` (nằm trong thang `40/80/120ms`) |

---

## 2. Sửa Lỗi Cốt lõi của Bidirectional `RevealFrame` & `AnimatedNumberGroup`

1. **Sửa lỗi cắt bóng đổ card (`src/motion.css:18`):**
   - *Hiện trạng:* `[data-reveal-frame].motion-pending, [data-reveal-frame].motion-visible { overflow: clip; }` làm cắt cụt `box-shadow` của `.leader-card` và các thẻ có elevation ngay cả sau khi đã hiển thị xong.
   - *Sửa:* Chỉ áp dụng `overflow: clip` cho `[data-reveal-frame].motion-pending`; khi chuyển sang `.motion-visible` trả về `overflow: visible`.
2. **Sửa lỗi trắng xóa trang dài khi print / không chạm IO (`AUD-IMG-05, 07, 08`):**
   - Trong `@media print`, bắt buộc `[data-reveal], [data-reveal-frame] > .motion-content { opacity: 1 !important; transform: none !important; }`.
   - Thêm `pointer-events: auto` cho `[data-reveal].motion-pending:focus-within` (`src/motion.css:9`) để không bao giờ chặn click/focus khi đua khung hình.
   - Đồng nhất `[data-reveal="media"]` về `scale(1.03)` cho cả bare & frame variant; xóa override `translateY(16px)` quá nặng trên mobile ở `src/editorial-reference.css:255` (giữ travel `8px`).
3. **Sửa lỗi 1-frame flash `1200+ → 0+ → 1200+` (`src/motion.tsx:189, 287`):**
   - Nếu `AnimatedNumberGroup` đã nằm trong viewport ngay lúc mount ban đầu (hoặc user bật `reduced-motion`), giữ nguyên giá trị cuối `progress = 1`, chỉ kích hoạt chạy đếm khi phần tử thực sự đi từ ngoài viewport vào vùng đọc.

---

## 3. Đặc tả Micro-Interactions Chuẩn Flagship (CSS-Only, Zero Dependencies)

Tất cả hiệu ứng hover được bọc trong `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`:

| Thành phần | Trạng thái | Hành vi Chi tiết | Duration / Easing |
|---|---|---|---|
| **Primary / Secondary Button** | Hover | Đổi nền/viền sắc nét + icon `ArrowUpRight` dịch `translate(2px, -2px)`, `ArrowRight` dịch `translateX(3px)` | `T1 (120ms)` · `--motion-ease` |
| **Primary / Secondary Button** | Active | Thay `box-shadow: inset 0 0 0 2px` cứng bằng `transform: scale(0.985)` (giữ đổi màu đậm cho `reduced-motion`) | `T0` / `80ms` |
| **Desktop Nav Underline** | Hover / Active | `.desktop-nav-heading > a::after` trượt `scaleX(0 → 1)` từ trái sang phải | `T2 (180ms)` · `--motion-ease` |
| **Desktop Submenu** | Open / Close | Giữ hover-intent `100ms` mở / `180ms` đóng; fade + `translateY(-4px → 0)` qua `@starting-style`; **không mở submenu khi mới Tab `onFocus` vào link cha** (chỉ mở khi nhấn `ArrowDown` / `Space` hoặc hover chuột) | `T2 (180ms)` mở / `T1 (120ms)` đóng |
| **Service & Job Cards** | Hover | Nâng bóng `--shadow-sm → --shadow-md`, đổi viền `--md-rule → --md-rule-strong`, ảnh scale nhẹ `1.03` (Service) hoặc mũi tên dịch `2px` (Job). Không dùng `translateY` lớn gây rung layout | `T2 (180ms)` · `--motion-ease` |
| **Bookmark / Saved Job** | Click | Biểu tượng bookmark & badge `.header-saved-count` thực hiện micro-pop `scale(1 → 1.16 → 1)` + hiện **Toast `T22`** góc dưới trái + phát thông báo `aria-live="polite"` | `T2 (180ms)` · Toast `4s` (pause hover/focus) |
| **Support Panel & Scroll-Top** | Toggle | `.support-panel` mở bằng fade + `translateY(6px → 0)`; `.scroll-to-top` fade mượt thay vì bật/tắt `hidden` cứng | `T2 (180ms)` / `T1 (120ms)` |
| **Hero Video Pause → End-Card** | Stage change | Khi chuyển sang `data-stage="paused"` hoặc `"ended"`, màn kết hiện bằng opacity fade `T2 (180ms)` thay vì cắt cứng `display: none → grid`; highlight chapter pill đang phát theo `currentTime` | `T2 (180ms)` |
| **Auto-Rails (Partners, Services, History, Milestones, News)** | Pause / Play | Đồng bộ 1 chuẩn nút điều khiển duy nhất: pill `min-height: 44px`, icon Pause/Play + nhãn ngắn 5 locale, bắt buộc có **`aria-pressed={paused}`**; tự dừng khi hover, `:focus-within`, `pointerdown`, `document.hidden`, `root[inert]`, và `prefers-reduced-motion: reduce` | `T1 (120ms)` |

---

## 4. Kiểm chứng `prefers-reduced-motion: reduce`

- Khi bật `prefers-reduced-motion: reduce`:
  - Toàn bộ `--motion-t1..t4` về `0ms`.
  - `RevealFrame` hiển thị ngay ở `opacity: 1; transform: none`.
  - Toàn bộ auto-rail chuyển về chế độ tĩnh (`data-static="true"` hoặc dừng tự chạy), ẩn nút pause thừa nếu không cần thiết.
  - Toast `T22` xuất hiện/biến mất tức thì không trượt, vẫn giữ thời lượng `4s` và cơ chế pause khi hover/focus.
  - Phản hồi `:hover` / `:active` / `:focus-visible` vẫn rõ ràng qua màu sắc, viền và focus ring `--md-focus`.
