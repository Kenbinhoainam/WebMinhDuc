# QA handoff · chờ candidate W3

**UI-07 chưa nhận SHA.** Baseline so sánh là R2 + CMS v1.0.1, H2 test source `7c02dbb4a60d8b1557a82680e183cdb52b43526f`. Ref `24d8db82fb2331f7f1639c14121d9e4ce6246340` là source kiểm W0. Hai ref này chưa thể điền vào ô candidate W3. [Baseline](BASELINE-VERIFICATION.md) · [H2 matrix](https://github.com/Kenbinhoainam/WebMinhDuc/blob/4a9d266b141e4e7b7779d6059c86538f9d7c2cd5/docs/plans/prototype-overhaul-20261129/results/H-qa/CMS-AC-MATRIX.csv)

UI-06 bàn giao remote source SHA/tree sạch, integration branch, allowlist/diff, CI log, build environment, checksum chính xác artifact, version và URL. UI-07 tự fetch, so ancestry, dựng hai checkout riêng cho before/after, dùng cùng fixture demo, viewport và network/CPU. Lưu lệnh và exit code từng bước.

| Nhóm | Oracle và coverage cần ghi | Kết quả candidate |
|---|---|---|
| Public | Từng AC-PUB-01..25, route/state/locale, expected và actual theo SDD | 25 NOT_RUN |
| CMS | 16 AC, 30 subcase, 5 demo/reset; chạy lại AC16-1 và SEO AC04-1, chạy đủ AC-CMS-UX-01..14 của Option A đã duyệt | NOT_RUN |
| Responsive/a11y | 320×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080; zoom 200%, focus/Escape, contrast, giảm chuyển động, video lỗi | NOT_RUN |
| R4 · DEC-R4-01..06 | 9 trục có trọng số 15/12/15/10/10/12/10/6/10. Ghi điểm, Hard Gate, evidence từng trục và P3 scorecard. Ngưỡng ≥90/100 và 0 Hard Gate FAIL | NOT_RUN |
| Font/nav | WOFF2 self-host, subset VI/Latin và CJK, đúng weight, CLS/layout cold cache, preload trong root/Pages; Education active Việc làm ở trang gốc và chi tiết | NOT_RUN |
| Layout/nghiệp vụ | Navy ở 3 vị trí, About 4:3/12px, Bento 2+3 đúng ratio, AboutTeam đọc trực tiếp, Careers 2 grid/2 rail; Consultation/F01/F02 vẫn đúng payload/validation/receipt | NOT_RUN |
| Hosting/locales | VI/EN/ZH/KO/JA, browser root, refresh/deep-link, MIME/404, hydration, canonical, noindex, layout, media transfer | NOT_RUN |
| Nội dung | Nguồn copy và quyền media, DEMO/session-only, không lộ PII trong ảnh/trace | NOT_RUN |

Mỗi finding có ID, severity, SHA, route/locale/viewport, repro, expected/actual, bằng chứng và owner. Writer đúng allowlist sửa trên commit mới. UI-07 retest ca lỗi, các ca liên quan và build/hydration trên cùng SHA trước khi đóng. Bảng kết quả và ảnh trước/sau đặt ở thư mục SOLE_EVIDENCE. UI-06 giữ source. [Trace AC](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/SPEC-AC-TRACEABILITY.csv) · [Scorecard](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/FLAGSHIP-QUALITY-SCORECARD.md) · [QA regression](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/QA-REGRESSION-PLAN.md)

So sánh trước/sau theo cùng fixture, locale, browser và viewport. Ghi transfer/mime/sha của font, thời điểm font swap, CLS và kích thước chữ/CTA sau tải. UI-07 đối chiếu giấy phép, kiểm 200% zoom, contrast, focus, escape và reduced motion. Quyết định R4 dùng mã riêng trong evidence cạnh AC tương ứng. [Rubric R4 §2](https://github.com/Kenbinhoainam/WebMinhDuc/blob/9547cd50bd778d06be52664db91fe30fc1213afb/docs/plans/flagship-r4-art-direction-20261130/FLAGSHIP-SCORECARD.md) · [R4 đã duyệt](https://github.com/Kenbinhoainam/WebMinhDuc/blob/01f08a5d8dc8d0f27157afd6a8d4cab90ac804de/docs/plans/flagship-r4-art-direction-20261130/R4-PO-APPROVAL-AND-WAVE-SCOPE.md)
