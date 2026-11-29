# Contract Dependencies · Nhóm G (CMS-P06 Mock AI)

- **Issue nhóm G:** `#28` · **Hub:** `#24` · **Umbrella:** `#22` · **Dependency W1:** `#25` (Draft PR `#32`).
- **W1 SHA đã ghim:** `334cf974946031d405308644b3f39becf995fbda` (`origin/feat/cms-demo-v1`).
- **Kiểm tra ancestry:** `git merge-base --is-ancestor 0bee09bfabafe5e6119906c05156f377eaa70133 334cf974946031d405308644b3f39becf995fbda` → **PASS** (R2 PR `#19` là tổ tiên trực tiếp của W1 PR `#32`).
- **Ghi chú về gate W1:** Tại thời điểm đọc `#25`, receipt của D ghi `BLOCKED_RUNTIME` do runner Codex Cloud offline, nhưng toàn bộ contract, store, selectors và fixtures W1 đã được push tại `334cf974946031d405308644b3f39becf995fbda`. Nhóm G đã trực tiếp kiểm tra `node tests/cms-w1-store.mjs`, `npm run build` và `npm run test:hydration` trên môi trường Linux Node.js 22 sạch trước khi triển khai module độc lập theo đúng hợp đồng W1; không sửa bất kỳ tệp nào thuộc quyền sở hữu của D/E/F.

## 1. Các nguồn đặc tả, kế hoạch và quản trị đã đọc

| Nhóm nguồn | Commit / Branch | Tệp và Git blob SHA đã xác minh |
|---|---|---|
| R2 Code Baseline | `0bee09bfabafe5e6119906c05156f377eaa70133` (`feat/mdv2-r2-flagship-redesign`) | `AGENTS.md`, `src/brand-colors.css`, `src/company.ts`, `src/shared.tsx` |
| CMS Spec (PR `#20`) | `1ae65b1daad8471576551fa461e997f696bf4cbb` (`docs/mdv2-cms-demo-sdd-20261128`) | `CMS-DEMO-SPEC.md` (`577bbc13467580b6b413c225c7d88bd8bd5d4a23`), `CMS-ACCEPTANCE-CRITERIA.md` (`9b5e949ce4c60d55400e5b0ca7991f3ffeeb54b9`), `CMS-DECISIONS.md` (`5d3fdff9c6a6622fe68cd37956bdfa68ed0b4319`) |
| PO Approval & Plan (PR `#23`) | `87c28d3e731a4e74ccf752ec6fdbd30aab42a3af` (`docs/cms-approved-plan-20261129`) | `CMS-APPROVAL-v1.0.1.md`, `CMS-IMPLEMENTATION-PLAN-v1.0.0.md` |
| Work Package (PR `#29`) | `6c9e13697a09d52b6ca7cb5d69cacbab46366de3` (`docs/prototype-overhaul-pack-20261129`) | `G-CMS-AI-MOCK.md`, `README.md` (`523db6a16def634e9ae7a60effd73991677a8caf`), `STATE-AND-DECISIONS.md` (`6f2e26107a467ea8cd7a76cae9f318931e9f49f8`), `MODEL-ROUTING.md` (`7d19c3df5a883e19061dca165056856bfddf1c00`) |
| Governance (PR `#11`) | `31b94f4f6997433d668c221913b3ba619a317330` (`chore/10-agent-relay`) | `GEMINI.md` (`3a80f68ef1062a18f901ca3c55b3d122ee5aa57a`), `github-operations-policy.md` (`51d91812125d7311b1eada521762a63f21497d4b`), `source-of-truth.md` (`9dd15eec5787ba0fe24477dc425337343f1458df`), `TASK-CONTRACT.md` (`12ba01472d96482f208614df00b63201dde8485`) |
| W1 Foundation (PR `#32`) | `334cf974946031d405308644b3f39becf995fbda` (`feat/cms-demo-v1`) | `W1-CONTRACT.md`, `W1-RECEIPT.md`, `INTEGRATION-HANDOFF.md`, `src/cms-demo-store.ts`, `src/cms-demo-types.ts`, `src/admin-demo/AdminShell.tsx`, `src/admin-demo/Overview.tsx`, `src/admin-demo/EditorGuard.tsx` |

## 2. Hợp đồng W1 được nhóm G tiêu thụ (chỉ đọc / gọi API công khai)

| Module của D / R2 | Exports sử dụng | Mục đích trong CMS-P06 |
|---|---|---|
| `src/cms-demo-store.ts` | `subscribeCms`, `getCmsSnapshot`, `getCmsServerSnapshot`, `getPublishedSource`, `resolveSourceRevision`, `saveWebsiteDraft`, `saveSocialDraft`, `articleSlug` | Đọc snapshot chỉ gồm `publishedVersion`, kiểm tra nguồn hợp lệ, truy vết lịch sử phiên bản `REV-SEED`/`REV-001`..., lưu nháp Website (`publishedVersion = null`), lưu kho nháp mạng xã hội trong phiên và đồng bộ tự động khi `resetCmsSession()` trả snapshot về `getCmsServerSnapshot()`. |
| `src/cms-demo-types.ts` (qua `cms-demo-store.ts`) | `ArticleContent`, `CmsContent`, `CmsEntity`, `CmsResult`, `CmsSnapshot`, `PublishedVersion`, `SocialDraft`, `SourceRef` | Bảo đảm khớp 100% schema `SourceRef = { sourceType, sourceId, sourceTitle, revisionId, publishedAt }`. |
| `src/admin-demo/Overview.tsx` | `articleEditorUrl` | Dựng URL điều hướng SPA sang Editor sau khi `saveWebsiteDraft` thành công (kể cả trường hợp slug bằng `"new"`). |
| `src/admin-demo/EditorGuard.tsx` | `GuardedLink` | Liên kết `"Mở nguồn này trong CMS"` cho nguồn chỉ có nháp bị chặn. |
| `src/shared.tsx` | `Modal` | Hộp thoại xem snapshot nguồn đúng `revisionId` đã dùng (kế thừa sẵn focus-trap, `inert`, phím `Escape` và trả focus). |
| `src/company.ts` | `company` | Cung cấp tên pháp nhân **Công ty TNHH Nhân lực Minh Đức Vina**, hotline, email, Zalo và địa chỉ chính thức — không tự bịa số liên hệ. |

## 3. Ranh giới sở hữu tệp (Owned Paths)

Nhóm G chỉ tạo/sửa đúng các tệp thuộc quyền sở hữu được phân công trong `W1-CONTRACT.md`:
- `src/cms-demo-ai.ts`
- `src/admin-demo/AiPanel.tsx`
- `src/admin-demo/ai.css`
- `tests/cms-ai.mjs`
- `docs/cms-execution/G-ai-mock/*`

Không sửa `AdminShell.tsx`, `SessionPanel.tsx`, `cms-demo-store.ts`, `App.tsx`, `Header.tsx`, `admin-demo.css`, hay bất kỳ tệp locale/catalog/public nào.
