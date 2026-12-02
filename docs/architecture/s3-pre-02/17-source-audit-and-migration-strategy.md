# 17 — Source Audit and Migration Strategy (S3-PRE-02)

**Document ID:** `S3-PRE-02-17` · **Version:** `v1.0.0-DRAFT` · **Date:** `2026-12-02` · **Status:** `PROPOSED_ARCHITECTURE_NOT_APPROVED_FOR_PROD`  
**Owner:** Worker W1 (A10: Source Audit & Migration) · **Base SHA:** `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab`

---

## 1. Purpose

Tài liệu này thực hiện **kiểm kê toàn diện mã nguồn hiện có (Complete Source Audit)** trên toàn bộ cây `src/`, `public/`, `scripts/`, `tests/`, `package.json` và `vite.config.ts` tại `main@0ae3b3e4`, phân loại từng nhóm tệp theo 6 trạng thái xử lý (`REUSE AS IS`, `REUSE WITH ADAPTER`, `REFACTOR`, `MIGRATE`, `REPLACE`, `ARCHIVE`), đồng thời thiết lập **Chiến lược di trú theo từng Wave (Phased Strangler Migration)** sang kiến trúc mục tiêu (`apps/public-web` Astro 7.4 + `apps/cms` React/Vite + `apps/backend` Spring Modulith + PostgreSQL 18.7). Chiến lược bảo đảm **giữ nguyên bản sắc thị giác Live (`prototype@994141da`, publish `4485f93b`)**, loại bỏ hoàn toàn **Flagship R4**, bảo toàn **Option A CMS QA baseline (16 AC, 30 subcases, 5 demos, 14 UX AC)**, và thực thi cổng kiểm soát bản quyền media (`DEC-CMI-04/05/09`, Issue `#63`).

---

## 2. Scope

- Toàn bộ **130 tệp** trong `src/` (82 tệp gốc, 13 tệp `src/admin-demo/`, 23 tệp `src/i18n-*`, 9 tệp `src/pages/info/`, 3 tệp `src/seo/`).
- Toàn bộ **260+ tài nguyên tĩnh** trong `public/` (`public/assets/` 97 tệp, `public/optimized/` 91 tệp, `public/mirror/` 67 tệp, `public/partners/` 6 tệp, `public/duyet.html`, `public/404.html`, `public/robots.txt`, `public/xem-hero/`).
- Toàn bộ **22 kịch bản** trong `scripts/`, **103 tệp kiểm thử** trong `tests/`, và cấu hình build gốc (`package.json`, `vite.config.ts`, `index.html`, `tsconfig.json`).

---

## 3. Current State (Kiểm kê thực tế tại Workspace)

Qua khảo sát trực tiếp mã nguồn trên nhánh `main@0ae3b3e4`:

1. **Đường cơ sở thị giác (Visual Baseline) vs Rò rỉ Flagship R4:**
   - Đường cơ sở thị giác được PO phê duyệt là **Live (`prototype@994141da4d153c6a148e93dfde270c5578f7d39e`, publish `4485f93bf689acf1719c9344c74369d68a0f5efb`)**. Thiết kế lại **Flagship R4** (`feat/w1-ui01-*`, `integration/ui06-flagship-preview`) đã bị **từ chối và đưa vào lưu trữ (REJECTED/ARCHIVED)**.
   - Phát hiện kiểm kê quan trọng: [src/main.tsx](../../../src/main.tsx) (dòng 11) hiện vẫn import [src/flagshipvisual.css](../../../src/flagshipvisual.css), trong đó dòng 29 chứa biến `--flagship-red` (`outline:2px solid var(--flagship-red)`). Cần rà soát và tách sạch mọi tàn dư Flagship R4 CSS khỏi `packages/design-tokens` và `apps/public-web`, chỉ giữ đúng quy tắc hiển thị chuẩn Live.
2. **Kiến trúc ứng dụng hiện tại (`package.json` & `vite.config.ts`):**
   - `React 19.2.0` + `react-router-dom 7.9.6` + `lucide-react 0.468.0` + `Vite 7.2.2` + `TypeScript 5.9.3`.
   - Cơ chế đa ngôn ngữ hiện tại sử dụng **custom JSX runtime override** (`jsxImportSource: '@i18n'` trong [vite.config.ts](../../../vite.config.ts) trỏ tới [src/i18n-runtime/jsx-runtime.tsx](../../../src/i18n-runtime/jsx-runtime.tsx)) để đánh chặn mọi node chuỗi khi render và tra từ điển `src/i18n-generated/{en,zh,ko,ja}.json` được sinh từ 15 tệp `src/i18n-catalogs/*.json`.
   - SSR/SEO hiện tại chạy lúc build qua `vite build --ssr src/entry-server.tsx` và [scripts/prerender.mjs](../../../scripts/prerender.mjs) ghi hàng trăm file HTML tĩnh vào `dist/` (kèm redirect `/e-brochure` → `/about-us#profile`, alias `/testimonials` → `/partners`, `/job-seekers` → `/jobs`, `/vi` → `/`).
