# Integration Requests · Nhóm G → D (CMS-P06 Mock AI)

- **Issue nhóm G:** `#28` · **Hub:** `#24` · **Umbrella:** `#22`
- **W1 Contract SHA đã bám sát:** `334cf974946031d405308644b3f39becf995fbda` (`feat/cms-demo-v1`, PR `#32`)
- **Nhánh nhóm G:** `feat/cms-g-ai-mock` (mở Draft PR vào `feat/cms-demo-v1`)

## 1. Exports bàn giao cho D

| Tệp | Named Exports | Ghi chú tích hợp |
|---|---|---|
| `src/admin-demo/AiPanel.tsx` | `AiPanel` | Function component không cần prop bắt buộc (đúng quy ước `W1-CONTRACT.md`). Tự import `./ai.css`, đọc query `?source=<id>&channel=<website\|facebook\|zalo\|tiktok>` qua `useSearchParams()`, và subscribe trực tiếp vào `cms-demo-store` + workspace phiên nội bộ. |
| `src/cms-demo-ai.ts` | `listAiSources`, `composeAiDrafts`, `buildWebsiteArticleContent`, `copyTextToClipboard`, `suggestAiTone`, `hasUnpublishedDraftChanges`, `subscribeAiWorkspace`, `getAiWorkspaceSnapshot`, `getAiWorkspaceServerSnapshot`, `updateAiWorkspace`, `recordAiBatch`, `updateBatchWebsite`, `updateBatchSocial`, `clearAiWorkspace` | Module thuần mô phỏng cục bộ (0 network call, 0 localStorage/sessionStorage). Tự động xóa trạng thái workspace AI khi `resetCmsSession()` đưa store về `getCmsServerSnapshot()`. |
| `src/admin-demo/ai.css` | *(CSS thuần scoped `.admin-ai*`)* | Dùng trực tiếp token `--md-*` và `--motion-*` từ `src/brand-colors.css` + `src/admin-demo.css`. Không ghi đè CSS toàn cục hay shell của D. |
| `tests/cms-ai.mjs` | *(Script kiểm thử độc lập)* | Chạy bằng `node tests/cms-ai.mjs` (sử dụng `esbuild` + `jsdom` sẵn có trong `devDependencies`). |

## 2. Điểm nối yêu cầu D thực hiện khi tiếp nhận PR (Owner: D)

1. **Gắn `AiPanel` vào `src/admin-demo/AdminShell.tsx`:**
   - Import `{AiPanel} from './AiPanel'`.
   - Khi `section === 'ai'`, render `<AiPanel />` thay cho `<SessionPanel section={section} params={params} />`.
   - Không cần truyền prop; `Overview.tsx` đã có sẵn liên kết `adminUrl('ai', {source: sources[0].id, channel: 'website'})` tương thích hoàn toàn với `AiPanel`.
2. **Không cần sửa store / router / locale / catalog:**
   - Toàn bộ API `getPublishedSource`, `resolveSourceRevision`, `saveWebsiteDraft`, `saveSocialDraft`, `resetCmsSession` trong W1 (`334cf974946031d405308644b3f39becf995fbda`) đã đáp ứng đủ hợp đồng cho nhóm G.
   - Giao diện ADMIN giữ tiếng Việt (`DEC-CMS-02`), không phát sinh khóa dịch public.
3. **Liên kết với Editor của nhóm E (`CMS-P02`, `#26`):**
   - Khi người dùng bấm **Lưu thành bản nháp CMS & mở Editor**, `AiPanel` gọi `saveWebsiteDraft(batch.sourceRef, article)` và điều hướng bằng `articleEditorUrl(result.value)` sang `/admin-demo?section=content&tab=articles&edit=<slug>`.
   - Yêu cầu kiểm chứng chéo với E trong đợt tích hợp W3/H2: Editor của E (`ContentPanel`) hiển thị đúng trường `entity.sourceRef` (`sourceType`, `sourceId`, `sourceTitle`, `revisionId`) cho bài nháp vừa được tạo từ `CMS-P06`.

## 3. Ví dụ fixture và revision đã kiểm chứng

- **Nguồn seed (`REV-SEED`):** `MD001` (Việc làm F03), `tu-xa-quan-tri` (Tuyển sinh), 15 bài viết seed.
- **Nguồn chỉ có nháp (`publishedVersion === null`):** bài nháp mới tạo → bị chặn cứng (`disabled` + `role="alert"` + link mở CMS).
- **Nguồn có bản xuất bản `A` (`REV-001`) + bản nháp `B` chưa xuất bản:** AI chỉ đọc `REV-001`, không rò rỉ nội dung `B`, hiện cảnh báo có nháp mới chưa xuất bản.
- **Sau khi xuất bản `B` (`REV-002`) và tạo đợt mới:** đợt mới dùng `REV-002` + nội dung `B`; đợt cũ trong lịch sử phiên vẫn giữ nguyên `sourceRef.revisionId = REV-001` và mở `resolveSourceRevision` trả đúng snapshot `A`.
