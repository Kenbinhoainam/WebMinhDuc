# Repository Structure · Candidate

Giữ `Kenbinhoainam/WebMinhDuc` làm hệ thống ghi nhận quyết định, issue và bằng chứng public-safe. Phương án mặc định là monorepo cho mã có quyền công khai. Nếu PO yêu cầu mã production riêng tư, mở destination do PO cấp quyền và dùng public tracker ghi ID/SHA có thể chia sẻ. Tài liệu thương mại, PII, secret và bằng chứng restricted theo [privacy boundaries](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/governance/privacy-boundaries.md).

```text
WebMinhDuc/
  AGENTS.md
  CONTRIBUTING.md
  docs/
    architecture/production/2026-11-30/
    requirements/  specifications/  acceptance/  traceability/  decisions/
    ai/relay/
  apps/
    web/
      src/app/              # App Router, public và CMS route groups
      src/components/       # UI primitives và design tokens
      src/features/         # Public/CMS domain-oriented presentation
      src/lib/              # API client, i18n, runtime helpers
      tests/
    api/
      src/main/java/        # Spring Boot, package theo domain
      src/main/resources/db/migration/
      src/test/
  contracts/
    openapi/                # Hợp đồng đã duyệt và chính sách phiên bản
  infra/
    local/  deploy/         # Compose và manifest tương ứng môi trường
  tests/
    e2e/                    # Hành trình cross-app với dữ liệu tổng hợp
  .github/workflows/
```

Đường dẫn tài liệu candidate chỉ định vị kiến trúc. Khi qua gate, PO chốt lần promote schema sang `contracts/openapi/` có link ngược về SHA candidate. Prototype tiếp tục dùng đường dẫn hiện tại và pipeline riêng. Sau khi có FLAGSHIP SHA và kế hoạch archive/redirect duyệt, issue migration mới có thể thay đổi chỗ ở của source prototype.

| Biên sở hữu | Quy ước |
|---|---|
| `apps/web/**` | TypeScript strict, component server mặc định, client cho tương tác. Generated contract client có vùng riêng, regenerate deterministic và CI check diff. CSS/tokens test a11y theo viewport |
| `apps/api/**` | Java package theo domain. REST adapter → use case → ports. JPA/SQL là implementation detail. DTO tách entity. Test transaction/concurrency tại PostgreSQL, lưu UTC, hiển thị theo múi giờ nghiệp vụ |
| `contracts/openapi/**` | Cập nhật contract + validation + consumer/provider tests trong cùng change set hoặc gom theo issue cross-module có owner |
| `infra/**`, pipeline | DevOps owns. Actions chỉ theo quyền tối thiểu, environment tách secrets. Test scripts đọc được, artifact và image provenance |
| `docs/**`, `tests/e2e/**` | Spec owner và QA độc lập. Test ID gắn AC, exact SHA và evidence. Hợp đồng cross-module có một integrator |

## Hướng dẫn AGENTS/SDD cho Codex, Gemini và agent khác

1. Đọc [AGENTS.md](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/AGENTS.md), [Agent Relay](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/ai/multi-agent-protocol.md) và [Task Contract](https://github.com/Kenbinhoainam/WebMinhDuc/blob/0ae3b3e4c836ffdd06c7ccc87c2d450bcbd164ab/docs/ai/relay/TASK-CONTRACT.md). Prompt phải đủ để runner khác đọc trên GitHub và chạy bằng checkout mới.
2. MASTER gắn Issue, exact spec/ADR SHA và PO gate, base ref/SHA, paths được ghi, deliverable, AC, reviewer và scope. Chỉ một writer cho mỗi nhóm paths. Agent nghiên cứu đọc cùng baseline qua immutable ref.
3. Dùng branch/worktree riêng từ base đã xác minh. Lockfile, wrapper, spec và migration checksums đi cùng mã thay đổi. Flyway migration đã chạy được điều chỉnh bằng phiên bản tiếp theo, có test upgrade.
4. PR liên kết Issue, ghi path/diff, tác động contract, migration, privacy, test command + exit code và giới hạn QA. Fetch lại remote SHA, so diff, đặt Draft PR cho review. Dữ liệu logs/fixtures là tổng hợp.
5. Sau khi PO cho phép preview ứng dụng, tích hợp full Public + CMS, gửi exact source SHA, digest, revision, audience, smoke/QA và URL theo quyền truy cập. Record riêng cho merge, release và rollback.
