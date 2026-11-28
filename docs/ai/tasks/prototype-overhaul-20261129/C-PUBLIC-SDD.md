# Prompt C — P1 cập nhật và P2 SDD cải tổ public prototype

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Antigravity / Gemini 4 Neon, High nếu có**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm C của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: đặc tả Candidate và thiết kế để duyệt; chưa sửa source app hoặc code public redesign.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/plans/prototype-overhaul-20261129/results/C-design/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #24` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Nguồn riêng và phụ thuộc

- P1: https://github.com/Kenbinhoainam/WebMinhDuc/pull/15 @ `0185c3face87833d456165ea9c6e4ec5b3b0f11c`.
- P2: https://github.com/Kenbinhoainam/WebMinhDuc/pull/18 @ `89713bb25de5613983184193bf2782299ec870d2`.
- R2: https://github.com/Kenbinhoainam/WebMinhDuc/pull/19 @ code base chung.
- Kết quả A: crosswalk approval/code/QA; B: content/media/copy delta; H1: findings tái hiện trên R2.

Có thể đọc nguồn và chuẩn bị cấu trúc khi chưa đủ B/H. Trước khi chốt P2, pin những output A/B/H liên quan; nếu thiếu ghi giả định rõ. Không chạy lại Discovery hoặc bê toàn bộ danh sách Pending PR18 thành câu hỏi mới.

## C1 — P1 delta trên bản R2 hiện tại

Đối chiếu finding cũ: đã sửa có evidence; còn tái hiện; được thay thế; chưa đủ evidence. Không dùng score 66.5/100 hoặc số 524/617/116 lịch sử làm kết quả hiện tại.

Chấm tác động hành trình 1–5, độ chắc bằng chứng 1–5, effort 1–5, ghi rõ từng điểm là đánh giá ước lượng. Có thể dùng điểm ưu tiên = tác động × độ chắc / effort để sắp xếp, nhưng phải giải thích quyết định; không biến công thức thành độ chính xác giả.

Chọn **5 cải tiến đáng làm nhất**. Đánh giá hierarchy, CTA, điều hướng, typography, spacing, media, mobile, keyboard/reduced motion theo rủi ro. Mỗi finding có route/URL, code SHA, viewport/locale, trạng thái và evidence. Khi nhận xét Gemini/Codex/ảnh khác nhau, lập hàng riêng: hai nhận xét, điều kiện khác nhau, phép kiểm cụ thể cần chạy; không chọn kết luận vì tên model.

Giữ B2B định hướng chính và B2C có lối vào rõ; menu 7 nhóm/14 mục con đúng 2 cấp, các form và public 5 locale đã xác nhận. Những thay đổi khác scope phải tách thành lựa chọn.

## C2 — P2 theo phần thay đổi

Mỗi SPEC mới cần:

1. Vấn đề, nguồn và vì sao tác động hành trình.
2. Phần kế thừa từ R2/P2 cũ và phần thay đổi chính xác.
3. Route/template/component, nội dung/media/locale từ B.
4. Thiết kế: hierarchy, layout, typographic scale, trạng thái tương tác và empty/loading/error/success khi liên quan.
5. Responsive, focus/keyboard/200% zoom/reduced motion theo tiêu chí liên quan.
6. AC theo **màn hình → trạng thái đầu → thao tác → kết quả quan sát được**, bao gồm phản ứng lỗi.
7. Phụ thuộc, effort ước lượng, rủi ro hồi quy, tác động CMS, quyết định PO cần.
8. Trạng thái Candidate và ID riêng; không tự Approved.

Tập màn hình đại diện nên bao phủ Trang chủ, dịch vụ B2B/F01, việc làm B2C/F03, tuyển sinh/F06 và một template nội dung; tùy evidence hãy chọn bộ tối thiểu đủ chứng minh 5 cải tiến, nêu lý do. Không ép mỗi trang một hệ thống thiết kế riêng.

Chuẩn bị wireframe/hình có chú thích hoặc design board trong thư mục nhóm khi cần review. Nếu tạo hình bằng AI, ghi là concept; chữ, dữ liệu và AC phải nằm trong tài liệu chính xác riêng. Không dựng app mới hoặc phát hành URL công khai trong task đặc tả.

CMS E/F/G tiếp tục theo spec đã duyệt; C không sửa token/app hay chặn CMS chờ visual mới. Đề xuất tác động tệp dùng chung được ghi cho D/MASTER xử lý sau phê duyệt public SDD. Chưa lập kế hoạch code chi tiết hoặc giao code trước khi PO duyệt các SPEC mới; ước lượng/ảnh hưởng là thông tin phục vụ quyết định.

## Output và review

- `P1-DELTA-REVIEW.md`: findings hiện tại, xếp hạng, 5 ưu tiên và backlog.
- `P2-PUBLIC-SDD-CANDIDATE.md`: 5 SPEC đủ để duyệt từng mục.
- `PUBLIC-AC-CANDIDATE.md`: AC screen/action/observable result.
- `PO-DECISIONS.md`: bảng 5 hàng, recommendation, impact, các lựa chọn thiết kế/scope còn mở.
- `RECEIPT-AND-HANDOFF.md`: source/assumptions/blocked, links, việc tiếp theo.

Đề nghị một reviewer độc lập đọc consistency và testability; không tự ghi review Pass nếu chưa có receipt. Viết “cần review” nếu không có reviewer. Không mở lại CMS hoặc chọn stack. Hoàn thành khi MASTER có bộ spec reviewable và chỉ còn quyết định thật sự của PO; chưa phải implementation hoặc acceptance.
