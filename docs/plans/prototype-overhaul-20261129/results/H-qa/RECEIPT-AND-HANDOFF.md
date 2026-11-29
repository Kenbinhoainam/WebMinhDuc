# RECEIPT-AND-HANDOFF — Nhóm H (QA độc lập, Demo & Hồ sơ nghiệm thu) · Chặng H1

## 1. Stage Receipt & Xác minh môi trường (T0 → H1 Complete)

| Trường xác minh | Giá trị thực tế |
|---|---|
| **Nhóm / Issues liên kết** | **Nhóm H — Independent QA** · Hub: [#24](https://github.com/Kenbinhoainam/WebMinhDuc/issues/24) · CMS Umbrella: [#22](https://github.com/Kenbinhoainam/WebMinhDuc/issues/22) (`Refs #24`, `Refs #22` — không tự đóng umbrella) |
| **Chặng hoàn thành trong bàn giao này** | **`H1_COMPLETE` + `H1.5_ROUND2_READY_FOR_IMPLEMENTATION_PLANNING` + `H2_ROUND2_PASS` → `CMS_BASELINE_READY_FOR_FLAGSHIP_IMPLEMENTATION`** (`16/16 AC PASS` · `30/30` subcase `PASS` · `5/5 DEMO PASS` · `FND-H2-01` & `FND-H2-02` `RESOLVED_VERIFIED` · `0` Blocking/Major/H2 Minor trên `7c02dbb4a60d8b1557a82680e183cdb52b43526f`) |
| **Host / Runtime / Model thực tế** | **Antigravity remote Linux VM** (`Ubuntu 24.04.5 LTS x86_64`, Node `v22.23.5`, npm `12.2.2`, Python `3.12.16`, `Playwright 1.65.2`, `Google Chrome 158.0.8127.36` headless) · Model thực chạy trong phiên Antigravity hiện tại *(ghi trung thực: không phải phiên CLI Claude Code riêng)* |
| **Code base đã pin & build/test (Worktree riêng, không sửa code)** | **H1 (R2):** PR [#19](https://github.com/Kenbinhoainam/WebMinhDuc/pull/19) @ `0bee09bfabafe5e6119906c05156f377eaa70133` (`/home/antigravity/qa-r2`, `0` dirty) · **H2 Round 1:** PR [#39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) @ `9454e86c3d9d81d2dbfa0a0261ae5010fd335dfa` · **H2 Round 2 (Final):** PR [#39](https://github.com/Kenbinhoainam/WebMinhDuc/pull/39) Code SHA `7c02dbb4a60d8b1557a82680e183cdb52b43526f` (remote HEAD `555dc6184a8632aae49e881c04378362e5e78f2b`, `/home/antigravity/qa-h2`, `0` dirty) |
| **Docs package stage-start SHA (Base của nhánh báo cáo H)** | PR [#29](https://github.com/Kenbinhoainam/WebMinhDuc/pull/29) (`docs/prototype-overhaul-pack-20261129`) @ `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` (parent PR `#23` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af`) |
| **Các nguồn đặc tả & quản trị đã đọc cố định** | P1 Audit PR `#15` @ `0185c3face87833d456165ea9c6e4ec5b3b0f11c` · P2 Candidate PR `#18` @ `89713bb25de5613983184193bf2782299ec870d2` · CMS Spec v1.0.1 PR `#20` @ `1ae65b1daad8471576551fa461e997f696bf4cbb` · CMS Master Review PR `#21` @ `3974b2d3a65b358ebb8616d522a713419578c281` · CMS Approval & Plan PR `#23` @ `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` · **Nhóm C PR `#37` Round 2 @ `dae729523003654cc00b52e96f0cb33af70ece9e`** · **Nhóm D H2 Retest Handoff @ `555dc6184a8632aae49e881c04378362e5e78f2b` (Issue `#25`)** |
| **Nhánh xuất bản báo cáo H & Base PR** | `docs/h-qa-r2-baseline-20261129` → base `docs/prototype-overhaul-pack-20261129` (Draft PR [#33](https://github.com/Kenbinhoainam/WebMinhDuc/pull/33)) |
| **Owned paths được phép ghi** | Duy nhất `docs/plans/prototype-overhaul-20261129/results/H-qa/**` (`0` tệp ngoài phạm vi, `0` đụng chạm `src/`, `tests/`, `package.json` hay sổ chung của MASTER) |

---

## 2. Lệnh kiểm thử thực chạy & Exit Code trên `0bee09bfabafe5e6119906c05156f377eaa70133`

| Nhóm lệnh | Lệnh thực thi tại `/home/antigravity/qa-r2` | Exit | Kết quả & Tệp bằng chứng |
|---|---|---|---|
| Cài đặt & kiểm tra tĩnh | `npm ci` · `npx tsc --noEmit` · `node scripts/generate-locales.mjs --check` | `0` | Pass sạch, đồng bộ 5 ngôn ngữ không lệch catalog |
| Build + SSR Prerender | `npm run build` *(không chạy `pages:prepare`)* | `0` | Client + `.ssr/entry-server.js` + prerender 5 locale thành công (`evidence/logs/r2-build.log`) |
| 11 npm test/audit scripts | `npm run test`, `test:seo`, `test:hydration`, `test:sprint`, `test:review`, `test:catalog`, `test:flagship`, `test:sitemap`, `test:header`, `test:reference`, `audit:i18n` | `0` (`11/11`) | Toàn bộ Pass (`evidence/logs/r2-automated-suites-summary.txt`) |
| 10 Node suite bổ trợ | `node tests/{about-anchors,support-tools,home-b2b,business-info,favicon,pages-paths,s2-b2b-flows,s2-b2c,v14-forms-demo,s2-w2-extra-flows}.mjs` | `0` (`10/10`) | Toàn bộ Pass (`evidence/logs/r2-automated-suites-summary.txt`) |
| Suite trình duyệt sẵn có | `S2_BASE_URL=http://127.0.0.1:4199/WebMinhDuc python3 tests/s2-chromium-e2e.py` | `0` | `142/142` responsive, `50/50` locale, `0` lỗi trang/HTTP (`evidence/logs/r2-s2-chromium-e2e.log`) |
| Bộ kiểm độc lập mới của H1 | `python3 h1_qa.py` + kiểm bổ sung `h1-supplement` trên `Google Chrome 158.0.8127.36` | `0` | Kiểm trực tiếp Hero/chapters/scroll-threshold/end-card, counter, partners/pause, `/education` nav, `/admin-demo`, `/contact`, `/events`, `SupportTools`, font/HR2B/media, bảng dịch vụ, i18n động 5 ngôn ngữ, hành trình B2B (`F01`/`F02`), B2C (`F03` duplicate + `F04` + `F05` + `F06`) ở `1440×900` & `390×844` + soát mắt 34 ảnh `.webp` (`evidence/logs/h1-playwright-results.json`, `evidence/logs/h1-supplement.json`, `evidence/screenshots/`) |

---

## 3. Tóm tắt kết quả bàn giao trong thư mục `results/H-qa/`

1. **[`R2-BASELINE-QA.md`](R2-BASELINE-QA.md):** Tách rõ author-reported tests của PR `#19` với kết quả H1 tự chạy; đối chiếu đủ `IMP-01`..`IMP-20` từ P1; ghi nhận chi tiết hành trình **B2B** và **B2C** trên desktop & mobile.
2. **[`FINDINGS.csv`](FINDINGS.csv):** 7 mục phát hiện thực chứng (`1 MAJOR`, `6 MINOR`), gắn SHA nguồn `0bee09b`, bước tái hiện và owner nhận xử lý:
   - **`FND-H1-01` (`MAJOR` — gửi Nhóm F & D cho W2B / `AC-CMS-11`):** Số điện thoại mẫu `'000-000-0103'` của bản ghi seed `MD-003` (được trích dẫn nguyên văn trong bước 1 của `AC-CMS-11`) bị `validDemoPhone` từ chối trên form công khai `F03`; trong khi nộp 2 đơn hợp lệ kiểu `0900 000 103` & `0900.000.103` kích hoạt cảnh báo trùng chuẩn hóa hoạt động đúng. Cần đổi SĐT seed `MD-001..006` sang đầu số hợp lệ mẫu (ví dụ `0900-000-103`) hoặc đồng bộ validator trước khi chạy nghiệm thu H2.
   - **`FND-H1-02` (`MINOR` — gửi Nhóm C / PO):** Màn kết Hero tắt badge trắng của logo Header trên nền kính biến thiên độ sáng, và hover submenu `Dịch vụ` ở màn kết đè lên `.hero-finish-logo` (không che slogan/CTA).
   - **`FND-H1-03` (`MINOR` — gửi Nhóm B & C):** Thẻ địa điểm bên trong Google Maps embed ở `/contact` vẫn hiện tên cũ `Cty TNHH MD668 VINA` và ảnh masthead góc phải `/contact` cắt mép trên bảng hiệu (trong khi `/about-us` đã hiển thị đủ bảng hiệu).
   - **`FND-H1-04`..`07` (`MINOR`):** Dấu địa danh tiếng Việt trong chuỗi EN ban lãnh đạo (`Hải Phòng`/`Hải Dương`); các mục đề xuất thiết kế chưa duyệt lưu ý cho C (`IMP-16`, `IMP-18` trang chi tiết, 2 rule transition `260ms`/`160ms`); nợ kỹ thuật `NotFound` `PageHero`, `media-manifest.json` và `s2-chromium-e2e.py:89` (`input[name='headcount']`); lưu ý khoảng trống nút nổi `SupportTools` trên `/admin-demo` mobile cho `AC-CMS-14`.
3. **[`CMS-AC-MATRIX.csv`](CMS-AC-MATRIX.csv):** Đủ **16/16 AC (`30` subcase rows)** từ `AC-CMS-01` đến `AC-CMS-16`, giữ nguyên trạng thái trung thực **`NOT_RUN`** tại H1 vì chưa có bản tích hợp CMS cuối.
4. **[`PUBLIC-SDD-REVIEW.md`](PUBLIC-SDD-REVIEW.md):** Chuyển giao bằng chứng H1 cho Nhóm C và khóa sẵn 7 tiêu chí kiểm định (`SDD-CHK-01`..`07`) cho chặng H1.5 (hiện `NOT_RUN` do chưa có PR từ Nhóm C).
5. **[`DEMO-RUNBOOK.md`](DEMO-RUNBOOK.md):** Kịch bản nối hành trình B2B/B2C với 5 kịch bản `DEMO-01`..`DEMO-05`, quy tắc Reset bắt buộc sau `DEMO-03`, cùng checklist 8 bước kiểm Preview nội bộ (hiện Preview ở trạng thái `BLOCKED_NO_CMS_PREVIEW_RECEIPT`).
6. **[`evidence/`](evidence/):** 34 ảnh chụp `.webp` dùng dữ liệu demo sạch và 6 tệp log/JSON kiểm chứng.

---

## 4. Trạng thái AC, Blocker & Hành động tiếp theo

- **`CMS-AC-01` → `CMS-AC-16`:** `0 PASS` / `0 FAIL` / `0 BLOCKED` / **`16 NOT_RUN` (`30/30` dòng subcase)** — đúng quy tắc không biến phê duyệt đặc tả hay kiểm thử nền R2 thành Pass của CMS.
- **Open blockers theo chặng tiếp theo (không chặn bàn giao H1):**
  1. **`H1.5` (`PUBLIC-SDD-REVIEW.md`):** Chờ Nhóm C đẩy 5 SPEC/AC Candidate vào `results/C-design/` để H phản biện kỹ thuật trước khi MASTER trình PO.
  2. **`H2` (Kiểm CMS từng đợt & bản tích hợp cuối):** Nhóm D vừa mở Draft PR `#32` (W1); H2 chờ các module E/F/G và **một Integration SHA cố định** từ D (kèm xử lý `FND-H1-01`) để chạy trọn bộ 16 AC và ma trận `AC-CMS-14` (`7` kích thước + `200%` zoom + `reduced-motion`).
  3. **Preview & Thiết bị thật:** Chưa có Preview Receipt mới cho R2/CMS (`BLOCKED_NO_CMS_PREVIEW_RECEIPT`); kiểm thử thiết bị iOS/Android vật lý và screen reader âm thanh thật vẫn là giới hạn môi trường cần ghi nhận minh bạch trước khi release chính thức.
- **Next owners:**
  - **Nhóm C:** Nhận `R2-BASELINE-QA.md`, `FINDINGS.csv` (`FND-H1-02`, `03`, `05`) và `PUBLIC-SDD-REVIEW.md` để chốt P1 Delta & 5 SDD Candidate.
  - **Nhóm F & D:** Nhận `FND-H1-01`, `FND-H1-06`, `FND-H1-07` để xử lý ngay trong W2B / W4 trước khi bàn giao SHA tích hợp cho H2.
  - **MASTER:** Ghi nhận hoàn tất chặng **H1** tại Issue `#24`.
