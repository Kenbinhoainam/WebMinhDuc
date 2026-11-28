# Trạng thái đã kiểm tra và sổ quyết định cần xử lý

**Snapshot:** 29/11/2026 (Asia/Bangkok), trước khi tạo gói #24–#28.  
**Nguồn:** GitHub repository/Issues/PR metadata, refs và nội dung tại SHA được ghi dưới đây. Metadata tác giả báo cáo khác với QA chạy lại độc lập.

## 1. Kết quả kiểm tra đã làm

- Repository `Kenbinhoainam/WebMinhDuc` là public; default branch `prototype`.
- Snapshot đầu lượt: **15 PR Open/Draft chưa merge, 8 Issue Open**. Những Issue này gồm #5/#6/#7/#8/#10/#13/#16/#22. Số mục mở không tương đương số nhiệm vụ chưa làm: nhiều hồ sơ đã viết/kiểm nhưng còn gate tích hợp hoặc quyền.
- Metadata quyền tài khoản báo admin/maintain/push/triage/pull; đây không phải bằng chứng mọi endpoint/môi trường đều được phép.
- Kiểm PR19/PR12 ở đúng head chưa có check run báo về; PR19 không có commit statuses. Không gọi trạng thái tổng hợp rỗng là CI đang chạy hoặc đã Pass.
- PR19/20/23 chưa có native GitHub review submission tại lúc audit. Quyết định PO trong MASTER và bản ghi CMS vẫn hiệu lực theo phạm vi; native review, spec approval, merge và nghiệm thu là các trạng thái khác nhau.
- Chưa xác minh receipt preview mới tương ứng R2/CMS. Báo cáo deployment trước đây là evidence lịch sử, không chứng minh URL hiện tại đang chạy commit CMS mới.
- Không có công cụ trực tiếp tạo/tiếp tục/theo dõi Codex Cloud task được tìm thấy trong danh mục phiên MASTER. Các Issue/PR mới là công việc quản lý GitHub, không phải Codex receipt.

### Nguồn cố định

| Nguồn | SHA | Ý nghĩa |
|---|---|---|
| PR12 | `848458ea60900ceebaa8f131550cbf8d2417f1bc` | Source Sprint2 kế thừa |
| PR19 | `0bee09bfabafe5e6119906c05156f377eaa70133` | Code nền R2 được chọn cho CMS |
| PR20 | `1ae65b1daad8471576551fa461e997f696bf4cbb` | Bốn tài liệu CMS v1.0.1 được PO duyệt |
| PR21 | `3974b2d3a65b358ebb8616d522a713419578c281` | Review spec, không phải QA runtime |
| PR23 | `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` | Bản ghi PO + kế hoạch + prompt W1 |
| PR15 | `0185c3face87833d456165ea9c6e4ec5b3b0f11c` | P1 lịch sử, trước R2 |
| PR18 | `89713bb25de5613983184193bf2782299ec870d2` | P2 Candidate lịch sử, cần crosswalk |
| PR17 | `cf46bb48fde2ccdb9a98644787f827b8e317e48c` | Lựa chọn stack đã ghi nhận |
| PR11 | `31b94f4f6997433d668c221913b3ba619a317330` | Relay protocol/contract và pilot có giới hạn |

Nguồn code khác nguồn docs. Parent của gói docs là PR23; không dùng app trong checkout docs làm nền CMS. HEAD mới trên các nhánh không tự nằm trong approval cố định.

## 2. Những quyết định đã chốt

