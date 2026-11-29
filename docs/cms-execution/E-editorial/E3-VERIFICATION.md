# Báo cáo kiểm chứng tập trung E3 — Nhóm E

- **Base W1 SHA:** `334cf974946031d405308644b3f39becf995fbda`
- **Spec SHA:** `1ae65b1daad8471576551fa461e997f696bf4cbb` (`MDV2-CMS-AC-v1.0.1-CANDIDATE` + `MDV2-CMS-APPROVAL-20261129-01`)
- **Môi trường chạy kiểm thử:** Linux Ubuntu 24.04 · Node.js `v22.23.5` · React 19 + jsdom (`tests/cms-editorial.mjs`, Vite/TypeScript build thực)
- **Lưu ý giới hạn:** Kiểm thử DOM/jsdom không thay thế kiểm thử trực quan trên trình duyệt thực (H2 UAT). Toàn bộ luồng đi qua `AdminShell` chờ D nối (`BLOCKED_INTEGRATION`).

## 1. Kết quả lệnh kiểm thử thực chạy

| Lệnh | Kết quả | Bằng chứng / Ghi chú |
|---|---|---|
| `npm run build` | **PASS** | `tsc -b`, `vite build`, `vite build --ssr`, `node scripts/prerender.mjs` exit 0 (205 route tĩnh, 0 lỗi TS) |
| `node tests/cms-editorial.mjs` | **PASS** | `PASS CMS Editorial (Group E): AC-CMS-02/03/04/06/07, blocks, AI provenance, unsaved guard, Escape and reset` |
| `node tests/cms-w1-store.mjs` | **PASS** | `PASS CMS W1 store: immutable snapshots, validation, revisions, localized publication metadata, media, AI drafts, form status, submissions and reset` |
| `npm run test:seo` | **PASS** | 26 finite routes, SEO output audit passed: 245 pages, preload & lazy styles PASS |
| `npm run test:catalog` | **PASS** | Generated catalogs parity PASS across 5 locales |
| `node tests/editorial-content.mjs && node tests/editorial-reference.mjs` | **PASS** | 15 original articles, 253 display strings, editorial routes/controls PASS |
| `npm test` | **PASS** | 22/22 checks passed (`tests/jobs-logic.mjs`) |
| `npm run test:review` | **PASS** | `reviewer-flows`, `reviewer-locales`, `jobs-headline-locales` PASS |
| `npm run test:sprint` | **PASS** | `jobs-sprint1`, `admin-demo`, `admin-interaction`, `education-validation`, `consultation` PASS |
| `npm run test:hydration` *(trên W1 base)* | **FAIL (W1 / D-owned)** | 25/26 routes PASS (gồm `/en/admin-demo`); FAIL tại `/ja/admin-demo` trong `tests/hydration.mjs` (thuộc D) do Node 22 `globalThis.FormData` (Undici) khác jsdom `FormData`. Đã báo D tại `IR-E-03`. |
| Browser UAT (320px–1920px, 200% zoom, focus ring thực) | **NOT_RUN** | Thuộc H2 sau khi D tích hợp `AdminShell.tsx`. |

## 2. Ma trận kiểm chứng AC phạm vi E (Screen → Action → Observable Result)

