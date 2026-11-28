# Prompt H — QA độc lập, demo và hồ sơ nghiệm thu

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Claude Code / Claude Opus 5.5; mặc định chuẩn bị, High khi kiểm định khó**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm H của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: kiểm tra độc lập, viết báo cáo/evidence; không sửa app hoặc tự đổi spec.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/plans/prototype-overhaul-20261129/results/H-qa/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #24` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Phân chặng và cách lấy source

H1 chạy ngay trên R2 code base, độc lập với D đang phát triển CMS. H2 chỉ chạy phần CMS thực sự có khi nhận receipt từ D/E/F/G. QA cuối pin **một integration SHA**, không build từ working tree đang bị agent khác đổi.

Bạn dùng checkout code riêng để build/test, nhưng output báo cáo/evidence nằm trên branch docs riêng từ gói. Không commit dependency/build tạm, không sửa src/tests của tác giả. Nếu cần regression test mới, ghi đề xuất cho đúng owner; assertion/script thu evidence tạm không được làm đổi sản phẩm.

Chuẩn bị checklist từ AC có sẵn; không viết lại Discovery hay thử lại mọi thứ để tăng số lượng. 16 AC CMS hiện NOT_RUN; spec approval không phải test Pass.

## H1 — R2 và dữ liệu cho P1 cập nhật

Đọc P1 PR15, P2 PR18, PR19 và evidence liên quan. Kiểm những finding có tác động cao còn phù hợp và thay đổi R2: header/logo, hero/video chapters, counter, partner cards/pause, education nav, company/contact, media, i18n, ADMIN hiện có.

Tách author-reported test trong PR19 khỏi test bạn chạy. Với mỗi finding cũ, ghi tái hiện/không tái hiện trong điều kiện đã kiểm/bị thay thế/chưa kiểm. Không kết luận toàn website đạt vì một viewport Pass.

Bắt đầu mobile/desktop đại diện; mở rộng theo rủi ro/gate. Ghi browser/version, viewport mô phỏng hay thiết bị thật, locale/zoom/reduced motion, initial state và source SHA. Không dùng Chrome viewport làm bằng chứng đã thử thiết bị iOS/Android thật. Build/DOM không thay kiểm tương tác/thị giác.

Kiểm tối thiểu hai hành trình:

- **B2B H1:** Trang chủ → dịch vụ → nội dung phân biệt dịch vụ → CTA/F01 → validation → gửi mẫu → biên nhận cũ → đúng ADMIN queue và hồ sơ chi tiết hiện có. H2 kiểm hồi quy cùng luồng sau CMS tích hợp. Nếu F02 nằm trong đường demo đã xác nhận, kiểm tương tự.
- **B2C H1:** Trang chủ/Việc làm → lọc → chi tiết job → F03 → validation → gửi mẫu → biên nhận → ADMIN queue và cảnh báo duplicate hiện có. H1 kiểm F05/F06 theo hành vi R2 hiện có. **H2** mới kiểm đóng/mở program theo published state, đổi program tại mọi entry point, zero record/receipt khi bị chặn và F05 vẫn tư vấn.

Trước khi có CMS, không đánh Fail cho chức năng mới chưa triển khai như thể hồi quy R2. Findings hiện hữu gửi B/C sớm bằng permalink.

## H1.5 — Review đặc tả mới khi C bàn giao

Đọc 5 SPEC/AC Candidate từ C, kiểm nguồn, tính quan sát được, edge states, responsive, quyền dữ liệu và scope với baseline. Liệt kê nhận xét có severity; C sửa tài liệu, bạn review lại phần thay đổi. Không tự duyệt thiết kế thay PO, không biến review spec thành implementation permission.

## H2 — CMS và tích hợp

Đọc nguyên văn CMS-ACCEPTANCE-CRITERIA, approval và plan. W1 chỉ kiểm shell/store/locale/reset/hydration đã có; nhánh cần modules giữ NOT_RUN/BLOCKED đúng lý do. Bản tích hợp cuối kiểm toàn bộ nhánh của 16 AC trên cùng SHA:

