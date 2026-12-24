Dự án: Wireframe demo HTML thuần cho hệ thống "An Lạc Số", nằm trong thư mục Wireframe.

Quy tắc bắt buộc khi sửa code:
1. Đọc trực tiếp file trong thư mục trước khi sửa; chỉ sửa đúng các file thuộc đợt hiện tại, không tạo lại file từ đầu và không cắt bớt tính năng cũ.
2. Giữ nguyên stack hiện có: HTML + Tailwind CDN 3.4.17 + Lucide Icons + Chart.js (ở Web Admin) + font Inter + bảng màu wood (#1D1613, #2B211D, #3D2F2A, #54423B, #FAF7F2) và cam vàng theo logo VP Pagoda, giữ tên lớp `gold` (#FA9C14, #DB7400, #A34700, #FFB733, #FFF8EC). Logo: `images/vp-pagoda-logo.png`.
3. Giữ nguyên toàn bộ luồng hiện có: phiên đăng nhập & phân luồng (auth.html), RBAC 4 vai trò nội bộ (Trụ trì, Thầy tri khách, Ban hộ tự, Thủ quỹ), 2 vai trò gia đình (Người đại diện, Thành viên gia đình), NV hiện trường (chặn quét sai QR & chặn thư viện ảnh), Audit Log và đồng bộ localStorage qua als_store.js (key: ALS_DEMO_STATE_V1).
4. Khi thêm key mới vào SEED trong als_store.js: bắt buộc bổ sung fallback/backfill trong hàm ensure() để tương thích localStorage cũ, không làm crash trang khi chưa bấm Reset.
5. Không lưu chuỗi base64 ảnh dung lượng lớn vào localStorage; với upload giấy tờ/di ảnh, chỉ lưu metadata (tên file, loại, kích thước, thời gian tải) và dùng URL.createObjectURL cho xem trước trong phiên.
6. Hiệu năng DOM: với sơ đồ quy mô 10.000 ô tro cốt, tuyệt đối không render 10.000 node cùng lúc — bắt buộc gom nhóm theo cây (Tháp -> Tầng -> Phòng -> Tủ) kết hợp phân trang (tối đa 50–100 ô mỗi lần hiển thị).
7. Copy giao diện bằng tiếng Việt vận hành tự nhiên, không lồng mã kỹ thuật thô (như enum nội bộ) ra nhãn người dùng cuối trừ chỗ có toggle nhãn R/W/A.
8. Sau khi sửa xong, tự kiểm tra lỗi cú pháp JS (node --check với file .js và parse các khối <script> inline trong file .html đã sửa), rồi tóm tắt ngắn: file đã sửa, thay đổi chính và các bước cần test trên trình duyệt.