3. **Trạng thái CMS Demo & Option A Baseline:**
   - [src/cms-demo-store.ts](../../../src/cms-demo-store.ts), [src/cms-demo-seeds.ts](../../../src/cms-demo-seeds.ts), [src/cms-public.ts](../../../src/cms-public.ts), [src/demo-submissions.ts](../../../src/demo-submissions.ts), và 13 tệp trong `src/admin-demo/` thực thi đầy đủ mô hình **Option A** đã được H2 xác nhận trên SHA `7c02dbb4` (16/16 AC, 30/30 subcases, 5/5 demos, và bộ quy tắc UX 14 AC responsive `320`–`1920px` + zoom 200% + reduced motion; xem [INTEGRATION-HANDOFF.md](../../cms-execution/D-core/INTEGRATION-HANDOFF.md) và [preview-first-policy.md](../../operations/preview-first-policy.md)).
4. **Rủi ro tài sản Media & Quyền sử dụng (`DEC-CMI-04/05/09`, Issue `#63`):**
   - [src/pages/info/data.ts](../../../src/pages/info/data.ts) (dòng 2–13) và [src/media-manifest.json](../../../src/media-manifest.json) vẫn tham chiếu các ảnh thuộc `public/mirror/www.hr2b.com/wp-content/uploads/...` (67 tệp trong `public/mirror/`). Đây là tài sản tham chiếu từ website bên thứ ba và **tuyệt đối không được xuất bản vào môi trường Production**.
   - Các logo đối tác trong [src/partners.ts](../../../src/partners.ts) và `public/partners/` đã được ghi nguồn tại [partner-assets.md](../../flagship/partner-assets.md), nhưng vẫn phải qua bước kiểm tra quyền thương mại lần cuối (`AC-23`, Issue `#63`) trước khi phát hành chính thức.

---

## 4. Proposed Design

### 4.1 Bảng định nghĩa 6 Phân loại Di trú (Disposition Taxonomy)

| Phân loại | Ý nghĩa kỹ thuật |
|---|---|
| **`REUSE AS IS`** | Giữ nguyên gần như 100% nội dung/logic sang vị trí mới trong Monorepo (chỉ cập nhật đường dẫn import/package). |
| **`REUSE WITH ADAPTER`** | Giữ nguyên thuật toán/quy tắc nghiệp vụ lõi, bọc thêm lớp adapter để tương thích API OpenAPI hoặc Astro runtime. |
| **`REFACTOR`** | Giữ ý đồ nghiệp vụ & giao diện Live, tái cấu trúc từ React SPA sang `.astro` zero-JS hoặc Island tách biệt / Feature Slice. |
| **`MIGRATE`** | Di chuyển dữ liệu mẫu/cấu hình tĩnh (`jobs-data.ts`, `education-data.ts`, `editorial-data.ts`, `i18n-catalogs`) thành Flyway SQL seed hoặc DB schema trong `apps/backend`. |
| **`REPLACE`** | Thay thế hoàn toàn cơ chế giả lập/build-time (`useSyncExternalStore` RAM store, `@i18n` JSX hijack, `prerender.mjs`, `public/mirror/hr2b`) bằng giải pháp Production thực thụ. |
| **`ARCHIVE`** | Loại bỏ khỏi mã nguồn Production, chỉ giữ trong lịch sử Git hoặc thư mục tham khảo (`flagshipvisual.css`, `duyet.html` nếu không còn dùng cho reviewer prototype). |

### 4.2 Ma trận Kiểm kê Toàn bộ Nguồn Hiện tại (`src/`, `public/`, `scripts/`, `tests/`, Config)

