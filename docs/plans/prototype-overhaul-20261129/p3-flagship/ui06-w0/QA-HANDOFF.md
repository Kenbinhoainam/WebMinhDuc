# QA handoff · chờ candidate W3

**UI-07 chưa nhận SHA.** Baseline so sánh là R2 + CMS v1.0.1, H2 test source `7c02dbb4a60d8b1557a82680e183cdb52b43526f`. Ref `24d8db82fb2331f7f1639c14121d9e4ce6246340` là source kiểm W0. Hai ref này chưa thể điền vào ô candidate W3. [Baseline](BASELINE-VERIFICATION.md) · [H2 matrix](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/CMS-AC-MATRIX.csv)

UI-06 bàn giao remote source SHA/tree sạch, integration branch, allowlist/diff, CI log, build environment, checksum chính xác artifact, version và URL. UI-07 tự fetch, so ancestry, dựng hai checkout riêng cho before/after, dùng cùng fixture demo, viewport và network/CPU. Lưu lệnh và exit code từng bước.

| Nhóm | Oracle và coverage cần ghi | Kết quả candidate |
|---|---|---|
| Public | Từng AC-PUB-01..25, route/state/locale, expected và actual theo SDD | 25 NOT_RUN |
| CMS | 16 AC, 30 subcase, 5 demo/reset; chạy lại AC16-1 và SEO AC04-1, chạy đủ AC-CMS-UX-01..14 của Option A đã duyệt | NOT_RUN |
| Responsive/a11y | 320×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080; zoom 200%, focus/Escape, contrast, giảm chuyển động, video lỗi | NOT_RUN |
| Hosting/locales | VI/EN/ZH/KO/JA, browser root, refresh/deep-link, MIME/404, hydration, canonical, noindex, layout, media transfer | NOT_RUN |
| Nội dung | Nguồn copy và quyền media, DEMO/session-only, không lộ PII trong ảnh/trace | NOT_RUN |

Mỗi finding có ID, severity, SHA, route/locale/viewport, repro, expected/actual, bằng chứng và owner. Writer đúng allowlist sửa trên commit mới. UI-07 retest ca lỗi, các ca liên quan và build/hydration trên cùng SHA trước khi đóng. Bảng kết quả và ảnh trước/sau đặt ở thư mục SOLE_EVIDENCE. UI-06 giữ source. [Trace AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv) · [Scorecard](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md) · [QA regression](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/QA-REGRESSION-PLAN.md)
