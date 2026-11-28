# CMS-APPROVAL-v1.0.1 — Quyết định PO và baseline prototype

- **Decision ID:** `MDV2-CMS-APPROVAL-20261129-01`.
- **Ngày ghi nhận:** 29/11/2026 (Asia/Bangkok).
- **Người phê duyệt:** Project Owner, trực tiếp tại MASTER.
- **Trạng thái đặc tả:** `PO_APPROVED_FOR_PROTOTYPE`.
- **Trạng thái công việc hiện tại:** `RECORD_APPROVAL_AND_PLAN_ONLY`.
- **Issue điều phối:** [#22 — CMS prototype](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22).
- **Nguồn mã được chọn:** PR #19 tại `0bee09bfabafe5e6119906c05156f377eaa70133`; chưa có triển khai CMS mới từ quyết định này.
- **QA:** 16/16 AC = `Chưa kiểm tra / NOT_RUN`; không đổi thành Pass theo phê duyệt đặc tả.

## 1. Quyết định gốc của Project Owner

> Duyệt toàn bộ CMS-P01–P06 và tám đề xuất còn chờ của v1.0.1-CANDIDATE tại PR #20, commit 1ae65b1d, cho phạm vi prototype. Tiếp tục ghi nhận quyết định và lập kế hoạch triển khai.

Đây là bản ghi quyết định đã được PO đưa ra tại MASTER; không phải phê duyệt do AI tự suy ra. Lượt hiện tại thực hiện việc ghi nhận và lập kế hoạch; không tự khởi chạy code, tạo task Codex, merge hay triển khai website.

## 2. Định danh chính xác nội dung được duyệt

- PR hồ sơ: [#20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20).
- Nhánh hồ sơ tại thời điểm chốt: `docs/mdv2-cms-demo-sdd-20261128`.
- **Commit đầy đủ được duyệt:** `1ae65b1daad8471576551fa461e997f696bf4cbb`.
- Bộ ID gốc được duyệt: `MDV2-CMS-P1-v1.0.1-CANDIDATE`, `MDV2-CMS-SDD-v1.0.1-CANDIDATE`, `MDV2-CMS-AC-v1.0.1-CANDIDATE`, `MDV2-CMS-DEC-v1.0.1-CANDIDATE`.
- Cách tham chiếu baseline sau duyệt: **CMS v1.0.1 tại SHA trên + quyết định `MDV2-CMS-APPROVAL-20261129-01`**. Không đổi nội dung chức năng hoặc tự tăng phiên bản đặc tả.
- Review trước phê duyệt: [MASTER review v1.1.0](https://github.com/Kenbinhoainam/WebMinhDuc/blob/3974b2d3a65b358ebb8616d522a713419578c281/docs/specifications/cms-demo/CMS-MASTER-REVIEW.md).

| Tài liệu cố định | Git blob SHA đã đọc |
|---|---|
| [CMS-CURRENT-STATE.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-CURRENT-STATE.md) | `8591f1afef71548f62935012d937e8f9e472e9f6` |
| [CMS-DEMO-SPEC.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md) | `577bbc13467580b6b413c225c7d88bd8bd5d4a23` |
| [CMS-ACCEPTANCE-CRITERIA.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) | `9b5e949ce4c60d55400e5b0ca7991f3ffeeb54b9` |
| [CMS-DECISIONS.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DECISIONS.md) | `5d3fdff9c6a6622fe68cd37956bdfa68ed0b4319` |

**Quy tắc trạng thái:** các chữ `CANDIDATE` / “Chờ PO duyệt” trong snapshot gốc phản ánh trạng thái trước quyết định này. Đối với sáu CMS-P và tám DEC được liệt kê dưới đây, trạng thái hiệu lực hiện tại là **PO Approved cho prototype**, theo quyết định này. Snapshot gốc được giữ nguyên để tránh thay đổi nội dung đã duyệt. Commit mới trên nhánh #20 không tự nằm trong baseline; phải đối chiếu thay đổi theo phạm vi.

## 3. Sáu đặc tả được duyệt

| Mã | Phạm vi được duyệt | Trạng thái |
|---|---|---|
| CMS-P01 | Khung quản trị riêng, Tổng quan, điều hướng sáu phân hệ, reset và lối xem website | **Approved — prototype** |
| CMS-P02 | 15 bài seed + tạo mới, hai loại khối nội dung đại diện, nháp/xuất bản/preview và SEO runtime | **Approved — prototype** |
| CMS-P03 | 8 việc làm, 3 chương trình; quản trị nội dung/trạng thái và hành vi form liên quan | **Approved — prototype** |
| CMS-P04 | Kho Media chọn sẵn, alt/caption và bản dịch năm ngôn ngữ theo phiên bản | **Approved — prototype** |
| CMS-P05 | Kế thừa F01–F06, tìm/lọc/phân công, ba trạng thái, cảnh báo trùng F03, CSV và reset | **Approved — prototype** |
| CMS-P06 | AI mô phỏng bốn kênh từ bản xuất bản mẫu; truy vết, chỉnh sửa, lỗi/thử lại, lưu nháp/sao chép | **Approved — prototype** |

## 4. Tám quyết định chuyển từ pending sang Approved

| Mã | Nội dung được duyệt tại phiên bản cố định | Trạng thái hiệu lực |
|---|---|---|
| DEC-CMS-03 | 15 bài seed + tạo mới; thông điệp giới thiệu Trang chủ và mô tả tóm tắt 5 dịch vụ; không gồm events/page-builder | **PO Approved — 29/11/2026** |
| DEC-CMS-05 | Bộ nhớ phiên SPA; reload/tab mới/reset về seed; không lưu CMS/hồ sơ vào localStorage/sessionStorage | **PO Approved — 29/11/2026** |
| DEC-CMS-06 | 21 ảnh thật + 4 ảnh ý niệm có nhãn; loại 27 ảnh HR2B khỏi Media Picker; metadata/alt/caption theo snapshot bài | **PO Approved — 29/11/2026** |
| DEC-CMS-07 | Công tắc lỗi AI, Thử lại và sourceRef có revisionId | **PO Approved — 29/11/2026** |
| DEC-CMS-08 | Nền code PR #19 @ 0bee09bf hoặc nhánh kế thừa đã xác minh | **PO Approved — 29/11/2026** |
| DEC-CMS-09 | AI chỉ đọc publishedVersion; seed REV-SEED dùng cho demo; nguồn chỉ nháp bị chặn; chưa có luồng duyệt chưa xuất bản | **PO Approved — 29/11/2026** |
| DEC-CMS-10 | Khóa slug 15 seed; bài mới khóa sau lần xuất bản đầu; publishedSeq ưu tiên tin mới, không ghi đè featured | **PO Approved — 29/11/2026** |
| DEC-CMS-11 | Chương trình đóng chặn F06 theo chương trình đang chọn ở mọi đường vào; F05 tiếp tục tư vấn; giữ trường và lựa chọn hiện có | **PO Approved — 29/11/2026** |

Tiếp tục kế thừa các quyết định đã ghi nhận trước đó: **DEC-CMS-01** (khung riêng), **DEC-CMS-02** (ADMIN VI, nội dung công khai 5 ngôn ngữ), **DEC-CMS-04** (Mới / Đang xử lý / Đã đóng). Không yêu cầu PO chọn lại.

## 5. Phạm vi công nghệ và thẩm quyền

- Prototype giữ **React + TypeScript + Vite**; dữ liệu mô phỏng, noindex, một loại vai trò ADMIN.
- Định hướng production đã có vẫn là Next.js + TypeScript / **Spring Boot** / CMS viết riêng / PostgreSQL; quyết định này không bắt đầu chuyển đổi công nghệ.
- AI tạo nháp Website, Facebook, Zalo và kịch bản TikTok đã được chọn; đợt prototype dùng mô phỏng, không gọi API thật. Tự đăng mạng xã hội, sinh video, dịch AI chưa nằm trong phạm vi này.
- Phê duyệt này không tự chốt các quyết định production khác, thay đổi phạm vi thương mại, nghiệm thu runtime, merge PR hoặc xuất bản site.
- Sửa lỗi/chi tiết kỹ thuật để đạt AC đã duyệt không đòi PO duyệt lại cùng lựa chọn. Chỉ trình lại khi thực sự thay đổi phạm vi, hành vi hoặc quyết định đã được duyệt.

## 6. Bước tiếp theo được giao

MASTER lập [kế hoạch triển khai](../../plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md), chuẩn bị [prompt CMS-W1](../../ai/tasks/CMS-W1-EXECUTOR-PROMPT.md) và cập nhật Issue #22. Executor sẽ nhận phạm vi thực thi khi có lệnh giao việc; không coi tài liệu chuẩn bị này là bằng chứng task Codex đã được tạo.