1. Phiên/unsaved guard ba lựa chọn.
2. Validation không tạo nội dung rỗng.
3. Tạo/lưu nháp/slug/ảnh/preview.
4. Publish editor hiện hành/order/SEO runtime.
5. F03/F04 trạng thái tin, F06 program hiện chọn mọi entry, F05 độc lập.
6. Media alt/caption độc lập theo nội dung.
7. Translation draft/published/fallback.
8. AI chặn draft-only, đọc published snapshot.
9. Bốn kênh/revision/error/retry.
10. Edit Website output/lưu nháp CMS/mở Editor giữ sourceRef; Facebook/Zalo/TikTok vừa copy vừa lưu danh sách nháp mạng xã hội trong phiên, còn sau chuyển phân hệ; clipboard reject báo lỗi thật.
11. F01–F06/receipt/queues/duplicate/CSV.
12. Reset/cancel/Escape đủ hai store, media, locale và AI.
13. Keyboard/focus/modal/drawer.
14. Responsive/zoom/reduced motion.
15. Không AI API/upload/autopost/PII persistence ngầm bị cấm.
16. ADMIN VI và quay public đúng locale.

Ma trận AC14: **320×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080; zoom 200%; reduced motion**. Kiểm sáu phân hệ và trạng thái editor/modal quan trọng theo AC; không ghi mọi kết hợp Pass nếu chỉ lấy mẫu.

AC15 không cấm request ảnh/font thông thường. Dùng network/storage/assertions cho “zero record”, “không lưu PII”, “không AI API”, CSV và clipboard; ảnh toast đơn lẻ chưa đủ.

## Evidence và xử lý lỗi

Mỗi row: ID/AC/DEMO, spec SHA, implementation SHA, URL/route/query, locale, browser, viewport, zoom/motion, seed/reset/entity/revision, thao tác, expected, actual, PASS/FAIL/BLOCKED/NOT_RUN, ảnh/log/assertion, thời điểm.

Đọc scripts thật trong package.json, chạy build/hydration và gate liên quan theo thay đổi. Không tự coi CI của nhánh governance đã có trong code branch. Test không thể chạy vì runtime/quyền thì ghi đúng blocker, tiếp tục nguồn/ca còn kiểm được.

Finding gồm severity tác động hành trình, reproducible steps, owner D/E/F/G hoặc C nếu spec delta. Reviewer không âm thầm sửa code mình đang nghiệm thu. Sau fix có commit mới, kiểm lại nhánh chịu ảnh hưởng và gate bắt buộc; giữ lịch sử lỗi/SHA, không lặp vô hạn các test không giải quyết rủi ro.

## Demo và preview

Tái dùng năm demo đã có trong plan: ADMIN; biên tập/publish/media/locale; jobs/education; AI mock; submissions/CSV/reset. Tạo running order gắn B2B/B2C, seed/reset trước-sau và màn hình cần mở. Thời lượng chỉ ước lượng để rehearsals, không tự đặt lịch khách hàng.

Chỉ mở kiểm preview sau receipt D có URL/audience/source SHA/deployment revision. Preview cũ/401 hoặc thiếu mapping phải ghi đúng, không gọi bản R2 lịch sử là CMS mới. Chưa có quyền publish thì review source/local runtime và ghi preview blocked, không tự triển khai.

## Output

Trong thư mục H:

- `RECEIPT-AND-HANDOFF.md`: runtime/model, code/docs bases, lệnh/exit, kết luận có giới hạn.
- `R2-BASELINE-QA.md`: findings đã kiểm so với lịch sử.
- `FINDINGS.csv`: ID, severity, owner, state, source/fix/retest SHA, evidence.
- `CMS-AC-MATRIX.csv`: 16 AC và các subcases; giữ NOT_RUN khi chưa thực chạy.
- `PUBLIC-SDD-REVIEW.md`: review spec C khi có, không tự PO Approved.
- `DEMO-RUNBOOK.md`: B2B/B2C + năm demo/reset + checklist preview nội bộ.
- `evidence/`: ảnh/log/trace đã lọc dùng dữ liệu demo.

Hoàn thành một chặng phải ghi đúng chặng. Final handoff là QA thật của code cụ thể; nghiệm thu khách hàng và release vẫn là quyết định riêng của PO.
