# 04. Kiến trúc Public Web — Astro 7.4.14 Hybrid SSR, Islands & Cache Purge (`apps/public-web`)

**Document ID:** `MDV2-S3PRE02-04`  
**Role:** A02 — Astro Public Web Architecture  
**Status:** Architecture Blueprint (`S3-PRE-02`, RESEARCH, ANALYSIS & SYSTEM DESIGN ONLY)  
**Baseline Code:** `main` @ `0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab` (Visual baseline: `prototype@994141da`, publish `4485f93bf689acf1719c9344c74369d68a0f5efb`)

---

## 1. Purpose

Tài liệu này định nghĩa kiến trúc kỹ thuật chi tiết cho ứng dụng website công khai **`apps/public-web`** của **Minh Đức Vina**, sử dụng **Astro `7.4.14` + TypeScript + `@astrojs/react 7.1.9` (React `19.3.1` Islands)** theo mô hình **Hybrid SSR + HTTP Micro-Cache + Targeted Cache Purge**.

Mục tiêu cốt lõi của kiến trúc này:
1. Loại bỏ gánh nặng JavaScript của mô hình SPA hiện tại, áp dụng nguyên tắc **Zero-JS by default** cho toàn bộ shell điều hướng, nội dung doanh nghiệp, tin tức, dịch vụ và trang chi tiết việc làm.
2. Đảm bảo độ tươi mới dữ liệu gần thời gian thực (đặc biệt ngăn ngừa **stale job-closure race** khi tin tuyển dụng/chương trình tuyển sinh đóng đột xuất) mà không phải rebuild toàn site cho mỗi lần xuất bản từ CMS.
3. Bảo toàn 100% sitemap 7 nhóm / 14 mục con, 5 ngôn ngữ (`vi`, `en`, `zh` → `zh-Hans`, `ko`, `ja`), 6 biểu mẫu F01–F06, luồng Video Hero 132,13 giây và chất lượng SEO/AEO đã kiểm chứng ở baseline Live.

---

## 2. Scope

### Trong phạm vi (In-Scope)
- Kiến trúc rendering Hybrid cho toàn bộ public routes (`/` đến `/terms-of-use`), `/saved-jobs`, route chuyển hướng legacy và **CMS Draft Preview route**.
- Phân ranh giữa `.astro` static/SSR components (kèm progressive vanilla `<script>` `< 2 KB` cho tương tác nhẹ), React `19.3.1` Islands (`JobsFilterIsland`, `Form*Island`, `SavedJobsIsland`) và chiến lược hydration directives (`client:load`, `client:idle`, `client:visible`, `client:media`, `client:only`).
- Adapter runtime: **`@astrojs/node 11.1.15`** (VPS production sau Caddy) và lớp tương thích **`@astrojs/cloudflare 14.4.10`** (Cloudflare Pages Preview theo [Preview-First Policy](../../operations/preview-first-policy.md)) qua abstraction `PublicDataProvider`.
- Chiến lược định tuyến 5 ngôn ngữ (allowlist `(en|zh|ko|ja)`), xử lý `requestedLocale` / `contentLocale` / `fallback` (`noindex, follow`, canonical trỏ về gốc `vi`), `hreflang`, `x-default`, JSON-LD và **`@astrojs/sitemap 3.7.7`**.
- Cơ chế **SSR In-Memory LRU Micro-Cache trên Astro Node** (`s-maxage=300, stale-while-revalidate=60`, Caddy chỉ làm TLS reverse-proxy `Cache-Control` pass-through) và **Targeted Cache Purge Webhook** trực tiếp tới Astro Node từ Transactional Outbox của Spring Boot backend.

### Ngoài phạm vi (Out-of-Scope)
- Ứng dụng quản trị nội bộ `apps/cms` (xem [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md)).
- Hệ thống token và styling chi tiết của từng component (xem [06-design-system-and-ui-ux-architecture.md](./06-design-system-and-ui-ux-architecture.md)).
- Triển khai Spring Boot API, Outbox worker và Redis-free PostgreSQL backend (xem [07-spring-boot-architecture.md](./07-spring-boot-architecture.md), [12-integration-and-async-architecture.md](./12-integration-and-async-architecture.md)).

---

## 3. Current State

Dựa trên kiểm tra trực tiếp mã nguồn tại nhánh `main` (`0ae3b3e4`):

1. **Bundle & Build hiện tại ([package.json](../../../package.json)):**
   - Sử dụng `vite ^7.2.2`, `react ^19.2.0`, `react-router-dom ^7.9.6`.
   - Quy trình build (`tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir .ssr && node scripts/prerender.mjs`) biên dịch toàn bộ Public và `/admin-demo` thành một SPA duy nhất kèm file HTML tĩnh được prerender sẵn.
2. **Định tuyến & Shell ([src/App.tsx](../../../src/App.tsx), [src/navigation.ts](../../../src/navigation.ts)):**
   - Toàn bộ trang nằm trong `<Routes>` client-side với `lazy(...)`, `PageTransition` quản lý cuộn/anchor và `ContactContext` mở modal F01 toàn cục.
   - Menu chính gồm **7 nhóm** (`/`, `/about-us`, `/services`, `/jobs`, `/careers`, `/news`, `/contact`) và **14 mục con** trong `subnavigation`; `sectionHasChild()` gắn active state cho `/education` thuộc `/services`.
   - Các đường dẫn chuyển hướng legacy: `/e-brochure` → `/about-us#profile`, `/testimonials` → `/partners`, `/job-seekers` → `/jobs`, `/vi` → `/`.
