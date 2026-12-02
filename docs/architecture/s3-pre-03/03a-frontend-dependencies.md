# 03a — Verified Frontend, Runtime & Tooling Dependency Matrix (`S3-PRE-03`)

**Status:** `CANDIDATE — PENDING PO APPROVAL` · **Verified:** `2026-12-02` (Asia/Bangkok) · **Review base:** `docs/s3-pre-02-system-architecture@6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

Tài liệu này **thay thế phần frontend/runtime** của [16-dependency-decision-matrix.md](../s3-pre-02/16-dependency-decision-matrix.md) khi PO duyệt. Mọi phiên bản dưới đây được kiểm tra trực tiếp ngày `2026-12-02` qua npm registry (`registry.npmjs.org`, trường `dist-tags`, `time`, `engines`, `peerDependencies`), `nodejs.org/dist/index.json`, endoflife.date API, Docker Hub tag API và GitHub Advisory Database (`api.github.com/advisories`). Không có phiên bản nào được nhận lại từ S3-PRE-02 mà không kiểm tra lại.

## 1. Phân loại trạng thái

| Nhãn | Ý nghĩa |
|---|---|
| `STABLE` | Bản phát hành `latest` chính thức, không phải pre-release |
| `LTS` | Dòng hỗ trợ dài hạn có lịch EOL công bố |
| `PREVIEW` | `rc`, `beta`, `next`, canary, `0.x` chưa cam kết API |
| `DEPRECATED` | Không còn khuyến nghị / placeholder / không bảo trì |
| `INCOMPATIBLE` | Xung đột `engines`/`peerDependencies` đã đo được với baseline |
| `UNVERIFIED` | Chưa có bằng chứng tương thích đủ; phải chứng minh bằng smoke test ở P0 |

## 2. Chính sách supply-chain bắt buộc (mới — finding `S3R-DEP-03`)

1. **Exact pin** trong mọi `package.json` (không `^`/`~`), `pnpm-lock.yaml` commit bắt buộc, `pnpm install --frozen-lockfile` trong CI.
2. **Release cooldown 7 ngày:** `pnpm-workspace.yaml` đặt `minimumReleaseAge: 10080` (phút). Ngoại lệ duy nhất: bản vá bảo mật có GHSA tham chiếu, ghi lý do trong PR.
3. **Security floor** (không được pin thấp hơn — do advisory đã công bố):

| Package | Floor | Lý do (GHSA) |
|---|---|---|
| `astro` | `>= 7.4.7` | `GHSA-r3h5-4585-7x3w` (medium, image endpoint đọc file sibling), `GHSA-mh32-jxcr-mh9f` (≤7.4.4), `GHSA-26w7-cxv4-gfx2` (**critical** RCE qua tối ưu ảnh AVIF, <7.2.8) |
| `@astrojs/node` | `>= 11.1.12` | `GHSA-r3h5-4585-7x3w` (≤11.1.11), `GHSA-qh8j-hqjv-7m4x` (high, Host header port làm crash adapter, ≤11.1.2) |
| `react-router` | `>= 7.18.5` | 5 advisory công bố `2026-12-01` (`GHSA-x8j4-g9rr-8j87`, `GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj` high) |
| `vite` | `>= 8.3.3` | `GHSA-9jrq-w75r-8gcw`, `GHSA-rq7h-c2jc-7f22`, `GHSA-vfpm-58rq-9qcg` |

4. **Không chạy image optimization runtime của Astro** trên server công khai (lịch sử RCE AVIF): ảnh editorial được tối ưu ở build/CMS upload pipeline; Astro dùng `image.service: passthrough` hoặc chỉ `<img>` với `srcset` đã sinh sẵn. Xem [04-refined-blueprint.md](./04-refined-blueprint.md) §5.
5. **Tên package giả mạo:** không cài `oasdiff` từ npm (tên là *"Reserved name placeholder"*); dùng binary/Docker chính thức `oasdiff/oasdiff` (`v1.41.0`, GitHub release `2026-11-25`).
6. `pnpm audit --audit-level=high` + Dependabot/Renovate (chỉ patch/minor tự động, major cần ADR).

## 3. Matrix A — Runtimes & monorepo tooling

| Component | S3-PRE-02 pin | Verified `2026-12-02` | Status | Decision | Evidence / note |
|---|---|---|---|---|---|
| **Node.js** | `24.22.3` "Active LTS" | `24.22.3` tồn tại (security release `2026-11-10`), nhưng đã có `24.23.0` (`2026-11-30`). **Node 24 chuyển sang Maintenance LTS từ `2026-10-20`** (EOL `2028-04-30`). **Node 26 "Lithium" là Active LTS từ `2026-10-28`**, latest `26.14.0`, EOL `2029-04-30` | 24: `LTS (maintenance)` · 26: `LTS (active)` | **ADOPT Node `26.x` LTS**, pin chính xác `.node-version` = `26.14.0` (cùng giá trị với tag Docker; nâng cấp patch cập nhật cả hai trong một PR); fallback `24.23.0` chỉ khi smoke test P0 thất bại và ghi ADR | `nodejs.org/dist/index.json`; endoflife.date `nodejs`. `engines`: astro `>=22.23.4`, vite `^20.19.0 \|\| >=22.12.0`, vitest `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` → 26 hợp lệ. Image `node:26.14.0-alpine` có trên Docker Hub |
| **pnpm** | `12.25.1` | `12.25.1` (`2026-11-29`) STABLE; `12.26.0` phát hành `2026-12-02` (trong cooldown). pnpm 12 là dòng major mới (viết lại) — dùng cooldown | `STABLE` | **ADOPT `12.25.1`**: khai báo `packageManager: "pnpm@12.25.1"`, cài bằng `npm i -g pnpm@12.25.1` trong Dockerfile/CI (**Node ≥ 25 không còn bundle Corepack**) | engines `node >=18` |
| **TypeScript** | `6.0.3` (defer 7) | `latest = 7.0.2`; `6.0.3` (`2026-04-16`) là bản 6.x cuối | 7.0.2: `INCOMPATIBLE` · 6.0.3: `STABLE` | **ADOPT `6.0.3`**, REJECT `7.x` đến khi toolchain hỗ trợ | Đo được: `typescript-eslint@8.74.0` peer `>=4.8.4 <6.1.0`; `@astrojs/check@0.9.12` peer `^5.0.0 \|\| ^6.0.0`; `openapi-typescript@7.13.0` peer `^5.x` (**lệch với 6.0.3** → khai báo `pnpm.peerDependencyRules.allowedVersions: {"openapi-typescript>typescript": "6"}` và chứng minh bằng codegen test ở P0) |
| Monorepo orchestrator | none (Turborepo/Nx rejected) | — | — | **Giữ quyết định**: chỉ `pnpm -r`/`--filter` | Đúng quy mô 2 app JS |

## 4. Matrix B — Public Website (`apps/public-web`)

| Package | S3-PRE-02 | Verified | Status | Decision | Note |
|---|---|---|---|---|---|
| `astro` | `7.4.14` | `7.4.14` publish `2026-12-01T18:53Z` (trong cooldown); `7.4.13` `2026-11-18` | `STABLE` | **ADOPT `7.4.x ≥ 7.4.7`**; bootstrap dùng bản mới nhất đã qua cooldown (hiện `7.4.13`) | deps `vite ^8.4.0`; engines `node >=22.23.4` |
| `@astrojs/node` | `11.1.15` | `11.1.15` (`2026-12-01`), peer `astro ^7.2.1` | `STABLE` | **ADOPT `11.1.x ≥ 11.1.12`**, mode `standalone` | Duy nhất adapter cho mọi môi trường (xem `S3R-ARC-05`) |
| `@astrojs/cloudflare` | `14.4.10` CONDITIONAL (Preview) | `14.4.10`, peer `wrangler ^4.125.0` | `STABLE` | **REJECT cho production track** | Hai adapter = hai runtime + `PreviewSeedDataProvider` giả lập dữ liệu; preview production-track chạy cùng image Node trên staging. Track A prototype giữ nguyên hạ tầng Cloudflare hiện có |
| `@astrojs/react` | `7.1.9` | `7.1.9` (`2026-11-13`); peer react `^17.0.2 \|\| ^18 \|\| ^19`; optional peer `oxc-transform-react >=0.145 <0.157` | `STABLE` | **ADOPT** chỉ cho F01–F06/Jobs filter/SavedJobs islands | |
| `@astrojs/sitemap` | `3.7.7` | `3.7.7` | `STABLE` | **DEFER tới P2** | P1 chỉ có 2 route |
| `@astrojs/check` | — | `0.9.12` (`2026-10-21`), `0.x` | `PREVIEW` (0.x, official) | **ADOPT** cho `astro check` trong CI | peer TS `^5 \|\| ^6` |
| `react`, `react-dom` | `19.3.1` | `19.3.1` (`2026-10-14`) | `STABLE` | **ADOPT**, một version toàn workspace | 0 advisory cho `19.3.1` |
| `@types/react` | — | `19.3.3` | `STABLE` | ADOPT | |
| `openapi-fetch` | `0.17.0` | `0.17.0` (`2026-02-11`), `0.x` | `PREVIEW` (0.x, low release cadence) | **ADOPT** (zero-dep, ~2 KB) — wrap trong `packages/api-client` để thay thế được | |
| `zod` | `4.6.7` | `4.6.7` | `STABLE` | **ADOPT** trong `packages/form-validation` | Public island import schema F01 riêng lẻ (tree-shaken) |
| CSS | Native custom properties | — | — | **ADOPT**; REJECT Tailwind ở public | Giữ Live baseline |

## 5. Matrix C — CMS (`apps/cms`)

| Package | S3-PRE-02 | Verified | Status | Decision | Wave |
|---|---|---|---|---|---|
| `vite` | `8.4.1` | `8.4.1` publish `2026-12-02T03:26Z` (**cùng ngày review**); `8.4.0` `2026-11-26` | `STABLE` | **ADOPT `8.4.x ≥ 8.3.3`** qua cooldown (hiện `8.4.0`) | P0 |
| `@vitejs/plugin-react` | — | `6.3.1` publish `2026-12-02T07:43Z`; peer `vite ^8.0.0` | `STABLE` | ADOPT bản 6.x mới nhất đã qua cooldown | P0 |
| `react-router-dom` | `7.18.7` | `7.18.7` (`2026-11-24`) — v7 `react-router-dom` chỉ là re-export | `STABLE` | **ADOPT `react-router@7.18.7`** (import trực tiếp `react-router`), REJECT 8.x (major mới `8.5.3`) | P0 |
| `@tanstack/react-query` | `5.108.4` | `5.108.4` | `STABLE` | ADOPT | P1 |
| `react-hook-form` + `@hookform/resolvers` | `7.92.0` + `7.0.10` | `7.92.0`, `7.0.10` (`2026-11-30`) | `STABLE` | **DEFER tới P2** (P1 chỉ có login + đổi trạng thái — form native + zod đủ) | P2 |
| `radix-ui` | `1.8.1` | `1.8.1` | `STABLE` | ADOPT (Dialog, DropdownMenu, Tabs khi cần) | P1 |
| `@tanstack/react-table` | `9.3.1` | `9.3.1` | `STABLE` | **DEFER tới P3** (inbox P1 = bảng HTML semantic + phân trang server) | P3 |
| `@tiptap/react` | `3.35.1` | `3.35.1` | `STABLE` | DEFER tới P2, lazy chunk only | P2 |
| `sonner` | `2.0.8` | `2.0.8` (`2026-08-09`) | `STABLE` | ADOPT | P1 |
| `lucide-react` | `1.85.0` | latest `1.86.0` (`2026-12-02`) | `STABLE` | ADOPT `1.85.0` (qua cooldown) | P1 |
| `zustand`, Redux Toolkit, Tailwind | DEFER/REJECT | — | — | Giữ nguyên | — |

## 6. Matrix D — Test, lint, contract tooling (Node side)

| Package | Verified | Status | Decision | Note |
|---|---|---|---|---|
| `vitest` + `@vitest/coverage-v8` | `5.1.2` | `STABLE` | ADOPT | peer vite `^6.4 \|\| ^7 \|\| ^8` |
| `@testing-library/react` | `16.3.3` | `STABLE` | ADOPT | |
| `jsdom` | `31.0.1` | `STABLE` | ADOPT | |
| `@playwright/test` | `1.65.2` (`2026-12-01`) | `STABLE` | ADOPT | Browsers cài bằng `playwright install --with-deps` trong CI image |
| `@axe-core/playwright` | `4.14.1` | `STABLE` (MPL-2.0, dev only) | ADOPT | |
| `eslint` | `10.16.0` | `STABLE` | ADOPT | flat config |
| `typescript-eslint` | `8.74.0` | `STABLE` | ADOPT | yêu cầu TS `<6.1.0` |
| `eslint-plugin-astro` | `3.2.3` | `STABLE` | ADOPT | |
| `eslint-plugin-boundaries` | `7.4.5` | `STABLE` | **DEFER** — `no-restricted-imports` + dependency khai báo (pnpm strict) đủ cho 3 package | |
| `prettier` (+ `prettier-plugin-astro`) | `3.10.1` (+ `1.1.2`) | `STABLE` | ADOPT | |
| `stylelint` | `18.1.0` | `STABLE` | **DEFER** — ratchet "không hex mới ngoài `styles/live/**`" làm bằng script grep trong CI (P2) + visual regression | |
| `openapi-typescript` | `7.13.0` (`2026-02-11`) | `STABLE` (peer TS `^5.x`) | ADOPT kèm peer rule | Codegen test ở P0 là bằng chứng bắt buộc |
| `@stoplight/spectral-cli` | `6.17.1` | `STABLE` | ADOPT (một linter duy nhất; không thêm Redocly) | |
| `oasdiff` | `v1.41.0` (GitHub/Docker `oasdiff/oasdiff`) | `STABLE` | ADOPT cho breaking-change + contract conformance | **Không** dùng npm `oasdiff` |
| `msw` | `3.0.8` | `STABLE` | DEFER (dev dùng backend thật qua Compose) | |
| Storybook | — | — | DEFER (giữ quyết định S3-PRE-02) | |

## 7. Matrix E — Container images (pin bằng digest khi bootstrap)

| Image | Verified tag | Decision |
|---|---|---|
| `node:26.14.0-alpine` | có (`2026-12-01`) | Build + runtime `public-web`; tag luôn bằng giá trị `.node-version` (đổi cả hai trong cùng PR) |
| `caddy:2.11.9-alpine` | Caddy latest `v2.11.9` (`2026-11-05`) | Reverse proxy (staging/live). **Core Caddy không có rate limit** — không dựa vào Caddy cho rate limit (xem `S3R-SEC-03`) |
| `postgres:18.7-alpine` | có (`2026-11-21`) | Local + Testcontainers + staging |
| `eclipse-temurin:25-jre-alpine` | có (`2026-11-20`) | Runtime backend (xem [03b](./03b-backend-dependencies.md)) |
| `clamav/clamav:stable` | có | DEFER tới P4 |

## 8. Acceptance criteria cho baseline này (kiểm ở P0-01/P0-11)

- `node --version` = pin trong `.node-version`; `pnpm --version` = `12.25.1`; CI fail nếu lệch.
- `pnpm install --frozen-lockfile` không có peer warning ngoài rule `openapi-typescript>typescript` đã khai báo.
- `pnpm -r typecheck` (TS `6.0.3`), `astro check`, `eslint .` đều exit `0` trên skeleton.
- `pnpm audit --audit-level=high` exit `0`; script CI kiểm security floor §2.3.
- Lockfile không chứa `@astrojs/cloudflare`, `typescript@7`, `react-router@8`, `oasdiff` (npm).

## 9. References

- [16-dependency-decision-matrix.md](../s3-pre-02/16-dependency-decision-matrix.md) (superseded cho phần frontend khi duyệt)
- [03b-backend-dependencies.md](./03b-backend-dependencies.md) · [02-findings.md](./02-findings.md) · [05-adr-candidates.md](./05-adr-candidates.md)
