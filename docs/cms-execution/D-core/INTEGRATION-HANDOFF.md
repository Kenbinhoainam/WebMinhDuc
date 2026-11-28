# Bàn giao tích hợp · checkpoint W1

Issue D #25, hub #24, umbrella #22. D giữ nhánh `feat/cms-demo-v1` và [Draft PR #32](https://github.com/Kenbinhoainam/WebMinhDuc/pull/32). SHA nguồn, kiểm thử và trạng thái mở gate nằm trong [W1-RECEIPT.md](W1-RECEIPT.md). PR E/F/G và SHA H2 chưa có tại checkpoint này.

## Tiếp nhận

1. D chạy build, prerender, hydration và các kiểm tra trong receipt trên checkout sạch của remote SHA cố định. Nếu lỗi, ghi bước tái hiện, sửa đúng owner rồi chạy lại. Khi đạt, D ghi READY_FOR_MODULES và công bố cùng SHA cho #26, #27, #28.
2. E/F/G tách nhánh riêng từ SHA đó, ghi receipt và integration requests theo [W1-CONTRACT.md](W1-CONTRACT.md). D tạm nhả writer trong lúc chờ các PR. Mỗi người giữ tệp đã phân công.
3. Khi có receipt, D so ancestry/contract, diff theo path, kết quả test và các yêu cầu cho panel/locale/SEO. Tiếp nhận phần đã review trên nhánh feature, hoàn thiện adapter và sinh lại locale nếu thay catalog. Giữ commit gốc của tác giả để truy vết.
4. D dựng lại bản tích hợp từ SHA cố định, bàn giao cho H2 và liên kết ma trận H. Finding ghi AC, thiết bị/locale, bước tái hiện và source. Owner sửa đúng phân hệ, H kiểm lại trên SHA mới. MASTER tổng hợp trước khi giao PO.

## Ma trận chờ H2

Trạng thái sau đây là nghiệm thu đầu cuối. Receipt ghi riêng các assertion W1 đã chạy.

| AC-CMS | Phần phải chứng minh | Owner | H2 |
|---|---|---|---|
| 01 | Phiên SPA, lưu/hủy/bỏ sửa và KPI thật | D + H | NOT_RUN |
| 02–04 | Validation, slug, nháp, xuất bản, thứ tự, SEO/search và preview | E + D + H | NOT_RUN |
| 05 | Job F03/F04, F06 theo chương trình tại lúc submit, F05 độc lập | F + H | NOT_RUN |
| 06–07 | Media theo bài và JA v1/nháp v2, fallback trên CMS/public | E + H | NOT_RUN |
| 08–10 | Nguồn published, revision cũ/mới, bốn kênh, lưu website/social, clipboard/error | G + E + H | NOT_RUN |
| 11 | Sáu form, biên nhận, trùng F03, phân công, CSV | F + H | NOT_RUN |
| 12–13 | Reset/Hủy/Escape, keyboard/focus và drawer qua các module | D + E/F/G + H | NOT_RUN |
| 14 | 320×740 đến 1920×1080 theo ma trận AC14, zoom 200%, reduced motion | H | NOT_RUN |
| 15 | Theo dõi storage/network khi thao tác đủ module, gồm AI/F01–F06 | G + F + H | NOT_RUN |
| 16 | ADMIN VI, trở về đúng public locale, preview locale theo version | D + E + H | NOT_RUN |

## Năm demo trên cùng source SHA

| Demo | Chuẩn bị và kết quả ghi lại |
|---|---|
| 01 · Không gian quản trị | Reset, vào từ EN/JA. Cập nhật MD-001, quay public và trở lại, kiểm KPI, ba lựa chọn rời editor, focus và drawer. |
| 02 · Soạn và xuất bản | Reset. Dùng hai bài chung ảnh, JA v1 đã duyệt và nháp v2. Kiểm Publish buffer hiện hành, search/SEO, thứ tự tin mới và reset. |
| 03 · Tuyển dụng/tuyển sinh | Reset. Đóng MD001/MD007 và một chương trình. Thử các đường vào F06, đổi lựa chọn, kiểm số hồ sơ trước/sau, gửi F05. Reset sau demo. |
| 04 · AI mô phỏng | Reset. Một nguồn chỉ nháp và một nguồn published A có nháp B. Tạo bốn kênh, mở lại A sau khi publish B, thử lỗi/thử lại, sửa và lưu CMS/social. |
| 05 · Hồ sơ | Reset, gửi F01–F06 khi tin/chương trình mở. Kiểm biên nhận, hàng đợi, cảnh báo trùng, CSV. Tạo đủ sáu loại thay đổi rồi thử Hủy/Escape/xác nhận reset. |

Ước lượng kế hoạch còn W2 từ 1,5–2,5 ngày công, W3 từ 0,5–1 ngày, W4 từ 1–1,5 ngày. E/F/G có thể chạy song song sau W1. Chưa tính thời gian khôi phục runner và sửa finding H2. D cập nhật dự báo khi W1 qua gate và khi đủ ba receipt module.
