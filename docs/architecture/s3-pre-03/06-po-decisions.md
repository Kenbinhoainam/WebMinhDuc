# 06 — Consolidated PO Decision Batch (`S3-PRE-03`)

**Status:** `READY_FOR_SINGLE_PO_DECISION` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

Bảng này **thay thế** [24-po-decision-register.md](../s3-pre-02/24-po-decision-register.md) khi duyệt. Giữ ID `S3-PO-01..13` để truy vết, thêm `S3-PO-14`. Mỗi dòng có **phương án mặc định**: nếu PO trả lời "Đồng ý mặc định" cho một ID, executor áp dụng đúng phương án đó.

## 1. Cách trả lời (một comment trên Issue #62)

```text
S3-PRE-03 decision @ <SHA của Draft PR S3-PRE-03>
S3-PO-01: APPROVE (P0 + P1 synthetic)
S3-PO-02: OPTION B (private repo <tên>)   | hoặc OPTION A
S3-PO-03..14: DEFAULT                      | hoặc ghi ngoại lệ từng ID
```

## 2. Phân loại theo thời điểm bắt buộc

| Thời điểm | Quyết định | Ghi chú |
|---|---|---|
| **Trước local development (P0)** | `S3-PO-01`, `S3-PO-02` | Chỉ hai quyết định này chặn việc code. Không cần VPS, domain, credentials hay tài khoản bên thứ ba |
| Trước module tương ứng | `S3-PO-03` (P2), `S3-PO-05` (P3; F01 dùng mặc định từ P1), `S3-PO-06` (P3; F01 dùng mặc định từ P1), `S3-PO-08` (P4), `S3-PO-10` (P4), `S3-PO-14` (P2) | Mặc định cho phép code với dữ liệu tổng hợp trước khi PO xác nhận chi tiết |
| Trước staging / Preview production-track | `S3-PO-09`, `S3-PO-04` (tài khoản thật đầu tiên trên staging) | Chưa có thì P1 kết thúc với `BLOCKED_PREVIEW_CONFIG` + bằng chứng CI |
| **Trước dữ liệu thật** | `S3-PO-07` (cứng), `S3-PO-04`, `S3-PO-06` (bot protection) | Không nhận hồ sơ thật khi chưa có Privacy Notice + retention |
| Trước Live release | `S3-PO-11`, release approval theo Preview-First Policy (`source_sha` + digest) | |
| Hoãn | `S3-PO-12` | |
| Ủy quyền | `S3-PO-13` | Có hiệu lực cùng `S3-PO-01` |

## 3. Decision batch

