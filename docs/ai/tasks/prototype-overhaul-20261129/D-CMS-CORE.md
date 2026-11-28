# Prompt D — CMS W1, contract chung và tích hợp

**Gửi trọn nội dung tệp này cho executor.** Môi trường/model gợi ý: **Codex Cloud / GPT-6.2 Astra, High**. Model thực tế phải được báo lại, không giả vờ đã chọn đúng khi tài khoản không có.

## Lệnh giao việc và contract chung

Bạn là nhóm D của Website Minh Đức V2. Khi PO/MASTER gửi prompt này cho bạn, hãy thực hiện nhiệm vụ trong phạm vi dưới đây, không dừng ở lời hứa hay kế hoạch chung. Trạng thái NOT_DISPATCHED trong gói là snapshot trước khi giao, không phải lý do xin duyệt lại đặc tả đã chốt. **Phạm vi nhiệm vụ: triển khai CMS W1 đã duyệt và tiếp nhận tích hợp CMS theo các checkpoint; không code public SDD mới chưa duyệt.**

- Repository public: https://github.com/Kenbinhoainam/WebMinhDuc.
- Issue của nhóm: https://github.com/Kenbinhoainam/WebMinhDuc/issues/25. Hub toàn dự án: https://github.com/Kenbinhoainam/WebMinhDuc/issues/24. CMS umbrella: https://github.com/Kenbinhoainam/WebMinhDuc/issues/22.
- **R2 code base:** PR19 @ `0bee09bfabafe5e6119906c05156f377eaa70133`. Chỉ dùng descendant sau khi kiểm ancestry/diff và quyết định có hiệu lực. Không dùng nhánh docs hoặc default prototype cũ làm nền CMS.
- **CMS approved spec:** PR20 @ `1ae65b1daad8471576551fa461e997f696bf4cbb`, thư mục `docs/specifications/cms-demo/`: đọc CMS-DEMO-SPEC.md, CMS-ACCEPTANCE-CRITERIA.md, CMS-DECISIONS.md và current-state khi liên quan.
- **PO approval/plan:** https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md và https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md.
- **Gói hiện tại:** đọc index, STATE-AND-DECISIONS và MODEL-ROUTING từ permalink gói trong Issue24; ghi SHA đã đọc. Không ghi đè các tệp chung này.
- Đọc AGENTS.md ở code base, cùng GEMINI.md và `docs/governance/github-operations-policy.md`, `docs/governance/source-of-truth.md`, `docs/ai/relay/TASK-CONTRACT.md` ở https://github.com/Kenbinhoainam/WebMinhDuc/tree/31b94f4f6997433d668c221913b3ba619a317330. Các quyết định PO mới đúng phạm vi có ưu tiên hơn chỉ dẫn lịch sử mâu thuẫn.
- **Thư mục báo cáo của bạn:** `docs/cms-execution/D-core/`. Chỉ ghi tệp được giao; mọi tệp khác cần owner tiếp nhận, không tự mở rộng quyền.

Giữ tên **Công ty TNHH Nhân lực Minh Đức Vina**. `minhduccorp.com.vn` là doanh nghiệp khác, không dùng làm nguồn dữ liệu công ty này. Discovery đã đóng; prototype React/TypeScript/Vite; định hướng production Next.js/TypeScript + **Spring Boot** + custom CMS + PostgreSQL. Public 5 locale, ADMIN VI; F01–F06 giữ nghiệp vụ đã xác nhận. CMS-P01–P06 và DEC-CMS có quyết định hiệu lực đã được PO duyệt cho prototype. Không yêu cầu chọn lại các mục này.

Repo PUBLIC: không đưa tài liệu khách hàng hạn chế, thông tin thương mại riêng, hồ sơ/PII thật, secret, token hoặc log nhạy cảm vào commit/PR/evidence. Chỉ dùng dữ liệu demo và tài sản có quyền. Không tự gọi AI/API trả phí, bật billing, đổi stack, merge vào prototype/gh-pages, chạy publication, đổi audience/domain hoặc settings repo. `pages:prepare` có thể thay output tĩnh; không dùng thay build.

