# Integration Requests — Nhóm E gửi Nhóm D

- **Issue nguồn:** [#26](https://github.com/Kenbinhoainam/WebMinhDuc/issues/26) (`Refs #24`, `Refs #22`)
- **W1 Base SHA / Contract:** `334cf974946031d405308644b3f39becf995fbda` (`W1-CONTRACT.md` trên `feat/cms-demo-v1`, Draft PR #32)
- **Feature Branch của E:** `feat/cms-e-editorial`

## 1. Điểm nối bắt buộc trong tệp sở hữu của D

| # | Tệp đích (Owner D) | Yêu cầu tích hợp | Lý do |
|---|---|---|---|
| **IR-E-01** | `src/admin-demo/AdminShell.tsx` | Import `{ContentPanel}` từ `./ContentPanel` và `{MediaPanel}` từ `./MediaPanel`. Thay nhánh render trong `#admin-panel`: `section === 'content' ? <ContentPanel/> : section === 'media' ? <MediaPanel/> : ...` | Đưa toàn bộ CMS-P02 (Content Editor, Blocks, Preview, Translations) và CMS-P04 (Media Library) vào shell `/admin-demo`. Cả hai component đều là named exports không yêu cầu prop bắt buộc theo `W1-CONTRACT.md`. |
| **IR-E-02** | `src/admin-demo/editorial.css` | Không cần D import thủ công (`ContentPanel.tsx`, `MediaPanel.tsx` và `PreviewPanel.tsx` đã tự import). Khi D nối `AdminShell`, kiểm tra bundle CSS `AdminDemo` không xung đột với `src/admin-demo.css`. | Giữ ranh giới CSS riêng của E, tránh sửa `src/admin-demo.css`. |
| **IR-E-03** | `tests/hydration.mjs` *(phát hiện khi xác minh W1 trên Node 22)* | Bổ sung `globalThis.FormData = dom.window.FormData;` trong thiết lập jsdom của `tests/hydration.mjs` trước khi hydrate `/ja/admin-demo`. | Trên Node.js `v22.23.5`, `npm run test:hydration` PASS 25/26 route nhưng FAIL ở `/ja/admin-demo` (`checkDraftNavigation`) với `TypeError: FormData constructor: Argument 1 could not be converted to: undefined` do `globalThis.FormData` của Node 22 là Undici thay vì jsdom `FormData` mà React 19 yêu cầu khi submit `<form>`. E không tự sửa vì `tests/hydration.mjs` thuộc quyền D. |

## 2. Routes, Metadata, Search và Locale Keys

- **Routes / Query:** Không thêm route mới. Dùng đúng `?section=content&tab=articles|blocks&edit=<slug|new>&entity=<id>` và `?section=media` theo `W1-CONTRACT.md`.
- **Metadata & Search:** `src/cms-public.ts`, `src/Header.tsx` và `src/seo/RouteMetadata.tsx` đã được D nối vào `recordPublication` khi `publishCms` chạy; E không yêu cầu đổi chữ ký API của `cms-demo-store.ts` hay `cms-public.ts`.
- **Locale Catalogs:** Không yêu cầu thêm key mới vào `src/i18n-catalogs/` hay chạy lại `generate:locales`. Giao diện ADMIN giữ tiếng Việt (`DEC-CMS-02`); nhãn fallback công khai trong `src/EditorialPages.tsx` đã khai báo đủ 5 ngôn ngữ (`vi/en/zh/ko/ja`) qua `useTranslation()`.
- **Trạng thái E2E Shell:** Phần đi từ `AdminShell` (`?section=content` / `?section=media`) hiện là **`BLOCKED_INTEGRATION`** cho tới khi D thực hiện **IR-E-01**. Các thành phần E + public adapters đã được kiểm chứng trực tiếp qua `tests/cms-editorial.mjs`.
