# Chọn model và cách đổi AI

**Tra cứu:** 29/11/2026 · Asia/Bangkok. Phân công là khuyến nghị kỹ thuật cho dự án, không phải bảng xếp hạng tuyệt đối. Môi trường chạy (Codex Cloud/Claude Code/Antigravity/Gemini Apps) khác tên model. Quyền của tài khoản phải được executor xác minh thực tế.

## Nguồn chính thức

| Nhà cung cấp | Nguồn đã kiểm tra | Điều xác minh được |
|---|---|---|
| OpenAI | [ChatGPT Work and Codex](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex), [Models](https://learn.chatgpt.com/docs/models), [GPT-6.2 Astra/Sol](https://learn.chatgpt.com/docs/whats-new/gpt-62-astra-sol) | GPT-6.2 Astra và Sol là lựa chọn hiện có; availability phụ thuộc gói/workspace; Astra dành cho việc khó và Sol cho việc thường xuyên theo hướng dẫn sản phẩm |
| Anthropic | [Claude Code model configuration](https://code.claude.com/docs/en/model-config) | Sonnet 5.5, Opus 5.5 có trong cấu hình Claude Code; model/alias tùy provider và phiên bản; không tự suy mọi gateway có cùng model |
| Google | [Gemini 4 Neon](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/), [Antigravity models](https://antigravity.google/docs/models) | Neon là model hiện có; Antigravity có Neon theo entitlement và Hydrogen trên mọi plan; khả năng/effort UI phụ thuộc host |

Không ghi model cũ như thể đó là lựa chọn mới nhất. Nếu mở prompt sau thời điểm tra cứu, kiểm picker và tài liệu hiện tại trước khi pin model. Không tự mua gói, tạo API key, bật billing hoặc chạy dịch vụ AI thật.

## Routing gợi ý

| Nhóm | Model/host | Lý do phân công của MASTER | Dùng mức suy luận |
|---|---|---|---|
| A | GPT-6.2 Sol / Codex | Đối chiếu tài liệu có cấu trúc và metadata | Mặc định; tăng chỉ khi gặp conflict khó |
| B | Gemini 4 Neon / Gemini Apps | Tổng hợp ảnh/video có tiếng và content có nguồn | Theo UI thực có; không giả định Apps có picker Medium |
| C | Gemini 4 Neon / Antigravity | Đề xuất visual/interaction và SDD, browser nếu được phép | High cho quyết định khó; không code app ở giai đoạn này |
| D | GPT-6.2 Astra / Codex Cloud | Contract state/SSR/locale, tích hợp nhiều module | High |
| E | Claude Sonnet 5.5 / Claude Code | Module UI có phạm vi và AC rõ | Medium; tăng khi cần |
| F | GPT-6.2 Sol / Codex | Luồng jobs/forms/leads được khóa scope | Mặc định hoặc High cho state/validation khó |
| G | Gemini 4 Neon / Antigravity | Composer mô phỏng và UX output tách biệt | Medium nếu có |
| H | Claude Opus 5.5 / Claude Code | Reviewer độc lập cho lỗi xuyên module và acceptance | Chuẩn bị mặc định; High ở lượt kiểm định khó |

Các lý do này là lựa chọn tổ chức công việc, không phải kết quả benchmark so sánh riêng trên Minh Đức.

## Fallback để không phát sinh mua sắm

- Chỉ có Codex: Astra cho D và review khó; Sol cho A/E/F/G. B/C có thể dùng model đang có với ảnh/video hoặc transcript đủ căn cứ; nêu rõ giới hạn input.
- Có Codex + Gemini: giữ B/C trên Google, modules còn lại dùng Sol/Astra nếu chưa có Claude.
- Không có Neon trong Antigravity: giữ contract, dùng model khả dụng đã xác minh (ví dụ Hydrogen nếu tài khoản có) hoặc chuyển task sang Codex/Sol; ghi model thực.
- Không có Opus: reviewer phiên riêng bằng Astra hoặc model đủ khả năng trong tài khoản; độc lập về người/phiên và evidence, không chỉ đổi tên model.
- Gemini Apps không ghi GitHub: B bàn giao đủ nội dung tệp, đánh BLOCKED_GITHUB_PUSH. MASTER/integrator có quyền lưu phiên bản GitHub rồi mới gọi canonical handoff hoàn tất.

Model khuyến nghị không phải điều kiện để buộc mua subscription. Chạy trong entitlement sẵn có vẫn có thể tiêu thụ quota/credits; không hứa chi phí bằng không. Không dùng API thật chỉ để minh họa CMS AI mock.

## Đổi AI mà không làm lại

1. Writer hiện tại ghi checkpoint, commit/push và xác minh remote SHA; nhả quyền file.
2. Writer mới đọc Issue/spec/receipt, đối chiếu remote HEAD/ancestry/owned paths, báo host/model thực tế.
3. Giữ approved scope và AC. Mọi thay đổi contract chung qua D; mọi thay đổi chức năng mới qua SDD/PO.
4. Một writer cho một tệp tại một thời điểm. E/F/G dùng branch/worktree riêng; D tiếp nhận từng diff đã kiểm.
5. Reviewer H đọc cùng commit tích hợp, chạy ca tái hiện độc lập, trả lỗi về owner. Không tạo hai nhóm cùng viết lại một tính năng để “so sánh AI” nếu không có nhu cầu riêng.

Issue + remote SHA + checkpoint chứng minh bàn giao GitHub. Chúng không chứng minh phiên MASTER có API điều phối task Codex Cloud; chưa có cầu nối đó được xác minh trong lượt này.
