# Prompt E — CMS biên tập, Media và bản dịch

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Claude Code / Claude Sonnet 5.5, Medium**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm E của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: triển khai CMS-P02/P04 theo spec đã duyệt; public adapters chỉ để phản ánh nội dung CMS.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/26. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/cms-execution/E-editorial/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #26` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Gate nhận việc

Đọc Issue25 và W1-CONTRACT/W1-RECEIPT từ D. Pin full implementation start SHA và contract version; xác minh đó là descendant code base R2 và remote ref thật. Không điền SHA tương lai bằng phỏng đoán.

Chưa có contract chạy được: đọc spec, chuẩn bị danh sách integration requests và test cases trong docs; ghi WAITING_W1_CONTRACT, chưa sửa app. Khi receipt đủ, branch riêng từ W1 SHA, Draft PR base nhánh integration D chỉ định; không sửa nhánh của D hoặc chờ PO duyệt lại CMS.

## Phạm vi và ownership

Sở hữu Content/Media/Translation/Preview panels, CSS riêng dưới src/admin-demo theo tên D công bố; public adapters tại:

- `src/EditorialPages.tsx`, `src/Home.tsx`, `src/HomeEditorial.tsx`.
- `src/ServiceShowcase.tsx`, `src/pages/info/ServicesPages.tsx`.
- Editorial cards cần thiết, được khai báo cụ thể trong receipt.

Không tự sửa App/Header/core store/SEO/shared locale catalogs/runtime/package. Ghi `INTEGRATION-REQUESTS.md` cho D về routes/metadata/search/key mới. Có thể chuẩn bị key/text locale riêng trong docs; D sinh generated locale tập trung. Không làm public redesign chưa duyệt từ nhóm C.

## E1 — Biên tập và xuất bản

Kế thừa 15 seed articles; hỗ trợ tạo mới và hai loại khối nội dung đại diện: thông điệp giới thiệu Trang chủ, mô tả tóm tắt năm dịch vụ. Không thêm events hoặc page builder.

Validation và AC02/03 phải ngăn bài rỗng; giữ trường/slug/rules đúng spec. Slug 15 seed khóa; bài mới khóa sau publish đầu. Lưu nháp không làm public thay đổi. Preview nháp phải tách trạng thái rõ khỏi public published. Publish validate nội dung editor hiện hành rồi cập nhật snapshot nguyên tử, revision/order ổn định.

Khi nhận Website output từ AI mock, mở Editor đúng bài mới ở trạng thái Nháp (publishedVersion = null), giữ nguyên phần người dùng đã chỉnh và sourceRef/sourceId/revisionId; không tự publish hoặc làm mất provenance.

Public danh sách/chi tiết/home/search/metadata cần dùng đúng published snapshot; phối hợp D cho shared adapters. publishedSeq đưa tin mới theo quy tắc mà không ghi đè featured. Không sửa seed tĩnh để giả lập publish hoặc tạo một store nội dung riêng cạnh store D.

## E2 — Media và bản dịch

Media Picker gồm đúng 21 ảnh thật + 4 ảnh ý niệm có nhãn, loại 27 ảnh HR2B khỏi picker. Giữ tài sản lịch sử ngoài picker theo scope; không tự bulk delete. Alt/caption theo nội dung/snapshot: hai bài dùng một ảnh phải có metadata độc lập.

Năm locale nội dung theo draft/published snapshot; ADMIN VI. Thực hiện fallback, trạng thái bản dịch thiếu và preview/public đúng AC07/16. Không có dịch AI tự động. Bản nháp dịch mới không được lọt sang public trước publish; reset phải khôi phục seed cả media/translations.

Giữ usability editor: labels, validation, focus, keyboard/modal/Escape, unsaved flow cùng shell D. Trạng thái empty/loading/error cần đúng hành vi mock khi spec yêu cầu, không tạo tải giả chỉ để trang trí.

## E3 — Kiểm chứng tập trung

Đọc nguyên văn AC02/03/04/06/07 và các nhánh liên quan AC01/12/13/14/16. Ghi screen/action/observable result với ảnh/assertion:

- Tạo bài hợp lệ/không hợp lệ; lưu nháp; publish; mở public trong cùng SPA; kiểm không lộ nháp.
- Slug seed/new và order/featured trước–sau publish.
- Hai bài dùng cùng ảnh, sửa alt/caption một bài không đổi bài kia.
- Published locale A cùng draft locale B; fallback theo đúng spec; ADMIN VI/public locale còn đúng.
- Reset/cancel/unsaved/keyboard/responsive phần module sở hữu.

Build/test nội dung/SEO/i18n theo script thực có và integration state. Nếu shared wiring chưa được D nhận, báo đúng nhánh BLOCKED_INTEGRATION, không tạo fake Pass end-to-end. Viết test hành vi có rủi ro, không test chỉ mirror implementation.

## Bàn giao

Trong thư mục E: RECEIPT, IMPLEMENTATION-HANDOFF, INTEGRATION-REQUESTS, evidence/test report có AC/SHA. Kèm PR/diff, module exports, fixture/revision IDs, nhánh còn cần H2.

Sửa lỗi trong phạm vi được review chỉ ra, commit/push thêm; không chuyển sang module F/G, không tự merge hay publish. Khi hoàn tất module, nhả file ownership ở checkpoint để D tích hợp; báo phần source của bạn hoàn tất khác với toàn CMS đã nghiệm thu.
