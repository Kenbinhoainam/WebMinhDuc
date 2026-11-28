# Prompt G — Trợ lý AI mô phỏng từ bản xuất bản

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Antigravity / Gemini 4 Neon, Medium nếu có; fallback GPT-6.2 Sol**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm G của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: triển khai CMS-P06 mock bốn kênh; không AI API thật, không tự đăng.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/28. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/cms-execution/G-ai-mock/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #28` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Gate mở việc song song

Đọc Issue25 và W1 contract/receipt. Chỉ bắt đầu code khi có published snapshot selector, sourceRef/revision, action lưu Website output thành draft và mở Editor, kho nháp mạng xã hội trong phiên và fixtures có version thật. Pin W1 SHA, kiểm ancestry và mở branch/worktree riêng.

G được làm cùng E/F bằng fixtures **cùng contract**. Không bắt chờ toàn W2 chỉ để viết module độc lập; cũng không coi fixture Pass là end-to-end Pass. Nếu API chưa ổn định, ghi request D, tiếp tục tài liệu/test kế hoạch; không tự tạo store riêng.

Ownership: AiPanel/CSS riêng dưới src/admin-demo theo export D chỉ định, `src/cms-demo-ai.ts`, test mock riêng và docs G. App/router/shared store/content/locale do D hoặc E giữ; gửi integration requests.

## G1 — Nguồn và bốn đầu ra

Chỉ đọc **publishedVersion**, gồm seed REV-SEED. Nguồn chỉ draft chưa từng publish phải bị chặn với thông báo rõ. Nguồn published A đang có draft B vẫn dùng A; không lấy editor buffer hay bản nháp mới nhất.

Bốn kênh: bài website, Facebook, Zalo, **kịch bản TikTok bằng văn bản**. Đầu ra mô phỏng có cấu trúc theo spec, hữu ích để demo nhưng phải nhận diện mock. Không sinh video, AI translation, webhook, autopost hay gọi dịch vụ AI/LLM/API thật.

Ghi sourceRef theo schema đã duyệt **{sourceType, sourceId, sourceTitle, revisionId, publishedAt}** trong contract D, hiển thị truy vết đủ để reviewer phân biệt bản nguồn. Khi source publish revision B, thao tác tạo mới dùng B; bản kết quả cũ vẫn chỉ về A, không âm thầm đổi provenance.

## G2 — State và thao tác

Thực hiện trạng thái sẵn sàng/đang tạo/kết quả/lỗi theo spec; công tắc mô phỏng lỗi và Thử lại thực sự thay trạng thái. Không fake thành công khi action thất bại.

Cho sửa output trước khi lưu/sao chép. Nút **Lưu thành bản nháp CMS & mở Editor** của Website tạo bài mới Nháp (publishedVersion = null), mở đúng Editor, giữ chính xác tiêu đề/thân bài đã sửa và sourceRef/sourceId/revisionId; không tự publish.

Ở từng tab Facebook, Zalo và Kịch bản TikTok, có cả **Sao chép nội dung** và **Lưu vào danh sách nháp mạng xã hội**. Lưu editedText cùng sourceRef/revision vào kho nháp phiên, nhãn **Nháp chờ marketing đăng thủ công**; đổi phân hệ rồi quay lại vẫn còn, reset khôi phục theo seed. Không tự đăng.

Clipboard phải nhận đúng editedText và báo kết quả thực bằng role=status hoặc role=alert khi thất bại/fallback thủ công; toast không được báo thành công nếu copy thất bại.

Session/reset/dirty guard/locale theo shell chung; ADMIN VI, không thêm persistence ngầm. Giữ output và source snapshot ổn định qua navigation SPA; reload/tab mới theo quy tắc seed. Không dùng dữ liệu thật của ứng viên hoặc tài liệu riêng trong prompt/fixture.

## G3 — Kiểm chứng

Đọc AC08/09/10/15 và các nhánh AC12/13/14 liên quan. Test:

- Nguồn draft-only bị chặn.
- Published A + draft B → output/provenance A.
- Publish B rồi Generate mới → output/provenance B; kết quả A cũ không bị đổi nhãn.
- Đủ bốn kênh; error/retry; sửa Website rồi lưu nháp CMS/mở Editor, kiểm nội dung và sourceRef giữ nguyên.
- Sửa Facebook/Zalo/kịch bản TikTok rồi copy và lưu danh sách nháp mạng xã hội; kiểm nội dung + revision còn nguyên sau chuyển phân hệ, reset đúng; giả lập clipboard reject phải báo lỗi thực.
- Reset khôi phục, keyboard/focus/viewport liên quan.
- Network/storage assertions: không LLM API, upload/Sheets/autopost/PII persistence bị cấm. Không hiểu AC15 là cấm request ảnh/font/tài nguyên trang thông thường.

Trước khi E/D tích hợp: status fixture checks riêng. Sau integrated receipt: H/D kiểm đầu cuối với editor và published store thật; nếu cần G sửa trong scope. Không dán một output static giống nhau cho mọi nguồn để làm test giả.

## Bàn giao

Trong docs G: RECEIPT, CONTRACT-DEPENDENCIES, INTEGRATION-REQUESTS, IMPLEMENTATION-HANDOFF và test/evidence. Báo rõ model dùng để viết code khác AI của sản phẩm: prototype không tích hợp model thật.

PR vào integration branch D chỉ định, source/version/changed paths verified. Nêu nhánh test nào fixture-only, nhánh nào end-to-end, remaining owner. Không request API key hoặc subscription chỉ để demo mock, không merge/release.
