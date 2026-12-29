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
| `01_web_admin.html` | Đơn vị quản lý Nhà chùa (Web Admin) | 18 màn hình + Thông tin cá nhân | Trong phạm vi GĐ 1 |
| `02_zalo_mini_app.html` | Thân nhân (Zalo Mini App, khung 430px) | 8 màn hình + Thông tin cá nhân | Trong phạm vi GĐ 1 |
| `03_nhan_vien_hien_truong.html` | Nhân viên hiện trường (khung 430px) | 3 màn hình + Chi tiết công việc, Thông tin cá nhân | `[Chờ chốt phạm vi]` |
| `05_super_admin.html` | Super admin (đã gộp Quản trị VPPOS) | 5 thẻ | `[Chờ chốt phạm vi]` |
| `als_store.js` | Kho dữ liệu demo dùng chung (localStorage): dữ liệu, tài khoản, phiên đăng nhập | - | Trong phạm vi GĐ 1 |
| `als_moves.js` | Biểu mẫu đổi ô, chuyển khỏi chùa dùng chung cho Mini App và web gia đình | - | Trong phạm vi GĐ 1 |
| `als_excel.js` | Đọc và tạo file Excel ngay trên trình duyệt (nhập hồ sơ giấy, xuất báo cáo) | - | Trong phạm vi GĐ 1 |

### Chức năng bổ sung
- **Web Admin:** Nội dung trang chủ (nội dung, bảng giá, ngân hàng); sơ đồ 10.000 ô theo Tháp → Tầng → Phòng → Tủ có phân trang; lọc theo ngày và trạng thái; xác minh giấy tờ; quy trình 6 bước và gộp hồ sơ hương linh; cấu hình camera và xử lý sự cố camera; nhật ký liên hệ trong quy trình nhắc hạn 5 bước.
- **Web Admin (mới):** tiếp nhận yêu cầu của gia đình; sửa, đổi giờ, hủy và hoàn thành khóa lễ; in Sớ bổ sung; thiết lập cảnh báo và nhật ký gửi tin; 5 báo cáo xuất Excel/PDF; tài khoản nội bộ; in và cấp lại Thẻ An Vị, mã QR tại ô, hợp đồng; nhập hồ sơ giấy từ Excel; nhắc ô lâu chưa chăm sóc.
- **Web Admin (nhóm vận hành):** Dịch vụ & Gói lễ (một danh sách dùng chung cho Mini App, Trang chủ, Hồ sơ gia đình và quầy); Gia đình & Khách hàng; Sổ tro cốt & Kiểm kê ô; Cấu hình vận hành (giữ chỗ, hạn chốt, quy ước ngày âm); Khoản còn phải thu; lịch giỗ, tuần thất tự tính; cảnh báo tự tạo và thông báo chung; in giấy ký gửi, biên nhận thu tiền, phiếu công đức, biên bản nhận / trả.
- **Nhắc tự gửi:** khóa lễ, ngày giỗ, tuần thất và hợp đồng sắp hết hạn tự gửi khi tới số ngày đặt ở Thiết lập cảnh báo; cảnh báo tự tạo không gửi thêm nếu gia đình đã được nhắc cùng việc trong đợt đó. Bản demo chưa có máy chủ nên các việc tự chạy này diễn ra khi mở Web Admin.
- **Số tạm tính, chờ nhà chùa chốt (sửa ở màn Cấu hình vận hành):** giữ ô 48 giờ, tự trả ô đang tắt; chốt đơn ghi Sớ trước 2 giờ, đơn có mâm lễ trước 24 giờ; mãn tang 27 tháng (đang tắt); chờ gia đình phản hồi 3 ngày; giữ ô 12 tháng sau hạn, khu thờ chung 24 tháng, tạm gửi 30 ngày. Giá ô đôi (21, 35, 79 triệu) và gói dài hạn 30 năm cũng là tạm tính.
- **Gia đình (Web & Mini App):** theo dõi tiến trình hồ sơ 6 bước; đặt lễ 2 bước trên Mini App; một đơn ghi nhiều hương linh; mời thành viên; gửi và theo dõi yêu cầu (báo mất thẻ, đổi chủ, đổi ô trong chùa, chuyển khỏi chùa, dữ liệu cá nhân); cài đặt Mini App chia 3 tab; xem tin từ nhà chùa; lưu cài đặt cảnh báo.
- **NV hiện trường:** mặc định chỉ hiện việc của mình; báo sự cố; báo không quét được QR. Bấm thẻ việc để xem chi tiết. Nút hoàn thành chỉ mở khi đủ checklist theo loại việc, quét đúng mã QR và chụp ảnh trực tiếp. Hai mục Quét QR và Chụp ảnh do ứng dụng tự đánh dấu.
- **Đồng ý dữ liệu cá nhân:** các phiếu có thu thông tin đều có ô đồng ý để trống sẵn (`mountConsent`), kèm thông báo và quy định lưu giữ; lần đồng ý được ghi vào `consentLogs`.
- **Tiền thừa và hoàn tiền:** Thủ quỹ ghi ý gia đình, trả lại hoặc hoàn tiền phải được Trụ trì duyệt (`BR-ALS-21`).
- **Ô đôi:** mỗi hương linh có ngày mất riêng (`profile.soul2`); thêm người thứ hai từ thẻ của ô trên Sơ đồ ô.
- **Thông tin cá nhân (cả 4 kênh):** sửa họ tên, số điện thoại và đổi mật khẩu. Web Admin ghi Audit Log cho các thao tác này.

