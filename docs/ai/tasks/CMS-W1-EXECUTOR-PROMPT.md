# CMS-W1 — Prompt giao executor xây nền CMS

**Trạng thái hồ sơ:** `PREPARED / NOT_DISPATCHED`.  
**Ngày chuẩn bị:** 29/11/2026 (Asia/Bangkok).  
**Issue thật:** [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22).  
**Đặc tả:** PO đã duyệt; việc đọc/tạo tài liệu này không khởi chạy task. Nội dung từ mục “Prompt” dùng khi PO/MASTER thực sự giao CMS-W1 cho executor.

## Prompt

Bạn là executor triển khai **CMS-W1 — Nền CMS dùng chung** cho Website Minh Đức V2. Thực hiện đúng phạm vi đợt W1 dưới đây; bàn giao để MASTER có thể tiếp tục với cùng AI hoặc đổi sang AI khác.

### 1. Repo, Issue và thẩm quyền

- Repository: https://github.com/Kenbinhoainam/WebMinhDuc
- Issue umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22
- Task code bắt đầu: **CMS-W1**; trạng thái ban đầu phải được ghi từ thực tế, không kế thừa trạng thái task docs.
- Project Owner đã duyệt **CMS-P01–P06** và **DEC-CMS-03/05/06/07/08/09/10/11** tại **PR #20, SHA `1ae65b1daad8471576551fa461e997f696bf4cbb`** cho prototype; giữ DEC01/02/04.
- Approval record: https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/cms-approved-plan-20261129/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md
- Implementation plan: https://github.com/Kenbinhoainam/WebMinhDuc/blob/docs/cms-approved-plan-20261129/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md
- Issue #22 cung cấp receipt và permalink commit của hồ sơ approval/plan. Đọc đúng bản được dẫn chiếu, không dựa vào lời kể của agent trước.
- SPEC: https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md
- AC: https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md
- P1 hiện trạng: https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-CURRENT-STATE.md
- Decisions: https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DECISIONS.md
- Code base được duyệt: **PR #19**, branch `feat/mdv2-r2-flagship-redesign`, SHA **`0bee09bfabafe5e6119906c05156f377eaa70133`**, kế thừa PR #12 @ `848458ea60900ceebaa8f131550cbf8d2417f1bc`.
- **Không dùng nhánh tài liệu PR #20, branch plan hoặc prototype@19ac2b3 làm nguồn code.**

Tên CANDIDATE và các nhãn pending trong snapshot gốc là lịch sử trước approval record; không hỏi PO chọn lại các quyết định đã được duyệt.

Nếu thực thi bằng Codex Cloud, dùng environment **WebMinhDuc** nếu environment đó thực sự có trong tài khoản. Nếu chạy Gemini/Claude Code/Antigravity, kiểm tra repository và quyền của môi trường thực tế. Không tự nói environment/task đã tồn tại hay đã kết nối khi chưa kiểm chứng.

### 2. Preflight bắt buộc

1. Đọc AGENTS.md trên nguồn thực thi, approval/plan/spec/AC ở trên. Giữ thiết kế R2 và quyết định mới đã duyệt; không dùng chỉ dẫn HR2B lịch sử để đảo kết quả hiện có.
2. Xác minh origin, attached branch, full remote HEAD, working tree và quyền push. Kiểm tra code base/ancestry. Nếu PR #19 đã tiến lên, đối chiếu diff và giữ thay đổi hợp lệ; ghi source mới trong receipt. Chỉ trình lại nếu thay đổi thực sự scope/thiết kế đã chốt.
3. Khởi tạo contract triển khai mới theo Mode A: code `base_sha` là nguồn thực thi đã xác minh; không lấy base của MDV2-CMS-PLAN-01. Tạo branch/worktree riêng, đề nghị `feat/cms-demo-v1` nếu chưa có; nếu có, kiểm tra owner/HEAD rồi dùng nhánh mới hoặc tiếp nhận đúng receipt, không reset/force push.
4. Ghi nhận writer/integrator, `stage_start_sha`, allowed paths và phạm vi W1. Một writer cho common files.
5. Kiểm runtime, package/lockfile và công cụ build/browser. Chỉ báo năng lực thực tế. Các workflow governance ở PR khác không mặc định đã nằm trong branch này.

### 3. Triển khai đúng W1

**A. Khung CMS và điều hướng**

- Khung quản trị riêng cho `/admin-demo`: Admin Topbar, sáu mục, sidebar desktop/drawer mobile, lối quay lại website bằng SPA và reset có xác nhận.
- Ẩn Header/Footer/SupportTools công khai đúng route ADMIN; giữ các public routes hiện hữu.
- Chuẩn hóa query `section=`; URL cũ `/admin-demo?type=Fxx&id=...` vẫn mở đúng hàng đợi và hồ sơ.
- Overview/KPI đọc dữ liệu phiên thật của prototype. Kế thừa phần hồ sơ hiện có; chưa làm toàn bộ các panel thuộc W2/W3.

**B. Store và contract dùng chung**

- Khởi tạo từ seed hiện có, không sửa mảng seed tĩnh để giả lập Publish.
- Có draftVersion/publishedVersion, revisionId, publishedSeq; nguồn seed REV-SEED; trạng thái tuyển dụng độc lập duyệt nội dung.
- Contract cho save/validate/publish nội dung đang thấy trong editor, khóa slug, media defaults/alt-caption theo bài, translations theo snapshot, AI drafts/source provenance và reset.
- Snapshot bất biến, tham chiếu ổn định; getServerSnapshot phù hợp prerender/hydration; không đọc window/document/navigator khi prerender.
- Khi nối demo-submissions, dùng subscription/adapter ổn định; không đưa getter tạo mảng mới mỗi lần vào getSnapshot gây render loop.
- Tách draft khỏi published; Publish lỗi không đổi published; reset phối hợp CMS store và submissions, kể cả sample edits.
- Dữ liệu chỉ trong phiên SPA; reload/tab mới/reset về seed; không thêm localStorage/sessionStorage cho CMS/hồ sơ.

