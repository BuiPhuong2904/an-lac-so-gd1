# Đối chiếu góp ý của leader với code hiện tại

- **Phạm vi:** nhánh `fix/dot-1-audit-fixes`, commit `69b8414`. Số dòng trong báo cáo theo commit này.
- **Cập nhật 24/12/2026:** đã sửa 4 điểm ở mục 3, 7, 8, 13 (chưa commit), đánh dấu **[Đã sửa]** bên dưới.
- **Kết quả sau cập nhật:** **9 mục Đủ, 4 mục Một phần** (trước đó 7 và 6), không có mục Thiếu hoặc Lệch yêu cầu.
- **Cách kiểm:** đọc code các màn liên quan, chạy thử trên trình duyệt với dữ liệu mẫu vừa đặt lại, kiểm cú pháp `als_store.js` và script của 7 file HTML (không lỗi).
- **Ký hiệu:** `01:764` là file bắt đầu bằng `01`, dòng 764. `store` là `als_store.js`. **[Chạy thử]** là đã thao tác thật; các mục khác dựa trên đọc code.

## 1. Bảng tổng hợp

| # | Góp ý | Trạng thái | Điểm còn thiếu chính |
| --- | --- | --- | --- |
| 1 | Nội dung trang chủ theo SaaS / Platform | **[Một phần]** | Chỉ sửa được một phần trang, cho một chùa |
| 2 | Sơ đồ 10.000 ô, CRUD | **[Đủ]** | - |
| 3 | Lưu giữ & An vị: lưu hồ sơ, tải lên | **[Một phần]** | Đã nhận tệp gia đình từ cả 3 kênh; form Tạo hợp đồng chưa tải tệp được ngay |
| 4 | Lịch âm & Lễ: CRUD | **[Đủ]** | - |
| 5 | VietQR & Sổ công đức: ngân hàng, chia tab | **[Đủ]** | - |
| 6 | Setup camera | **[Đủ]** | - |
| 7 | Cảnh báo 5 bước | **[Đủ]** | - |
| 8 | Gộp gọn chi tiết hồ sơ hương linh | **[Đủ]** | - |
| 9 | Các bước hồ sơ đang ở đâu | **[Đủ]** | - |
| 10 | MiniApp: chọn dịch vụ trước | **[Đủ]** | - |
| 11 | NV hiện trường: chi tiết việc, checklist | **[Đủ]** | - |
| 12 | Thông tin cá nhân | **[Một phần]** | Chỉ sửa được họ tên, SĐT, mật khẩu |
| 13 | Báo cáo nhanh theo trạng thái, ngày | **[Một phần]** | Đã sửa ngày; mới có ở 4 màn, không xuất được báo cáo |

## 2. Chi tiết từng mục

### 1. Thay đổi nội dung trang chủ theo mô hình SaaS / Platform: [Một phần]

**Bằng chứng**
- Web Admin có màn **Nội dung trang chủ** (`01:764`, form `siteConfigForm`). Sửa được tên, phụ đề, địa chỉ, hotline, giờ mở cửa, tiêu đề và mô tả đầu trang, 3 gói giá, tài khoản nhận tiền. Có nút Lưu và Khôi phục mặc định.
- Trang chủ đọc các giá trị này qua `applySiteConfig()` trong `index.html`. **[Chạy thử]** Đổi tiêu đề thì cấu hình dùng chung cập nhật.
- Phần nền tảng nằm ở `04_mo_rong_vppos.html`, tab Quản trị nền tảng: 3 đơn vị mẫu, bật/tắt 9 phân hệ, trần gửi tin.

**Còn thiếu**
- Các phần Lợi ích, 3 bước sử dụng, Hỏi đáp, logo, ảnh và màu vẫn viết cứng trong `index.html`.
- Danh sách khóa lễ ở trang chủ cũng viết cứng (`index:435`). **[Chạy thử]** Mở khóa lễ mới trong Web Admin thì trang chủ không hiện.
- Cấu hình trang chủ chỉ có một bộ, không theo từng chùa. Danh sách đơn vị ở file 04 là biến tạm (`04:434`), tải lại trang là mất, không có nút thêm đơn vị và không nối với Web Admin.