| Nhóm tệp nguồn hiện tại | Số lượng / Tệp tiêu biểu | Đích trong Monorepo | Phân loại | Ghi chú kỹ thuật & Lý do |
|---|---|---|---|---|
| **Design Tokens CSS** | `src/brand-colors.css`, `src/brand-type.css` | `packages/design-tokens/src/` | **`REUSE AS IS`** | Chứa bảng màu logo Minh Đức (`#1b489d`, `#bd1e2d`), motion tokens `T0`–`T4`, `@font-face` Inter/Roboto Vietnamese & CJK fallbacks. |
| **Flagship R4 CSS** | `src/flagshipvisual.css` (dòng 29 `--flagship-red`), import tại `src/main.tsx#L11` | *(Không đưa vào target)* | **`ARCHIVE`** | Thuộc nhánh Flagship R4 đã bị từ chối; tách riêng phần style hợp lệ của `PartnersStrip` theo Live `prototype@994141da`, loại bỏ hoàn toàn `--flagship-*`. |
| **Public Stylesheets** | `src/styles.css`, `reference-base.css`, `hero-media.css`, `home-*.css`, `info.css`, `jobs.css`, `editorial-reference.css`, `footer-reference.css`, `contact-*.css`, `education.css`, `Careers.css`, `SupportTools.css`, `locale-selector.css`, `motion.css`, `form-experience-v16.css`, `page-system-v18.css`, `pages/info/*.css` | `apps/public-web/src/styles/` | **`REFACTOR`** | Giữ nguyên layout/spacing/visual rules chuẩn Live (`prototype@994141da`); chuyển sang Scoped Astro CSS / CSS Modules, chuẩn hóa đường dẫn `/WebMinhDuc/` sang `/` qua cấu hình `base`. |
| **Validation Shared** | `src/sharedformvalidation.ts` | `packages/form-validation/src/` | **`REUSE WITH ADAPTER`** | Giữ nguyên regex SĐT VN, email, luật tệp `F04`/`F06` (`<=3`, `5MB`, `15MB`, `JPG/JPEG/PNG/PDF/DOC/DOCX`); bổ sung schema đầy đủ cho `F01`–`F06` và đồng bộ 1-1 với Jakarta Bean Validation ở backend. |
| **Static Layout & Brand** | `src/Footer.tsx`, `PageMasthead.tsx`, `LocalFlag.tsx`, `PartnerLogo.tsx`, `EditorialCard.tsx`, `EditorialDate.tsx`, `RoutedEditorialCard.tsx`, `ServiceShowcase.tsx`, `HomeEditorial.tsx`, `HomeVideoGallery.tsx` | `apps/public-web/src/components/` | **`REFACTOR`** | Chuyển sang `.astro` **Zero-JS** (xem mục 4.3), giữ nguyên HTML semantics và class CSS chuẩn Live. |
| **Interactive Public UI** | `src/Header.tsx`, `HomeHero.tsx`, `PartnersStrip.tsx`, `SupportTools.tsx`, `JobsPages.tsx`, `CareersSections.tsx`, `Education.tsx`, `Contact.tsx`, `Consultation.tsx`, `AttachmentPicker.tsx`, `motion.tsx`, `useHomeCarousel.ts`, `saved-jobs.ts` | `apps/public-web/src/islands/` & `.astro` | **`REFACTOR`** | Tách phần khung tĩnh ra `.astro`, chỉ hydrate React 19 Islands cho vùng tương tác thực sự (bộ lọc, form `F01`–`F06`, hero video, header search/drawer, partners marquee). |
| **Routing & Entry** | `src/App.tsx`, `src/main.tsx`, `src/entry-server.tsx`, `src/index-template.html`, `src/navigation.ts` | `apps/public-web/src/pages/` & `lib/` | **`REPLACE`** *(giữ `navigation.ts` `REUSE WITH ADAPTER`)* | Thay `react-router-dom` SPA + `PageTransition` bằng Astro file-based Hybrid SSR routing; giữ nguyên 7 nhóm / 14 mục con từ `navigation.ts` và các HTTP 301/308 redirects cho `/e-brochure`, `/testimonials`, `/job-seekers`, `/vi`. |
| **Seed Data & Content** | `src/jobs-data.ts`, `src/education-data.ts`, `src/editorial-data.ts`, `src/editorial-content.ts`, `src/pages/info/data.ts`, `src/company.ts`, `src/partners.ts`, `src/video-library.ts`, `src/hero-assets.json` | `apps/backend/src/main/resources/db/migration/` | **`MIGRATE`** | Chuyển sang PostgreSQL seed/content tables qua Flyway; **chỉ seed dữ liệu doanh nghiệp thật đã được PO xác nhận** cho Production (dữ liệu mẫu `MD001`–`MD008` chỉ dùng cho profile `dev`/`staging` với `noindex`). |
| **CMS Admin UI (`admin-demo`)** | `src/AdminDemo.tsx`, `src/admin-demo.css`, `src/admin-demo/{AdminShell,Overview,ContentPanel,JobsPanel,LeadsPanel,MediaPanel,TranslationPanel,PreviewPanel,EditorGuard}.tsx`, `src/admin-demo/*.css` | `apps/cms/src/features/` & `shared/` | **`REFACTOR`** | Tái cấu trúc từ demo monolithic panels sang Feature-Based SPA (`apps/cms`), nối TanStack Query + `packages/api-client` + Spring Session Auth, bảo toàn 100% UX & Option A 16 AC. |
| **CMS Demo Stores** | `src/cms-demo-store.ts`, `src/cms-demo-types.ts`, `src/cms-demo-seeds.ts`, `src/cms-public.ts`, `src/demo-submissions.ts`, `src/admin-demo-data.ts` | `apps/backend` (Domain + PostgreSQL) | **`REPLACE`** | Thay in-memory RAM store & `MD-001`..`MD-006` mock bằng API thực (`/api/v1/cms/**`, `/api/v1/public/**`), bảo toàn logic nghiệp vụ `duplicates()` và `toCsv()` formula guard. **Lưu ý chuẩn hóa SĐT:** `src/admin-demo-data.ts` hiện dùng phép lọc thô `\D` (`phone.replace(/\D/g, '')`), còn Production chuẩn hóa SĐT Việt Nam về **E.164 (`+84` + 9 chữ số, đổi đầu `0` hoặc `84` sang `+84...`)** trước khi tính `phone_hmac` (`HMAC-SHA256`). |
| **AI Mock Module** | `src/cms-demo-ai.ts`, `src/admin-demo/AiPanel.tsx`, `src/admin-demo/ai.css` | `apps/backend/.../ai/` + `apps/cms/src/features/ai-gated/` | **`ARCHIVE` / GATED** | Tắt hoàn toàn mặc định (`minhduc.features.ai.enabled=false`); chỉ giữ tham chiếu thiết kế chờ PO phê duyệt `MDV2-AI-001`. |
| **i18n Runtime & Catalogs** | `src/i18n.tsx`, `src/i18n-runtime/*`, `src/i18n-catalogs/*.json` (15), `src/i18n-generated/*.json` (4) | `apps/public-web/src/i18n/` + `apps/backend/.../localization/` | **`REPLACE`** *(UI catalogs `MIGRATE`)* | Bỏ cơ chế `jsx-runtime.tsx` intercept (`@i18n`); dùng dictionary rõ ràng cho UI labels (`en, zh-Hans, ko, ja`) và DB `localization` cho nội dung CMS kèm fallback `vi`. |
| **SEO & Metadata** | `src/seo/routes.ts`, `src/seo/metadata.ts`, `src/seo/RouteMetadata.tsx` | `apps/public-web/src/layouts/` & `pages/sitemap.xml.ts` | **`REPLACE`** *(giữ cấu trúc JSON-LD `REUSE WITH ADAPTER`)* | Thay `useEffect` DOM mutation bằng Astro SSR `<head>` metadata, `hreflang`, `canonical`, và dynamic `sitemap.xml` truy vấn trực tiếp từ PostgreSQL (không index tin giả). |
| **Public Assets (Brand/Video/Fonts)** | `public/assets/` (97 tệp: logo, favicon, fonts Inter/Roboto, video MP4/WebM, ảnh công ty `minhduc-r2`, `minhduc-v16`, `minhduc-v18`), `public/optimized/` (91), `public/partners/` (6) | `apps/public-web/public/` & `media` service | **`REUSE WITH ADAPTER`** *(qua Rights Gate)* | Xóa prefix `/WebMinhDuc/`, kiểm tra bảng quyền sử dụng (`DEC-CMI-04/05/09`, Issue `#63`); giữ nguyên video gốc 132.13s MP4/WebM và logo tách nền. |
| **Mirrored 3rd-Party Assets** | `public/mirror/www.hr2b.com/**` (67 tệp), `public/mirror/fonts.*` | *(Xóa bỏ trước Production)* | **`REPLACE` / `ARCHIVE`** | Toàn bộ ảnh/tài nguyên mirror từ HR2B **bắt buộc phải thay thế bằng ảnh Minh Đức có bản quyền hoặc ảnh minh họa hợp lệ** trước Production (`AC-23`). |
| **Build & Prerender Scripts** | `package.json`, `vite.config.ts`, `scripts/prerender.mjs`, `scripts/hosting-profile.mjs`, `scripts/sync-pages.mjs`, `scripts/generate-locales.mjs`, `scripts/audit-local-assets.mjs` | Monorepo root + CI workflows | **`REPLACE`** *(giữ `audit-local-assets` `REFACTOR`)* | Thay build SPA + prerender tĩnh bằng `astro build` (Hybrid SSR) + `vite build` (CMS) + `mvnw package` (Backend). |
| **Test Suites** | `tests/*.mjs`, `tests/*.py` (103 tệp, gồm `s2-chromium-e2e.py`, `cms-integration-chromium.py`, `cms-jobs-leads.mjs`, `jobs-logic.mjs`, `v14-forms-demo.mjs`...) | `tests/e2e/` + Backend JUnit/ArchUnit | **`MIGRATE` / `REFACTOR`** | Chuyển các kiểm tra logic thuần (`jobs-logic`, `admin-demo` dedupe/CSV, `sharedformvalidation`) sang Vitest/JUnit; nâng cấp bộ Playwright/Chromium E2E (`cms-integration`, `s2-chromium-e2e`) thành `tests/e2e/` chạy trên stack thật. |

