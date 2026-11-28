# Prompt B — Nội dung, media và bản dịch

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Gemini Apps / Gemini 4 Neon; chọn model thực có**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm B của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: inventory/delta và copy ứng viên, chỉ tài liệu; không sửa app.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/plans/prototype-overhaul-20261129/results/B-content/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #24` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Mục tiêu và đầu vào

Chuẩn bị nội dung để cải tổ public prototype bằng cách kế thừa kết quả Gemini đã có trong PR19. Đọc PR19, dữ liệu company/editorial/jobs/education/media, tài liệu nguồn và evidence thực truy cập được. Thấy link không có nghĩa đã đọc tài liệu. Không yêu cầu gửi lại toàn bộ Drive/video đã xử lý.

B và H1 chạy cùng A/D. Bạn không cần đợi CMS W1. Nếu Gemini Apps không có Git write, vẫn tạo đủ tệp nội dung và bàn giao MASTER để lưu; ghi đúng trạng thái chờ push.

## B1 — Kiểm kê có trọng tâm

Lập inventory theo route/section cho Trang chủ, Giới thiệu, Dịch vụ, Việc làm, Tuyển dụng nội bộ, Tuyển sinh, Tin tức, Liên hệ và những nội dung CMS quản lý. Mỗi dòng có ID, route/section, B2B/B2C, current content, nguồn/permalink, mức xác minh, quyền sử dụng, locale, media, phần thiếu, owner và next action.

Phân biệt: kế thừa nguyên trạng; cần biên tập; thiếu nguồn/xác nhận; dữ liệu mẫu giữ nhãn; đề xuất mới chưa duyệt. Source code/PR body chứng minh tồn tại, không tự chứng minh thông tin thật hoặc quyền production.

Không biến ảnh chân dung tạm trích video hoặc số liệu mẫu đã được PO cho phép thành blocker prototype. Ghi nhu cầu ảnh studio/xác minh số thật cho giai đoạn phù hợp.

## B2 — Trích xuất nguồn còn thiếu, không làm lại nghiên cứu

Chỉ xem thêm video/âm thanh/tài liệu khi giải quyết một gap cụ thể. Với video có tiếng, ghi tên/URL hoặc file ID, timestamp bắt đầu–kết thúc, lời nói nghe được và hình ảnh quan sát, độ chắc chắn; tách suy luận khỏi lời xác nhận. Nếu không nghe/xem được, ghi giới hạn; không suy lời thoại từ ảnh.

Nguồn của doanh nghiệp khác chỉ dùng như tham chiếu thiết kế khi phù hợp, không lấy dịch vụ/đối tác/thành tích/ảnh làm dữ liệu Minh Đức Vina. Không tự thêm cam kết SLA, số liệu, chứng nhận hoặc tuyên bố pháp lý thiếu nguồn.

## B3 — Copy và tài sản cho thiết kế

Soạn copy ứng viên gắn route/section/ID: headline, mô tả dịch vụ, CTA, giải thích quy trình, khối hỗ trợ người lao động, trạng thái form và nhãn demo. Giữ trường bắt buộc/tùy chọn F01–F06; không thêm nghiệp vụ bằng cách đổi copy.

Media: kiểm nội dung ảnh, crop mobile/desktop, alt/caption, provenance và quyền công bố; phân biệt 21 ảnh thật, 4 ảnh ý niệm theo CMS scope, không đưa 27 ảnh HR2B vào picker. Không xóa hàng loạt tài sản lịch sử chỉ vì không được chọn vào picker.

Locale: public VI/EN/ZH/KO/JA; ADMIN VI. Ghi thuật ngữ chưa nhất quán, key thiếu và bản dịch ứng viên; không tự gọi AI translation tính năng CMS. Bản dịch do AI viết cần ghi đúng trạng thái review.

## Output

- `CONTENT-DELTA.md`: phần giữ/thay/thiếu với ưu tiên theo tác động.
- `CONTENT-ASSET-REGISTER.csv`: inventory có nguồn, status, rights, locale, owner.
- `COPY-CANDIDATE.md`: copy trước/sau và bằng chứng; đánh nhãn thật/demo/đề xuất.
- `SOURCE-GAPS-FOR-PO.md`: chỉ các câu hỏi không thể tự giải quyết, ưu tiên tối đa vài mục quan trọng; nêu phương án dùng tạm và tác động nếu hoãn.
- `RECEIPT-AND-HANDOFF.md`: nguồn đã đọc/chưa đọc và input cho C/H.

Không chép source riêng tư nguyên văn vào repo public; chỉ dùng phần đã được phép công khai hoặc metadata an toàn. Nhánh docs riêng từ gói, không sửa sổ MASTER hay source.

## Tiêu chí hoàn thành

Mọi đề xuất có vị trí, source hoặc trạng thái thiếu source, lý do và next owner. Không dừng toàn bộ vì một tài liệu bị chặn; không dùng dữ liệu bịa thay nguồn. Handoff giúp C bắt đầu SDD mà không phải hỏi lại nội dung đã có. Không đưa “chưa có ảnh mới” thành lý do hoãn CMS mock đã duyệt.
