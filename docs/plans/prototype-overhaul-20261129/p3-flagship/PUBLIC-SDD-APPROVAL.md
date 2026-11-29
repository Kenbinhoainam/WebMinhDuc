# Public SDD đã phê duyệt

Ngày ghi nhận 29/11/2026 (Asia/Bangkok) · [Issue P3 #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40)

**APPROVED_FOR_PROTOTYPE.** Khóa snapshot `dae729523003654cc00b52e96f0cb33af70ece9e` trên `docs/c-public-sdd-overhaul-20261129`. Cùng SHA này là HEAD đã đọc lại của Draft PR #37. Phạm vi phê duyệt gồm 5 SPEC, 5 DEC và 25 AC; hồ sơ nguồn giữ nguyên kể cả nhãn lịch sử “Candidate” và “Conditional Approval”. Trạng thái kiểm thử triển khai Public của cả 25 AC là `NOT_RUN`. [SPEC đã khóa](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/P2-PUBLIC-SDD-CANDIDATE.md) · [AC đã khóa](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PUBLIC-AC-CANDIDATE.md)

## Chuỗi bằng chứng

1. **PO đã phê duyệt có điều kiện** toàn bộ 5 DEC. Điều kiện do PO đặt là H xác nhận đủ REV-C-01..07 tại H1.5 Round 2. Hướng dẫn P3 của PO cũng xác nhận trạng thái Round 2 đạt. [Bản ghi PO tại SHA khóa](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md) · [PR #37](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37)
2. **H xác nhận độc lập PASS 7/7, 0 phát hiện mới**, ghi đúng full SHA Public SDD ở mục 5. Bằng chứng đọc tại HEAD PR #33 `69c58081b2856c6d2ab99584747bf50756bc2452`, blob `4397458170611b83b20b9e22fe763735eeb08b6c`. So Round 1 `8f42717d3612ff23fd3e641e7fd9b4ae6cf3fd58` với HEAD H và C Round 1 `b69e4fe017bb0f3c37d182b0b38697f37cb60d0c` với snapshot C. [Review của H, mục 5](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/PUBLIC-SDD-REVIEW.md) · [Xử lý của C](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/REVIEW-RESOLUTION.md) · [PR #33](https://github.com/Kenbinhoainam/WebMinhDuc/pull/33)
3. **Điều kiện đã thỏa** và cả năm DEC có hiệu lực. GitHub ghi hai PR ở trạng thái open, draft, unmerged. Nội dung có thẩm quyền là bản ghi quyết định PO và review độc lập gắn SHA. [PO và điều kiện hiệu lực](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md)

| H1.5 | Nghiệm thu review | Tác động Public |
|---|---|---|
| REV-C-01 | PASS | AC-14 đồng bộ MD002 + MD006, giữ hai slug, cập nhật test và locale |
| REV-C-02 | PASS | AC-02 safe-zone tại >=1440px, kiểm logo/slogan/CTA |
| REV-C-03 | PASS | AC-16 đủ ba đường vào F06, gồm chọn chương trình đóng từ trang chương trình mở |
| REV-C-04 | PASS | AC-25 phân nguồn whitelist CMS 21+4 và manifest runtime |
| REV-C-05 | PASS | Đủ ba dead export, grep trước/sau; bảo vệ files D/F và AC-CMS-11 |
| REV-C-06 | PASS | AC-01 hai lớp gradient, AC-07 giữ rẽ nhánh tuyển sinh |
| REV-C-07 | PASS | AC-12 nhãn “Xem hồ sơ mẫu”, AC-20 ảnh masthead thật có alt |

| Quyết định | Nội dung hiệu lực | AC |
|---|---|---|
| DEC-PUB-01 | OPT-01A. Video 16:9 và nền navy đặc v16, pill logo 104×60, top-veil + scrim và safe-zone submenu. | 01–04 |
| DEC-PUB-02 | OPT-02A + CNT-021..025. Thẻ so sánh xếp cặp mobile, bảng ngữ nghĩa desktop, một F01 inline cuối mỗi chi tiết B2B, giữ nhánh tuyển sinh. | 05–09 |
| DEC-PUB-03 | Core + OPT-03A + OPT-03B. Toast lưu việc, nhịp Home, MD002 và MD006 “Bắc Ninh (Bắc Giang cũ)” với slug hiện có. | 10–14 |
| DEC-PUB-04 | Duyệt toàn bộ. Tuyển sinh, trạng thái F05/F06, đủ AC-CMS-05(4c). | 15–19 |
| DEC-PUB-05 | Approve + OPT-05A. Masthead, #leadership, tên Minh Đức Vina trên 5 locale, Hai Phong/Hai Duong cho EN, dọn HR2B có kiểm tham chiếu, 404 PageMasthead, motion T1–T4. | 20–25 |

Google Maps Phúc Long hiện hiển thị “Cty TNHH MD668 VINA”. Giữ tên trên Maps và chú thích trên website theo PO, ghi đúng tên hiển thị, tránh suy diễn lịch sử pháp nhân. Việc cập nhật Google Maps nằm ngoài phạm vi và ngoài cổng prototype. [Quyết định bổ sung](https://github.com/Kenbinhoainam/WebMinhDuc/blob/dae729523003654cc00b52e96f0cb33af70ece9e/docs/plans/prototype-overhaul-20261129/results/C-design/PO-DECISIONS.md)

Ghi chú đối chiếu metadata. Mô tả #37 tham chiếu nhầm #34 và SHA CMS SDD. Nguồn CMS đã duyệt là [#20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20) tại `1ae65b1daad8471576551fa461e997f696bf4cbb`, bản ghi [#23](https://github.com/Kenbinhoainam/WebMinhDuc/pull/23) tại `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`. [#34](https://github.com/Kenbinhoainam/WebMinhDuc/pull/34) chứa hồ sơ readiness của F. Cập nhật trích dẫn ở P3 giữ nguyên snapshot Public SDD đã được H review.

H2 đã đạt độc lập trên baseline CMS riêng tại `7c02dbb4a60d8b1557a82680e183cdb52b43526f`, sau khi Public SDD được phê duyệt. Xem [cổng H2](IMPLEMENTATION-WAVES.md#w0--xác-minh-h2-và-khóa-baseline) và [checkpoint H](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7253668051).