Trước khi ghi, xác minh repo, quyền, actual host/model, branch/worktree, full code/spec/stage-start SHA, owned paths và trạng thái sạch. Ghi receipt trong tệp riêng của nhóm hoặc body Draft PR; không gán nhiều writer một file. Đổi AI trong cùng task phải có checkpoint + remote SHA + nhả/nhận quyền; task docs và task code giữ base riêng.

Mỗi output chủ ý phải commit/push vào repo được phép và đọc lại remote SHA/diff; mở Draft PR đúng base, dùng `Refs #25` và `Refs #24`, không tự đóng umbrella. Khi GitHub write không có, giao đủ nội dung tệp để MASTER lưu và ghi **BLOCKED_GITHUB_PUSH**, không nói Done. Thiếu quyền/source/runtime chỉ chặn phần phụ thuộc, tiếp tục phần còn khả thi.

Báo cáo cuối: host/model thực, Issue, input/base/stage SHA, remote branch/SHA/PR, changed files, việc xong/chưa xong, test thực chạy và evidence, blocker, next action/owner. PASS/FAIL/BLOCKED/NOT_RUN phải đúng thực tế. Không dùng ảnh để suy mọi tương tác, không dùng build Pass để suy UAT, không gọi Issue là task Codex, không bịa preview.

## Tái sử dụng công việc đã chuẩn bị

Đọc và thực hiện prompt W1 gốc:
https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/ai/tasks/CMS-W1-EXECUTOR-PROMPT.md

Prompt D này bổ sung ownership/parallel handoff, đổi task Issue thành #25 dưới umbrella #22, không thay chức năng/AC gốc. Scope sau W1 là tích hợp module E/F/G đã bàn giao; không tự làm lại ba module của owner khác.

Nền code `0bee09bfabafe5e6119906c05156f377eaa70133` đã được PO chọn. Không chờ A đóng mọi PR. Nhánh đề nghị `feat/cms-demo-v1`; nếu đã tồn tại, đọc HEAD/owner trước, chọn tên khác hoặc tiếp nhận bằng checkpoint, không reset/force. Draft PR code base dự kiến `feat/mdv2-r2-flagship-redesign`; nếu base thay đổi, đối chiếu ancestry/diff trước khi chọn descendant hợp lệ.

## D1 — Khảo sát nhanh đúng phạm vi và ownership

Đọc store submissions, i18n runtime, router/metadata, admin đang có, seed và package scripts. Ghi bản đồ tối thiểu đủ tránh hồi quy; không làm lại Discovery hoặc viết lại kiến trúc prototype.

Bạn giữ:

- `src/cms-demo-store.ts` và shared CMS types/schema (tệp mới nếu cần).
- `src/demo-submissions.ts`, `src/App.tsx`, `src/AdminDemo.tsx`, `src/admin-demo.css`, `src/Header.tsx`.
- Shell/Overview/guard dưới `src/admin-demo/`.
- `src/seo/RouteMetadata.tsx`, metadata/search adapters dùng chung, i18n runtime/catalogs/generated.
- Dependency/package/lockfile chỉ khi có lý do để đạt AC; tránh dependency thừa.

Trước khi E/F/G bắt đầu, công bố file/export/panel names và allowed paths riêng. C chỉdocs. Không tự sửa public template của E/F khi họ đang giữ writer.

## D2 — W1 phải có contract chạy được

Triển khai khung ADMIN riêng tại /admin-demo, sáu mục, Overview, lối xem website trong SPA, giữ deep links/receipt có sẵn, unsaved guard và reset theo AC.

Đóng gói contract có kiểu và fixtures:

