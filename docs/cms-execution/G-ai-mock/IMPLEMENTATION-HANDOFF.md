# Implementation Handoff · Nhóm G (CMS-P06 Mock AI)

## 1. Tuyên bố tách biệt mô hình viết code và sản phẩm prototype

- **Công cụ viết mã:** Agent trên môi trường Antigravity Devbox (mã nguồn được viết và kiểm thử bằng TypeScript/React/Node.js).
- **Sản phẩm prototype:** **KHÔNG tích hợp bất kỳ mô hình AI/LLM thật nào.** Không gọi API bên ngoài (OpenAI, Gemini, Anthropic, Facebook, Zalo, TikTok, Google Sheets), không dùng API key, không bật billing và không tự động đăng bài. Toàn bộ đầu ra 4 kênh được tạo bởi bộ tổng hợp cục bộ xác định (`src/cms-demo-ai.ts`) bám sát dữ liệu trong `publishedVersion` và `src/company.ts`.

## 2. Tóm tắt triển khai theo yêu cầu G1–G3

### G1 — Nguồn và bốn đầu ra (`src/cms-demo-ai.ts`)
- **Chỉ đọc `publishedVersion`:** `composeAiDrafts()` chỉ nhận nguồn qua `getPublishedSource(sourceId)` của W1. Nguồn chưa từng xuất bản (`publishedVersion === null`) bị chặn cứng với thông báo `role="alert"` và liên kết `Mở nguồn này trong CMS →`.
- **Cô lập bản nháp chưa xuất bản:** Khi nguồn đã có `publishedVersion` (`REV-SEED` hoặc `REV-001`) nhưng đang có `draftVersion` khác biệt, `listAiSources()` vẫn hiển thị tiêu đề của `publishedVersion`, gắn thông báo rõ *"Nguồn đang có bản nháp chưa xuất bản; AI chỉ sử dụng phiên bản đã xuất bản..."*, và bộ tổng hợp chỉ trích xuất dữ liệu từ `publishedVersion`.
- **4 kênh có cấu trúc riêng (grounded, chống bịa đặt):**
  1. **Website:** `title`, `excerpt`, `sections` (từng phân mục sửa được), `metaTitle`, `metaDescription`.
  2. **Facebook:** Hook mở đầu, 3–4 gạch đầu dòng từ nguồn, CTA liên hệ **Công ty TNHH Nhân lực Minh Đức Vina** (`src/company.ts`), hashtag chuẩn, bộ đếm ký tự.
  3. **Zalo:** Tiêu đề ngắn, 3–5 ý cốt lõi từ nguồn, hướng dẫn liên hệ & hotline từ `src/company.ts`.
  4. **Kịch bản TikTok (văn bản):** Thời lượng gợi ý, góc quay/bối cảnh gợi ý, 4 phân cảnh theo mốc giây (`0–3s`, `3–15s`, `15–30s`, `30–40s`), và ghi chú cố định *"Đầu ra là kịch bản cho đội quay dựng/marketing, không phải tệp video."*
- **Truy vết bất biến (`sourceRef`):** Giữ đúng schema `{ sourceType, sourceId, sourceTitle, revisionId, publishedAt }`. Mỗi lần tạo sinh một batch riêng trong lịch sử phiên; khi nguồn xuất bản revision `B` (`REV-002`) và tạo mới, batch cũ vẫn giữ nguyên `revisionId = REV-001` và nút `Xem nguồn phiên bản đã dùng` gọi `resolveSourceRevision()` hiển thị đúng snapshot `A`.

