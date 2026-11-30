# CMS Flagship · Biên bản phê duyệt của PO

**30/11/2026 · OPTION_A_APPROVED · PROTOTYPE_SCOPE**

PO chọn **“Duyệt phương án A”** khi được hỏi về phương án A của CMS prototype tại `a8bf9cdb`. Nội dung câu hỏi xác định F01–F06 và 14 ca UX, hoãn CTA Tuyển sinh và mở rộng Unsaved Guard. Hồ sơ đã duyệt là **MDV2-CMS-FLAGSHIP-v0.1-CANDIDATE** tại exact SHA **`a8bf9cdb67d19fe2b35132c840ccff8029da56d9`**. [PR #50](https://github.com/Kenbinhoainam/WebMinhDuc/pull/50) · [Mục lục bản đã duyệt](https://github.com/Kenbinhoainam/WebMinhDuc/blob/a8bf9cdb67d19fe2b35132c840ccff8029da56d9/docs/specifications/cms-flagship-20261130/README.md) · [Bảng quyết định](https://github.com/Kenbinhoainam/WebMinhDuc/blob/a8bf9cdb67d19fe2b35132c840ccff8029da56d9/docs/specifications/cms-flagship-20261130/PO-DECISIONS.md)

| Quyết định | Kết quả | Phạm vi đã duyệt |
|---|---|---|
| PO-CMS-F01 | A | Shell/Overview, nhóm sidebar, hàng đợi, nhãn KPI và focus theo ngữ cảnh |
| PO-CMS-F02 | A | Token, responsive, focus, feedback và guard theo hành vi hiện tại |
| PO-CMS-F03 | A | Editor/Preview/Media, nhóm hành động gần đầu, hai mode preview và Gallery/List |
| PO-CMS-F04 | A | Trạng thái bản dịch theo locale, tham chiếu VI, focus lỗi theo validation hiện có |
| PO-CMS-F05 | A | Hai trục trạng thái Jobs/Tuyển sinh, Leads table/list và drawer/sheet theo viewport |
| PO-CMS-F06 | A | AI mock, sourceRef theo output, bàn phím, retry và lối vào kho nháp |
| PO-CMS-F07 | Hoãn | CTA Tuyển sinh, UX-15 ngoài phạm vi triển khai |
| PO-CMS-F08 | Hoãn mở rộng | Giữ nguyên phạm vi bảo vệ thay đổi hiện tại. Mở quyết định riêng nếu cần thêm trạng thái hoặc Media. |
| PO-CMS-PROD | Chờ quyết định riêng | Hồ sơ kiến trúc là đầu vào cho các ADR production. |

**AC đã duyệt** `AC-CMS-UX-01` đến `AC-CMS-UX-14` vẫn `NOT_RUN` trên bản triển khai. `AC-CMS-UX-15` hoãn. Giữ trọn 16 AC, 30 subcase, 5 demo của CMS v1.0.1, nghiệp vụ F01–F06, cách ly draft/published, dữ liệu trong phiên, reset, 5 locale Public và ADMIN VI. Bản Candidate gốc lưu nguyên ở exact SHA đã duyệt để truy vết. [AC Delta](https://github.com/Kenbinhoainam/WebMinhDuc/blob/a8bf9cdb67d19fe2b35132c840ccff8029da56d9/docs/specifications/cms-flagship-20261130/CMS-ACCEPTANCE-CRITERIA-DELTA.md) · [Ma trận CSV](https://github.com/Kenbinhoainam/WebMinhDuc/blob/a8bf9cdb67d19fe2b35132c840ccff8029da56d9/docs/specifications/cms-flagship-20261130/CMS-UX-AC-MATRIX.csv)

## Điều kiện bàn giao tiếp

- **UI-06** ghim SHA nền tích hợp và rà allowlist theo quyền sở hữu W0/P3. `AdminShell.tsx` và các path shared cần receipt chuyển quyền hoặc do custodian áp dụng. Cấp riêng receipt cho CMS-01. [Đề xuất quyền ghi](https://github.com/Kenbinhoainam/WebMinhDuc/blob/a8bf9cdb67d19fe2b35132c840ccff8029da56d9/docs/specifications/cms-flagship-20261130/CMS-FILE-OWNERSHIP-PROPOSAL.md) · [Receipt dự thảo](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c04551f1349d26fa90511cfe556b39858f9fd6b8/docs/plans/prototype-overhaul-20261129/p3-flagship/ui06-w0/WRITER-RECEIPTS.md)
- **CMS-01** bàn giao contract primitive, guard/focus/responsive và SHA. **CMS-02** nhận receipt và allowlist riêng khi contract ổn định. QA độc lập chạy UX-01–14 và hồi quy baseline trước khi PO xem bản Preview candidate. [Checklist Preview](https://github.com/Kenbinhoainam/WebMinhDuc/blob/a8bf9cdb67d19fe2b35132c840ccff8029da56d9/docs/specifications/cms-flagship-20261130/CMS-PREVIEW-COMPARISON-CHECKLIST.md)
- **W0 Preview** tiếp tục `BLOCKED_PREVIEW_BUILD` theo checkpoint hiện hành. Source `preview@24d8db82fb2331f7f1639c14121d9e4ce6246340` có check build thất bại. Worker version trùng tiền tố URL gắn với build nhánh `prototype@994141da4d153c6a148e93dfde270c5578f7d39e`. UI-06 cần đối chiếu log gốc và ghi artifact digest, revision, source SHA, URL và smoke. [W0](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43#issuecomment-7277360947) · [Receipt Preview](https://github.com/Kenbinhoainam/WebMinhDuc/blob/c04551f1349d26fa90511cfe556b39858f9fd6b8/docs/plans/prototype-overhaul-20261129/p3-flagship/ui06-w0/PREVIEW-DEPLOYMENT-RECEIPT.md)
- Phê duyệt này áp dụng cho phương án và tiêu chí thiết kế prototype. Receipt giao source, Preview QA và phát hành theo các gate riêng. PR #50 là hồ sơ tài liệu.

[Tracker CMS #46](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46) · [Tracker MASTER #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40)
