# Writer receipts · sổ điều phối

UI-06 giữ [receipt hồ sơ #44](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43#issuecomment-7282178536) từ `c04551f1349d26fa90511cfe556b39858f9fd6b8`, alias `ui06-w0-docs-api`. [Receipt thử nghiệm #52](https://github.com/Kenbinhoainam/WebMinhDuc/issues/43#issuecomment-7282113513) từ `24d8db82fb2331f7f1639c14121d9e4ce6246340`, branch `qa/w0-preview-root-verification`, alias `ui06-w0-root-qa-api` giới hạn ở workflow QA và browser probe. Ba agent chỉ đọc đối chiếu Cloudflare, delta hosting và handoff. Chưa cấp quyền ghi ứng dụng.

Các dòng dưới là **receipt dự thảo**, branch/worktree là tên dự kiến. Full SHA triển khai tương lai chưa được cấp. Tại thời điểm mở gate, MASTER/UI-06 ghi lại full SHA, permalink quyền ghi và exact allowlist trên đúng issue, kiểm ref + worktree sạch và xác nhận writer cũ đã nhả quyền. Mỗi role dùng một checkout riêng. Giữ nguyên nhánh UI-01 lịch sử ở `7c02dbb4a60d8b1557a82680e183cdb52b43526f`.

| Receipt | Điều kiện cấp stage-start thực tế | Branch | Worktree | Allowlist |
|---|---|---|---|---|
| UI-01 · #42 | W0 + MASTER · source dự kiến `24d8db82fb2331f7f1639c14121d9e4ce6246340`, tái kiểm nếu có sửa build | `feat/w1-ui01-foundation-preview` | `w1-ui01-foundation-preview` | SOLE của UI-01 (8 tệp) |
| UI-02 · W2 · #40 | FOUNDATION_READY · cùng full SHA W1 do UI-06 ký | `feat/w2-ui02-b2b-services` | `w2-ui02-b2b` | SOLE của UI-02 (4 tệp) |
| UI-03 · W2 · #40 | FOUNDATION_READY · cùng full SHA W1 do UI-06 ký | `feat/w2-ui03-home-jobs` | `w2-ui03-jobs` | SOLE của UI-03 (5 tệp) |
| UI-04 · W2 · #40 | FOUNDATION_READY · cùng full SHA W1 do UI-06 ký | `feat/w2-ui04-education` | `w2-ui04-education` | SOLE của UI-04 (3 tệp) |
| UI-05 · W2 · #40 | FOUNDATION_READY · cùng full SHA W1 do UI-06 ký | `feat/w2-ui05-about-contact` | `w2-ui05-about` | SOLE của UI-05 (8 tệp) |
| CMS-01 · #46 | W0 PASS + quyền ghi · cùng SHA W0 với UI-01 | `feat/cms01-flagship-foundation` | `cms01-foundation` | 3 tệp ở matrix, UI-06 giữ shell wrapper |
| CMS-02 · #46 | Contract CMS-01 đạt + receipt · pin full SHA foundation CMS | `feat/cms02-flagship-modules` | `cms02-modules` | 10 tệp module ở matrix |
| UI-06 · #43 | MODULES_READY và các delta đã bàn giao · SHA foundation đã khóa, manifest ghi SHA từng module | `integration/ui06-flagship-preview` | `w3-ui06-integrate` | 22 SOLE_SHARED |
| UI-07 · W4 · #40 | INTEGRATED_FOR_INDEPENDENT_QA · SHA candidate sạch | `qa/w4-ui07-flagship` | `w4-ui07-qa` | 1 SOLE_EVIDENCE |

Danh sách đường dẫn dùng để điền từng receipt nằm tại [ownership matrix](OWNERSHIP-MATRIX.md). Writer đọc lại HEAD, ghi agent ID, branch, full base/stage SHA, worktree và paths, rồi xác nhận trước edit đầu tiên. Khi nhả quyền, ghi full head, files changed, PR, log/test/evidence, delta còn mở và người nhận. Head lệch thì kiểm tra ancestry/diff lại trước khi tiếp tục.
