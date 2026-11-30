# Kế hoạch W1–W5 · hiệu lực sau W0

Public SDD `dae729523003654cc00b52e96f0cb33af70ece9e` có 5 SPEC, 5 DEC hiệu lực và 25 AC. P3 `eff34a4cf5dfb0a4c949830be00788d15046a0ee` cung cấp bảy prompt, scorecard và mapping file. Bản W0 ngày 30/11 thay gốc dispatch cũ chỉ khi MASTER xác nhận source, Preview và quyền writer. [quyết định MASTER](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7270210224) · [SDD](https://github.com/Kenbinhoainam/WebMinhDuc/pull/37) · [trace 25 AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv)

| Chặng | Điều kiện mở | Đầu ra và điều kiện chuyển |
|---|---|---|
| W0 · UI-06 | Xác minh đang thực hiện | Build đúng root, checksum, Worker version, stable/candidate URLs, smoke desktop/mobile × 5 locale, receipt ownership. Khi đủ, ghi W0_BASELINE_VERIFIED — READY_FOR_W1 trên #40. |
| W1 · UI-01 | W0 đạt và MASTER kích hoạt #42 trên full SHA vừa kiểm | 8 tệp, screenshot/rect/contrast, build + header/hero/motion/hydration, PR từ source sạch. UI-06 kiểm toàn bộ diff và ký FOUNDATION_READY với full SHA. |
| W2 · UI-02..05 | FOUNDATION_READY | Dispatch song song trên cùng SHA, mỗi branch/worktree/allowlist một writer. Nộp PR, AC, test, evidence và delta shared/5-locale. UI-06 kiểm MODULES_READY. |
| CMS-01/02 · #46 | PO duyệt supplemental SDD, exact AC và tệp từng writer | Phạm vi nền tảng và module có receipt riêng. Chạy song song phần độc lập sau khi chốt boundary. Trong thời gian chờ chỉ lập spec. |
| W3 · UI-06 | Module PR sạch, đã nhả quyền, đủ dependency | Integration branch riêng. Bảo toàn source, ENOENT, CMS và F01–F06. Khóa SHA sau gate, ghi INTEGRATED_FOR_INDEPENDENT_QA. |
| W4 · UI-07 | Checkout độc lập của SHA W3 | Đối chiếu 25 Public AC, H2 regression, ghi finding, giao đúng owner sửa, retest SHA mới. |
| W5 · MASTER/PO | SHA cuối và QA đạt | Gắn đúng artifact vào Worker Preview, smoke lại, ảnh trước/sau, mapping + rollback, gửi PO duyệt. |

Mỗi candidate tích hợp đạt gate đều được cập nhật lên Preview theo quyền, ghi lịch sử từng revision. W5 chốt bản PO duyệt. Phân loại R1–R4 theo từng đề xuất ở #47. Điều nằm trong AC đã ký có thể triển khai sau gate tương ứng dù research khác còn mở. Thiết kế/hành vi mới, copy chưa xác thực hoặc media thiếu quyền giữ `SPEC_PENDING_PO` kèm nguồn, delta AC và quyết định cần thiết. Tài liệu/URL riêng tư dùng kênh PO đã duyệt. [research](https://github.com/Kenbinhoainam/WebMinhDuc/issues/47) · [CMS design](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46)
