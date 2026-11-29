# Implementation Readiness — Runtime, Toolchain, CI & UI-07 Prep

- **Verified by:** `UI-06 (Core Integrator)` on `2026-11-29`
- **Target Code Baseline:** `7c02dbb4a60d8b1557a82680e183cdb52b43526f`
- **Verdict:** **`READY_FOR_W1_CODE_DISPATCH`**

## 1. Local Execution Environment Verification

| Capability | Verified Version / Probe Result | Status |
|---|---|---|
| Git | `git version 2.56.1` · full remote fetch configured (`+refs/heads/*:refs/remotes/origin/*`) | `PASS` |
| Node.js | `v22.23.5` (khớp Node 22 trên GitHub Actions runner H2) | `PASS` |
| npm | `12.2.2` | `PASS` |
| Python | `Python 3.12.16` | `PASS` |
| Headless Browser / Playwright | `playwright.sync_api` Chromium `159.0.8154.6` launch & close verified (`/opt/ms-playwright/chromium-1255/chrome-linux64/chrome`, `/usr/bin/google-chrome`) | `PASS` |
| GitHub CLI & Push Access | `gh auth status` authenticated (`Kenbinhoainam`), `viewerPermission: ADMIN`, HTTPS git credential helper active | `PASS` |
| GitHub Actions CI | Workflow `CMS integration QA (pinned source)` trên `ci/cms-integration-d19556ae` — [Run #46245244759](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46245244759) PASS 100% trên `7c02dbb4` | `PASS` |
| Evidence Capture | Có khả năng chạy `npm ci`, `npm run build`, preview loopback, Playwright screenshots/geometry/contrast/network traces và `scripts/governance/check-relay.py` | `PASS` |

## 2. Code Path & Ownership Pre-Flight on `7c02dbb4`

- **UI-01 allowlist (8/8 tệp tồn tại trên `7c02dbb4`):** `src/sprint-navigation.css`, `src/hero-media.css`, `src/brand-colors.css`, `src/brand-type.css`, `src/Header.tsx`, `src/home-video-gallery.css`, `src/editorial-reference.css`, `src/info.css` — `missing: []`.
- **UI-06 `SOLE_SHARED` allowlist (22/22 tệp tồn tại trên `7c02dbb4`):** `src/pages/info/data.ts`, `src/shared.tsx`, `src/jobs-data.ts`, `src/education-data.ts`, `src/seo/metadata.ts`, 11 tệp `src/i18n-catalogs/*.json`, 4 tệp `src/i18n-generated/*.json`, `tests/reviewer-locales.mjs`, `tests/v14-forms-demo.mjs` — `missing: []`.
- **Ứng dụng trong bước bootstrap:** Không chạy `npm ci` / `npm run build` sửa tệp trên nhánh docs-only này; mọi lệnh build/test code sẽ chạy trên checkout sạch tách từ `7c02dbb4` khi W1 bắt đầu.

## 3. UI-07 Read-Only Baseline Evidence Preparation

Khi MASTER giao việc chuẩn bị baseline cho `UI-07` (song song W1, **chế độ chỉ đọc mã nguồn**):
- **Checkout source (read-only):** `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (worktree riêng, không sửa bất kỳ tệp nào trong `src/`, `tests/`, `scripts/`).
- **Evidence output path (duy nhất được phép ghi cho UI-07 theo `FILE-OWNERSHIP-MATRIX.csv`):** `docs/plans/prototype-overhaul-20261129/p3-flagship/evidence/UI-07/`.
- **Mục tiêu chuẩn bị trước W4:**
  1. Dựng fixture dữ liệu DEMO (0 PII) và ma trận viewport (`320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, zoom `200%`) + 5 locale (`vi`, `en`, `zh`, `ko`, `ja`).
  2. Chụp ảnh nền ("Before" baseline) tại `7c02dbb4` cho các ca A/B của `AC-PUB-01..25` (Header/Hero playing & ended, Services bảng/card, Jobs/Saved/Home, Education F06 closed, About/Contact masthead, 404).
  3. Giữ nguyên phân tách thẩm quyền: `UI-07` không tự sửa app; mọi kết quả trước/sau ghi rõ exact SHA, toolchain thực tế, và giới hạn thiết bị chưa đo (physical iOS/Android, Safari thật, screen reader, CWV thực địa).

## 4. Known Non-Blocking Limitations

- Physical iOS/Android, Safari thật, screen reader thật và CWV thực địa chưa có trong môi trường headless Linux; phải tiếp tục khai báo trung thực là `NOT_RUN` theo từng ca ở W1–W4.
- Branch protection và repo PRIVATE cho tài liệu restricted (`#6`) thuộc quyền Admin/PO riêng, không cản W1 prototype dùng dữ liệu DEMO công khai.
