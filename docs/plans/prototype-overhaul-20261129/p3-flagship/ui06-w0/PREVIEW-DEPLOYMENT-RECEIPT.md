# Preview deployment receipt · 01/12/2026

**Cloudflare Workers Builds đã báo thành công cho nhánh `preview` tại `804807beab0a81b4ae521d5fdbc6fd31e5b580ec`.** Alias đã kiểm 40/40 ca Chromium và toàn bộ 553 tệp public khớp byte với CI. **W0_BASELINE_VERIFIED.** Deployment `05d04fab-5f69-475d-8cc4-92fa5ec4acd6` đạt cùng phép kiểm trên [URL bất biến](https://05d04fab-webminhduc.keybinhoainam.workers.dev/). [CI immutable](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46605179190/job/142496048359) · [Gate W0](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7305176484). [Cloudflare check](https://github.com/Kenbinhoainam/WebMinhDuc/runs/142004726227) · [QA #52](https://github.com/Kenbinhoainam/WebMinhDuc/pull/52)

| Lượt build quan sát được | Source SHA | Build ID | Kết quả |
|---|---|---|---|
| Preview trước bản sửa | `24d8db82fb2331f7f1639c14121d9e4ce6246340` | `618c27e4-4911-4210-b67b-aeff9274fda6` | [FAIL](https://github.com/Kenbinhoainam/WebMinhDuc/runs/141652380502). Log do PO cung cấp ghi `npm run build` thành công, Wrangler 4.169.1 dừng ở `npx wrangler preview` vì thiếu khối `previews`. |
| Preview nhánh thử `fix/w0-workers-preview` | `804807beab0a81b4ae521d5fdbc6fd31e5b580ec` | `26188314-3387-4518-b8d1-e78baa0e2a1a` | [PASS](https://github.com/Kenbinhoainam/WebMinhDuc/runs/142000717175). |
| Preview nhánh `preview` | `804807beab0a81b4ae521d5fdbc6fd31e5b580ec` | `5397532e-f05a-4dfa-a6e9-f1c68b23d816` | [PASS](https://github.com/Kenbinhoainam/WebMinhDuc/runs/142004726227) lúc 23:33:11 ICT ngày 30/11. Check dẫn đến đúng mục `previews/preview/builds`. |
| Check Worker cùng SHA, đường dẫn production | `804807beab0a81b4ae521d5fdbc6fd31e5b580ec` | `cddae539-600c-45bb-84f8-815e04bb561a` | [PASS](https://github.com/Kenbinhoainam/WebMinhDuc/runs/142004078315). Version ID `b5ecdb57-94ee-4899-9ae6-907edee83df7` thuộc check này. Cần bằng chứng Dashboard riêng cho traffic của Worker. |
| Worker lịch sử từ `prototype` | `994141da4d153c6a148e93dfde270c5578f7d39e` | `376c962d-6bd6-4a38-98c1-0e2e39ca2b49` | [PASS](https://github.com/Kenbinhoainam/WebMinhDuc/runs/141635331677). Version ID `64a3562e-b3cd-4ea3-9f76-62775c13f35c`. 40/40 ca Chromium trả 200, 40 canonical trỏ GitHub Pages. [QA lịch sử](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46445359570/job/141941209044) |

[PR #53](https://github.com/Kenbinhoainam/WebMinhDuc/pull/53) khai báo `previews: {}`, static assets `./dist`, prerendered 404 và canonical root cho profile Workers. Hai commit ENOENT vẫn nằm trong ancestry. Alias dài hạn cấu hình trong profile là `https://preview-webminhduc.keybinhoainam.workers.dev`. Cloudflare tách alias nhánh và URL deployment bất biến. Build ID trong GitHub check và deployment ID là hai trường riêng. [Profile](https://github.com/Kenbinhoainam/WebMinhDuc/blob/804807beab0a81b4ae521d5fdbc6fd31e5b580ec/scripts/hosting-profile.mjs) · [Wrangler](https://github.com/Kenbinhoainam/WebMinhDuc/blob/804807beab0a81b4ae521d5fdbc6fd31e5b580ec/wrangler.jsonc) · [Cloudflare Previews](https://developers.cloudflare.com/workers/previews/#urls)

## Artifact CI và kiểm thử hosted

Harness #52 build từ checkout sạch đúng SHA bằng Node 24.22.1/npm 10.9.2. Profile Pages đạt 26/26 hydration, SEO, catalog và hồi quy CMS. Profile Workers kiểm 245 mục sitemap root và 40/40 ca Chromium nội bộ (Home, Services, Jobs, Admin × 5 locale × 390/1440 px).

| Đối tượng hash của lượt đầu | SHA-256 |
|---|---|
| Gói CI `root-dist.tar` | `0872f1733e5b9716532cff7d1782b0a738584a847937c003b3ceb1cbfc603cd1` |
| Manifest 553 đường dẫn public từ build CI | `5431871c42aee027fb9c2ebcafa6a911728109c1e536b01c62503bf6e763b715` |
| ZIP artifact GitHub Actions 15399187266 | `8b32849e0a6470007311ed4b7db20d3b73d3dd57ec37f845bd994ce819cc0879` |

Các checksum trên mô tả nội dung CI. Check Cloudflare hiện chưa cung cấp fingerprint artifact đã triển khai. Lượt QA đầu kết thúc lúc 23:32:41 ICT, trước khi build alias `preview` báo thành công lúc 23:33:11 ICT. Alias thử đạt 40/40 ca Chromium ở lượt đó. So byte bằng HTTP trên cả hai alias trả 0/553, thiếu metadata deployment và thiếu khớp custom 404. [Log lần 1](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46462554596/job/142002438514) · [Artifact lần 1](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46462554596/artifacts/15399187266)

Lượt chạy lại sau build Cloudflare giữ nguyên digest tar và manifest. Chromium đạt 40/40 ca trên từng alias `preview` và `fix/w0-workers-preview`, gồm canonical root, noindex, script/CSS, tương tác cần hydration và CMS. Phép so byte bằng Python tiếp tục trả 0/553 trên từng alias. PR #52 bổ sung so byte từ Chromium và chẩn đoán riêng phản hồi HTTP root để tìm nguyên nhân. [Log lần 2](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46462554596/job/142394434556) · [Artifact lần 2](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46462554596/artifacts/15451868090) · [CI Chromium fingerprint](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46575516582)

Lượt fingerprint trong Chromium xác nhận mỗi alias trả HTTP 200 cho 553/553 đường dẫn kiểm và tất cả body giải mã khớp byte với manifest. HTML root có SHA-256 `d4eb44dcfb02c6396e2d3f424ed3951d7e98d7c3f95f500d797e0d3b18bf9522`. Header cả hai alias có `X-Robots-Tag: noindex`. HTTP client Python nhận 403 ở root; phép so byte của client đó chưa đo được artifact. Job vẫn FAIL do body custom 404 ở route không tồn tại chưa khớp khi dùng `fetch()`. [Log fingerprint](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46575516582/job/142396896997) · [Artifact](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46575516582/artifacts/15452373773)

**QA alias PASS ngày 01/12.** 40/40 ca Chromium nội bộ và 40/40 trên mỗi alias. Từng alias khớp 553/553 tệp, cùng manifest SHA-256 đã ghi ở trên. Mở trực tiếp route thiếu trả HTTP 404 `text/html` với đúng body `404.html`, SHA-256 `2cae4b0b2add72237732aeb9e981f64a9b03eb84c89c29607affdd1f0ff4c8af`. `fetch()` cùng route trả HTTP 404 với body `Not found`, khớp quan sát về routing Preview ở Cloudflare #118. Suite kiểm riêng điều hướng thật và lưu phép đo `fetch()` để truy vết. [Alias đang phục vụ](https://preview-webminhduc.keybinhoainam.workers.dev/) · [CI đạt](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46576060293/job/142398718304) · [Artifact cuối](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46576060293/artifacts/15453365343) · [Cloudflare #118](https://github.com/cloudflare/developer-platform/issues/118)

## Deployment bất biến và mốc khôi phục W1

Wrangler 4.169.1 cập nhật Preview `preview` lúc 23:33:08 ICT ngày 30/11/2026. PO cung cấp log build và Deployment ID. UI-06 đối chiếu build nhánh Preview trên GitHub và thực thi lại smoke trên URL mà Wrangler trả về. [Cloudflare build](https://dash.cloudflare.com/a4bbf8cb0273ba90e14fb57bea71b8a9/workers/services/view/webminhduc/production/previews/preview/builds/5397532e-f05a-4dfa-a6e9-f1c68b23d816) · [Receipt W0](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40#issuecomment-7305176484)

| Trường | Giá trị đã kiểm |
|---|---|
| Source SHA | `804807beab0a81b4ae521d5fdbc6fd31e5b580ec` |
| Cloudflare Build ID | `5397532e-f05a-4dfa-a6e9-f1c68b23d816` |
| Preview Deployment ID | `05d04fab-5f69-475d-8cc4-92fa5ec4acd6` |
| Alias và snapshot | [Alias Preview](https://preview-webminhduc.keybinhoainam.workers.dev/) · [Deployment bất biến](https://05d04fab-webminhduc.keybinhoainam.workers.dev/) |
| Harness SHA | `edaff0b2fa9180c2788272ef9dfd4fb9ce0f71ce` |
| SHA-256 của root-dist.tar | `0872f1733e5b9716532cff7d1782b0a738584a847937c003b3ceb1cbfc603cd1` |
| SHA-256 của manifest 553 tệp | `5431871c42aee027fb9c2ebcafa6a911728109c1e536b01c62503bf6e763b715` |

Trên URL bất biến, Chromium đạt 40/40 ca (Home, Services, Jobs, Admin × 5 locale × 390/1440 px) và 553/553 tệp khớp byte. Kết quả trên alias cũng đạt. Điều hướng tới route thiếu trả 404 với body đúng `404.html`. Root trả `X-Robots-Tag: noindex`. Client HTTP Python nhận 403, còn Chromium nhận 200. `fetch()` cho route thiếu trả 404 với body `Not found` như đã ghi ở lượt trước. [Log CI](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46605179190/job/142496048359) · [Artifact](https://github.com/Kenbinhoainam/WebMinhDuc/actions/runs/46605179190/artifacts/15465547607)

Mốc khôi phục Preview cho W1 là snapshot và source W0 trong bảng. Nếu bản W1 lỗi, PO/QA có thể mở ngay snapshot đã kiểm. Để khôi phục alias, UI-06 điều phối dựng lại exact source W0 trên nhánh Preview, ghi deployment mới và chạy lại cùng phép kiểm 553 tệp, custom 404 và 40 ca Chromium trước khi bàn giao. Lượt xác minh W0 chỉ đọc deployment hiện hành; thao tác đổi alias để rollback chưa chạy. Nhánh `backup/preview-before-workers-w0-20261130` ở `24d8db82fb2331f7f1639c14121d9e4ce6246340` lưu source trước bản sửa hosting.
