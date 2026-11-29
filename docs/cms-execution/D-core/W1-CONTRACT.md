# Hợp đồng W1 v1.0.1 · CMS mẫu Minh Đức Vina

Nhánh tích hợp `feat/cms-demo-v1`, Issue #25, PR #32. Trạng thái nhận module và SHA dùng để tách nhánh được ghi trong [checkpoint runtime](W1-RUNTIME-HANDOFF.md). D giữ writer của các tệp chung. Bản 1.0.1 giữ nguyên exports và kiểu dữ liệu của W1 v1.0, bổ sung quy ước áp dụng cho F. E/F/G dùng cùng một SHA sau khi D mở gate.

## Phiên và định danh

| Đối tượng | Seed và ID |
|---|---|
| Bài viết | 15 slug của `editorial-data`, nội dung mục từ `editorial-content`. Ví dụ `doc-thong-tin-thu-nhap-va-ca-lam`. Bài tạo mới có ID nội bộ `CMS-ARTICLE-1`... |
| Việc làm | `MD001`–`MD008`. Ví dụ MD001 cho F03, MD007 cho F04, MD005 đã đóng. |
| Chương trình | `tu-xa-quan-tri`, `chinh-quy-cong-nghe`, `tu-xa-ke-toan`. Cả ba mở khi reset. |
| Khối | `home-intro` và `service-` + slug dịch vụ R2, gồm năm khối dịch vụ. |
| Media | ID là tên tệp có đuôi. Ví dụ `community-meeting.webp` và `industrial-campus.webp`. 21 ảnh công ty, 4 ảnh ý niệm. |
| Hồ sơ | 6 mẫu `MD-001`–`MD-006`, biên nhận phiên `DEMO-0001` trở đi. |
| Revision | Seed dùng `REV-SEED` theo từng entity. Publish thành công cấp `REV-001`... từ bộ đếm phiên chung. `publishedAt` của seed là mốc fixture. |

`src/cms-demo-store.ts` xuất lại các kiểu trong `cms-demo-types.ts`, gồm `CmsEntity`, `CmsSnapshot`, `CmsContent`, `ArticleContent`, `JobContent`, `EducationContent`, `BlockContent`, `PublishedVersion`, `SourceRef`, `SocialDraft`, `CmsResult<T>`. Dùng `kind` để thu hẹp kiểu. `status` của entity là `draft | review | published`. Trạng thái tiếp nhận của job/program nằm trong từng phiên bản nội dung.

## API và cách dùng

| Export | Hành vi |
|---|---|
| `subscribeCms`, `getCmsSnapshot`, `getCmsServerSnapshot` | Truyền theo thứ tự này vào `useSyncExternalStore`. Snapshot gồm entities theo ID, media theo ID, socialDrafts, publishedSeq. SSR luôn trả seed. Sao chép vùng cần sửa vào buffer editor. |
| `blankArticle()`, `articleSlug(title)`, `findEditorArticle(slug)` | Khởi tạo buffer mới, đề xuất slug VI và tìm bài theo slug nháp hiện tại. Tạo buffer chưa tạo bản ghi. |
| `saveCmsDraft(id, editor, status?)`, `publishCms(id, editor)` | Truyền ID hiện có hoặc `null` để tạo bài. Save nhận `draft` hoặc `review`. Cả hai trả `{ok:true,value}` hoặc `{ok:false,field,message}`. UI đưa focus tới field lỗi. Publish validate trực tiếp buffer đang hiển thị và chỉ cấp revision khi hợp lệ. |
| `selectPublishedArticles(state?)` | Danh sách chỉ chứa publishedVersion, sắp publishedSeq giảm dần, giữ thứ tự seed khi bằng nhau. Trang chủ E giữ riêng vị trí featured. |
| `imageFromMedia(id)`, `setMediaDefaults(id, alt, caption)` | Khi chọn ảnh, copy mặc định vào version. Thay mặc định sau này chỉ ảnh hưởng lần chọn kế tiếp. |
| `selectContentLocale(version, locale, mode)` | Đọc đúng version mà caller chọn. Trả title/excerpt/sections/lang/fallback. Chế độ published dùng bản approved hoặc gốc VI. Draft preview cho phép bản dịch draft. `zh` của router ánh xạ thành `zh-Hans`. E hiển thị nhãn fallback, tránh để JSX tự dịch lần hai nội dung đã chọn. |
| `canSubmitForm(type, target)` | F kiểm ở CTA và ngay lúc submit. F03/F04 truyền mã job đúng nhóm. F06 truyền slug chương trình đang chọn, giữ lựa chọn rỗng/other theo luồng gốc. F05 độc lập với trạng thái tuyển sinh. |
| `getPublishedSource(id)`, `resolveSourceRevision(ref)` | Nguồn article/job/education có published trả `{sourceRef,version}`. Thiếu nguồn trả null. `sourceRef={sourceType,sourceId,sourceTitle,revisionId,publishedAt}`. G mở bản lưu bằng ref kể cả sau lần publish mới. |
| `saveWebsiteDraft(ref, editor)`, `saveSocialDraft(ref, channel, editedText)` | Tạo bản nháp từ output đã sửa. Website trả entity mới có sourceRef và publishedVersion null. G chuyển SPA bằng `articleEditorUrl(entity)` sau khi lưu thành công. Facebook/Zalo/TikTok dùng `facebook | zalo | tiktok`, lưu nguyên văn text và provenance vào socialDrafts. |
| `resetCmsSession()` | Chỉ gọi khi xác nhận. Khôi phục seed, counters, media, bản dịch, lịch sử nguồn, các nháp, hồ sơ và sửa mẫu. Hủy/Escape giữ nguyên. Shell remount panel để xóa bộ lọc/buffer. |

