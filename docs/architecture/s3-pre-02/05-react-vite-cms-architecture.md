# 05. Kiến trúc Custom CMS — React 19.3.1 & Vite 8.4.1 (`apps/cms`)

**Document ID:** `MDV2-S3PRE02-05`  
**Role:** A03 — React/Vite Custom CMS Architecture  
**Status:** Architecture Blueprint (`S3-PRE-02`, RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY)  
**Baseline Code:** `main` @ `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (H2 CMS QA baseline: `7c02dbb4a60d8b1557a82680e183cdb52b43526f`)

---

## 1. Purpose

Tài liệu này thiết kế kiến trúc frontend cho ứng dụng quản trị nội dung và vận hành hồ sơ nội bộ **`apps/cms`** của **Minh Đức Vina**, sử dụng **React `19.3.1` + Vite `8.4.1` + TypeScript** dưới dạng SPA tĩnh triển khai trên origin riêng **`cms.<domain>`** với reverse proxy cùng origin tới `/api/v1/cms/**`.

Kiến trúc này kế thừa toàn bộ mô hình **CMS Option A** đã được PO xác nhận ở Sprint 1 và H2 QA baseline (**16 AC / 30 subcases / 5 demos / 14 UX AC**), đồng thời thay thế lớp lưu trữ bộ nhớ phiên (`cms-demo-store.ts`, `demo-submissions.ts`) bằng giao tiếp API thực với Spring Boot Backend, cơ chế phiên bảo mật (`__Host-mdv_admin` + `X-CSRF-TOKEN`), kiểm soát xung đột đồng thời (`ETag` / `If-Match`) và soạn thảo rich-text chuẩn hóa (`Tiptap` JSON schema).

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Kiến trúc tổ chức mã nguồn (`Feature-Based Architecture`) cho `apps/cms`.
- Đánh giá và chốt bộ thư viện: `TanStack Query 5.108.4`, `React Router 7.18.7`, `React Hook Form 7.92.0`, `Zod 4.6.7`, `Tiptap 3.35.1`, `TanStack Table 9.3.1`, `Radix UI 1.8.1`, `Sonner 2.0.8`, `lucide-react 1.85.0`, và đánh giá trì hoãn `Zustand 5.1.0` / loại bỏ `Redux Toolkit`.
- Chiến lược tách origin `cms.<domain>`, zero-CORS same-origin proxy, xử lý phiên đăng nhập/CSRF/`401`, `If-Match` / `412` optimistic locking, `ErrorBoundary`, `EditorGuard` và `Permission-aware UI`.
- Bảo tồn đầy đủ các phân hệ CMS Option A (`Overview`, `Content`, `Media`, `Translation`, `Jobs & Education`, `Leads`, `Preview`, `AI Assistant` gated, `Users & Audit` gated).

### Ngoài phạm vi (Out-of-Scope)
- Website công khai `apps/public-web` (xem [04-astro-public-architecture.md](./04-astro-public-architecture.md)).
- Chi tiết bảng DB `content_revision.body` và API OpenAPI (xem [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md), [10-api-architecture-and-contracts.md](./10-api-architecture-and-contracts.md)).
- Thiết kế bảo mật Spring Security & Session JDBC (xem [11-security-and-privacy-architecture.md](./11-security-and-privacy-architecture.md)).

---

## 3. Current State

Kiểm tra trực tiếp mã nguồn hiện tại trong `src/admin-demo/`:

1. **Shell & Điều hướng ([src/admin-demo/AdminShell.tsx](../../../src/admin-demo/AdminShell.tsx)):**
   - Bố cục tiếng Việt cố định (`lang="vi"`), sidebar + topbar + mobile drawer (`<= 800px`), nút `Khôi phục mẫu` (`resetCmsSession`), link `Xem website mẫu`.
   - 6 section qua query `?section=`: `overview`, `content`, `jobs`, `media`, `leads`, `ai`; tự ánh xạ `?type=F03&id=DEMO-0001` vào `leads`.
2. **Tổng quan ([src/admin-demo/Overview.tsx](../../../src/admin-demo/Overview.tsx)):**
   - 4 thẻ KPI (`Hồ sơ F01–F06`, `Nội dung website`, `Việc làm & Tuyển sinh`, `Bản nháp AI phiên này`), danh sách ưu tiên `Cần kiểm tra ngay` (tối đa 5 mục), lối tắt trình diễn và helper `articleEditorUrl()` phân biệt bài có slug chữ `"new"` với màn tạo mới.
3. **Biên tập nội dung, Media & Bản dịch:**
   - [src/admin-demo/ContentPanel.tsx](../../../src/admin-demo/ContentPanel.tsx): Quản lý bài viết + khối nội dung (`home-intro`, 5 khối `service-*`), khóa slug sau khi xuất bản (`slugLocked`), trạng thái `draft | review | published`, metadata SEO.
   - [src/admin-demo/MediaPanel.tsx](../../../src/admin-demo/MediaPanel.tsx): Quản lý 21 ảnh thật Minh Đức + 4 ảnh ý niệm AI (gắn `AI_ILLUSTRATION_NOTICE`), sửa alt/caption mặc định mà không làm biến đổi bài đã xuất bản, thống kê `Nội dung đang dùng ảnh này`, `MediaPickerModal`.
   - [src/admin-demo/TranslationPanel.tsx](../../../src/admin-demo/TranslationPanel.tsx): Quản lý 5 ngôn ngữ (`vi` bắt buộc làm gốc, `en`, `zh-Hans`, `ko`, `ja`), trạng thái từng locale (`missing | draft | approved`), so sánh bản đang xuất bản, không dịch tự động bằng AI.
   - [src/admin-demo/PreviewPanel.tsx](../../../src/admin-demo/PreviewPanel.tsx): Modal xem trước bản nháp vs bản xuất bản trên cả 5 locale kèm cảnh báo fallback và SEO snippet preview.
4. **Việc làm, Tuyển sinh & Hồ sơ:**
   - [src/admin-demo/JobsPanel.tsx](../../../src/admin-demo/JobsPanel.tsx): Quản lý `MD001`–`MD008` (F03 công nhân / F04 nội bộ) và 3 chương trình tuyển sinh (F06), 3 mục cố định `Công việc / Yêu cầu / Quyền lợi`.
   - [src/admin-demo/LeadsPanel.tsx](../../../src/admin-demo/LeadsPanel.tsx): 6 hàng đợi F01–F06, lọc theo `source`, `owner`, `status`, tìm kiếm, cảnh báo trùng số điện thoại chuẩn hóa (`duplicates`), cập nhật phụ trách/trạng thái/kết quả, xuất CSV (`toCsv`).
5. **Trợ lý AI mô phỏng & An toàn thao tác:**
   - [src/admin-demo/AiPanel.tsx](../../../src/admin-demo/AiPanel.tsx): Chọn nguồn `published` (`SourceRef` gắn `revisionId`), tạo nháp cho 4 kênh (`website`, `facebook`, `zalo`, `tiktok`) kèm `AI_SCOPE_DISCLOSURE`.
   - [src/admin-demo/EditorGuard.tsx](../../../src/admin-demo/EditorGuard.tsx): `useEditorGuard`, `GuardedLink`, `useGuardedNavigate`, đồng bộ `popstate` + `beforeunload`, modal 3 lựa chọn (`Tiếp tục chỉnh sửa`, `Lưu nháp & rời đi`, `Bỏ thay đổi & rời đi`).

**Khoảng trống Production hiện tại:**
- Toàn bộ dữ liệu nằm trong bộ nhớ SPA (`useSyncExternalStore` với `cms-demo-store.ts`, `demo-submissions.ts`), mất khi tải lại trang.
- Chưa có xác thực đăng nhập, quản lý tài khoản ADMIN, kiểm soát xung đột khi 2 biên tập viên cùng sửa 1 bài, và nội dung bài viết đang dùng mảng `<textarea>` phẳng thay vì cấu trúc rich-text an toàn.

---

## 4. Proposed Design

### 4.1 Kiến trúc Origin & Zero-CORS Same-Origin Proxy

`apps/cms` được build thành tập file tĩnh (`vite build`) và phục vụ trên subdomain riêng **`https://cms.<domain>`**:
- Caddy trên cùng domain phục vụ tĩnh `dist/` của CMS với fallback SPA (`try_files {path} /index.html`) và header `X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`.
- Mọi lời gọi API `/api/v1/cms/**` (bao gồm phiên đăng nhập `/api/v1/cms/session`) được Caddy reverse-proxy cùng origin tới Spring Boot Backend.
- **Lợi ích:** Loại bỏ hoàn toàn preflight CORS (`OPTIONS`), cho phép dùng cookie bảo mật chặt nhất **`__Host-mdv_admin`** (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không set `Domain`) mà không gặp rào cản third-party cookie.

### 4.2 Lựa chọn Pattern Cấu trúc Frontend: Feature-Based Architecture

| Pattern | Đánh giá chi tiết | Kết luận |
|---|---|---|
| **Feature-Based Architecture (Đề xuất)** | Chia theo domain thực tế (`features/content`, `features/media`, `features/jobs-education`, `features/leads`, `features/users`, ...), kèm `shared/` và `app/` shell. Dễ hiểu, ít boilerplate, khớp 1:1 với các panel Option A và module Spring Modulith | **CHỌN** |
| **Feature-Sliced Design (FSD)** | Ép 7 tầng (`app/processes/pages/widgets/features/entities/shared`) + quy tắc public API cho từng slice. Quá nặng cho CMS ~8–10 màn hình, tạo ma sát cao khi refactor nhanh | **LOẠI** |
| **Component-Driven (Atomic folders)** | Gom hết theo `components/`, `hooks/`, `services/`. Khi scale lên 6 form + editorial + leads sẽ gây phình thư mục và phụ thuộc chéo hỗn loạn | **LOẠI** |
| **Vertical Slice Frontend (theo từng route)** | Tốt cho page độc lập, nhưng CMS có nhiều thành phần dùng chung liên module (như `MediaPickerModal`, `TranslationEditor`, `PreviewTrigger`, `EditorGuard`) | **LOẠI** |

```mermaid
flowchart TB
    App["app/ (Router, QueryClient, AuthProvider, ErrorBoundary, AdminShell)"]
    Features["features/ (overview | content | media | translations | jobs-education | leads | preview | ai-assistant | users)"]
    Shared["shared/ (apiClient, EditorGuard, RichTextEditor, DataTable, Radix UI wrappers, ProblemBanner)"]
    Packages["packages/ (api-client OpenAPI | design-tokens | form-validation)"]

    App --> Features
    App --> Shared
    Features --> Shared
    Features --> Packages
    Shared --> Packages
```

*(Quy tắc ranh giới cứng: Các thư mục con trong `features/*` **không được import chéo trực tiếp** nội bộ của nhau; mọi giao tiếp liên module đi qua `shared/` hoặc URL route/searchParams — ví dụ `overview` điều hướng sang `content` qua `articleEditorUrl()` chứ không import component nội bộ của `content`.)*

### 4.3 Kiến trúc State Management & Hệ sinh thái Thư viện

| Hạng mục | Thư viện & Phiên bản | Vai trò & Lý do quyết định |
|---|---|---|
| **Server State** | **TanStack Query `5.108.4`** | Quản lý toàn bộ fetch, cache, background invalidation, pagination, retry có chọn lọc và xử lý lỗi `412 If-Match` / `401`. Thay thế hoàn toàn `cms-demo-store.ts` |
| **URL & Navigation State** | **React Router `7.18.7`** | Chuyển từ `?section=` đơn thuần sang clean routes (`/overview`, `/content`, `/content/:id`, `/media`, `/jobs`, `/education`, `/leads`, `/leads/:id`, `/users`) kết hợp query filter + `useBlocker()` cho `EditorGuard` |
| **Auth & Shell UI State** | **React Context + `useState`** | Lưu phiên người dùng từ `GET /api/v1/cms/session` (thông tin hiển thị, `csrfToken`, capabilities & feature flags — **không lưu auth token**), trạng thái sidebar drawer mobile |
| **Client Store (Đánh giá)** | **Zustand `5.1.0`** *(Hoãn ở MVP)* | Đánh giá kỹ: Với TanStack Query giữ server state + React Hook Form giữ form state + React Router giữ filter/tab URL, CMS chưa cần global client store. Chỉ kích hoạt Zustand nếu Phase 2 phát sinh multi-panel workspace phức tạp (vd: hàng đợi upload nhiều file liên trang) |
| **Legacy Store (Loại)** | **Redux Toolkit** | Bị loại bỏ vì boilerplate quá lớn và trùng lặp chức năng cache server state với TanStack Query |
| **Forms & Schema** | **React Hook Form `7.92.0` + Zod `4.6.7`** | Kiểm soát hiệu năng form lớn (bài viết 5 ngôn ngữ, job 12 trường), tích hợp `isDirty` với `EditorGuard`, đồng bộ schema validation tiếng Việt với OpenAPI backend |
| **Rich Text Editor** | **Tiptap `3.35.1`** | Xuất/nhập cấu trúc **Whitelist JSON Schema** khớp cột JSONB `content_revision.body` ở PostgreSQL (`doc`, `paragraph`, `heading` h2–h4, `bulletList`, `orderedList`, `listItem`, `bold`, `italic`, `link` đã sanitize, `mediaImage` chỉ chứa `assetId` + `alt` + `caption`) |
| **Data Tables** | **TanStack Table `9.3.1`** | Hỗ trợ sắp xếp, chọn hàng loạt (gắn tag/export Leads), phân trang server-side cho hàng đợi F01–F06, danh sách việc làm và tài khoản ADMIN |
| **UI Primitives & Toast** | **Radix UI `1.8.1` + Sonner `2.0.8` + `lucide-react 1.85.0`** | Radix cung cấp Dialog/Drawer/Tabs/Select/Tooltip đạt chuẩn WAI-ARIA, thay thế logic focus-trap thủ công; Sonner hiển thị thông báo `role="status"` không chặn thao tác |

### 4.4 Bảo tồn CMS Option A & Ma trận Tương thích Baseline

Toàn bộ kiến trúc mới giữ nguyên luồng nghiệp vụ **CMS Option A** và tương thích ngược với bộ kiểm thử **16 AC / 30 subcases / 5 demos / 14 UX AC** (từ [INTEGRATION-HANDOFF.md](../../cms-execution/D-core/INTEGRATION-HANDOFF.md) và [MDV2-UX-01.md](../../specifications/ui-ux/MDV2-UX-01.md)):

| Module CMS Option A | Thiết kế Production (`apps/cms`) | Trạng thái Scope |
|---|---|---|
| **1. `AdminShell` & `Overview`** | Sidebar tiếng Việt (`lang="vi"`), 4 KPI thật từ `/api/v1/cms/overview`, worklist ưu tiên (`leads mới`, `F03 trùng số`, `review`, `thiếu bản dịch`), lối tắt nhanh | **Core MVP** |
| **2. `Content` (Articles & Blocks)** | CRUD bài viết & block (`home-intro`, `service-*`), khóa slug sau publish, workflow `DRAFT → REVIEW → PUBLISHED`, Tiptap whitelist JSON, SEO title/desc | **Core MVP** |
| **3. `Media`** | Upload file thực (WebP/JPEG/PNG qua backend scan & optimize), phân loại bắt buộc `company` vs `illustration` (`AI_ILLUSTRATION_NOTICE`), sửa metadata mặc định không làm đổi bản đã xuất bản, thống kê usage | **Core MVP** |
| **4. `Translation` (5 Locales)** | Panel 5 tab (`vi` gốc bắt buộc, `en`, `zh-Hans`, `ko`, `ja`), trạng thái `MISSING \| DRAFT \| APPROVED`, hiển thị song song bản gốc VI và bản đang xuất bản | **Core MVP** |
| **5. `Jobs & Education`** | Quản lý tin F03 (công nhân) / F04 (nội bộ) và chương trình F06; chuyển `OPEN/ACTIVE` ↔ `CLOSED` kích hoạt Outbox purge Public Web ngay lập tức | **Core MVP** |
| **6. `Leads` (F01–F06 + Sheets)** | 6 tab hàng đợi tách biệt, phát hiện trùng F03 (chuẩn hóa SĐT + mã job), phân công `owner` (workflow data), lịch sử trạng thái, xuất CSV & kích hoạt/theo dõi đồng bộ Google Sheets thủ công | **Core MVP** |
| **7. `Preview`** | Nút `Xem trước bản nháp` gọi `POST /api/v1/cms/content/{id}/preview-token` (hoặc lấy payload xem trước nội tuyến qua `GET /api/v1/cms/content/{id}/preview`) để mở **Authenticated Draft Preview** trên `apps/public-web` (`/_preview/...`) bằng token dùng 1 lần (60s), hỗ trợ chuyển 5 locale trước khi bấm `POST /api/v1/cms/content/{id}/publication` | **Core MVP** |
| **8. `AI Assistant` (Gated)** | Đọc feature flags từ `GET /api/v1/cms/session` (`features.aiAssistant=false` ở MVP). Khi chưa mở khóa thương mại (AC-27 / AI-01..10), route/menu ẩn hoặc hiển thị màn thông báo scope rõ ràng | **Feature-Gated (Phase 2 / Addendum)** |
| **9. `Users & Audit` (Gated)** | Quản lý vòng đời tài khoản `ADMIN` cá nhân hóa (tạo/khóa/mở/đổi mật khẩu) và nhật ký **`audit_event`**, hiển thị có điều kiện theo `users.manage`. Tuân thủ `MDV2-REQ-01` §4: hệ thống **chỉ có một vai trò ủy quyền duy nhất là `ADMIN`** (không có vai trò phân quyền thứ cấp ngoài `ADMIN`) | **Core MVP (Capability-Gated UI)** |

### 4.5 Bảo mật Phiên, Concurrency (`If-Match`) & Guardrails Độ tin cậy

```mermaid
sequenceDiagram
    actor Editor as "Biên tập viên (apps/cms)"
    participant Guard as "EditorGuard + RHF"
    participant Query as "TanStack Query + apiClient"
    participant API as "Spring Boot (/api/v1/cms/**)"

    Editor->>Query: "GET /api/v1/cms/content/ART-01"
    API-->>Query: "200 OK + ETag: \"v12\" + body JSON"
    Editor->>Guard: "Sửa nội dung (isDirty = true)"
    Note over Guard: "Nếu bấm link/Back -> Modal 3 lựa chọn (Ở lại / Lưu & đi / Bỏ)"
    Editor->>Query: "Bấm Lưu nháp -> PATCH /api/v1/cms/content/ART-01 (If-Match: \"v12\", X-CSRF-TOKEN)"
    alt "Không có xung đột"
        API-->>Query: "200 OK + ETag: \"v13\""
        Query-->>Editor: "Toast Sonner: Đã lưu nháp + reset baseline"
    else "Người khác vừa lưu v13"
        API-->>Query: "412 Precondition Failed (ProblemDetail)"
        Query-->>Editor: "Mở Conflict Modal: Tải bản mới hoặc Giữ bản nháp để sao chép"
    else "Phiên hết hạn"
        API-->>Query: "401 Unauthorized"
        Query-->>Editor: "Mở Re-auth Modal (giữ buffer form) hoặc redirect /login"
    end
```

1. **Zero Sensitive Tokens in Browser Storage & Hợp đồng Phiên Thống nhất:**
   - Tuyệt đối **cấm** lưu JWT, access token, session ID hoặc dữ liệu PII nhạy cảm trong `localStorage` hoặc `sessionStorage`.
   - Toàn bộ vòng đời xác thực dùng duy nhất 4 endpoint: `GET /api/v1/cms/session` (kiểm tra phiên + lấy `csrfToken` + feature flags), `POST /api/v1/cms/session` (đăng nhập), `POST /api/v1/cms/session/mfa` (xác thực MFA), và `DELETE /api/v1/cms/session` (đăng xuất).
   - Phiên dựa trên cookie **`__Host-mdv_admin`** (`HttpOnly`, `Secure`, `SameSite=Lax`) kết hợp header **`X-CSRF-TOKEN`** (giữ trong React Context/bộ nhớ từ response `GET/POST /api/v1/cms/session`, không dùng cookie `XSRF-TOKEN`).
2. **Xử lý `401 / 403` Interceptor:**
   - `apiClient` trung tâm bắt `401`: nếu đang ở màn editor có `isDirty === true`, hiển thị modal yêu cầu đăng nhập lại (`POST /api/v1/cms/session`) để **không làm mất công sức soạn thảo**; nếu không dirty, xóa cache TanStack Query và chuyển về `/login`.
   - Khi nhận `403`: hiển thị thông báo quyền hạn chuẩn RFC 9457 Problem Details, không crash trang.
3. **`If-Match` / `ETag` Optimistic Locking (`"v{lock_version}"`):**
   - Mọi bản ghi có khả năng đồng thời chỉnh sửa (`Article`, `Block`, `Job`, `Education`, `Lead`, `MediaAsset`) lưu `etag` định dạng **`"v{lock_version}"`** (ví dụ `"v12"`) từ response header. Mọi lệnh `PUT/PATCH` hoặc `POST /api/v1/cms/content/{id}/publication` đính kèm `If-Match`. Trạng thái `412 Precondition Failed` kích hoạt giao diện đối chiếu xung đột rõ ràng.
4. **`ErrorBoundary` đa tầng:**
   - Bọc toàn ứng dụng bằng `RootErrorBoundary` và từng panel bằng `PanelErrorBoundary` (có nút `Thử lại` gọi `queryErrorResetBoundary`) để lỗi render tại 1 panel (ví dụ bảng Leads) không làm sập shell hoặc mất dữ liệu editor khác.
5. **`EditorGuard` kế thừa từ [src/admin-demo/EditorGuard.tsx](../../../src/admin-demo/EditorGuard.tsx):**
   - Kết hợp `useBlocker` của React Router `7.18.7`, `window.onbeforeunload` và callback `saveDraft()` từ React Hook Form (`handleSubmit`).
6. **`Permission-aware UI` — Tuyên bố ranh giới bảo mật:**
   - Giao diện ẩn/khóa nút (ví dụ `Users & Audit` theo capability `users.manage`) dựa trên dữ liệu trả về từ `GET /api/v1/cms/session` **CHỈ LÀ HỖ TRỢ TRẢI NGHIỆM UX, KHÔNG PHẢI RANH GIỚI BẢO MẬT**. Hệ thống giữ đúng 1 vai trò nghiệp vụ duy nhất `ADMIN` (`MDV2-REQ-01` §4) và mọi kiểm tra bảo mật được thực thi độc lập trên Spring Security server-side (xem [11-security-and-privacy-architecture.md](./11-security-and-privacy-architecture.md)).

### 4.6 Cấu trúc thư mục đề xuất (`apps/cms`)

```text
apps/cms/
├── vite.config.ts                # Vite 8.4.1 build tĩnh + proxy dev /api -> localhost:8080
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── app/
    │   ├── router.tsx            # React Router 7.18.7 routes + lazy feature chunks
    │   ├── providers.tsx         # QueryClientProvider, AuthProvider, Toaster (Sonner)
    │   ├── AdminShell.tsx        # Shell tiếng Việt, sidebar, mobile Radix Drawer, ErrorBoundary
    │   └── RequireAuth.tsx
    ├── shared/
    │   ├── api/                  # fetch wrapper (credentials: 'include', X-CSRF-TOKEN, If-Match, ProblemDetail)
    │   ├── components/           # Radix Dialog/Tabs/Select wrappers, DataTable (TanStack Table), RichTextEditor (Tiptap)
    │   ├── guard/                # EditorGuard (useBlocker + beforeunload)
    │   └── validation/           # Shared Zod schemas (slug, phone, SEO lengths)
    └── features/
        ├── auth/                 # Login page, session status, re-auth modal
        ├── overview/             # 4 KPI cards, urgent worklist
        ├── content/              # Articles + Blocks editor, Tiptap JSON mapping, publish workflow
        ├── media/                # Upload, company vs illustration filter, usage check, MediaPickerModal
        ├── translations/         # 5-locale translation panel & approval toggle
        ├── jobs-education/       # Jobs (F03/F04) & Education (F06) editors
        ├── leads/                # F01–F06 queues, duplicate phone resolution, CSV & Sheets export status
        ├── preview/              # Draft preview bridge -> apps/public-web/_preview
        ├── ai-assistant/         # Gated AI module (tắt mặc định nếu feature flag = false)
        └── users/                # ADMIN account lifecycle & audit_event viewer (capability-gated)
```

---

## 5. Alternatives

| Hạng mục | Lựa chọn đề xuất | Phương án thay thế | Lý do chọn / loại |
|---|---|---|---|
| **Kiến trúc thư mục** | **Feature-Based** | Feature-Sliced Design (FSD) / Atomic | Feature-Based đủ tách bạch theo domain CMS mà không tạo boilerplate 7 tầng của FSD |
| **Server State** | **TanStack Query `5.108.4`** | Redux Toolkit (RTK Query) / Custom Store | TanStack Query nhẹ, hỗ trợ ETag/optimistic update tự nhiên; RTK quá cồng kềnh |
| **Client State** | **React Context + URL** (hoãn Zustand) | Zustand `5.1.0` toàn cục / MobX | Dữ liệu thực ở backend + RHF + Router URL; không cần thêm store trung gian ở MVP |
| **Rich Text** | **Tiptap `3.35.1` (JSON whitelist)** | Raw HTML `<textarea>` / Markdown | JSON whitelist loại bỏ XSS, khớp 1:1 với JSONB PostgreSQL và tách section dịch 5 ngôn ngữ sạch sẽ |
| **UI & Table** | **Radix UI `1.8.1` + TanStack Table `9.3.1`** | Ant Design / MUI / Custom CSS thủ công | Radix nhẹ, không áp đặt theme, giữ 100% thiết kế `packages/design-tokens` của Minh Đức Vina |

---

## 6. Trade-offs

1. **Tách riêng `apps/cms` khỏi `apps/public-web`:** Đòi hỏi cấu hình thêm một virtual host `cms.<domain>` trên Caddy và cơ chế bridge Preview bằng short-lived token sang `apps/public-web/_preview`; đổi lại Public Web hoàn toàn sạch khỏi mã admin và bề mặt tấn công quản trị được cô lập.
2. **Tiptap JSON Whitelist vs HTML Tự do:** Biên tập viên không thể nhúng HTML/iframe tùy ý vào bài viết; đổi lại hệ thống bảo đảm 0% Stored XSS và Public Web Astro render trực tiếp cấu trúc JSON sạch thành HTML semantic chuẩn SEO.
3. **Strict `If-Match` Optimistic Concurrency:** Nếu hai ADMIN mở cùng một bài viết và lưu đè, người lưu sau phải xử lý modal xung đột `412`; đổi lại không bao giờ xảy ra mất dữ liệu âm thầm (*lost update*).

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Mất bài đang viết khi hết phiên đăng nhập (`401`)** | Cao | `apiClient` interceptor chặn redirect cứng khi `isDirty === true`, mở inline Re-auth modal giữ nguyên RHF/Tiptap state trong bộ nhớ |
| **Stored XSS qua paste nội dung từ Word/Web vào Tiptap** | Cao | Schema Tiptap chỉ whitelist node/mark an toàn; Backend chạy thêm schema validation + sanitize URL (`http/https` only) trước khi ghi DB |
| **Lỗi đồng bộ schema Tiptap JSON giữa Editor và Astro Renderer** | Trung bình | Định nghĩa schema chung trong `packages/api-client` (hoặc Zod shared schema) kiểm thử cả hai chiều trong CI |
| **Quản trị viên hiểu nhầm UI ẩn nút = bảo mật** | Trung bình | Ghi nhận rõ trong tài liệu & code review checklist; kiểm thử bảo mật gọi trực tiếp API không qua UI với vai trò không đủ quyền |
| **Regression so với 16 AC / 30 subcases / 5 demos H2** | Trung bình | Giữ ma trận E2E Playwright kiểm đủ 16 AC & 5 kịch bản demo trên bản CMS mới (xem [14-testing-architecture.md](./14-testing-architecture.md)) |

---

## 8. Implementation Guidance

1. **Wrapper `apiClient.ts` duy nhất:**
   - Luôn gửi `credentials: 'include'`.
   - Tự động đính kèm `X-CSRF-TOKEN` cho `POST | PUT | PATCH | DELETE`.
   - Tự động parse lỗi `application/problem+json` (RFC 9457) thành typed `ApiProblemError` để React Hook Form gắn lỗi chính xác vào từng trường (`setError(field, { message })`).
2. **Tích hợp `EditorGuard` với `React Router 7.18.7`:**
   - Dùng `useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)` kết hợp `beforeunload` thay cho hack `popstate` symbol toàn cục ở `src/App.tsx`.
3. **Tiptap Whitelist Schema tối thiểu:**
   - Nodes: `doc`, `paragraph`, `heading` (`level: 2 | 3 | 4`), `bulletList`, `orderedList`, `listItem`, `image` (chỉ nhận `assetId`, `alt`, `caption` từ `MediaPickerModal`).
   - Marks: `bold`, `italic`, `link` (`rel="noopener noreferrer"` cho link ngoài, chặn `javascript:`).
4. **Cấu hình `Feature Flags`:**
   - Tải cấu hình runtime trực tiếp từ `GET /api/v1/cms/session` (trường `features.aiAssistant`, `features.googleSheetsExport`) thay vì gọi endpoint riêng hoặc hardcode ở build time.

---

## 9. Acceptance Criteria

- [ ] **AC-CMS-01 (Origin & Auth):** `apps/cms` chạy trên origin `cms.<domain>`, `0` auth token hoặc PII nhạy cảm trong `localStorage`/`sessionStorage`; toàn bộ mutating requests gửi kèm cookie `__Host-mdv_admin` và header `X-CSRF-TOKEN`.
- [ ] **AC-CMS-02 (Option A & Baseline Parity):** Đáp ứng đủ các module CMS Option A và vượt qua toàn bộ tương đương **16 AC / 30 subcases / 5 demos / 14 UX AC** của H2 QA baseline.
- [ ] **AC-CMS-03 (Concurrency & Guard):** Request sửa dữ liệu đính kèm `If-Match`; khi backend trả `412`, UI hiển thị modal xung đột rõ ràng; `EditorGuard` chặn rời trang khi form `isDirty` trên cả in-app link, browser Back/Forward và đóng tab.
- [ ] **AC-CMS-04 (Rich Text & Sanitization):** Tiptap xuất JSON đúng whitelist schema; dán `<script>` hoặc `onclick=` bị loại bỏ hoàn toàn trước khi render/gửi API.
- [ ] **AC-CMS-05 (Reliability & A11y):** `ErrorBoundary` cô lập lỗi từng panel; toàn bộ Dialog/Drawer/Tabs/Table dùng Radix UI + TanStack Table đạt WCAG 2.1 AA bàn phím (`Escape`, focus trap, focus return, target >= 44px) và giao diện CMS thuần tiếng Việt (`lang="vi"`).

---

## 10. References

- [01-system-context-and-business-domains.md](./01-system-context-and-business-domains.md)
- [04-astro-public-architecture.md](./04-astro-public-architecture.md)
- [06-design-system-and-ui-ux-architecture.md](./06-design-system-and-ui-ux-architecture.md)
- [09-database-architecture-and-erd.md](./09-database-architecture-and-erd.md)
- [10-api-architecture-and-contracts.md](./10-api-architecture-and-contracts.md)
- [11-security-and-privacy-architecture.md](./11-security-and-privacy-architecture.md)
- [14-testing-architecture.md](./14-testing-architecture.md)
- [16-dependency-decision-matrix.md](./16-dependency-decision-matrix.md)
- [19-coding-conventions.md](./19-coding-conventions.md)
- [H2 CMS Integration Handoff](../../cms-execution/D-core/INTEGRATION-HANDOFF.md)
- [W1 CMS Contract](../../cms-execution/D-core/W1-CONTRACT.md)
- [UX/UI Specification (MDV2-UX-01)](../../specifications/ui-ux/MDV2-UX-01.md)
- Source hiện tại: [AdminShell.tsx](../../../src/admin-demo/AdminShell.tsx), [ContentPanel.tsx](../../../src/admin-demo/ContentPanel.tsx), [MediaPanel.tsx](../../../src/admin-demo/MediaPanel.tsx), [TranslationPanel.tsx](../../../src/admin-demo/TranslationPanel.tsx), [JobsPanel.tsx](../../../src/admin-demo/JobsPanel.tsx), [LeadsPanel.tsx](../../../src/admin-demo/LeadsPanel.tsx), [PreviewPanel.tsx](../../../src/admin-demo/PreviewPanel.tsx), [AiPanel.tsx](../../../src/admin-demo/AiPanel.tsx), [EditorGuard.tsx](../../../src/admin-demo/EditorGuard.tsx)
