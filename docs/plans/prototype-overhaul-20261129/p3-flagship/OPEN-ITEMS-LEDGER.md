# Open Items Ledger & Final Closeout Record (`2026-11-29`)

- **Authority:** PO Addendum — GitHub Final Closeout & W1 Clean Baseline (`2026-11-29`).
- **Executed by:** `UI-06 (Core Integrator)` · **Parent Tracker:** [Issue #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40) · **PR:** [#44](https://github.com/Kenbinhoainam/WebMinhDuc/pull/44).
- **Classification Taxonomy:** `COMPLETE` · `SUPERSEDED` · `INTEGRATED` · `ACTIVE` · `BLOCKED` · `DEFERRED` · `RELEASE_GATE`.
- **Integrity Guarantees:** 0 application code changes · 0 branches deleted · 0 tags deleted · 0 force pushes · 0 merges into `prototype` or `gh-pages` · Closed ≠ Merged into default branch (all preserved remote branches & exact SHAs recorded below).

## 1. Before / After Closeout Summary

| Metric | Before Closeout | Closed (Verified) | Remaining Open |
|---|---|---|---|
| **Open Issues** | **16** (`#5, #6, #7, #8, #10, #13, #16, #22, #24, #25, #26, #27, #28, #40, #42, #43`) | **10** (`#5, #7, #10, #13, #22, #24, #25, #26, #27, #28`) | **6** (`#6, #8, #16, #40, #42, #43`) |
| **Open Pull Requests** | **28** (`#1–#4, #9, #11, #12, #14, #15, #17–#21, #23, #29–#39, #41, #44`) | **21** (`#1–#4, #9, #11, #12, #15, #18–#21, #23, #29, #31, #32, #34–#36, #38, #41`) | **7** (`#14, #17, #30, #33, #37, #39, #44`) |
| **Remote Branches Deleted** | — | **0** (all preserved) | All historical & baseline refs intact |

---

## 2. Issues Closeout Ledger (All 16 Issues)

### 2.1. Closed Issues (10)

| Issue | Classification | Close Reason & Verified Evidence | Successor |
|---|---|---|---|
| [#5](https://github.com/Kenbinhoainam/WebMinhDuc/issues/5) | `SUPERSEDED` | Governance baseline (PR `#4` @ `3ab94d63`) kế thừa vào `#9 -> #11 -> #14`; các hạng mục còn mở (merge default branch) đã gom vào `#8`. | `#8`, PR `#14` |
| [#7](https://github.com/Kenbinhoainam/WebMinhDuc/issues/7) | `SUPERSEDED` / `INTEGRATED` | S2 gaps trên PR `#3` đã thay thế và tích hợp trong `#12` (`848458ea`) -> `#19` (`0bee09bf`) -> `7c02dbb4` (H2 PASS, CI `#46245244759`). | `#40`, PR `#39` |
| [#10](https://github.com/Kenbinhoainam/WebMinhDuc/issues/10) | `COMPLETE` (Relay v1) | Agent Relay v1 (PR `#11` @ `31b94f4f`, CI `#46118968692`) đã tích hợp vào PR `#14` và vận hành thực tế (`check-relay.py --remote` PASS). Cổng merge + `BLOCKED_PROVIDER` pilot đã gom vào `#8`. | `#8`, PR `#14` |
| [#13](https://github.com/Kenbinhoainam/WebMinhDuc/issues/13) | `COMPLETE` | MDV2 P0 hoàn tất (`READY_FOR_UI_IMPLEMENTATION`, PR `#14` CI `#46120872723`); baseline code đã khóa ở `7c02dbb4`. | `#40`, `#8` |
| [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22) | `COMPLETE` / `INTEGRATED` | CMS Prototype v1.0.1 hoàn tất và đạt H2 Round 2 PASS độc lập (16/16 AC, 30/30 subcases, 5/5 demo trên `7c02dbb4`, PR `#39` @ `555dc618`). | `#40`, PR `#39` |
| [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24) | `COMPLETE` | Toàn bộ gói Prototype Overhaul (Groups A–H, H1, H1.5 R2, H2 R2, P3) hoàn tất. Trách nhiệm W1–W5 đã chuyển toàn bộ sang `#40`, `#42`, `#43` (0 công việc bị rơi). | `#40`, `#42`, `#43` |
| [#25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25) | `COMPLETE` / `INTEGRATED` | **CMS W1** (`#32` @ `c73dc130`) & D4–D5 integration (`#39` @ `555dc618`, tested `7c02dbb4`) hoàn tất; `FND-H2-01/02` đóng; H2 R2 PASS (`#25#issuecomment-7253668051`). | PR `#39`, `#40`, `#43` |
| [#26](https://github.com/Kenbinhoainam/WebMinhDuc/issues/26) | `COMPLETE` / `INTEGRATED` | CMS-E (`#35` @ `5caa68c5`) là ancestor của `7c02dbb4`; AC-CMS-02/03/04/06/07 PASS tại H2 R2 (`4a9d266b`). | PR `#39`, `#40` |
| [#27](https://github.com/Kenbinhoainam/WebMinhDuc/issues/27) | `COMPLETE` / `INTEGRATED` | CMS-F (`#38` @ `108d8563`) là ancestor của `7c02dbb4`; AC-CMS-05/11/15 PASS tại H2 R2 (`4a9d266b`). | PR `#39`, `#40` |
| [#28](https://github.com/Kenbinhoainam/WebMinhDuc/issues/28) | `COMPLETE` / `INTEGRATED` | CMS-G (`#36` @ `a66dea6a`) là ancestor của `7c02dbb4`; AC-CMS-08/09/10/15 PASS tại H2 R2 (`4a9d266b`). | PR `#39`, `#40` |

### 2.2. Remaining Open Issues (6 — Mandatory to Keep Open)

| Issue | Classification | Mandatory Reason to Keep Open |
|---|---|---|
| [#6](https://github.com/Kenbinhoainam/WebMinhDuc/issues/6) | `BLOCKED` | Chờ quyền Admin/PO thiết lập branch protection (`prototype`, `gh-pages`) và tạo repo PRIVATE cho tài liệu restricted (`BLOCKED_PRIVACY`). Không đánh dấu hoàn thành giả tạo; không chặn W1. |
| [#8](https://github.com/Kenbinhoainam/WebMinhDuc/issues/8) | `RELEASE_GATE` | **Unified Governance, Agent Relay & Release Gate Tracker** (gom các hạng mục còn mở từ `#5`, `#8`, `#10` gắn với PR `#14` + `BLOCKED_PROVIDER` pilot). Không chặn W1. |
| [#16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16) | `DEFERRED` | Production Tech Stack `KT01–KT06` (Spring Boot backend, PR `#17`), ngoài phạm vi prototype W1–W4. |
| [#40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40) | `ACTIVE` | **Primary Tracker** của Public Flagship Implementation (W1–W5). |
| [#42](https://github.com/Kenbinhoainam/WebMinhDuc/issues/42) | `ACTIVE` | **Public W1** — `UI-01` Foundation (giữ mở đến khi đạt `FOUNDATION_READY`, sau đó closeout ngay). |
| [#43](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43) | `ACTIVE` | `UI-06` Core Integration — giữ mở qua W1 Gate và W3 Integration Gate. |

---

## 3. Pull Requests Closeout Ledger (All 28 PRs)

### 3.1. Closed PRs (21 — All Remote Branches Preserved Intact)

| PR | Classification | Verified HEAD SHA | Preserved Remote Branch | Successor / Canonical Ref |
|---|---|---|---|---|
| [#1](https://github.com/Kenbinhoainam/WebMinhDuc/pull/1) | `SUPERSEDED` | `66191211358f3c3a645637b0c54a930e65f0662a` | `docs/master-sprint1-sdd-20261127` | PR `#37`, PR `#44` |
| [#2](https://github.com/Kenbinhoainam/WebMinhDuc/pull/2) | `SUPERSEDED` | `c8be7c846f91db278190fc8f8ca0fff6a95da0ec` | `sprint-2/customer-demo-acceptance-20261127` | PR `#39`, PR `#33` |
| [#3](https://github.com/Kenbinhoainam/WebMinhDuc/pull/3) | `SUPERSEDED` | `1300df840190ac0ecffa32e576f0c809887e9c64` | `feat/s2-ui-upgrade-sel-20261127-v1` | PR `#39` (via `#12`) |
| [#4](https://github.com/Kenbinhoainam/WebMinhDuc/pull/4) | `SUPERSEDED` | `3ab94d637db78f9f8d5849a48739c5fde42db10f` | `docs/mdv2-github-control-20261128` | PR `#14`, Issue `#8` |
| [#9](https://github.com/Kenbinhoainam/WebMinhDuc/pull/9) | `INTEGRATED` | `983c90e523d61da3a6eadb34d50dd1894dd2d639` | `chore/8-github-control-center` | PR `#14` (`is-ancestor` = True) |
| [#11](https://github.com/Kenbinhoainam/WebMinhDuc/pull/11) | `INTEGRATED` | `31b94f4f6997433d668c221913b3ba619a317330` | `chore/10-agent-relay` | PR `#14` (`is-ancestor` = True) |
| [#12](https://github.com/Kenbinhoainam/WebMinhDuc/pull/12) | `INTEGRATED` | `848458ea60900ceebaa8f131550cbf8d2417f1bc` | `feat/s2-reconcile-and-complete` | PR `#39` / `7c02dbb4` (`is-ancestor` = True) |
| [#15](https://github.com/Kenbinhoainam/WebMinhDuc/pull/15) | `COMPLETE` / `SUPERSEDED` | `0185c3face87833d456165ea9c6e4ec5b3b0f11c` | `docs/mdv2-p1-flagship-ui-audit` | PR `#37` (`dae72952`) |
| [#18](https://github.com/Kenbinhoainam/WebMinhDuc/pull/18) | `SUPERSEDED` | `89713bb25de5613983184193bf2782299ec870d2` | `docs/mdv2-p2-ui-sdd-v2-candidate` | PR `#37` (`dae72952`) |
| [#19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19) | `INTEGRATED` | `0bee09bfabafe5e6119906c05156f377eaa70133` | `feat/mdv2-r2-flagship-redesign` | PR `#39` / `7c02dbb4` (`is-ancestor` = True) |
| [#20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20) | `INTEGRATED` | `1ae65b1daad8471576551fa461e997f696bf4cbb` | `docs/mdv2-cms-demo-sdd-20261128` | PR `#44` (`is-ancestor` = True) |
| [#21](https://github.com/Kenbinhoainam/WebMinhDuc/pull/21) | `SUPERSEDED` | `3974b2d3a65b358ebb8616d522a713419578c281` | `docs/cms-master-review-20261129` | PR `#44` (carries `#20` & `#23`) |
| [#23](https://github.com/Kenbinhoainam/WebMinhDuc/pull/23) | `INTEGRATED` | `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` | `docs/cms-approved-plan-20261129` | PR `#44` (`is-ancestor` = True) |
| [#29](https://github.com/Kenbinhoainam/WebMinhDuc/pull/29) | `INTEGRATED` | `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` | `docs/prototype-overhaul-pack-20261129` | PR `#44` (`is-ancestor` = True) |
| [#31](https://github.com/Kenbinhoainam/WebMinhDuc/pull/31) | `COMPLETE` / `SUPERSEDED` | `f0e82782f8eae228087c3c04798e6bcf93d68546` | `docs/a-governance-overhaul-20261129` | PR `#44` (`OPEN-ITEMS-LEDGER.md`) |
| [#32](https://github.com/Kenbinhoainam/WebMinhDuc/pull/32) | `INTEGRATED` | `c73dc1301b7f39985c87e520fb50ac8c96dc56f1` | `feat/cms-demo-v1` (CMS W1) | PR `#39` / `7c02dbb4` (`is-ancestor` = True) |
| [#34](https://github.com/Kenbinhoainam/WebMinhDuc/pull/34) | `COMPLETE` / `SUPERSEDED` | `3f731f2f15a212cb7e0896f9d01f7d6c90f294bb` | `docs/cms-f-w1-readiness` | PR `#39`, PR `#33` |
| [#35](https://github.com/Kenbinhoainam/WebMinhDuc/pull/35) | `INTEGRATED` | `5caa68c5a97b0c0e2c38f1da2e64e55a495e49ae` | `feat/cms-e-editorial` | PR `#39` / `7c02dbb4` (`is-ancestor` = True) |
| [#36](https://github.com/Kenbinhoainam/WebMinhDuc/pull/36) | `INTEGRATED` | `a66dea6a34a56bae9ed8593a8537085d23a2e0b0` | `feat/cms-g-ai-mock` | PR `#39` / `7c02dbb4` (`is-ancestor` = True) |
| [#38](https://github.com/Kenbinhoainam/WebMinhDuc/pull/38) | `INTEGRATED` | `108d8563aabd086270adc091dedb9f2e888429bf` | `feat/cms-f-jobs-leads` | PR `#39` / `7c02dbb4` (`is-ancestor` = True) |
| [#41](https://github.com/Kenbinhoainam/WebMinhDuc/pull/41) | `INTEGRATED` | `eff34a4cf5dfb0a4c949830be00788d15046a0ee` | `docs/p3-flagship-implementation-20261129` | PR `#44` (`is-ancestor` = True) |

### 3.2. Remaining Open PRs (7 — Mandatory Unmerged Canonical / Independent Content)

| PR | Branch | HEAD SHA | Classification | Why It Must Stay Open |
|---|---|---|---|---|
| [#14](https://github.com/Kenbinhoainam/WebMinhDuc/pull/14) | `docs/13-baseline-readiness` | `3026a807` | `RELEASE_GATE` | Tip chuỗi Governance + Agent Relay (`#9 -> #11 -> #14`, CI PASS); chứa workflow & policy chưa merge default branch. |
| [#17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17) | `docs/kt-stack-selection-20261128` | `cf46bb48` | `DEFERRED` | Production Tech Stack ADR (`KT01–KT06` Spring Boot, gắn Issue `#16`). |
| [#30](https://github.com/Kenbinhoainam/WebMinhDuc/pull/30) | `docs/b-content-overhaul-20261129` | `ae3cf862` | `RELEASE_GATE` | Tài liệu độc lập Nhóm B (`COPY-CANDIDATE.md`, `CONTENT-DELTA.md`, `SOURCE-GAPS-FOR-PO.md`), đầu vào W2/W3. |
| [#33](https://github.com/Kenbinhoainam/WebMinhDuc/pull/33) | `docs/h-qa-r2-baseline-20261129` | `4a9d266b` | `RELEASE_GATE` | Bộ bằng chứng QA độc lập Nhóm H (74 tệp: H1, H1.5 R2 PASS 7/7, H2 R2 PASS 16/16 AC / 30/30 subcases). |
| [#37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) | `docs/c-public-sdd-overhaul-20261129` | `dae72952` | `RELEASE_GATE` | Tài liệu độc lập Public SDD hiệu lực (`P2-PUBLIC-SDD-CANDIDATE.md`, `PUBLIC-AC-CANDIDATE.md`, `PO-DECISIONS.md`). |
| [#39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) | `feat/cms-final-integration` | `555dc618` | `RELEASE_GATE` | **Canonical Locked Code Baseline** (`#12 -> #19 -> #32 -> #35/#36/#38 -> 7c02dbb4 -> 555dc618`), chưa merge default branch. |
| [#44](https://github.com/Kenbinhoainam/WebMinhDuc/pull/44) | `docs/w1-pre-code-closeout-20261129` | *(current HEAD)* | `ACTIVE` / `RELEASE_GATE` | **Canonical Consolidated Planning & Closeout Tip** (`#20 -> #23 -> #29 -> #41 -> #44`). |

---

## 4. Safe Merge Plan (When PO Authorizes Release / Default-Branch Consolidation)

> **Cảnh báo kích hoạt Deploy:** `prototype` hiện là nguồn cấu hình của GitHub Pages (`pages-build-deployment`, run `#46103834830`). **Mọi lệnh merge vào `prototype` — kể cả PR chỉ chứa tài liệu — sẽ tự động kích hoạt Pages build/deploy.** Do đó tuyệt đối không merge vào `prototype` khi chưa có quyết định PO/Admin riêng.

| Step | Source PR -> Staging Target | Conflict Risk | Required CI / Verification | Rollback Plan |
|---|---|---|---|---|
| 1 | Tạo nhánh staging `integration/docs-governance-consolidation` từ `prototype@19ac2b36` | None | Base clean check | Xóa nhánh staging tạm; `prototype` không đổi |
| 2 | Merge `#14` (`3026a807`, Governance + Relay) | Thấp (root `AGENTS.md`/`README.md` đã chuẩn hóa từ `19ac2b36`) | `Governance CI` (`check-docs.py`, `check-relay.py`) | `git revert -m 1` commit merge `#14` |
| 3 | Merge `#44` (`#20 -> #23 -> #29 -> #41 -> #44`), rồi `#37`, `#30`, `#33` | Rất thấp (thư mục tách biệt: `p3-flagship/`, `results/C-design/`, `results/B-content/`, `results/H-qa/`) | `check-docs.py` + kiểm 0 thay đổi app | `git revert -m 1` từng nhánh độc lập |
| 4 | Code release (chỉ sau khi hoàn tất Public W1–W4 QA): nhánh W4 integrated candidate (hậu duệ `#39` @ `7c02dbb4`) | Kiểm diff với `prototype` | Full `npm run build`, `test:hydration`, 4 CMS suites, 25 Public AC, Chromium E2E | Rollback theo release manifest + artifact SHA256 + `pages-migration-plan.md` |
| 5 | Merge vào `prototype` (hoặc đổi nguồn Pages sang Actions artifact trước khi merge) | Chỉ thực hiện sau phê duyệt PO | Xác minh HTTP status, `noindex`, audience, checksum | Khôi phục commit `prototype` trước release và chạy lại Pages |

---

## 5. Wave Closeout Policy (Effective Immediately)

- **CMS W1 (`#25`, `#32`):** Đã closeout hoàn toàn.
- **Public W0 & Pre-Code Bootstrap:** Đã closeout & khóa baseline (`7c02dbb4`).
- **Public W1 (`#42` UI-01 + `#43` UI-06 W1 Gate):** Giữ `ACTIVE` đến khi đạt `FOUNDATION_READY`. Ngay sau khi Public W1 PASS, đóng `#42` và PR W1 đã tích hợp hợp lệ kèm checkpoint kết thúc W1.
- **Public W2–W5:** Giữ `#43` đến hết W3 Integration Gate; áp dụng nguyên tắc **closeout ngay khi từng wave PASS** để không tái phát tồn đọng Issue/PR cũ.
