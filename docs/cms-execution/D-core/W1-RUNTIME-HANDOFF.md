# Bàn giao D · Kiểm chứng W1 v1.0.1

**BLOCKED_RUNTIME** · Ngày 29/11/2026 (Asia/Bangkok). Nhận lại quyền ghi D tại `334cf974946031d405308644b3f39becf995fbda` trên `feat/cms-demo-v1`. Base R2 `0bee09bfabafe5e6119906c05156f377eaa70133`. [Issue #25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25) · [PR #32](https://github.com/Kenbinhoainam/WebMinhDuc/pull/32) · [Receipt writer](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25#issuecomment-7249355001)

## Delta xử lý

- Node 22 có global `FormData` của Undici. Constructor này từ chối tham số form. Harness hydration đã cài `window`, `document` và các DOM globals JSDOM nhưng thiếu `FormData`. Ca JA bấm nút gửi trong editor, kích hoạt đường submit của React truyền DOM form cho constructor. Log E/G ghi `TypeError: FormData constructor: Argument 1 could not be converted to: undefined` tại ca này. Bản vá gắn `window.FormData` trước khi tải client. Giữ toàn bộ ca JA, hành vi submit, guard, focus và assertion React errors. [E-03](https://github.com/Kenbinhoainam/WebMinhDuc/blob/5caa68c5a97b0c0e2c38f1da2e64e55a495e49ae/docs/cms-execution/E-editorial/INTEGRATION-REQUESTS.md) · [Undici đi cùng Node 22](https://github.com/nodejs/node/blob/v22.16.0/deps/undici/src/lib/web/fetch/formdata.js)
- Cập nhật test reset F01–F06 để tìm nút xác nhận trong dialog hiện tại. Test Chromium kiểm `quantity` phải hiện diện và vẫn tùy chọn, giá trị 0 bị từ chối và 50 xuất hiện trong chi tiết ADMIN. Tiêu chí ngôn ngữ của script là ADMIN VI cho mọi URL locale, public theo URL. [F-05](https://github.com/Kenbinhoainam/WebMinhDuc/pull/34) · [FND-H1-06](https://github.com/Kenbinhoainam/WebMinhDuc/pull/33)
- Giữ fixture MD-003 và validator. Test Node đối chiếu literal không qua validator, literal vẫn trùng qua adapter, hai số demo đúng định dạng trùng nhau cùng job. H2 ghi literal của bước AC11 riêng và thực hiện browser theo hai lượt submit hợp lệ. Nếu chủ đặc tả yêu cầu trùng với **chính MD-003** qua form công khai, F/H/MASTER đồng bộ số fixture và văn bản nghiệm thu qua cùng một delta. [F-04](https://github.com/Kenbinhoainam/WebMinhDuc/pull/34) · [FND-H1-01](https://github.com/Kenbinhoainam/WebMinhDuc/pull/33)
- Contract v1.0.1 ghi rõ ranh giới bản dịch R2/CMS, kiểu buffer, quy tắc F06 và điểm nối E/F/G. D giữ test/contract trong delta này, F giữ quyền module theo #27, E/G đã nhả source theo receipt. [Contract](W1-CONTRACT.md)

## Evidence và việc còn lại

| Kiểm | Kết quả |
|---|---|
| E/G trên Ubuntu Node 22.23.5 | Build/store PASS, hydration 25/26 và lỗi Undici ở JA được báo trước bản vá. Kết quả do E/G ghi tại #35/#36 trên nền W1 cũ. |
| Fixture logic tại delta này | PASS 12 assertion của `tests/admin-demo.mjs` trên V8 với Babel 7.24.7, chạy hàm nguồn `duplicates` và `validDemoPhone` thật, dùng adapter assert. Hai tệp test JS còn lại parse thành công. |
| Cloud Codex | `wait_for_environment` lỗi truy vấn executor capabilities, shell trả “No usable execution environment”. Status `environment_startup_failed`. W1 chưa có workflow run trên remote SHA nhận việc. |
| Build, prerender, hydration, store bằng Node, test browser | BLOCKED_RUNTIME cho delta mới. Browser Playwright script sửa theo H1 nhưng chưa có lần chạy thực. |

## Executor tiếp nhận

Ưu tiên Antigravity Linux VM đã chạy Node 22 + Chrome cho E/G/H hoặc Claude Code trên máy có đủ toolchain. Pin remote HEAD của PR #32 tương ứng checkpoint #25, xác minh nhánh bắt đầu từ W1 `334cf974946031d405308644b3f39becf995fbda` và checkout sạch. Ghi Node/npm/browser version, SHA, command và exit code. Trên W1 cũ có thể tái hiện ca JA theo log E/G bằng build + hydration trong worktree riêng. Trên SHA bàn giao, chạy lần lượt:

```sh
npm ci
npm run build
npm run test:hydration
node tests/cms-w1-store.mjs
npm test
npm run test:sprint
node tests/v14-forms-demo.mjs
```

Mở `npm run preview -- --host 127.0.0.1 --port 4199` cho kiểm cục bộ. Chạy `S2_BASE_URL=http://127.0.0.1:4199/WebMinhDuc python3 tests/s2-chromium-e2e.py` bằng Playwright Chromium. Smoke thêm ADMIN EN/JA, desktop và mobile drawer, xác nhận quay về public cùng locale, guard Tiếp tục/Lưu/Bỏ, reset Hủy/Escape/xác nhận, biên nhận F03 và số lượng F01. Gắn evidence vào #25. D mở gate với full SHA, version v1.0.1 và ownership sau khi tất cả gate đạt.

## Hàng đợi D4–D5

| PR | HEAD đã rà | Tiếp nhận |
|---|---|---|
| #34 | `3f731f2f15a212cb7e0896f9d01f7d6c90f294bb` | Bốn tệp chuẩn bị. Module F chờ gate W1. Nhận code PR từ đúng SHA W1 công bố. |
| #35 | `5caa68c5a97b0c0e2c38f1da2e64e55a495e49ae` | Descendant trực tiếp W1 cũ, diff 15 tệp thuộc E. D nối `ContentPanel`, `MediaPanel` vào shell khi tích hợp chung. |
| #36 | `a66dea6a34a56bae9ed8593a8537085d23a2e0b0` | Descendant trực tiếp W1 cũ, diff 8 tệp thuộc G. D nối `AiPanel`, kiểm lưu Website mở đúng Editor E cùng sourceRef. |

Khi F bàn giao, đọc lại ba remote refs và integration requests. Trên nhánh tích hợp, nối `JobsPanel` và `LeadsPanel`, giữ legacy query và guard/reset. Chạy lại build, hydration, store, ba module suites và browser. Pin một SHA tích hợp, gắn ma trận cùng năm demo vào #25 rồi giao H2. [Handoff tích hợp](INTEGRATION-HANDOFF.md) · [Kế hoạch preview](PREVIEW-RELEASE-PLAN.md)