- Entity IDs, draftVersion/publishedVersion độc lập, revisionId, publishedSeq, seed REV-SEED.
- Các action đọc, sửa nháp, publish nguyên tử nội dung editor hiện hành, khóa slug/validate theo spec; trả lỗi có thể hiển thị.
- Selector/store snapshot ổn định và immutable; server snapshot seed tương thích SSR/hydration. Không đọc window/storage trong prerender.
- Adapter submissions có subscription/version ổn định. Getter trả mảng mới không được dùng trực tiếp như snapshot khiến React render lặp.
- Media metadata và bản dịch thuộc phiên bản nội dung; fallback CMS/public theo spec.
- Published job/program status cho F03/F04/F06; F05 không bị đóng theo program.
- API cho AI đọc published source và sourceRef theo schema {sourceType, sourceId, sourceTitle, revisionId, publishedAt}, mở đúng phiên bản nguồn đã dùng ngay cả sau lần publish tiếp theo; lưu Website output đã sửa thành nháp CMS kèm sourceRef rồi mở Editor. Kho nháp mạng xã hội trong phiên lưu nội dung Facebook/Zalo/kịch bản TikTok đã sửa + sourceRef/revision, giữ qua điều hướng SPA và được reset chung; không tự đăng.
- Reset phối hợp CMS/submissions/media/translations/AI; cancel/Escape giữ nguyên; phiên SPA không dùng persistent CMS/PII storage.
- ADMIN thực sự ở VI boundary; public locale được giữ khi quay lại. Đặt html.lang đơn lẻ không đủ nếu JSX runtime tiếp tục dịch.

Không triển khai production auth/RBAC/API/DB/upload/Sheets, không làm provider AI thật. UI mô phỏng phải đọc dữ liệu thật của store prototype, không dựng một UI tĩnh giả hành vi.

## D3 — Gate mở E/F/G

Đầu ra W1 trong `docs/cms-execution/D-core/`:

- `W1-CONTRACT.md`: version, exports/types/actions/selectors, data invariants, fixture IDs, exact owned paths, integration request format.
- `W1-RECEIPT.md`: Issue/branch/base/stage/remote SHA, actual runtime/model, build/hydration/behavior checks, limitations, READY_FOR_MODULES hay BLOCKED.
- Fixtures/test cho invariants có rủi ro đặt tại đường dẫn bạn công bố; không tạo test chỉ kiểm class/tên tệp.

E/F/G nhận cùng W1 SHA; mở branch/worktree độc lập và Draft PR vào integration branch của bạn. Nếu W1 chưa đủ API published/AI, G tiếp tục docs/fixtures nhưng chưa được viết store riêng. Không gọi READY_FOR_MODULES chỉ vì tài liệu contract đã viết.

Kiểm build/prerender và `npm run test:hydration` tại checkpoint W1; test store/reset/locale tập trung theo rủi ro. Đọc scripts thực có trước khi chạy. Ghi những AC phụ thuộc E/F/G là NOT_RUN.

## D4 — Tích hợp sau khi các module đã bàn giao

Tạm nhả writer core khi chờ, cập nhật checkpoint; không chạy polling vô hạn. Khi nhận receipt E/F/G:

1. Xác minh remote commit, base/contract, changed paths; so các integration requests.
2. Tiếp nhận diff đã review trên nhánh feature tích hợp có checkpoint. Không merge PR vào default/gh-pages. Không rewrite branch của tác giả.
3. D nối panel/routes/search/metadata/shared locale và fixtures; sinh locale tập trung theo script hiện có.
4. Kiểm full build/hydration và test liên quan; tạo source SHA cuối cố định cho H2. Không chạy test từ working tree đang được writer khác đổi.
5. Nhận finding H2, giao đúng owner sửa; tiếp tục đến đạt AC hoặc ghi blocker thật. Không sửa acceptance cho Pass.

Các gate dự kiến: build, hydration, npm test/test:sprint cho forms, test:seo cho published metadata, test:catalog/audit:i18n cho locale. Chỉ mở rộng test để giải quyết rủi ro cụ thể/gate, không chạy vòng vô mục đích.

## D5 — Preview và handoff

Chuẩn bị `INTEGRATION-HANDOFF.md`, source SHA, PRs, AC matrix của H, năm demo/reset và dự báo thời gian cập nhật. Nếu chưa có quyền publish preview cụ thể, bàn giao build/QA và `PREVIEW-RELEASE-PLAN.md` đủ review: destination, source mapping, audience, rollback; không gọi BLOCKED code vì thiếu publish.

Chỉ phát hành qua kênh được phép khi có authorization tương ứng; giữ noindex/audience hiện có, không ghi đè site canonical. Receipt phải có source SHA, deployment/site ID, revision, URL, audience, thời điểm, mở kiểm tra thật. Không coi local preview hoặc URL cũ là bản CMS mới.

Báo W1 xong riêng W1; #22 chỉ có thể đề xuất hoàn thành khi toàn bộ scope/QA/bàn giao đạt, không đóng sau một checkpoint.
