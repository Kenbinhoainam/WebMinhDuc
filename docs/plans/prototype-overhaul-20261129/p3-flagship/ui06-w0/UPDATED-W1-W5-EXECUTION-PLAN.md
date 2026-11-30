# Kế hoạch W1–W5 · hiệu lực sau W0

Public SDD `dae729523003654cc00b52e96f0cb33af70ece9e` có 5 SPEC, 5 DEC hiệu lực và 25 AC. P3 `eff34a4cf5dfb0a4c949830be00788d15046a0ee` cung cấp bảy prompt, scorecard và mapping file. Bản W0 ngày 30/11 thay gốc dispatch cũ chỉ khi MASTER xác nhận source, Preview và quyền writer. [quyết định MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224) · [SDD](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) · [trace 25 AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv)

| Chặng | Điều kiện mở | Đầu ra và điều kiện chuyển |
|---|---|---|
| W0 · UI-06 | Xác minh đang thực hiện | Build đúng root, checksum, Worker version, stable/candidate URLs, smoke desktop/mobile × 5 locale, receipt ownership. Khi đủ, ghi W0_BASELINE_VERIFIED — READY_FOR_W1 trên #40. |
| W1 · UI-01 | W0 đạt và MASTER kích hoạt #42 trên full SHA vừa kiểm | Foundation P3 và các tệp R4 theo [ma trận](OWNERSHIP-MATRIX.md); WOFF2 tự host, token navy và active Việc làm cho Education; ảnh/font metrics/CLS/contrast, build + header/hero/motion/hydration, PR từ source sạch. UI-06 kiểm toàn bộ diff và ký FOUNDATION_READY với full SHA. |
| W2 · UI-02..05 | FOUNDATION_READY | Dispatch song song trên cùng SHA, mỗi branch/worktree/allowlist một writer. Nộp PR, AC, test, evidence và delta shared/5-locale. UI-06 kiểm MODULES_READY. |
| CMS-01 · #46 | W0 và receipt từ cùng source với UI-01 | Option A đã duyệt. Chạy song song UI-01 trên tệp riêng. Chốt primitive, class, focus/breakpoint, guard/reset và full foundation SHA. |
| CMS-02 · #46 | CMS-01 bàn giao contract, SHA và quyền ghi riêng | Mở module ngay khi foundation CMS đạt. Các module Public mở theo foundation Public. |
| W3 · UI-06 | Module PR sạch, đã nhả quyền, đủ dependency | Integration branch riêng. Bảo toàn source, ENOENT, CMS và F01–F06. Khóa SHA sau gate, ghi INTEGRATED_FOR_INDEPENDENT_QA. |
| W4 · UI-07 | Checkout độc lập của SHA W3 | Đối chiếu 25 Public AC, 16 CMS AC/30 subcase/5 demo, 14 CMS Flagship UX AC, P3 scorecard và rubric R4 đạt ≥90/100, 0 Hard Gate FAIL. Ghi finding, giao đúng owner sửa, retest SHA mới. |
| W5 · MASTER/PO | SHA cuối và QA đạt | Gắn đúng artifact vào Worker Preview, smoke lại, ảnh trước/sau, mapping + rollback, gửi PO duyệt Design Freeze. |

Mỗi candidate tích hợp đạt gate đều được cập nhật lên Preview theo quyền, ghi lịch sử từng revision. W5 chốt bản PO duyệt. Phân loại R1–R4 theo từng đề xuất ở #47. Điều nằm trong AC đã ký có thể triển khai sau gate tương ứng dù research khác còn mở. Thiết kế/hành vi mới, copy chưa xác thực hoặc media thiếu quyền giữ `SPEC_PENDING_PO` kèm nguồn, delta AC và quyết định cần thiết. Tài liệu/URL riêng tư dùng kênh PO đã duyệt. [research](https://github.com/Kenbinhoainam/WebMinhDuc/issues/47) · [CMS design](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46)

## Handoff đã đối chiếu

| Handoff | Đầu vào dùng được | Quyết định còn mở |
|---|---|---|
| [R2 #51](https://github.com/Kenbinhoainam/WebMinhDuc/pull/51) · `4850940d7f9568db9fac39f0a932c07c75a11151` | Danh mục và lựa chọn media theo quyền được cấp | Quyền riêng tư/giấy phép PO-R2-01..12, ưu tiên 01–03 trước khi sử dụng |
| [R4 #49](https://github.com/Kenbinhoainam/WebMinhDuc/pull/49) · `9547cd50bd778d06be52664db91fe30fc1213afb` | Snapshot thiết kế đã duyệt; biên bản tại `01f08a5d8dc8d0f27157afd6a8d4cab90ac804de` | DEC-R4-01..06 đã chốt, tiếp tục chờ W0 và receipt ghi source. [R4 đã duyệt](https://github.com/Kenbinhoainam/WebMinhDuc/blob/01f08a5d8dc8d0f27157afd6a8d4cab90ac804de/docs/plans/flagship-r4-art-direction-20261130/R4-PO-APPROVAL-AND-WAVE-SCOPE.md) |
| [CMS #50](https://github.com/Kenbinhoainam/WebMinhDuc/pull/50) · `681ba6073ae890db55e76f82edc077401febde9e` | Option A trên spec `a8bf9cdb67d19fe2b35132c840ccff8029da56d9`, F01–F06, UX-01..14 | F07/F08 hoãn; giữ hợp đồng Unsaved Guard cũ |
| [P-ARCH #48](https://github.com/Kenbinhoainam/WebMinhDuc/pull/48) · `14117ec541b9bcb58482b53187ee9ab7a40e32fd` | Giao diện API và tài liệu kiến trúc tham khảo | PARCH-PO-01..09, gate P1 và bằng chứng thương mại còn mở |

MASTER ghi PO đã nhận kết quả R1/R3/UI-07; chưa thấy handoff có full SHA/coverage trên GitHub. Nhận báo cáo hiện có khi được cung cấp. [MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7281573589) · [Quyết định Option A](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46#issuecomment-7279154924)

Phạm vi bổ sung R4 thực hiện theo sáu quyết định. W1 phân quyền font/preload/nav cho UI-01 và chuyển giao token chung cho CMS-01. W2 giao navy `#10233d` tại KPI Home, bảng so sánh Services và dải pháp nhân Footer, About Home 4:3 bo 12px, Bento Services 2+3, AboutTeam mô tả trực tiếp và hai lưới tĩnh trong Careers. W3 kiểm cả hai hosting profile, locale, SEO/hydration, hợp đồng CMS và payload form. W4 UI-07 chấm rubric trên candidate có evidence. Các quyết định quyền ảnh R2 vẫn theo tracker #47. [R4 đã duyệt](https://github.com/Kenbinhoainam/WebMinhDuc/blob/01f08a5d8dc8d0f27157afd6a8d4cab90ac804de/docs/plans/flagship-r4-art-direction-20261130/R4-PO-APPROVAL-AND-WAVE-SCOPE.md) · [MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7283428730)
