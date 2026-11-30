# Work items · gói chuẩn bị dispatch

MASTER #40; UI-01 #42; integration #43; CMS #46; research #47. Đã rà issue và PR trước khi lập danh sách. Các mục Public W2 và UI-07 dưới đây là work item chuẩn bị trong tracker #40. Khi gate mở, tra lại issue đang mở/đã đóng và liên kết hoặc tạo sub-issue riêng theo Mode C. Hai vai trò CMS dùng chung parent #46 cho Option A đã duyệt. Các issue CMS lịch sử #25–28 giữ hồ sơ v1.0.1.

## UI-01 · Foundation

#42 · Chờ W0 + MASTER. AC-PUB-01..04, phần Header của 21/23 và T1–T4 của 25. Bàn giao hình học/contrast Header–Hero, trạng thái video, 7 nhóm/14 mục, Escape/focus, drawer, 2 CTA và reduced motion. Chạy test:header, test:hero, test:motion, test:hydration và build. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-01-DESIGN-HEADER-HERO.md)

## UI-02 · B2B Services

W2 · #40 · Chờ FOUNDATION_READY. AC-PUB-05..09. Kiểm F01 từ listing và detail tới queue ADMIN, nội dung 5 dịch vụ, 5 locale. Nộp kết quả node tests/s2-b2b-flows.mjs, ảnh form/receipt và delta key. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-02-B2B-SERVICES-F01.md)

## UI-03 · Home & Jobs

W2 · #40 · Chờ FOUNDATION_READY. AC-PUB-10..14 và phần Jobs của 25. Kiểm hành trình Home, filter/địa điểm, việc đã đóng, lưu việc, F03/F04, queue và motion. Nộp kết quả npm test, node tests/jobs-sprint1.mjs, số đo Home và ảnh mobile/desktop. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-03-JOBS-HOME.md)

## UI-04 · Education

W2 · #40 · Chờ FOUNDATION_READY. AC-PUB-15..19. Kiểm F05/F06, các entry tuyển sinh, open/closed, file validation và khôi phục bản nháp. Nộp kết quả node tests/education-validation.mjs và ma trận 3 entry × 3 viewport × 5 locale cho F06. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-04-EDUCATION-F05-F06.md)

## UI-05 · About & Contact

W2 · #40 · Chờ FOUNDATION_READY. AC-PUB-20..24 và phần module của 25. Kiểm masthead/404, crop, anchors, contact F02, focus, long title và footer. Nộp kết quả node tests/about-anchors.mjs, ảnh trước/sau và delta copy có nguồn. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-05-MASTHEAD-ABOUT-CONTACT.md)

## CMS-01 · CMS Foundation

#46 · Sẵn sàng giao sau W0 và receipt. CMS-01 sở hữu UX-01/02/04 và phần nền tảng UX-14. Đối chiếu navigation/heading, primitive, focus, responsive, guard/reset và Draft/Published. Bàn giao full SHA, API/props, class names, breakpoint/focus contract và bằng chứng smoke. UI-06 nhận delta shell. [Quyết định Option A](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46#issuecomment-7279154924)

## CMS-02 · CMS Modules

#46 · Chờ foundation CMS. CMS-02 sở hữu UX-03, UX-05..13 và phần module UX-14. Content/Media/Preview, Jobs/Leads và Translation/AI dùng primitive CMS-01. Kiểm H2 16 AC/30 subcase/5 demo, quan sát các module theo UX AC và bàn giao exact SHA + evidence. CTA Tuyển sinh F07 và mở rộng guard F08 hoãn. [Handoff quyền ghi](https://github.com/Kenbinhoainam/WebMinhDuc/blob/681ba6073ae890db55e76f82edc077401febde9e/docs/specifications/cms-flagship-20261130/CMS-FILE-OWNERSHIP-PROPOSAL.md)

## UI-06 · Core Integration

#43 · Chờ MODULES_READY và các delta đã bàn giao. Nhận PR từ cùng foundation SHA, kiểm diff/owner, tích hợp shared paths và sinh locale. Nộp exact SHA, manifest, build/test log và hợp đồng cho UI-07. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-06-CORE-INTEGRATION.md)

## UI-07 · Independent QA

W4 · #40 · Chờ INTEGRATED_FOR_INDEPENDENT_QA. Đối chiếu 25 Public AC, CMS 16 AC/30 subcase/5 demo và 14 AC CMS Flagship UX. Kiểm bằng checkout sạch, ghi finding và retest đúng SHA. Quyền ghi chỉ gồm thư mục evidence. [Prompt P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/ai/tasks/prototype-overhaul-20261129/p3-flagship/UI-07-INDEPENDENT-QA.md)

Mỗi người nhận mở [receipt](WRITER-RECEIPTS.md), [danh sách file](OWNERSHIP-MATRIX.md), [ma trận 25 AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv) và prompt tương ứng. Ghi stage-start và xác nhận owner trong issue trước khi sửa. PR mang evidence bằng dữ liệu demo, tái hiện được trên exact head.