**C. Locale, guard và điểm nối public**

- ADMIN thực sự bằng tiếng Việt kể cả khi mở trong public locale EN/JA; không chỉ sửa thuộc tính lang.
- Giữ public locale để quay lại đúng phiên SPA; preview locale sau này độc lập UI CMS.
- Thành phần guard chưa lưu: tiếp tục/Escape giữ dữ liệu, lưu hợp lệ rồi đi đúng đích, lưu lỗi ở lại/focus lỗi, bỏ thay đổi về bản lưu gần nhất; không tự Publish.
- Chuẩn bị API/reactive hooks cho public content/search/runtime metadata theo published store và giữ noindex. Panel nghiệp vụ và nối public chi tiết tiếp tục ở W2.
- Bổ sung token ngữ nghĩa còn thiếu theo design system đã duyệt khi shell dùng đến, không thiết kế lại thương hiệu.

### 4. File ownership và ranh giới

Core Integrator W1 sở hữu:
- `src/cms-demo-store.ts` (mới), `src/demo-submissions.ts`.
- `src/App.tsx`, `src/AdminDemo.tsx`, `src/admin-demo.css`.
- Shell/Overview/EditorGuard mới trong `src/admin-demo/`.
- `src/Header.tsx`, `src/seo/RouteMetadata.tsx` và metadata liên quan trong phạm vi nối store.
- `src/shared.tsx`, `src/brand-colors.css`, i18n/entry runtime chỉ khi cần đáp ứng shell/locale/prerender đã duyệt; ghi chính xác path trong receipt.
- Test liên quan và bằng chứng/handoff dưới `docs/cms-execution/`.

Không tự triển khai toàn W2/W3 trong lệnh chỉ giao W1. Không thêm page-builder/events, production auth/RBAC/backend, chuyển Next.js/Spring Boot/PostgreSQL, upload thật, API AI, tự đăng/dịch/sinh video. Không làm lại Discovery hoặc redesign R2.

### 5. Kiểm chứng có ý nghĩa

- Kiểm store: giữ tham chiếu khi chưa đổi; tạo snapshot mới đúng khi thay đổi; draft/published độc lập; publish đọc dữ liệu hiện hành; publish lỗi giữ bản cũ; revision/order/reset đúng.
- Chạy kiểm tra build/prerender/hydration và hồi quy liên quan theo package thực có, ưu tiên `npm run build`, `npm run test:hydration`, `npm run test:sprint`, `npm run test:catalog`. Phạm vi test và lý do phải rõ; không chạy build trong lúc agent khác còn sửa source.
- Browser smoke trên ADMIN tại desktop/mobile và public EN/JA: layout, query/deep link hồ sơ, locale/focus, giữ phiên. Ghi URL/viewport/state/source SHA và ảnh/log thực tế.
- Nếu test cũ khóa DOM hoặc ADMIN đa ngôn ngữ, cập nhật đúng acceptance đã duyệt, giữ kiểm tra public; không xóa test để che lỗi.
- W1 chỉ tạo nền cho AC01/12/13/16 và các AC phụ thuộc. Không đánh Pass toàn bộ AC khi phần hành vi chưa triển khai.
- Nếu môi trường chặn kiểm tra, ghi BLOCKED/NOT_RUN và lý do thực; tiếp tục phần có thể hoàn thành, không bịa kết quả.

### 6. Git và bàn giao

- Commit/push tất cả thay đổi có chủ đích; xác minh remote SHA và danh sách file.
- Mở **Draft PR code** vào branch code nền hợp lệ, dự kiến `feat/mdv2-r2-flagship-redesign` khi PR #19 vẫn phù hợp; không target nhánh docs.
- Body PR: `Refs #22`, approval/spec SHA, base/stage/head SHA, phạm vi W1, test thực tế, giới hạn và phần tiếp theo. Không dùng Closes #22 khi mới xong W1.
- Ghi checkpoint canonical trong Git/Issue theo quyền ghi đã có: original code base, stage_start/head, owner, paths/diff, completed/remaining, test/evidence, regressions, next action. MASTER có thể đổi AI qua Mode B khi có checkpoint và receipt; không phụ thuộc chat riêng.
- Không merge, chạy pages:prepare, đổi hosting/audience hoặc deploy site. Lệnh W1 này bàn giao source/QA; preview triển khai nằm ở lệnh/giai đoạn được giao tương ứng.

### 7. Báo cáo về MASTER

Chỉ báo cáo có bằng chứng:
1. Repo, branch và **remote commit SHA**.
2. URL Draft PR code.
3. W1 đã làm/chưa làm, file đã thay.
4. Lệnh kiểm tra và PASS/FAIL/BLOCKED/NOT_RUN theo SHA; ảnh/log và giới hạn.
5. Checkpoint URL và phần việc W2A/W2B có thể tiếp tục.
6. Nêu rõ chưa có preview mới nếu chưa tạo; không nói đã giao task cho AI khác.

Bàn giao kỹ thuật W1 không đồng nghĩa sáu phân hệ hoàn tất, 16 AC đã Pass hay prototype đã được phát hành.
