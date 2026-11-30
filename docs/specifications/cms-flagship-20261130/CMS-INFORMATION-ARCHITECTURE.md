# CMS-INFORMATION-ARCHITECTURE

**SPEC_PENDING_PO · A — Nhóm theo tác vụ, giữ tương thích tuyến hiện có**

| Bậc điều hướng | Nhãn VI | Đích và ngữ cảnh |
|---|---|---|
| Điểm vào | Tổng quan | `/admin-demo` hoặc `?section=overview`. Queue dùng đích từng hồ sơ/bài. |
| Nội dung | Nội dung website | `?section=content` → `tab=articles` hoặc `tab=blocks` (nhóm Trang chủ/Dịch vụ). Giữ `edit` và tham số phân biệt record tại chỗ. |
| Nội dung | Thư viện Media | `?section=media` và picker mở tại trường ảnh của editor. |
| Nội dung | Trợ lý nội dung AI | `?section=ai`. Giữ tham số hiện hành đã được source hỗ trợ. Kết quả và nháp mạng xã hội trong cùng workspace. |
| Vận hành | Việc làm & Tuyển sinh | `?section=jobs&tab=jobs` hoặc `tab=education`, giữ `edit=<id>`. |
| Vận hành | Hồ sơ & Nhu cầu | `?section=leads` → Tất cả/F01–F06 → detail qua `type` và `id`. Giữ URL cũ `/admin-demo?type=…&id=…`. |
| Theo đối tượng | Bản dịch | Nằm trong editor bài/khối hoặc việc làm/tuyển sinh tương ứng. Điều khiển locale ở ngữ cảnh record. |
| Theo đối tượng | Xem trước nội dung | Dialog mở từ editor. Đổi mode/locale trong dialog, giữ ngữ cảnh phiên. |
| Tiện ích shell | Xem website mẫu · Khôi phục mẫu | Link public SPA cùng locale nguồn. Reset có xác nhận riêng. |

Nguồn route và tương thích. [Shell](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/src/admin-demo/AdminShell.tsx#L16) · [URL helpers](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/src/admin-demo/Overview.tsx#L7) · [Editor](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/src/admin-demo/ContentPanel.tsx) · [AI](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/src/admin-demo/AiPanel.tsx)

## Ngữ cảnh và điều hướng

- Sidebar rộng có ba vùng Tổng quan, Nội dung, Vận hành. Mobile dùng cùng thứ tự trong drawer. Giữ ngưỡng shell CSS/JS hiện tại 800/801 px. Tab trong module giữ cùng từ ngữ với heading. Breadcrumb chỉ cho cấp con, ví dụ **Nội dung website → Bài viết → Chỉnh sửa**. Điểm cuối là tiêu đề hiện tại, các liên kết cha qua guard.
- Một heading màn hình. Sau khi người dùng chuyển phân hệ và guard cho đi, focus chuyển vào heading nội dung. Thay bộ lọc, locale hoặc mode tại chỗ giữ focus tại điều khiển. Banner DEMO xuất hiện ở shell một lần, có thông tin phiên và quy ước ngôn ngữ. Phần nội dung locale có thuộc tính ngôn ngữ tương ứng.
- Mở detail theo receipt dùng đúng hàng đợi và đúng record. Đóng trở về ngữ cảnh lọc hiện hành. Hàng còn hiển thị → focus về nút Xem. Hàng đã rời tập lọc hoặc mở bằng deep link → focus heading kết quả.
- Ứng xử khi query thiếu/sai và `edit=new&entity=…` theo normalizer hiện tại. Đối chiếu `adminUrl`, `articleEditorUrl`, Back/Forward và locale prefix. Giữ SSR/hydration, title, `noindex,nofollow`, ADMIN tiếng Việt và không có FAB marketing.
- **Phương án B · SPEC_PENDING_PO.** Giữ thứ tự sáu mục hiện tại và chỉ áp dụng style active/focus mới. Ít thay đổi thói quen hơn, giảm sức phân nhóm. Tùy chọn liên kết thẳng tới vùng dịch hoặc tab Tuyển sinh được ghi tại [PO-DECISIONS](PO-DECISIONS.md).

```mermaid
flowchart TD
  O["Tổng quan và hàng đợi"] --> W["Workspace tương ứng"]
  R["Biên nhận F01–F06"] --> L["Chi tiết hồ sơ"]
  W --> E["Editor của đối tượng"]
  E --> T["Bản dịch trong editor"]
  E --> P["Preview nội dung"]
  E --> G["Guard khi rời editor"]
  G --> E
  G --> W
```