3. **Đa ngôn ngữ & SEO ([src/i18n-runtime/paths.ts](../../../src/i18n-runtime/paths.ts), [src/i18n.tsx](../../../src/i18n.tsx), [src/seo/metadata.ts](../../../src/seo/metadata.ts)):**
   - 5 locale URL: `['vi', 'en', 'zh', 'ko', 'ja']`. Tiếng Việt không có tiền tố (`/`), các ngôn ngữ khác có tiền tố (`/en/...`, `/zh/...`, `/ko/...`, `/ja/...`).
   - Ánh xạ thẻ ngôn ngữ HTML: `languageTags` chuyển `zh` → `zh-Hans`.
   - `LanguageSelector` dùng thẻ `<a href>` full-reload để reset router basename khi đổi ngôn ngữ.
   - `localizedSeo()` dựng `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, `Article` JSON-LD cùng `alternates` (`hreflang`) và `x-default`.
4. **Thành phần tương tác & Dữ liệu mẫu:**
   - [src/HomeHero.tsx](../../../src/HomeHero.tsx): Quản lý vòng đời video 132,13s (`poster | playing | paused | fallback | ended`), tự động kiểm tra `prefers-reduced-motion`, `navigator.connection.saveData`, `IntersectionObserver`, tạm dừng khi cuộn xuống (`>= 80px`), hoãn đổi chiều cao end-card nếu tab đang ẩn.
   - [src/JobsPages.tsx](../../../src/JobsPages.tsx): Bộ lọc kết hợp (`location`, `type`, `industrialPark`, `skillLevel`, `employmentType`, `shift`, `schedule`, `status`, `q`), bookmark `localStorage` qua [src/saved-jobs.ts](../../../src/saved-jobs.ts) (`minhduc.saved-jobs.v1`), modal ứng tuyển F03/F04.
   - [src/Contact.tsx](../../../src/Contact.tsx), [src/Education.tsx](../../../src/Education.tsx), [src/Consultation.tsx](../../../src/Consultation.tsx): 6 biểu mẫu F01–F06 dùng validation dùng chung từ [src/sharedformvalidation.ts](../../../src/sharedformvalidation.ts) và tạo biên nhận bộ nhớ phiên (`DEMO-0001`).
   - [src/SupportTools.tsx](../../../src/SupportTools.tsx): Nút `ScrollToTop` kèm vòng SVG tiến độ và launcher hỗ trợ nhanh (Hotline, Zalo, Facebook, Tư vấn).

**Hạn chế kiến trúc hiện tại cho Production:**
- Trang tĩnh đọc `cms-demo-store.ts` trong bộ nhớ trình duyệt; không thể đồng bộ đóng/mở việc làm (`MD001`–`MD008`) từ cơ sở dữ liệu PostgreSQL mà không rebuild.
- Mọi trang tin tức, giới thiệu, dịch vụ đều phải tải runtime React + React Router (~hàng chục KB JS không cần thiết cho nội dung đọc).
- Đường dẫn `/admin-demo` nằm chung bundle với public web.

---

## 4. Proposed Design

### 4.1 Kiến trúc tổng thể & Topology Triển khai

`apps/public-web` chạy tách biệt hoàn toàn với `apps/cms` (xem [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md)), giao tiếp với Spring Boot Backend qua REST JSON nội bộ (`BACKEND_INTERNAL_URL`, kết nối localhost/Docker private network trên VPS hoặc HTTPS mTLS/service token nếu Preview có Staging API).

- **Sở hữu Cache trên VPS Production:** **Astro Node (`@astrojs/node 11.1.15`) sở hữu bộ nhớ đệm SSR (In-Memory LRU Cache)** đánh khóa theo `path + locale + query`. **Caddy thuần túy đóng vai trò TLS reverse-proxy với `Cache-Control` pass-through** (vanilla Caddy không double-cache HTML) và **chặn `/internal/*` từ ngoài Internet bằng `403 Forbidden`**.
- **Purge trực tiếp:** Spring Boot Outbox Worker gọi `POST http://public-web:4321/internal/cache/purge` trực tiếp vào Astro Node qua mạng nội bộ để xóa đúng các mục LRU bị ảnh hưởng.

```mermaid
flowchart LR
    User["Trình duyệt / Search Bot"] -->|"HTTPS"| Caddy["Caddy Edge TLS Reverse Proxy\n(Cache-Control Pass-Through, /internal/* -> 403)"]
    Caddy -->|"Forward Request"| Astro["Astro 7.4.14 SSR\n(@astrojs/node 11.1.15 + In-Memory LRU Cache)"]
    Astro -->|"LRU Cache HIT (s-maxage=300)"| Caddy
    Astro -->|"LRU Cache MISS / private no-store"| Backend["Spring Boot 4.2.0 API"]
    Backend -->|"SQL Read"| DB[("PostgreSQL 18.7")]
    Backend -->|"Outbox Event -> POST http://public-web:4321/internal/cache/purge"| Astro
```

### 4.2 Ma trận chiến lược Render theo từng Route

Astro được cấu hình ở chế độ **`output: 'server'`** (Hybrid mode trong Astro 7: mặc định SSR động, route nào tĩnh thuần túy sẽ khai báo `export const prerender = true`).

| Nhóm Route | Chế độ Render | Cache Header (`Cache-Control` / `X-Robots-Tag`) | Lý do kỹ thuật |
|---|---|---|---|
| `/`, `/about-us`, `/services`, `/services/[slug]`, `/partners` | **SSR + Astro Node LRU Cache** | `public, max-age=0, s-maxage=300, stale-while-revalidate=60` | Nội dung block trang chủ & dịch vụ có thể cập nhật từ CMS; Astro LRU gắn tag nội bộ (`home`, `services`) để Outbox purge ngay sau publish |
| `/jobs`, `/jobs/[slug]`, `/careers` | **SSR + Astro Node LRU Cache** | `public, max-age=0, s-maxage=300, stale-while-revalidate=60` | Ngăn chặn stale job-closure race: khi ADMIN đóng tin tuyển dụng, Outbox purge xóa khóa LRU (`jobs:list`, `job:{slug}`) ngay lập tức |
| `/education`, `/education/[slug]` | **SSR + Astro Node LRU Cache** | `public, max-age=0, s-maxage=300, stale-while-revalidate=60` | Đồng bộ trạng thái `open / closed` cho form F06 |
| `/news`, `/news/[slug]`, `/events`, `/events/[slug]` | **SSR + Astro Node LRU Cache** | `public, max-age=0, s-maxage=300, stale-while-revalidate=60` | Xuất bản tin mới hoặc sửa bài hiển thị ngay sau purge, không chờ full site rebuild |
| `/contact`, `/consultation` | **SSR + Astro Node LRU Cache** | `public, max-age=0, s-maxage=300, stale-while-revalidate=60` | HTML shell tĩnh theo locale; form F01/F02/đặt lịch chạy dưới dạng React Island gửi trực tiếp API |
| `/privacy-policy`, `/terms-of-use`, `/404` | **Static (`prerender = true`)** | `public, max-age=3600, stale-while-revalidate=86400` | Nội dung pháp lý ít thay đổi, phục vụ trực tiếp từ file tĩnh |
| `/saved-jobs` (và `/en/saved-jobs`, ...) | **Private SSR (Bypass LRU Cache)** | `private, no-store` · `X-Robots-Tag: noindex, nofollow` | Danh sách ID việc làm lưu trong `localStorage` của từng trình duyệt; `SavedJobsIsland` gọi API kiểm tra trạng thái thực |
| `/_preview/[kind]/[entityId]` | **Private Authenticated SSR (Bypass LRU)** | `private, no-store` · `X-Robots-Tag: noindex, nofollow` · `Referrer-Policy: no-referrer` | Nhận `previewToken` dùng 1 lần (60s) từ `apps/cms`, Astro SSR xác thực server-to-server qua `GET /internal/preview/{kind}/{id}?token=...` |
| `/e-brochure` → `/about-us#profile`, `/job-seekers` → `/jobs`, `/vi` → `/` | **HTTP Redirect (`301`/`302`)** | `public, max-age=86400` | Bảo toàn tương thích liên kết cũ đúng như [src/App.tsx](../../../src/App.tsx) |
| `/testimonials` → `/partners` | **HTTP Redirect `301` (SEO Improvement)** | `public, max-age=86400` | Cải thiện SEO có chủ đích so với `src/App.tsx` (trước đây render trùng `<PartnersPage/>` ở 2 URL gây rủi ro duplicate content) |

*(Lưu ý: Mọi route public đều có tiền tố allowlist `/(en|zh|ko|ja)/...`; tiền tố `vi` không tồn tại ngoại trừ redirect `/vi` → `/`.)*

### 4.3 Quy tắc Anti-SPA nghiêm ngặt & Kiến trúc Islands

**Nguyên tắc bất biến:**
- **Cấm `react-router-dom` và cấm Astro `<ClientRouter />` (`astro:transitions`):** Điều hướng giữa các trang sử dụng `<a href>` chuẩn HTML để tránh giữ state/scroll leak giữa 5 locale. Nếu bật chuyển cảnh giữa các trang, chỉ sử dụng **pure CSS `@view-transition { navigation: auto; }`** bọc trong `@media (prefers-reduced-motion: no-preference)`.
- **Trang nội dung thuần túy = `0 KB` React Runtime:** Toàn bộ shell, menu, search trigger, scroll-to-top và animation số chỉ dùng `.astro` + progressive vanilla `<script>` (`< 2 KB`). **React `19.3.1` Islands chỉ được phép nạp tại các route việc làm, biểu mẫu F01–F06 và việc đã lưu.**

#### A. Thành phần `.astro` thuần & Progressive Vanilla `<script>` (`< 2 KB`, 0 KB React)
- **Zero-JS `.astro`:** `BaseLayout.astro`, `PageMasthead.astro`, `SiteFooter.astro`, `ServiceCards.astro`, `ServiceComparisonTable.astro`, `EditorialCard.astro`, `ArticleProse.astro`, `EventDetail.astro`, `JobCard.astro`, `JobDetailProse.astro`. (Các trang dịch vụ/tin tức dùng `<a href="/contact?service=...">` dẫn sang trang liên hệ thay vì nhúng React modal toàn cục.)
- **Progressive Vanilla `<script>` (`< 2 KB`, hoạt động tốt ngay cả trước/khi lỗi script):**
  - `SiteHeader.astro`: 7 nhóm menu + 14 submenu hover CSS thuần, `<a href>` chuyển 5 ngôn ngữ; script nhỏ (`< 1 KB`) chỉ xử lý focus-trap Drawer mobile, Escape và mở hộp thoại Search.
  - `SupportTools.astro`: Nút `ScrollToTop` vòng SVG tiến độ + launcher hỗ trợ nhanh (Hotline, Zalo, Facebook, link `/contact`), không dùng React.
  - `AnimatedMetric.astro`: SSR render sẵn giá trị cuối (`1200+`, `80+`, `15+`, `95%`); `IntersectionObserver` vanilla (`< 0.5 KB`) chạy animation tăng số khi vào viewport (tôn trọng `prefers-reduced-motion`).
  - `HomeHero.astro` & `PartnersStrip.astro` / `VideoGallery.astro`: Vòng đời video 132,13s (`poster | playing | paused | fallback | ended`, tắt autoplay khi `saveData`/`prefers-reduced-motion`, pause khi cuộn `>= 80px`, deferred end-card khi tab ẩn) và rail tự chạy có nút Pause được viết bằng vanilla DOM `<script>` nhẹ, giúp trang `/` và trang nội dung không cần nạp React cho phần trình bày.
- **Loại bỏ khỏi MVP Production:** `NewsletterModalIsland` bị **gỡ bỏ** khỏi MVP Production vì nằm ngoài 6 biểu mẫu xác nhận F01–F06 của [Master Requirements (MDV2-REQ-01)](../../requirements/master-requirements.md).

#### B. Ma trận React `19.3.1` Islands (Chỉ dành cho JobsFilter, Forms F01–F06 & SavedJobs)

| Island Component | Vị trí sử dụng | Directive đề xuất | Đánh giá kỹ thuật |
|---|---|---|---|
| `JobsFilterIsland.tsx` | `/jobs`, `/careers` | `client:load` | Lọc kết hợp (`location`, `type`, `industrialPark`, `skillLevel`, `employmentType`, `shift`, `schedule`, `status`, `q`), đồng bộ URLSearchParams và nút Save bookmark |
| `SavedJobsIsland.tsx` | `/saved-jobs` | `client:load` | Đọc `localStorage` (`minhduc.saved-jobs.v1`) và gọi API kiểm tra trạng thái thực (`ACTIVE`/`CLOSED`) của từng job đã lưu |
| `FormF01F02Island.tsx` | `/`, `/about-us#business-contact`, `/contact`, `/consultation` | `client:visible` (hoặc `client:load` tại `/contact`, `/consultation`) | Xử lý F01 (nhu cầu doanh nghiệp), F02 (liên hệ chung) và luồng chọn ngày/giờ đặt lịch tư vấn |
| `JobApplyIsland.tsx` | `/jobs/[slug]`, `/careers` (F03, F04) | `client:visible` | Nút CTA tĩnh từ SSR; hydrate form ứng tuyển F03 (`POST /api/v1/public/forms/F03/jobs/{jobId}/submissions`) hoặc F04 (có tệp CV), xử lý lỗi `422 JOB_CLOSED` |
| `EducationFormIsland.tsx` | `/education`, `/education/[slug]` (F05, F06) | `client:visible` | Quản lý tab `F05 / F06`, `AttachmentPicker` metadata check (tối đa 3 tệp, 5 MB/tệp, 15 MB tổng cho F06) |

**Quy tắc đánh giá `client:media` và `client:only`:**
- **`client:media`:** Không cần thiết khi Drawer mobile đã chuyển sang vanilla `<script>` trong `SiteHeader.astro` (`< 1 KB`).
- **`client:only="react"`:** **Cấm dùng** trên toàn bộ `apps/public-web` (ngay cả `/saved-jobs` vẫn render khung SSR `private, no-store` kèm `role="status"` loading từ `SavedJobsIsland` để giữ 0 CLS).

### 4.4 Đa ngôn ngữ 5 Locale, Fallback Nội dung & SEO/AEO

```mermaid
flowchart TD
    Req["Request URL: /zh/news/bai-viet-a"] --> Parse["Middleware allowlist (en|zh|ko|ja): requestedLocale = zh (html lang=zh-Hans)"]
    Parse --> API["PublicDataProvider: GET /api/v1/public/content/bai-viet-a?locale=zh-Hans"]
    API --> Check{"Bản dịch zh-Hans đã APPROVED?"}
    Check -->|"Có"| RenderLoc["Render với contentLocale=zh-Hans, fallback=false"]
    Check -->|"Chưa có / chưa duyệt"| RenderFb["Render bản gốc VI với contentLocale=vi, fallback=true"]
    RenderLoc --> SEO1["Self-canonical + 5 hreflang + x-default(vi) + Sitemap INCLUDED"]
    RenderFb --> SEO2["noindex, follow + canonical -> bản gốc VI + Bỏ khỏi hreflang & Sitemap"]
```

1. **Ánh xạ Locale & Allowlist Middleware:**
   - `middleware.ts` chỉ nhận đúng allowlist tiền tố **`(en|zh|ko|ja)`**; mọi đường dẫn không bắt đầu bằng allowlist này (trừ `/vi` redirect `301` → `/`) mặc định thuộc `vi`.
   - URL segment `vi` (không tiền tố) ↔ `html lang="vi"` ↔ API `locale=vi`.
   - URL segment `en` (`/en/...`) ↔ `html lang="en"` ↔ API `locale=en`.
   - URL segment `zh` (`/zh/...`) ↔ `html lang="zh-Hans"` ↔ API `locale=zh-Hans` (khớp hoàn toàn với `languageTags` trong [src/i18n-runtime/paths.ts](../../../src/i18n-runtime/paths.ts) và `CmsLocale` trong [src/cms-demo-types.ts](../../../src/cms-demo-types.ts)).
   - URL segment `ko` (`/ko/...`) ↔ `html lang="ko"` ↔ API `locale=ko`.
   - URL segment `ja` (`/ja/...`) ↔ `html lang="ja"` ↔ API `locale=ja`.
2. **Tách bạch `requestedLocale` và `contentLocale`:**
   - Shell UI (header, footer, breadcrumb, lỗi form, nút bấm, banner thông báo fallback) luôn hiển thị theo `requestedLocale` từ bộ từ điển tĩnh nội bộ tại **`apps/public-web/src/i18n/`** (không tạo package rời `packages/i18n-shared`).
   - Khối nội dung bài viết/việc làm/chương trình từ API (`GET /api/v1/public/content/{slug}`) trả về `{ requestedLocale, contentLocale, fallback, data }`. Khi `fallback === true`, phần nội dung bọc trong thẻ `<article lang={contentLocale}>` (ví dụ `lang="vi"`) để trình đọc màn hình đọc đúng phát âm và giữ font CJK/Việt chính xác, đồng thời hiển thị banner giải thích bằng `requestedLocale`.
3. **Chính sách Canonical, `hreflang` & `@astrojs/sitemap 3.7.7` (Khớp `S3-ADR-013` / `S3-PO-03`):**
   - **Khi `fallback === false` (đã dịch & duyệt):** Phát sinh self-referencing `<link rel="canonical">`, đủ thẻ `<link rel="alternate" hreflang="...">` cho các locale đã có bản dịch duyệt (`vi` luôn có) + `x-default` trỏ về URL gốc tiếng Việt.
   - **Khi `fallback === true` (chưa dịch hoặc chưa duyệt):** Bắt buộc phát sinh **`<meta name="robots" content="noindex, follow">`** (và header `X-Robots-Tag: noindex, follow`), đặt **`<link rel="canonical">` trỏ về URL bản gốc tiếng Việt (`vi`)**, **loại bỏ** URL fallback này khỏi `hreflang` alternates và **loại trừ** khỏi `@astrojs/sitemap 3.7.7` để tránh phạt trùng lặp nội dung (duplicate content) trên công cụ tìm kiếm.
   - **Sitemap động / `@astrojs/sitemap 3.7.7`:** Kết hợp `@astrojs/sitemap` (cho các route tĩnh/cố định) với **Dynamic Sitemap Endpoint (`/sitemap.xml` & `/sitemap-dynamic.xml`)** đọc từ Backend Public Index. Bộ lọc sitemap **bắt buộc loại trừ**:
     - Route `/_preview/**`, `/saved-jobs`, `/404`, route có query string (`?skillLevel=...`, `?q=...`).
     - Các URL redirect (`/e-brochure`, `/testimonials`, `/job-seekers`, `/vi`).
     - Toàn bộ bản ghi `draft` / `review` và **toàn bộ trang locale đang `fallback === true`**.
   - **Structured Data (`JSON-LD`):** Kế thừa `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, `Article` từ [src/seo/metadata.ts](../../../src/seo/metadata.ts). Chỉ phát sinh schema `JobPosting` cho các việc làm **thực tế đã được phê duyệt sản xuất** (`isSynthetic === false && status === 'active'`).

### 4.5 Targeted Cache Purge & Chống Stale Job-Closure Race

Để khắc phục nhược điểm của `s-maxage=300` (có thể giữ HTML tin đã đóng tối đa 5 phút nếu không purge), hệ thống sử dụng luồng purge tức thời từ Transactional Outbox tới Astro Node (chi tiết backend ở [12-integration-and-async-architecture.md](./12-integration-and-async-architecture.md)):

```mermaid
sequenceDiagram
    actor Admin as "ADMIN (apps/cms)"
    participant API as "Spring Boot API"
    participant Outbox as "PostgreSQL Outbox"
    participant Astro as "Astro Node LRU Cache"
    participant Island as "JobApplyIsland (Browser)"

    Admin->>API: "PATCH /api/v1/cms/jobs/MD001 (status=CLOSED)"
    API->>Outbox: "COMMIT Job=CLOSED + Outbox(CACHE_PURGE, tags=[job:MD001, jobs:list, home])"
    Outbox->>Astro: "POST http://public-web:4321/internal/cache/purge (HMAC-SHA256) tags=[job:MD001, jobs:list]"
    Astro-->>Outbox: "200 OK (LRU Evicted)"
    Note over Astro,Island: "Nếu user đã mở tab trước khi purge (race window ngắn):"
    Island->>API: "POST /api/v1/public/forms/F03/jobs/MD001/submissions"
    API-->>Island: "422 Unprocessable Entity (ProblemDetail: JOB_CLOSED)"
    Island-->>Island: "Khóa form, hiện thông báo tin đã đóng theo locale"
```

### 4.6 Tương thích Adapter VPS (`@astrojs/node`) & Preview (`@astrojs/cloudflare`)

Để bảo đảm Preview trên Cloudflare Pages chạy ổn định ngay cả khi chưa dựng Backend Staging (hoặc chạy độc lập theo [Preview-First Policy](../../operations/preview-first-policy.md)), `apps/public-web` định nghĩa interface **`PublicDataProvider`**:

| Khía cạnh | Production VPS (`@astrojs/node 11.1.15`) | Preview (`@astrojs/cloudflare 14.4.10`) | Quy tắc tương thích trong `apps/public-web` |
|---|---|---|---|
| **Entry & Build** | `node ./dist/server/entry.mjs` (standalone HTTP trên loopback `127.0.0.1:4321`) | Cloudflare Pages `_worker.js` | Chọn adapter qua env `ASTRO_ADAPTER=node \| cloudflare` trong `astro.config.mjs` |
| **`PublicDataProvider`** | **`HttpApiDataProvider`**: gọi REST API Spring Boot (`BACKEND_INTERNAL_URL`) | **`HttpApiDataProvider`** (nếu có Staging API URL) hoặc **`PreviewSeedDataProvider`** (dữ liệu seed tĩnh đóng gói sẵn khi chạy độc lập) | Mọi `.astro` page chỉ gọi `dataProvider.getJob()`, `dataProvider.getContent()`, không `fetch` trực tiếp rải rác |
| **Biến môi trường** | `process.env.BACKEND_INTERNAL_URL` | `Astro.locals.runtime.env.BACKEND_INTERNAL_URL` | Dùng helper `getServerEnv(Astro.locals, key)` duy nhất trong `src/lib/env.ts` |
| **Xử lý ảnh** | Pre-optimized WebP từ Media pipeline (`sharp` lúc build/upload, không xử lý `sharp` runtime trên Worker) | Tương thích 100% vì Worker không chạy `sharp` runtime | Dùng ảnh tĩnh WebP đã chuẩn hóa `width/height/srcset` |
| **HTTP Cache & Purge** | Astro Node In-Memory LRU Cache + `POST /internal/cache/purge` (HMAC-SHA256) | **No-op `/internal/cache/purge`** (Worker stateless, Preview dùng cache ngắn `s-maxage=60` + `noindex, nofollow`) | Handler `/internal/cache/purge` kiểm tra adapter flag và trả no-op an toàn trên Cloudflare |

### 4.7 Cấu trúc thư mục đề xuất (`apps/public-web`)

```text
apps/public-web/
├── astro.config.mjs              # Hybrid SSR, node/cloudflare adapter switch, @astrojs/react, @astrojs/sitemap
├── tsconfig.json                 # Extends ../../tsconfig.base.json (strict)
└── src/
    ├── middleware.ts             # Allowlist (en|zh|ko|ja), redirect legacy (301 /testimonials), Cache-Control & security headers
    ├── env.d.ts
    ├── i18n/                     # Locale catalogs (vi, en, zh, ko, ja) & path helpers (nội bộ public-web)
    ├── lib/
    │   ├── env.ts                # Runtime env abstraction (Node vs Cloudflare)
    │   ├── cache.ts              # In-memory LRU cache + Surrogate-Key tag eviction (Node only)
    │   ├── data-provider.ts      # PublicDataProvider (HttpApiDataProvider vs PreviewSeedDataProvider)
    │   ├── api-client.ts         # Typed OpenAPI client from packages/api-client (timeout, ETag)
    │   └── seo.ts                # Canonical (vi for fallback), hreflang, x-default, noindex fallback, JSON-LD
    ├── layouts/
    │   └── BaseLayout.astro      # HTML shell, font preload, OG/JSON-LD, SiteHeader, SiteFooter, SupportTools
    ├── components/
    │   ├── astro/                # Zero-React components (SiteHeader, SupportTools, HomeHero, AnimatedMetric, JobCard, EditorialCard...)
    │   └── islands/              # React 19 Islands strictly for JobsFilter, SavedJobs & Forms F01–F06
    └── pages/
        ├── [...locale]/          # Dynamic locale routing (vi unprefixed, en, zh, ko, ja allowlist)
        │   ├── index.astro
        │   ├── about-us.astro
        │   ├── services/
        │   ├── jobs/
        │   ├── careers.astro
        │   ├── education/
        │   ├── news/
        │   ├── events/
        │   ├── partners.astro
        │   ├── contact.astro
        │   ├── consultation.astro
        │   ├── saved-jobs.astro  # private, no-store, noindex
        │   ├── privacy-policy.astro # export const prerender = true
        │   └── terms-of-use.astro   # export const prerender = true
        ├── internal/
        │   └── cache/purge.ts    # POST /internal/cache/purge (HMAC verified on Node; no-op on Cloudflare; blocked 403 at Caddy)
        ├── _preview/
        │   └── [kind]/[id].astro # Authenticated Draft Preview via 60s single-use previewToken (private, no-store, noindex)
        ├── sitemap.xml.ts        # Dynamic sitemap hợp nhất static + active translated slugs (excludes fallback)
        └── 404.astro             # export const prerender = true
```

---

## 5. Alternatives

| Phương án | Ưu điểm | Nhược điểm | Kết luận |
|---|---|---|---|
| **A. Astro 7 Hybrid SSR + Micro-Cache + Outbox Purge (Đề xuất)** | Zero-JS mặc định cho nội dung tĩnh; Islands React 19 cho form/hero/filter; purge tức thì khi đóng job; nhẹ RAM/CPU trên VPS | Quản lý ranh giới `.astro` vs `*Island.tsx` và cấu hình Caddy cache/purge | **CHỌN** |
| **B. Next.js 15/16 App Router Full-Stack** | Hệ sinh thái lớn, một ngôn ngữ cho RSC + client | Tải React runtime/RSC payload ngay cả trên trang đọc thuần túy; rủi ro CVEs/complexity của Server Actions; chi phí tách biệt khỏi Spring Boot API không cần thiết (đã bác bỏ trong Issue #62) | **LOẠI** |
| **C. Astro Pure SSG (Static Rebuild mỗi lần publish)** | Tốc độ CDN tuyệt đối | Rebuild chậm khi bài viết/việc làm tăng; **rủi ro stale job-closure race** kéo dài nhiều phút; tốn tài nguyên CI/CD mỗi khi nhân sự sửa 1 tin tuyển dụng | **LOẠI** |
| **D. Giữ nguyên React + Vite SPA + `scripts/prerender.mjs`** | Không cần migrate framework | Ship toàn bộ JS app cho mọi trang; dữ liệu sau prerender vẫn phụ thuộc static JSON hoặc client fetch gây CLS/chậm SEO | **LOẠI** |

---

## 6. Trade-offs

1. **MPA Page Loads vs SPA Transitions:** Bỏ `react-router-dom` và Astro `<ClientRouter />` giúp các trang nội dung đạt `0 KB` React runtime và loại bỏ rò rỉ state giữa 5 locale, đổi lại mỗi chuyển trang thực hiện HTTP navigation chuẩn (được bù đắp bằng Astro Node LRU `s-maxage=300` TTFB < 30ms, pure CSS `@view-transition` và `localStorage` của `saved-jobs`).
2. **Astro Node In-Memory LRU (`s-maxage=300`) vs Caddy Cache / No-Cache SSR:** Đặt LRU cache trực tiếp trong Astro Node giúp kiểm soát `Surrogate-Key` purge chính xác mà không cần plugin Caddy tùy biến hay Redis; đánh đổi giới hạn cache nằm trong RAM một process Node (phù hợp quy mô VPS MVP) và vẫn an toàn tuyệt đối nhờ backend trả `422 JOB_CLOSED` khi submit form.
3. **Dual-Adapter (`@astrojs/node` + `@astrojs/cloudflare`) + `PublicDataProvider`:** Giữ cho Preview trên Cloudflare Pages chạy đúng code SSR thật kể cả khi chưa có Backend Staging (qua `PreviewSeedDataProvider`), đòi hỏi kỷ luật không dùng API đặc thù Node trong SSR runtime chung.

---

## 7. Risks

| Rủi ro | Mức độ | Biện pháp giảm thiểu |
|---|---|---|
| **Stale Job-Closure Race** (người dùng thấy nút "Ứng tuyển" trên trang cache dù job vừa đóng) | Cao | (1) Outbox webhook gọi trực tiếp `POST http://public-web:4321/internal/cache/purge` xóa LRU ngay lập tức; (2) `JobApplyIsland` kiểm tra trạng thái job live khi mở modal; (3) Backend trả `422 Unprocessable Entity` (`JOB_CLOSED`) khi submit F03/F04/F06 vào entity đã đóng |
| **Hydration Mismatch** (chênh lệch HTML SSR với `localStorage` ở `saved-jobs` hoặc ngày tháng client) | Trung bình | Render trạng thái trung lập (`count = 0` ẩn hoặc skeleton) ở SSR; chỉ đọc `localStorage` qua `useSyncExternalStore` sau mount client |
| **Lỗi kết nối Backend API làm sập SSR** | Cao | Thiết lập timeout nghiêm ngặt (`2000ms`), Astro Node LRU `stale-while-revalidate=60` giữ phục vụ bản cache cũ cho trang công khai khi API chậm/tạm lỗi; trang `/_preview` fail-closed (`503`) |
| **Rò rỉ Draft/Preview, `saved-jobs` hoặc trang Fallback vào Google Index** | Cao | Ép buộc `X-Robots-Tag: noindex, nofollow` + `<meta name="robots" content="noindex, ...">` + `Cache-Control: private, no-store` cho `/_preview/**` và `/saved-jobs`; trang fallback đặt `noindex, follow` + canonical trỏ bản gốc `vi` và bị loại khỏi `hreflang`/sitemap |
| **Lộ endpoint nội bộ `/internal/cache/purge` ra Internet** | Cao | Caddy edge chặn `/internal/*` với `403`; đồng thời handler Astro Node luôn xác thực chữ ký `HMAC-SHA256` + timestamp chống replay |
| **Lệch CSS giữa Live baseline và Astro** | Trung bình | Tái sử dụng token từ `packages/design-tokens` (kế thừa `brand-colors.css`, `brand-type.css`), đối chiếu Playwright visual QA trên 9 viewport mẫu |

---

## 8. Implementation Guidance

1. **Middleware tập trung (`src/middleware.ts`):**
   - Áp dụng allowlist `(en|zh|ko|ja)` để tách `requestedLocale`; chuẩn hóa trailing slash và xử lý redirect legacy (`/vi` → `/`, `/e-brochure` → `/about-us#profile`, `/testimonials` → `/partners` **`301`**, `/job-seekers` → `/jobs`).
   - Gắn header bảo mật (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, CSP nghiêm ngặt cho script/video/font).
   - Đặt `Cache-Control` qua Astro Node (`Caddy` giữ nguyên pass-through, không tự cache đè HTML).
2. **Bảo vệ lộ dữ liệu Cross-Origin Draft Preview (`/_preview/[kind]/[id]`):**
   - `apps/cms` gọi `POST /api/v1/cms/content/{id}/preview-token` để xin `previewToken` opaque, ngắn hạn (**60 giây**, **dùng 1 lần**), rồi mở tab tới `https://<public-domain>/_preview/{kind}/{id}?token=...`.
   - Astro SSR tại `/_preview/[kind]/[id]` trích `token`, gọi server-to-server **`GET /internal/preview/{kind}/{id}?token=...`** tới Spring Boot Backend; nếu hợp lệ thì render HTML bản nháp kèm banner cảnh báo và header `Cache-Control: private, no-store`, `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`; nếu hết hạn/sai token trả `403` `no-store`.
3. **Chuyển đổi dữ liệu & i18n:**
   - Đặt `i18n` catalogs (`src/i18n-catalogs/*.json`) và `paths.ts` bên trong `apps/public-web/src/i18n/` (không tạo `packages/i18n-shared`); chỉ dùng 3 package dùng chung: `design-tokens`, `form-validation`, `api-client`.
   - Khi truyền props từ `.astro` vào `*Island.tsx`, chỉ truyền các chuỗi UI đã dịch theo `requestedLocale` cho phần chrome và DTO đã chuẩn hóa để Island không phải nạp toàn bộ 5 file từ điển JSON về trình duyệt.
4. **Kiểm tra Video Hero (`HomeHero.astro`):**
   - Giữ nguyên logic `HomeHero.tsx` bằng vanilla `<script>` (< 2 KB): tự động phát không tiếng nếu không bật `saveData` và `prefers-reduced-motion`, dừng khi cuộn `>= 80px`, không loop sau 132,13s, hoãn đổi chiều cao end-card khi `document.hidden`.

---

## 9. Acceptance Criteria

- [ ] **AC-PUB-01 (Zero-JS Content & Anti-SPA):** Toàn bộ trang nội dung (`/about-us`, `/services/*`, `/news/*`, `/events/*`, `/partners`, `/privacy-policy`, `/terms-of-use`) tải **`0 KB` React runtime**; không có `react-router-dom` hoặc `<ClientRouter />`; chuyển trang hoạt động khi tắt JS trình duyệt.
- [ ] **AC-PUB-02 (Sitemap & 5 Locales):** Đủ 7 nhóm menu / 14 mục con và 5 locale với allowlist `(en|zh|ko|ja)` (`vi` gốc, `zh` với `html lang="zh-Hans"`); `/testimonials` trả `301` về `/partners`.
- [ ] **AC-PUB-03 (Cache & Purge):** Astro Node LRU trả `Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=60` (Caddy pass-through); `/_preview/**` và `/saved-jobs` trả `Cache-Control: private, no-store` + `X-Robots-Tag: noindex, nofollow`; `/internal/*` bị chặn `403` từ ngoài edge; khi CMS đóng job `MD001`, Outbox gọi trực tiếp `http://public-web:4321/internal/cache/purge` xóa LRU trong `< 5 giây`.
- [ ] **AC-PUB-04 (Fallback SEO & Sitemap):** Trang `fallback === true` phát sinh `<meta name="robots" content="noindex, follow">`, `<link rel="canonical">` trỏ về bản gốc `vi`, bị loại khỏi `hreflang` và `@astrojs/sitemap 3.7.7`; sitemap cũng loại trừ `/_preview/**`, `/saved-jobs`, URL có query params và redirect routes.
- [ ] **AC-PUB-05 (Forms & Media Parity):** React Islands chỉ dùng cho `JobsFilterIsland`, `SavedJobsIsland` và F01–F06 (`Form*Island`); F03 gửi `POST /api/v1/public/forms/F03/jobs/{jobId}/submissions` và xử lý `422 JOB_CLOSED`; `NewsletterModal` không có trong MVP; Video Hero giữ nguyên 5 trạng thái vòng đời.
- [ ] **AC-PUB-06 (Adapter & Preview Parity):** Build thành công với cả `@astrojs/node 11.1.15` (VPS + `HttpApiDataProvider`) và `@astrojs/cloudflare 14.4.10` (Preview + `PreviewSeedDataProvider` / no-op `/internal/cache/purge`).

---

## 10. References

- [01-system-context-and-business-domains.md](./01-system-context-and-business-domains.md)
- [02-architecture-decision-and-alternatives.md](./02-architecture-decision-and-alternatives.md)
- [05-react-vite-cms-architecture.md](./05-react-vite-cms-architecture.md)
- [06-design-system-and-ui-ux-architecture.md](./06-design-system-and-ui-ux-architecture.md)
- [10-api-architecture-and-contracts.md](./10-api-architecture-and-contracts.md)
- [12-integration-and-async-architecture.md](./12-integration-and-async-architecture.md)
- [15-devops-and-deployment-architecture.md](./15-devops-and-deployment-architecture.md)
- [17-source-audit-and-migration-strategy.md](./17-source-audit-and-migration-strategy.md)
- [19-coding-conventions.md](./19-coding-conventions.md)
- [Master Requirements (MDV2-REQ-01)](../../requirements/master-requirements.md)
- [Preview-First Policy](../../operations/preview-first-policy.md)
- Source hiện tại: [src/App.tsx](../../../src/App.tsx), [src/navigation.ts](../../../src/navigation.ts), [src/i18n-runtime/paths.ts](../../../src/i18n-runtime/paths.ts), [src/seo/metadata.ts](../../../src/seo/metadata.ts), [src/HomeHero.tsx](../../../src/HomeHero.tsx), [src/JobsPages.tsx](../../../src/JobsPages.tsx)
