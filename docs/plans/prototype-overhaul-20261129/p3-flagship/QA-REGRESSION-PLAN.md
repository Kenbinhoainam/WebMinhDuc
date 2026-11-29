# Kế hoạch QA độc lập và hồi quy CMS

**Trạng thái P3** Public implementation **25/25 NOT_RUN**. H2 lượt đầu 15/16 AC, 29/30 subcase. H2 Round 2 độc lập **16/16 AC, 30/30 subcase, 5/5 demo, 0 finding H2 mở** trên `7c02dbb4a60d8b1557a82680e183cdb52b43526f`. UI-07 kiểm độc lập Public sau Wave W3 và dùng kết quả H làm đường chuẩn hồi quy. [H2 report cuối](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md) · [H2 matrix cuối](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/CMS-AC-MATRIX.csv) · [CI D retest](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46245244759/job/141290818287)

## Chuẩn chạy và bằng chứng

1. Lưu provenance: full code SHA/tree, remote integration ref, Stage-start, branch/PR, `git status --short`, Node/npm/Python/browser và artifact/source mapping. Lấy mốc trước từ CMS baseline sau H2 theo Wave W0. Lấy mốc sau từ SHA UI-06 giao. Dùng hai checkout/build riêng, cùng fixture data, viewport, CPU/network profile, phiên fresh; chạy lại đúng ca nếu đổi toolchain và ghi khác biệt.
2. Dùng `npm ci`, `node scripts/generate-locales.mjs --check`, `npm run build`. Giữ SHA source trong evidence, kiểm output prerender và kiểm tra UI qua preview loopback của bài test theo cấu hình repo (URL có base path tương ứng). Dùng `S2_BASE_URL` theo runner H/D cho Python. Lưu exit code riêng từng lệnh. [Cấu hình package ở candidate](https://github.com/Kenbinhoainam/WebMinhDuc/blob/7c02dbb4a60d8b1557a82680e183cdb52b43526f/package.json) · [H2 runbook và lệnh](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/H2-CMS-INTEGRATION-QA.md)
3. Lưu 1 dòng mỗi AC/subcase gồm id, exact SHA, route+locale, viewport/browser, precondition, action, expected, actual, exit/status, evidence link và finding nếu có. Với ảnh A/B, khóa viewport/scroll/state và ghép trước/sau theo trường hợp. DOM+ảnh đo geometry, trace focus/ARIA, network log cho media/runtime, test-prerender và SEO. Chỉ dữ liệu DEMO, lọc PII/logs/ảnh trước khi push.
4. Phân loại `PASS`, `FAIL`, `BLOCKED`, `NOT_RUN`. Report theo AC; chỉ PASS AC khi các ca bắt buộc đều PASS. `BLOCKING` cho mất hành trình, dữ liệu, publication hoặc noindex; `MAJOR` cho AC không đạt, luồng bàn phím, responsive hoặc locale nghiêm trọng; `MINOR` cho vấn đề hạn chế. Severity và AC status được ghi riêng. PASS của H, D, tác giả Public và UI-07 ghi ở bốn nguồn khác nhau. Tình huống vượt AC đưa change request theo scorecard.

## Test matrix

| Diện kiểm | Lệnh/probe | Phán định và vật chứng |
|---|---|---|
| Public / 25 AC | Từng route, viewport, locale, trạng thái và thao tác trong [ma trận traceability](SPEC-AC-TRACEABILITY.csv) | Expected của reviewed snapshot là oracle. Kèm evidence cho mọi ca bắt buộc. |
| Header/Hero/motion | `npm run test:header`, `npm run test:hero`, `npm run test:motion`, browser replay, submenu rect, media failure, reduced motion | Playing/ended/hidden tab/replay, safe-zone, no overlap/fold, drawer+Escape, no focus loss/hide. |
| Form & conversions | `npm run test:sprint`, `node tests/s2-b2b-flows.mjs`, `node tests/v14-forms-demo.mjs`, browser end-to-end | B2B listing modal→detail inline→ADMIN queue; F02 + F03/F04 route/open-closed; F06 3 entry × 3 viewport × 5 locale (45 ca) cùng F05 draft recovery, invalid/valid files, 0 submit khi chặn. |
| CMS state/editorial | `node tests/cms-w1-store.mjs`, `node tests/cms-editorial.mjs`, H2 cases 01–04/06/07/12/14 | Guard 3 nhánh, slug/published revision, draft cách ly, home/service/news+search, default media metadata độc lập instance, fallback VI rõ, approved JA cập nhật, hard reload/Reset. |
| CMS jobs/leads | `node tests/cms-jobs-leads.mjs`, `npm test`, H2 cases 05/11/15 | IDs và URL ổn định, stale close khi submit, queue/session, UTF-8 BOM + CRLF + active filters; F01 quantity trống/0/50, hai ca MD-003. |
| CMS mock AI | `node tests/cms-ai.mjs`, H2 cases 08–10 | Draft-only bị chặn; 4 kênh trên published, revision/sourceRef đúng khi publish lại, website mở Editor draft, social bank và clipboard lỗi, 0 external submit. |
| Runtime / support | `npm run test:hydration`, `npm run test:seo`, `npm run test:sitemap`, `npm run test:review`, `npm run test:catalog`, `npm run audit:i18n` | 26 hydration cases theo mốc H2, ADMIN lang/title/noindex/return/reset, paths/aliases/404, Header search published, title suffix đúng một lần, HTML/lang/noindex/preload locale. |
| Browser tích hợp | `S2_BASE_URL=... python3 tests/cms-integration-chromium.py`, `S2_BASE_URL=... python3 tests/s2-chromium-e2e.py` + AC cases browser | 5 demo tương đương H2 với Reset giữa lượt, 142 responsive & 50 locale checks như mốc D; số thực tế kèm log, giữ 0 overflow/lỗi bất ngờ. |
| Media & layouts | `npm run test:flagship`, `npm run test:reference`, `node tests/media.mjs`, `node tests/image-fallback.mjs`, grep trước/sau, request trace | Masthead thật và crop, ảnh lỗi giữ khung, whitelist Picker 21+4 và 0 HR2B, 0 request HR2B, manifest variants giữ ổn định. |

MD-003 cần hai case độc lập: adapter/fixture literal ghi đúng format harness và kết quả, F03 công khai nhập số hợp lệ đã chuẩn hóa đúng duplicate modal; giá trị literal không hợp lệ bị validation chặn, không làm yếu validator. Dùng 5 demo trong [Demo runbook](https://github.com/Kenbinhoainam/WebMinhDuc/blob/69c58081b2856c6d2ab99584747bf50756bc2452/docs/plans/prototype-overhaul-20261129/results/H-qa/DEMO-RUNBOOK.md), và đủ 30 subcase từ ma trận H thay vì chỉ chạy smoke. Buộc chạy lại AC16-1 và AC04-1 sau Public tích hợp vì Header/locale/SEO là bề mặt thay đổi.

### Ma trận thao tác và môi trường

- 320×740, 390×844 mobile, 768×1024 và 1024×768 tablet, 1280×800 và 1440×900 desktop, 1920×1080 wide; zoom thực 200% ở ca yêu cầu và quét overflow, landmark, headings, focus, Escape, aria/live và contrast. Giữ desktop pointer và mobile touch riêng.
- Cả vi, en, zh-Hans (route `zh` theo runtime), ko, ja; ba bước publish/cross-locale/fallback với fresh session khi cần; kiểm back/forward, query và hash. Kiểm hình ảnh reduced-motion và viewport pause.
- Headless Chromium đã có bằng chứng D/H. Browser/thiết bị bổ sung và công nghệ hỗ trợ ghi đúng những gì thực chạy; physical iOS/Android, Safari thật, screen reader và CWV thực địa còn chưa kiểm ở P3. Thiếu capability ghi từng ca và lý do.

**Cổng bàn giao Public.** Reviewer chốt báo cáo 25 AC và hồi quy CMS, xác minh exact candidate mới nhất và có retest cho mọi fix. BLOCKED/NOT_RUN của một AC bắt buộc cần hiện rõ trước khi gọi đạt; mọi exception cần record có thẩm quyền. Preview/rollout là cổng riêng.

## Cổng Preview-First & Release/Rollback Gate (PO Decision — 29/11/2026)

- **Bắt buộc có Preview Evidence cho mọi thay đổi ứng dụng:** Mỗi candidate tích hợp đạt CI gate phải xuất kèm `source_sha`, `artifact_sha256`, `deployment_revision`, `preview_url` (hoặc ghi rõ blocker `BLOCKED_PREVIEW_CREDENTIALS` khi chưa có cấu hình publish), kèm kiểm chứng 5 ngôn ngữ và các viewport `320/390/768/1024/1280/1440/1920`.
- **Bảo toàn không sai lệch giữa Preview và Live:** Bản phát hành Live phải trùng khớp chính xác `source_sha` và `artifact_sha256` đã được PO phê duyệt trên Preview. Nếu hosting profile yêu cầu rebuild (ví dụ khác base path/origin), bắt buộc chạy lại toàn bộ CI + hydration + SEO + browser smoke trên artifact mới và chứng minh tương đương trước khi mở cổng phát hành.
- **Không tự động phát hành Live:** Release và Rollback chỉ thực hiện qua workflow kích hoạt thủ công có approval record của PO; giữ nguyên lịch sử release và artifact rollback.
