# Production Test Strategy · Candidate

Đối chiếu [public AC index](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/acceptance/acceptance-baseline.md) và [traceability index](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/traceability/traceability-index.md). AC-01–27, HD-01–14 là ID catalogue. Ca chi tiết theo bản nghiệm thu PO duyệt. Giữ prefix riêng cho AC của Sprint 1, AC-PUB, AC-CMS và production.

| Tầng | Suite đề xuất | Cổng |
|---|---|---|
| Static | Next TS strict, lint, typecheck/build, JUnit + ArchUnit, Flyway migration naming/checksum, OpenAPI syntactic/schema validation và breaking-change review, secret/SCA/SBOM scans | PR bắt buộc trong scope |
| Unit | Form schemas, locale override/fallback resolver, SEO mapping, state guards, lead normalization, trạng thái nhập máy chủ và keyboard behavior | PR |
| Integration | Spring MVC/Security, transactions trên PostgreSQL đúng major qua Testcontainers, Flyway empty và upgrade từ n-1, request idempotency race, job close/F03 submit, review/public pointer race, snapshots và rollback smoke | PR hoặc release preview theo chiều dài suite |
| Contract | Validate request/response JSON hoặc multipart qua OAS, strict optional fields, Problem Details, build TS client, check field drift, version boundaries, synthetic provider fixtures | PR |
| E2E | Playwright cho public + CMS cùng build + DB, content publish, lead F01–F06, filters/closed jobs, CMS session, attachments/quarantine, dedupe/export/readback, 5 locale/SEO, no-store và admin privacy | Staging preview trước PO |
| Vận hành | Migrate + restore DB/media theo restore point, xác minh audit/caches/redirect/schedulers, chạy deploy/rollback dry run, smoke prod được phép | Trước release |
| Nghiệm thu độc lập | Kiểm bằng thiết bị thật, keyboard, screen reader, motion/zoom, happy/negative/empty cases, network fail, quản trị viên vận hành theo runbook | UAT trên exact SHA và artifact |

## Bản đồ nghiệm thu production

| Acceptance reference | Test intent candidate và bằng chứng |
|---|---|
| AC-01–04 | Crawl route và link 7/14, desktop/tablet/mobile/wide, 404/redirect và CTA, năm locale, giữ đúng entity và fallback VI. Screenshot + report cho route, locale và viewport |
| AC-05–06 | Filter tổ hợp, phân trang, URL query/back site. Tin chỉ khớp khi một phương án tuyển thỏa đồng thời toàn bộ bộ lọc, có ca phản chứng các tiêu chí nằm ở hai phương án. Thử tin đóng/hết hạn và F03 gửi trực tiếp sau khi tin đóng. Log ID tổng hợp + DB assertion |
| AC-07–09 | Bảng schema từng F01–F06, positive/negative, dữ liệu đúng queue/source. Cùng idempotency key + payload chỉ một record, khác payload bị từ chối, lỗi server không trả receipt thành công |
| AC-10–11 | ADMIN VI, revision/review/publish/preview, điều hướng khi unsaved, field changes audit, chuyển trạng thái/phân công có history và lý do theo policy |
| AC-12–14 | Phone normalized + cùng job tạo duplicate group, khác job độc lập. Race submit/merge/export, blocked manual/daily, 6 tabs, notification và manual retry, tránh ghi lặp khi response Sheets bị mất |
| AC-15–16 | Ma trận file sai kiểu/nội dung/quá hạn mức, quarantine, scan fail, access denied, backup expiry. CSRF/CORS, revoke/MFA, preview data leak và assert logs without PII |
| AC-17–19 | HTTP status, canonical/hreflang thật, sitemap, JobPosting trên dữ liệu đủ điều kiện, Open Graph. Event chuyển đổi chỉ sau receipt, click liên hệ có event riêng, payload không PII. Lab cold/warm và số liệu thực tế nếu có consent/phạm vi |
| AC-20–24 | Finding severity và evidence fix, restore thành công, tái dựng từ clean clone/digest, quyền nội dung, checklist ADMIN thực hành và diễn tập handoff |
| AC-25–27 | Chỉ mở test theo use case mở rộng được duyệt. Ghi Pending Scope đến khi có quyết định |
| HD-01–14 | Release manifest + rollback, API/docs, backup/restore và operational access trên kênh phù hợp, quyết định scope, training evidence và traceability report |

AC-PUB-01..25 và AC-CMS-01..16 được map qua [Migration Matrix](PROTOTYPE-MIGRATION-MATRIX.md). D-01..09 giữ scope demo. H2 PASS không chuyển sang trạng thái production PASS. Các ca production nêu ở đây ở trạng thái `NOT_RUN` đến khi có release candidate thực thi.

## Ma trận QA đề xuất

| Chiều kiểm | Mẫu candidate |
|---|---|
| Viewport và thiết bị | 320/390 px, tablet 768/1024 px cả hai chiều, desktop 1280/1440 px và wide 1920 px. Thêm mỗi breakpoint ±1 px theo CSS. Smoke thiết bị iOS Safari, Android Chrome, iPadOS và desktop Chromium/Firefox/Safari/Edge theo selection UAT |
| Khả năng tiếp cận | WCAG 2.2 AA đề xuất. Axe + kiểm thủ công focus ring/trap/Escape/skip links, screen reader (NVDA hoặc VoiceOver), zoom 200%, reflow 320 px, color contrast và prefers-reduced-motion |
| Hiệu năng | PO chốt PERF-01, traffic profile, baseline asset/network và SLA. Candidate Core Web Vitals p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. Trước đủ real-user data, dùng lab với điều kiện ghi rõ để bắt regression |
| Locale và input | VI/EN/zh-Hans/KO/JA theo canonical code đã duyệt, Unicode & lỗi dài, dấu tiếng Việt, IME, bàn phím/form trên mobile, title/description và nội dung fallback |
| Trạng thái vận hành | Synthetic data preview, external sandbox hoặc fake adapter, backup/restore bị ngắt, failed migration, idempotent retry, expiry, email chậm, private file scanning |

Mỗi evidence ghi test ID, anchor requirement, source SHA, artifact digest, deploy revision, OS/browser/viewport/locale, state fixture, expected/actual, reviewer và timestamp. Ghi PASS/FAIL/BLOCKED/NOT_RUN. Release blocker gồm sai quyền, rò PII, mất hoặc ghi trùng dữ liệu, không restore được, lỗi hành trình bắt buộc và failure ngoài tolerance PO duyệt.

Nguồn tiêu chuẩn [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Web Vitals](https://web.dev/articles/vitals).
