# 18 — AI-Native Development Governance (`S3-PRE-02`)

**Document ID:** `MDV2-S3-PRE-02-18`  
**Role:** A11 (Dependencies & AI-Native Governance) — Worker W5  
**Baseline:** `main@0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (Research Branch: `docs/s3-pre-02-system-architecture`)  
**Status:** Architecture & Design Blueprint (`RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY`)  
**Relay & Policy Alignment:** [MDV2-AI-01](../../../docs/ai/multi-agent-protocol.md) · [TASK-CONTRACT](../../../docs/ai/relay/TASK-CONTRACT.md) · [MDV2-GOV-01](../../../docs/governance/github-operations-policy.md)

---

## 1. Purpose

Tài liệu này thiết kế hệ thống **Quản trị Phát triển AI-Native (AI-Native Development Governance)** cho giai đoạn xây dựng và vận hành monorepo production **MinhDucWeb** (`apps/public-web`, `apps/cms`, `apps/backend`, `contracts`, `infra`). Mục tiêu là cho phép nhiều AI agent (thuộc các provider khác nhau như Codex, Gemini, Claude, OpenCode) làm việc song song với tốc độ cao nhưng vẫn đảm bảo:
1. **Không xung đột file & không đè lịch sử Git:** Chuẩn hóa tuyệt đối cơ chế `One-Writer-Per-File`, `Allowed Write Paths`, `Exact Baseline SHA`, `Isolated Worktree`, và `Writer Receipt`.
2. **Tối thiểu hóa ngữ cảnh (*Context Minimization*):** Mỗi AI worker chỉ cần nạp khoảng **3–5 tệp mục tiêu** thay vì quét toàn bộ repository, giúp giảm ảo giác (*hallucination*), tiết kiệm token và giữ tập trung vào ranh giới module được giao.
3. **Kiến trúc tự kiểm chứng (*Automated Architecture Enforcement*):** Chuyển đổi các quy ước kiến trúc thành *fitness functions* chạy tự động trên CI (`ArchUnit`, `ApplicationModules.verify()`, `ESLint boundaries`, `OpenAPI codegen drift check`, `check-docs.py`, `check-relay.py`).
4. **Tích hợp liền mạch** với control plane hiện có trong [MDV2-AI-01](../../../docs/ai/multi-agent-protocol.md), [TASK-CONTRACT.md](../../../docs/ai/relay/TASK-CONTRACT.md) và [Preview-First Policy](../../../docs/operations/preview-first-policy.md).

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Kiến trúc phân tầng **Root `AGENTS.md` + 5 Scoped `AGENTS.md`** (`apps/public-web/AGENTS.md`, `apps/cms/AGENTS.md`, `apps/backend/AGENTS.md`, `contracts/AGENTS.md`, `infra/AGENTS.md`).
- Giao thức **Context-Minimization** (~3–5 tệp/tác vụ) kèm bảng định tuyến ngữ cảnh theo loại task.
- Thiết kế **Task Contracts**, **Module Ownership**, **Allowed Write Paths**, **Writer Receipts**, **One-Writer-Per-File**, **Exact Baseline SHA**, và **Isolated Worktree**.
- **Dependency Rules** & **OpenAPI 3.1.1 Contract Governance** (Contract-First + chống lệch codegen).
- Bộ kiểm tra kiến trúc tự động (`ArchUnit` + `ESLint boundaries` + `check-docs.py` + `check-relay.py`).
- Quy trình **DoR / DoD**, **PR / Integration / Agent Handoff (Mode A/B/C)** và **Release Governance**.

### Ngoài phạm vi (Out-of-Scope)
- Không chỉnh sửa trực tiếp [AGENTS.md](../../../AGENTS.md), [managed-files.json](../../../docs/governance/managed-files.json) hay các script trong `scripts/governance/` trong phạm vi `S3-PRE-02`.
- Không thay thế quyền phê duyệt của Project Owner đối với phạm vi thương mại, quyết định `MDV2-DEC-*` hoặc phát hành Live.

---

## 3. Current State

Repository hiện tại đã sở hữu một nền tảng quản trị AI đa nhà cung cấp rất chặt chẽ cho giai đoạn tài liệu & prototype:

1. **Entrypoints & Quy ước hiện có:**
   - Root [AGENTS.md](../../../AGENTS.md) cùng các entrypoint theo provider (`GEMINI.md`, `CLAUDE.md`, `OPENCODE.md`).
   - [MDV2-AI-01](../../../docs/ai/multi-agent-protocol.md) định nghĩa 3 chế độ điều phối (**Mode A**: Task mới, **Mode B**: Đổi agent cùng task, **Mode C**: Song song nhiều worker + Integrator), và [TASK-CONTRACT.md](../../../docs/ai/relay/TASK-CONTRACT.md) chuẩn hóa **Checkpoint v1** ([checkpoint.template.json](../../../docs/ai/relay/checkpoint.template.json)).
   - 8 biểu mẫu Issue có cấu trúc (`.github/ISSUE_TEMPLATE/*.yml`) bắt buộc các trường `goal`, `authority`, `scope`, `inputs`, `acceptance`, `tests`, `dependencies`, `done`, `handoff`.
2. **Công cụ kiểm tra tự động hiện có:**
   - [check-docs.py](../../../scripts/governance/check-docs.py): Xác minh toàn bộ local markdown links trong [managed-files.json](../../../docs/governance/managed-files.json), cấu trúc JSON/Issue forms, sự tồn tại của 3 chuỗi bắt buộc trong `AGENTS.md` (`EVERY INTENTIONAL...`, `BLOCKED_GITHUB_PUSH`, `BLOCKED_PRIVACY`) và liên kết từ `GEMINI.md`/`CLAUDE.md`/`OPENCODE.md`.
   - [check-relay.py](../../../scripts/governance/check-relay.py): Kiểm chứng schema Checkpoint v1, git ancestry (`base_sha` → `stage_start_sha` → `head_sha`), `allowed_paths` trên `git diff --no-renames --name-only`, và đối chiếu `--remote` HEAD trên GitHub.
   - [scope-and-changes.py](../../../scripts/governance/scope-and-changes.py): Bảo vệ phạm vi thay đổi trên nhánh governance và chọn job CI tiết kiệm.
3. **Khoảng trống khi bước vào Monorepo Production:**
   - Root `AGENTS.md` hiện tập trung vào các quy tắc UI lịch sử v14–v24 của prototype cũ và chưa được tách thành các **Scoped `AGENTS.md`** cho từng không gian làm việc (`public-web`, `cms`, `backend`, `contracts`, `infra`).
   - Chưa có cơ chế tự động kiểm tra ranh giới code giữa Public Web và CMS (`ESLint boundaries`) hay giữa các module Java (`ArchUnit`, `Spring Modulith`), cũng chưa có OpenAPI codegen drift gate.
   - Chưa chuẩn hóa **Context-Minimization Protocol** để AI worker không phải đọc hàng chục file lịch sử trước khi bắt tay vào một ticket hẹp.

---

## 4. Proposed Design

### 4.1 Kiến trúc phân tầng `AGENTS.md` (Root + 5 Scoped `AGENTS.md`)

Khi chuyển sang monorepo production, Root `AGENTS.md` được tinh gọn thành "Hiến pháp điều phối tối giản" (< 150 dòng), giữ nguyên 100% các điều khoản mà [check-docs.py](../../../scripts/governance/check-docs.py) kiểm tra, đồng thời ủy quyền toàn bộ quy tắc kỹ thuật chuyên sâu xuống **5 Scoped `AGENTS.md`** đặt tại gốc từng vùng sở hữu:

```mermaid
flowchart TB
    ROOT["Root AGENTS.md (Git Push Policy, Preview-First, Relay Links, Scope Index)"]
    PROV["Provider Entrypoints: GEMINI.md, CLAUDE.md, OPENCODE.md"]
    PROV --> ROOT

    ROOT --> PW["apps/public-web/AGENTS.md (Astro 7.4, Islands, 5 Locales, CSS Tokens)"]
    ROOT --> CMS["apps/cms/AGENTS.md (React 19, Vite 8, TanStack, RHF+Zod, VI Admin)"]
    ROOT --> BE["apps/backend/AGENTS.md (Java 21, Spring Boot 4.2, Modulith 2.2, Flyway)"]
    ROOT --> CT["contracts/AGENTS.md (OpenAPI 3.1.1 SSOT, Codegen Rules)"]
    ROOT --> INF["infra/AGENTS.md (Docker Compose, Caddy, Parity, No Secrets)"]
```

#### Đặc tả chi tiết nội dung từng `AGENTS.md`

| File Path | Trách nhiệm & Ranh giới cứng | Ràng buộc bắt buộc cho AI Agent |
|---|---|---|
| **`AGENTS.md`** *(Root)* | Hiến pháp chung của toàn repo | Giữ nguyên 3 chuỗi bắt buộc bởi `check-docs.py` (`EVERY INTENTIONAL CODE OR DOCUMENT CHANGE MUST BE COMMITTED AND PUSHED TO AN AUTHORIZED GITHUB REPOSITORY.`, `BLOCKED_GITHUB_PUSH`, `BLOCKED_PRIVACY`); tham chiếu `MDV2-AI-01`, `TASK-CONTRACT.md`, `preview-first-policy.md`; liệt kê bản đồ 5 Scoped `AGENTS.md` và lệnh kiểm chứng nhanh. |
| **`apps/public-web/AGENTS.md`** | Giao diện công khai, SEO/AEO, Astro SSR + React Islands | Chỉ dùng thư viện được `ADOPT` trong Doc 16 (`astro`, `@astrojs/react`, `openapi-fetch`); **cấm** import từ `apps/cms`, **cấm** thêm Tailwind CSS; mọi env/cache phải đi qua `runtime-env.ts` để giữ parity giữa `@astrojs/cloudflare` và `@astrojs/node`; giữ 5 locales + VI fallback trung thực; bảo toàn Live visual baseline (`prototype@994141da`). |
| **`apps/cms/AGENTS.md`** | Ứng dụng quản trị ADMIN trên origin tách biệt `cms.<domain>` (`cms.minhducvina.vn`) | Tiếng Việt là ngôn ngữ giao diện ADMIN (`MDV2-REQ-01`); dùng `React Query` + `React Table` + `RHF` + `Zod` + `Radix UI` + `Tiptap` (lazy-load); mọi API call trỏ same-origin `/api/v1/cms/**` dùng generated types từ `contracts/` kèm `credentials: 'include'` & `X-CSRF-TOKEN`; **cấm** dùng Redux Toolkit hoặc lưu token nhạy cảm vào `localStorage`. |
| **`apps/backend/AGENTS.md`** | Business API, 10 Spring Modulith modules (`com.minhduc.web`), PostgreSQL `18.7` | Tuân thủ OpenAPI 3.1.1 Contract-First; giao tiếp liên module giữa 10 modules (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`) qua `spring-modulith` public API / domain events + Transactional Outbox; migration tuân thủ Flyway Expand/Contract; **cấm** log PII; mọi PR phải pass `ApplicationModules.verify()`, `ArchUnit`, và `Testcontainers`. |
| **`contracts/AGENTS.md`** | Single Source of Truth cho hợp đồng dữ liệu | Chứa `openapi.yaml` (OpenAPI 3.1.1) & JSON schemas; mọi thay đổi breaking phải đánh dấu phiên bản hoặc phối hợp PR Contract trước; bắt buộc chạy `pnpm codegen` và kiểm tra cả Producer (`backend`) lẫn Consumers (`public-web`, `cms`); cấm xóa field đang được frontend tiêu thụ khi chưa contract. |
| **`infra/AGENTS.md`** | Dockerfiles, Compose, Caddyfile, Backup, CI Workflows | **Cấm tuyệt đối** commit `.env`, API keys, certificates; giữ cổng `5432/8080/3310/4321` & `/actuator/*` chỉ nội bộ; **cấm** sửa `.github/workflows/release-and-rollback.yml` để bypass `po_approval_url`; mọi đổi adapter/proxy phải ghi rõ tác động parity Cloudflare vs Node. |

---

### 4.2 Giao thức Tối thiểu hóa Ngữ cảnh (*Context-Minimization Protocol*)

Thay vì để một AI agent đọc toàn bộ repository (gây quá tải context window và lẫn lộn giữa tài liệu prototype cũ với mã nguồn production), mọi tác vụ mới áp dụng **Ngân sách Ngữ cảnh Tối đa 3–5 Nguồn Mục tiêu (*3–5 Targeted Files Budget*)**:

1. **Tầng 1 — Quy tắc bất biến (1 nguồn):** Root `AGENTS.md` (nạp mặc định) + 1 Scoped `AGENTS.md` của workspace được giao.
2. **Tầng 2 — Hợp đồng công việc (1 nguồn):** Nội dung Issue/Task Contract (gồm `base_sha`, `stage_start_sha`, `allowed_paths`, `AC`).
3. **Tầng 3 — Đặc tả kiến trúc liên quan (1 nguồn):** Đúng 1 tài liệu mục tiêu trong `docs/architecture/s3-pre-02/` (không đọc toàn bộ 25 tài liệu nếu không phải Integrator/Reviewer).
4. **Tầng 4 — Hợp đồng & Mã nguồn mục tiêu (1–2 nguồn):** Đoạn schema liên quan trong `contracts/openapi.yaml` và tối đa các tệp mã nguồn nằm trực tiếp trong `allowed_paths`.

| Loại Task của AI Worker | Đúng 3–5 Tệp mục tiêu cần nạp | Tuyệt đối KHÔNG cần nạp |
|---|---|---|
| **Public Web Island / Route** | `apps/public-web/AGENTS.md`, Task Issue, `./04-astro-public-architecture.md` (hoặc `./06-...`), `packages/api-client/generated.d.ts`, file Astro/TSX mục tiêu | `apps/backend/**`, `apps/cms/**`, `docs/plans/**` cũ |
| **CMS Screen / Workflow** | `apps/cms/AGENTS.md`, Task Issue, `./05-react-vite-cms-architecture.md`, `packages/api-client/generated.d.ts`, component CMS mục tiêu | `apps/public-web/**`, `apps/backend/src/**`, `infra/**` |
| **Backend Modulith Feature** | `apps/backend/AGENTS.md`, Task Issue, `./07-spring-boot-architecture.md` (hoặc `./09-...`), `contracts/openapi.yaml` (tag liên quan), module package mục tiêu | `apps/cms/**`, `apps/public-web/**`, CSS/media scripts |
| **OpenAPI Contract Change** | `contracts/AGENTS.md`, Task Issue, `./10-api-architecture-and-contracts.md`, `contracts/openapi.yaml` | Toàn bộ UI components hay SQL migrations |
| **Infra / CI / Deployment** | `infra/AGENTS.md`, Task Issue, `./15-devops-and-deployment-architecture.md`, file workflow/Compose mục tiêu | Business components trong `src/` |

---

### 4.3 Task Contracts, Ownership, Allowed Write Paths, One-Writer-Per-File & Worktree Isolation

Mô hình thực thi song song kế thừa và cụ thể hóa **Mode A / B / C** trong [MDV2-AI-01](../../../docs/ai/multi-agent-protocol.md) và [TASK-CONTRACT.md](../../../docs/ai/relay/TASK-CONTRACT.md):

1. **Exact Baseline SHA Lifecycle:**
   - `base_sha`: Full 40-char SHA nơi task/feature branch xuất phát (bất biến trong suốt vòng đời task).
   - `stage_start_sha`: Full 40-char SHA tại thời điểm AI writer hiện tại nhận quyền ghi từ Integrator.
   - `head_sha`: Full 40-char SHA đã được push và **đọc lại xác minh từ GitHub remote** (`git ls-remote` / API).
2. **One-Writer-Per-File & Allowed Write Paths:**
   - Tại một thời điểm, mỗi file hoặc thư mục prefix (`apps/backend/src/main/java/com/minhduc/web/leads/`) chỉ có **duy nhất 1 AI writer** sở hữu.
   - Danh sách `allowed_paths` trong Issue và trong `ownership.allowed_paths` của Checkpoint v1 là ranh giới cứng: nếu cần sửa file ngoài danh sách (ví dụ `contracts/openapi.yaml` hoặc root `package.json`), worker phải dừng và yêu cầu Integrator cấp quyền tuần tự hoặc tách thành sub-task riêng.
   - Mọi thay đổi ngoài `allowed_paths` bị chặn tự động bởi `python3 scripts/governance/check-relay.py ... --remote --expect-stage "$STAGE_FROM_RECEIPT"`.
3. **Writer Receipt Protocol:**
   - Trước khi chỉnh sửa dòng đầu tiên, AI worker (hoặc Coordinator thay mặt trên GitHub) ghi **Writer Receipt** lên Issue/PR chứa: `agent_id`, `worktree_alias`, `branch`, `stage_start_sha`, `allowed_paths`, và `exclusions`.
4. **Isolated Worktree:**
   - Khi chạy Mode C (song song nhiều worker trên cùng máy hoặc các runner khác nhau), mỗi worker phải dùng **Git worktree và nhánh riêng biệt** (`git worktree add ../mdv-w1-<issue> -b feat/<issue>-<scope> <base_sha>`). Nghiêm cấm hai agent ghi vào cùng thư mục làm việc hoặc dùng chung `git index`.

---

### 4.4 Dependency Rules & OpenAPI Contract Governance

1. **Quy tắc phụ thuộc Workspace (`pnpm` + Maven):**
   - Đồ thị phụ thuộc cho phép (chỉ gồm 3 shared packages chuẩn):
     - `apps/public-web` → `packages/api-client`, `packages/form-validation` (Zod/validators thuần cho F01–F06), `packages/design-tokens`.
     - `apps/cms` → `packages/api-client`, `packages/form-validation`, `packages/design-tokens`.
     - **CẤM TUYỆT ĐỐI:** `apps/public-web` phụ thuộc `apps/cms` hoặc ngược lại; tạo thêm shared packages ngoài 3 packages chuẩn trên khi chưa có ADR; Frontend nhập trực tiếp file từ `apps/backend`; thêm dependency ngoài [16-dependency-decision-matrix.md](./16-dependency-decision-matrix.md) khi chưa có ADR.
2. **OpenAPI 3.1.1 Contract-First Flow:**
   - Mọi API endpoint giữa Frontend và Backend phải được định nghĩa trong `contracts/openapi.yaml` trước khi implement controller hoặc UI client.
   - Lệnh `pnpm codegen` chạy `openapi-typescript@7.13.0` sinh ra `packages/api-client/src/schema.d.ts` phục vụ `openapi-fetch@0.17.0`.
   - Trong CI PR Gate, bước `pnpm codegen:check` chạy lại codegen và kiểm tra `git diff --exit-code packages/api-client/`: nếu AI sửa `contracts/openapi.yaml` mà quên tái sinh client types (hoặc sửa tay file `.d.ts`), CI fail ngay lập tức.

---

### 4.5 Automated Architecture Checks (CI Fitness Functions)

| Lớp | Công cụ thực thi | Quy tắc kiểm chứng tự động | Thời điểm chạy |
|---|---|---|---|
| **Backend Module Boundaries** | `Spring Modulith 2.2.0` (`ApplicationModules.verify()`) | Xác minh zero circular dependencies giữa 10 modules dưới `com.minhduc.web` (`identity`, `content`, `services`, `jobs`, `education`, `leads`, `media`, `localization`, `integration`, `audit`); cấm truy cập internal packages của module khác. | Mọi PR chạm `apps/backend/` |
| **Backend Layering & Security** | `archunit-junit5:1.5.1` | Controller không gọi Repository trực tiếp; mọi `@RestController` dưới `/api/v1/cms/**` phải có `@PreAuthorize`/security config; cấm `@Autowired` field injection; cấm `System.out.println`. | Mọi PR chạm `apps/backend/` |
| **Frontend & Monorepo Boundaries** | `ESLint` (`eslint-plugin-boundaries` + `no-restricted-imports`) + `tsc -b` | Chặn import chéo giữa `public-web` và `cms`; chặn `public-web` import `@tiptap/react` hoặc `@tanstack/react-table`; chặn `node:fs` trong Astro shared code để bảo vệ Cloudflare Preview parity. | Mọi PR chạm `apps/` hoặc `packages/` |
| **OpenAPI Contract Sync** | `openapi-typescript` + `git diff --exit-code` | Bảo đảm generated types luôn khớp 100% với `contracts/openapi.yaml`. | Mọi PR chạm `contracts/` hoặc `packages/api-client/` |
| **Governance & Relay** | `check-docs.py` + `check-relay.py` + `scope-and-changes.py` | Kiểm tra local links, managed JSON/Issue forms, `AGENTS.md` required policy strings, và Checkpoint v1 ownership/SHA integrity. | Mọi PR & Governance CI |

---

### 4.6 DoR, DoD, PR / Integration / Agent Handoff & Release Governance

```mermaid
flowchart LR
    DOR["DoR: Issue Form + MDV2-REQ + Base SHA + Allowed Paths"] --> RECEIPT["Writer Receipt Recorded (stage_start_sha)"]
    RECEIPT --> WORK["Isolated Worktree Coding + Local Checks"]
    WORK --> PUSH["Commit + Push + Verify Remote head_sha"]
    PUSH --> CI["CI Gate: Unit, ArchUnit, ESLint, Testcontainers, Codegen"]
    CI --> HANDOFF["Checkpoint v1 (READY_FOR_HANDOFF / BLOCKED)"]
    HANDOFF --> REVIEW["Independent Review + Integrator Merge to Integration Branch"]
    REVIEW --> PREVIEW["Preview Deploy + Playwright Visual/A11y + PO Review"]
    PREVIEW --> RELEASE["Manual Release Gate (po_approval_url + artifact_sha256)"]
```

1. **Definition of Ready (DoR) cho mỗi Task / Sub-Issue:**
   - Tạo từ 1 trong 8 mẫu `.github/ISSUE_TEMPLATE/*.yml`.
   - Liên kết rõ `MDV2-REQ-*` và `AC-*` trong [requirements-register.md](../../../docs/requirements/requirements-register.md) và [acceptance-baseline.md](../../../docs/acceptance/acceptance-baseline.md).
   - Không bị chặn bởi quyết định PO mở (`MDV2-DEC-*`) hoặc nếu bị chặn thì phạm vi task loại trừ rõ phần đó.
   - Ghi rõ `base_sha`, `allowed_paths`, `exclusions` và người điều phối (Integrator).
2. **Definition of Done (DoD) cho mỗi Agent Stage / PR:**
   - Toàn bộ thay đổi được commit và push lên nhánh GitHub được ủy quyền; `head_sha` được đọc lại xác minh từ remote (`MDV2-GOV-01`).
   - Kết quả test trung thực (`PASS` / `FAIL` / `BLOCKED` / `NOT_RUN` kèm lệnh, exit code và SHA).
   - `0` PII (`phone` thật, `email` cá nhân, CV thật), `0` secrets/tokens trong code, fixture, screenshot, log.
   - Nếu là thay đổi ứng dụng: có **Preview Evidence** (`preview_url`, `deployment_revision`, `artifact_sha256`) hoặc khai báo `BLOCKED_PREVIEW_CREDENTIALS` minh bạch theo [preview-first-policy.md](../../../docs/operations/preview-first-policy.md).
   - Xuất bản Checkpoint v1 hợp lệ qua `check-relay.py`.
3. **Agent Handoff & Integration Governance:**
   - **Mode B (Chuyển giao cùng task):** Agent gửi ngừng edit → push → phát Checkpoint `READY_FOR_HANDOFF` → Agent nhận fetch, đối chiếu `head_sha` và chạy `check-relay.py` → phát Writer Receipt mới trước khi edit.
   - **Mode C (Song song nhiều worker):** Mỗi worker làm trên branch/worktree riêng; **Integrator** là người duy nhất sửa hoặc điều phối thứ tự cập nhật các tệp dùng chung (`AGENTS.md`, `contracts/openapi.yaml`, `pnpm-lock.yaml`, `docs/architecture/` index) và gom vào nhánh `integration/*` để chạy Preview.
4. **Release Governance:**
   - Tuân thủ tuyệt đối [release-and-rollback.yml](../../../.github/workflows/release-and-rollback.yml): **không tự động release Production/Live từ merge PR**. Mọi phát hành đều phải có `po_approval_url` hợp lệ, khớp `source_sha` & `expected_artifact_sha256` đã kiểm chứng trên Preview/Staging, và phê duyệt thủ công trên protected environment.

---

## 5. Alternatives

| Khía cạnh | Phương án chọn | Phương án thay thế | Lý do không chọn |
|---|---|---|---|
| **Cấu trúc `AGENTS.md`** | Root mỏng + 5 Scoped `AGENTS.md` | Một file `AGENTS.md` khổng lồ ở Root | Một file dài > 500 dòng làm tăng token nạp thừa cho mọi worker và dễ khiến rule của Backend/CMS/Public Web chồng chéo nhau. |
| **Kiểm soát ranh giới kiến trúc** | Automated CI (`ArchUnit` + `ESLint boundaries` + `check-relay.py`) | Chỉ dựa vào human code review | AI agent có thể tạo PR lớn rất nhanh; reviewer con người dễ bỏ sót import chéo hoặc vi phạm layering nếu không có fitness function chặn tự động. |
| **Điều phối đa agent** | GitHub-anchored Checkpoint v1 + Worktree + Writer Receipt | Điều phối bằng chat prompt tự do | Chat cục bộ không có khả năng kiểm chứng lịch sử, không chống được ghi đè khi chuyển provider (Codex ↔ Gemini ↔ Claude) và vi phạm `MDV2-GOV-01`. |

---

## 6. Trade-offs

1. **Overhead quy trình (Receipt + Checkpoint JSON + Worktree) vs An toàn song song:** Tạo Writer Receipt và Checkpoint v1 tốn thêm ~1–2 phút mỗi chặng bàn giao, nhưng loại bỏ hoàn toàn rủi ro hai AI worker sửa đè cùng một file hoặc bàn giao code chưa push lên remote.
2. **Chi phí bảo trì 5 Scoped `AGENTS.md`:** Cần giữ đồng bộ giữa Scoped `AGENTS.md` và cấu trúc thực tế; bù lại mỗi AI worker chỉ cần đọc ~3–5 tệp là đủ chính xác để code ngay.
3. **OpenAPI Codegen Gate yêu cầu 2 bước khi đổi API:** Đòi hỏi chạy `pnpm codegen` và commit file types sinh ra, nhưng đổi lại triệt tiêu 100% lỗi lệch field JSON giữa Spring Boot và Astro/React.

---

## 7. Risks

| ID | Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|---|
| `AIG-R01` | **Sửa Root `AGENTS.md` làm vỡ `check-docs.py`** | Cao | Mọi PR sửa `AGENTS.md` phải chạy `python3 scripts/governance/check-docs.py` local và qua `Governance CI` để đảm bảo giữ nguyên 3 chuỗi bắt buộc và liên kết provider entrypoints. |
| `AIG-R02` | **Scoped `AGENTS.md` bị lỗi thời so với mã nguồn mới** | Trung bình | Quy ước review: bất kỳ PR nào thay đổi dependency hoặc quy ước kiến trúc trong `apps/*` bắt buộc cập nhật `AGENTS.md` tương ứng trong cùng PR. |
| `AIG-R03` | **AI Worker tự ý mở rộng phạm vi (`scope creep`) hoặc đụng file shared** | Cao | Bắt buộc cấu hình `ownership.allowed_paths` hẹp trong Task Contract và kiểm tra tự động bằng `check-relay.py` trước khi cho phép review/merge. |
| `AIG-R04` | **Bỏ qua bước Verify Remote SHA hoặc báo Done khi chưa chạy test thật** | Nghiêm trọng | Áp dụng quy tắc trung thực trong `MDV2-AI-01` & `TASK-CONTRACT.md`: mọi lệnh chưa chạy phải ghi `NOT_RUN`, mọi SHA phải đọc lại từ GitHub remote. |

---

## 8. Implementation Guidance

1. **Lộ trình triển khai từng bước theo Wave:**
   - **Wave 1 (Foundation):** Tinh gọn Root `AGENTS.md` (giữ nguyên compatibility với `check-docs.py`), tạo 5 Scoped `AGENTS.md` tại `apps/public-web/`, `apps/cms/`, `apps/backend/`, `contracts/`, `infra/`; cấu hình `ESLint boundaries`, `ArchUnit`, `ApplicationModules.verify()`, và `pnpm codegen:check` trong CI.
   - **Wave 2 (Parallel Modules — Mode C):** Chia sub-issues độc lập theo module (`public-web`, `cms`, `backend/jobs`, `backend/leads`, `backend/integration`) với `allowed_paths` không giao nhau và isolated git worktrees.
   - **Wave 3 (Integration):** Integrator gom PR qua `integration/*`, chạy Playwright E2E + Preview Deploy + Staging Parity.
   - **Wave 4–5 (Independent QA & Release):** Reviewer độc lập (`read-only`) kiểm tra AC + security + parity trước khi trình PO phê duyệt release.
2. **Checklist 5 lệnh kiểm chứng chuẩn cho AI Agent trước khi phát `READY_FOR_HANDOFF`:**
   - `git status --short` & `git diff --no-renames --name-only <stage_start_sha> HEAD` (khớp 100% `allowed_paths`).
   - Kiểm tra build/test của workspace mình sở hữu (`pnpm --filter <app> test` / `./mvnw test`).
   - `python3 scripts/governance/check-docs.py` (nếu chạm docs/governance).
   - `python3 scripts/governance/check-relay.py /tmp/checkpoint.json --remote --expect-stage "$STAGE_FROM_RECEIPT"`.
   - Rà soát `git diff` xác nhận 0 PII, 0 secrets, 0 thay đổi ngoài phạm vi.

---

## 9. Acceptance Criteria

1. Thiết kế rõ cấu trúc Root `AGENTS.md` + 5 Scoped `AGENTS.md` (`public-web`, `cms`, `backend`, `contracts`, `infra`) mà vẫn tương thích ngược hoàn toàn với [check-docs.py](../../../scripts/governance/check-docs.py).
2. Định nghĩa cụ thể giao thức Context-Minimization (~3–5 tệp/task), quy tắc `One-Writer-Per-File`, `Exact Baseline SHA`, `Isolated Worktree`, và `Writer Receipt`.
3. Tích hợp đầy đủ 4 lớp kiểm tra kiến trúc tự động (`ApplicationModules.verify()`, `ArchUnit`, `ESLint boundaries`, `OpenAPI codegen:check`) cùng `check-docs.py` & `check-relay.py`.
4. Phản ánh đúng quy trình DoR/DoD, Mode A/B/C và Release Gate của [MDV2-AI-01](../../../docs/ai/multi-agent-protocol.md) và [Preview-First Policy](../../../docs/operations/preview-first-policy.md).

---

## 10. References

- [Root AGENTS.md](../../../AGENTS.md)
- [MDV2-AI-01 Multi-Agent Protocol](../../../docs/ai/multi-agent-protocol.md)
- [Universal Task Contract](../../../docs/ai/relay/TASK-CONTRACT.md)
- [Checkpoint v1 Template](../../../docs/ai/relay/checkpoint.template.json)
- [MDV2-GOV-01 GitHub Operations Policy](../../../docs/governance/github-operations-policy.md)
- [MDV2-GOV-02 Source of Truth](../../../docs/governance/source-of-truth.md)
- [Managed Files Registry](../../../docs/governance/managed-files.json)
- [Preview-First Policy](../../../docs/operations/preview-first-policy.md)
- [check-docs.py](../../../scripts/governance/check-docs.py)
- [check-relay.py](../../../scripts/governance/check-relay.py)
- [scope-and-changes.py](../../../scripts/governance/scope-and-changes.py)
- [03 — Repository and Source Organization](./03-repository-and-source-organization.md)
- [10 — API Architecture and Contracts](./10-api-architecture-and-contracts.md)
- [14 — Testing Architecture](./14-testing-architecture.md)
- [15 — DevOps and Deployment Architecture](./15-devops-and-deployment-architecture.md)
- [16 — Dependency Decision Matrix](./16-dependency-decision-matrix.md)
- [19 — Coding Conventions](./19-coding-conventions.md)
- [22 — Implementation Roadmap](./22-implementation-roadmap.md)
