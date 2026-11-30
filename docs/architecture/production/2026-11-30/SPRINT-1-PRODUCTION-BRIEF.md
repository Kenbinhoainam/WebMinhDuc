# Sprint P1 Production Brief · Candidate

**Mục tiêu bắt đầu:** 01/12/2026 theo Asia/Bangkok, sau Production Implementation Gate. Sprint này mở đầu production engineering. Sprint 1 Discovery, Sprint 2 prototype và W1–W5 được theo dõi riêng. Thời lượng đề xuất 5 ngày làm việc kể từ ngày cấp quyền. PO và đội chốt capacity, người chịu trách nhiệm và ưu tiên ở gate.

## Kết quả Sprint

Lát cắt B2B thực thi từ trang dịch vụ Next.js với nội dung tổng hợp qua form F01 có validation tới Spring Boot và PostgreSQL, hiện lại trong ADMIN bằng quyền thử nghiệm đã được duyệt. Cùng commit có contract version, migration, test, traceability và bằng chứng preview nếu đủ quyền staging. Dựng được clean clone và xét được sprint kế tiếp dựa trên số liệu.

| Work item | Người chịu trách nhiệm đề xuất | Đầu ra và nghiệm thu | Dependency |
|---|---|---|---|
| PB-01 Foundation | Web lead + API lead, một owner tích hợp | Clean build từ pins, package boundaries, PostgreSQL ephemeral cho test, local development docs và check CI mới | PO-01/02, repo/base xác nhận |
| PB-02 Contract và migration | API lead + Data lead | Duyệt OAS slice gồm public service read, F01 intake và tối thiểu session/inbox ADMIN. Migration test fresh và upgrade, synthetic seeds valid. Problem Details và retry contract test | PB-01 |
| PB-03 Public F01 | Web lead + API lead | Có một trang dịch vụ với một F01 inline, lỗi trường và receipt trung thực, idempotency/concurrency test và source được persist. Layout dùng nội dung tổng hợp | PB-02, F01 rules duyệt |
| PB-04 CMS inbox | API lead + CMS UX lead | CMS Vietnamese, quyền ADMIN thử nghiệm, session/CSRF lifecycle, F01 lọc đúng queue, audit khi xem hoặc thao tác đã duyệt. Ba ca guest bị chặn, success và logout | PB-02/03, auth boundary |
| PB-05 Staging/quality | DevOps + QA độc lập | End-to-end trên exact SHA và môi trường synthetic. Preview full slice nếu target/quyền đã chốt, validate runtime/cache/routing/migration, receipt ghi digest, revision và URL | PB-01–04, staging owner |

## Biên Sprint

- Cần môi trường disposable local/CI và, tùy quyền đã duyệt, staging synthetic. Production DB, PII thật, form khác F01, Sheets, AI, inbox nhiều role và rollout live có milestone sau.
- Định tuyến canonical đầy đủ, design pixel mapping Flagship, content import và lịch dịch theo phạm vi PO chốt sau W0–W5. P1 dùng route candidate cho đúng một trang dịch vụ và form. Public/CMS UI vẫn đáp ứng keyboard, tiếng Việt, thiết bị hẹp.
- Sprint chỉ triển khai những mục PO ghi trong biên bản exact SHA. [OpenAPI Candidate](OPENAPI-CONTRACT-CANDIDATE.yaml) mô tả các contract ngoài Sprint để review theo work item.

## Thứ tự và kiểm tra

D1 xác minh gate, runtime pins, source/base, setup repo, xác nhận OAS slice. D2–D3 chạy song song Web/UI, API/Data và harness integration theo contract freeze. D4 tích hợp, chạy negative/concurrency/roles, build artifact và preview nếu staging được ủy quyền. D5 QA độc lập và PO xem demo staging, ghi backlog findings theo severity.

### Acceptance cho lát cắt

1. Clean clone đúng SHA chạy build và test trên runtime đã ghim. Runtime/Testcontainers kiểm PostgreSQL thật ở local/CI với dữ liệu tổng hợp.
2. F01 valid trả ID/receipt sau commit, F01 invalid hiển thị field error. Retry cùng idempotency key/payload ổn định, request thay payload với cùng key xử lý theo contract, không có thành công giả khi DB rollback.
3. ADMIN synthetic đăng nhập và thấy record đúng queue, guest và origin trái phép bị chặn, logout thu hồi session, log/audit kiểm tra không leak PII hay session.
4. Chạy ca responsive keyboard/focus ở mobile 390 px và desktop 1440 px tối thiểu, thêm browser/viewport dựa trên [Test Strategy](TEST-STRATEGY.md).
5. DevOps gửi preview evidence theo policy và QA ghi exact SHA. Nếu target/credential staging vướng, báo đúng blocker, kèm evidence local/CI và tiêu chí còn chờ. PO quyết định replan, GitHub Issue phản ánh trạng thái thật.

Trước dispatch, MASTER điền [PO gate receipt](PO-DECISIONS.md#biên-bản-tối-thiểu-cho-production-implementation-gate), sau đó mở các work item đã được cấp quyền theo [Agent Relay](REPOSITORY-STRUCTURE.md#hướng-dẫn-agentssdd-cho-codex-gemini-và-agent-khác). Link [Production Backlog](PRODUCTION-BACKLOG.md) và [tracker #16](https://github.com/Kenbinhoainam/WebMinhDuc/issues/16).
