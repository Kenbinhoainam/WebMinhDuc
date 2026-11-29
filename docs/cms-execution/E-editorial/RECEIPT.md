# Receipt E — CMS Biên tập, Media và Bản dịch (CMS-P02 / CMS-P04)

- **Trạng thái nguồn nhóm E:** `MODULE_SOURCE_COMPLETE` · **Tích hợp Shell D:** `BLOCKED_INTEGRATION` (chờ D nối `ContentPanel` và `MediaPanel` vào `src/admin-demo/AdminShell.tsx`) · **Toàn CMS / H2 UAT:** `NOT_RUN`
- **Issue nhóm:** [#26 — [CMS-E] Editorial content, Media and translations](https://github.com/Kenbinhoainam/WebMinhDuc/issues/26) · `Refs #26` · `Refs #24` · `Refs #22`
- **Quyền sở hữu tệp:** Nhả quyền sở hữu tại checkpoint này để D tiếp nhận tích hợp vào `feat/cms-demo-v1`.

## 1. Xác minh nguồn, môi trường và SHA

| Mục | Thực tế đã xác minh |
|---|---|
| Repository | Public `Kenbinhoainam/WebMinhDuc` (không đưa thông tin khách hàng hạn chế, PII thật, secret/token vào repo) |
| Host / Model thực tế | Antigravity remote Linux VM (Ubuntu 24.04, Node.js `v22.23.5`) / Antigravity agent (lưu ý: prompt gợi ý Claude Code / Claude Sonnet 5.5 Medium; báo cáo đúng môi trường thực tế) |
| R2 Code Base (PR #19) | `0bee09bfabafe5e6119906c05156f377eaa70133` (đã kiểm `git merge-base --is-ancestor`: `YES`) |
| W1 Implementation Start SHA (base `feat/cms-demo-v1`, PR #32) | `334cf974946031d405308644b3f39becf995fbda` (`W1-CONTRACT.md` + `W1-RECEIPT.md`; D ghi `BLOCKED_RUNTIME`, E đã chạy xác minh `npm run build` PASS và `node tests/cms-w1-store.mjs` PASS trên chính SHA này trước khi triển khai E) |
| CMS Approved Spec (PR #20) | `1ae65b1daad8471576551fa461e997f696bf4cbb` (`CMS-DEMO-SPEC.md`, `CMS-ACCEPTANCE-CRITERIA.md`, `CMS-DECISIONS.md`) |
| PO Approval & Plan (PR #23) | `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` (`CMS-APPROVAL-v1.0.1.md`, `CMS-IMPLEMENTATION-PLAN-v1.0.0.md`) |
| Work Package (PR #29) | `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` (`E-CMS-EDITORIAL.md`, `STATE-AND-DECISIONS.md`) |
| Governance / Relay (PR #11) | `31b94f4f6997433d668c221913b3ba619a317330` |
| Feature branch của E | `feat/cms-e-editorial` (tách từ `334cf974946031d405308644b3f39becf995fbda`, Draft PR base `feat/cms-demo-v1`) |

## 2. Danh sách tệp sở hữu đã tạo / cập nhật (100% trong phạm vi E)

| Tệp | Vai trò |
|---|---|
| `src/admin-demo/ContentPanel.tsx` | Panel `section=content`: danh sách 15+ bài viết, bộ lọc/tìm kiếm, Editor cấu trúc mục, khóa slug (`DEC-CMS-10`), Media Picker, SEO snippet, `TranslationPanel`, `PreviewPanel`, `useEditorGuard`, provenance `sourceRef`, và tab `Khối nội dung trang` (2 khối: `home-intro` & 5 dịch vụ) |
| `src/admin-demo/MediaPanel.tsx` | Panel `section=media` và `MediaPickerModal`: 21 ảnh thật Minh Đức + 4 ảnh ý niệm AI có nhãn cảnh báo (0 ảnh HR2B), lọc/tìm, modal chi tiết, danh sách bài đang dùng, sửa `defaultAlt`/`defaultCaption` không đổi bài đã xuất bản |
| `src/admin-demo/TranslationPanel.tsx` | Panel `Ngôn ngữ (5)` trong Editor: VI gốc + EN/ZH-Hans/KO/JA, trạng thái `missing`/`draft`/`approved` tách biệt giữa `draftVersion` và `publishedVersion`, không có dịch AI tự động |
| `src/admin-demo/PreviewPanel.tsx` | Modal Xem trước nội dung: chuyển `Bản nháp hiện tại` vs `Bản đang xuất bản`, chuyển 5 ngôn ngữ, nhãn fallback minh bạch, ảnh + alt/caption, Google SEO snippet |
| `src/admin-demo/editorial.css` | CSS riêng cho E: layout 2 cột Editor (xếp dọc `< 1024px`), input `>= 16px`, vùng bấm `>= 44px`, badge trạng thái, tôn trọng `prefers-reduced-motion` |
| `src/EditorialPages.tsx` | Public adapter `NewsPage` & `ArticlePage`: đọc `selectPublishedArticles`, giữ `FeaturedNews` cố định, cập nhật thứ tự `publishedSeq`, hiển thị `alt`/`caption` độc lập theo snapshot, chọn locale & banner fallback không dịch trùng |
| `src/Home.tsx` | Public adapter khối `About`: đọc `home-intro` `publishedVersion` mà không chạm Video Hero hay 4 thẻ chỉ số |
| `src/HomeEditorial.tsx` | Public adapter `HomeNews`: đọc `selectPublishedArticles`, ưu tiên bài mới xuất bản đầu nhóm tin mới mà không đè `leadArticle` cố định |
| `src/ServiceShowcase.tsx` | Public adapter `ServiceDirectory` & `ServiceCards` (cùng helper `resolveCmsService`): đọc `service-*` `publishedVersion` |
| `src/pages/info/ServicesPages.tsx` | Public adapter `ServicePage`: phản ánh mô tả ngắn và điểm nhấn từ `service-*` `publishedVersion` |
| `tests/cms-editorial.mjs` | Bộ kiểm thử hành vi tập trung (E3) cho `AC-CMS-02/03/04/06/07`, blocks, AI provenance, `EditorGuard`, `Escape` và `resetCmsSession` |
| `docs/cms-execution/E-editorial/*` | `RECEIPT.md`, `IMPLEMENTATION-HANDOFF.md`, `INTEGRATION-REQUESTS.md`, `E3-VERIFICATION.md` |

Không sửa bất kỳ tệp nào thuộc D (`App.tsx`, `Header.tsx`, `AdminDemo.tsx`, `AdminShell.tsx`, `cms-demo-store.ts`, `RouteMetadata.tsx`, `tests/hydration.mjs`, `package.json`, shared locale catalogs/generated) hoặc F/G.

## 3. Giới hạn thực tế & bước tiếp theo

- **Chưa tích hợp vào `AdminShell.tsx`:** `AdminShell.tsx` thuộc sở hữu D nên hiện vẫn render `SessionPanel` cho `section=content` và `section=media`. Chi tiết nối nằm trong [INTEGRATION-REQUESTS.md](INTEGRATION-REQUESTS.md).
- **Chưa chạy UAT trình duyệt thực (H2):** Kiểm thử đã chạy trong Node.js + jsdom; chưa kiểm tra trực quan trên Chromium/mobile 320px–1920px, zoom 200% hoặc Lighthouse/CWV.
- **Next action / Owner:** D tiếp nhận `feat/cms-e-editorial`, nối `ContentPanel`/`MediaPanel` trong `AdminShell.tsx` (và sửa `globalThis.FormData` trong `tests/hydration.mjs` cho Node 22), chạy kiểm thử tích hợp end-to-end, sau đó bàn giao H2.