### Cập nhật 29/12 (góp ý đợt 1)
- Menu Web Admin gom 18 màn thành 8 mục; Tổng quan có khối **Việc cần làm hôm nay**; thiết lập cảnh báo ẩn sau **Thiết lập nâng cao**.
- Sơ đồ ô có **Quản lý tháp**: thêm, đổi tên, ngừng dùng, xóa tháp chưa có dãy ô (khóa `towers` trong `als_store.js`).
- Hồ sơ gia đình là sơ đồ vợ chồng (`spouseId`), cha mẹ - con và anh chị em (`parentId`); dữ liệu mẫu có thêm `HL-15`, `HL-16`, bấm chọn người thì cả trang đổi theo (`selectProfile`), dùng chung `ALSMoves.familyTree`; dữ liệu mẫu thêm `HL-13`, `HL-14` (dữ liệu cũ tự được bổ sung).
- Người đại diện gửi được yêu cầu **Gửi thêm hương linh** vào ô đôi còn chỗ; thêm xong thì yêu cầu tự đóng.
- Ô chọn gói thời hạn chỉ ghi thời hạn, phí hiện ở dòng bên dưới.

### Cập nhật 29/12 (chuyển ô hàng loạt)
- **Sơ đồ ô → Chuyển ô hàng loạt:** chọn khu cần dời và khu chuyển đến (tháp, tầng, phòng, dãy); hệ thống ghép ô trống cùng loại theo thứ tự, báo chỗ thiếu và ô không chuyển được (khóa `moveBatches` trong `als_store.js`).
- Thầy tri khách hoặc Trụ trì lập đợt, chỉ Trụ trì duyệt và hủy. Ngày chuyển cách ít nhất 15 ngày (`opsConfig.moveNoticeDays`, số tạm tính); gia đình nhận tin, không phải đóng phí.
- **NV hiện trường:** quét QR ô cũ, ô mới, chụp ảnh từng hũ; báo vướng được. Ô cũ chỉ trả sau khi chuyển xong hũ đó; hợp đồng giữ nguyên trạng thái, không kích hoạt lại từng cái.
- Quy tắc chùa tự dời ô **chưa có trong BRD và hợp đồng**, cần bổ sung và hỏi người phụ trách pháp lý.

