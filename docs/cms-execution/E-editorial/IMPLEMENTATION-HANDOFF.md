# Implementation Handoff — Nhóm E (CMS-P02 & CMS-P04)

## 1. Module Exports

| File | Named Exports | Props / Hợp đồng |
|---|---|---|
| `src/admin-demo/ContentPanel.tsx` | `ContentPanel` | Không yêu cầu prop bắt buộc. Đọc `?tab=articles\|blocks`, `?edit=<slug\|new>`, `?entity=<id>` qua `useSearchParams()`, đọc store qua `useSyncExternalStore(subscribeCms, getCmsSnapshot, getCmsServerSnapshot)`, đăng ký `useEditorGuard`. |
| `src/admin-demo/MediaPanel.tsx` | `MediaPanel`, `MediaPickerModal`, `AI_ILLUSTRATION_NOTICE` | `MediaPanel()` không yêu cầu prop bắt buộc. `MediaPickerModal` dùng nội bộ trong `ContentPanel`. |
| `src/admin-demo/TranslationPanel.tsx` | `TranslationPanel`, `CMS_LOCALES`, `translationSummary` | Thành phần nội bộ của E nhúng trong ArticleEditor & BlockEditor. |
| `src/admin-demo/PreviewPanel.tsx` | `PreviewPanel` | Thành phần nội bộ của E (dùng `Modal` từ `src/shared.tsx`). |
| `src/admin-demo/editorial.css` | *(CSS)* | Đã được import trực tiếp bởi `ContentPanel.tsx`, `MediaPanel.tsx`, `PreviewPanel.tsx`. |
| `src/ServiceShowcase.tsx` | `resolveCmsService` *(bổ sung cùng các export cũ)* | Dùng chung giữa `ServiceShowcase` và `ServicesPages`. |

## 2. Fixtures & Revision IDs đã kiểm chứng

- **15 bài viết seed (`REV-SEED`, `publishedSeq: 0`):** ví dụ `chon-cong-viec-phu-hop`, `don-tiep-lao-dong-moi`, `nhu-cau-tuyen-dung`. Slug của cả 15 bài seed ở trạng thái `readOnly`.
- **Bài viết tạo mới:** `huong-dan-ho-so-mien-bac` → lưu nháp (`publishedVersion: null`, `status: 'draft'`) → xuất bản mẫu cấp `REV-001` (`publishedSeq: 1`), khóa `slug` sau lần xuất bản đầu.
- **2 nhóm khối trang đại diện (`REV-SEED` → `REV-001+`):**
  - `home-intro` → phản ánh trên `/` (`src/Home.tsx`, không ảnh hưởng `HomeHero` và 4 `.home-figure`).
  - `service-labor-supply`, `service-labor-leasing`, `service-recruitment`, `service-college-admissions`, `service-hr-consulting` → phản ánh trên `ServiceShowcase` và `/services/:slug`.
- **Kho Media kiểm duyệt sẵn (25 ảnh):** 21 ảnh `origin: 'company'` (ví dụ `team-flag-salute.webp`, `community-meeting.webp`) + 4 ảnh `origin: 'illustration'` (`industrial-campus.webp`, `learning-space.webp`, `business-team.webp`, `admissions-seminar.webp`) kèm nhãn `AI_ILLUSTRATION_NOTICE`; 0 ảnh `/mirror/` HR2B.
- **Nguồn AI mẫu (`saveWebsiteDraft`):** dùng `getPublishedSource('MD001')` (`REV-SEED`) → tạo `bai-viet-ai-mo-phong` ở trạng thái `Nháp` (`publishedVersion: null`), giữ `sourceRef` hiển thị trên Editor và không tự xuất bản.

## 3. Hạng mục còn chờ H2 (UAT trình duyệt thực)

1. Kiểm tra trực quan desktop & mobile (`320×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, zoom `200%`) sau khi D nối `ContentPanel`/`MediaPanel` vào `AdminShell.tsx` (`AC-CMS-14`).
2. Kiểm tra focus ring `3px solid #075fb9`, `Tab`/`Shift+Tab` và trả focus sau `Escape` trên trình duyệt thật cho Media Picker, Media Detail, Preview Modal và Unsaved Guard (`AC-CMS-13`).
3. Kiểm tra E2E đầy đủ `DEMO-02` + `AC-CMS-16` trên trình duyệt sau khi D nối `AdminShell.tsx` (đi từ `/en/admin-demo` và `/ja/admin-demo` sang public SPA).
4. Kiểm tra `0` external network calls và `0` `localStorage`/`sessionStorage` write cho dữ liệu CMS (`AC-CMS-15`).