### 4.3 Ánh xạ chi tiết React Components → Astro `.astro` vs React 19 Islands

| Thành phần hiện tại (`src/`) | Đích trong `apps/public-web` | Chiến lược Hydration | Lý do kỹ thuật |
|---|---|---|---|
| `Footer.tsx`, `PageMasthead.tsx`, `EditorialCard.tsx`, `EditorialDate.tsx`, `RoutedEditorialCard.tsx`, `PartnerLogo.tsx`, `LocalFlag.tsx` | `.astro` Components | **Zero-JS (Static HTML/CSS)** | Thuần trình bày nội dung & link HTML; không có state client, giảm 100% JS hydration cost. |
| `AboutPage.tsx`, `ServicesPages.tsx`, `PartnersPage.tsx`, `EditorialPages.tsx`, `HomeEditorial.tsx`, `HomeVideoGallery.tsx`, `ServiceShowcase.tsx` | `.astro` Pages & Components | **Zero-JS** *(ngoại trừ lightbox/video dialog trigger nhỏ nếu có)* | Tối ưu SEO/LCP cho doanh nghiệp và ứng viên; dùng CSS transitions (`motion.css`) + lightweight vanilla `<script>` nhỏ (`< 2 KB`) cho IntersectionObserver reveal hai chiều thay vì hydrate cả cây React `MotionController`. |
| `Header.tsx` | `Header.astro` + `HeaderSearchDrawerIsland.tsx` | **Hybrid (`client:idle` cho Search/Drawer)** | Thanh nav 7 nhóm / 14 mục con hover hoạt động thuần CSS/HTML; chỉ Island xử lý Live Search modal, Saved Jobs badge (`localStorage`), và Mobile Drawer focus-trap. |
| `HomeHero.tsx` | `HomeHeroIsland.tsx` | **`client:load`** | Giữ nguyên state machine 5 giai đoạn (`poster` → `playing` → `paused` → `fallback` → `ended`), điều khiển muted/replay, xử lý `IntersectionObserver` và `prefers-reduced-motion`. |
| `PartnersStrip.tsx` | `PartnersStripIsland.tsx` | **`client:visible`** | Rail tự chạy 22px/giây, kéo thả con trỏ, nút Pause/Resume hiển thị rõ ràng; chỉ hydrate khi cuộn gần tới viewport. |
| `SupportTools.tsx` | `SupportToolsIsland.tsx` | **`client:idle`** | Nút nổi hỗ trợ + ScrollToTop SVG progress ring; không chặn LCP. |
| `JobsPages.tsx` & `CareersSections.tsx` | `.astro` SSR List/Detail + `JobsFilterIsland.tsx` + `FormF03F04Island.tsx` | **`client:load` (chỉ vùng filter/form/save)** | Danh sách job, mô tả SEO 3 mục (`Công việc / Yêu cầu / Quyền lợi`) render SSR từ backend; bộ lọc 6 tiêu chí, nút Lưu việc (`localStorage`), và form `F03`/`F04` chạy trong Island. |
| `Education.tsx` | `.astro` SSR Detail + `FormF05F06Island.tsx` | **`client:visible`** | Nội dung chương trình render SSR; giữ nguyên tách biệt `F05` (tư vấn độc lập) vs `F06` (khóa khi chương trình đóng). |
| `Contact.tsx`, `Consultation.tsx`, `AttachmentPicker.tsx` | `FormF01F02Island.tsx`, `ConsultationIsland.tsx` | **`client:load` / `client:visible`** | Giữ nguyên chuyển đổi chế độ `F01`/`F02`, nháp tạm theo mode (`drafts.current`), focus error/receipt, và file validation `F04`/`F06`. |

