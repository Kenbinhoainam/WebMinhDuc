# PO-DECISIONS

**SPEC_PENDING_PO · 30/11/2026**

Các lựa chọn dưới đây áp dụng cho hồ sơ tại exact SHA trong Draft PR của Issue #46. Nhóm PO-CMS-F01–F06 cho đặc tả bổ sung prototype. PO-CMS-F07 và F08 mở thêm phạm vi, cần quyết định riêng. Approval v1.0.1 của #23 tiếp tục là căn cứ nghiệp vụ gốc.

| Quyết định | A đề nghị | Phương án khác và hệ quả | Hồ sơ |
|---|---|---|---|
| PO-CMS-F01 · Shell/Overview | Nhóm sidebar, queue lên sớm, nhãn KPI theo số liệu hiện có, breadcrumb cấp con và focus khi đổi phân hệ | Sidebar phẳng, vẫn cải thiện trạng thái active/hover. Người quen giữ được thứ tự cũ. | UX-01/02 |
| PO-CMS-F02 · Foundation và responsive | Token scoped, controls ≥44 px, một nhóm thao tác, focus và giao diện trạng thái chung | Áp dụng tối thiểu visual shell từ CSS hiện có, ít tái sử dụng hơn. Cần ghi rõ AC bỏ hoặc sửa khi chọn. | UX-04/14, Design System |
| PO-CMS-F03 · Editorial/Preview/Media | Giữ ba thao tác trên đầu editor, Preview hiện snapshot/locale, Media có Gallery/List, picker giữ một lần chọn | Giữ Media Gallery nhưng bổ sung metadata; phần Gallery/List chuyển đợt sau. | UX-03/05/06 |
| PO-CMS-F04 · Bản dịch | Hai trạng thái rõ mỗi locale, tham chiếu VI và focus lỗi theo predicate hiện hành | Bảng rút gọn chỉ cho locale đang chọn. Mất khả năng quét tất cả locale trên cùng màn. | UX-07/08 |
| PO-CMS-F05 · Vận hành | Tách hai trạng thái Jobs/Admissions, Leads bảng/list theo viewport, drawer desktop/sheet mobile | Modal giữa desktop với cùng semantics và AC. Mobile dùng sheet và các tác vụ chính không cuộn ngang. | UX-09/10/11 |
| PO-CMS-F06 · AI | Nhãn sourceRef riêng theo output, điều khiển tab và retry, lối tắt tới kho nháp | Workspace dọc với cùng AC nguồn và bàn phím. Truy cập kho nháp bằng jump link. | UX-12/13 |
| PO-CMS-F07 · Lối vào Tuyển sinh | Hoãn thêm CTA hiện tại. Nếu duyệt, dùng tab URL sẵn có và giảm 3 → 2 thao tác | Bật UX-15, thêm lối vào tab và yêu cầu vị trí/nhãn trong Overview. Deep link theo locale bản dịch cần thiết kế riêng do chưa có contract. | UX-15 tùy chọn |
| PO-CMS-F08 · Guard ngoài predicate | Tái hiện riêng ca chỉ đổi draft status và đóng Media khi chưa lưu. Hoãn thay phạm vi guard | Nếu tái hiện và PO mở rộng, thêm tiêu chí mới cho dirty status/Media, xác định phủ Reset/Back/Escape và quyền ghi trước khi làm. | Audit, Workflow |
| PO-CMS-PROD · Kiến trúc | Dùng [Production Readiness](CMS-PRODUCTION-READINESS.md) để mở ADR sau | Xác nhận mô hình vai trò, lưu trữ, lưu PII, quy trình dịch và AI theo từng giai đoạn. | Hồ sơ production |

Mẫu ghi quyết định của PO.

> Tôi duyệt MDV2-CMS-FLAGSHIP-v0.1-CANDIDATE tại SHA … cho prototype. Chọn F01…, F02…, F03…, F04…, F05…, F06…, F07…, F08…. Xác nhận AC delta áp dụng … và giao UI-06 cập nhật receipt trước khi cấp quyền triển khai CMS-01/CMS-02.

Cấp quyền ghi source, preview và phát hành được ghi theo gate tương ứng. [P3/MASTER tracker](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40) · [CMS tracker](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46)
