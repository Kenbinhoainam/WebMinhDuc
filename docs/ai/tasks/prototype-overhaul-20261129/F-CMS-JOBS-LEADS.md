# Prompt F — CMS việc làm, tuyển sinh và hồ sơ

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Codex / GPT-6.2 Sol; High cho state/validation khó**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm F của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: triển khai CMS-P03/P05 và bảo toàn F01–F06; không đổi nghiệp vụ hoặc production integration.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/27. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/cms-execution/F-jobs-leads/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #27` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Gate và ownership

Lấy W1 SHA/contract version từ Issue25 và receipt D, kiểm remote ref/ancestry. Chưa có contract: chuẩn bị test/requests, ghi WAITING_W1_CONTRACT, chưa sửa app. Có contract: branch/worktree riêng từ đúng W1, Draft PR vào integration branch D chỉ định.

Sở hữu Jobs/Leads panels và CSS riêng, `src/JobsPages.tsx`, `src/CareersSections.tsx`, `src/Education.tsx`, `src/admin-demo-data.ts` khi cần. Allowed paths/test names phải ghi receipt cụ thể.

Core store, `src/demo-submissions.ts`, App/Header/shared catalogs do D giữ. Nếu luồng cần adapter mới, ghi integration request; không viết store hồ sơ song song hoặc âm thầm sửa shared files. C chưa được code public redesign nên F chỉ nối published states/UX theo spec đã duyệt.

## F1 — Tin tuyển dụng và chương trình

Kế thừa tám jobs và ba programs. Sửa nội dung/trạng thái theo draft/published contract; dùng published state để điều khiển public. Không tạo production database.

Đóng/mở job cần cập nhật CTA F03/F04 theo AC05, giữ deep link/detail/menu/filter đúng hành vi. Không cho nháp đóng tin làm public đóng trước publish.

F06 phải kiểm **program đang chọn tại thời điểm submit**, dùng trạng thái published ở mọi entry point, gồm vào từ danh sách, trang khác và thay lựa chọn trong form. Chương trình đóng: phản hồi rõ, không tạo submission hay biên nhận thành công. Chuyển sang chương trình mở: cho gửi đúng. **F05 vẫn tư vấn**, không bị khóa vì một program đóng. Giữ toàn bộ fields/options hiện có; không tự đổi required/optional hoặc tạo thêm bước thu dữ liệu.

## F2 — Leads và hàng đợi

Kế thừa F01–F06 và dữ liệu demo qua adapter D. ADMIN có tìm/lọc/phân công theo scope, ba trạng thái **Mới / Đang xử lý / Đã đóng**, cảnh báo trùng F03 và CSV đúng AC11.

Giữ biên nhận URL/link; submission thành công được tìm thấy trong đúng queue; mọi update phản ánh trong phiên. Không lưu hồ sơ vào localStorage/sessionStorage, không upload thật/gửi email/Sheets thật. Kiểm export CSV, escape/cell behavior theo logic an toàn có sẵn và AC; không đưa PII thật vào fixture/evidence.

Reset phối hợp store chung; cancel/Escape không làm mất dữ liệu. Module phải báo dirty/unsaved theo contract shell, không tự tạo modal guard cạnh tranh.

## F3 — Test hành vi

Đọc nguyên văn AC05/11 và phần AC12/13/14 liên quan. Bao phủ:

- Publish job đóng/mở, F03/F04 phản ứng đúng.
- F06 từ các entry points, đổi program đóng→mở hoặc mở→đóng trước submit.
- F06 blocked có zero record/receipt thực sự; chứng minh bằng assertion/store evidence, không chỉ ảnh toast.
- F05 vẫn gửi tư vấn trong cùng scenario.
- Cả F01–F06 → receipt → queue; tìm/lọc/assignment/status; duplicate F03; CSV output.
- Reset đủ CMS/submissions, Hủy/Escape, keyboard/focus và bảng hẹp mobile.

Chạy npm test/test:sprint hoặc scripts tương ứng sau khi xác minh package; build khi thay TS/UI. Ghi lỗi nền khác hồi quy bằng baseline evidence, không xóa tests để thông qua. Chỉ chấm nhánh được thực chạy.

## Đầu ra

RECEIPT, INTEGRATION-REQUESTS, IMPLEMENTATION-HANDOFF và test evidence trong thư mục F; source/test module đúng ownership. Mỗi AC có SHA/route/locale/viewport/seed/steps/expected/actual/status.

Bàn giao PR/module exports/contract version và lỗi còn lại cho D/H. Không tự mở rộng sang auth/RBAC/import/duplicate merge production khi spec chỉ mock. Không thay acceptance hoặc đóng Issue22 vì riêng queue đã chạy.
