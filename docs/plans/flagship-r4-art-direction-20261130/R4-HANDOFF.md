# R4-HANDOFF — Bàn giao Nghiên cứu & Đặc tả Art Direction Flagship (Task R4)

- **Tài liệu:** `R4-HANDOFF.md` · **Workstream:** Task R4 — MinhDucWeb Flagship Art Direction & UX Elevation
- **Trạng thái cuối:** **`R4_FLAGSHIP_DESIGN_CANDIDATE_READY — PO_REVIEW_REQUIRED`**
- **Trackers liên quan:** `#40` (Master P3/W1–W5), `#46` (CMS Flagship UX), `#47` (Flagship Research R1–R4)
- **Tham chiếu đã đọc (`READ`):**
  - `origin/main`: `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`
  - `origin/preview`: `24d8db82fb2331f7f1639c14121d9e4ce6246340`
  - Public SDD PR `#37` (`docs/c-public-sdd-overhaul-20261129`): `dae729523003654cc00b52e96f0cb33af70ece9e`
  - P3 Plan PR `#41` (`docs/p3-flagship-implementation-20261129`): `eff34a4cf5dfb0a4c949830be00788d15046a0ee`
  - Preview Website (Live audit): `https://64a3562e-webminhduc.keybinhoainam.workers.dev/` (HTTP 200)
  - Live Website (Reference): `https://kenbinhoainam.github.io/WebMinhDuc/` (HTTP 200)

---

## 1. Xác nhận Tuân thủ Ràng buộc (Read-Only Research & Spec)

- **0 thay đổi mã nguồn ứng dụng:** Không chỉnh sửa bất kỳ tệp nào trong `src/`, `public/`, `scripts/`, `tests/` hay cấu hình deploy.
- **0 thay đổi website Live:** Không đụng nhánh `prototype` hay `gh-pages`.
- **Bảo toàn toàn bộ bất biến đã duyệt:** Public SDD (`SPEC-PUB-01..05` / `25 AC`), sitemap 7 nhóm / 14 mục con, 5 ngôn ngữ, logo, video 16:9, 6 biểu mẫu `F01–F06`, CMS contracts `CMS-P01..06`, và giữ OFF 5 hiệu ứng Sprint 2.
- **Không lộ dữ liệu restricted/PII:** Không trích dẫn URL Drive nội bộ hay thông tin nhân sự cá nhân.

---

## 2. Danh mục 10 Deliverables Hoàn chỉnh (`docs/plans/flagship-r4-art-direction-20261130/`)

| # | Tệp Deliverable | Nội dung cốt lõi |
|---|---|---|
| 1 | [`FLAGSHIP-DESIGN-AUDIT.md`](FLAGSHIP-DESIGN-AUDIT.md) | Kiểm định toàn diện 19 hạng mục trên Preview bằng **102 lượt Playwright + Chrome 158** (7 viewport `320–1920px`, 18 routes, 5 locale), 14 ảnh chụp trực quan & 4 bản phản biện subagent độc lập. |
| 2 | [`VISUAL-BENCHMARK.md`](VISUAL-BENCHMARK.md) | Phân tích 6 chuẩn mực quốc tế (Randstad, Side, ManpowerGroup, Korn Ferry, Robert Half, Stripe/McKinsey Editorial) & 7 nguyên lý tạo cảm giác Flagship không sao chép mẫu. |
| 3 | [`ART-DIRECTION-CANDIDATE.md`](ART-DIRECTION-CANDIDATE.md) | 3 hướng thiết kế khác biệt (*A: Industrial Precision Editorial*, *B: Warm Human-Centric*, *C: Executive Dark-Anchor*) + chọn **Hướng A** kèm phân tích trade-off. |
| 4 | [`DESIGN-SYSTEM-DELTA.md`](DESIGN-SYSTEM-DELTA.md) | Toàn bộ Design Tokens (Color, Semantic, Typography 7 bậc, Spacing 8pt, Radius 4 mức, Elevation 3 mức, Container `1280px`, 5 Breakpoints, Motion `T0–T4`, Focus) & chuẩn hóa **15 Reusable Components** (Public + CMS). |
| 5 | [`PAGE-REDESIGN-MATRIX.md`](PAGE-REDESIGN-MATRIX.md) | Đặc tả nâng cấp chi tiết từng route & section (P0: Header/Hero, Home, Services, Jobs, About, Contact + toàn bộ Secondary routes & states) kèm wireframe text, AC đo được và mapping W1/W2. |
| 6 | [`INTERACTION-SPECIFICATION.md`](INTERACTION-SPECIFICATION.md) | Ngôn ngữ chuyển động thống nhất (`cubic-bezier(0.22, 1, 0.36, 1)`), bảng dọn 9 transition lệch thang/vượt T4, sửa `RevealFrame` clip shadow & `AnimatedNumberGroup` flash, micro-interactions, Toast `T22`, reduced-motion. |
| 7 | [`RESPONSIVE-DESIGN-SPEC.md`](RESPONSIVE-DESIGN-SPEC.md) | Thu gọn 34 breakpoint về 5 mốc mobile-first, ma trận 7 viewport (`320–1920px`), `200%` zoom (`rem` thuần), triệt tiêu 6 lỗi touch target `<44px`, quy tắc 5 ngôn ngữ (fix `ko` `keep-all` & CJK `16em`). |
| 8 | [`FLAGSHIP-SCORECARD.md`](FLAGSHIP-SCORECARD.md) | Baseline thực tế theo 11 nhóm P3 Scorecard (`Before → NOT_RUN`) dựa trên bằng chứng thực chạy + đề xuất Rubric 100 điểm ứng viên (`CANDIDATE_PENDING_MASTER_PO_APPROVAL`). |
| 9 | [`PO-DECISIONS.md`](PO-DECISIONS.md) | Tách rõ **Phần A (triển khai ngay theo SDD đã duyệt)** vs **Phần B (6 quyết định mới `DEC-R4-01..06` cần PO chốt)** + Phần C (điểm ghép nối R1–R3). |
| 10 | [`R4-HANDOFF.md`](R4-HANDOFF.md) | Hồ sơ bàn giao Agent Relay, bằng chứng kiểm định, giới hạn thực tế & bước tiếp theo. |

