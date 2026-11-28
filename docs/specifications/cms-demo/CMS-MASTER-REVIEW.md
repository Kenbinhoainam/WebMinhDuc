# CMS-MASTER-REVIEW — Tái review P1-CMS/P2-CMS v1.0.1 trước khi PO duyệt

- **Mã báo cáo:** `MDV2-CMS-REVIEW-v1.1.0`.
- **Ngày review:** 29/11/2026 (Asia/Bangkok).
- **Trạng thái:** `REVIEW_COMPLETE / SPEC_READY_FOR_PO_APPROVAL / IMPLEMENTATION_NOT_AUTHORIZED`.
- **Hồ sơ được review:** [PR #20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20), `MDV2-CMS-SDD-v1.0.1-CANDIDATE`, remote HEAD `1ae65b1daad8471576551fa461e997f696bf4cbb`.
- **Bản được đối chiếu:** v1.0.0-CANDIDATE tại `5166c05181b1b1620eae5c4cd168a496e013b33c`.
- **Review lần 1:** [MDV2-CMS-REVIEW-v1.0.0](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c1cba2b99c7daa197145136571ca5a6540c67476/docs/specifications/cms-demo/CMS-MASTER-REVIEW.md), R1–R6. Bản lịch sử được giữ nguyên trong commit này; kết luận lần 2 bên dưới áp dụng cho ứng viên mới.
- **Mã nguồn tham chiếu:** [PR #19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19), `0bee09bfabafe5e6119906c05156f377eaa70133`, trên PR #12 `848458ea60900ceebaa8f131550cbf8d2417f1bc`; PR #19 chưa merge.
- **Phạm vi lượt này:** đọc bốn tài liệu mới, kiểm tra diff/nguồn GitHub, đối chiếu xử lý R1–R6 và lập bảng trình PO duyệt. Không thay đổi bốn tài liệu của Gemini, không chỉnh code hoặc chạy runtime QA.

## 1. Kết luận trình Project Owner

**Gói CMS v1.0.1-CANDIDATE đã sẵn sàng để PO xem xét phê duyệt.** R1–R6 đều được xử lý ở cấp đặc tả; không phát hiện điểm chặn đặc tả còn lại trong phạm vi sáu nhận xét đã giao.

- P1-CMS được kế thừa, không cần làm lại Discovery.
- Sáu đặc tả CMS-P01–CMS-P06 đủ cơ sở để trình duyệt cùng các quyết định liên quan.
- Ba quyết định đã ghi nhận được giữ nguyên: DEC-CMS-01/02/04.
- Tám đề xuất DEC-CMS-03/05/06/07/08/09/10/11 vẫn **Chờ PO duyệt**. Việc sửa nhận xét thành công không tự phê duyệt các đề xuất này.
- Bộ nghiệm thu có **16 AC duy nhất, AC-CMS-01 đến AC-CMS-16; 16/16 đều Chưa kiểm tra**. Đây là trạng thái đúng của hồ sơ SDD chưa triển khai.

**SPEC_READY_FOR_PO_APPROVAL không có nghĩa là PO_APPROVED, QA_PASS hoặc DEMO_DEPLOYED.** MASTER đề nghị duyệt đúng phiên bản và SHA nêu trên; chưa lập kế hoạch triển khai trước quyết định của PO.

## 2. Bằng chứng GitHub và giới hạn kiểm chứng

| Hạng mục | Kết quả đã xác minh |
|---|---|
| Repository | `Kenbinhoainam/WebMinhDuc`, public; không đưa thông tin thương mại riêng hoặc dữ liệu hồ sơ thật vào báo cáo |
| PR #20 | Open / Draft / chưa merge; nhánh `docs/mdv2-cms-demo-sdd-20261128` |
| HEAD hồ sơ mới | `1ae65b1daad8471576551fa461e997f696bf4cbb` |
| Diff từ bản review trước | Đúng 1 commit mới, chỉ sửa 4 tài liệu CMS; không có source/test/config hoặc bản xuất bản |
| Bốn tài liệu | [P1](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-CURRENT-STATE.md), [SPEC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md), [AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md), [DECISIONS](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DECISIONS.md); cùng mã v1.0.1-CANDIDATE |
| Nguồn code tham chiếu | PR #19 vẫn ở `0bee09bfabafe5e6119906c05156f377eaa70133`; không suy ra mã này đã được merge hoặc triển khai |
| Cách review | Đối chiếu tài liệu/diff; kiểm đếm ID/trạng thái/cấu trúc AC; rà độc lập các nhóm R1/R6, R2/R3 và R4/R5 rồi tổng hợp |
| Runtime QA | Chưa chạy build, browser hoặc test; không xác nhận AC đạt hoặc preview CMS mới tồn tại |

Bốn tệp được Gemini sửa:
1. `docs/specifications/cms-demo/CMS-CURRENT-STATE.md`
2. `docs/specifications/cms-demo/CMS-DEMO-SPEC.md`
3. `docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md`
4. `docs/specifications/cms-demo/CMS-DECISIONS.md`

## 3. Kết quả xử lý R1–R6

| Nhận xét | Kết quả tái review | Bằng chứng và hành vi được đặc tả | Phê duyệt còn liên quan |
|---|---|---|---|
| **R1 — Nguồn AI theo phiên bản** | **Resolved ở cấp đặc tả** | SPEC §3.2/§3.3/§3.6 và AC08–10: AI chỉ đọc `publishedVersion`; seed có `REV-SEED` với nhãn đã duyệt làm mẫu demo; trạng thái mở/đóng độc lập với duyệt nội dung; A xuất bản + B nháp vẫn sinh theo A, sau xuất bản B mới dùng B; `sourceRef` giữ `revisionId` | DEC-CMS-09 |
| **R2 — Xuất bản, slug và thứ tự bài** | **Resolved ở cấp đặc tả** | SPEC §3.2/§6 và AC03–04: validate nội dung đang thấy; hợp lệ thì cập nhật nháp/xuất bản nguyên tử, không hợp lệ giữ bản xuất bản cũ; khóa 15 slug seed và slug bài mới sau lần xuất bản đầu; `publishedSeq` đưa bài vừa xuất bản lên đầu danh sách tin mới mà giữ các khối featured cố định; SPA giữ phiên, F5 không phục hồi bài mới | DEC-CMS-03/10 |
| **R3 — Ảnh và bản dịch theo phiên bản** | **Resolved ở cấp đặc tả** | SPEC §3.4/§6 và AC06–07: metadata Media là mặc định lúc gắn ảnh; alt/caption lưu riêng từng bài và snapshot; sửa A không đổi B; JA v1 đang xuất bản được giữ khi JA v2 mới là nháp hoặc mới đánh dấu duyệt; kiểm tra cả CMS Preview và public SPA | DEC-CMS-06 |
| **R4 — Đóng tuyển sinh tại mọi đường vào F06** | **Resolved ở cấp đặc tả** | SPEC §3.3, AC05 và DEC11: xét trạng thái đã xuất bản của chương trình đang chọn ở danh sách, chi tiết chương trình đóng và chi tiết chương trình khác; đóng thì chặn/0 biên nhận/0 bản ghi; mở thì nhận đúng 1 hồ sơ; F05, trường tùy chọn và lựa chọn Chưa chọn/Khác giữ quy tắc hiện có; có hồi quy F04 bên cạnh F03 | DEC-CMS-11 |
| **R5 — Đủ các nhánh nghiệm thu** | **Resolved ở cấp đặc tả** | AC01/13 đủ ba nhánh guard; AC07 kiểm tra public/fallback; AC11 đủ F01–F06 và biên nhận cũ; AC12 gồm Media/bản dịch; ma trận demo quy định seed/reset; AC16 mới kiểm tra ADMIN tiếng Việt khi vào từ locale khác và khôi phục locale khi trở lại website; SPEC §6/§8 có metadata runtime, noindex, tương thích prerender | Giữ quyết định DEC02; cơ chế phiên DEC05 chờ duyệt; không phát sinh lựa chọn kỹ thuật PO mới |
| **R6 — Ghi đúng AI đã được chọn** | **Resolved ở cấp đặc tả** | SPEC §1.1/§3.6/§7, P1 §4 và DEC LOCK-06/§3.6a–6b đã phân biệt AI tạo nháp bốn kênh đã chọn với tự đăng mạng xã hội/sinh video/dịch AI chưa chọn; prototype vẫn mô phỏng | Không yêu cầu PO chọn lại AI |

Nguồn chi tiết: [SPEC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md), [AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md) và [bảng xử lý R1–R6 trong DECISIONS](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DECISIONS.md). “Resolved” chỉ xác nhận nhận xét đã được giải quyết trong hồ sơ; không phải kết quả kiểm thử phần mềm.

## 4. Tám đề xuất trình PO duyệt

MASTER **đề nghị chấp thuận cả tám phương án dưới đây cho prototype**, với các giới hạn được nêu rõ. Đây là khuyến nghị; chưa ghi nhận PO Approved.

| Mã | Lựa chọn đề nghị | Tác động cần PO hiểu |
|---|---|---|
| **DEC-CMS-03** | Chỉnh 15 bài có sẵn + tạo bài mới; hai loại khối nội dung đại diện: thông điệp giới thiệu Trang chủ và mô tả tóm tắt 5 dịch vụ | Đủ trình diễn biên tập và xuất bản; chưa gồm quản lý sự kiện hoặc page-builder kéo thả |
| **DEC-CMS-05** | Lưu trong bộ nhớ của phiên SPA ở một tab; F5/tab mới/reset về dữ liệu mẫu | Phù hợp demo, không cần backend. Bài mới và chỉnh sửa mất khi tải lại; không dùng prototype như CMS lưu trữ thật |
| **DEC-CMS-06** | Kho 21 ảnh thật Minh Đức + 4 ảnh ý niệm có nhãn; loại 27 ảnh mirror HR2B khỏi Media Picker; metadata theo snapshot | Có bộ ảnh chọn được và quản trị alt/caption; chưa upload thật. Phạm vi loại ảnh ở đây là Media Picker, không phải tự xóa tài nguyên toàn website |
| **DEC-CMS-07** | Công tắc mô phỏng lỗi AI, Thử lại và truy vết nguồn/phiên bản | Trình diễn cả thành công lẫn thất bại; không gọi API thật hoặc phát sinh chi phí AI |
| **DEC-CMS-08** | Nền triển khai là PR #19 tại `0bee09bf` hoặc nhánh kế thừa đã được kiểm tra | Kế thừa R2 hợp lệ. Trước lúc thực thi phải xác minh lại HEAD và giữ thay đổi hợp lệ mới; duyệt nền này không đồng nghĩa duyệt merge PR #19 |
| **DEC-CMS-09** | AI chỉ dùng bản đã xuất bản mẫu; nguồn chỉ có nháp bị chặn | Tránh lấy thông tin chưa duyệt. Nguồn “đã duyệt nhưng chưa xuất bản” chưa có luồng riêng trong vòng demo |
| **DEC-CMS-10** | Khóa slug của 15 bài seed; bài mới khóa sau lần xuất bản đầu; bài vừa xuất bản lên đầu danh sách tin mới | Giữ liên kết và thứ tự demo dễ kiểm tra; đổi đường dẫn sau xuất bản nằm ngoài phương án này |
| **DEC-CMS-11** | Tạm đóng chương trình sẽ chặn F06 theo chương trình đang chọn ở mọi đường vào; F05 vẫn tư vấn | Thêm hành vi mẫu đã mô tả rõ; giữ trường form và quy tắc lựa chọn Chưa chọn/Khác hiện hành |

Nguồn: [CMS-DECISIONS §2.2 và §5](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DECISIONS.md).

### Các quyết định tiếp tục kế thừa

- **DEC-CMS-01:** khung quản trị riêng trên `/admin-demo`.
- **DEC-CMS-02:** ADMIN dùng tiếng Việt; quản lý nội dung công khai năm ngôn ngữ.
- **DEC-CMS-04:** hồ sơ prototype giữ Mới / Đang xử lý / Đã đóng.

Các quyết định trên được hồ sơ ghi nhận đã chốt; không hỏi PO lại. Định hướng production vẫn Next.js + TypeScript / **Spring Boot** / CMS viết riêng / PostgreSQL; đợt prototype hiện tại giữ React + TypeScript + Vite.

## 5. Bảng sáu đặc tả để PO duyệt từng mục

Tất cả đều **Spec Ready — Chờ PO duyệt**, chưa có đặc tả nào được MASTER tự chuyển thành Approved.

| Mã | Phạm vi prototype trình duyệt | Quyết định liên quan chưa chốt | Trạng thái |
|---|---|---|---|
| **CMS-P01 — Khung quản trị & Tổng quan** | Khung riêng, 6 mục điều hướng, KPI phiên, reset, xem website; ADMIN VI và locale công khai độc lập | DEC05/08, kế thừa DEC01/02 | **Spec Ready / Pending PO** |
| **CMS-P02 — Nội dung website** | 15 bài + tạo mới, 2 loại khối trang, editor/nháp/preview/xuất bản, đường dẫn và SEO runtime | DEC03/05/09/10 | **Spec Ready / Pending PO** |
| **CMS-P03 — Việc làm & Tuyển sinh** | 8 việc làm + 3 chương trình; sửa nội dung/trạng thái và hành vi F03–F06 liên quan | DEC05/09/11 | **Spec Ready / Pending PO** |
| **CMS-P04 — Media & Bản dịch** | Kho ảnh chọn sẵn, alt/caption và bản dịch năm ngôn ngữ theo phiên bản; fallback VI | DEC06, kế thừa DEC02; cơ chế phiên toàn gói DEC05 | **Spec Ready / Pending PO** |
| **CMS-P05 — Hồ sơ F01–F06** | Kế thừa tiếp nhận/tìm lọc/phân công/cảnh báo trùng/CSV/reset; ba trạng thái hồ sơ | Kế thừa DEC04; dùng cơ chế phiên toàn gói DEC05 | **Spec Ready / Pending PO** |
| **CMS-P06 — Trợ lý AI mẫu** | Bốn kênh mô phỏng; chỉ đọc nguồn xuất bản, sửa tay, lưu CMS hoặc sao chép, lỗi/thử lại | DEC07/09 | **Spec Ready / Pending PO** |

Các quyết định dùng chung của gói (như DEC05/08) áp dụng cho các phân hệ liên quan; bảng không tạo thêm quyết định mới.

## 6. Bước tiếp theo và phạm vi được phép

| Bước | Phụ trách | Điều kiện |
|---|---|---|
| Duyệt/sửa từng CMS-P và các DEC còn chờ, gắn đúng phiên bản + SHA | Project Owner tại MASTER | Hồ sơ hiện đã đủ để trình duyệt |
| Ghi nhận quyết định PO vào hồ sơ GitHub, khóa nội dung được duyệt | MASTER | Sau khi nhận quyết định; không tự sửa trạng thái Approved trước đó |
| Chuẩn bị kế hoạch triển khai, Issue/phạm vi công việc và prompt executor, xác minh lại nền mã | MASTER | Sau khi đặc tả và quyết định liên quan được phê duyệt |
| Triển khai/QA/preview theo phạm vi được giao | Executor được chọn ở bước sau | Không thuộc lượt tái review này; chưa tuyên bố giao Codex/Gemini task |

Không tự đổi production scope, merge, xuất bản website hoặc coi SDD approval là chứng nhận QA. Không ấn định ngày demo mới trong lượt này.

## 7. Kiểm chứng và bàn giao báo cáo

- Đã xác minh PR #20 tăng đúng 1 commit so với lần review trước, chỉ thay 4 tài liệu CMS.
- Đã kiểm đếm 16 AC: có màn hình/URL, dữ liệu/trạng thái ban đầu, thao tác và kết quả quan sát; mọi trạng thái vẫn Chưa kiểm tra.
- Đã kiểm tra việc giữ ba quyết định đã ghi nhận và tám đề xuất pending.
- Báo cáo cập nhật tiếp trên nhánh `docs/cms-master-review-20261129` của [Draft PR #21](https://github.com/Kenbinhoainam/WebMinhDuc/pull/21), chỉ thay tệp review. Bốn tài liệu nguồn của Gemini được tham chiếu bằng SHA cố định, không bị sửa.
- Việc xác minh nội dung tệp, remote SHA và diff của commit bàn giao được thực hiện sau khi ghi; kết quả cụ thể nằm ở PR #21 và phần bàn giao MASTER.
- Không có runtime/build/test/triển khai mới. Bằng chứng runtime cũ của PR #19 không được nâng thành kết quả nghiệm thu CMS mới.