### 4.4 Di trú `src/admin-demo/*` & Bảo toàn Option A CMS QA Baseline (16 AC / 30 Subcases / 5 Demos / 14 UX AC)

Quá trình di trú `src/admin-demo/` và `src/cms-demo-*` sang `apps/cms` + `apps/backend` **bắt buộc phải bảo toàn 100% các hành vi đã nghiệm thu trong Option A (CMS H2 Round 2 PASS)** tại [INTEGRATION-HANDOFF.md](../../cms-execution/D-core/INTEGRATION-HANDOFF.md):

| Di sản Option A trong `src/admin-demo/` | Ánh xạ sang `apps/cms` + `apps/backend` | Quy tắc bảo toàn không hồi quy (Parity Invariants) |
|---|---|---|
| `AdminShell.tsx` & `EditorGuard.tsx` (AC-01, AC-12, AC-13, AC-16) | `apps/cms/src/shared/AdminShell.tsx` + `UnsavedChangesGuard` | Luôn cố định giao diện tiếng Việt (`lang="vi"`), drawer mobile `< 801px` có focus trap & Escape restore focus, chặn điều hướng rời editor khi `dirty` với đủ 3 lựa chọn (Lưu nháp / Bỏ thay đổi / Ở lại). Thay nút "Khôi phục mẫu" ở Production bằng thao tác Logout / Discard Draft; chỉ giữ Reset ở môi trường Staging Demo nếu cần. |
| `ContentPanel.tsx` & `PreviewPanel.tsx` (AC-02..04) | `apps/cms/src/features/content/` + `backend.content` | Khóa `slug` sau khi đã có `publishedVersion`; publish validate trực tiếp buffer đang hiển thị; cấp `revisionId` tăng dần; xem trước bản `DRAFT` (kể cả bản dịch chưa duyệt) trên `PreviewPanel` trước khi xuất bản. |
| `TranslationPanel.tsx` (AC-07, AC-16) | `apps/cms/src/features/localization/` + `backend.localization` | Duy trì đối chiếu `vi` gốc và 4 ngôn ngữ (`en`, `zh-Hans`, `ko`, `ja`); hỗ trợ trường hợp bài đã duyệt bản `v1` vẫn giữ bản `v1` trên Public trong khi biên tập bản dịch nháp `v2`. |
| `MediaPanel.tsx` (AC-06) | `apps/cms/src/features/media/` + `backend.media` | Chọn ảnh, cập nhật `defaultAlt`/`defaultCaption` không làm biến đổi bài đã publish trước đó (copy metadata theo revision). Bổ sung quản lý `usage_status` (`APPROVED | PENDING_RIGHTS | REVOKED`) đồng bộ với schema `media_asset`. |
| `JobsPanel.tsx` (AC-05) | `apps/cms/src/features/jobs/` + `apps/cms/src/features/education/` | Giữ khóa `stableJobCode` (`MD001`..) và phân loại `standard` vs `internal`; lưu nháp đóng tin không làm đóng tin đang publish cho tới khi bấm Xuất bản; đồng bộ tức thì tới `F03`/`F04`/`F06` (qua Outbox purge + backend check). |
| `LeadsPanel.tsx` (AC-11) | `apps/cms/src/features/leads/` + `backend.leads` | Giữ đủ 6 hàng đợi (`F01`–`F06`), deep-link `/leads?type=F03&id=...`, bộ lọc kết hợp (hàng đợi, nguồn, người phụ trách, trạng thái, tìm kiếm), cảnh báo trùng `F03` theo `(normalizedPhone + jobId)`, xuất CSV (BOM UTF-8, CRLF, formula-injection guard `^[=+\-@\t\r\n]`), cộng thêm nút Xuất / Retry thủ công Google Sheets 6 tab. |
| **14 UX AC (`320`–`1920px`, 200% zoom, reduced motion)** | Toàn bộ `apps/cms` & `apps/public-web` | Bảng quản trị cuộn cục bộ (không tràn ngang `document`), control chạm tối thiểu `44px`, input font `>= 16px` trên mobile tránh auto-zoom iOS, 0 vi phạm storage/network ngoài ý muốn (AC-15). |

