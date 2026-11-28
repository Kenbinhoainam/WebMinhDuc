# Prompt A — Governance, traceability và khép hồ sơ

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Codex / GPT-6.2 Sol, mặc định**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm A của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: chỉ docs và đề xuất xử lý hồ sơ; không sửa app hoặc thi hành merge/close/settings.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/plans/prototype-overhaul-20261129/results/A-governance/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #24` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Công việc cần làm

### A1 — Chỉ kiểm phần thay đổi so với snapshot

Dùng audit sẵn trong gói: 15 PR Draft/8 Issues là snapshot trước khi tạo gói. Các Issues #24–#28 và PR gói phát sinh sau đó không phải lỗi kiểm đếm. Kiểm delta HEAD/trạng thái cần cho công việc; không làm lại toàn bộ professionalization, deployment audit, Discovery hay P1.

Đọc PR9/11/14 và Issues #5/#6/#7/#8/#10/#13/#16/#22. Source readiness đã có: PR12 trước đây READY_FOR_UI_IMPLEMENTATION, R2 PR19 là nền CMS được chọn. Không tạo gate yêu cầu merge hết governance rồi mới cho D thực hiện scope đã duyệt.

### A2 — Crosswalk còn thiếu

1. Đọc P1 PR15 @ `0185c3face87833d456165ea9c6e4ec5b3b0f11c` và P2 PR18 @ `89713bb25de5613983184193bf2782299ec870d2`; ưu tiên TOP-20-IMPROVEMENTS.md, DECISION-REGISTER.md, UI-ACCEPTANCE-CRITERIA.md.
2. Map IMP/DEC/AC liên quan sang quyết định R2 và code PR19. Mỗi dòng tách approval evidence, code evidence, author-reported test, independent verification, client acceptance. Thiếu evidence ghi “chưa xác minh”; không đổi thành “PO chưa duyệt” chỉ vì PR cũ vẫn Pending.
3. Đọc ledger 1.257 mã/TRACE-GAPS của PR3 @ `1300df840190ac0ecffa32e576f0c809887e9c64`. Giữ số 524/617/116 là lịch sử; ưu tiên map các ID chịu tác động PR12/19/CMS. Không chép 733 dòng lịch sử thành backlog hiện tại. Mã chưa đối chiếu ghi rõ UNRECONCILED, owner/bước xác minh; không suy PASS.
4. Nhận output B/C/H bằng permalink SHA khi có; không viết lại báo cáo của họ. Chuẩn bị delta đề xuất cho MASTER; không sửa index/ledger chung.

### A3 — Blocker và closeout có căn cứ

Lập bảng từng Issue/PR: giữ, tích hợp, supersede hoặc đề xuất đóng; phần unique phải giữ; nguồn thay thế; điều kiện còn thiếu; owner. Bao gồm PR1/2 S1, PR3 S2, PR4→9 governance, PR15/18/19 UI và PR20/21/23 CMS.

Chuẩn bị sơ đồ và thứ tự integration đề xuất cho chuỗi #9→#11→#14, #17; #12→#19; #20→#21/#23 và PR gói. Nêu base/target đúng, diff cần giữ, duplicate risk, test/gate và rollback. Docs/code SHA khác nhau. Đây là phương án để review, không tự merge/close hoặc đổi default.

Reconcile Projects, protections/private source destination, provider pilot, CI/preview. Chỉ kiểm read-only ở mức cần thiết. Repo public và legacy Pages khiến merge tài liệu vào prototype có thể republish. Không thử publication để chứng minh quyền. Tài liệu restricted chỉ ghi metadata an toàn; chưa có private destination thì ghi BLOCKED_PRIVACY cho phần đó.

Tách production architecture/ops/contract vào backlog sau Design Freeze. Không hỏi lại Spring Boot/CMS/AI đã chọn hoặc coi chi tiết production chưa chốt là blocker mock.

## Output cụ thể

Trong thư mục A tạo:

- `BASELINE-CROSSWALK.csv`: source ID, scope/phase, approval evidence, implementation SHA/path, QA evidence/status, remaining action, owner.
- `CLOSEOUT-PROPOSAL.md`: disposition từng hồ sơ + dependency/integration plan + phần unique cần giữ.
- `BLOCKERS-AND-OWNERS.md`: blocker thật, việc AI tự giải quyết, việc chỉ PO/admin có thể chốt; không thêm gate giả.
- `RECEIPT-AND-HANDOFF.md`: stage receipt, đã đọc/chưa đọc, remote artifacts, next actions.

Nhánh docs riêng từ commit gói đã xác minh, không dùng worktree của D. Runtime tests NOT_RUN vì docs-only; chỉ kiểm liên kết, consistency/coverage và diff có ý nghĩa.

## Hoàn thành

Mỗi hồ sơ còn mở phải có trạng thái và bước tiếp theo, nhưng không cần giả vờ đã giải quyết hết khi bằng chứng thiếu. Đặc biệt: không reopen Discovery; không blanket-approve P2; không đánh CMS runtime Pass; không tự close Issue22/24. Trình MASTER danh sách quyết định PO ngắn có phương án cụ thể, rồi kết thúc checkpoint để các nhóm tiếp tục.
