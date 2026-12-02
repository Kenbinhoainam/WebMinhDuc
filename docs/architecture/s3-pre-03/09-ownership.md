# 09 — Multi-Agent Ownership Matrix (`S3-PRE-03`)

**Status:** `CANDIDATE` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

## 1. Ghi nhận thực thi S3-PRE-03 (trung thực)

| Vai trò | Thực hiện bởi | Quyền ghi |
|---|---|---|
| Integrator / Git writer duy nhất | Agent chạy trong Antigravity (model Claude Opus 5.5), hành động theo receipt Mode A của #62 (`docs/s3-pre-03-readiness`, worktree alias `s3-pre-03`) | 12 file được phép dưới `docs/architecture/s3-pre-03/` |
| Backend/repo/conventions reviewer | Subagent `arch-auditor` read-only (cùng runtime) — 29 finding `ARCH-R-*` | Không |
| Data/API/flows reviewer | Subagent `arch-auditor` read-only — 35 finding `F-*` + đặc tả F01 | Không |
| Frontend/security/ops reviewer | Subagent `arch-auditor` read-only — 43 finding `PUB/PRV/CMS/DS/SEC/TST/OPS/GOV-*` | Không |
| QA độc lập gói tài liệu | Subagent read-only sau khi viết xong (kết quả ở [10](./10-readiness.md) §4) | Không |

Reviewer chạy cùng họ model với integrator (không có điều phối cross-vendor trong runtime này); độc lập ngữ cảnh, không quyền ghi. Xác minh phiên bản thực hiện trực tiếp bằng truy vấn registry, không dựa vào reviewer.

## 2. Vai trò triển khai P0/P1 (khuyến nghị)

| Agent ID | Vai trò | Model khuyến nghị | Task |
|---|---|---|---|
| `INT` | Integrator, merge vào nhánh tích hợp, CI, checkpoint | Codex Principal hoặc Claude Opus | P0-01, P0-11, tích hợp mỗi wave |
| `CON` | Contract owner | Claude Opus / Codex | P0-07, P0-08 |
| `BE-A` | Backend (nền + leads) | Codex / Claude Opus | P0-04, P0-05, P1-02, P1-06 |
| `BE-B` | Backend (kiến trúc + identity) | Codex / Claude Opus | P0-12, P1-04 |
| `FE-A` | Public web | Claude Sonnet / Gemini Pro | P0-02, P1-03 |
| `FE-B` | CMS | Claude Sonnet / Gemini Pro | P0-03, P1-05, P1-07 |
| `UX` | UI/UX design + Live golden | Gemini Pro / Claude Sonnet | P0-06, P1-01 |
| `OPS` | DevOps | Codex / Gemini Pro | P0-09, P1-09 |
| `QA` | QA độc lập (không là tác giả code được kiểm) | Claude Sonnet / Gemini Pro | P0-10, P1-08 |

Tối đa 5 writer song song trong một đợt; mỗi agent một worktree/branch `feat/<task-id>-<slug>`.

## 3. Ma trận path → owner (một writer mỗi path)

| Path (repo production) | P0 owner | P1 owner |
|---|---|---|
| `/package.json`, `/pnpm-workspace.yaml`, `/pnpm-lock.yaml`, `/tsconfig.base.json`, `/eslint.config.js`, `/.node-version`, `/AGENTS.md`, `/README.md`, `/.gitleaks.toml`, `/.prettier*`, `/.editorconfig`, `/.git*` | INT (P0-01) | INT (thay đổi qua yêu cầu) |
| `/eslint/boundaries.js` | BE-B (P0-12) | INT |
| `/vitest.workspace.ts` | QA (P0-10) | QA |
| `apps/public-web/**` (trừ dưới) | FE-A (P0-02) | FE-A (P1-03, chỉ path trong 08 §5) |
| `apps/public-web/src/styles/live/**` | UX (P0-06) | UX |
| `apps/public-web/src/i18n/**` | FE-A | FE-A (nhãn từ UX) |
| `apps/cms/**` (trừ dưới; P0-03 đăng ký sẵn route `/login`, `/leads/*`) | FE-B (P0-03) | FE-B (P1-05 `features/auth/**`, P1-07 `features/leads/**`) |
| `apps/cms/src/styles/live/**` | UX (P0-06) | UX |
| `apps/backend/**` (pom — đã chứa đủ dependency P0+P1, app, shared, `application*.yml`, README) | BE-A (P0-04) | INT duyệt yêu cầu thay đổi |
| `apps/backend/src/main/resources/db/migration/V*__audit_*`, `…/audit/**` (gồm `package-info.java`), `db/seed-dev/README` | BE-A (P0-05) | BE-A |
| `…/db/migration/V*__identity_*`, `…/identity/**`, `db/seed-dev/V*__identity_*`, `apps/backend/docs/bootstrap-admin.md` | — | BE-B (P1-04) |
| `…/db/migration/V*__leads_*`, `…/leads/**` (trừ `internal/web/cms`, `internal/application/inbox`), `db/seed-dev/V*__leads_*` | — | BE-A (P1-02) |
| `…/leads/internal/web/cms/**`, `…/leads/internal/application/inbox/**` | — | BE-A (P1-06, sau P1-02) |
| `apps/backend/src/test/java/com/minhduc/web/architecture/**` | BE-B (P0-12) | BE-B |
| `apps/backend/src/test/java/com/minhduc/web/support/**` | QA (P0-10) | QA |
| `apps/backend/src/test/java/com/minhduc/web/contract/**` | QA (P0-10 harness) | QA (P1-08 mở rộng) |
| `apps/backend/Dockerfile`, `apps/public-web/Dockerfile`, `/.dockerignore`, `infra/**` (gồm `infra/caddy/Dockerfile` đóng gói CMS) | OPS (P0-09) | OPS (P1-09) |
| `contracts/**` | CON (P0-07) | CON (mọi thay đổi contract đi qua CON) |
| `packages/api-client/**`, `packages/form-validation/**` | CON (P0-08) | CON |
| `packages/design-tokens/**` | UX (P0-06) | UX |
| `tests/e2e/baseline-live/**` | UX (P0-06) | UX |
| `tests/e2e/**` (trừ baseline) | QA (P0-10) | QA (P1-08) |
| `.github/**` | INT (P0-11) | OPS (P1-09 chỉ `deploy-preview.yml`) |
| `docs/design/p1/**` | — | UX (P1-01) |
| `docs/qa/p1/**` | — | QA (P1-08) |

## 4. Quy tắc phối hợp

1. Writer receipt (comment Issue) ghi task ID, base SHA, allowed paths **trước** khi ghi; checkpoint v1 sau push.
2. Cần sửa file của owner khác → mở comment/sub-issue cho owner; không tự sửa. Ngoại lệ duy nhất: `pnpm-lock.yaml` — mỗi task thêm dependency qua `pnpm --filter <pkg> add` trong PR riêng, INT giải quyết xung đột lockfile khi tích hợp (không sửa tay).
3. Thay đổi contract: PR của CON trước (hoặc cùng PR có CON approve); agent tiêu thụ rebase sau khi merge vào nhánh tích hợp.
4. Migration: chỉ owner module tạo file `V{ts}__<module>_*.sql`; CI chặn trùng version.
5. Mỗi PR chạy `scope-and-changes` (diff ⊆ allowed paths) — vi phạm là FAIL.
6. QA không sửa code app; lỗi gửi về owner kèm bước tái hiện.
