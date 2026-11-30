# PO Decisions · MDV2-PARCH v0.1.0-CANDIDATE

**Trạng thái:** các dòng dưới đang chờ quyết định. KT01–KT06 đã có chọn lựa tại [#16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16). Ghi mỗi quyết định đã duyệt vào GitHub với PO, ngày giờ Asia/Bangkok, hạng mục cho phép, evidence ID, SHA, người thực hiện và điều kiện còn mở. Tài liệu thương mại/quyền riêng tư đầy đủ dùng nơi được PO cấp quyền. PR public ghi ID, phiên bản hoặc trạng thái chia sẻ được.

| ID | Chủ đề và đề xuất để PO chọn | Chi tiết cần xác nhận và tác động | Hạn quyết định |
|---|---|---|---|
| PARCH-PO-01 | **Duyệt riêng baseline architecture và production MVP/commercial.** Đề xuất chỉ cấp quyền thực thi Sprint P1 trên lát cắt F01 với dữ liệu tổng hợp | Chốt bản MDV2-REQ, ma trận in/out/conditional theo form/module, AC/HD, các điều kiện cung cấp nội dung, hạ tầng, chi phí và hỗ trợ qua tài liệu riêng. Giữ mã quyết định công khai. Chốt owner, base SHA, thời điểm cho phép start và preview | Production Implementation Gate |
| PARCH-PO-02 | **Duyệt ADR kỹ thuật** theo [register](ADR-REGISTER.md). Đề xuất modular monolith, một Next app, PostgreSQL/Flyway và OpenAPI 3.1 | Chốt pins và compatibility/security preflight, contract slice được authorize, vị trí mã production public/private, ngưỡng kích hoạt Redis/Meilisearch ghi theo số liệu | Production Implementation Gate |
| PARCH-PO-03 | **Sitemap, nội dung, locale và mapping Flagship.** Đề xuất 7/14, VI gốc, năm ngôn ngữ và một chương trình có nhiều lối vào | Chốt route/canonical/redirect, sitemap dual entry, ID/địa bàn/job expiry, nội dung dịch bắt buộc, reviewer từng ngôn ngữ, quyền media/brand và mapping đúng SHA sau W0–W5. P1 chỉ cần route và nội dung tổng hợp đã khóa cho lát cắt | Slice route trước P1, phần còn lại trước từng wave/UI UAT |
| PARCH-PO-04 | **ADMIN và danh tính.** Đề xuất một loại role, tài khoản cá nhân, server-side session, CMS origin riêng | Chốt nhà cung cấp IdP hay local MFA, account lifecycle, người sở hữu và recovery, dạng session API. P1 cho phép harness local/staging tổng hợp có kiểm soát theo phạm vi duyệt nếu MFA production chưa chốt | Biên auth/test trước P1. Phương thức đăng nhập và MFA trước quyền thật |
| PARCH-PO-05 | **F01–F06, trạng thái và Sheets.** Đề xuất giữ schema và H3 đã ghi, F03 nhóm trùng theo điện thoại chuẩn hóa + stable job ID, chặn export khi còn trùng trong phạm vi đã chốt | Chốt phone, source/UTM, F05 Other/Not sure, transition/reopen, assignment, merge canonical, race với close/export, one tab/form, target owner, schedule/timezone, schema/cột, append/update/delete, khóa idempotency và độ rộng chặn. ADMIN và email nhận thông báo trước manual retry. Quy tắc tệp theo Sprint 1 là nhu cầu nghiệp vụ. AC-15 v1.2 vẫn ghi chờ chốt thay đổi về tệp, nên PO ghi riêng phạm vi và các quyết định byte/scan trước work item | Hành vi F01 tối thiểu trước P1. Chốt chi tiết trước work item liên quan, Sheets trước pilot |
| PARCH-PO-06 | **Privacy, upload và vendor processing.** Đề xuất tệp hồ sơ private, policy theo nhóm dữ liệu, backup expiry, xóa/đối soát export | Chốt tư vấn pháp lý/người phụ trách, mục đích và cơ sở xử lý, thông báo/đồng ý, retention và xử lý hồ sơ không tuyển, nơi lưu và nhà thầu nhận dữ liệu, file scanner, cách cách ly tệp, xóa/hợp nhất log/audit, incident và quyền truy cập. Đối chiếu F09 trước khi mở PII | Trước triển khai intake với dữ liệu thật, bật uploads hoặc external vendor |
| PARCH-PO-07 | **VPS, staging, backup và vận hành.** Đề xuất một VPS production có off-host backup và một staging riêng | Chốt provider/khu vực, dung lượng ban đầu, chi phí, quyền DNS/TLS, runner/reviewer, on-call, rollback, backup custody và mục tiêu RPO/RTO theo kiểm thử | Staging owner và preview path trước công việc phụ thuộc preview. Quyền và RPO/RTO trước production |
| PARCH-PO-08 | **QA/UAT và phê duyệt phát hành.** Đề xuất [Test Strategy](TEST-STRATEGY.md), Preview-First và release manifest exact SHA/digest | Chốt thiết bị vật lý đại diện, browser version, PERF-01, accessibility baseline, nguồn AC private, người nghiệm thu, tiêu chí no-go và quyền release/rollback | AC slice trước P1. Ma trận đầy đủ trước UAT và live |
| PARCH-PO-09 | **Advanced CMS, AI và tích hợp ngoài.** Đề xuất backlog riêng | Chốt từng use case, dữ liệu gửi đi, evaluator, chi phí và opt-in. Chốt ngoài phạm vi MVP hoặc mở SDD riêng từng mục | Trước khi code hoặc bật bất kỳ tích hợp tùy chọn nào |

## Biên bản tối thiểu cho Production Implementation Gate

```text
Candidate revision / review SHA:
Approved ADR IDs and pins / compatibility evidence:
Approved requirements & commercial baseline IDs and revision:
Approved Sprint P1 work items and acceptance cases:
Approved source repo, branch and base SHA:
Lead implementer, independent QA and preview custodian:
Pending items and explicitly permitted slice boundaries:
PO, time (Asia/Bangkok), decision and authorized start:
```

PO có thể duyệt P1 theo lát cắt và giữ các mục cần thiết cho phase sau ở trạng thái Pending. Cho phép dùng dữ liệu thử nghiệm, cấp quyền truy cập staging, tiếp nhận hồ sơ thật, và release yêu cầu phê duyệt đúng cổng tương ứng.