### Cập nhật 29/12 (tài khoản gia đình)
- Gia đình dùng **một đăng nhập** của Người đại diện. Vai Thành viên gia đình đang **ẩn**, chưa xóa (`MEMBERS_ENABLED` trong `als_store.js`, thuộc tính `data-member-ui`). Các mô tả 2 nhóm quyền thân nhân bên dưới là bản cũ.
- Người đại diện khai **người kế thừa** (chưa có quyền gì). Chùa duyệt đề nghị, hoặc Trụ trì chuyển quyền từ chi tiết hồ sơ sau khi đối chiếu giấy tờ. Mọi hồ sơ chuyển một lần, tài khoản cũ bị khóa, người nhận chưa có tài khoản thì được cấp mật khẩu tạm.
- `xem_le.html`: **link xem lễ** không cần đăng nhập, không hiện thông tin cá nhân, hết hạn sau ngày lễ. Bản demo chỉ mở được trên cùng trình duyệt vì chưa có máy chủ.

### Cập nhật 29/12 (Mini App dễ dùng)
- Mini App mở vào **Trang đầu** với 4 nút lớn: Xem người thân, Đặt lễ, Đóng phí, Gọi nhà chùa. Thanh dưới thêm mục Trang đầu; các màn cũ giữ nguyên.
- Đóng phí mở khoản đang chờ; khi không còn khoản chờ mà ô sắp hết hạn thì mở phiếu gia hạn.

- Trang đầu và tất cả các màn chính của Mini App dùng chung kiểu: thẻ bo lớn, chữ to; chỉ Trang đầu có ảnh đầu trang; Thông tin cá nhân mở thành một trang ngay trong khung điện thoại (kiểu chung nằm trong khối `<style>` cuối phần head của `02_zalo_mini_app.html`).

### Cập nhật 29/12 (Super admin)
- `05_super_admin.html` gộp luôn trang Quản trị VPPOS: **Danh sách đơn vị**, **Gói & phân hệ** (9 phân hệ A–I), **Tin nhắn Zalo** (trần gửi, Zalo OA, mẫu tin), **Thuật ngữ**, **Số liệu tổng hợp**. Thao tác được lưu và ghi nhật ký.
- Tài khoản mẫu: `0900000009` / `123456`. Không vào được trang quản trị của chùa và không thấy hồ sơ gia đình.
- `04_mo_rong_vppos.html` là bản cũ, còn trong thư mục nhưng không còn link.
- Phân hệ mới lưu cấu hình, chưa ẩn menu ở trang của chùa. Tạm ngưng đơn vị mới đổi trạng thái trong danh sách.

### Cập nhật 29/12 (thư người kế thừa, ô đôi)
- Khai người kế thừa **bắt buộc email**; thư mô phỏng gửi khi khai và khi chuyển quyền (không gửi thư thật).
- Trụ trì **tách một người khỏi ô đôi**: chuyển sang ô trống (dùng tiếp hạn cũ, không thu phí, an vị lại) hoặc đưa khỏi chùa.
- **Tái hôn**: gia phả ghi thêm "Vợ / chồng trước", nối bằng nét đứt.
- [Chờ leader chốt] phí và điều kiện pháp lý khi tách ô đôi.

## 3. Phân quyền RBAC sơ bộ (có hiệu lực thật trên UI)
> **Lưu ý:** Ma trận dưới đây là bản **RBAC sơ bộ phục vụ demo GĐ 1**, sẽ được rà soát và chốt chính thức trong tài liệu **SRS**.

### Web Admin (`01_web_admin.html`) - 4 vai trò nội bộ
Ký hiệu: **R** Xem - **W** Tạo/Sửa - **A** Tạo/Sửa và Duyệt/Đối soát.