| Chủ đề | Trạng thái hiệu lực | Bằng chứng |
|---|---|---|
| Danh tính | Công ty TNHH Nhân lực Minh Đức Vina; không dùng thông tin doanh nghiệp minhduccorp.com.vn | PO tại MASTER; [PR19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19) |
| S1 Discovery | Đã đóng nội bộ; không mở lại phiếu khảo sát. Không đồng nghĩa nghiệm thu website | [Decision log](https://github.com/Kenbinhoainam/WebMinhDuc/blob/cf46bb48fde2ccdb9a98644787f827b8e317e48c/docs/decisions/decision-log.md) |
| Prototype | React + TypeScript + Vite, mock/noindex, public 5 locale, ADMIN VI | [CMS approval](https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/specifications/cms-demo/CMS-APPROVAL-v1.0.1.md) |
| Production direction | Next.js + TypeScript; Spring Boot; custom CMS; PostgreSQL; cache/search theo nhu cầu thực; VPS/Cloud tự quản | [PR17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17). Không chọn lại NestJS, không chuyển prototype trong gói này |
| CMS | CMS-P01–P06; DEC01–11 theo quyết định có hiệu lực; chỉ prototype | PR20 pin + CMS approval PR23 |
| AI | Website/Facebook/Zalo/kịch bản TikTok; marketing xem/sửa/đăng; prototype mock | CMS approval; không mở rộng sang autopost/sinh video/dịch AI |
| Nội dung mẫu/tạm | Những số liệu mẫu và ảnh chân dung tạm đã được cho phép không tự thành lỗi chặn mock | [PR19 — giới hạn](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19); production vẫn cần nguồn xác nhận |
| Thương mại | Giữ quyết định PO đã có ở kênh riêng; không đặt lại câu hỏi chỉ vì repo public không chứa chi tiết | Quyết định MASTER; không công khai chi tiết tại đây |
| Giao việc | MASTER là đầu mối; GitHub là nguồn phiên bản; đổi AI qua contract/checkpoint/ownership | [Relay](https://github.com/Kenbinhoainam/WebMinhDuc/blob/31b94f4f6997433d668c221913b3ba619a317330/docs/ai/multi-agent-protocol.md) |

**CMS approval ≠ implementation ≠ QA ≠ release.** Hiện CMS implementation NOT_DISPATCHED, 16 AC NOT_RUN. Không tự nâng mọi Pending lịch sử của PR18 thành Approved; A đối chiếu từng mục với quyết định/bằng chứng phù hợp.

## 3. Closeout ledger toàn dự án — đề xuất, chưa đóng/merge

| Hồ sơ | Phần đã có | Phần còn lại thực sự | Owner / hướng xử lý |
|---|---|---|---|
| PR1/2, S1 | Hồ sơ Discovery/requirements/handoff lịch sử | Giữ O01–O10 và nội dung unique; reconcile nhãn Blocked cũ bằng quyết định mới | A đề xuất supersession có dẫn chứng; không redo Discovery hay merge lịch sử không liên quan |
| PR3, Issue7 | Source và ledger S2 lịch sử | Crosswalk phần chịu tác động R2/CMS; acceptance còn thiếu có owner | A/H; không dùng 524/617/116 làm count hiện tại |
| PR4, Issue5 | Governance predecessor | So phần unique với PR9 trước đề xuất tích hợp/supersede | A; không bulk merge |
| PR9/11/14, Issues8/10/13 | Audit/professionalization/source readiness/relay docs và evidence đã có | Tích hợp có chọn lọc, quyền Projects/protections, private destination, provider receipt thật, release mapping | A đề xuất phương án cụ thể; các gate không chặn mọi công việc prototype |
| Issue6 | Yêu cầu secure workflow đã ghi | Admin settings/quyền/private migration chưa xác minh hoàn tất | A chuẩn bị diff/plan; PO chỉ duyệt khi tác động cụ thể sẵn sàng |
| PR15/18/19 | P1/P2 và triển khai R2 | Mapping IMP/DEC/AC → approval → code → QA; delta thiết kế mới | A/B/C/H. Không gọi mọi P2 đã hoàn tất chỉ dựa body R2 |
| PR20/21/23, Issue22 | Spec/review/PO approval và plan CMS hoàn tất ở cấp hồ sơ | W1 → modules → tích hợp → 16 AC/preview | D/E/F/G/H. Không đóng #22 sau riêng W1 hoặc plan |
| PR17, Issue16 | Lựa chọn stack đã xác nhận | Production contracts/versions/ops/acceptance chi tiết | Backlog production; không buộc chốt để làm mock |
| Gói #24 | Tổng hợp trạng thái, quyết định, prompts và ownership | Receipt thực thi từng nhóm; cập nhật crosswalk/SDD/QA theo kết quả | MASTER |

A phải chỉ ra bằng chứng thay thế và điều kiện review cho từng đề xuất đóng/supersede, không tự thi hành. Dùng `Refs` trong PR. Không bắt dọn hết lịch sử trước khi cải tổ UI.

## 4. Open decisions theo thời điểm

| ID | Nội dung | Ai chuẩn bị / ai chốt | Tác động và điều kiện |
|---|---|---|---|
| NEXT-01 | Những thay đổi public UI mới thật sự cần, ngoài R2/CMS đã duyệt | B/H cung cấp evidence; C trình 5 SDD; PO duyệt từng mục | Chặn code mới của đúng mục; không chặn CMS hiện có |
| NEXT-02 | Nội dung/ảnh/translation còn thiếu và cần xác nhận thật | B lập danh sách ngắn; PO/đầu mối khách hàng xác nhận | Chỉ chặn tuyên bố hoặc tài sản thiếu nguồn; tiếp tục mock có nhãn theo quyền hiện có |
| NEXT-03 | Mục tiêu, người xem, thời gian và kênh review tiếp theo | MASTER dự báo sau checkpoint; PO xác nhận | Không dùng lại mốc 24/11 như cam kết; chưa tạo lịch |
| LATER-01 | Phương án tích hợp/đóng PR, protections/Projects/private destination | A chuẩn bị cụ thể, PO duyệt thay đổi cần quyền | Không tự merge/close/admin mutation; Pages có rủi ro republish |
| LATER-02 | Preview/release cụ thể, audience và rollback | D/H đưa source SHA + QA + receipt hoặc plan publish có thể review; PO chốt khi cần | Không thay site canonical hoặc mở quyền xem trong gói chuẩn bị |
| PROD-01 | Versions/runtime, API/schema/migrations, auth/session/admin accounts | Nhóm production sau Design Freeze + PO | Không chọn lại stack hoặc số loại role đã chốt |
| PROD-02 | Sheets thật, storage/retention, AI provider/API thật, observability/backup/VPS | Nhóm production + PO/khách hàng | Không phát sinh tài nguyên hay chi phí trong gói này |
| PROD-03 | Phạm vi nghiệm thu production/HD và mapping thương mại | MASTER/PO/nhà thầu trong kênh phù hợp | Không suy mọi feature prototype thuộc hợp đồng production |

NEXT-01/02 không phải yêu cầu PO phải trả lời một danh sách giả định ngay. AI phải làm rõ bằng tài liệu/bằng chứng trước, rồi MASTER gom những dòng thật sự cần quyết định.

## 5. Snapshot PR để tránh đọc nhầm nhánh

| PR | Head đã kiểm | Head → base | Trạng thái lúc snapshot |
|---|---|---|---|
| [#1](https://github.com/Kenbinhoainam/WebMinhDuc/pull/1) | `66191211358f3c3a645637b0c54a930e65f0662a` | `docs/master-sprint1-sdd-20261127` → `prototype` | Open / Draft / chưa merge |
| [#2](https://github.com/Kenbinhoainam/WebMinhDuc/pull/2) | `c8be7c846f91db278190fc8f8ca0fff6a95da0ec` | `sprint-2/customer-demo-acceptance-20261127` → `prototype` | Open / Draft / chưa merge |
| [#3](https://github.com/Kenbinhoainam/WebMinhDuc/pull/3) | `1300df840190ac0ecffa32e576f0c809887e9c64` | `feat/s2-ui-upgrade-sel-20261127-v1` → `sprint-2/approved-ui-upgrade-sel-20261127-v1` | Open / Draft / chưa merge |
| [#4](https://github.com/Kenbinhoainam/WebMinhDuc/pull/4) | `3ab94d637db78f9f8d5849a48739c5fde42db10f` | `docs/mdv2-github-control-20261128` → `prototype` | Open / Draft / chưa merge |
| [#9](https://github.com/Kenbinhoainam/WebMinhDuc/pull/9) | `983c90e523d61da3a6eadb34d50dd1894dd2d639` | `chore/8-github-control-center` → `prototype` | Open / Draft / chưa merge |
| [#11](https://github.com/Kenbinhoainam/WebMinhDuc/pull/11) | `31b94f4f6997433d668c221913b3ba619a317330` | `chore/10-agent-relay` → `chore/8-github-control-center` | Open / Draft / chưa merge |
| [#12](https://github.com/Kenbinhoainam/WebMinhDuc/pull/12) | `848458ea60900ceebaa8f131550cbf8d2417f1bc` | `feat/s2-reconcile-and-complete` → `prototype` | Open / Draft / chưa merge |
| [#14](https://github.com/Kenbinhoainam/WebMinhDuc/pull/14) | `3026a8071debecc41a0dcb999501442541546388` | `docs/13-baseline-readiness` → `chore/10-agent-relay` | Open / Draft / chưa merge |
| [#15](https://github.com/Kenbinhoainam/WebMinhDuc/pull/15) | `0185c3face87833d456165ea9c6e4ec5b3b0f11c` | `docs/mdv2-p1-flagship-ui-audit` → `prototype` | Open / Draft / chưa merge |
| [#17](https://github.com/Kenbinhoainam/WebMinhDuc/pull/17) | `cf46bb48fde2ccdb9a98644787f827b8e317e48c` | `docs/kt-stack-selection-20261128` → `chore/8-github-control-center` | Open / Draft / chưa merge |
| [#18](https://github.com/Kenbinhoainam/WebMinhDuc/pull/18) | `89713bb25de5613983184193bf2782299ec870d2` | `docs/mdv2-p2-ui-sdd-v2-candidate` → `prototype` | Open / Draft / chưa merge |
| [#19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19) | `0bee09bfabafe5e6119906c05156f377eaa70133` | `feat/mdv2-r2-flagship-redesign` → `feat/s2-reconcile-and-complete` | Open / Draft / chưa merge |
| [#20](https://github.com/Kenbinhoainam/WebMinhDuc/pull/20) | `1ae65b1daad8471576551fa461e997f696bf4cbb` | `docs/mdv2-cms-demo-sdd-20261128` → `prototype` | Open / Draft / chưa merge |
| [#21](https://github.com/Kenbinhoainam/WebMinhDuc/pull/21) | `3974b2d3a65b358ebb8616d522a713419578c281` | `docs/cms-master-review-20261129` → `docs/mdv2-cms-demo-sdd-20261128` | Open / Draft / chưa merge |
| [#23](https://github.com/Kenbinhoainam/WebMinhDuc/pull/23) | `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` | `docs/cms-approved-plan-20261129` → `docs/mdv2-cms-demo-sdd-20261128` | Open / Draft / chưa merge |

Số PR/Issue có thể tăng khi gói này được đẩy lên. Không cập nhật snapshot lịch sử bằng cách xóa dữ liệu cũ. Hub #24 ghi các artifact phát sinh sau snapshot.

## 6. Giới hạn kiểm chứng

Lượt đóng gói đọc nguồn, metadata và evidence đã có, không dựng/chạy lại app. Các kết quả test của PR19 là **author-reported** đến khi H chạy lại trên SHA cố định. PR15 từng đánh giá 66.5/100 và matrix S2 có 524/617/116 là dữ liệu lịch sử, không được dùng để kết luận chất lượng hoặc backlog R2 hiện tại.

[Governance policy](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/governance/github-operations-policy.md) yêu cầu commit/push mọi output chủ ý và phân biệt Draft PR với nghiệm thu/release. [Source precedence](https://github.com/Kenbinhoainam/WebMinhDuc/blob/983c90e523d61da3a6eadb34d50dd1894dd2d639/docs/governance/source-of-truth.md) giữ riêng quyết định, đặc tả, thương mại, code và QA.