`src/demo-submissions.ts` cung cấp `subscribeSubmissions/getSubmissionsSnapshot/getSubmissionsServerSnapshot`. Snapshot là danh sách hồ sơ phiên mới nhất trước, sau đó sáu seed có áp dụng sample edits. Luồng cũ tiếp tục dùng `createDemoSubmission`, `updateDemoSubmission`, `getDemoSubmissions`, `getSampleEdit`. Đọc snapshot qua adapter để tránh cấp phát mảng mỗi lần React đọc.

`src/cms-public.ts` cung cấp `subscribePublications/getPublications/getServerPublications` cho search và metadata. Bảng theo đường dẫn giữ tham chiếu tới đúng version publish trong phiên. R2 cung cấp kết quả ban đầu và SSR. Chỉ D ghi chỉ mục tại publish/reset. E/F dùng store để lấy cả seed và thay đổi cho các template do mình sở hữu.

### F03/F04/F06 và bản dịch Việc làm / Tuyển sinh

Ở public F, render `REV-SEED` bằng dữ liệu và catalog R2. Khi job/program đã publish bản CMS, đọc `selectContentLocale(publishedVersion, locale, 'published')`. Phần nội dung đã được chọn locale đi qua `LocaleProvider value="vi"` để JSX giữ nguyên chuỗi và đặt `lang` bằng kết quả selector. Phần điều khiển, nhãn lỗi, banner fallback và form vẫn theo locale public. Dùng đúng ba mục job theo thứ tự Công việc / Yêu cầu / Quyền lợi, một mục mô tả chi tiết cho program, và lưu `title/excerpt/sections` của từng locale cùng buffer. Job/program giữ nguyên trường gốc, trạng thái tiếp nhận và định danh theo schema W1. Có thể tái dùng `TranslationPanel` của E trong D4 khi có nguồn của cả hai PR; F độc lập dùng kiểu `Translations` và các action W1.

Nếu F06 gặp chương trình tạm đóng, thông báo vào đúng trường chương trình và giữ buffer form. F dùng `useTranslation()` với năm giá trị tại F-03 trên PR #34 hoặc gửi key catalog để D thêm lúc tích hợp. Kiểm trạng thái published ngay khi submit, trước khi cấp mã biên nhận. F05 vẫn tư vấn độc lập.

Fixture AC11 có hai ca. Adapter dùng `MD-003` và số literal `000 000 0103` để kiểm chuẩn hóa. Browser F03 dùng hai lượt gửi hợp lệ trên MD001 với `0900 000 103` và `0900.000.103` để kiểm biên nhận và cảnh báo trùng. H ghi nhánh literal bị validator từ chối là chênh lệch fixture với AC11 và đối chiếu khi nghiệm thu.