### 4.5 Xử lý Di trú i18n, SEO, Media Rights (`DEC-CMI-04/05/09`, Issue `#63`)

1. **Ngôn ngữ & Định tuyến URL:**
   - Giữ đúng quy ước URL đã xác nhận: tiếng Việt ở gốc (`/`, `/jobs`, `/about-us`), 4 ngôn ngữ còn lại dùng tiền tố `/en`, `/zh`, `/ko`, `/ja` ánh xạ tới `LocaleCode` (`vi`, `en`, `zh-Hans`, `ko`, `ja`).
   - Loại bỏ hoàn toàn `@i18n` `jsx-runtime.tsx` vì nó gây phụ thuộc ẩn vào chuỗi literal tiếng Việt và không tương thích với Astro `.astro` templates. Chuyển 15 tệp `src/i18n-catalogs/*.json` thành từ điển UI chuẩn theo key (`ui.nav.home`, `ui.form.phoneRequired`...) trong `apps/public-web/src/i18n/`, và lưu bản dịch nội dung động trong PostgreSQL (`localization`).
2. **SEO & Redirects:**
   - Bảo toàn 100% bảng redirect từ [src/App.tsx](../../../src/App.tsx) và [scripts/prerender.mjs](../../../scripts/prerender.mjs): `/vi` → `/`, `/e-brochure` (và `/{locale}/e-brochure`) → `/about-us#profile` (cả bản HTML/HTTP 301), `/testimonials` → `/partners`, `/job-seekers` → `/jobs`.
   - Khi chạy chế độ Production, gỡ thẻ `<meta name="robots" content="noindex,nofollow"/>` **chỉ khi** PO phê duyệt phát hành thật và dữ liệu tin giả/ảnh HR2B đã được thay sạch; ở Preview luôn giữ `noindex,nofollow`.
3. **Cổng kiểm soát bản quyền Media (`DEC-CMI-04/05/09`, Issue `#63`):**
   - Trước khi bất kỳ tệp media nào từ `public/` được đưa vào Production (`apps/public-web/public/` hoặc `media` seed), phải đi qua bảng phân loại quyền:
     - **Nhóm A (Cần PO xác nhận nguồn gốc & quyền công bố tại `Issue #63` / `PO-MEDIA-01` / `PO-MEDIA-02`):** Logo Minh Đức, favicon, video giới thiệu Minh Đức, fonts Inter/Roboto (OFL), và các bộ ảnh đội ngũ Minh Đức (`minhduc-r2`, `minhduc-v16`, `minhduc-v18` theo audit nội bộ) → `REUSE WITH ADAPTER` **chỉ sau khi qua cổng xác nhận bản quyền/provenance của PO trước khi phát hành Production** (mặc định đánh dấu `usage_status = PENDING_RIGHTS` cho tới khi được PO xác nhận thành `APPROVED`).
     - **Nhóm B (Cần xác nhận cuối tại Issue `#63` / `AC-23`):** 5 logo đối tác (`partner-assets.md`) và các ảnh phối cảnh minh họa (`industrial-campus`, `learning-space`, `business-team`, `admissions-seminar`) → gắn nhãn `PENDING_PO_SIGNOFF` hoặc giữ chú thích minh họa trung thực.
     - **Nhóm C (Cấm tuyệt đối ở Production):** 67 tệp trong `public/mirror/www.hr2b.com/**` → **`REPLACE` / `ARCHIVE`** (cấm copy vào `apps/public-web`).

### 4.6 Sơ đồ Di trú & Kế hoạch Wave (Phased Strangler Migration)

