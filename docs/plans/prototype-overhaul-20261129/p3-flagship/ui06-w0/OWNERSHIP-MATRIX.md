# Quyền sở hữu file

Đọc lại [ma trận P3](https://github.com/Kenbinhoainam/WebMinhDuc/blob/eff34a4cf5dfb0a4c949830be00788d15046a0ee/docs/plans/prototype-overhaul-20261129/p3-flagship/FILE-OWNERSHIP-MATRIX.csv). 86 đường dẫn khác nhau gồm 28 SOLE, 22 SOLE_SHARED, 35 READ_GUARD và 1 SOLE_EVIDENCE. Dùng đủ 35 dòng guard khi đối chiếu diff. Trước mỗi wave, so các path với cây SHA thực tế, kiểm tra owner hiện hành và ghi chuyển quyền nếu cần. Option A đã được duyệt. Danh sách CMS bên dưới là phạm vi dự kiến cho receipt sau W0.

| Quyền | Owner/custodian | Tệp hoặc phạm vi |
|---|---|---|
| SOLE | UI-01 | `src/sprint-navigation.css` |
| SOLE | UI-01 | `src/hero-media.css` |
| SOLE | UI-01 | `src/brand-colors.css` |
| SOLE | UI-01 | `src/brand-type.css` |
| SOLE | UI-01 | `src/Header.tsx` |
| SOLE | UI-01 | `src/home-video-gallery.css` |
| SOLE | UI-01 | `src/editorial-reference.css` |
| SOLE | UI-01 | `src/info.css` |
| SOLE | UI-02 | `src/pages/info/ServicesPages.tsx` |
| SOLE | UI-02 | `src/pages/info/services-reference.css` |
| SOLE | UI-02 | `src/pages/info/components.tsx` |
| SOLE | UI-02 | `tests/s2-b2b-flows.mjs` |
| SOLE | UI-03 | `src/JobsPages.tsx` |
| SOLE | UI-03 | `src/jobs.css` |
| SOLE | UI-03 | `src/Home.tsx` |
| SOLE | UI-03 | `src/home-reference.css` |
| SOLE | UI-03 | `tests/jobs-sprint1.mjs` |
| SOLE | UI-04 | `src/Education.tsx` |
| SOLE | UI-04 | `src/education.css` |
| SOLE | UI-04 | `tests/education-validation.mjs` |
| SOLE | UI-05 | `src/pages/info/AboutPage.tsx` |
| SOLE | UI-05 | `src/pages/info/about-reference.css` |
| SOLE | UI-05 | `src/Contact.tsx` |
| SOLE | UI-05 | `src/contact-reference.css` |
| SOLE | UI-05 | `src/masthead-photography.css` |
| SOLE | UI-05 | `src/PageMasthead.tsx` |
| SOLE | UI-05 | `src/Footer.tsx` |
| SOLE | UI-05 | `tests/about-anchors.mjs` |
| SOLE_SHARED | UI-06 | `src/pages/info/data.ts` |
| SOLE_SHARED | UI-06 | `src/shared.tsx` |
| SOLE_SHARED | UI-06 | `src/jobs-data.ts` |
| SOLE_SHARED | UI-06 | `src/education-data.ts` |
| SOLE_SHARED | UI-06 | `src/seo/metadata.ts` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/common.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/contact-admin.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/education.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/home.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/jobs.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/metadata.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/v18-about.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/v18-contact.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/v18-jobs.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/v18-news.json` |
| SOLE_SHARED | UI-06 | `src/i18n-catalogs/v18-services.json` |
| SOLE_SHARED | UI-06 | `src/i18n-generated/en.json` |
| SOLE_SHARED | UI-06 | `src/i18n-generated/ja.json` |
| SOLE_SHARED | UI-06 | `src/i18n-generated/ko.json` |
| SOLE_SHARED | UI-06 | `src/i18n-generated/zh.json` |
| SOLE_SHARED | UI-06 | `tests/reviewer-locales.mjs` |
| SOLE_SHARED | UI-06 | `tests/v14-forms-demo.mjs` |
| READ_GUARD | UI-06 | `src/App.tsx` |
| READ_GUARD | UI-06 | `src/navigation.ts` |
| READ_GUARD | UI-06 | `src/seo/routes.ts` |
| READ_GUARD | UI-06 | `src/seo/RouteMetadata.tsx` |
| READ_GUARD | UI-06 | `scripts/prerender.mjs` |
| READ_GUARD | UI-06 | `scripts/generate-locales.mjs` |
| READ_GUARD | UI-06 | `src/i18n.tsx` |
| READ_GUARD | UI-06 | `src/i18n-runtime/paths.ts` |
| READ_GUARD | UI-06 | `src/cms-public.ts` |
| READ_GUARD | UI-06 | `src/cms-demo-store.ts` |
| READ_GUARD | UI-06 | `src/cms-demo-types.ts` |
| READ_GUARD | UI-06 | `src/cms-demo-seeds.ts` |
| READ_GUARD | UI-06 | `src/cms-demo-ai.ts` |
| READ_GUARD | UI-06 | `src/demo-submissions.ts` |
| READ_GUARD | UI-06 | `src/sharedformvalidation.ts` |
| READ_GUARD | UI-06 | `src/admin-demo/AdminShell.tsx` |
| READ_GUARD | UI-06 | `src/EditorialPages.tsx` |
| READ_GUARD | UI-06 | `src/HomeEditorial.tsx` |
| READ_GUARD | UI-06 | `src/media-manifest.json` |
| READ_GUARD | UI-06 | `src/HomeHero.tsx` |
| READ_GUARD | UI-06 | `src/motion.tsx` |
| READ_GUARD | UI-06 | `src/SupportTools.tsx` |
| READ_GUARD | UI-06 | `src/saved-jobs.ts` |
| READ_GUARD | UI-06 | `src/CareersSections.tsx` |
| READ_GUARD | UI-06 | `tests/media.mjs` |
| READ_GUARD | UI-06 | `tests/hydration.mjs` |
| READ_GUARD | UI-06 | `tests/seo-output.mjs` |
| READ_GUARD | UI-06 | `tests/cms-w1-store.mjs` |
| READ_GUARD | UI-06 | `tests/cms-editorial.mjs` |
| READ_GUARD | UI-06 | `tests/cms-jobs-leads.mjs` |
| READ_GUARD | UI-06 | `tests/cms-ai.mjs` |
| READ_GUARD | UI-06 | `tests/cms-integration-chromium.py` |
| READ_GUARD | UI-06 | `tests/s2-chromium-e2e.py` |
| SOLE_EVIDENCE | UI-07 | `docs/plans/prototype-overhaul-20261129/p3-flagship/evidence/UI-07/` |
| READ_GUARD | UI-06 | `src/ServiceShowcase.tsx` |
| READ_GUARD | UI-06 | `tests/image-fallback.mjs` |

READ_GUARD cho phép đọc. Thay đổi cần diff, AC, ý kiến custodian và receipt theo thứ tự. UI-06 nhận các delta dùng chung từ UI-01..05. UI-07 có quyền ghi evidence. Mọi thay đổi tệp ngoài danh sách đi qua #43 trước khi writer bắt đầu.

## Option A · allowlist cho lần cấp quyền kế tiếp

| Writer | Tệp hiện có đã đối chiếu tại source W0 | Điều kiện chuyển giao |
|---|---|---|
| CMS-01 | `src/admin-demo/Overview.tsx`, `src/admin-demo/EditorGuard.tsx`, `src/admin-demo.css` | UI-06 giữ `src/admin-demo/AdminShell.tsx` và `src/AdminDemo.tsx`; CMS-01 gửi delta shell cho UI-06. Nếu bắt buộc đổi writer, ghi rõ việc nhả/chuyển file trước khi sửa. |
| CMS-02 | `src/admin-demo/ContentPanel.tsx`, `src/admin-demo/MediaPanel.tsx`, `src/admin-demo/PreviewPanel.tsx`, `src/admin-demo/editorial.css`, `src/admin-demo/JobsPanel.tsx`, `src/admin-demo/LeadsPanel.tsx`, `src/admin-demo/jobs-leads.css`, `src/admin-demo/TranslationPanel.tsx`, `src/admin-demo/AiPanel.tsx`, `src/admin-demo/ai.css` | CMS-01 bàn giao full SHA, giao diện primitive, quy ước CSS, keyboard/focus, breakpoint và smoke guard/reset. UI-06 mở receipt CMS-02. |

Các tệp mới bên trong foundation/, editorial/, operations/, translation/ hoặc ai/ thuộc `src/admin-demo/` phải được liệt kê theo tên khi có thiết kế triển khai cụ thể. Store/projections, public brand/i18n, asset nguồn và oracle H2 giữ owner hiện hành. Đối chiếu các tệp CMS với danh sách UI-01 mở rộng bên dưới cho kết quả giao rỗng. [Handoff quyền ghi](https://github.com/Kenbinhoainam/WebMinhDuc/blob/681ba6073ae890db55e76f82edc077401febde9e/docs/specifications/cms-flagship-20261130/CMS-FILE-OWNERSHIP-PROPOSAL.md) · [Quyết định Option A](https://github.com/Kenbinhoainam/WebMinhDuc/issues/46#issuecomment-7279154924)

## Delta ownership cho DEC-R4-01..06

Ma trận P3 phía trên giữ dấu vết ban đầu. Các dòng dưới là quyền dự kiến **chỉ có hiệu lực sau W0, kiểm custodian và receipt trên đúng SHA**. UI-06 ghi rõ bàn giao và nhả quyền tạm thời đối với mỗi READ_GUARD. [R4 đã duyệt](https://github.com/Kenbinhoainam/WebMinhDuc/blob/01f08a5d8dc8d0f27157afd6a8d4cab90ac804de/docs/plans/flagship-r4-art-direction-20261130/R4-PO-APPROVAL-AND-WAVE-SCOPE.md)

| Wave / writer | Đường dẫn bổ sung dự kiến | Phạm vi |
|---|---|---|
| W1 UI-01 | `src/index-template.html`, `tests/preload-output.mjs` | Preload font quan trọng đã đo trên cả root và Pages; bảo toàn poster, canonical, noindex và route CSS. |
| W1 UI-01 | `src/navigation.ts`, `tests/navigation.mjs` | UI-06 chuyển giao navigation READ_GUARD có thời hạn. Sửa active cho /education và route con về Việc làm; cố định hành vi 7 nhóm/14 mục bằng test. |
| W1 UI-01 | `public/assets/fonts/plus-jakarta-sans-latin-vi-wght-normal.woff2`, `public/assets/fonts/plus-jakarta-sans-OFL.txt`, `public/assets/fonts/be-vietnam-pro-latin-vi-400-normal.woff2`, `public/assets/fonts/be-vietnam-pro-latin-vi-500-normal.woff2`, `public/assets/fonts/be-vietnam-pro-latin-vi-600-normal.woff2`, `public/assets/fonts/be-vietnam-pro-latin-vi-700-normal.woff2`, `public/assets/fonts/be-vietnam-pro-latin-vi-800-normal.woff2`, `public/assets/fonts/be-vietnam-pro-latin-vi-900-normal.woff2`, `public/assets/fonts/be-vietnam-pro-OFL.txt` | Tên dự kiến cho subset gộp Latin + Vietnamese, variable display và static body. Chọn đúng tệp/weight có dùng trong receipt; chỉ đưa asset đã dùng vào PR. |
| W2 UI-03 | `src/CareersSections.tsx`, `src/Careers.css`, `tests/careers-carousel.mjs` | Chuyển tạm READ_GUARD CareersSections từ UI-06. Cập nhật oracle 4 rail thành 2 rail + 2 grid. Giữ nội dung, gallery, focus và pause/reduced motion của rail còn lại. |

UI-01 tiếp tục sở hữu tám tệp P3; global font/token đặt trong `src/brand-type.css` và `src/brand-colors.css`. CMS-01 chỉ đọc contract `--font-display` / `--font-body` và token màu, CSS riêng nằm trong ba tệp CMS-01 đã liệt kê. Nhà cung cấp WOFF2, release/commit, subset/weights thực tế, SHA-256 và bản quyền OFL từng họ font đi cùng handoff. Đối chiếu giấy phép và copyright notice của từng bộ font; giữ CJK fallback và `font-display: swap`. UI-06 điều phối nếu cần sửa thêm test/path sau khi kiểm SHA; các tệp font lịch sử chỉ dọn khi có bằng chứng tham chiếu và hồi quy.