## Shell và điều hướng

Shell tự ánh xạ URL biên nhận `/admin-demo?type=F03&id=DEMO-0001` tới leads, giữ query và mở đúng hồ sơ trong phiên. Sáu giá trị section là overview/content/jobs/media/leads/ai. Đi public dùng SPA Link trong basename locale đang mở. App đặt LocaleProvider VI cho toàn bộ subtree ADMIN, gồm cả các phần tử JSX và portal. `contentLocale` được dùng cho title, metadata và ngôn ngữ HTML khi prerender.

`articleEditorUrl(entity)` từ `src/admin-demo/Overview.tsx` dựng liên kết `edit=<slug>`. Với bài có slug `new`, helper thêm ID vào query để phân biệt với `edit=new` tạo mới.

Các editor đăng ký `useEditorGuard({dirty, saveDraft, discard, focusError})` từ `src/admin-demo/EditorGuard.tsx`. `saveDraft(): boolean` lưu buffer hoặc trả false và ghi field lỗi. `discard()` khôi phục buffer gần nhất. Dùng `GuardedLink` hoặc `useGuardedNavigate()(to, options)` cho điều hướng rời editor. Thao tác tải lại tab dựa vào hộp thoại native của trình duyệt.

## Ownership khi mở gate

| Owner | Tệp và điểm lắp |
|---|---|
| D | `src/{cms-demo-store,cms-demo-types,cms-demo-seeds,cms-public,demo-submissions}.ts`, `src/{App,AdminDemo,Header}.tsx`, `src/admin-demo.css`, `src/admin-demo/{AdminShell,Overview,SessionPanel,EditorGuard}.tsx`, `src/seo/{RouteMetadata.tsx,metadata.ts}`, `src/i18n-runtime/paths.ts`, `scripts/prerender.mjs`. D giữ shared locale/catalog/generated khi tích hợp. |
| E · #26 | `src/admin-demo/{ContentPanel,MediaPanel,TranslationPanel,PreviewPanel}.tsx`, `src/admin-demo/editorial.css`. Named exports trùng tên tệp. `src/{EditorialPages,Home,HomeEditorial,ServiceShowcase}.tsx`, `src/pages/info/ServicesPages.tsx`. Fixture/test `tests/cms-editorial.mjs`, báo cáo `docs/cms-execution/E-editorial/`. |
| F · #27 | `src/admin-demo/{JobsPanel,LeadsPanel}.tsx`, `src/admin-demo/jobs-leads.css`. Named exports JobsPanel, LeadsPanel. `src/{JobsPages,CareersSections,Education}.tsx`, `src/admin-demo-data.ts`. Fixture/test `tests/cms-jobs-leads.mjs`, báo cáo `docs/cms-execution/F-jobs-leads/`. |
| G · #28 | `src/admin-demo/AiPanel.tsx` xuất AiPanel, `src/admin-demo/ai.css`, `src/cms-demo-ai.ts`, `tests/cms-ai.mjs`, báo cáo `docs/cms-execution/G-ai-mock/`. |
| D · kiểm thử | `tests/cms-w1-store.mjs`, `tests/hydration.mjs`, `tests/seo-output.mjs`, `tests/reviewer-locales.mjs`, báo cáo dưới `docs/cms-execution/D-core/`. |

ContentPanel, MediaPanel, JobsPanel, LeadsPanel và AiPanel là named function components không cần prop bắt buộc. D gắn theo section trong AdminShell sau khi nhận PR. Panel đọc query qua router, store qua subscription. TranslationPanel và PreviewPanel là thành phần bên trong của E. C giữ tài liệu.

Mỗi module ghi trong `INTEGRATION-REQUESTS.md` của nhóm mình: Issue, W1 SHA/version, branch/head/PR, exports, tệp sửa, route hoặc field/query/locale key cần D nối, ví dụ fixture + revision, AC, lệnh đã chạy và kết quả. Cần thêm tệp hoặc sửa API chung thì ghi owner tiếp nhận và lý do. Mở Draft PR vào `feat/cms-demo-v1` sau khi receipt ghi READY_FOR_MODULES.
