# CMS Implementation Plan v1.0.0 — Triển khai prototype theo SDD đã duyệt

- **Mã kế hoạch:** `MDV2-CMS-PLAN-v1.0.0`.
- **Ngày lập:** 29/11/2026 (Asia/Bangkok).
- **Issue umbrella:** [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22), `MDV2-CMS-IMPL-01`.
- **Trạng thái:** `SPEC_APPROVED / PLAN_PREPARED / NOT_DISPATCHED`.
- **Thẩm quyền:** [Quyết định PO MDV2-CMS-APPROVAL-20261129-01](../../specifications/cms-demo/CMS-APPROVAL-v1.0.1.md).
- **Phạm vi:** CMS-P01–P06, DEC-CMS-01–11 theo phạm vi đã chốt, AC-CMS-01–16; chỉ prototype.
- **Đã làm trong lượt này:** ghi phê duyệt và lập kế hoạch. **Chưa làm:** code, build/test runtime, task Codex, merge, preview/deploy.

## 1. Nguồn duy nhất và phân biệt ba loại SHA

| Tham chiếu | Giá trị | Cách sử dụng |
|---|---|---|
| Approved spec SHA | `1ae65b1daad8471576551fa461e997f696bf4cbb` | Đóng băng 4 tài liệu CMS mà PO duyệt; không dùng HEAD trôi thay thế |
| Docs planning task | `MDV2-CMS-PLAN-01`, base `1ae65b1daad8471576551fa461e997f696bf4cbb` | Nhánh `docs/cms-approved-plan-20261129` chỉ ghi hồ sơ; nguồn app đi cùng nhánh này không phải nền triển khai |
| Implementation code base | `0bee09bfabafe5e6119906c05156f377eaa70133` trên `feat/mdv2-r2-flagship-redesign` (PR #19) | Nền CMS-W1; có thể dùng descendant đã đối chiếu theo DEC08, giữ mọi thay đổi hợp lệ |
| Review | PR #21 @ `3974b2d3a65b358ebb8616d522a713419578c281` | R1–R6 đã xử lý ở cấp spec; không phải QA runtime |

Nguồn đọc bắt buộc: [P1](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-CURRENT-STATE.md), [SPEC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md), [AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-ACCEPTANCE-CRITERIA.md), [DECISIONS](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DECISIONS.md) và bản ghi PO ở trên.

Không merge nguyên nhánh tài liệu #20 vào nhánh code chỉ để lấy spec; nếu cần bản tài liệu trong checkout, đưa đúng các tệp tài liệu đã xác minh, kiểm diff. Không khởi tạo CMS từ `prototype@19ac2b3`.

## 2. Trình tự bốn đợt

Các đợt là cách chia việc trong scope đã duyệt, **không tạo thêm vòng PO duyệt cùng đặc tả**. Chuyển đợt theo kết quả phụ thuộc/QA. Khi một lệnh giao việc chỉ bao gồm một đợt, executor bàn giao đúng đợt đó để MASTER có thể đổi AI.

| Đợt | Kết quả cần có | Phụ thuộc và điều kiện bàn giao | Phụ trách dự kiến |
|---|---|---|---|
| **CMS-W1 — Nền CMS dùng chung** | Khung ADMIN riêng, sáu mục/URL, Overview, store phiên và hợp đồng snapshot/revision, locale, guard, reset phối hợp, giữ deep link hồ sơ hiện hữu | Bắt đầu từ code base đã xác minh. Build/prerender và kiểm tra store/hydration có bằng chứng; contract đủ cho W2/W3. Chưa ghi Pass toàn bộ AC của các phân hệ chưa triển khai | Một Core Integrator/executor; ưu tiên Codex Cloud nếu được giao thực tế |
| **CMS-W2 — Các phân hệ quản trị** | **W2A:** Nội dung + Media + bản dịch (P02/P04). **W2B:** Việc làm + tuyển sinh + hồ sơ (P03/P05). Nối public pages và metadata/search theo published snapshot | Bắt đầu từ commit W1 đã bàn giao. W2A/W2B có thể nối tiếp; chỉ song song nếu có owner/tệp tách rõ. Kiểm tra AC02–07/11/16; sửa lỗi thuộc scope | Executor được MASTER chọn; Core Integrator giữ tệp dùng chung |
| **CMS-W3 — Trợ lý AI mô phỏng** | Chỉ dùng published snapshot; bốn đầu ra; sourceRef/revision; lỗi/thử lại; sửa và lưu CMS/sao chép | Bắt đầu từ W2 đã tích hợp. AC08–10 có bằng chứng; dữ liệu AI không đọc nháp mới hoặc tự xuất bản | Executor được chọn, dùng contract store đã ổn định |
| **CMS-W4 — Tích hợp, QA và hồ sơ preview** | Xác minh đầy đủ 16 AC trên bản bàn giao, năm demo và reset, responsive/keyboard/network/storage; gói nguồn/bằng chứng/preview | Tích hợp W1–W3 xong; không build khi agent khác còn sửa nguồn. Preview chỉ tạo qua kênh được phép khi lệnh thực thi bao gồm quyền preview; chưa ghi đè site hiện tại | Reviewer độc lập + Core Integrator sửa lỗi; MASTER tổng hợp |

### Ước lượng để sắp xếp công việc

Đây là **ước lượng lập kế hoạch**, chưa phải lịch cam kết với khách hàng. Giả định một executor chính và review độc lập, quyền repo/môi trường sẵn sàng:

- W1: khoảng 0,5–1 ngày làm việc.
- W2: khoảng 1,5–2,5 ngày.
- W3: khoảng 0,5–1 ngày.
- W4: khoảng 1–1,5 ngày.
- Tổng dự kiến khoảng **4–6 ngày làm việc từ T0**. T0 là lúc executor thực sự nhận lệnh/đủ môi trường, chưa được xác lập trong lượt này. Đánh giá lại dự báo sau W1 bằng tiến độ thực tế; không tự chuyển thành cam kết ngày demo.

## 3. Quyền sở hữu tệp và công việc song song

Đây là danh sách tệp kỹ thuật dự kiến; người thực thi xác minh tồn tại và ghi allowed paths trong receipt trước khi sửa. Thay đổi đường dẫn triển khai thuần kỹ thuật trong cùng scope do integrator xử lý, không yêu cầu PO duyệt lại thiết kế.

| Owner | Tệp hoặc phạm vi | Trách nhiệm |
|---|---|---|
| **Core Integrator** | `src/cms-demo-store.ts` (mới), `src/demo-submissions.ts`, `src/App.tsx`, `src/AdminDemo.tsx`, `src/admin-demo.css`, `src/Header.tsx`, `src/seo/RouteMetadata.tsx`, metadata liên quan; shell/overview/guard trong `src/admin-demo/` | Contract store, shell/routing, snapshot/revision, reset, locale, search/SEO runtime, tích hợp các panel. Chỉ một writer cho các tệp này |
| **W2A** | Content/Media/Translation/Preview panel và CSS riêng dưới `src/admin-demo/`; `src/EditorialPages.tsx`, `src/Home.tsx`, `src/HomeEditorial.tsx`, `src/ServiceShowcase.tsx`, `src/pages/info/ServicesPages.tsx`, editorial cards nếu cần | Biên tập/xuất bản, slug/order, Media và bản dịch; phản ánh đúng public content |
| **W2B** | Jobs/Leads panel và CSS riêng; `src/JobsPages.tsx`, `src/CareersSections.tsx`, `src/Education.tsx`, helper `src/admin-demo-data.ts` nếu cần | Jobs/education/forms/leads, chống sai chương trình đóng, bảo toàn CSV và duplicate |
| **W3** | AI panel/CSS riêng, `src/cms-demo-ai.ts` (mới) | Mock composer, source snapshot, provenance, output actions; không tự đổi contract store chung |
| **W4 reviewer/integrator** | Bằng chứng/test CMS mới trong `tests/` và `docs/cms-execution/`; package/i18n/shared runtime chỉ khi cần đạt AC | QA độc lập; lỗi trả về đúng owner. Integrator giữ quyền ghi chung |

Ưu tiên đọc seed từ `editorial-data`, `editorial-content`, `jobs-data`, `education-data`, `pages/info/data`, `media-manifest`, `company`. Không sửa trực tiếp seed tĩnh để giả lập kết quả Publish.

Nếu W2A/W2B cùng chạy, tạo sub-issue/receipt tách owner khi thực thi theo Mode C; không cho hai agent cùng sửa core files. Trong kế hoạch hiện tại chưa tạo child issue hoặc gán executor.

## 4. Các contract kỹ thuật cần bảo toàn

1. **Dữ liệu phiên và snapshot:** `draftVersion` / `publishedVersion` độc lập; Publish validate nội dung editor hiện hành rồi cập nhật nguyên tử. `revisionId` ổn định, `publishedSeq` xác định thứ tự. Không để sửa nháp gây thay đổi ngầm published.
2. **React/prerender:** store snapshot phải ổn định/immutable, có server snapshot phù hợp seed/hydration; không đọc browser globals trong prerender. Kế thừa `demo-submissions` phải có adapter/subscription phù hợp; không để getter trả mảng mới mỗi lần khiến subscribe render lặp. Đây là chi tiết thực thi AC đã duyệt.
3. **Ngôn ngữ:** ADMIN VI là boundary ngôn ngữ thật; chỉ đặt thuộc tính `lang` không đủ nếu JSX runtime vẫn dịch theo public locale. Giữ public locale/preview độc lập và đường SPA quay lại đúng locale.
4. **Publish ra website mẫu:** các trang, search và metadata đọc published store; slug seed khóa, bài mới khóa sau publish đầu; Media/translation thuộc snapshot; preserve featured.
5. **F06:** kiểm tra chương trình đang chọn lúc submit từ mọi đường vào, dùng trạng thái published; không có biên nhận/bản ghi nếu đóng; giữ F05 và optional fields.
6. **AI:** đầu ra mô phỏng từ published source; giữ sourceRef/revision và khả năng nhận biết đúng bản nguồn đã dùng sau khi nguồn tiếp tục thay đổi. Lưu Website tạo Nháp; clipboard báo thành công/thất bại thật.
7. **Reset:** phối hợp cả CMS store và submissions; bao phủ Media/translations/AI, không bỏ sót sample edits.
8. **Không mở rộng production:** không backend/API thật, auth/RBAC, upload thật, Google Sheets thật, persistent CMS storage, AI tự dịch/tự đăng/sinh video.

Các nguồn kỹ thuật liên quan: [SPEC §3/§6](https://github.com/Kenbinhoainam/WebMinhDuc/blob/1ae65b1daad8471576551fa461e997f696bf4cbb/docs/specifications/cms-demo/CMS-DEMO-SPEC.md), [demo-submissions.ts](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/demo-submissions.ts), [RouteMetadata.tsx](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/src/seo/RouteMetadata.tsx).

## 5. Kế hoạch kiểm chứng và bảng trạng thái ban đầu

### 5.1. Gate kỹ thuật có thật trong package.json của nguồn nền

[package.json tại PR #19](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/package.json) đã có các script dưới đây. Đây là **lệnh dự kiến**, chưa chạy trong lượt lập kế hoạch.

| Thời điểm | Kiểm tra dự kiến | Mục đích |
|---|---|---|
| Khởi tạo môi trường | Kiểm runtime/lockfile; `npm ci` theo lockfile nếu cần | Xác minh khả năng thực thi thực tế, ghi lỗi môi trường nếu có |
| W1 và bản tích hợp cuối | `npm run build`, `npm run test:hydration` | TypeScript, client/SSR prerender, tương thích hydrate sau đổi shell/store |
| Khi thay forms/leads/jobs | `npm test`, `npm run test:sprint` | Bảo toàn logic job, ADMIN, form/tuyển sinh |
| Khi nối nội dung/metadata | `npm run test:seo`; test nội dung liên quan | Bảo vệ route/output; bổ sung assertion runtime cho bài mới vì kiểm tra tĩnh chưa đủ |
| Khi thay locale/UI liên quan | `npm run test:catalog`, `npm run audit:i18n`; sinh locale theo script hiện có nếu sửa catalog | Giữ public 5 locale và ADMIN VI theo quyết định mới |
| Mỗi đợt có hành vi mới | Kiểm tra tập trung theo AC và browser/ảnh cho phần giao diện | Test hành vi có rủi ro thực tế; không chỉ kiểm tên class hoặc số dòng code |

Nếu test cũ khóa DOM ADMIN hoặc giả định ADMIN 5 ngôn ngữ, cập nhật có kiểm soát theo AC mới, giữ kiểm tra public. Không xóa test để che lỗi. Tách lỗi nền khỏi hồi quy mới bằng bằng chứng; mở rộng kiểm tra chỉ khi cần giải quyết rủi ro cụ thể hoặc gate bắt buộc.

**Không dùng `pages:prepare` thay cho build.** [README/package nguồn nền](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0bee09bfabafe5e6119906c05156f377eaa70133/README.md) và script package cho thấy lệnh này còn đồng bộ tệp tĩnh. Không mặc định CI của các PR governance đã có trên nhánh PR #19; kiểm tra workflow thực có khi mở PR, không merge toàn bộ nhánh khác để lấy CI.

### 5.2. Traceability 16 AC

| AC | Nội dung kiểm chứng chính | Đợt chịu trách nhiệm | Trạng thái hiện tại |
|---|---|---|---|
| AC-CMS-01 | Giữ phiên và ba nhánh rời editor chưa lưu | W1 chuẩn bị; W4 nghiệm thu | **NOT_RUN** |
| AC-CMS-02 | Validation, không tạo bài rỗng | W2A | **NOT_RUN** |
| AC-CMS-03 | Tạo bài, slug, ảnh, lưu nháp và preview | W2A | **NOT_RUN** |
| AC-CMS-04 | Publish nội dung editor, thứ tự, SEO runtime | W2A | **NOT_RUN** |
| AC-CMS-05 | Đóng/mở F03/F04; F06 theo chương trình đang chọn; F05 giữ nguyên | W2B | **NOT_RUN** |
| AC-CMS-06 | Media và alt/caption độc lập hai bài | W2A | **NOT_RUN** |
| AC-CMS-07 | Bản dịch published/draft, fallback CMS và public | W2A | **NOT_RUN** |
| AC-CMS-08 | Chặn nguồn AI chưa xuất bản; dùng đúng snapshot cũ | W3 | **NOT_RUN** |
| AC-CMS-09 | Bốn kênh, revision mới, lỗi/thử lại | W3 | **NOT_RUN** |
| AC-CMS-10 | Chỉnh AI draft rồi lưu CMS/sao chép đúng | W3 | **NOT_RUN** |
| AC-CMS-11 | F01–F06, URL biên nhận, trùng F03, CSV | W2B | **NOT_RUN** |
| AC-CMS-12 | Reset/Hủy/Escape đủ cả hai store, Media và bản dịch | W1 chuẩn bị; W4 nghiệm thu | **NOT_RUN** |
| AC-CMS-13 | Keyboard/focus/modal/drawer | Từng đợt; W4 nghiệm thu | **NOT_RUN** |
| AC-CMS-14 | Responsive/zoom/reduced motion | Từng đợt; W4 nghiệm thu | **NOT_RUN** |
| AC-CMS-15 | Không AI/API ngoài, tự đăng hay lưu PII ngầm | W3 kiểm tra; W4 nghiệm thu | **NOT_RUN** |
| AC-CMS-16 | ADMIN VI trong locale khác; public khôi phục đúng locale | W1 chuẩn bị; W2A và W4 nghiệm thu | **NOT_RUN** |

Tại W4, báo cáo bộ 16 AC trên **cùng implementation SHA cuối**. Sau sửa lỗi, chạy lại các nhánh chịu ảnh hưởng và các gate bắt buộc; không lặp kiểm thử không có mục đích. Dòng NOT_RUN/BLOCKED phải nêu lý do, không ghi Pass từ việc đọc spec.

### 5.3. Responsive và accessibility theo AC đã duyệt

Giữ đúng AC14: **320×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080**, zoom **200%**, reduced motion. Kiểm sáu phân hệ, editor/modal quan trọng, bàn phím/focus/Escape và scroll bảng đúng phạm vi.

Ghi rõ browser/version và viewport mô phỏng đã dùng; không gọi đó là đã kiểm tra mọi thiết bị thật. Kiểm DOM/CSS không thay thế ảnh và kiểm tra tương tác. AC15 xét nhóm API/upload/storage/tự đăng bị cấm, không diễn giải thành cấm mọi request ảnh/font/tài nguyên website.

## 6. Năm kịch bản demo sau khi có triển khai

| Demo | Chuẩn bị/Reset | Luồng và kết quả cần thấy | AC |
|---|---|---|---|
| **DEMO-01 — Không gian quản trị** | Seed sạch; mở sẵn phiên EN hoặc JA nếu kiểm locale | ADMIN VI, sáu mục, KPI, giữ phiên khi đi website và trở lại, ba nhánh guard, bàn phím | 01/13/14/16 |
| **DEMO-02 — Soạn và xuất bản** | Reset; 15 bài REV-SEED; chuẩn bị hai bài chung ảnh và JA v1/nháp v2 theo AC | Tạo/lưu nháp → ảnh/bản dịch → Publish nội dung hiện hành → đối chiếu public trong SPA; nháp không lọt ra ngoài | 02/03/04/06/07 |
| **DEMO-03 — Tuyển dụng/tuyển sinh** | Reset; MD001/MD007 và ba chương trình mở | Đóng tin F03/F04; đóng chương trình; thử F06 từ danh sách/trang khác, chuyển sang chương trình mở; F05 vẫn tư vấn. **Reset sau demo** | 05 |
| **DEMO-04 — AI mô phỏng** | Seed sạch; tạo nguồn chỉ có nháp và nguồn published A có nháp B | Chặn nguồn chưa xuất bản; tạo bốn kênh đúng A; publish B rồi tạo mới; lỗi/thử lại; sửa và lưu CMS/sao chép | 08/09/10/15 |
| **DEMO-05 — Hồ sơ đến xử lý** | Reset; các job/program cần gửi đang mở | Gửi đủ F01–F06 → biên nhận → hàng đợi → duplicate F03 → xử lý/CSV. Trước reset, tạo thay đổi đủ cả sáu phân hệ rồi kiểm Hủy/Escape/xác nhận Reset | 11/12/15 |

B2B được chứng minh qua F01/F02 và nội dung doanh nghiệp; B2C qua F03/F04/F05/F06 cùng nội dung lao động/tuyển sinh. Dùng dữ liệu mô phỏng.

## 7. Bằng chứng, xử lý lỗi và preview

### Bằng chứng cho mỗi nhánh AC

Ghi `AC_id`, `DEMO_id`, source/spec/implementation SHA, người thực hiện và thời điểm; URL/route/query/locale; browser/viewport/zoom/reduced-motion; seed/reset và ID/revision dữ liệu đầu vào; thao tác, expected/actual, PASS/FAIL/BLOCKED/NOT_RUN; ảnh trước/sau và log/assertion phù hợp.

Ảnh riêng lẻ không đủ chứng minh “0 hồ sơ được tạo”, “0 API thật”, “không lưu PII” hoặc CSV an toàn; dùng log/assertion tương ứng. Không đưa dữ liệu hồ sơ thật, token, thông tin riêng của khách hàng vào repo public.

### Xử lý lỗi

Reviewer ghi lỗi gắn AC + SHA + bước tái hiện + expected/actual + mức tác động. Integrator giao đúng owner sửa trong scope và commit/push; reviewer kiểm lại phần bị ảnh hưởng. Chưa đạt hành vi đã duyệt thì tiếp tục sửa hoặc ghi Blocked có lý do thực tế, không thay acceptance để biến Fail thành Pass.

### Bàn giao preview khi được giao thực thi tương ứng

1. Tích hợp đủ các đợt vào nhánh nguồn đã xác minh; build/QA trên commit không còn thay đổi đồng thời.
2. Tạo **preview riêng** qua workflow được phép và giữ audience được phép; không ghi đè Sprint 1/canonical site.
3. Ghi receipt: repo/branch/source SHA, site hoặc deployment ID, revision, URL, audience, ngày và kết quả mở kiểm tra.
4. Kiểm nội bộ năm demo trên đúng preview; đối chiếu SHA bản build với source, ghi các AC/lỗi còn lại.
5. MASTER trình PO một gói: preview + source/PR + bảng 16 AC + ảnh/log + demo/reset + giới hạn. PO nghiệm thu kết quả thực tế.
6. Nếu môi trường chưa có quyền/kênh preview, ghi `BLOCKED_PREVIEW`; vẫn hoàn thành phần source/QA thực sự có thể làm. Không bịa URL, receipt hoặc gọi bản cũ là CMS mới.

## 8. Git, đổi AI và điều phối tại MASTER

- Issue #22 là umbrella; **MDV2-CMS-PLAN-01** là công việc docs hiện tại. Khi bắt đầu code, tạo contract triển khai **CMS-W1** với code base `0bee09bfabafe5e6119906c05156f377eaa70133` (hoặc descendant đã kiểm), không kế thừa `base_sha` của task docs.
- Bắt đầu một writer theo **Mode A**. Nhánh code đề nghị `feat/cms-demo-v1` (chưa tạo); mở Draft PR code vào `feat/mdv2-r2-flagship-redesign` nếu PR #19 vẫn là base hợp lệ. Nếu đã tích hợp vào nhánh kế thừa, xác minh ancestry/diff rồi chọn base đúng; không force push/reset.
- Khi đổi Codex → Gemini/Claude/Antigravity trong cùng contract code, dùng **Mode B**: writer cũ commit/push, xác minh remote HEAD, ghi checkpoint/nhả quyền; writer mới đọc Issue/spec/approval/plan, xác minh SHA/allowed paths và ghi receipt nhận quyền trước khi sửa.
- W2 song song chỉ dùng **Mode C** khi có sub-issue/owner/worktree độc lập; Core Integrator giữ common files.
- Checkpoint tối thiểu: issue/task ID, branch, original code base, stage start, remote head, scope/owned paths, changed files, việc xong/chưa xong, lỗi mở, lệnh/test thực chạy, bằng chứng, next action, preview receipt nếu có.
- Tham chiếu [Task Contract của relay](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/ai/relay/TASK-CONTRACT.md). Không coi pilot kỹ thuật là bằng chứng mọi provider đã tích hợp thật. Nếu validator chưa có trong checkout, kiểm chứng nguồn/ancestry/diff/remote trực tiếp; không nói đã chạy validator.
- MASTER là đầu mối báo cáo và quyết định; PO không phải vào từng Sprint. Không đóng Issue #22 chỉ vì xong plan hay một wave; dùng `Refs #22` trên PR.
- Ưu tiên executor Codex Cloud/environment `WebMinhDuc` theo lựa chọn PO. Trong danh mục công cụ của phiên MASTER kiểm tra ngày 29/11 chưa thấy API tạo/tiếp tục/theo dõi Codex Cloud task; GitHub Issue/PR không thay thế task đó. Vì vậy trạng thái hiện tại vẫn **NOT_DISPATCHED**; prompt đã chuẩn bị để giao khi có lệnh/kênh thực tế.

## 9. Việc tiếp theo

| Việc | Người phụ trách | Mốc/điều kiện |
|---|---|---|
| Ghi nhận phê duyệt và bàn giao plan/prompt trên GitHub | MASTER | Lượt hiện tại; phải xác minh remote SHA và diff |
| Giao CMS-W1 cho executor thực tế, xác minh repo/environment/quyền | MASTER/PO qua kênh giao việc | Khi bắt đầu execution; không yêu cầu duyệt lại spec |
| Hoàn thành W1 và báo receipt/checkpoint | Executor được giao | Theo ước lượng từ T0, cập nhật bằng thực tế |
| Điều phối W2–W4, review và xử lý lỗi trong scope | MASTER + executor/reviewer | Theo phụ thuộc; chỉ hỏi PO khi đổi phạm vi/thiết kế đã chốt |
| Xem/nhận xét preview CMS và nghiệm thu | PO tại MASTER | Khi có gói bàn giao thực tế, chưa ấn định ngày demo |

[Prompt giao CMS-W1](../../ai/tasks/CMS-W1-EXECUTOR-PROMPT.md) đã chuẩn bị; nó chỉ có hiệu lực thực thi khi PO/MASTER giao cụ thể cho executor. Không có task code hoặc triển khai được khởi chạy trong lượt lập kế hoạch.
