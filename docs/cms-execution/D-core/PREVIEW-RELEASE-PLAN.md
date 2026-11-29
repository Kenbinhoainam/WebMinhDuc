# Kế hoạch preview CMS riêng

Preview chờ phê duyệt đích và audience sau H2. Nguồn lấy theo SHA cố định trong [INTEGRATION-HANDOFF.md](INTEGRATION-HANDOFF.md). Bản hiện tại được kiểm bằng server loopback trong runner.

| Hạng mục | Phụ trách và thao tác |
|---|---|
| Đích và quyền | MASTER/PO xác nhận một site preview riêng trên ChatGPT Sites theo workflow dự án, cung cấp site ID và audience hạn chế. D xác minh đích trước khi sử dụng quyền publish. |
| Nguồn và artifact | D checkout sạch đúng SHA H2, cài theo lockfile và chạy lại build. Ghi full SHA, runtime, profile mount/origin, thời gian UTC+07 và SHA-256 artifact. Nếu site preview ở root, dùng profile chỉ định origin hợp lệ theo hướng dẫn repo, kiểm lại asset URLs và canonical trên artifact đó. |
| Chỉ mục và dữ liệu | Xác minh `noindex, nofollow`, robots và audience. Dùng dữ liệu mô phỏng trong phiên, chạy reset giữa các demo. |
| Smoke trên đích | Kiểm tra truy cập thật bằng phiên của người được cấp quyền, các route ADMIN vi/en/ja, 5 ngôn ngữ công khai, receipt F03, ảnh, SEO và reset trong SPA. Biên nhận phải có source SHA, checksum, site/deployment ID, revision, URL, audience và evidence mở URL. |
| Quay lui | Ghi revision preview trước khi cập nhật. Nếu sai source, đích/audience hoặc hành trình chính, owner quay về revision được ghi. Nếu đây là site preview mới, thu hồi riêng bản preview đó rồi kiểm truy cập lại. |

Chủ đích là một site preview riêng có quyền xem được duyệt. Website và URL public hiện hữu nằm ngoài phạm vi phát hành của chặng D4–D5.