```mermaid
flowchart LR
    W0["Wave 0: Monorepo & OpenAPI 3.1.1 Contract Lock"]
    W1["Wave 1: Design Tokens, Form Validation & Backend Core (10 Modules + Flyway)"]
    W2["Wave 2: Astro Public Shell (Zero-JS Routes + Live Visual Parity)"]
    W3["Wave 3: React 19 Islands + F01-F06 API & Private Storage"]
    W4["Wave 4: React/Vite CMS SPA + Option A 16-AC & Sheets Export"]
    W5["Wave 5: Media Rights Cutover, Caddy Security & Live Parity QA"]

    W0 --> W1
    W1 --> W2
    W1 --> W4
    W2 --> W3
    W3 --> W5
    W4 --> W5
```

| Wave | Mục tiêu cụ thể | Cổng thoát (Exit Gate) |
|---|---|---|
| **Wave 0 — Foundation** | Dựng Monorepo `pnpm 12.25.1`, khóa `contracts/openapi/openapi.yaml`, sinh `packages/api-client`, dựng khung `apps/backend` + `ArchitectureFitnessTest`. | `pnpm -r build` & `./mvnw test` PASS; 0 broken links. |
| **Wave 1 — Core & Data** | Tách `packages/design-tokens` (sạch `--flagship-*`) & `packages/form-validation`; hoàn thiện 10 Spring Modulith modules + Flyway migrations + Google Sheets 6-tab ACL + Private File Storage. | Testcontainers PostgreSQL & `@ApplicationModuleTest` PASS toàn bộ `INV-*`. |
| **Wave 2 — Public Shell** | Dựng `apps/public-web` (Astro 7.4 Hybrid SSR) cho các trang tĩnh & SSR read (`/`, `/about-us`, `/services/*`, `/news/*`, `/events/*`, `/partners`) khớp pixel/CSS với Live `prototype@994141da`. | `0 KB` JS trên các trang đọc tĩnh; đối chiếu trực quan 5 ngôn ngữ & 4 nhóm thiết bị đạt. |
| **Wave 3 — Public Islands** | Triển khai `HomeHeroIsland`, `HeaderSearchDrawerIsland`, `PartnersStripIsland`, `JobsFilterIsland`, `FormF01..F06` nối thật `POST /api/v1/public/forms/{formCode}/submissions` (và `POST /api/v1/public/forms/F03/jobs/{jobId}/submissions` cho ứng tuyển gắn `jobId`) & upload `F04`/`F06`. | Kiểm thử E2E đủ 6 form, chặn `MD005` (`422 JOB_CLOSED`), chặn `F06` đóng, upload giới hạn `3/5MB/15MB`. |
| **Wave 4 — CMS SPA** | Dựng `apps/cms` trên `cms.<domain>` với Spring Session JDBC + CSRF; hoàn thiện 6 features và kiểm chứng lại toàn bộ **16 AC / 30 subcases / 5 demos / 14 UX AC** của Option A + xuất Sheets 6 tab. | 100% Option A test matrix PASS trên hệ thống thật (Backend + PostgreSQL). |
| **Wave 5 — Cutover & Live Parity** | Xóa sạch `public/mirror/www.hr2b.com`, thay thế dữ liệu mẫu bằng nội dung PO duyệt (`AC-23`), cấu hình Caddy micro-cache + Outbox purge, chạy Playwright E2E + security scan trên Preview trước khi PO duyệt phát hành. | Preview-First evidence đầy đủ + 0 blocker severity + PO sign-off (`MDV2-DEC-*`). |

---

## 5. Alternatives

| Phương án di trú thay thế | Đánh giá | Lý do không chọn |
|---|---|---|
| **Big-Bang Rewrite (Đập bỏ viết mới hoàn toàn không đối chiếu `src/`)** | Đóng băng prototype hiện tại và viết lại từ trang trắng. | Dễ làm mất các chi tiết tinh chỉnh quý giá của Live (`HomeHero` lifecycle 132.13s, `PageTransition` focus/anchor, `EditorGuard` 3 nhánh, formula-safe CSV export, và 16 AC Option A). |
| **Giữ React SPA + nâng cấp `scripts/prerender.mjs` nối API** | Không chuyển sang Astro 7.4 mà chỉ thay `cms-demo-store.ts` bằng `fetch()`. | Vẫn phải tải toàn bộ React Router + JS bundle cho mọi trang đọc SEO, buộc chạy Node prerender lại mỗi khi CMS đổi nội dung, và không tách được bề mặt bảo mật `cms.<domain>`. |
| **Chạy song song 2 CMS (giữ `admin-demo` trong Public Web + thêm CMS mới)** | Giữ `/admin-demo` trong `apps/public-web` lâu dài. | Tạo gánh nặng bảo trì kép và rủi ro nhầm lẫn giữa dữ liệu giả demo với dữ liệu vận hành thật (`D-08`). |

---

## 6. Trade-offs