**Đề xuất**
1. Cho sửa Lợi ích, 3 bước, Hỏi đáp, logo và ảnh bìa; có bật/tắt từng phần và xem trước.
2. Lưu cấu hình theo từng đơn vị, có chỗ chọn đơn vị và nút Thêm đơn vị.
3. Hỏi lại leader về mức SaaS cần có ở giai đoạn này, vì README đang ghi file 04 là "Chờ chốt phạm vi".

### 2. Sơ đồ tro cốt 10.000 ô, đủ CRUD: [Đủ]

**Bằng chứng**
- Cây Tháp → Tầng → Phòng → Dãy (`renderSlotTree`, `01:2094`), có lọc, tìm kiếm và phân trang.
- Thêm, sửa, xóa **dãy**: nút Thêm dãy ô, Sửa dãy, Xóa dãy (`slotGroupForm`, `01:866`).
- Xem, sửa, xóa **từng ô**: `openSlotModal` (`01:2185`). Ô đang có người dùng bị khóa xóa.
- **[Chạy thử]** Tổng 10.000 ô, mỗi trang vẽ 50 ô. Thêm dãy 20 ô: 10.020; sửa thành 30 ô: 10.030; xóa: 10.000.

**Lưu ý khi demo:** muốn thêm một ô lẻ thì thêm dãy với số lượng 1.

### 3. Lưu giữ & An vị, lưu hồ sơ và tải lên: [Một phần]

**Bằng chứng**
- Bấm ô "x/3 giấy tờ · n tệp" trong bảng hợp đồng để mở **Chi tiết hồ sơ lưu giữ & giấy tờ** (`01:992`, `openDocsModal` `01:2532`).
- Lưu được hương linh, ngày mất, đại diện, quan hệ, SĐT, CCCD, địa chỉ và ghi chú.
- Tải ảnh/PDF cho 4 loại giấy tờ, tối đa 10 MB; xem, tải xuống, gỡ, ghi chú từng tệp (`addDraftFiles`, `01:2580`).
- **[Chạy thử]** Tải một PDF rồi lưu: tệp gắn vào hợp đồng, chỉ lưu thông tin tệp, không có base64.

**Còn thiếu**
- **[Đã sửa]** Tệp gia đình tải lên khi giữ chỗ ở trang chủ, cổng gia đình và Mini App được lưu vào hợp đồng, hiện ở Web Admin với nhãn "Gia đình gửi". Chỉ lưu thông tin tệp, không có base64. **[Chạy thử]** Trang chủ gửi 3 tệp, cổng gia đình 3 tệp, Mini App 2 tệp, Web Admin nhận đủ; tệp quá 10 MB bị chặn và ô vẫn trống.
- **[Đã sửa]** Có thêm loại "Di ảnh hương linh" trong màn giấy tờ và chi tiết hồ sơ.
- Web Admin thấy tên, loại, dung lượng và giờ gửi, không mở được nội dung ảnh do gia đình gửi. Đây là giới hạn của bản mẫu không có máy chủ.
- Form Tạo hợp đồng giữ chỗ chỉ có 3 ô tick, chưa tải tệp được ngay.

**Đề xuất:** thêm nút tải lên ở form tạo hợp đồng.

### 4. Lịch âm & Lễ sắp tới, đủ CRUD: [Đủ]

**Bằng chứng**
- Nút Thêm mốc lễ (`01:486`), Sửa và Xóa trên từng dòng, lọc theo loại. Chọn ngày dương thì ngày âm tự điền.
- **[Chạy thử]** Thêm, sửa, xóa đều đúng: 4 → 5 → 4 mốc.
- Mini App đọc cùng danh sách này.

**Nên chỉnh thêm**
- Cổng gia đình trên web tự tính mốc giỗ, không đọc danh sách này, nên lễ chung admin thêm không hiện ở đó.
- Nút "Gửi nhắc Zalo OA hôm nay" xếp lịch cho **mọi** mốc đang chờ, không riêng hôm nay. Nên đổi tên nút.

### 5. VietQR & Sổ công đức, kết nối ngân hàng và chia tab: [Đủ]