---

## 3. Bằng chứng Kiểm chứng Thực tế & Giới hạn Minh bạch

- **Đã kiểm chứng thực tế:**
  - Playwright + Google Chrome `158.0.8127.36` chạy trực tiếp trên `https://64a3562e-webminhduc.keybinhoainam.workers.dev/`: **102 / 102 checks** (`0` HTTP error, `0` console error, `0` broken image, `0px` tràn ngang, đo chính xác `scrollHeight`, `headerHeight`, `heroHeight`, `FCP`, touch target `<44px` trên 7 viewport).
  - Kiểm tra trực quan 14 ảnh chụp màn hình thực tế (xác nhận trực quan lỗi logo end-card, cắt đầu/bảng hiệu `/contact`, grid 3+2 `/services`, breadcrumb `1.1:1` trên `404`, `.motion-pending` trắng xóa khi chụp toàn trang `/about-us`, active nav lệch trên `/education`).
  - 4 subagent phản biện mã nguồn độc lập (**Visual & Brand**, **UI/UX Architect**, **Interaction & Motion**, **Accessibility & Responsive**).
- **Giới hạn thực tế (không tuyên bố vượt quá phạm vi đã đo):**
  - Chưa đo Lighthouse / Core Web Vitals trên thiết bị di động thật hoặc mạng 4G thực địa (chỉ đo FCP trong lab headless Chrome).
  - Chưa chạy screen reader thực tế (NVDA / VoiceOver / TalkBack); các findings a11y dựa trên phân tích DOM, ARIA, focus trace và contrast toán học.
  - Đầu vào từ **R1, R2, R3** chưa bàn giao tại thời điểm audit này; mọi slot copy/số liệu/ảnh thật mới đã được đánh dấu chờ ghép nối tại `PO-DECISIONS.md` Phần C.

---

## 4. Next Action cho PO / MASTER / W1–W2

1. **PO Review:** Phê duyệt gọn **6 quyết định `DEC-R4-01` → `DEC-R4-06`** trong [`PO-DECISIONS.md`](PO-DECISIONS.md) (đặc biệt Hướng A, font `Plus Jakarta Sans + Be Vietnam Pro` hoặc giữ `Inter + Roboto`, dải neo Navy, và Bento `2+3`).
2. **Đồng bộ R1–R3 (trên `#47`):** Ngay khi R1–R3 bàn giao, cập nhật nhanh bảng mapping asset/copy vào `PAGE-REDESIGN-MATRIX.md` và chốt phiên bản **Art Direction Approved**.
3. **Bàn giao W1/W2 (trên `#40`, `#42`, `#43`, `#46`):**
   - `UI-01` (W1): Áp dụng `DESIGN-SYSTEM-DELTA.md`, `INTERACTION-SPECIFICATION.md` & `RESPONSIVE-DESIGN-SPEC.md` cho foundation (`brand-colors.css`, `brand-type.css`, `sprint-navigation.css`, `hero-media.css`, `motion.css`, `PageMasthead`).
   - `UI-02..05` (W2): Triển khai theo `PAGE-REDESIGN-MATRIX.md` sau khi `UI-06` xác nhận `FOUNDATION_READY`.
   - CMS Track (`#46`): Dùng chung Design Tokens Hướng A để nâng cấp `/admin-demo/` không xung đột đường dẫn với Public.
   - `UI-07` (W4): Dùng `FLAGSHIP-SCORECARD.md` để chấm Before/After độc lập trên Preview trước khi PO duyệt phát hành.
