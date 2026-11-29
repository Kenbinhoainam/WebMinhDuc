# Bàn giao D4–D5 · CMS tích hợp

Issue [#25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25) · [Draft PR #39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) · nhánh `feat/cms-final-integration`. **SHA nguồn cố định cho H2** `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa`. Checkout đúng SHA này khi dựng và thu bằng chứng. Các commit tài liệu bàn giao sau SHA này giữ nguyên cây ứng dụng và test.

## Baseline, ownership và cách tiếp nhận

| Nguồn | SHA đã xác minh | Phạm vi |
|---|---|---|
| W1 · PR #32 | `c73dc1301b7f39985c87e520fb50ac8c96dc56f1` | Gate READY_FOR_MODULES, contract W1 v1.0.1. Parent trực tiếp của bản tích hợp. |
| E · PR #35 | `5caa68c5a97b0c0e2c38f1da2e64e55a495e49ae` | 15 tệp Editorial, Media, bản dịch, public adapters và test/receipt. |
| F · PR #38 | `108d8563aabd086270adc091dedb9f2e888429bf` | 11 tệp Việc làm, Tuyển sinh, Hồ sơ, CSS, test và receipt. Tách từ đúng W1 v1.0.1. |
| G · PR #36 | `a66dea6a34a56bae9ed8593a8537085d23a2e0b0` | 8 tệp AI mock, CSS, test và receipt. |

E và G đều tách từ W1 v1.0 `334cf974946031d405308644b3f39becf995fbda`. Đã đối chiếu từng tệp PR với delta lên v1.0.1, không có path đụng nhau. Giữ đủ ba parent nguồn và các sửa đổi W1. #34 là PR tài liệu chuẩn bị; F được tích hợp từ #38. D giữ nhánh tích hợp, shell, bridge public, và test tích hợp theo [receipt writer](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7251311694). Host điều phối là Codex GPT‑6.2 Sol qua GitHub connector. GitHub Actions chạy các gate trên Ubuntu bằng checkout SHA nguồn độc lập.

## Các yêu cầu tích hợp đã xử lý

| Yêu cầu | Kết quả triển khai |
|---|---|
| IR-E-01/02/03 | Gắn ContentPanel/MediaPanel vào AdminShell, dùng CSS scoped mà panel tự import; giữ FormData của JSDOM từ W1. Dùng editor Editorial thật trong hydration JA, cổng unsaved và slug `new` có ID. Khối nội dung và Media có query deep link. |
| F-01/02 | Gắn JobsPanel/LeadsPanel, giữ query biên nhận `type/id`, guard, focus, reset và cùng dữ liệu hồ sơ trong SPA. |
| F-03 | Public đọc trạng thái published qua từng entry point F03/F04/F06, F05 độc lập. Runtime metadata/search đọc bản đã xuất bản. Tên dịch vụ CMS không đổi khóa loại dịch vụ F01. Seed giữ catalog R2; chuỗi đã chọn từ CMS giữ đúng ngôn ngữ nội dung. |
| F-04/05 | Giữ validator và MD-003. H2 ghi riêng literal bị từ chối ở public và so trùng MD-003 qua adapter. Hai lần gửi public hợp lệ cùng MD001 kiểm cảnh báo. Test quantity kiểm tùy chọn, chặn 0 và truy được 50 trong dialog. |
| G-01/02/03 | Gắn AiPanel, giữ bốn kênh, published source, nháp mạng xã hội trong phiên và provenance. Website lưu sang ContentPanel theo slug/ID cùng sourceRef. Hủy timer đang chờ khi rời panel/reset để tránh phục hồi state cũ. |
| Search, SEO và locale | Bài viết áp dụng version trong card/đọc bài, giữ thứ tự featured. Tìm kiếm chứa cả chương trình seed và nội dung mới xuất bản, metadata nhận publication của bài/job/program/dịch vụ. Public giữ vi/en/zh-Hans/ko/ja; ADMIN VI theo boundary W1. |

## Bằng chứng trên SHA tích hợp

**READY_FOR_H2.** GitHub Actions run [#46229874749](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46229874749) thành công. Ubuntu, Node 22.23.5, npm 10.9.9, Chromium 158.0.8127.36. Workflow trên nhánh QA riêng checkout đúng SHA phía trên. Build/test sử dụng website cục bộ qua loopback.

| Lệnh | Kết quả |
|---|---|
| `npm ci`, `npm run build` | PASS. Lockfile, TypeScript, Vite client/SSR và prerender hoàn tất. |
| `npm run test:hydration` | PASS 26/26, gồm EN/JA ADMIN. Ca JA đi qua editor thật, slug `new`, lỗi validation, Back, giữ/lưu/bỏ bản nháp và đổi panel. |
| `node tests/cms-w1-store.mjs`, `node tests/cms-editorial.mjs` | PASS. Snapshot/revision, validation, draft/publish, khối nội dung, alt/caption, bản dịch và reset. |
| `node tests/cms-jobs-leads.mjs` | PASS. Public F03/F04, F06 theo chương trình hiện chọn, F05, sáu biên nhận, lọc, cảnh báo trùng, CSV, reset. |
| `node tests/cms-ai.mjs` | PASS. Chặn nguồn nháp, bốn kênh, lỗi/thử lại, nguồn A/B, lưu Website/social, clipboard lỗi, reset, kiểm network/storage. |
| `npm test`, `npm run test:sprint`, `node tests/v14-forms-demo.mjs` | PASS. Hồi quy việc làm, tuyển sinh, sáu form và chi tiết ADMIN. |
| `npm run test:seo`, `npm run test:review`, `npm run test:catalog`, `npm run audit:i18n` | PASS. SEO/prerender, 40 route/trạng thái locale trong suite review và catalog 5 ngôn ngữ. |
| `python tests/cms-integration-chromium.py` | PASS. Desktop JA ADMIN VI, AI lỗi/thử lại, provenance REV-SEED, Facebook lưu qua SPA, AI → Editorial → xuất bản → metadata/search công khai, Media, Jobs, Leads, reset và mobile drawer EN. |
| `python tests/s2-chromium-e2e.py` | PASS 142 kiểm tra responsive, 50 kiểm tra locale, 0 tràn ngang, page errors hoặc request lỗi. B2B F01 quantity, F03 receipt, MD005, Back/Forward, P41, hero và reduced motion đạt. |

[Lượt CI đầu](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46229691710) phát hiện fixture F01 thiếu địa điểm và ghi chú bắt buộc. Commit `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa` bổ sung hai trường trong suite F để ca quantity chỉ kiểm đúng điều kiện cần kiểm. Validation ứng dụng giữ nguyên. Tất cả gate đã chạy lại trên checkout sạch ở lượt CI thành công.

## Trạng thái và việc H2 tiếp nhận

- Gate tích hợp có 0 blocker mở. Cloud của phiên Codex không cấp terminal. GitHub Actions đã thực hiện đủ gate mà chặng D yêu cầu.
- H2 nghiệm thu độc lập 16 AC theo ma trận dưới đây, gồm các điều kiện trình duyệt, zoom, reduced motion và chứng cứ từng nhánh. D nhận finding gắn SHA và bước tái hiện. Kiểm thêm title dịch vụ đã sửa vẫn mở đúng loại F01, cùng disposition MD-003 cho AC11.
- Preview chờ quyết định đích và audience của MASTER/PO sau H2. [Kế hoạch preview](PREVIEW-RELEASE-PLAN.md)

## Ma trận chờ H2

Trạng thái sau đây là nghiệm thu đầu cuối. Gate tích hợp ghi kết quả chạy riêng bên trên.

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