**Bằng chứng**
- 3 tab: Đối soát giao dịch, Sổ công đức & Thu tiền mặt, Kết nối ngân hàng & VietQR (`01:557`). **[Chạy thử]** Cả 3 tab mở đúng.
- Tab ngân hàng có tài khoản, chủ tài khoản, chế độ đối soát, tiền tố nội dung, địa chỉ webhook, trạng thái kết nối, nút Kiểm tra và Tạm ngắt, phần xem trước.
- Phân quyền: Thầy tri khách không sửa được tài khoản ngân hàng.

**Lưu ý khi demo:** nút Kiểm tra kết nối luôn báo đạt, và mã QR là hình minh họa. Nên nói rõ đây là bản mẫu.

### 6. Setup camera: [Đủ]

**Bằng chứng**
- Thêm, Sửa, Tạm dừng/Bật lại, Xóa camera (`renderCameras`, `01:3226`; form `01:1377`).
- Cấu hình tên, khu vực, đường dẫn luồng, ai được xem, số ngày lưu, bật/tắt. Chặn đường dẫn chứa mật khẩu.
- **[Chạy thử]** Thêm rồi xóa: 3 → 4 → 3. Mini App chỉ lấy camera đặt "Gia đình có đơn lễ".

**Nên chỉnh thêm:** thêm nút Kiểm tra kết nối. Nhật ký ảnh ở Web Admin mới là dòng chữ, chưa có ảnh thu nhỏ.

### 7. Cảnh báo 5 bước: [Đủ]

**Bằng chứng**
- Mỗi hợp đồng một thẻ: 5 bước có trạng thái, "Đã qua x/5 bước", form ghi kết quả, lịch sử liên hệ (`alertCardHtml`, `01:3295`).
- Từ bước 3 bắt buộc ghi chú; bước 5 chỉ Trụ trì duyệt; không tự di dời.

**Đã sửa**
- **[Đã sửa]** Ghi kết quả "Gia đình đồng ý gia hạn" thì phiếu gia hạn tự mở, lập xong chờ Thủ quỹ đối soát (N-07). Mỗi thẻ cũng có nút Lập phiếu gia hạn. **[Chạy thử]** Lập phiếu: hạn và sổ chưa đổi; thu 5 triệu: chưa đổi; đủ 12 triệu: hạn từ 12/01/2027 thành 12/01/2032. Không lập trùng phiếu.
- Ban hộ tự ghi nhận được nhưng không lập phiếu (đúng phân quyền). Thẻ báo để Thầy tri khách lập.
- **[Đã sửa]** Điều kiện lọc: tính theo ngày hết hạn thật (còn từ 30 ngày trở xuống, hoặc đã quá hạn), gồm cả hợp đồng đang chờ an vị lại sau khi chuyển ô và ô chưa có hợp đồng. Thêm hợp đồng mẫu `ALS-HD-2026-007` cho ô C04. **[Chạy thử]** Từ 1/2 ô sắp hết hạn thành đủ 2/2, cộng 1 ô quá hạn.

**Nên chỉnh thêm:** mốc "trước 30 ngày", "trước 7 ngày" vẫn là chữ, chưa tính ra ngày cụ thể và chưa báo bước nào đang trễ.

### 8. Gộp gọn chi tiết hồ sơ hương linh: [Đủ]

**Bằng chứng**
- Nút **Xem chi tiết** mở một hộp thoại (`01:1096`, `openProfileDetail` `01:2798`) gồm quy trình 6 bước và 4 tab: Thông tin chung, Hợp đồng & Giấy tờ, Lịch lễ & Đặt lễ, Nhật ký ảnh & Thành viên. **[Chạy thử]** Cả 4 tab có dữ liệu.
- Có thêm chức năng **Gộp hồ sơ trùng** với gợi ý và xem trước.

**Đã sửa**
- **[Đã sửa]** Sửa hồ sơ, Gia hạn, Di dời nằm trong hộp thoại; ngoài bảng chỉ còn Xem chi tiết (Trụ trì có thêm Xem CCCD). Di dời vẫn qua bước xác nhận và bắt buộc lý do.
- **[Chạy thử]** Trụ trì và Thầy tri khách có nút, Ban hộ tự và Thủ quỹ không có. Gia hạn không hiện với hợp đồng dài hạn.