### G2 — Trạng thái và thao tác (`src/admin-demo/AiPanel.tsx`, `src/admin-demo/ai.css`)
- **Vòng đời trạng thái:** `idle` → `generating` (`320ms`, tự động `0ms` khi `prefers-reduced-motion: reduce`, `role="status"`) → `error` (`role="alert"` + nút `Thử lại` giữ nguyên nguồn và tùy chọn) hoặc `ready`.
- **Chỉnh sửa trực tiếp & Handoff:**
  - Website: nút **Lưu thành bản nháp CMS & mở Editor** gọi `saveWebsiteDraft()` tạo bài mới trạng thái `draft` (`publishedVersion = null`), giữ nguyên nội dung vừa sửa và `sourceRef`, mở đúng Editor qua `articleEditorUrl()`; không tự xuất bản.
  - Facebook / Zalo / Kịch bản TikTok: có đủ **Sao chép nội dung** (dùng `copyTextToClipboard()`, báo kết quả thực bằng `role="status"` khi thành công và `role="alert"` kèm hướng dẫn sao chép thủ công khi bị từ chối quyền — không báo giả thành công) và **Lưu vào danh sách nháp mạng xã hội** (lưu vào `socialDrafts` của store chung với nhãn **Nháp chờ marketing đăng thủ công**).
- **Ổn định qua điều hướng SPA & Reset đồng bộ:** Trạng thái workspace AI lưu trong bộ nhớ phiên SPA (không dùng `localStorage`/`sessionStorage`), giữ nguyên khi chuyển qua lại giữa các phân hệ và tự động xóa sạch khi `resetCmsSession()` khôi phục về seed.
- **Tiếp cận & Responsive:** Bố cục 2 cột trên `>= 1024px`, xếp dọc 1 cột trên `< 1024px`, input/select/textarea tối thiểu `16px`, vùng bấm `>= 44px`, tablist/tabpanel liên kết ARIA, hộp thoại xem snapshot nguồn dùng `Modal` dùng chung (focus-trap, `inert`, `Escape`).

## 3. Phân tách phạm vi kiểm chứng (Fixture/JSDOM vs End-to-End)

| Tiêu chí | Trạng thái tại nhánh G | Phạm vi đã kiểm chứng / Owner còn lại |
|---|---|---|
| `AC-CMS-08` (Chặn draft-only, cô lập draft B) | **PASS (fixture + JSDOM)** | Đã kiểm chứng trên store W1 thật + `AiPanel` trong `tests/cms-ai.mjs`. Cần H2 kiểm lại trên bản tích hợp sau khi D nối `AdminShell`. |
| `AC-CMS-09` (4 kênh, rev A→B, lỗi/thử lại) | **PASS (fixture + JSDOM)** | Đã kiểm chứng đủ 4 kênh, rev A giữ nguyên sau khi publish B, error/retry trong `tests/cms-ai.mjs`. |
| `AC-CMS-10` (Sửa/lưu Website, copy/lưu Social, clipboard reject) | **PASS (fixture + JSDOM)** | Đã kiểm chứng `saveWebsiteDraft`, điều hướng `articleEditorUrl`, `saveSocialDraft`, clipboard ok + reject. Cần kiểm end-to-end với `ContentPanel` của E sau tích hợp D. |
| `AC-CMS-12` (Reset phiên phần AI) | **PASS (fixture + JSDOM)** | Đã kiểm chứng `resetCmsSession()` xóa sạch `socialDrafts`, `batches` và lịch sử revision. |
| `AC-CMS-13` (Keyboard/Focus/Escape) | **PARTIAL (JSDOM)** | Đã kiểm chứng mở/đóng `Modal` bằng `Escape`, ARIA tablist/alert/status; kiểm tra tab-order/focus-ring trực quan trên trình duyệt thật thuộc **H2**. |
| `AC-CMS-14` (Responsive 320px–1920px, zoom 200%) | **NOT_RUN (trình duyệt thật)** | CSS đã thiết kế theo ma trận breakpoint và `>= 44px`/`>= 16px`, nhưng chưa đo trên Chromium/viewport thật (**Owner: H2** sau khi D tích hợp). |
| `AC-CMS-15` (0 LLM API, 0 storage ngầm) | **PASS (fixture + JSDOM)** | Đã chặn spy `globalThis.fetch` (0 call) và `localStorage`/`sessionStorage` (0 write) trong `tests/cms-ai.mjs`. H2 xác minh lại trên DevTools Network khi chạy đủ 6 phân hệ. |
