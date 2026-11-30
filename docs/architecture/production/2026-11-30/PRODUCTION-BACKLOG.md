# Production Roadmap & Backlog · Candidate

Mốc **01/12/2026** dành cho Sprint P1 nếu Production Implementation Gate được PO duyệt. Các sprint dưới là thứ tự phụ thuộc đề xuất. Release date và effort được lập sau khi sizing với đội và khóa baseline thương mại. Flagship prototype W0–W5 chạy theo [MASTER #40](https://github.com/Kenbinhoainam/WebMinhDuc/issues/40).

| Giai đoạn | Mục tiêu và dependency |
|---|---|
| P0 · Review | Gói P-ARCH + ADR + Sprint P1 scope. PO duyệt tracker #16, repo, AC, quyền thực thi, người chịu trách nhiệm |
| P1 · Foundation và F01 | Đi qua Next → Spring → PostgreSQL → ADMIN với synthetic data. Hợp đồng tối thiểu, CI, audit và preview theo điều kiện |
| P2 · Public và Editorial | Đi song song: route/SEO/i18n + CMS content/revisions/translation/media. Public reads nối approved publish và map Flagship đúng SHA trước UI sign-off |
| P3 · Việc làm, tuyển sinh, tiếp nhận | Job/filter/close; 6 queue. F03 dedupe. F04/F06 private attachments nếu được duyệt. Trạng thái và chuyển người phụ trách. Public PII intake sau cổng riêng |
| P4 · Vận hành, QA và UAT | Sheets 6 tab, thông báo, privacy/restore, test đa thiết bị, runbook và quyền phát hành. UAT trước live |
| Sau MVP | Thêm advanced CMS, AI hoặc cache/search engine theo PARCH-PO-09 và điều kiện trong ADR |

P0 là blocker, P1 là phần candidate thiết yếu cho lát cắt, P2 là phần tiếp theo theo phạm vi duyệt, P3 là mở rộng cần quyết định riêng. Các mã `PE` gom epic. Mỗi mã `PB` là một Issue candidate để MASTER cấp owner và scope sau gate.

| ID · Epic / Feature | Story và technical task | Phụ thuộc | Acceptance dự kiến | Ưu tiên · Risk |
|---|---|---|---|---|
| PB-01 · PE1 Foundation / Repo | Developer dựng sạch Next, Spring và PG theo pins. Tạo wrapper, lockfile, local compose và CI PR | PARCH-PO-01/02, base/source repo xác nhận | Clean clone chạy build/test chuẩn, app endpoints readiness hoạt động trong local/CI, logs không secret. AC-22 · HD-01/04 | P0 · Toolchain incompatibility |
| PB-02 · PE1 / Contract & migration | FE/BE chia sẻ OAS slice, Flyway và seed synthetic, contract fixtures, architecture boundaries | PB-01 + contract P1 | OAS valid, generated types reproducible, migrate clean/upgrade test thành công, API Problem Details nhất quán. AC-08/22 | P0 · Drift và migration fail |
| PB-03 · PE2 Public / B2B F01 | Doanh nghiệp xem dịch vụ mẫu và gửi nhu cầu. Next form + server validation + idempotency + receipt, persist source và một queue | PB-02 + PO-05 slice | Required/optional đúng hợp đồng, cùng key/payload một record, invalid input/failure rõ ràng. AC-03/07–09 | P1 · Retry gây ghi trùng |
| PB-04 · PE3 CMS / Auth & F01 inbox | ADMIN thử nghiệm mở queue F01, xem record và history. Spring session JDBC, CSRF, audit, isolation | PB-01/02/03 + PO-04 boundary | Session rotate/revoke, anonymous/cross-origin denied, synthetic record hiển thị đúng group, audit không payload. AC-10/11/16 | P1 · Lộ CMS hoặc dữ liệu |
| PB-05 · PE7 Ops / Preview pipeline | Ops dùng CI build provenance, staging guarded, deploy same digest, synthetic smoke và receipt | PB-01–04 + PO-07/08 staging | Full Public/CMS slice, digest và URL trace được, restore local disposable fixture. AC-20–22 · HD-07/09 | P1 · Preview target chưa có |
| PB-06 · PE2 Public / Routing & i18n | Người dùng mở 7/14 và năm locale, navigation, canonical, responsive, redirects. Cập nhật mapping Flagship | PB-01/02 + PO-03, W0–W5 freeze cho UI | Route map, locale fallback và SEO tests theo spec, asset rights verified. AC-01–04/17/23 | P1 · URL và bản dịch đổi |
| PB-07 · PE3 CMS / Editorial | ADMIN soạn, xem thử, review, publish/unpublish và quản lý bản dịch. Revision/locale, media references, cache updates | PB-02/04/06 + PO-03/04 | Draft cách ly, publish atomically, translation review/SEO đúng locale, preview no-cache. AC-04/10/17 | P1 · Draft leak |
| PB-08 · PE4 Jobs & Education / Public reads | Ứng viên tìm việc và chương trình. Taxonomy, query/index theo từng phương án tuyển, publish window, stable jobId, prospective URL | PB-02/06/07 + PO-03/05 | Lọc tổ hợp chỉ khớp trên cùng phương án, trạng thái đóng/hết hạn nhất quán từ read tới submit, enrollment một nguồn. AC-05/06 | P1 · Race job close |
| PB-09 · PE5 Leads / Intake & queues | Sáu nhóm gửi đúng form. Triển khai F02–F06, status history, owner, normalized IDs, consent/source records | PB-02/04/08 + PO-05/06 | Schema chính xác, nhận hồ sơ bền vững, chuyển trạng thái có audit, opt-in/notice theo bản duyệt. AC-07–11/16 | P1 · Sai nghĩa nghiệp vụ, PII |
| PB-10 · PE5 / F03 dedupe | ADMIN tìm, review, merge cùng phone+job, theo dõi lịch sử | PB-08/09 + PO-05 | Nhóm trùng theo đúng khóa, khác job độc lập, DB concurrency/write audit, chặn xuất tương ứng. AC-12/13 | P1 · Race merge/export |
| PB-11 · PE6 Media / Private attachments | ADMIN tải CV/hồ sơ hợp lệ F04/F06, worker xử lý quarantine/scan, cleanup lifecycle | PB-09 + PO-05/06 + storage/scan phê duyệt | Chỉ ADMIN đọc, đúng 3 tệp / 5 MB mỗi tệp / 15 MB tổng theo byte policy, quarantine/timeouts có outcome. AC-15/16 | P1 nếu duyệt · PII/malware |
| PB-12 · PE5 / Sheets và email | ADMIN chạy xuất, thấy blockers và có thể manual retry. Export ledger, 6 tabs, notify in-CMS/email, sandbox | PB-09/10 + PO-05/06 vendor | Dedupe preflight, journal/external stable key, schedule blocked → notify → manual retry, không tự chạy bù. AC-13/14/16 | P1 nếu duyệt · Ghi lặp và external data |
| PB-13 · PE7 Ops / Release & restore | Operator restore DB+media, rollout/rollback, production cutover, retention and log alerts | PB-05/07–12 theo scope + PO-06/07/08 | Restore đạt RPO/RTO đã duyệt, production manifest, rollback preview thành công, owners biết quy trình. AC-20–22 · HD-02/03/07/09/10 | P0 trước live · Downtime |
| PB-14 · PE8 QA / UAT & handover | QA chạy AC từng journey, đại diện thiết bị thật, đo performance, training ADMIN và bàn giao | PB-06–13 theo scope + PO-08 | Nghiệm thu theo case/version, blocker đóng, tài liệu đúng audience và asset rights, sign-off PO. AC-01–24 · HD-01–14 | P0 trước live · UAT gap |
| PB-15 · PE9 Optional / Advanced | Story riêng cho advanced CMS, AI, non-Core external hoặc search/cache enhancement | PO-09 và SDD/ADR đo được | AC-25–27 riêng hiệu lực khi duyệt, vendor, quyền privacy/cost review, opt-in. | P3 · Scope creep |

**Definition of Done áp dụng từng story:** requirement/AC version và owner xác minh, mã theo đúng phạm vi, contract/migration/test tương ứng, CI và evidence thực, không secret/PII trong artifact, SHA remote và PR rõ ràng, preview/full integration đúng gate khi thay đổi ứng dụng. PO sign-off theo phase. Xem [Sprint P1](SPRINT-1-PRODUCTION-BRIEF.md), [Test Strategy](TEST-STRATEGY.md) và [PO decisions](PO-DECISIONS.md).
