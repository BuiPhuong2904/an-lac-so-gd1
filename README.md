# An Lạc Số - Interactive HTML Wireframes (Giai đoạn 1)

Bộ wireframe tương tác mô hình **Nhà chùa (quản lý tro cốt & đặt lễ)**, đồng bộ từ `AnLacSo_BRD_GiaiDoan1.docx`, `SoDo_QuyTrinh_BRD_AnLacSo_GD1.drawio.xml` và `AnLacSo_GD1_Sitemap_TOBE.mm`.

## 1. Cách mở demo
1. Mở trực tiếp [index.html](index.html) bằng trình duyệt hiện đại (Chrome / Edge / Firefox / Safari).
2. Không cần build hay cài đặt server. Có thể chạy nhanh bằng Live Server hoặc mở qua đường dẫn `file://`.
3. **Lưu ý CDN:** Giao diện dùng Tailwind CSS CDN (`cdn.tailwindcss.com`), Google Fonts (`Inter`), Lucide Icons và Chart.js CDN - cần **kết nối Internet** để hiển thị đầy đủ CSS, icon và biểu đồ.

## 2. Danh sách file & vai trò
| File | Role / Nội dung | Số màn hình / Tab | Trạng thái phạm vi |
| --- | --- | --- | --- |
| `index.html` | Trang chủ công khai (nội dung lấy từ màn Nội dung trang chủ của Web Admin) | 1 trang | Trong phạm vi GĐ 1 |
| `auth.html` | Đăng nhập & đăng ký, tự chuyển đến đúng kênh theo vai trò | 2 tab | Trong phạm vi GĐ 1 |
| `portal_gia_dinh.html` | Hồ sơ gia đình trên web (Người đại diện, Thành viên gia đình) | 4 tab + Thông tin cá nhân | Trong phạm vi GĐ 1 |
| `01_web_admin.html` | Đơn vị quản lý Nhà chùa (Web Admin) | 11 màn hình + Thông tin cá nhân | Trong phạm vi GĐ 1 |
| `02_zalo_mini_app.html` | Thân nhân (Zalo Mini App, khung 430px) | 7 màn hình + Thông tin cá nhân | Trong phạm vi GĐ 1 |
| `03_nhan_vien_hien_truong.html` | Nhân viên hiện trường (khung 430px) | 3 màn hình + Chi tiết công việc, Thông tin cá nhân | `[Chờ chốt phạm vi]` |
| `04_mo_rong_vppos.html` | Trang tưởng niệm công khai & Quản trị nền tảng VPPOS | 2 tab | `[Chờ chốt phạm vi]` |
| `als_store.js` | Kho dữ liệu demo dùng chung (localStorage): dữ liệu, tài khoản, phiên đăng nhập | - | Trong phạm vi GĐ 1 |

### Chức năng bổ sung
- **Web Admin:** Nội dung trang chủ (nội dung, bảng giá, ngân hàng); sơ đồ 10.000 ô theo Tháp → Tầng → Phòng → Tủ có phân trang; lọc theo ngày và trạng thái; xác minh giấy tờ; quy trình 6 bước và gộp hồ sơ hương linh; cấu hình camera; nhật ký liên hệ trong cảnh báo 5 bước.
- **Gia đình (Web & Mini App):** theo dõi tiến trình hồ sơ 6 bước; đặt lễ 2 bước trên Mini App.
- **NV hiện trường:** bấm thẻ việc để xem chi tiết. Nút hoàn thành chỉ mở khi đủ checklist theo loại việc, quét đúng mã QR và chụp ảnh trực tiếp. Hai mục Quét QR và Chụp ảnh do ứng dụng tự đánh dấu.
- **Thông tin cá nhân (cả 4 kênh):** sửa họ tên, số điện thoại và đổi mật khẩu. Web Admin ghi Audit Log cho các thao tác này.

## 3. Phân quyền RBAC sơ bộ (có hiệu lực thật trên UI)
> **Lưu ý:** Ma trận dưới đây là bản **RBAC sơ bộ phục vụ demo GĐ 1**, sẽ được rà soát và chốt chính thức trong tài liệu **SRS**.

### Web Admin (`01_web_admin.html`) - 4 vai trò nội bộ
Ký hiệu: **R** Xem · **W** Tạo/Sửa · **A** Tạo/Sửa và Duyệt/Đối soát.

| Phân hệ / Màn hình | Trụ trì | Thầy tri khách | Ban hộ tự | Thủ quỹ |
| --- | :---: | :---: | :---: | :---: |
| 1. Tổng quan vận hành | A | R | R | R |
| 2. Nội dung trang chủ | A | W (trừ ngân hàng) | R | R |
| 3. Sơ đồ ô tro cốt (A) | A | W | R | R |
| 4. Lưu giữ & An vị (B) | A | W | R | R |
| 5. Hồ sơ Hương linh & CCCD (C) | A | W (ẩn CCCD) | R (ẩn CCCD) | R (ẩn CCCD) |
| 6. Lịch âm & Lễ sắp tới (D) | A | W | R | R |
| 7. Đơn đặt lễ (E) | A | W | R | R |
| 8. Khóa lễ & Sớ Cầu Siêu PDF (G) | A | W | R | R |
| 9. VietQR, Đối soát & Sổ công đức (F) | A | R | A | W |
| 10. Camera & Nhật ký ảnh (H) | A | W | R | R |
| 11. Cảnh báo 5 bước (I) | A | W (trừ bước 5) | W (trừ bước 5) | R |

Mọi vai trò đều tự sửa được Thông tin cá nhân và mật khẩu của mình. Bước 5 của Cảnh báo chỉ `Trụ trì` được duyệt.

- **Khóa an toàn lõi (áp dụng cho cả `Trụ trì`):** Không thể bỏ qua bước xếp lịch & bằng chứng NV quét đúng QR + chụp ảnh trực tiếp trước khi `Xác nhận an vị` (`BR-ALS-05`), và không thể tắt 3 cảnh báo bắt buộc.

### Zalo Mini App (`02_zalo_mini_app.html`) - 2 nhóm quyền thân nhân
- **`Người đại diện` (Chủ hồ sơ):** Mở toàn quyền sửa thông tin chính, báo mất thẻ QR, đổi chủ hồ sơ, chọn ô trống đăng ký mới, hủy giữ chỗ, gia hạn, yêu cầu di dời và duyệt/thu hồi thành viên gia đình.
- **`Thành viên gia đình`:** Tự động disable các nút đặc quyền chủ hồ sơ (kèm ghi chú khóa ngay trên control), đóng/reset modal đăng ký đang mở nếu chuyển quyền; vẫn xem hồ sơ, lịch âm, đặt lễ, thanh toán đơn lễ, xem camera/ảnh và cài đặt nhắc cá nhân.

## 4. Ghi chú dữ liệu mẫu (Mock Data)
- Ngày giả lập thống nhất: **21/12/2026 (`13/11 Bính Ngọ`)**.
- Quy ước mã: `ALS-HD-2026-xxx` (Hợp đồng), `ALS-DL-2026-xxx` (Đơn đặt lễ), `ALS-CS-2026-xxx` (Chăm sóc).
- Chi tiết lịch sử rà soát & đối chiếu BRD xem tại `../wireframes_audit.txt`.
