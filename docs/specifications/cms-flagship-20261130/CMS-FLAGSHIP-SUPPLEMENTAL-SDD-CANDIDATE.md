# CMS-FLAGSHIP-SDD-CANDIDATE

**Phụ lục SDD · MDV2-CMS-FLAGSHIP-v0.1-CANDIDATE · SPEC_PENDING_PO · 30/11/2026**  
**CMS_FLAGSHIP_SDD_READY — PO_APPROVAL_REQUIRED · Refs #46, #40**

## Phạm vi và thẩm quyền

Phụ lục trình PO thiết kế trải nghiệm cho CMS-P01–P06. Baseline nghiệp vụ giữ theo [SDD #20, SHA 1ae65b1d](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) và [approval #23, SHA 87c28d3e](https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md). Source quan sát ở [SHA H2 final](https://github.com/Kenbinhoainam/WebMinhDuc/commit/7c02dbb4a60d8b1557a82680e183cdb52b43526f). [Audit](CMS-FLAGSHIP-UX-AUDIT.md) ghi giới hạn bằng chứng.

| Lớp | Phạm vi |
|---|---|
| Prototype đã nghiệm thu | Sáu phân hệ, quy tắc nhập/xuất bản mẫu, snapshot, 5 locale, VI Admin, F01–F06, mock AI 4 kênh, lưu trong phiên, Reset. AC-CMS-01–16 và DEMO-01–05 là hợp đồng hồi quy. |
| Flagship UI candidate | Layout, thứ bậc thông tin, nhãn trạng thái, responsive, focus, feedback và các điều khiển trình bày được duyệt theo phụ lục. Dùng dữ liệu seed và điểm đọc/ghi prototype đã có. |
| Production | Tài khoản và RBAC, API, PostgreSQL, revision durable, audit, media xử lý tệp, quy trình dịch, AI provider. Kiến trúc quy hoạch ở [Production Readiness](CMS-PRODUCTION-READINESS.md). |

## Baseline bắt buộc

- Draft, edit buffer và published snapshot có nghĩa riêng. Preview lấy buffer đúng ngữ cảnh, Public/AI chỉ đọc nguồn đã xuất bản theo selection/fallback hiện tại. Giữ `revisionId`, khóa slug, thứ tự bài, SEO title, tên hiệu lực tại cả public và CMS.
- Giữ tất cả fields, validation, form routing, URL biên nhận, CSV và F03 duplicate. F06 phản ánh program đã xuất bản đang được chọn trên các đường vào. F05 giữ phạm vi tư vấn. Giữ quy tắc thay đổi trạng thái biên tập tại các editor.
- Phiên SPA giữ dữ liệu khi đi public và trở về đúng locale. Hard reload và Reset đưa về seed theo hợp đồng. Giữ thiết kế ADMIN mô phỏng, `lang=vi`, noindex, không marketing chrome/FAB. Giữ công cụ guard ba nhánh và hộp Reset riêng.
- Media dùng danh mục mẫu và nguồn đã ghi. Alt/chú thích của bài là bản sao riêng, `publishedVersion` không đổi khi sửa mặc định. AI mock tạo nháp, phát sinh lỗi mô phỏng, cho chỉnh, copy, lưu nháp. Giữ `sourceRef` immutable và dữ liệu ở bộ nhớ.
- Bảo vệ thứ tự focus, nhãn và lỗi, test hồi quy full 16 AC. Tất cả ca mới `NOT_RUN`. Tôn trọng gate Preview-First và quyền ghi tại [Issue #46](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46).

## Yêu cầu bổ sung theo phương án

| Nhóm · wave | A đề nghị PO chọn | B để PO cân nhắc | AC delta theo A |
|---|---|---|---|
| F1 · CMS-01 Shell và Overview | Điều hướng nhóm, headline theo tác vụ, queue sớm trên desktop/mobile, nhãn KPI rõ nghĩa, focus heading khi section đổi | Giữ thứ tự điều hướng phẳng, ưu tiên style/active/focus | UX-01, UX-02 |
| F2 · CMS-01 Toàn workspace | Token/primitive CMS scope, dialog, responsive, feedback và focus. Guard bảo vệ theo predicate hiện tại | Giữ primitive CSS hiện tại và chỉ chỉnh component shell. Chất lượng đồng nhất sẽ cần kiểm từng module | UX-04, UX-14 |
| M1 · CMS-02 Editorial và Media | Nhóm hành động gần đầu, Published rõ revision, Preview phân mode/locale, thư viện có grid/list, picker giữ bước | Action group gần đầu, Media chỉ gallery. Có thể chọn modal Media hiện tại thay bảng mới | UX-03, UX-05, UX-06 |
| M2 · CMS-02 Translation | Hai trạng thái locale, tham chiếu VI, đưa lỗi locale ẩn về trường hiện có | Tóm tắt locale hiện tại và link tới VI, vẫn giữ focus lỗi khi xác định được | UX-07, UX-08 |
| M3 · CMS-02 Jobs, Tuyển sinh, Leads | Hai trục biên tập/tiếp nhận, table/list theo viewport, drawer dùng Modal hiện có, feedback và CSV theo bộ lọc | Dùng modal giữa ở desktop, sheet mobile. Danh sách mobile và quy tắc focus giữ cùng tiêu chí | UX-09, UX-10, UX-11 |
| M4 · CMS-02 AI | Workspace nguồn / output / kho nháp, nguồn bất biến ở kết quả, tab keyboard và lỗi/retry theo trạng thái | Giữ bố cục luồng dọc, áp dụng nhãn nguồn, feedback, tab tương tự | UX-12, UX-13 |
| O1 · tùy chọn | Lối tắt trực tiếp tab Tuyển sinh từ Overview | Giữ đường vào theo luồng hiện tại | UX-15 chỉ chạy nếu được duyệt |

Các con số và tương tác đo được nằm ở [AC Delta](CMS-ACCEPTANCE-CRITERIA-DELTA.md) và [CSV](CMS-UX-AC-MATRIX.csv). [Wireframes](CMS-MODULE-WIREFRAMES.md), [IA](CMS-INFORMATION-ARCHITECTURE.md), [Design System](CMS-DESIGN-SYSTEM-CANDIDATE.md) và [Workflow](CMS-WORKFLOW-IMPROVEMENTS.md) là phần của hồ sơ phương án A.

## Ranh giới triển khai sau duyệt

1. PO ghi quyết định theo bản docs và SHA. UI-06 đọc lại P3/W0, xác minh HEAD ở integration target, contract H2 và preview mapping, cấp riêng receipt và whitelist CMS-01. Mỗi thay đổi side effect mới có quyết định riêng. Nếu source có drift ảnh hưởng dữ liệu hoặc route, cập nhật mapping và mời PO xác nhận chênh lệch.
2. CMS-01 bàn giao contract component, states và focus, seed smoke và checkpoint SHA. Không cấp song song quyền ghi cùng một tệp. CMS-02 chuẩn bị đối chiếu wireframe trong thời gian chờ, triển khai khi contract ổn định và receipt riêng đã cấp.
3. CMS-02 triển khai module được duyệt. Tích hợp qua UI-06 và kiểm diff chỉ ở allowlist. Independent QA chạy delta đã duyệt, hồi quy 16/30/5, quét trạng thái và locale, so sánh trước/sau cùng fixture. [Ownership](CMS-FILE-OWNERSHIP-PROPOSAL.md) · [Checklist](CMS-PREVIEW-COMPARISON-CHECKLIST.md)
4. Preview candidate cần QA evidence, exact SHA, URL, deployment revision và artifact SHA-256 trước buổi xem PO. Phát hành dùng quyết định riêng theo chính sách. Công việc hiện tại dừng ở hồ sơ trình duyệt.
