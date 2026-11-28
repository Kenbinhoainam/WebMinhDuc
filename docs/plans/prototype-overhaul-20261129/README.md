# MASTER — Gói công việc chuẩn bị cải tổ prototype

**Package:** MDV2-PROTOTYPE-PACK-v1.0.0  
**Ngày:** 29/11/2026 · Asia/Bangkok  
**Hub:** [Issue #24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24) · **CMS umbrella:** [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22)  
**Trạng thái gói:** PREPARED_FOR_DISPATCH; chưa có task executor được khởi chạy trong lượt đóng gói.

## 1. Mục tiêu và kết quả của lượt này

Chuẩn bị các công việc còn lại của toàn dự án để nâng cấp prototype **Công ty TNHH Nhân lực Minh Đức Vina**: giữ kết quả đã hoàn tất, xác định phần cần PO quyết định, tách nhóm AI có thể chạy song song và cung cấp prompt đủ để nhận việc.

Đã kiểm tra trạng thái GitHub, nguồn code/spec, kế hoạch CMS và nguồn chính thức về model. Đã lập [snapshot và sổ quyết định](STATE-AND-DECISIONS.md), phân quyền, checkpoint, lịch theo điều kiện và tám prompt. Tài liệu này tiếp nối [kế hoạch CMS đã có](https://github.com/Kenbinhoainam/WebMinhDuc/blob/87c28d3e731a4e74ccf752ec6fdbd30aab42a3af/docs/plans/cms-demo/CMS-IMPLEMENTATION-PLAN-v1.0.0.md); không thay đặc tả đã duyệt.

Lượt này chỉ thay tài liệu và Issue/PR theo dõi. Không có code runtime, merge, deploy, task Codex hay lời xác nhận QA mới. Việc mở Issue không có nghĩa executor đã nhận nhiệm vụ.

## 2. Cách bắt đầu

1. Gửi **toàn bộ một prompt** bên dưới cho AI tương ứng. Mỗi prompt là nhiệm vụ riêng; không gửi cả tám prompt vào cùng một phiên writer.
2. Executor đọc nguồn thật, xác minh quyền/runtime/model, ghi receipt và branch/worktree. Nếu thiếu quyền ở một bước, hoàn tất phần độc lập và báo đúng blocker.
3. Đợt đầu ưu tiên **A + B + D + H1**, tối đa bốn nhóm. A/B/H không sửa app, D là writer code duy nhất.
4. E/F/G chỉ bắt đầu code khi D bàn giao contract W1 có SHA và fixtures. C có thể bắt đầu cấu trúc sớm, nhưng chốt P2 sau evidence A/B/H liên quan.
5. PO chỉ cần nhận bảng tóm tắt tại MASTER; GitHub giữ phiên bản, AI nhận/trao việc qua Issue + prompt + checkpoint. MASTER chưa có cầu nối đã xác minh để tự tạo/tiếp tục/theo dõi Codex Cloud task. Bước gửi prompt cho executor vẫn phải diễn ra qua kênh thực sự có quyền.

Các SHA phát sinh sau W1 do executor đọc từ receipt đã xác minh, không để PO điền thủ công. Không dùng placeholder Issue URL: tất cả Issue dưới đây đã có thật.

## 3. Tám nhóm và model gợi ý

| Nhóm | Nhiệm vụ và đầu ra | Runtime / model ưu tiên | Issue | Khi chạy | Prompt đầy đủ |
|---|---|---|---|---|---|
| A | Crosswalk quyết định → code → QA; phương án xử lý PR/Issue cũ | Codex / GPT-6.2 Sol, mặc định | [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24), liên hệ #5/#6/#7/#8/#10/#13/#16 | Ngay sau receipt | [A — Governance](../../ai/tasks/prototype-overhaul-20261129/A-GOVERNANCE.md) |
| B | Delta nội dung/ảnh/bản dịch; copy ứng viên và câu hỏi nguồn còn thiếu | Gemini Apps / Gemini 4 Neon | [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24) | Song song A/D/H1 | [B — Content](../../ai/tasks/prototype-overhaul-20261129/B-CONTENT.md) |
| C | P1 cập nhật trên R2; 5 cải tiến ưu tiên; P2 public SDD + AC Candidate | Antigravity / Gemini 4 Neon, High nếu có | [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24) | Dựa trên A/B/H; chỉ docs/design | [C — Public SDD](../../ai/tasks/prototype-overhaul-20261129/C-PUBLIC-SDD.md) |
| D | CMS W1, contract chung, shell/store; sau đó tích hợp có kiểm soát | Codex Cloud / GPT-6.2 Astra, High | [#25](https://github.com/Kenbinhoainam/WebMinhDuc/issues/25) | W1 trước E/F/G; quay lại tích hợp sau đó | [D — Core](../../ai/tasks/prototype-overhaul-20261129/D-CMS-CORE.md) |
| E | CMS biên tập, publish, Media và bản dịch; adapter public content | Claude Code / Claude Sonnet 5.5, Medium | [#26](https://github.com/Kenbinhoainam/WebMinhDuc/issues/26) | Sau D contract | [E — Editorial](../../ai/tasks/prototype-overhaul-20261129/E-CMS-EDITORIAL.md) |
| F | CMS việc làm, tuyển sinh, F01–F06 và hàng đợi hồ sơ | Codex / GPT-6.2 Sol; High cho luồng trạng thái khó | [#27](https://github.com/Kenbinhoainam/WebMinhDuc/issues/27) | Sau D contract; cùng E/G | [F — Jobs & leads](../../ai/tasks/prototype-overhaul-20261129/F-CMS-JOBS-LEADS.md) |
| G | AI mô phỏng bốn kênh, published source/revision, chỉnh/lưu/sao chép | Antigravity / Gemini 4 Neon, Medium nếu có | [#28](https://github.com/Kenbinhoainam/WebMinhDuc/issues/28) | Sau D contract; cùng E/F bằng fixtures | [G — AI mock](../../ai/tasks/prototype-overhaul-20261129/G-CMS-AI-MOCK.md) |
| H | QA độc lập: H1 R2; H2 CMS từng đợt và bản tích hợp; evidence/demo | Claude Code / Claude Opus 5.5; High ở lượt kiểm định khó | [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24) và [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22) | Chuẩn bị sớm; kiểm cuối sau receipt D | [H — QA](../../ai/tasks/prototype-overhaul-20261129/H-INDEPENDENT-QA.md) |

Đây là phân công khuyến nghị, không phải bằng chứng tài khoản có model hoặc task đã chạy. [Model routing](MODEL-ROUTING.md) ghi nguồn chính thức, fallback và nguyên tắc kiểm soát hạn mức. Gemini Apps không mặc định có cùng bộ chọn effort với Antigravity.

A/B/C/H cùng dùng hub #24 nhưng có contract, stage receipt, worktree/branch và thư mục đầu ra riêng. D/E/F/G có Issue riêng liên kết umbrella #22; liên kết này không khẳng định đã tạo quan hệ sub-issue bằng API.

## 4. Phụ thuộc và lịch chạy

```mermaid
flowchart TD
  Start["Nhận việc và xác minh nguồn"]
  Start --> A["A · Quyết định và nguồn"]
  Start --> B["B · Nội dung"]
  Start --> D["D · CMS W1"]
  Start --> H1["H1 · QA R2"]
  A --> C["C · P1/P2 public mới"]
  B --> C
  H1 --> C
  C --> PO["PO duyệt SDD mới"]
  PO --> UI["Giao code public theo SDD"]
  D --> E["E · Nội dung CMS"]
  D --> F["F · Jobs và leads"]
  D --> G["G · AI mock"]
  E --> INT["D · Tích hợp"]
  F --> INT
  G --> INT
  INT --> H2["H2 · QA cuối"]
  H2 --> Review["MASTER trình kết quả"]
```

Không chờ toàn bộ A/B/H hoàn tất mới làm D; nguồn R2/spec đã khóa trong gói. C là luồng đặc tả public mới, **không chặn CMS đã được duyệt**. C không sửa token/component dùng chung trong app. Sau khi PO duyệt C, MASTER/D kiểm ownership và diff rồi mới giao một contract public UI riêng. Không cho public redesign và E/F sửa cùng Home/Services/Jobs/Education đồng thời.

### Điều chỉnh lịch để tiết kiệm thời gian

Kế hoạch CMS trước đây đặt W3 sau W2. Gói này cho phép **phát triển module AI của G cùng E/F**, nhưng chỉ sau contract W1 có fixtures và published snapshot API ổn định. Đây là điều chỉnh trình tự kỹ thuật, không thay scope/AC. AC08–10/15 end-to-end vẫn chờ store/editor thật được tích hợp. Nếu contract chưa đủ, G chờ; không tự xây store thứ hai.

### Mốc tương đối để điều phối

| Mốc | Kết quả cần có | Owner |
|---|---|---|
| T0 | Receipt thật: runtime/model, quyền, SHA, branch, owned paths, ước lượng | Từng executor; MASTER tổng hợp |
| Checkpoint đầu mỗi nhóm | Công việc khả thi, blocker, phần sắp bàn giao; không chờ hết một nhiệm vụ dài mới báo | A/B/D/H1 |
| Sau W1 | Remote SHA + contract/version + fixtures + build/hydration + integration requests | D |
| Sau delta B/H liên quan | P1 cập nhật, 5 đề xuất và P2 Candidate đủ để PO duyệt từng mục | C |
| Sau E/F/G | PR từng module, AC/test thật, checkpoint; giữ feature branch độc lập | E/F/G |
| Sau tích hợp | Một source SHA cuối, H2 kiểm độc lập và lỗi trả đúng owner | D + H |
| Trước review khách hàng | Preview được phép + source mapping + kịch bản demo + giới hạn đã biết | D/H/MASTER + PO |

T0 chưa có vì chưa có receipt thực thi. Ước lượng CMS cũ 4–6 ngày làm việc là giả định kế hoạch; không biến thành cam kết mới hoặc tự coi mốc 24/11 còn hiệu lực. Báo lại dự báo sau W1. Không hứa ngày hoàn tất public redesign khi SDD delta chưa được duyệt.

## 5. Ownership và rào chống xung đột

| Owner | Được ghi | Tệp chung hoặc phạm vi phải nhờ D/MASTER |
|---|---|---|
| MASTER | Index, STATE-AND-DECISIONS, model routing và prompt của gói | Nhận delta các nhóm, không để nhiều writer sửa sổ chung |
| A/B/C/H | `results/A-governance/`, `B-content/`, `C-design/`, `H-qa/` dưới thư mục kế hoạch này | App, spec approved, index/ledger chung |
| D | `src/cms-demo-store.ts`, `src/demo-submissions.ts`, `App.tsx`, `AdminDemo.tsx`, `admin-demo.css`, `Header.tsx`, SEO/runtime/shared types, shell/overview/guard; shared catalogs, package/lockfile khi có lý do | Public redesign mới chưa duyệt; module E/F/G đang có writer |
| E | Content/Media/Translation/Preview panels và CSS riêng; EditorialPages/Home/HomeEditorial/ServiceShowcase/ServicesPages/cards theo receipt | Store/router/SEO/catalog dùng chung gửi request D |
| F | Jobs/Leads panels và CSS riêng; JobsPages/CareersSections/Education/admin-demo-data theo receipt | Store/demo-submissions/router/catalog dùng chung gửi request D |
| G | AiPanel/CSS riêng và `src/cms-demo-ai.ts` | Store/content/route/catalog dùng chung gửi request D |

Trước E/F/G, D lập danh sách allowed paths cụ thể, tên panel/export và tests riêng từng nhóm. Không dùng wildcard `src/**` cho mọi nhóm. Tệp generated locale chỉ D sinh lại ở checkpoint tích hợp; E/F/G bàn giao key/text đề xuất riêng. Không tự sửa seed để giả lập Published. D xác minh cả các đường public search/metadata/receipt trước khi tích hợp.

## 6. Phần PO cần xử lý ngắn gọn

| Việc cần PO | Đề xuất chuẩn bị sẵn | Thời điểm |
|---|---|---|
| Bổ sung mong muốn mới cho public prototype nếu có | Kế thừa R2, ưu tiên hành trình B2B/B2C và 5 cải tiến có bằng chứng. C sẽ trình từng SDD cụ thể; không yêu cầu anh chọn lại mọi DEC-UI cũ | Có thể bổ sung tại MASTER trong lúc A/B/H/D chạy |
| Chốt nội dung còn thiếu có ảnh hưởng | B lập một bảng ngắn, có nguồn/thiếu gì/phương án dùng tạm. PO chốt trực tiếp hoặc chỉ định người xác nhận; không yêu cầu gửi lại toàn bộ tài liệu | Sau B; chưa cần đoán danh sách thiếu |
| Xác nhận mục tiêu, người xem và thời điểm review | Phân biệt duyệt thiết kế với demo tương tác public + CMS; ngày/giờ chỉ chốt theo checkpoint thực tế. Quyền publish/audience trình khi có bản cụ thể | Trước gửi preview/đặt lịch |

Không cần PO duyệt lại CMS-P01–P06, tám lựa chọn đã duyệt, stack hoặc Discovery. Thương mại đã chốt giữ trong kênh riêng tư; không sao chép vào repo này. Production architecture/contract/ops còn thiếu có backlog riêng, không chặn mock prototype.

**Hai lần quyết định lớn tiếp theo:** (1) duyệt từng đặc tả public mới của C; (2) xem kết quả/QA và duyệt release cụ thể nếu muốn xuất bản. Sửa lỗi trong AC đã duyệt do AI tự xử lý.

## 7. Chuẩn bàn giao và điều phối một đầu mối

Mỗi nhóm báo cùng cấu trúc:

```text
Group/Issue:
Actual runtime/model:
Input spec SHA / code base / stage-start SHA:
Branch / remote HEAD / PR:
Owned paths / changed files:
Done / remaining:
Tests actually run (command, exit, evidence):
AC: PASS / FAIL / BLOCKED / NOT_RUN:
Open blockers / integration requests:
Next action / next owner:
Preview URL + deployment/revision/source SHA/audience, nếu có thật:
```

Không gửi thông tin riêng tư vào Issues, evidence hoặc fixture. Khi đổi AI trong cùng task: writer cũ commit/push + checkpoint và nhả quyền; writer mới kiểm remote SHA/ancestry/scope rồi ghi receipt nhận. Không để hai writer cùng file; không cần chạy một pilot lớn chỉ để đổi công cụ trong một việc đã đủ contract.

Các nhóm dùng `Refs #...`, không dùng từ khóa tự đóng umbrella. MASTER tổng hợp tại hub và trong chat. Chưa có hosted preview hay execution receipt mới trong gói này; không được mô tả công việc dự kiến như việc đã hoàn tất.
