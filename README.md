# An Lạc Số — Interactive HTML Wireframes (Giai đoạn 1)

Bộ wireframe tương tác mô hình **Nhà chùa (quản lý tro cốt & đặt lễ)**, đồng bộ từ `AnLacSo_BRD_GiaiDoan1.docx`, `SoDo_QuyTrinh_BRD_AnLacSo_GD1.drawio.xml` và `AnLacSo_GD1_Sitemap_TOBE.mm`.

## 1. Cách mở demo
1. Mở trực tiếp [index.html](index.html) bằng trình duyệt hiện đại (Chrome / Edge / Firefox / Safari).
2. Không cần build hay cài đặt server. Có thể chạy nhanh bằng Live Server hoặc mở qua đường dẫn `file://`.
3. **Lưu ý CDN:** Giao diện dùng Tailwind CSS CDN (`cdn.tailwindcss.com`), Google Fonts (`Inter`), Lucide Icons và Chart.js CDN — cần **kết nối Internet** để hiển thị đầy đủ CSS, icon và biểu đồ.

## 2. Danh sách file & 4 Role
| File | Role / Nội dung | Số màn hình / Tab | Trạng thái phạm vi |
| --- | --- | --- | --- |
| `index.html` | Cổng chọn nhanh 4 Role & tham chiếu vòng đời 6/7 trạng thái | 1 trang cổng | Trong phạm vi GĐ 1 |
| `01_web_admin.html` | Đơn vị quản lý Nhà chùa (Web Admin) | 10 màn hình | Trong phạm vi GĐ 1 |
| `02_zalo_mini_app.html` | Thân nhân (Zalo Mini App, khung 430px) | 7 màn hình | Trong phạm vi GĐ 1 |
| `03_nhan_vien_hien_truong.html` | Nhân viên hiện trường (khung 430px) | 3 màn hình | `[Chờ chốt phạm vi]` |
| `04_mo_rong_vppos.html` | Trang tưởng niệm công khai & Quản trị nền tảng VPPOS | 2 tab | `[Chờ chốt phạm vi]` |

## 3. Phân quyền RBAC sơ bộ (có hiệu lực thật trên UI)
> **Lưu ý:** Ma trận dưới đây là bản **RBAC sơ bộ phục vụ demo GĐ 1**, sẽ được rà soát và chốt chính thức trong tài liệu **SRS**.

### Web Admin (`01_web_admin.html`) — 4 vai trò nội bộ
Ký hiệu: **R** Xem · **W** Tạo/Sửa · **A** Duyệt/Đối soát · **—** Khóa/Ẩn.

| Phân hệ / Màn hình | Trụ trì | Thầy tri khách | Ban hộ tự | Thủ quỹ |
| --- | :---: | :---: | :---: | :---: |
| 1. Tổng quan vận hành | R/A | R | R | R |
| 2. Sơ đồ ô tro cốt (A) | W | W | R | R |
| 3. Lưu giữ & An vị (B) | W/A | W | R/A | R |
| 4. Hồ sơ Hương linh & CCCD (C) | W/A | W | R (ẩn CCCD) | — (ẩn CCCD) |
| 5. Lịch âm & Lễ sắp tới (D) | W | W | R | R |
| 6. Đơn đặt lễ (E) | W/A | W | R | R |
| 7. VietQR, Đối soát & Sổ công đức (F) | A | R | A | W/A |
| 8. Khóa lễ & Sớ Cầu Siêu PDF (G) | W/A | W | R | — |
| 9. Camera & Nhật ký ảnh (H) | W | W | R | — |
| 10. Cảnh báo 5 bước (I) | W/A | W | R | — |

- **Khóa an toàn lõi (áp dụng cho cả `Trụ trì`):** Không thể bỏ qua bước xếp lịch & bằng chứng NV quét đúng QR + chụp ảnh trực tiếp trước khi `Xác nhận an vị` (`BR-ALS-05`), và không thể tắt 3 cảnh báo bắt buộc.

### Zalo Mini App (`02_zalo_mini_app.html`) — 2 nhóm quyền thân nhân
- **`Người đại diện` (Chủ hồ sơ):** Mở toàn quyền sửa thông tin chính, báo mất thẻ QR, đổi chủ hồ sơ, chọn ô trống đăng ký mới, hủy giữ chỗ, gia hạn, yêu cầu di dời và duyệt/thu hồi thành viên gia đình.
- **`Thành viên gia đình`:** Tự động disable các nút đặc quyền chủ hồ sơ (kèm ghi chú khóa ngay trên control), đóng/reset modal đăng ký đang mở nếu chuyển quyền; vẫn xem hồ sơ, lịch âm, đặt lễ, thanh toán đơn lễ, xem camera/ảnh và cài đặt nhắc cá nhân.

## 4. Ghi chú dữ liệu mẫu (Mock Data)
- Ngày giả lập thống nhất: **21/12/2026 (`12/11 Bính Ngọ`)**.
- Quy ước mã: `ALS-HD-2026-xxx` (Hợp đồng), `ALS-DL-2026-xxx` (Đơn đặt lễ), `ALS-CS-2026-xxx` (Chăm sóc).
- Chi tiết lịch sử rà soát & đối chiếu BRD xem tại `../wireframes_audit.txt`.
