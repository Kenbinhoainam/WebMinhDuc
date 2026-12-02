# 10 — Implementation Readiness Checklist (`S3-PRE-03`)

**Status:** `IMPLEMENTATION_READY_PENDING_PO_APPROVAL` · **Date:** `2026-12-02` · **Review base:** `6c9530082f04c4e85d8c29ca35c1903f2adc8e9d` · **Writer receipt:** [Issue #62 comment 7338589004](https://github.com/Kenbinhoainam/WebMinhDuc/issues/62#issuecomment-7338589004)

## 1. Đặc tả đủ để code (P0/P1)

| # | Hạng mục | Trạng thái | Nguồn |
|---|---|---|---|
| 1 | Cấu trúc thư mục & workspace | READY | [04 §3](./04-refined-blueprint.md) |
| 2 | Ranh giới package / module + `allowedDependencies` | READY | [04 §4.1–4.2](./04-refined-blueprint.md) |
| 3 | API công khai giữa module (P0/P1: `AuditLog`, `AdminDirectoryApi`) | READY | [07 P0-05](./07-p0-contracts.md), [08 P1-04](./08-p1-contracts.md) |
| 4 | Quy ước đặt tên (Java, DTO, migration, bảng, npm scope) | READY | [04 §4.2, §9](./04-refined-blueprint.md) |
| 5 | Coding standards (Boot 4 idioms, entity, transaction, pattern) | READY | [04 §4.5–4.8](./04-refined-blueprint.md); phần không mâu thuẫn của `19` |
| 6 | Chiến lược migration DB + seed | READY | [04 §9](./04-refined-blueprint.md) |
| 7 | OpenAPI contract P1 (operations, schemas) | READY (nội dung) — YAML viết ở P0-07 | [08 §2](./08-p1-contracts.md) |
| 8 | Quy ước lỗi (RFC 9457 + `ErrorCode`) | READY | [04 §4.8, §6.2](./04-refined-blueprint.md), [08 §2.3](./08-p1-contracts.md) |
| 9 | DTO conventions | READY | [04 §4.2](./04-refined-blueprint.md) |
| 10 | Validation (client = server test vector) | READY | [04a §1.1](./04a-critical-flows.md), [07 P0-07/08](./07-p0-contracts.md) |
| 11 | Transaction boundaries | READY | [04a §0](./04a-critical-flows.md) |
| 12 | Business invariants F01 + auth | READY (`DEFAULT` chờ xác nhận trước staging) | [04a §1–2, §5](./04a-critical-flows.md) |
| 13 | Test strategy theo wave | READY | [07](./07-p0-contracts.md) P0-10/11, [08](./08-p1-contracts.md) P1-08 |
| 14 | Code ownership | READY | [09](./09-ownership.md) |
| 15 | Dependency baseline đã xác minh | READY | [03a](./03a-frontend-dependencies.md), [03b](./03b-backend-dependencies.md) |
| 16 | UI/UX F01 + CMS | READY (spec); thiết kế chi tiết ở P1-01 song song code | [08 §4](./08-p1-contracts.md) |
| 17 | Bảo toàn Live visual | READY (quy trình golden + port nguyên văn) | [04 §8](./04-refined-blueprint.md), [07 P0-06](./07-p0-contracts.md) |
| 18 | Nhất quán ERD ↔ API ↔ flow ↔ requirement cho P1 | READY | [04a §11](./04a-critical-flows.md), [08 §2–3](./08-p1-contracts.md) |
| 19 | Đặc tả P2–P5 | PARTIAL — quy tắc chính ở [04a §3–10](./04a-critical-flows.md); task contract viết khi mở wave | — |

## 2. Cổng trước khi bắt đầu từng mốc

| Mốc | Điều kiện | Trạng thái hiện tại |
|---|---|---|
| Bắt đầu P0 (local) | `S3-PO-01` APPROVE; `S3-PO-02` chọn repo; writer receipt P0 trên Issue | **Chờ PO** |
| Bắt đầu P1 | P0 exit criteria ([07](./07-p0-contracts.md)) | Chưa bắt đầu |
| Preview/staging | `S3-PO-09` (VPS 4 GB + DNS + Basic Auth); `S3-PO-04` cho tài khoản thật đầu tiên | Chờ PO; nếu chưa có → `BLOCKED_PREVIEW_CONFIG` |
| Dữ liệu thật | `S3-PO-07` (notice + retention), `S3-PO-06` Turnstile, `S3-PO-04`, restore drill đạt, #63 hoàn tất phần liên quan | Chờ PO |
| Live | `S3-PO-11`, release approval trên đúng `source_sha` + digest theo Preview-First Policy | Chờ PO |

## 3. Blocker còn tồn tại

| Code | Mô tả | Ai gỡ |
|---|---|---|
| `PO_DECISION_PENDING` | `S3-PO-01`, `S3-PO-02` chưa duyệt → chưa được code | PO |
| `BLOCKED_PREVIEW_CONFIG` (dự kiến cuối P1) | Chưa có VPS/DNS cho Preview production-track (`S3-PO-09`) | PO |
| `BLOCKED_PRIVACY` (trước dữ liệu thật) | Privacy Notice/retention chưa duyệt (`S3-PO-07`); #63 đang xử lý riêng | PO / người được ủy quyền |
| Không có blocker kỹ thuật | Mọi phiên bản trong baseline tồn tại và tương thích theo `engines`/`peerDependencies`/BOM đã đọc; 3 điểm cần chứng minh bằng smoke ở P0 (Flyway 12.11 × PG 18.7, Node 26, Java 25) | Agent P0 |

## 4. QA độc lập gói tài liệu S3-PRE-03

Reviewer read-only (subagent `arch-auditor`, độc lập ngữ cảnh với tác giả) kiểm 12 tài liệu theo 7 tiêu chí. Vòng 1: Versions **PASS**, Links **PASS**, Privacy **PASS**, Hard constraints **PASS**; Consistency **FAIL** (4 High), Mermaid **FAIL** (1 sơ đồ), Implementability **FAIL** (10 khoảng trống). Integrator đã sửa toàn bộ trong cùng nhánh trước commit:

| Nhóm lỗi vòng 1 | Cách xử lý |
|---|---|
| F01 public POST sẽ bị CSRF 403 | Hai `SecurityFilterChain` có thứ tự, owner file rõ ràng; AC "POST không cookie → 201" ([04a §5](./04a-critical-flows.md), [07 P0-04](./07-p0-contracts.md), [08 P1-04](./08-p1-contracts.md)) |
| Trùng allowed paths trong P0 | Loại trừ tường minh (Dockerfile, `styles/live`, `audit/**`, `contract/**`); `audit/package-info.java` thuộc P0-05; CMS đóng gói vào image Caddy ([07](./07-p0-contracts.md), [09](./09-ownership.md)) |
| `application*.yml` và `pom.xml` không có owner ở P0-05/P1 | P0-04 sở hữu cấu hình và khai báo trước toàn bộ dependency P0+P1 |
| Harness conformance, route CMS | Harness ở P0-10; P0-03 đăng ký sẵn route lazy |
| Role DB, retention vs staging, QR, consent route/mã lỗi, rate-limit trước normalize, asset `/_astro` preview, mã 413/415, honeypot, hash idempotency, timeout tuyệt đối, Origin allowlist, `close_reason` khi mở lại, CHECK `service_code` | Bổ sung đặc tả ở [04 §9](./04-refined-blueprint.md), [04a](./04a-critical-flows.md), [08](./08-p1-contracts.md) |
| Vòng 2: QR còn sót ở P1-05, pin Node, thứ tự chain `denyAll`, khóa cấu hình P1 do P0-04 khai báo trước, `implementedOperations` cho harness, GRANT trong migration P1, init role cho Testcontainers | Đã sửa; reviewer vòng 2: Versions, Links, Mermaid, Privacy, Hard constraints, Implementability **PASS**; Consistency PASS sau sửa dòng QR |
| Sai ID tham chiếu, Mermaid `;`, số operation, template quyết định, mẫu dữ liệu tổng hợp, stylelint/boundaries không nhất quán, pin Node Docker | Đã sửa |

Bằng chứng xác minh phiên bản (truy vấn registry/Maven Central/Adoptium/Docker Hub/GHSA ngày `2026-12-02`) được đính kèm dạng comment trên Draft PR S3-PRE-03 (link ghi trong checkpoint của PR).

## 5. Trạng thái mục tiêu

`IMPLEMENTATION_READY_PENDING_PO_APPROVAL` — không cần thêm vòng nghiên cứu nếu không có blocker nghiêm trọng. PO duyệt một lần ([06](./06-po-decisions.md)) trước khi mở Wave P0/P1.
