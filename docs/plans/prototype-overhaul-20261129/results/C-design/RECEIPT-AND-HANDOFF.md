# RECEIPT AND HANDOFF — Group C (P1 Delta Review & P2 Public SDD Candidate)

## 1. Biên nhận thực thi (Execution Receipt)

| Mục | Giá trị xác minh thực tế |
|---|---|
| **Group / Issue** | Group C — P1 Delta Review & P2 Public SDD Candidate · `Refs #24` (Hub toàn dự án: [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24); CMS umbrella liên quan: [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22)) |
| **Actual runtime / host / model** | **Antigravity remote Linux VM** (`Ubuntu 24.04 x86_64`, workspace `/home/antigravity/Kenbinhoainam/WebMinhDuc`, GitHub CLI kết nối qua Antigravity plugin proxy). **Lưu ý minh bạch về model:** Nhãn model picker cụ thể không được expose trong biến môi trường runtime — không tự khẳng định phiên chạy là `Gemini 4 Neon High` theo gợi ý của `MODEL-ROUTING.md`. |
| **Repo & Quyền ghi** | `https://github.com/Kenbinhoainam/WebMinhDuc` (**PUBLIC** — giữ nguyên giới hạn không đưa PII, secret, tài liệu khách hàng hạn chế, không merge `prototype`/`gh-pages`, không chạy `pages:prepare`). |
| **Docs package base / Stage-start SHA** | PR [#29](https://github.com/Kenbinhoainam/WebMinhDuc/pull/29) (`docs/prototype-overhaul-pack-20261129`) @ `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` (parent PR `#23` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`) |
| **Code base R2 đối chiếu** | PR [#19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19) (`feat/mdv2-r2-flagship-redesign`) @ `0bee09bfabafe5e6119906c05156f377eaa70133` (ancestor PR `#12` @ `848458ea60900ceebaa8f131550cbf8d2417f1bc`) |
| **Nguồn đặc tả & đầu vào đã đọc (Pinned SHAs)** | • Gói MASTER PR `#29` @ `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` (`README.md`, `STATE-AND-DECISIONS.md`, `MODEL-ROUTING.md`, `C-PUBLIC-SDD.md`)<br>• Governance/Relay PR `#11` @ `31b94f4f6997433d668c221913b3ba619a317330` (`GEMINI.md`, `github-operations-policy.md`, `source-of-truth.md`, `TASK-CONTRACT.md`) + `AGENTS.md`<br>• P1 Audit lịch sử PR `#15` @ `0185c3face87833d456165ea9c6e4ec5b3b0f11c`<br>• P2 Candidate lịch sử PR `#18` @ `89713bb25de5613983184193bf2782299ec870d2`<br>• CMS Approved Spec v1.0.1 PR `#20` @ `1ae65b1daad8471576551fa461e997f696bf4cbb`<br>• CMS PO Approval & Plan PR `#23` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`<br>• **Group A Crosswalk** PR `#31` @ `f0e82782f8eae228087c3c04798e6bcf93d68546`<br>• **Group B Content/Media/Locale** PR `#30` @ `ae3cf8623f95d7240a08f4f984d2328968a4f939`<br>• **Group H1 Independent QA R2** PR `#33` @ `199658f9d71b23e6989e633668ae8130bb9ee2ed` *(gồm soát trực quan 18 ảnh `.webp` chụp từ Chrome thực của H1)*<br>• **Group D CMS W1 Contract** PR `#32` @ `334cf974946031d405308644b3f39becf995fbda` |
| **Branch & Base PR** | `docs/c-public-sdd-overhaul-20261129` → base `docs/prototype-overhaul-pack-20261129` *(full remote HEAD SHA & link Draft PR được ghi xác thực lại trong mô tả Draft PR và báo cáo bàn giao sau khi push thành công)* |
| **Owned paths được phép ghi** | Duy nhất `docs/plans/prototype-overhaul-20261129/results/C-design/**` (`0` tệp ngoài thư mục được giao; `0` sửa đổi `src/`, `public/`, `tests/`, `package.json`, hay các tệp chung của MASTER) |
| **Trạng thái review độc lập** | **Cần review độc lập bởi Group H (`H1.5 — PUBLIC-SDD-REVIEW.md`, 7 cổng `SDD-CHK-01`–`07`).** Nhóm C đã chạy rà soát nhất quán nội bộ bằng một subagent đọc-duyệt riêng trước khi push, nhưng **KHÔNG** tự đánh `Review PASS` thay cho reviewer độc lập ngoài phiên. |

---

## 2. Danh mục tệp bàn giao trong `results/C-design/`

1. **[`P1-DELTA-REVIEW.md`](P1-DELTA-REVIEW.md):** Đối chiếu đủ 20 finding P1 (`IMP-01`–`IMP-20`), `DEC-UI-01`–`10`, 7 finding H1 (`FND-H1-01`–`07`), 16 content delta Group B (`DLT-01`–`16`) trên R2 `0bee09bf`; bảng phân giải **8 điểm khác biệt giữa các nguồn** (`D-01`–`D-08`) có phép kiểm cụ thể; bảng chấm điểm ước lượng chọn **Top 5 cải tiến đáng làm nhất**; và backlog ngoài Top 5. Không sử dụng điểm `66.5/100` hay số `524/617/116` lịch sử làm kết quả hiện tại.
2. **[`P2-PUBLIC-SDD-CANDIDATE.md`](P2-PUBLIC-SDD-CANDIDATE.md):** Đặc tả chi tiết 5 SPEC Candidate (`SPEC-PUB-01` → `SPEC-PUB-05`) phủ đủ 5 template đại diện (`/` Trang chủ, `/services*` B2B/F01, `/jobs*` B2C/F03, `/education*` Tuyển sinh/F05–F06, `/about-us` + `/contact` + `/news` + `404` Nội dung/Tin cậy/DS), tách rõ kế thừa R2, defect fix, đề xuất thiết kế mới, rào chống xung đột tệp dùng chung với CMS D/E/F/G.
3. **[`PUBLIC-AC-CANDIDATE.md`](PUBLIC-AC-CANDIDATE.md):** **25 tiêu chí kiểm thử quan sát được (`AC-PUB-01` → `AC-PUB-25`)** theo chuẩn **Màn hình → Trạng thái đầu → Thao tác → Kết quả quan sát được**, bao gồm trạng thái lỗi/rỗng/đóng, 7 mốc responsive (`320`–`1920px`), `200%` zoom, bàn phím/focus, `prefers-reduced-motion`, 5 ngôn ngữ và tương thích CMS. Toàn bộ 25 AC đang ở trạng thái trung thực **`NOT_RUN`**.
4. **[`PO-DECISIONS.md`](PO-DECISIONS.md):** Bảng **5 dòng quyết định gọn (`DEC-PUB-01` → `DEC-PUB-05`)** kèm khuyến nghị, tác động, effort ước lượng, lựa chọn thiết kế/phạm vi mở và mẫu trả lời duyệt nhanh; không mở lại CMS/Discovery/Stack.
5. **[`WIREFRAME-BOARD-PUB-01-05.svg`](WIREFRAME-BOARD-PUB-01-05.svg):** Bảng wireframe vector có chú thích so sánh trực quan R2 (`0bee09bf`) vs Candidate (`SPEC-PUB-01`–`05`) phục vụ duyệt PO & H1.5 (dữ liệu/AC chính thức nằm trong các tệp Markdown).
6. **[`RECEIPT-AND-HANDOFF.md`](RECEIPT-AND-HANDOFF.md):** Tài liệu này.

---

## 3. Giả định, Kiểm tra đã chạy & Giới hạn trung thực

### 3.1. Giả định làm việc (đã pin đầy đủ A/B/H — không phải đoán)
- **Tất cả 3 đầu vào phụ thuộc (A `f0e82782`, B `ae3cf862`, H1 `199658f9`) đều đã có trên remote và được pin đầy đủ**, nên không cần đặt giả định thiếu đầu vào về thực trạng R2 hay nội dung.
- **Giả định trình tự triển khai (sẽ do MASTER/D xác nhận sau khi PO duyệt):** Luồng CMS W1/W2 (`D/E/F/G`) chạy trước và giữ quyền sở hữu trên `Home.tsx`, `ServicesPages.tsx`, `JobsPages.tsx`, `Education.tsx`, `EditorialPages.tsx`; các SPEC công khai sau khi PO duyệt sẽ được D lập hợp đồng sở hữu tệp riêng để tránh xung đột.
- **Giả định biên tập 5 ngôn ngữ:** 5 chuỗi mới từ Group B (`COPY-CANDIDATE.md` §4.2, gồm thông báo chặn F06 đóng chương trình) là `AI_CANDIDATE_PENDING_REVIEW` — đủ dùng cho prototype/mock nhưng cần rà soát bản ngữ trước production.

### 3.2. Kiểm tra đã chạy trong phạm vi tài liệu
- **Build / App tests:** **`NOT_RUN`** — *Lý do:* Nhóm C chỉ tạo tài liệu đặc tả Candidate trong nhánh docs (`docs/plans/prototype-overhaul-20261129/results/C-design/`), không sửa bất kỳ mã nguồn ứng dụng nào; kết quả build & 21 suite + Playwright trên code nền R2 `0bee09bf` được trích dẫn nguyên trạng từ Group H1 (`199658f9`).
- **Kiểm tra tài liệu, bằng chứng & rà soát nội bộ đã chạy thực tế:**
  - Xác minh bằng `git show` trực tiếp các tệp R2 `0bee09bf` (`HomeHero.tsx`, `Header.tsx`, `Home.tsx`, `ServicesPages.tsx`, `JobsPages.tsx`, `Education.tsx`, `AboutPage.tsx`, `EditorialPages.tsx`, `sprint-navigation.css`, `hero-media.css`, `education.css`, `services-reference.css`, `masthead-photography.css`).
  - Quan sát trực quan 18 ảnh chụp WebP thực tế của R2 từ Group H1 (`H1-hero-playing-1440x900`, `H1-hero-ended-1440x900`, `H1-hero-ended-submenu-1440x900`, `H1-hero-mobile-390x844`, `H1-hero-mobile-320x740`, `H1-drawer-390x844`, `H1-counter-1440x900-default`, `H1-partners-1440x900`, `H1-services-compare-1440x900`, `H1-services-compare-390x844`, `H1-B2C-filter-1440x900`, `H1-support-jobs-390`, `H1-F06-receipt-1440x900`, `H1-about-top-1440`, `H1-about-activities-1440`, `H1-contact-1440x900`, `H1-i18n-receipt-en`, `H1-i18n-receipt-ja`) và kết xuất/soát trực quan bảng `WIREFRAME-BOARD-PUB-01-05.svg` trên Chrome headless.
  - Quét rà soát không rò rỉ PII/secret, đúng pháp nhân `Công ty TNHH Nhân lực Minh Đức Vina` (`MST 2400877085`), không sao chép `minhduccorp.com.vn`, không còn tệp ngoài owned path (`git status` & `git diff --name-only`), kiểm tính hợp lệ XML của SVG và khớp 5/5 anchor GitHub từ `PO-DECISIONS.md` sang `P2-PUBLIC-SDD-CANDIDATE.md`.
  - **Rà soát nhất quán & tính kiểm thử nội bộ trước khi push** (`subagent` độc lập đọc-duyệt đối chiếu `SDD-CHK-01`–`07` và mã R2 `0bee09bf`): đã phát hiện và sửa triệt để toàn bộ 4 lỗi BLOCKER (`B-01` chuyển chip lọc R2 `JobsPages.tsx#L263-281` về phần kế thừa; `B-02` bỏ đề xuất sửa sai `EditorialPages.tsx#L67` đã có `@i18n` `v18-news.json`; `B-03` sửa slug `MD005` sang `/jobs/ky-thuat-bao-tri-bac-ninh`; `B-04` sửa 4 mã tham chiếu `AC-CMS-05`/`07`, bổ sung AC cho `home-intro`, `publishedSeq` và `F04` `MD007`), 5 lỗi MAJOR (`M-01` đủ 7 nhóm menu trên SVG; `M-02` bỏ kẽ hở "hoặc" trong `AC-PUB-02`; `M-03` thêm trạng thái loading, lỗi `<img>` và tiêu đề dài `320px`; `M-04` thêm kiểm bảo toàn `RevealFrame` hai chiều chống nhấp nháy & chỉnh mô tả `AboutPage.tsx#L119-123`; `M-05` lập đủ bảng `DEC-UI-01`–`10` và `DLT-01`–`16`, bỏ `CNT-005` không tồn tại) và 4 mục MINOR (số dòng R2 chính xác, đủ danh sách CSS trong §6). **Lưu ý:** Rà soát nội bộ này **không** thay thế review độc lập ngoài phiên của **Group H (`H1.5 = Cần review`)**.

### 3.3. Giới hạn & Blocker hiện tại
- **Không có blocker chặn bàn giao tài liệu Group C.**
- **Giới hạn tồn tại khách quan:**
  1. `AC-PUB-01`–`AC-PUB-25` là **`NOT_RUN`** (chưa có code public redesign; chỉ triển khai sau PO duyệt).
  2. Chưa có review độc lập ngoài phiên từ Group H (**`H1.5 = Cần review`**).
  3. Chưa có số đo Lighthouse/CWV hoặc kiểm thử thiết bị iOS/Android vật lý thật (đã ghi minh bạch trong backlog C1).
  4. `Preview URL`: **`null`** (không dựng app mới hay xuất bản URL công khai trong task đặc tả).

---

## 4. Hành động tiếp theo & Chủ sở hữu (Next Actions / Owners)

| Bước tiếp theo | Chủ sở hữu | Điều kiện & Mục tiêu |
|---|---|---|
| **1. Review độc lập H1.5 (`SDD-CHK-01`–`07`)** | **Group H** | Đọc Draft PR của Group C, chấm 7 cổng `SDD-CHK-01`–`07` và cập nhật `results/H-qa/PUBLIC-SDD-REVIEW.md`. |
| **2. Chốt quyết định PO từng mục (`DEC-PUB-01`–`05`)** | **PO** (qua **MASTER**) | Xem `PO-DECISIONS.md` + `WIREFRAME-BOARD-PUB-01-05.svg` và chốt Approve / Option / Hold cho từng SPEC. |
| **3. Tiếp tục CMS W1→W2→W3 độc lập (không chờ C)** | **D / E / F / G** | Hoàn tất build/hydration W1 (`PR #32`), triển khai E/F/G theo `1ae65b1d`, đồng thời **F + D** xử lý `FND-H1-01` (`MD-003` seed vs `validDemoPhone`) và `FND-H1-06` (`headcount` trong test). |
| **4. Lập contract code Public Redesign (chỉ sau bước 2 & đồng bộ D)** | **MASTER + D** | Sau khi PO duyệt các `SPEC-PUB-*` được chọn, phân chia quyền sở hữu tệp không chồng lấn với CMS W2 rồi mới giao code. |
