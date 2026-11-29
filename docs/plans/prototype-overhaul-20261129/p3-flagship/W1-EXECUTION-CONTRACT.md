# Wave W1 Execution Contract (`READY_FOR_W1_CODE_DISPATCH`)

- **Parent Tracker:** [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40)
- **Integrations / Core Owner:** `UI-06` ([Issue #43](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43))
- **Wave W1 Active Code Writer:** `UI-01` ([Issue #42](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42))
- **UI-01 Sole-Writer Receipt:** [Issue #42#issuecomment-7257433121](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42#issuecomment-7257433121)
- **Wave W2 Workers (`UI-02`, `UI-03`, `UI-04`, `UI-05`):** **HOLD — CHƯA DISPATCH** cho đến khi UI-06 xác nhận cổng `FOUNDATION_READY`.

## 1. Stage-Start Baseline, Branch & Worktree Contract

| Field | Locked Value |
|---|---|
| Repository | `Kenbinhoainam/WebMinhDuc` |
| Locked Stage-Start Code SHA | `7c02dbb4a60d8b1557a82680e183cdb52b43526f` |
| CMS Integration Remote HEAD (reference) | `555dc6184a8632aae49e881c04378362e5e78f2b` (docs-only +1: `H2-RETEST-HANDOFF.md`) |
| UI-01 Branch | `feat/w1-ui01-design-header-hero` (branched from `7c02dbb4a60d8b1557a82680e183cdb52b43526f`) |
| UI-01 Worktree Alias | `w1-ui01-foundation` |
| UI-01 Draft PR Target | `feat/cms-final-integration` (Draft PR, `Refs #40, Refs #42`; không merge vào `prototype`) |
| UI-07 Baseline Prep Worktree (optional, read-only) | `w1-ui07-baseline-ro` (detached/read-only tại `7c02dbb4a60d8b1557a82680e183cdb52b43526f`) |

## 2. Sole-Writer Ownership Matrix for Wave W1

Theo [`FILE-OWNERSHIP-MATRIX.csv`](FILE-OWNERSHIP-MATRIX.csv) (đã xác minh 100% đường dẫn tồn tại trên `7c02dbb4`):

### 2.1. UI-01 (`SOLE` — 8 files)
1. `src/sprint-navigation.css`
2. `src/hero-media.css`
3. `src/brand-colors.css`
4. `src/brand-type.css`
5. `src/Header.tsx`
6. `src/home-video-gallery.css`
7. `src/editorial-reference.css`
8. `src/info.css`

### 2.2. Strict Boundaries & Escalation Rules
- **1 writer / 1 file:** Không có agent nào khác được phép ghi vào 8 tệp trên trong W1.
- **UI-01 không được sửa:**
  - `src/HomeHero.tsx`, `src/motion.tsx` (`READ_GUARD` — giữ nguyên lifecycle Hero, `RevealFrame`, `:focus-within`, `reduced-motion`).
  - `src/i18n-catalogs/*`, `src/i18n-generated/*` (`UI-06 SOLE_SHARED` — UI-01 chỉ gửi key delta cho UI-06 nếu cần key mới cho drawer title `"Khám phá Minh Đức Vina"`).
  - `src/cms-*`, `src/admin-demo/*`, `src/seo/*`, `src/App.tsx`, `src/navigation.ts`, `tests/*` (`READ_GUARD` / `SOLE_SHARED`).
- Nếu UI-01 phát hiện bắt buộc phải chạm tệp ngoài allowlist, dừng sửa tệp đó và mở yêu cầu kèm AC + diff đề xuất trên [Issue #43](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43) để `UI-06` cấp receipt chuyển quyền hoặc xử lý ở W3.

## 3. UI-01 Deliverables & `FOUNDATION_READY` Exit Gate

Để `UI-06` nghiệm thu cổng `FOUNDATION_READY` và mở khóa Wave W2 (`UI-02/03/04/05`), `UI-01` phải bàn giao trên Draft PR của `feat/w1-ui01-design-header-hero`:
1. **AC Coverage:** `AC-PUB-01..04`, phần Header của `AC-PUB-21` (nav 7 nhóm / 14 mục con, Escape focus) & `AC-PUB-23` (drawer title `"Khám phá Minh Đức Vina"`), và motion tokens `T1–T4` (`<= 320ms`) của `AC-PUB-25`.
   - `OPT-01A`: pill `104×60` nền `alpha >= 0.90`, ghép 2 lớp gradient trên cùng `.hero-brand-finish::after`, contrast `>= 4.5:1`, ngưỡng cuộn `120px`, bỏ pill khi scrolled.
   - Hình học `>= 1440px`: `.desktop-subnav` bottom `<= 324px`, `align-content: start` + `padding-top: clamp(324px, 37svh, 360px)`, `.hero-finish-logo` top `>= 333px` tại `1440×900`, cả 2 CTA nằm trong fold.
   - Giữ nền navy đặc 16:9 v16 khi play, hàng mobile `72/80px`, SearchPanel published, không bật lại hiệu ứng đang OFF.
2. **Required Automated & Browser Checks (trên exact HEAD SHA):**
   - `npm run build` (exit 0)
   - `npm run test:header`, `npm run test:hero`, `npm run test:motion`, `npm run test:hydration` (exit 0)
   - Bằng chứng ảnh + đo rect/contrast tại `320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, zoom `200%`, `prefers-reduced-motion: reduce`, và trạng thái video error.
3. **Relay & Hygiene:** `git diff --check` sạch, `git diff --name-only 7c02dbb4..HEAD` khớp đúng allowlist 8 tệp, remote SHA read-back, Draft PR `Refs #40, Refs #42`, và Agent Relay v1 checkpoint `W1 · FOUNDATION_READY` trên `#40` & `#42`.

## 4. Next Owner & Dispatch Prompt

- **Next Owner:** `UI-01` (kích hoạt bởi `MASTER`).
- **Next Prompt:** [`docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-01-DESIGN-HEADER-HERO.md`](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-01-DESIGN-HEADER-HERO.md)
- **Work Item & Receipt to Pass to UI-01:** [Issue #42](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42) · [Receipt #42#issuecomment-7257433121](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42#issuecomment-7257433121)
- **Parallel Read-Only Option (MASTER discretion):** Giao `UI-07` chạy chuẩn bị baseline evidence ở chế độ read-only từ `7c02dbb4a60d8b1557a82680e183cdb52b43526f` bằng prompt [`UI-07-INDEPENDENT-QA.md`](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-07-INDEPENDENT-QA.md).
- **W2 Hold:** Không tạo work item/receipt và không dispatch `UI-02/03/04/05` trước khi `UI-06` chốt `FOUNDATION_READY` trên `#40`.

## 5. Preview-First Gate cho Wave W1 (PO Decision — 29/11/2026)

- **Bản Preview đầu tiên (baseline `7c02dbb4a60d8b1557a82680e183cdb52b43526f`):** Tích hợp đủ Public Prototype + CMS v1.0.1; chỉ publish sau khi PO cấu hình nền tảng Preview (xem `docs/operations/preview-first-policy.md` & `.github/workflows/preview-deploy.yml`).
- **Bàn giao W1 (`UI-01` -> `UI-06`):** Sau khi `UI-01` đạt `FOUNDATION_READY` và tích hợp đạt CI gate, bản tích hợp W1 phải được cập nhật lên Preview Website (hoặc ghi rõ `BLOCKED_PREVIEW_CREDENTIALS` nếu nền tảng Preview chưa được cấu hình) để PO trải nghiệm trước khi phát hành. Tuyệt đối không thay đổi `prototype` hay `gh-pages` đang phục vụ Live.