- **Chuyển đổi `@i18n` JSX hijack sang từ điển tường minh:** Mất công bóc tách key từ 15 file `src/i18n-catalogs/*.json` trong Wave 2, nhưng đổi lại mã nguồn `.astro` và React Island trở nên **tường minh, type-safe, dễ audit bởi con người và AI**, không phụ thuộc hack compiler `jsxImportSource`.
- **Tạm dừng `AiPanel` trong quá trình di trú:** Không đưa mã mô phỏng `src/cms-demo-ai.ts` vào luồng vận hành mặc định giúp rút ngắn đường găng lên Production và tuân thủ chặt ranh giới thương mại `MDV2-AI-001`.

---

## 7. Risks

1. **Rủi ro lệch giao diện so với Live (`prototype@994141da`) khi chuyển từ React sang `.astro`:** *Giảm thiểu:* Giữ nguyên class name và cấu trúc DOM/CSS đã kiểm chứng trong `src/*.css`; chạy visual regression screenshot diff giữa Astro build và Live `prototype@994141da` ở `320`, `390`, `768`, `1024`, `1440`, `1920px`.
2. **Rủi ro sót tệp `public/mirror/www.hr2b.com` hoặc dữ liệu mẫu `MD001`–`MD008` khi lên Production:** *Giảm thiểu:* Viết CI gate script quét toàn bộ bundle/DB seed cấm chuỗi `hr2b` hoặc `mirror/` trước khi deploy Production.
3. **Rủi ro mất tính năng biên trong `AdminDemo` (Option A) khi nối API thật:** *Giảm thiểu:* Dùng chính bộ kịch bản 16 AC / 30 subcases / 5 demos chuyển thể sang Playwright E2E (`tests/e2e/`) làm tiêu chuẩn nghiệm thu bắt buộc cho Wave 4.

---

## 8. Implementation Guidance

1. **Bước đầu tiên trước khi cắt CSS:** Kiểm tra `src/main.tsx`, `src/styles.css`, `src/brand-colors.css`, `src/brand-type.css` và đối chiếu trực tiếp DOM/computed styles trên `prototype@994141da` để bảo đảm `packages/design-tokens` không dính bất kỳ token nào từ `flagshipvisual.css` / Flagship R4.
2. **Giữ bảng Redirects lịch sử:** Trong `apps/public-web`, cấu hình route redirect `301`/`308` (và HTML fallback nếu cần) cho `/e-brochure` → `/about-us#profile`, `/testimonials` → `/partners`, `/job-seekers` → `/jobs`, `/vi` → `/` trên cả 5 ngôn ngữ.
3. **Di trú kiểm thử theo giá trị:**
   - Logic thuần (`tests/jobs-logic.mjs`, `tests/admin-demo.mjs` phần normalize/dedupe/CSV) → Unit tests trong `packages/form-validation` & `apps/backend`.
   - Suite tích hợp trình duyệt (`tests/cms-integration-chromium.py`, `tests/s2-chromium-e2e.py`, `tests/s2-browser-a11y.py`) → Hợp nhất thành `tests/e2e/` chạy trên Playwright đối chiếu cả Public Web và CMS.

---

## 9. Acceptance Criteria

- [ ] **AC-M01:** 100% các tệp trong `src/`, `public/`, `scripts/`, `tests/` đều có phân loại di trú rõ ràng và lộ trình xử lý theo Wave 0–5.
- [ ] **AC-M02:** `apps/public-web` vượt qua kiểm tra **Live Visual Parity** so với `prototype@994141da` và **0 tham chiếu** tới `flagshipvisual.css` hoặc `--flagship-*`.
- [ ] **AC-M03:** Sản phẩm build Production của `apps/public-web` và `apps/backend` chứa **0 tệp** từ `public/mirror/www.hr2b.com/**` và có đầy đủ bằng chứng quyền sử dụng media (`AC-23`, Issue `#63`).
- [ ] **AC-M04:** `apps/cms` + `apps/backend` đạt **16/16 AC, 30/30 subcases, 5/5 demos, và 14 UX AC** tương đương Option A trên hệ thống thật (PostgreSQL + Session Auth + Sheets ACL).

---

## 10. References

- [Package Manifest (`package.json`)](../../../package.json)
- [Vite Configuration (`vite.config.ts`)](../../../vite.config.ts)
- [Application Entry & Routing (`src/App.tsx`)](../../../src/App.tsx)
- [Client Entry (`src/main.tsx`)](../../../src/main.tsx)
- [Shared Form Validation (`src/sharedformvalidation.ts`)](../../../src/sharedformvalidation.ts)
- [CMS Demo Store (`src/cms-demo-store.ts`)](../../../src/cms-demo-store.ts)
- [Prerender Script (`scripts/prerender.mjs`)](../../../scripts/prerender.mjs)
- [CMS D4-D5 Integration Handoff (Option A 16 AC)](../../cms-execution/D-core/INTEGRATION-HANDOFF.md)
- [Partner Assets Provenance](../../flagship/partner-assets.md)
- [Source and Deployment Map](../../operations/SOURCE-AND-DEPLOYMENT-MAP.md)
- [Mandatory Preview-First Development Policy](../../operations/preview-first-policy.md)