| ID | Chủ đề | Phương án mặc định (khuyến nghị) | Phương án thay thế | Chi phí | Thời điểm |
|---|---|---|---|---|---|
| **S3-PO-01** | Duyệt kiến trúc + Production Implementation Gate cho P0/P1 | Duyệt blueprint đã tinh chỉnh (`s3-pre-02` + `s3-pre-03`, ưu tiên `s3-pre-03` khi mâu thuẫn), ADR candidate `S3-ADR-015..024` và sửa đổi `001..014` theo [05](./05-adr-candidates.md); cho phép thực thi **Wave P0 + P1 với dữ liệu tổng hợp** theo [07](./07-p0-contracts.md)/[08](./08-p1-contracts.md) | Yêu cầu sửa trước khi mở P0 | $0 license | **Trước P0** |
| **S3-PO-02** | Vị trí production source | **Option B — repo private mới** (ví dụ `Kenbinhoainam/MinhDucWeb-Platform`) cho source + tài liệu private; `WebMinhDuc` public giữ prototype/Live và tracker đã làm sạch; Issue production có thể ở repo private, tóm tắt công khai được phép ở #62/#16. Khuyến nghị GitHub Pro (~\$4/tháng) để có branch ruleset trên repo private; gitleaks là required check | **Option A** — monorepo trong `WebMinhDuc` public (\$0; mọi cấu hình bảo mật, logic kinh doanh, sơ đồ hạ tầng công khai vĩnh viễn; DEC-013 đã yêu cầu private cho tài liệu nguyên bản) · Option C — chuyển `WebMinhDuc` sang private (hỏng Live GitHub Pages trên gói Free) — không khuyến nghị | B: \$0–4/tháng | **Trước P0** |
| S3-PO-03 | URL/canonical/fallback 5 ngôn ngữ, người duyệt bản dịch | `vi` root; `/en`, `/zh` (`zh-Hans`), `/ko`, `/ja`; fallback `vi` có nhãn, `noindex`, canonical → `vi`, loại khỏi sitemap/hreflang; bản dịch đánh `STALE` khi `vi` **publish** bản mới; bất kỳ ADMIN được duyệt (ghi `approved_by`); PO chỉ định người rà từng ngôn ngữ trước Live | Ép fallback ngay khi `vi` đổi; dịch máy tự publish | nhân sự dịch | Trước P2 |
| S3-PO-04 | Xác thực ADMIN | **Local account + bcrypt + TOTP bắt buộc**, 2–5 tài khoản định danh, throttle theo (username, IP), self-lock/last-admin, bootstrap bằng lệnh one-off trên server; P1 code đầy đủ với tài khoản tổng hợp. OIDC (Google Workspace/Entra) là lớp bổ sung nếu PO có IdP | OIDC làm chính ngay; mật khẩu không MFA (không chấp nhận) | \$0 | Trước tài khoản thật (staging) |
| S3-PO-05 | Quy tắc nghiệp vụ F01–F06 | **F01 (dùng từ P1):** trạng thái `NEW → IN_PROGRESS → CLOSED` + mở lại, `resultNote` khi đóng, `serviceCode` là trường ngữ cảnh (không tính vào 6 trường tùy chọn). **F03:** chỉ job đã publish, mở, không nội bộ; hạn nộp tính đến `23:59:59` ICT; trùng → chỉ lead mới bị giữ khỏi export, gộp có survivor (`MERGED`). **F04:** ứng viên nội bộ, liên kết mã job nội bộ tùy chọn. **F06:** chương trình đóng → `422 PROGRAM_CLOSED` | Chặn toàn bộ export khi có trùng; xóa cứng bản trùng | \$0 | F01: xác nhận trước staging; còn lại trước P3 |
| S3-PO-06 | Điện thoại, giới hạn tệp, chống bot | E.164 `+84`; F01/F02 nhận di động **và** cố định, F03–F06 chỉ di động (**thay đổi so với prototype** vốn chỉ nhận di động cho mọi form — `src/sharedformvalidation.ts:12`); tệp `5,000,000` B/tệp, `15,000,000` B tổng, ≤3 tệp; P1: honeypot + rate limit (30/10 phút/IP, 5/10 phút/IP+SĐT); **Cloudflare Turnstile** trước khi staging mở công khai (Altcha self-host nếu không muốn phụ thuộc) | Chỉ honeypot; reCAPTCHA; 5 MiB | \$0 | F01 mặc định từ P1; Turnstile trước dữ liệu thật |
| **S3-PO-07** | Privacy Notice, retention, erasure | Privacy Notice có version, consent bắt buộc trên F01–F06; PO chốt số tháng lưu (đề xuất 12–24 tháng hồ sơ không tuyển, 5 năm audit không PII); erasure xóa PII DB + tệp + ghi đè dòng Sheets; ứng dụng **không khởi động ở profile prod** nếu thiếu cấu hình retention | Lưu vô thời hạn; soft delete | rà soát pháp lý | **Bắt buộc trước dữ liệu thật** |
| S3-PO-08 | Quét malware F04/F06 | ClamAV container đồng bộ trước `201`, fail-closed; bật từ P4 (VPS 8 GB khi đó); trước P4 F04/F06 chỉ nhận văn bản | Tắt upload ở MVP; dịch vụ scan trả phí | RAM +~1.5 GB | Trước P4 |
| S3-PO-09 | VPS, domain, Preview production-track, RPO/RTO | **Staging = Preview**: 1 VPS 4 GB (~\$10–20/tháng) + DNS `preview.<domain>`, `cms-preview.<domain>`, Basic Auth, dữ liệu tổng hợp; sửa bổ sung Preview-First Policy cho production track (preview = staging chạy cùng image digest). Production: VPS 4 vCPU/8 GB khi bật upload, `pg_dump` hàng giờ + restic off-host (~\$5/tháng), **RPO ≤ 1 giờ, RTO ≤ 4 giờ**, restore drill hàng tháng | Cloudflare preview production-track (không chạy được CMS/API); Managed DB/K8s | ~\$15–25/tháng staging; ~\$30–50/tháng prod | Trước staging (cuối P1); **không** chặn P0 |
| S3-PO-10 | Google Sheets | Service Account, một Spreadsheet 6 tab `F01`–`F06`, lịch hằng ngày cấu hình (`mdv.export.cron`, mặc định `18:00` ICT), **append-once theo `reference_code`** (thay đổi sau khi xuất không đồng bộ ngược ở MVP), lỗi hiển thị banner CMS + heartbeat; **không email** ở MVP | OAuth cá nhân; mirror hai chiều; email cảnh báo (cần `S3-PO-12`) | \$0 | Trước P4 |
| S3-PO-11 | QA thiết bị/UAT | 4 viewport (1440/1280/768/375) chụp pixel + 9 chiều rộng kiểm overflow; Chromium/WebKit/Firefox; WCAG 2.1 AA + bàn phím; người nghiệm thu 5 ngôn ngữ do PO chỉ định | Chỉ Chrome desktop | thiết bị/BrowserStack ngắn hạn | Trước UAT/Live |
| S3-PO-12 | Email, AI, analytics, advanced CMS | **DEFERRED** | Mở từng mục bằng phụ lục | — | Khi mở |
| S3-PO-13 | Ủy quyền kỹ thuật | Executor tự quyết chi tiết trong phạm vi ADR được duyệt + CI xanh: tên class, cấu trúc nội bộ package, pattern trong bảng [04 §4.7](./04-refined-blueprint.md), thư viện trong ma trận `03a/03b`. **Không** được: thêm dependency ngoài ma trận, đổi module/contract công khai, đổi phạm vi, deploy Live | PO duyệt từng thư viện | \$0 | Cùng `S3-PO-01` |
| **S3-PO-14** (mới) | Tài sản bên thứ ba từ mirror HR2B | Production **không** chứa tệp từ `public/mirror/www.hr2b.com/**` (CSS theme, font, ảnh); hình thức Live đạt bằng CSS/tài sản của Minh Đức hoặc có giấy phép; CI chặn đường dẫn mirror. Ảnh nhân sự tuân thủ #63 | Dùng lại tài sản mirror (rủi ro bản quyền — DEC-008) | \$0 | Trước P2 (port trang) |

## 4. Những gì PO **không** cần làm để bắt đầu P0/P1

Không mua VPS, không cấp domain, không tạo tài khoản Cloudflare/Google, không cung cấp secret. P0/P1 chạy hoàn toàn local + CI với dữ liệu tổng hợp (`example.com`, `+8490000000x`, `DEMO-…`).