| AC | Phạm vi E | Màn hình / Thành phần | Thao tác đã chạy (`tests/cms-editorial.mjs`) | Kết quả quan sát được | Trạng thái mức module E |
|---|---|---|---|---|---|
| **AC-CMS-02** | Tạo bài thiếu trường | `ContentPanel` (`edit=new`) | Bấm `Lưu bản nháp` khi rỗng; nhập `Tiêu đề = "A"` rồi bấm `Xuất bản mẫu` | Hiện `role="alert"`, `aria-invalid="true"`, `aria-describedby`; danh sách giữ đúng 15 bài (0 bản ghi rỗng) | **PASS (jsdom)** |
| **AC-CMS-03** | Slug seed/mới, Media Picker, lưu nháp, Preview nháp | `ContentPanel` + `MediaPickerModal` + `PreviewPanel` + `NewsPage` | Mở bài seed kiểm `slug.readOnly === true`; tạo `huong-dan-ho-so-mien-bac`; mở Media Picker kiểm 25 ảnh (21 thật + 4 ý niệm có `AI_ILLUSTRATION_NOTICE`, 0 `/mirror/`); gắn `team-flag-salute.webp` + alt/caption; bấm `Lưu bản nháp`; mở `Xem trước` | Lưu nháp trả `publishedVersion = null`, hiện `"Đã lưu bản nháp mẫu..."`; `/news` vẫn 15 bài (không lộ nháp); Preview hiện `"Bản xem trước NHÁP — chưa ảnh hưởng website mẫu"`, nút `Bản đang xuất bản` bị `disabled` | **PASS (jsdom)** |
| **AC-CMS-04** | Xuất bản nguyên tử, khóa slug, thứ tự `/news` & `/`, blocks Trang chủ & Dịch vụ | `ContentPanel` + `NewsPage` + `ArticlePage` + `HomeNews` + `Home` + `ServiceDirectory` + `ServicePage` | Sửa tiêu đề không lưu nháp rồi bấm thẳng `Xuất bản mẫu`; kiểm `/news`, `/`, `/news/huong-dan-ho-so-mien-bac`; xóa tiêu đề bấm `Xuất bản mẫu`; sửa thêm `[Bản nháp chỉnh sửa]` chỉ bấm `Lưu bản nháp`; xuất bản `home-intro` và `service-labor-supply` | Cấp `REV-001`, `slug.readOnly` chuyển `true`; bài đứng đầu trang 1 `/news` và đầu nhóm tin mới `HomeEditorial` mà không ghi đè `FeaturedNews`; xuất bản lỗi giữ nguyên `REV-001`; lưu nháp mới không lộ ra public; `Home` cập nhật giới thiệu giữ nguyên 4 `.home-figure`; `ServiceDirectory` & `ServicePage` cập nhật mô tả/điểm nhấn | **PASS (jsdom)** |
| **AC-CMS-06** | Media defaults vs `alt`/`caption` độc lập 2 bài dùng chung ảnh | `MediaPanel` + `ArticlePage` | Hai bài A (`chon-cong-viec-phu-hop`) và B (`don-tiep-lao-dong-moi`) cùng gắn `community-meeting.webp`; sửa `defaultAlt`/`defaultCaption` trong `MediaPanel`; sửa `alt`/`caption` bài A chỉ lưu nháp; xuất bản bài A | Sửa mặc định ở `MediaPanel` không đổi A hay B; lưu nháp A không đổi public A hay B; xuất bản A chỉ cập nhật `<img alt>` và `<figcaption>` của `/news/chon-cong-viec-phu-hop`, `/news/don-tiep-lao-dong-moi` giữ nguyên | **PASS (jsdom)** |
| **AC-CMS-07** | Bản dịch 5 ngôn ngữ & fallback trên Preview + public SPA | `TranslationPanel` + `PreviewPanel` + `ArticlePage` | Xuất bản `JA v1` (`approved`), `EN` `missing`; kiểm public `/en/news/...` & `/ja/news/...`; lưu nháp `JA v2` (đã tích duyệt) chưa xuất bản; kiểm Preview 2 chế độ & public `JA`; sau đó bấm `Xuất bản mẫu` | `EN` hiện bản gốc VI + `[data-cms-fallback="true"]` (không dịch trùng); `JA` hiện `JA v1` không có fallback; nháp `JA v2` không ghi đè `JA v1` ở chế độ published và public SPA; sau xuất bản cả hai chuyển sang `JA v2` | **PASS (jsdom)** |
| **E1 Provenance** | Nhận Website output từ AI mock | `saveWebsiteDraft` + `ContentPanel` | Tạo nháp Website từ `MD001` (`REV-SEED`) và mở Editor | Mở ở trạng thái `Nháp` (`publishedVersion = null`), hiện khối `Nguồn truy vết AI (CMS-P06)` với `REV-SEED`, không tự xuất bản | **PASS (jsdom)** |
| **AC-CMS-01/12/13** | Unsaved Guard, Escape, Reset | `EditorGuard` + `ContentPanel` + `resetCmsSession` | Sửa tiêu đề chưa lưu → bấm link rời đi → kiểm đủ 3 nút guard → nhấn `Escape`; gọi `resetCmsSession()` | Hộp thoại hiện đủ 3 nút, `Escape` đóng modal và giữ văn bản đang gõ; Reset khôi phục 15 bài seed, Media defaults và bản dịch | **PASS (jsdom)** |
| **AC-CMS-14/16** | Responsive & ranh giới ADMIN VI | `editorial.css` + `AdminShell` | Cần D nối `AdminShell` và H2 chạy trình duyệt thực | CSS có breakpoint `< 1024px`, `< 560px`, input `16px`, `min-height: 44px`, `prefers-reduced-motion` | **BLOCKED_INTEGRATION / NOT_RUN (H2)** |