| Phân hệ / Màn hình | Trụ trì | Thầy tri khách | Ban hộ tự | Thủ quỹ |
| --- | :---: | :---: | :---: | :---: |
| 1. Tổng quan vận hành | A | R | R | R |
| 2. Nội dung trang chủ | A | W (trừ ngân hàng) | R | R |
| 3. Sơ đồ ô tro cốt (A) | A | W | R | R |
| 4. Lưu giữ & An vị (B) | A | W | R | R |
| 5. Hồ sơ Hương linh & CCCD (C) | A | W (ẩn CCCD) | R (ẩn CCCD) | R (ẩn CCCD) |
| 6. Gia đình & Khách hàng | A | W | R | R |
| 7. Sổ tro cốt & Kiểm kê | A | W | W | R |
| 8. Lịch âm & Lễ sắp tới (D) | A | W | R | R |
| 9. Dịch vụ & Gói lễ | A | W | R | R |
| 10. Đơn đặt lễ (E) | A | W | R | R |
| 11. Khóa lễ & Sớ Cầu Siêu PDF (G) | A | W | R | R |
| 12. VietQR, Đối soát & Sổ công đức (F) | A | R | R | W (trừ tài khoản ngân hàng) |
| 13. Camera & Nhật ký ảnh (H) | A | W | R | R |
| 14. Cảnh báo & Nhắc nhở (I) | A | W (trừ bước 5) | W (trừ bước 5) | R |
| 15. Yêu cầu gia đình | A | W | R | R |
| 16. Báo cáo | A | R | R | R |
| 17. Tài khoản nội bộ | A | R | R | R |
| 18. Cấu hình vận hành | A | W | R | R |

Mọi vai trò đều tự sửa được Thông tin cá nhân và mật khẩu của mình. Bước 5 của quy trình nhắc hạn, an vị ngoại lệ, duyệt thiếu giấy tờ, chuyển khu thờ chung, lễ thủy táng, tài khoản nhận tiền và tài khoản nội bộ chỉ `Trụ trì` được duyệt.

- **Khóa an toàn lõi (áp dụng cho cả `Trụ trì`):** Không thể bỏ qua bước xếp lịch & bằng chứng NV quét đúng QR + chụp ảnh trực tiếp trước khi `Xác nhận an vị` (`BR-ALS-05`), không thể kích hoạt an vị khi chưa ghi sổ nhận tro cốt, và không thể tắt 3 cảnh báo bắt buộc (sắp hết hạn, tiền đã về, khóa lễ đổi giờ hoặc hủy).
- **An vị ngoại lệ khi không quét được QR:** nhân viên chọn lý do, nhập tay đúng mã ô và chụp ảnh trực tiếp → `Trụ trì` xem ảnh, ghi lý do, duyệt → hồ sơ mang nhãn "An vị ngoại lệ - chưa quét QR", có ghi Audit và tự giao việc in lại mã, quét bổ sung. Quét xong nhãn mới được gỡ.

### Zalo Mini App (`02_zalo_mini_app.html`) - 2 nhóm quyền thân nhân
- **`Người đại diện` (Chủ hồ sơ):** Mở toàn quyền sửa thông tin chính, báo mất thẻ QR, đổi chủ hồ sơ, chọn ô trống đăng ký mới, hủy giữ chỗ, gia hạn, yêu cầu đổi ô hoặc chuyển khỏi chùa và mời/duyệt/thu hồi thành viên gia đình.
- **`Thành viên gia đình`:** Tự động disable các nút đặc quyền chủ hồ sơ (kèm ghi chú khóa ngay trên control), đóng/reset modal đăng ký đang mở nếu chuyển quyền; vẫn xem hồ sơ, lịch âm, đặt lễ, thanh toán đơn lễ, xem camera/ảnh và cài đặt nhắc cá nhân.

## 4. Ghi chú dữ liệu mẫu (Mock Data)
- Ngày trong dữ liệu mẫu tính theo ngày trên máy lúc tạo hoặc bấm **Đặt lại**, nên không bị cũ khi demo.
- Quy ước mã: `ALS-HD-<năm ký>-xxx` (Hợp đồng), `ALS-DL-2026-xxx` (Đơn đặt lễ), `ALS-CS-2026-xxx` (Chăm sóc).
- Chi tiết lịch sử rà soát & đối chiếu BRD xem tại `../wireframes_audit.txt`.