**Nên chỉnh thêm:** thêm nút Tạo đơn lễ vào hộp thoại.

### 9. Hồ sơ đang ở bước nào: [Đủ]

**Bằng chứng**
- 6 bước: Giữ chỗ → Giấy tờ → Thanh toán → Xếp lịch an vị → Quét QR & ảnh → Lưu giữ (`buildRelicProcess`, `store:1791`).
- Hiện ở bảng Hồ sơ, bảng Hợp đồng, chi tiết ô và chi tiết hồ sơ của Web Admin (nhãn "Bước x/6"); ở cổng gia đình (`portal:944`) và Mini App (`02:1076`) kèm "Việc tiếp theo".

**Nên chỉnh thêm:** chưa lọc hoặc đếm được hồ sơ theo bước, ví dụ "bao nhiêu hồ sơ đang chờ giấy tờ". Nên đưa vào mục 13.

### 10. MiniApp Đặt lễ, chọn dịch vụ trước: [Đủ]

**Bằng chứng**
- Bước 1 chọn 1 trong 5 dịch vụ, bước 2 mới hiện form (`02:361`, `setService` `02:1373`). Có nút Đổi dịch vụ.
- **[Chạy thử]** Trước khi chọn, form bị ẩn. Chọn "Cúng tuần thất" thì chỉ còn khóa lễ phù hợp, mức gợi ý 800.000 ₫, gửi đơn thành công.

**Nên chỉnh thêm:** trang chủ và cổng gia đình vẫn vào thẳng form, chưa chọn dịch vụ trước. Nếu leader muốn thống nhất các kênh thì cần làm thêm.

### 11. NV hiện trường, chi tiết việc và checklist: [Đủ]

**Bằng chứng**
- Bấm thẻ việc để mở Chi tiết công việc (`openTaskDetail`, `03:643`). Checklist 4 mục theo từng loại việc (`store:33`).
- **[Chạy thử]** Chưa quét QR thì không chụp được. Thiếu checklist thì nút hoàn thành bị khóa và báo "Còn thiếu: đánh dấu 2 mục checklist". Đủ thì hoàn thành và mở khóa an vị bên Web Admin.

**Nên chỉnh thêm**
- **[Chạy thử]** Minh Đức vẫn thấy việc của Cô Tâm Hạnh. Nên mặc định lọc "Việc của tôi".
- Ở Web Admin, danh sách việc đã giao chưa bấm vào xem chi tiết và tiến độ checklist được.

### 12. Thông tin cá nhân: [Một phần]

**Bằng chứng**
- Cả 4 kênh (Web Admin, cổng gia đình, Mini App, NV hiện trường) dùng chung một hộp thoại (`openProfileModal`, `store:2067`).
- Xem họ tên, SĐT, vai trò; sửa họ tên và SĐT; đổi mật khẩu. Có báo lỗi dưới từng ô.

**Còn thiếu**
- Chưa có ảnh đại diện, email, địa chỉ, ngày sinh. Với nội bộ chưa có mã nhân viên, chức danh; với gia đình chưa có quan hệ với hương linh.
- Nút Lưu cài đặt cá nhân ở Mini App chỉ hiện thông báo, không lưu (`02:1822`).

**Đề xuất:** thêm email, địa chỉ, ngày sinh, ảnh đại diện (chỉ lưu thông tin tệp); lưu thật phần cài đặt nhắc.

### 13. Báo cáo số liệu nhanh theo trạng thái, ngày lọc: [Một phần]

**Bằng chứng**
- Bộ lọc Hôm nay, 7 ngày, Tháng này, Từ ngày - Đến ngày (`renderDateBar`, `01:1757`) có ở **4 màn**: Tổng quan, Lưu giữ, Đơn đặt lễ, Tài chính.
- Thẻ số lượng theo trạng thái ở Lưu giữ, Đơn đặt lễ, Tài chính; Tổng quan có bảng tổng hợp. Bấm vào số thì mở danh sách đã lọc.
- Tổng quan có 2 biểu đồ: trạng thái ô và công đức theo hạng mục.

**Còn thiếu**

| Màn | Số theo trạng thái | Lọc ngày |
| --- | :---: | :---: |
| Tổng quan, Lưu giữ, Đơn đặt lễ, Tài chính | Có | Có |
| Sơ đồ ô | Có | Không |
| Lịch âm | Theo loại | Không |
| Hồ sơ hương linh, Khóa lễ, Camera & việc hiện trường, Cảnh báo | Không | Không |

- Không có màn báo cáo riêng, không xuất Excel/PDF (chỉ in được Sớ).
- Thẻ giao dịch chỉ đếm số lượng, chưa có tổng tiền đã thu, còn thiếu theo trạng thái.
- **[Đã sửa]** Tiêu đề Web Admin và thẻ Lịch âm lấy ngày của máy; khi lọc thì tiêu đề hiện đúng khoảng đang lọc. Khoảng không có dữ liệu thì báo ngày gần nhất có dữ liệu.
- **Lưu ý khi demo:** ngày trong dữ liệu mẫu vẫn cố định (đơn lễ 15/12 đến 25/12/2026). **[Chạy thử]** Ngày 24/12/2026, Hôm nay có 0 đơn, 7 ngày có 1 đơn, Tháng này có 8 đơn. Demo sau ngày 25/12 nên dùng Tất cả hoặc Từ ngày - Đến ngày. Trang chủ và Mini App vẫn dùng ngày mẫu 21/12/2026.
- Số liệu mẫu dễ bị hỏi: sơ đồ có 4.278 ô đã dùng nhưng Tổng quan chỉ có 5 hợp đồng, do các ô còn lại là hồ sơ giấy chưa nhập. Nên ghi chú ngay trên màn.

**Đề xuất**
1. Quyết định có dời ngày dữ liệu mẫu theo ngày demo hay không.
2. Bổ sung thẻ trạng thái và lọc ngày cho các màn còn thiếu.
3. Thêm màn Báo cáo gồm hợp đồng, đơn lễ, thu chi, hồ sơ theo 6 bước, việc hiện trường; có nút xuất file.

## 3. Thứ tự ưu tiên trước khi báo cáo leader

| Ưu tiên | Việc | Lý do |
| :---: | --- | --- |
| Xong | **Mục 13:** thống nhất ngày của tiêu đề và bộ lọc | Còn lưu ý về ngày của dữ liệu mẫu |
| 2 | **Mục 13:** phủ đủ báo cáo các màn, thêm màn Báo cáo và xuất file | Leader yêu cầu "toàn bộ", hiện mới có ở 4 màn |
| 3 | **Mục 1:** mở rộng nội dung sửa được, cấu hình theo đơn vị | Góp ý đầu tiên và lệch xa nhất. Cần chốt mức SaaS trước khi làm |
| Xong | **Mục 3:** đưa tệp gia đình tải lên về Web Admin | Còn nút tải tệp ở form Tạo hợp đồng, có thể làm sau |
| Xong | **Mục 7:** lập phiếu gia hạn, không sót ô tới hạn | Còn ngày đến hạn từng bước, có thể làm sau |
| Xong | **Mục 8:** đưa các nút thao tác vào hộp thoại chi tiết | Hoàn tất góp ý |
| 7 | **Mục 12:** thêm trường thông tin cá nhân | Sửa nhỏ, ít rủi ro |

**Để sau:** khóa lễ mới tự hiện ở trang chủ và cổng gia đình, lọc "Việc của tôi" cho nhân viên, chọn dịch vụ trước ở trang chủ và cổng gia đình, nút kiểm tra kết nối camera.

## 4. Câu cần hỏi leader

1. "SaaS / Platform" ở giai đoạn này là chỉ cần sửa được nội dung cho một chùa, hay phải quản lý nhiều chùa với trang chủ riêng?
2. Báo cáo cần xuất Excel, PDF hay chỉ xem trên màn hình?
3. Thông tin cá nhân cần những trường nào ngoài họ tên, SĐT và mật khẩu?
