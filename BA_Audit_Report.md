# Báo cáo rà soát nghiệp vụ hệ thống An Lạc Số

**Mục đích:** ghi lại những gì đang chạy thật trong code, làm căn cứ viết BRD và nghiệm thu demo.
**Phạm vi:** 8 trang HTML và `als_store.js`, bản commit `3b5f987`. README chỉ dùng để đối chiếu.
**Cập nhật Đợt 1:** đã sửa N-01, N-02, N-03, N-05, N-06, N-08, N-17, xem [Kết quả sửa Đợt 1](#kết-quả-sửa-đợt-1).
**Cập nhật Đợt 2:** đã sửa N-07, N-10, N-11; N-12 và N-13 được sửa kèm vì nằm trên cùng luồng, xem [Kết quả sửa Đợt 2](#kết-quả-sửa-đợt-2). Các số dòng trong báo cáo vẫn theo bản `3b5f987`.
**Nguyên tắc khi rà soát:** chỉ đọc và phân tích, không sửa code. Việc chạy thử thực hiện trên một bản sao tạm nằm ngoài dự án.

**Cách ghi nguồn**

- `01:2864` là file và số dòng. Mã file: `store` = als_store.js, `auth` = auth.html, `index` = index.html, `portal` = portal_gia_dinh.html, `01` = 01_web_admin.html, `02` = 02_zalo_mini_app.html, `03` = 03_nhan_vien_hien_truong.html, `04` = 04_mo_rong_vppos.html.
- **Chạy thử**: đã thao tác trên bản sao và thấy kết quả. **Đọc code**: kết luận từ code, chưa bấm thử.
- Viết tắt trong bảng: HĐ = hợp đồng, SĐT = số điện thoại, ÂL = âm lịch.

## Tóm tắt cho người quyết định

Luồng chính (chọn ô, giữ chỗ, đối soát, lên lịch, quét QR, an vị) chạy thông từ đầu đến cuối và dữ liệu đi qua được cả 4 không gian làm việc. Hai chốt kiểm soát làm tốt: nhân viên phải quét đúng QR, chụp ảnh và đủ các bước mới hoàn thành được việc; gộp hồ sơ được kiểm tra kỹ trước khi thực hiện.

Bảy điểm nên xử lý trước khi demo hoặc chốt BRD:

1. **[Đã sửa]** **Khách không gửi được form đặt lễ ở trang chủ** với lựa chọn mặc định, và Thủ quỹ không ghi được tiền mặt với số tiền điền sẵn (N-01).
2. **[Đã sửa]** **Tài khoản chưa xác minh xem và sửa được hồ sơ của gia đình khác** trên Mini App (N-02).
3. **[Đã sửa]** **Vào Mini App chỉ cần biết số điện thoại**, không cần OTP hay mật khẩu (N-03).
4. **[Đã sửa]** **Tiền có thể ghi sai hoặc ghi hai lần**: khoản "Chưa khớp đơn" tự gán vào đơn chờ đầu tiên (N-05).
5. **[Đã sửa]** **Đơn chưa trả tiền vẫn được xác nhận** mà không qua Thủ quỹ (N-06).
6. **[Đã sửa]** **"Di dời" chỉ cần một lần bấm**, trả ô về Trống trong khi hợp đồng vẫn hiệu lực (N-08).
7. **[Đã sửa]** **Giữ chỗ không có thời hạn**, và admin không có nút hủy (N-10). Mức 48 giờ là tạm tính, chờ nhà chùa chốt.

---

## Kết quả sửa Đợt 1

Chạy thử trên trình duyệt với bản sao cục bộ, dữ liệu mẫu đặt lại trước mỗi nhóm.

| Mã | Trường hợp đúng | Trường hợp âm tính |
|---|---|---|
| N-01 | Khách nhập tên và SĐT, giữ lựa chọn mặc định: tạo 1 đơn. Mức gợi ý 500.000 ₫: tạo đơn và giao dịch. Thu tiền mặt 500.000 ₫: sổ tăng đúng 500.000 ₫ | Bỏ trống, SĐT sai, tiền 5.000 ₫, khóa lễ đầy, 99 người: báo lỗi dưới ô, không tạo đơn. Tiền mặt âm: không ghi sổ |
| N-02 | Tài khoản mẫu xem, sửa, gia hạn bình thường. Phiếu liên kết được duyệt thì Mini App mở đúng hồ sơ | Tài khoản chờ xác minh và số lạ không thấy dữ liệu gia đình khác; gọi thẳng lệnh sửa cũng bị chặn. Đổi SĐT, họ tên trùng người khác bị từ chối |
| N-03 | Nhập đúng OTP hoặc mật khẩu thì vào | Chỉ nhập SĐT, sai mật khẩu, sai OTP 5 lần, số nội bộ: không vào được |
| N-05 | GD-902 gán đơn 103: sổ tăng 500.000 ₫, GD-904 tự đóng. GD-903: ghi 10 triệu, sau đó thu thêm 2 triệu. GD-905: ghi thêm 200.000 ₫ | Chưa chọn đơn, "Để chờ gán sau": sổ không đổi. Xử lý lại giao dịch đã xong bị từ chối |
| N-06 | Đơn đã thu đủ và đơn tùy tâm xác nhận được, có Audit | Thầy tri khách bị chặn. Trụ trì thiếu lý do bị chặn; có lý do thì duyệt được và sổ không đổi |
| N-08 | Đổi A02 sang A03, quét QR lại, kích hoạt; sau đó rời chùa: hợp đồng Đã thanh lý | Hủy, thiếu lý do, ô đã có người, ô không tồn tại, trùng ô cũ: dữ liệu giữ nguyên. Còn khoản chờ đối soát thì không cho rời chùa |
| N-17 | 21/12/2026 = 13/11; 15/06/2025 = 20/05; lễ 100 ngày = 22/09/2025 (đã qua); giỗ kế tiếp 24/06/2027 | Tết 2007 và 2030 theo giờ Việt Nam, tháng 6 nhuận 2025, ngày 31/02 không hợp lệ. Đổi ngược 40.177 ngày (1950 đến 2059) không sai ngày nào |

Quy ước tính: ngày mất là ngày thứ nhất, nên lễ 100 ngày rơi vào ngày mất cộng 99. Quy ước này đã được chốt ngày 23/12/2026.

Ba mục còn lại sau Đợt 1 (N-07, N-10, N-11) đã làm ở Đợt 2.

## Kết quả sửa Đợt 2

Chạy thử trên trình duyệt với bản cục bộ và dữ liệu mẫu. Phần lớn thao tác được thực hiện bằng script gọi đúng form và nút trên trang.

| Mã | Trường hợp đúng | Trường hợp âm tính |
|---|---|---|
| N-07 | Lập phiếu gia hạn 12.000.000 ₫: sổ và hạn hợp đồng chưa đổi. Thủ quỹ thu 5 triệu: hạn vẫn chưa đổi; thu thêm 7 triệu: hạn từ 15/01/2027 thành 15/01/2032. Đơn tại quầy trả tiền mặt vào Chờ đối soát, VietQR vào Chờ thanh toán; Thủ quỹ thu xong thì đơn Đã xác nhận | Lập trùng phiếu gia hạn, gia hạn hợp đồng đang giữ chỗ, gói không có trong bảng giá, xác nhận đơn chưa thu đủ: đều bị chặn. Thầy tri khách không có nút đối soát |
| N-10 | Phiếu mới có hạn 48 giờ, tải lại trang không đổi hạn. Admin hủy kèm lý do: ô về Trống và đăng ký lại được, phiếu thu Đã đóng, có Audit; portal và Mini App báo đã hủy | Thiếu lý do, đã nhận tiền, hợp đồng Đang lưu giữ, hủy lần hai, gia đình đã báo chuyển mà chưa xác nhận kiểm tra: đều bị chặn. Thủ quỹ không có quyền hủy |
| N-11 | Đăng ký với mã ô hoặc mã hợp đồng, Thầy tri khách duyệt: portal và Mini App mở cùng một hồ sơ (đã thử HL-02, HL-03) | Mã không tồn tại thì không duyệt được. Phiếu bị từ chối vẫn khóa ở cả hai kênh. Tài khoản khác không thấy dữ liệu. Hồ sơ đổi ô rồi người khác vào ô cũ: không lộ |

Dữ liệu cũ trong trình duyệt thiếu các trường mới được tự bù, không cần bấm Đặt lại.

**Chưa làm hoặc chưa thử trong Đợt 2**

- Mức 48 giờ lưu ở `holdPolicy` trong `als_store.js`, chưa có màn hình chỉnh. Quá hạn chỉ cảnh báo, không tự trả ô; Ban Tri khách phải bấm hủy.
- Chưa giới hạn số ô mỗi gia đình được giữ. Portal hiện hạn giữ nhưng chưa có nút tự hủy (Mini App có).
- Chưa có luồng hoàn tiền, nên phiếu giữ chỗ đã nhận tiền không hủy được.
- Phiếu gia hạn lập nhầm chưa có nút hủy.
- Chưa thử đồng bộ giữa hai tab mở cùng lúc.

---

## Phần 1. Tổng quan hệ thống và phân quyền

### 1.1. Vai trò và phạm vi quyền thực tế

| Vai trò | Vào từ đâu | Làm được gì trong code | Giới hạn thực tế |
|---|---|---|---|
| Khách chưa đăng nhập | index | Tra cứu người thân, xem sơ đồ ô và bảng giá, đặt lễ, gửi yêu cầu tư vấn | Muốn giữ chỗ phải đăng nhập |
| Người đại diện | portal, 02 | Xem hồ sơ, giữ chỗ, gia hạn, sửa hồ sơ, đổi chủ hồ sơ, báo mất QR, yêu cầu di dời, duyệt thành viên, đặt lễ, thanh toán | Nhiều nút chỉ hiện thông báo, không lưu (T-10) |
| Thành viên gia đình | portal, 02 | Xem hồ sơ và lịch, đặt lễ, thanh toán đơn, xem camera và ảnh, cài nhắc lễ | Mini App khóa nút quản trị; portal và index vẫn cho giữ chỗ (N-04) |
| Tài khoản chờ xác minh | portal, 02 | Portal hiện màn chưa liên kết | **[Đã sửa]** Mini App hiện màn chờ xác minh, chỉ cho đặt lễ (N-02) |
| Nhân viên hiện trường | 03 | Nhận việc, quét QR, chụp ảnh, hoàn thành | Thấy và làm được việc của người khác (T-05) |
| Trụ trì | 01 | Toàn quyền 11 màn; riêng Trụ trì được mở xem CCCD, duyệt ngoại lệ an vị, quyết định bước 5 cảnh báo | Không có màn quản lý tài khoản |
| Thầy tri khách | 01 | Sửa ô, hợp đồng, hồ sơ, lịch âm, đơn lễ, khóa lễ, camera, cảnh báo, nội dung trang chủ | Tài chính chỉ xem, **[Đã sửa]** gia hạn và đơn tại quầy chỉ lập phiếu, không ghi sổ (N-07) |
| Ban hộ tự | 01 | Toàn quyền tài chính, sửa cảnh báo | Các màn còn lại chỉ xem |
| Thủ quỹ | 01 | Đối soát, ghi sổ, cấu hình ngân hàng | Các màn còn lại chỉ xem |

### 1.2. Ma trận quyền Web Admin (`01:1363`)

R = xem, W = sửa, A = toàn quyền.

| Màn hình | Trụ trì | Thầy tri khách | Ban hộ tự | Thủ quỹ |
|---|:-:|:-:|:-:|:-:|
| Tổng quan vận hành | A | R | R | R |
| Nội dung trang chủ | A | W | R | R |
| Sơ đồ ô tro cốt | A | W | R | R |
| Lưu giữ & An vị | A | W | R | R |
| Hồ sơ Hương linh | A | W | R | R |
| Lịch âm & Lễ sắp tới | A | W | R | R |
| Đơn đặt lễ | A | W | R | R |
| Khóa lễ & Sớ PDF | A | W | R | R |
| VietQR & Sổ công đức | A | R | A | W |
| Camera & Nhật ký ảnh | A | W | R | R |
| Cảnh báo 5 bước | A | W | W | R |

Lưu ý cho BRD: hàm `canEdit` (`01:1374`) coi W và A như nhau. Vì vậy Ban hộ tự (A) và Thủ quỹ (W) có quyền tài chính giống hệt nhau. Quyền riêng của Trụ trì kiểm tra theo tên vai trò, không theo mức A.

### 1.3. Danh mục màn hình

| File | Màn hình / tab | Modal, ngăn kéo | Mục đích |
|---|---|---|---|
| index | Trang chủ, tra cứu người thân, lợi ích, bảng giá, sơ đồ ô (Sơ đồ / Gợi ý nhanh), đặt lễ, hỏi đáp, liên hệ | Xem nhanh ô; Phiếu giữ chỗ | Giới thiệu, thu hút, nhận đăng ký |
| auth | Đăng nhập (Gia đình / Nội bộ & Hiện trường), Đăng ký | Quên mật khẩu; Tài khoản mẫu | Định danh và đưa về đúng không gian |
| portal | Hồ sơ & Lưu giữ; Phiếu lễ & Công đức; Lịch âm & Ảnh tại ô; Thành viên | Đặt lễ nhanh; Giữ chỗ; Thông tin cá nhân | Gia đình tự theo dõi trên web |
| 01 | 11 màn ở mục 1.2; màn tài chính có 3 tab: Giao dịch, Sổ công đức, Ngân hàng | Việc cần xử lý; Sửa ô; Dãy ô; Lịch lễ; Xem tệp; Hợp đồng mới; Đối chiếu giấy tờ; Sửa hồ sơ; Chi tiết hồ sơ; Gộp hồ sơ; Đơn tại quầy; Hủy/đổi đơn; Khóa lễ mới; Camera; Tìm nhanh (Ctrl+K); Nhật ký Audit; Sớ; Thông tin cá nhân | Vận hành nội bộ |
| 02 | 7 màn | Đăng ký ô; Sửa hồ sơ; Đổi chủ hồ sơ; Cổng Zalo; ngăn kéo demo | Gia đình dùng trên điện thoại |
| 03 | Việc được giao; Quét & Chụp; Hoàn thành | Chi tiết việc; cổng đăng nhập | Thực hiện việc tại ô |
| 04 | Tưởng niệm; VPPOS | Không có | Phần mở rộng, README ghi [Chờ chốt phạm vi] |

---

## Phần 2. Ma trận tính năng và luồng đầu cuối

### 2.1. Luồng chính: từ chọn ô đến an vị

```mermaid
flowchart TD
  A[Chọn ô còn trống] --> B{Đã đăng nhập<br/>gia đình?}
  B -- Chưa --> C[Đăng nhập / Đăng ký] --> D
  B -- Rồi --> D[Phiếu giữ chỗ]
  D --> E[Ô và HĐ: Đang giữ chỗ<br/>Hồ sơ và giao dịch: Chờ thanh toán]
  T[Thầy tri khách lập HĐ tại quầy] --> E
  E --> F[Gia đình báo đã chuyển<br/>chỉ có ở Mini App]
  F --> G[Giao dịch: Chờ đối soát]
  E --> H
  G --> H[Thủ quỹ xác nhận]
  H --> I[Ô và HĐ: Chờ an vị<br/>Ghi Sổ công đức]
  I --> J[Thầy tri khách lên lịch<br/>Sinh việc Lễ an vị]
  J --> K[Nhân viên quét QR, chụp ảnh, đủ các bước]
  K --> L[HĐ: đã xác minh QR]
  L --> M[Kích hoạt: Đang lưu giữ]
  I -- Trụ trì duyệt ngoại lệ --> M
  E -- Hủy ở Mini App hoặc Admin,<br/>khi chưa nhận tiền --> X[Đã hủy giữ chỗ, ô Trống]
```

| Bước | Ai làm | Xử lý trong code | Rẽ nhánh | Nơi ghi dữ liệu |
|---|---|---|---|---|
| 1. Chọn ô | Khách, gia đình | Lọc theo tháp, tầng, khu, loại; mỗi trang tối đa 50 ô | Ô không trống thì không giữ được | Đọc `slotGroups`, `slots` |
| 2. Giữ chỗ | Gia đình | `registerSlotHold` (`store:1037`) kiểm tra ô còn trống, tạo mã không trùng | Ô vừa bị giữ thì báo lỗi | Ghi `slots`, `contracts`, `profiles`, `transactions` |
| 2b. Lập HĐ tại quầy | Thầy tri khách | `01:3641`, dùng đoạn code riêng, không gọi hàm trên | Mã ngẫu nhiên, không kiểm tra trùng | Cùng 4 khóa và `auditLogs` |
| 3. Báo đã chuyển | Gia đình | Mini App đổi giao dịch sang Chờ đối soát | Portal không có nút này cho phí giữ ô | Ghi `transactions` |
| 4. Đối soát | Thủ quỹ, Ban hộ tự, Trụ trì | `01:3046` | **[Đã sửa]** Mỗi trạng thái có cách xử lý riêng (N-05) | Ghi `transactions`, `contracts`, `slots`, `meritLedger`, `auditLogs` |
| 5. Lên lịch an vị | Thầy tri khách, Trụ trì | Chỉ hiện nút khi HĐ đã trả đủ (`01:2297`) | Không hỏi ngày giờ, luôn giao Chú tiểu Minh Đức | Ghi `contracts`, `profiles`, `tasks` |
| 6. Quét QR tại ô | Nhân viên | Đúng QR, có ảnh, đủ các bước (`03:815`) | Sai QR thì không chụp được ảnh | Ghi `tasks`, `photoLogs`, `contracts.nvVerified` |
| 7. Kích hoạt | Thầy tri khách, Trụ trì | Chặn nếu chưa quét QR (`01:2313`) | Trụ trì duyệt ngoại lệ được (N-09) | Ghi `contracts`, `slots`, `profiles` |

### 2.2. Các luồng còn lại

| Luồng | Bắt đầu | Xử lý | Rẽ nhánh | Kết thúc |
|---|---|---|---|---|
| Đặt lễ | index, portal, 02 hoặc quầy | Tùy tâm: Đã xác nhận ngay. Có số tiền: Chờ chuyển khoản. Tiếp theo: Đang chuẩn bị (sinh việc), Đang làm lễ | Mini App chặn khóa lễ hết chỗ; đổi khóa hoặc hủy đơn | Hoàn thành / Đã hủy |
| Chăm sóc ô | 02 | Tạo đơn chăm sóc; admin chuyển Đang chuẩn bị thì sinh việc cho nhân viên | Chỉ được hủy, không đổi khóa | Việc Hoàn thành; đơn phải bấm tay ở admin |
| Gia hạn qua gia đình | portal | Tạo giao dịch `<mã HĐ>-GH` ở trạng thái Chờ đối soát | Chặn gửi trùng khi phiếu cũ chưa xong | Đối soát xong thì HĐ được cộng hạn |
| Gia hạn tại quầy | 01 | **[Đã sửa]** Chọn gói và hình thức thu, tạo phiếu `<mã HĐ>-GH` | Chặn lập trùng và HĐ chưa an vị (N-07) | Thủ quỹ thu đủ thì HĐ được cộng hạn |
| Liên kết hồ sơ cũ | auth, Đăng ký | Tạo phiếu `LK-…` chờ Ban Tri khách | Duyệt hoặc từ chối; mã không khớp thì không duyệt được | **[Đã sửa]** Tài khoản gắn với hồ sơ, web và Mini App mở cùng hồ sơ (N-11) |
| Cảnh báo hết hạn | 01 | 5 bước liên hệ, ghi kết quả từng bước | Bước 5 chỉ Trụ trì | Ghi nhận phương án, không tác động HĐ |
| Gộp hồ sơ | 01 | `applyMerge` (`store:1345`) kiểm tra ô, hợp đồng, trạng thái | Không hợp lệ thì chặn và nêu lý do | Hồ sơ phụ Đã gộp |
| Di dời | 01 | **[Đã sửa]** Xác nhận kèm lý do | Hủy trước khi xác nhận | Rời chùa: hồ sơ Đã bảo lưu, ô Trống, HĐ Đã thanh lý. Đổi ô: HĐ sang ô mới, Chờ an vị (N-08) |

### 2.3. Điểm giao thoa dữ liệu giữa các màn hình

Tất cả trang trừ `04` dùng chung `ALS_DEMO_STATE_V1` trong localStorage. Các tab đang mở tự cập nhật qua sự kiện `storage`. Tài khoản lưu ở `ALS_ACCOUNTS_V1`, phiên đăng nhập ở `ALS_SESSION_V1`.

| Dữ liệu | Nơi ghi | Nơi đọc | Điểm đứt gãy |
|---|---|---|---|
| `slots`, `slotGroups` | index, portal, 02, 01 | index, portal, 02, 01 | Khớp |
| `contracts` | index, portal, 02, 01, 03 | portal, 02, 01 | Thông tin HĐ ở Mini App viết cứng một phần |
| `profiles` | index, portal, 02, 01 | Tất cả trừ 04 | Mini App ghi thẳng, không duyệt, không Audit |
| `orders` | index, portal, 02, 01, 03 | portal, 02, 01 | Việc hoàn thành ở 03 không đưa đơn sang Hoàn thành |
| `miniOrders` | index, portal, 02, 01, 03 | 02 | Bản sao thứ hai của đơn lễ, dễ lệch `orders` |
| `transactions` | index, portal, 02, 01 | portal, 01, 02 | Hủy đơn ở Admin đã đóng phiếu chưa có tiền; phiếu đã báo có tiền để Thủ quỹ xử lý |
| `meritLedger` | 01 | portal, 02, 01 | Khớp theo tên người, không theo mã hồ sơ |
| `sessions` | 01 | 01, 02 | index và portal viết cứng danh sách khóa lễ |
| `lunarEvents` | 01 | 01 | Tab lịch âm của portal viết cứng nội dung |
| `tasks`, `photoLogs` | 01, 03 | 01, 03, portal | Ảnh không gắn mã đơn, không có tệp ảnh thật |
| `holdRequests` | auth (qua store) | 01, portal | Chỉ còn phiếu liên kết; nhánh duyệt giữ chỗ ở admin không còn dữ liệu đầu vào |
| `siteConfig` | 01 | index, 02 và bảng giá | auth, portal, 04 viết cứng tên chùa, hotline |

---

## Phần 3. Từ điển dữ liệu theo màn hình

Quy ước: "Không có" ở cột validation nghĩa là chỉ kiểm tra để trống (nếu bắt buộc), không kiểm tra định dạng.

### 3.1. Đăng nhập (auth)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Số điện thoại / tài khoản | text | Có | Phải khớp tài khoản đã có | Trống |
| Mã OTP | text 6 số | Có, khi dùng OTP | Khớp mã demo; không hết hạn; không áp dụng cho nội bộ | Mã tự hiện trên màn hình |
| Mật khẩu | password | Có, khi dùng mật khẩu | Khớp tài khoản | Trống |
| Ghi nhớ đăng nhập | checkbox | Không | Không có tác dụng | |

### 3.2. Đăng ký thân nhân (auth)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Tình trạng ô | radio | Có | | Đã có ô tại chùa |
| Họ tên | text | Có | Không có | Trống |
| Số điện thoại | tel | Có | Chỉ chặn trùng; "abc123" vẫn nhận | Trống |
| Mã ô / mã biên nhận | text | Có, nếu đã có ô | Không kiểm tra tồn tại | Lấy từ ô đã chọn nếu có |
| Vai trò | text, chỉ đọc | | | Người đại diện |
| Mật khẩu, nhập lại | password | Có | Từ 4 ký tự, hai lần khớp nhau | Trống |
| Đồng ý xử lý dữ liệu | checkbox | Có | Phải tick | Tick sẵn |

### 3.3. Phiếu giữ chỗ ô (index, portal, 02 dùng cùng bộ trường)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Mã ô | chọn sẵn / select | Có | Phải tồn tại và còn trống | Từ sơ đồ; portal liệt kê tối đa 12 ô mỗi khu |
| Gói lưu giữ | select | Có | | `siteConfig`: 5 năm 12 triệu; 10 năm 20 triệu; Dài hạn 45 triệu |
| Họ tên hương linh | text | Có | Không có | Trống |
| Pháp danh | text | Không | Không có | "-" |
| Hương linh thứ hai, pháp danh | text | Không | Chỉ hiện với ô đôi | Trống |
| Ngày mất dương | date | Không | Không chặn ngày tương lai | Trống |
| Chỉ nhớ ngày âm | checkbox | Không | | Bỏ tick |
| Ngày mất âm | text | Không | Không có | Trống |
| Di ảnh | file | Không | Chỉ ghi có hay không | |
| Người đại diện | text | Có | Không có | Tên trong phiên |
| Số điện thoại | tel | Có | Không có; "xyz" vẫn nhận | SĐT trong phiên |
| CCCD | text | Không | Không có | Lưu `000000000000` nếu bỏ trống |
| Giấy chứng tử, giấy hỏa táng | file | Không | Chỉ ghi "đã tải", admin không thấy tệp | |
| Cam kết mang bản gốc | checkbox | Không | | Tick sẵn |

### 3.4. Đặt lễ

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Dịch vụ (chỉ 02) | thẻ chọn, 5 loại | Có | | Cầu siêu chung 500.000 ₫ |
| Ô chăm sóc (chỉ 02) | select | Có, khi chăm sóc | | Ô của gia đình |
| Ngày chăm sóc (chỉ 02) | date | Có, khi chăm sóc | Từ hôm nay trở đi, theo ngày máy | |
| Hương linh | text | Có | Không có | Điền sẵn Nguyễn Văn An khi đăng nhập |
| Tín chủ | text | Có | Không có | Tên trong phiên |
| Số điện thoại (chỉ index) | tel | Có, với khách | Không có; không được lưu vào đơn | Trống |
| Khóa lễ | select | Có | Chặn khóa ghi FULL; chỉ 02 đếm chỗ thật | index, portal viết cứng; 02 đọc store và thêm 3 khóa viết cứng |
| Hình thức tham dự | select | Có | | Ủy thác từ xa |
| Số người dự | number | Không | index 1–30; 02 1–50; portal không có trường này | 2 |
| Suất cơm chay | number | Không | index 0–30; 02 0–50; không so với số người | 2 |
| Mức tịnh tài | select | Có | | Tùy tâm |
| Số tiền khác | number | Khi hiện | **[Đã sửa]** Số nguyên từ 10.000 (N-01) | 500.000 |
| Lời khấn nguyện | textarea | Không | Không có | Portal có sẵn mẫu |

### 3.5. Tư vấn (index) và sửa hồ sơ (02)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Tư vấn: họ tên, SĐT | text, tel | Có | Không có; không lưu ở đâu | Trống |
| Tư vấn: nội dung | textarea | Không | Không có | Trống |
| Sửa hồ sơ: họ tên hương linh | text | Có | Không có | Hồ sơ hiện tại |
| Sửa hồ sơ: ngày mất dương, âm | text | Không | Không có; "99/99/abcd" vẫn lưu | Hồ sơ hiện tại |
| Sửa hồ sơ: tuổi | number | Không | 1–130 | 84, không lấy tuổi đang lưu |
| Đổi chủ: thành viên nhận, lý do | select, text | Có | Không lưu | Danh sách thành viên |

### 3.6. Hợp đồng mới (01)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Mã ô | text có gợi ý | Có | Phải còn trống | Sơ đồ ô |
| Gói | select | Có | | `siteConfig` |
| Hương linh, pháp danh | text | Có / Không | Không có | Trống |
| Ngày mất âm | text | Có | Không có | Trống |
| Ngày mất dương | text | Không | Không có | "Chỉ nhớ giỗ âm" |
| Tuổi | number | Không | 1–120 | 75 |
| Hương linh thứ hai | text | Không | Chỉ hiện với ô đôi | Trống |
| Người đại diện, SĐT, CCCD | text | Có | Không kiểm tra định dạng | Trống |
| 3 loại giấy tờ | checkbox | Không | | Bỏ tick |

### 3.7. Đối chiếu giấy tờ và hồ sơ hương linh (01)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Hương linh, người đại diện | text | Có | Không có | HĐ và hồ sơ |
| Pháp danh, ngày mất âm, dương | text | Không | Không có | Hồ sơ |
| Tuổi (đối chiếu) | number | Không | 0–130 | Hồ sơ |
| Quan hệ, SĐT, địa chỉ, ghi chú | text | Không | Không có | Hồ sơ |
| CCCD | text | Không | Để trống thì giữ số cũ | Che, chỉ hiện 4 số cuối |
| Tệp (4 loại) | file | Không | Ảnh hoặc PDF, tối đa 10 MB; ghi chú tối đa 120 ký tự | Chỉ lưu thông tin tệp |
| Hồ sơ: tên, ngày mất âm, đại diện, SĐT | text | Có | Không có | Trống |
| Hồ sơ: ô lưu giữ | text tự do | Không | Không kiểm tra tồn tại hay đang dùng | Trống |
| Hồ sơ: CCCD | text | Có khi thêm mới | 9 hoặc 12 số, chỉ kiểm tra khi sửa | Trống |
| Hồ sơ: tuổi | number | Không | Nhận cả số âm | 75 |
| Gộp: hồ sơ giữ, hồ sơ gộp, lý do | select, text | Có | Kiểm tra kỹ trong store; lý do tối đa 200 ký tự | |

### 3.8. Đơn tại quầy, hủy đơn, khóa lễ, giao việc (01)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Đơn quầy: khóa lễ | select | Có | Chỉ chặn khóa ghi FULL | `sessions` |
| Đơn quầy: hương linh, tín chủ | text | Có | Không có | Trống |
| Đơn quầy: số người, cơm chay | number | Không | Không so hai số với nhau | 2 và 2 |
| Đơn quầy: mức tịnh tài | select | Có | | 0 / 500.000 / 1.200.000 viết cứng |
| Hủy/đổi: xử lý, khóa mới | select | Có | Không kiểm tra chỗ còn lại | Đổi khóa |
| Hủy/đổi: lý do | text | Có | Không có | Trống |
| Khóa lễ: tên | text | Có | Không chặn trùng tên | Trống |
| Khóa lễ: ngày | text | Có | Không có | Trống |
| Khóa lễ: sức chứa | number | Có | 5–200 | 30 |
| Giao việc: loại, ô, nhân viên | select | Có | | 3 loại, 2 nhân viên |
| Giao việc: ghi chú | text | Có | Không có | Trống |

### 3.9. Ô, lịch lễ, tài chính, cấu hình (01)

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| Dãy ô: tháp, tầng, phòng, dãy, tiền tố | select, text | Có | Đúng định dạng, không trùng mã; không xóa khi đang dùng | |
| Dãy ô: số lượng | number | Có | 1–500 | 50 |
| Sửa ô: loại, trạng thái, ghi chú | select, text | Không | Ghi chú tối đa 160 ký tự | Ô hiện tại |
| Lịch lễ: tên, ngày âm | text | Có | Tên tối đa 120; ngày âm dạng dd/mm | Trống |
| Lịch lễ: ngày dương | date | Không | Không so với ngày âm | Trống |
| Lịch lễ: loại, nhắc | select | Có | 3 loại; 4 trạng thái nhắc | |
| Thu tiền mặt: tín chủ, hương linh, loại | text, select | Có | 4 loại | |
| Thu tiền mặt: số tiền | number | Có | **[Đã sửa]** Số nguyên từ 10.000 (N-01) | 500.000 |
| Ngân hàng: số tài khoản, chủ tài khoản | text | Có | Từ 6 chữ số | `bankConfig` |
| Ngân hàng: tiền tố, webhook | text | Không | Tối đa 12 ký tự chữ số; https | `bankConfig` |
| Trang chủ: tên, địa chỉ, hotline, giờ mở, 3 gói | text, number | Không | Giá từ 0; trống thì về mặc định | `siteConfig` |
| Camera: tên, khu vực, đường dẫn | text | Có | Tên không trùng; rtsp/http; cấm kèm mật khẩu | |
| Camera: quyền xem, thời gian lưu | select | Có | 7, 15, 30 ngày | |
| Cảnh báo: kết quả, ghi chú | select, text | Ghi chú bắt buộc từ bước 3 | Tối đa 300 ký tự | |

### 3.10. Nhân viên hiện trường, thông tin cá nhân, phần mở rộng

| Tên trường | Kiểu | Bắt buộc | Validation hiện có | Nguồn / mặc định |
|---|---|:-:|---|---|
| 03: SĐT, mật khẩu | text, password | Có | Khớp tài khoản | Điền sẵn tài khoản mẫu |
| 03: kết quả quét QR, ảnh | nút mô phỏng | Có | Chặn quét sai; chặn thư viện ảnh | |
| 03: các bước trong việc | checkbox | Có | Đủ mới hoàn thành | Theo loại việc |
| 03: ghi chú | text | Không | Không có | Trống |
| Cá nhân: họ tên | text | Có | 2–60 ký tự, cấm `< > " &` | Tài khoản |
| Cá nhân: SĐT | tel | Có | Bắt đầu bằng 0, 10–11 số, không trùng | Tài khoản |
| Cá nhân: mật khẩu | password | Khi đổi | Từ 4 ký tự, khác mật khẩu cũ | |
| 04: tên người gửi, lời tưởng niệm | text | Có | Không duyệt, không lọc ký tự | |
| 04: trần gửi tin | range | Không | 100–2.000 | |

---

## Phần 4. Trạng thái và điều kiện chuyển

### 4.1. Ô lưu giữ

```mermaid
stateDiagram-v2
  state "Trống" as T
  state "Bảo trì" as B
  state "Đang giữ chỗ" as G
  state "Chờ an vị" as C
  state "Đang lưu giữ" as L
  state "Sắp hết hạn / Quá hạn" as H
  T --> B: admin sửa ô
  B --> T
  T --> G: giữ chỗ
  G --> C: đối soát xong
  C --> L: quét QR rồi kích hoạt, hoặc Trụ trì duyệt ngoại lệ
  H --> L: gia hạn
  G --> T: hủy giữ chỗ (Mini App hoặc Admin, chưa nhận tiền)
  L --> T: di dời
```

### 4.2. Các bộ trạng thái khác

| Đối tượng | Chuỗi chuyển thực tế | Điều kiện |
|---|---|---|
| Hợp đồng | Đang giữ chỗ → Chờ an vị → Đang lưu giữ | Đối soát xong; đã quét QR |
| Hợp đồng, nhánh phụ | Sắp hết hạn, Quá hạn → Đang lưu giữ; Đã gộp; Đã hủy giữ chỗ | Gia hạn đã đối soát đủ; gộp hồ sơ; hủy từ Mini App hoặc Admin |
| Hồ sơ hương linh | Chờ thanh toán → Chờ kích hoạt → Đang hoạt động → Đã bảo lưu; Đã gộp | Lên lịch; kích hoạt; di dời; gộp |
| Đơn lễ | Chờ chuyển khoản / Chờ đối soát → Đã xác nhận → Đang chuẩn bị → Đang làm lễ → Hoàn thành; Đã hủy | Bấm tay ở admin; đối soát cũng đưa về Đã xác nhận |
| Giao dịch | Chờ thanh toán → Chờ đối soát → Đã thanh toán; Đã đóng | Gia đình báo chuyển hoặc quầy nhận tiền mặt; Thủ quỹ xác nhận; hủy giữ chỗ hoặc hủy đơn khi chưa có tiền |
| Việc hiện trường | Mới giao → Đã nhận việc → Hoàn thành (mâm lễ: Đã chuẩn bị) | QR, ảnh, đủ các bước; bỏ qua được bước nhận việc |
| Phiếu liên kết | Chờ Ban Tri khách xác nhận → Đã lập hợp đồng / Đã từ chối | Admin bấm |
| Cảnh báo hết hạn | Bước 0 → 5 | Bấm lần lượt, không theo số ngày còn lại |
| Nhắc lễ | Chờ nhắc → Đã lên lịch nhắc; Đã nhắc; Tắt nhắc | Chọn tay; không gửi thật |
| Khóa lễ | Còn chỗ / Đủ chỗ / Hết hạn đăng ký | Chỉ Mini App tính; admin dùng cờ có sẵn |
| Camera; kết nối ngân hàng | Trực tuyến ↔ Tạm dừng; Chưa kiểm tra → Đã kết nối ↔ Tạm ngắt | Bấm tay, mô phỏng |
| Thành viên; mẫu tin (04) | Chờ duyệt → Đã duyệt / Đã thu hồi, Từ chối | Chỉ trong bộ nhớ, tải lại trang là mất |

### 4.3. Trạng thái mồ côi hoặc chồng chéo

| Trạng thái | Vấn đề | Đề xuất cho BRD |
|---|---|---|
| Sắp hết hạn, Quá hạn (ô, HĐ) | Chỉ có trong dữ liệu mẫu; không chỗ nào tính theo ngày | Định nghĩa mốc ngày và tự chuyển |
| Chưa khớp đơn, Thiếu tiền, Chuyển thừa | Chỉ có trong dữ liệu mẫu | Nêu rõ ai hoặc hệ thống nào ghi nhận |
| Mới tạo (đơn) | Không kênh nào tạo ra | Bỏ, hoặc dùng cho đơn nháp |
| Quá hạn (việc) | Hạn chót là chữ ("Hôm nay") nên không tính được | Lưu ngày giờ thật |
| Khóa lễ đủ chỗ (cờ `full`) | Khóa mới luôn là chưa đủ, không nơi nào tự bật | Tính từ số đơn |
| Chờ an vị | Dùng cho cả "đã trả tiền, chưa hẹn" và "đã hẹn lịch" | Tách hai trạng thái |
| Đã lập hợp đồng (phiếu liên kết) | Dùng để chỉ "đã duyệt liên kết" | Đổi tên |
| Chờ thanh toán (hồ sơ) | Không đổi khi tiền đã đối soát, chỉ đổi khi lên lịch | Đổi cùng lúc với đối soát |
| Chờ duyệt di dời, Chờ xác minh | Chỉ là nhãn hiển thị ở Mini App, admin không nhận | Đưa vào dữ liệu chung |
| Đang làm lễ (đơn chăm sóc) | Đơn chăm sóc đi chung chuỗi với đơn lễ | Chuỗi riêng: Đang thực hiện → Hoàn thành |

---

## Phần 5. Lỗ hổng, lỗi logic và điểm bất hợp lý

### 5.1. Nghiêm trọng (chặn luồng hoặc sai dữ liệu)

| Mã | Vấn đề | Bằng chứng | Hệ quả | Cách kiểm |
|---|---|---|---|---|
| N-01 **[Đã sửa]** | Ô số tiền có min 10.000, step 50.000, mặc định 500.000 nên trình duyệt coi là không hợp lệ. Ở trang chủ ô này còn bị ẩn khi chọn Tùy tâm hoặc Mức gợi ý | index `poCustomAmt`; `01:641` | Bấm gửi không tạo đơn, khách không thấy lý do. Thu tiền mặt 500.000 ₫ không ghi được vào sổ | Chạy thử. **Đợt 1:** Khách gửi được ngay với lựa chọn mặc định (vẫn phải nhập tên và SĐT); lỗi tiếng Việt hiện dưới từng ô. Thu tiền mặt nhận 500.000 ₫ |
| N-02 **[Đã sửa]** | Mini App coi mọi phiên gia đình là chủ ô BA-T1-P1-A02, kể cả tài khoản chờ xác minh | `02:1427`, `02:1394` | Người lạ xem hồ sơ, công đức và đơn của gia đình khác; sửa được tên và ngày mất của hương linh | Chạy thử. **Đợt 1:** Quyền xét theo phiên đăng nhập. Tài khoản chờ xác minh hoặc chưa liên kết không thấy và không sửa được hồ sơ, đơn, ảnh, công đức của gia đình khác |
| N-03 **[Đã sửa]** | Từ auth, nút Vào Zalo Mini App tự lấy mật khẩu đã lưu nếu người dùng chỉ nhập SĐT. Cổng Zalo trong Mini App nhận SĐT bất kỳ | `auth:738`, `02:1437` | Biết SĐT là vào được, không cần OTP | Đọc code. **Đợt 1:** Mọi cách vào Mini App đều qua OTP giả lập hoặc mật khẩu. Mã sống 5 phút, sai 5 lần phải lấy mã mới, chặn tài khoản nội bộ |
| N-04 | Portal và index không kiểm tra vai trò khi giữ chỗ | `portal:825` | Thành viên giữ được ô, trái README. Theo code, tài khoản chờ xác minh cũng vậy | Chạy thử với Thành viên ở portal |
| N-05 **[Đã sửa]** | Năm trạng thái đối soát dùng chung một nút. "Chưa khớp đơn" tự gán vào đơn chờ đầu tiên. "Thiếu tiền" bị sửa thành đã thu đủ | `01:3046-3086` | GD-902 và GD-904 cùng ghi 500.000 ₫ cho đơn 103, sổ thừa 500.000 ₫. GD-903 mới nhận 10 triệu nhưng ghi sổ 12 triệu. Không từ chối, hoàn tiền hay hoàn tác được | Chạy thử. **Đợt 1:** Khoản chưa khớp phải tự chọn đơn hoặc để chờ. Sổ chỉ ghi số thực nhận chưa ghi, thiếu tiền thì hợp đồng không chuyển bước. Chưa có hoàn tiền và hoàn tác |
| N-06 **[Đã sửa]** | Thầy tri khách bấm Xác nhận được đơn đang chờ tiền | `01:2864`, `01:2880` | Đơn thành Đã xác nhận trong khi giao dịch vẫn Chờ thanh toán; không ghi Audit | Chạy thử bằng Trụ trì; Thầy tri khách có cùng quyền theo code. **Đợt 1:** Chặn khi chưa thu đủ. Chỉ Trụ trì duyệt ngoại lệ, bắt buộc lý do, có Audit, khoản tiền vẫn được theo dõi là chưa thu |
| N-07 **[Đã sửa]** | Gia hạn tại quầy và đơn tại quầy ghi thẳng Sổ công đức, không tạo giao dịch | `01:2336-2350`, `01:3829` | Vai trò chỉ được xem tài chính vẫn ghi sổ; Thủ quỹ không có gì để đối soát. Gia hạn luôn dùng một gói, không hỏi | Chạy thử gia hạn. **Đợt 2:** Gia hạn và đơn tại quầy chỉ tạo phiếu chờ, ghi rõ nguồn và người lập. Thủ quỹ xác nhận thu đủ thì mới ghi sổ, cộng hạn hoặc xác nhận đơn. Gia hạn được chọn gói |
| N-08 **[Đã sửa]** | Di dời thực hiện ngay khi bấm, không hỏi lại, không lý do, không cần duyệt | `01:2517` | Ô về Trống và có thể bán lại, HĐ cũ vẫn Đang lưu giữ | Chạy thử. **Đợt 1:** Có bước xác nhận nêu ô cũ, ô mới, hậu quả và lý do. Rời chùa: hợp đồng thành Đã thanh lý. Đổi ô: hợp đồng theo sang ô mới, phải quét QR lại. Chưa có bước duyệt hai người |
| N-09 | Trụ trì duyệt ngoại lệ thì hệ thống đánh dấu đã quét QR, không cần lý do | `01:2327` | Mất dấu vết việc chưa quét thật. README viết không ai được bỏ qua bước này, `01:360` lại cho phép | Đọc code |
| N-10 **[Đã sửa]** | Giữ chỗ không có thời hạn, không giới hạn số ô, admin và portal không có nút hủy | `store:1037`, `01:2255` | Ô bị khóa vô thời hạn nếu gia đình bỏ cuộc | Đọc code; đã xác nhận portal không có nút hủy. **Đợt 2:** Hạn mặc định 48 giờ (tạm tính, chờ nhà chùa chốt), hiện ở Admin, portal và Mini App. Admin hủy được, bắt buộc lý do, có Audit. Quá hạn chỉ cảnh báo; chưa giới hạn số ô |
| N-11 **[Đã sửa]** | Duyệt phiếu liên kết không gắn tài khoản với hồ sơ. Portal chỉ nhận vài tài khoản và SĐT viết cứng | `01:2173`, `portal:658` | Gia đình được duyệt vẫn thấy "Chưa liên kết ô lưu giữ" | Chạy thử. **Đợt 2:** Duyệt phiếu gắn tài khoản với mã hồ sơ. Portal và Mini App đọc chung một hàm trong `als_store.js`, đã bỏ danh sách SĐT viết cứng |
| N-12 **[Đã sửa]** | Mini App hủy giữ chỗ không xem trạng thái hiện tại và xóa hẳn giao dịch của HĐ | `02:912-920` | Hủy được cả khi tiền đã đối soát: giao dịch biến mất, dòng trong sổ vẫn còn, ô về Trống | Chạy thử. **Đợt 2:** Dùng chung hàm hủy với Admin. Chặn khi đã nhận hoặc đã báo chuyển tiền; giao dịch được đóng, không bị xóa |
| N-13 **[Đã sửa]** | Portal hiện phiếu yêu cầu của mọi gia đình | `portal:881` | Lộ họ tên, SĐT và mã ô của người khác | Chạy thử. **Đợt 2:** Mỗi tài khoản chỉ thấy phiếu của mình |
| N-14 | Số chỗ khóa lễ không được kiểm soát ngoài Mini App | `portal:477`, `01:2916`, `01:3812` | Đặt được 29 đơn cho khóa 20 chỗ từ portal. Khóa mới do admin mở không hiện ở index và portal | Chạy thử |
| N-15 | Mã HĐ, đơn, giao dịch, việc sinh ngẫu nhiên trong khoảng hẹp, không kiểm tra trùng (trừ giữ chỗ và Mini App) | `01:3641`, `portal:799` | 25 lần đặt đã sinh 5 mã trùng. Hệ thống tìm theo mã nên sẽ cập nhật nhầm đơn | Chạy thử ở portal |
| N-16 | Mọi đơn đặt từ trang chủ khi đã đăng nhập gia đình đều gắn ô BA-T1-P1-A02, ngày mất 15/06/2025, tuổi 84 | `index:1350-1354` | Sớ in sai thông tin hương linh | Đọc code |
| N-17 **[Đã sửa]** | Ngày âm lệch và mốc lễ không được tính | `01:200`, `01:472`, `store:157-159`, `portal:410` | 21/12/2026 là 13/11 ÂL, hệ thống ghi 12/11. Rằm tháng 11 là 23/12, lịch lễ ghi 14/11. Lễ 100 ngày của người mất 15/06/2025 rơi vào 22/09/2025, portal ghi 24/12/2026 "Còn 3 ngày" | Đã tính lại bằng lịch âm. **Đợt 1:** Đã có hàm đổi dương sang âm (GMT+7), đã sửa ngày viết cứng và dữ liệu mẫu. Lễ 49, 100 ngày và ngày giỗ được tính từ hồ sơ |

### 5.2. Trung bình (thiếu kiểm soát)

| Mã | Vấn đề | Bằng chứng | Cách kiểm |
|---|---|---|---|
| T-01 | SĐT, CCCD, ngày mất không kiểm tra định dạng ở hầu hết form. Bỏ trống CCCD thì lưu 12 số 0 như số thật | Phần 3; `store:1037` | Chạy thử |
| T-02 | Đăng ký nhận mã ô không tồn tại hoặc ô của gia đình khác, không cảnh báo | `store:658` | Chạy thử |
| T-03 | Yêu cầu tư vấn báo đã gửi nhưng không lưu. SĐT của khách đặt lễ cũng không được lưu nên không gọi lại được | index | Chạy thử |
| T-04 | An vị được dù giấy tờ mới đạt 0/3, không có cảnh báo | `01:2313` | Đọc code |
| T-05 | Nhân viên làm được việc của người khác: Chú tiểu Minh Đức hoàn thành việc của Cô Tâm Hạnh, nhật ký ảnh ghi tên Minh Đức | 03 | Chạy thử |
| T-06 | Nhân viên làm xong mâm lễ hoặc chăm sóc, đơn không chuyển sang bước tiếp theo; đơn chuyển Hoàn thành được dù việc chưa làm | `03:420-432`, `01:2864` | Chạy thử với mâm lễ; còn lại đọc code |
| T-07 | Lên lịch an vị không nhập ngày giờ, luôn giao một người. Việc đã giao không sửa, hủy hay giao lại được | `01:2297` | Đọc code |
| T-08 | Nhân viên không có cách báo sự cố hoặc từ chối việc | 03 | Đọc code |
| T-09 | Hủy đơn không xử lý giao dịch và việc đã sinh. Đổi khóa ở admin không cập nhật bản đơn của Mini App. **Đã sửa một phần ở Đợt 2:** hủy đơn ở Admin đóng phiếu chưa có tiền; việc đã sinh và phần đổi khóa còn nguyên | `01:3840` | Đọc code |
| T-10 | Ở Mini App, các nút tải biên lai, đóng tiền mặt, tải phiếu, lưu cài đặt, báo mất QR, yêu cầu di dời, đổi chủ hồ sơ, thu hồi thành viên chỉ hiện thông báo, admin không nhận được gì | 02 | Chạy thử |
| T-11 | Đổi khóa lễ ở Mini App tự nhảy giữa hai khóa cố định, không cho chọn | `02:1403` | Đọc code |
| T-12 | Sớ gồm cả đơn chưa xác nhận; tiêu đề viết cứng 12/11 (**tiêu đề đã sửa**, nay theo ngày khóa lễ; phần đơn chưa xác nhận còn nguyên) | `01:2932` | Đọc code |
| T-13 | Đơn dự trực tiếp từ portal lưu 0 người, 0 suất cơm | `portal:813` | Chạy thử |
| T-14 | HĐ không có giao dịch được coi là đã trả đủ | `01:2126`, `store:1202` | Đọc code |
| T-15 | Không ghi Audit khi chuyển trạng thái đơn, tạo đơn quầy, thu tiền mặt, giao việc, đăng nhập, sửa hồ sơ từ Mini App | 01, 02 | Chạy thử với đơn; còn lại đọc code |
| T-16 | Không tách người lập và người duyệt: một người thu tiền mặt, đối soát và ghi sổ; Thầy tri khách đổi được bảng giá | `01:1363` | Đọc code |
| T-17 | Cảnh báo 5 bước không gắn mốc ngày. Chọn "Gia đình đồng ý gia hạn" không tạo phiếu gia hạn. Gia hạn xong bước cảnh báo không về 0 | `01:3163`, `01:3392` | Chạy thử điểm cuối |
| T-18 | Hồ sơ tạo tay: ô là chữ tự do, trạng thái Đang hoạt động ngay, không đồng bộ ô và HĐ | `01:3767` | Đọc code |
| T-19 | Ô đôi chỉ lưu một ngày mất và một tuổi cho hai hương linh | `store:1037`, `01:3641` | Đọc code |
| T-20 | Gia đình bị từ chối liên kết vẫn thấy "đang chờ"; từ chối không ghi lý do | portal, 01 | Đọc code |
| T-21 | Lời tưởng niệm ở 04 và một số nội dung ở portal không lọc ký tự, có thể chèn mã HTML; lời tưởng niệm không qua duyệt | `04:351` | Đọc code |
| T-22 | Mật khẩu lưu nguyên văn trong trình duyệt; tối thiểu 4 ký tự; quên mật khẩu không cho đặt lại | auth, store | Đọc code |
| T-23 | Hạn HĐ tính từ ngày đăng ký, không từ ngày an vị; dùng ngày giả lập 21/12/2026, còn sổ công đức dùng ngày máy | `store:75`, `store:755` | Chạy thử về ngày ghi sổ |
| T-24 | Tra cứu công khai trả tên, pháp danh, mã ô không cần đăng nhập; mọi kết quả đều dẫn tới trang tưởng niệm cụ Nguyễn Văn An | index | Đọc code |
| T-25 | Số phiếu công đức đánh theo vị trí trong danh sách nên đổi số khi có phiếu mới | `02:1061` | Đọc code |

### 5.3. Lệch dữ liệu giữa các màn hình

| Mã | Điểm lệch |
|---|---|
| L-01 | Ô A01, B02, C03, C04 có trạng thái nhưng không có HĐ; C04 Sắp hết hạn nên không vào Cảnh báo |
| L-02 | HĐ-004 dùng gói 3 năm, không có trong bảng giá |
| L-03 | Trang chủ ghi khóa Tụng kinh Chủ nhật còn 14 chỗ, Mini App tính còn 20 |
| L-04 | Đại lễ Cầu an báo đủ 20/20 dù chỉ có 1 đơn; khóa Cầu siêu sáng Rằm được cộng cứng 8 hồ sơ (`01:2916`) |
| L-05 | "Tụng kinh chiều" và "Tụng kinh chiều Chủ nhật" là hai tên cho một khóa nên đơn không khớp khóa |
| L-06 | Đơn 099 là "Cúng thất thứ 6" ngày 18/12/2026 cho người mất 12/12/2025, tức đã hơn một năm |
| L-07 | Sổ ghi 800.000 ₫ Phí chăm sóc của Bùi Quốc Bảo, đơn tương ứng (105) là tụng kinh |
| L-08 | Đơn ở Mini App có mã không tồn tại trong danh sách đơn của admin: 087, 091, 106, 109, 112 |
| L-09 | Giá dịch vụ khác nhau: Mini App có mức 300.000, 500.000, 800.000, 1.200.000; các kênh khác chỉ 500.000 và 1.200.000 |

### 5.4. Nhỏ (câu chữ và giao diện)

| Mã | Hiện tại | Đề xuất |
|---|---|---|
| U-01 | "Walk-in", "Audit Log", "Nhật ký Audit" | "Tại quầy", "Nhật ký thao tác" |
| U-02 | "Webhook", "Hero", "Checklist", "timestamp", "LIVE CAM" | "Tự động nhận thông báo từ ngân hàng", "Ảnh bìa", "Các bước cần làm", "Giờ chụp", "Camera trực tiếp" |
| U-03 | Mã quy tắc "BR-ALS-05", "BR-ALS-09" hiện trong thông báo | Bỏ mã, chỉ giữ lý do |
| U-04 | "NĐ 13", "NĐD", "Đổi chủ HS" | Viết đầy đủ |
| U-05 | "ký gửi" và "lưu giữ"; "Tủ" và "Dãy" | Chọn một từ dùng thống nhất |
| U-06 | Trang chủ hứa mã hóa dữ liệu, tự cấp Phiếu công đức, nhắc trước 7 ngày; 03 hứa tự tạo lịch lễ âm | Bỏ hoặc ghi rõ là dự kiến, vì code chưa làm |
| U-07 | Portal nói sinh VietQR nhưng không hiện mã | Hiện mã, hoặc hướng dẫn sang Mini App |
| U-08 | Ở phiếu đăng ký ô của Mini App, phần giấy tờ nằm dưới nút gửi | Đưa lên trên nút |
| U-09 | Tên chùa và hotline viết cứng ở auth, portal, 04 | Lấy từ cấu hình trang |

### 5.5. Thứ tự xử lý đề xuất

1. **Trước demo:** ~~N-01, N-02, N-03, N-17~~ (đã sửa ở Đợt 1), ~~N-13~~ (đã sửa ở Đợt 2). Lỗi dễ lộ nhất khi trình bày.
2. **Trước khi chốt BRD** (cần quyết định nghiệp vụ): còn N-09 (N-05, N-06, N-08 đã sửa ở Đợt 1; N-07, N-10, N-11, N-12 đã sửa ở Đợt 2). Mức 48 giờ của N-10 vẫn cần nhà chùa chốt.
3. **Trước nghiệm thu:** N-04, N-14, N-15, N-16 và nhóm Trung bình.
4. **Khi rảnh:** nhóm lệch dữ liệu mẫu và câu chữ.

---

## Phần 6. Câu hỏi mở

### Giữ chỗ và lưu giữ

1. Giữ chỗ được bao lâu nếu chưa chuyển tiền (demo đang tạm để 48 giờ)? Có cần đặt cọc không, và ai được gia hạn thời gian giữ?
2. Mỗi gia đình được giữ tối đa mấy ô cùng lúc? Thành viên có được giữ chỗ không, hay chỉ Người đại diện?
3. Gia đình hủy trước an vị thì hoàn tiền bao nhiêu? Sau an vị thì sao?
4. Đổi sang ô khác giá hoặc khác tháp thì xử lý phần chênh lệch thế nào?
5. Hạn hợp đồng tính từ ngày đăng ký, ngày trả đủ hay ngày an vị?
6. "Dài hạn" là bao nhiêu năm? Có gói 3 năm như trong dữ liệu mẫu không?
7. Ô đôi: hai hương linh có thể an vị hai thời điểm khác nhau không? Hạn tính theo ai?

### An vị, di dời, quá hạn

8. Thiếu giấy tờ có được an vị không? Nếu được thì ai duyệt và bổ sung trong bao lâu?
9. Trụ trì có được bỏ qua bước quét QR không? README và màn hình đang nói ngược nhau.
10. Di dời cần những ai đồng ý và giấy tờ gì? Tịnh tài còn lại có hoàn không?
11. Quá hạn bao lâu thì chuyển sang bước 5, và nhà chùa làm gì với tro cốt không ai nhận?

### Tịnh tài và đối soát

12. Lễ và lưu giữ là phí cố định hay tùy tâm? Từ ngữ trên màn hình và phiếu cần theo đúng tính chất này.
13. Chuyển thiếu thì giữ chờ bổ sung hay hoàn lại? Chuyển thừa có được tự coi là phát tâm không, hay phải hỏi gia đình?
14. Tiền vào sai nội dung thì ai xác định của đơn nào? Có cần hai người xác nhận không?
15. Thầy tri khách có được nhận tiền mặt tại quầy không? Nếu có, bàn giao cho Thủ quỹ thế nào?
16. Phiếu công đức có cần số thứ tự liên tục và giá trị chứng từ không?
17. Ban hộ tự và Thủ quỹ khác nhau thế nào về quyền tài chính?

### Khóa lễ và lịch âm

18. Sức chứa tính theo số hương linh, số đơn hay số người dự?
19. Đơn chưa trả tiền có được ghi vào Sớ không? Chốt danh sách trước lễ bao lâu?
20. Tháng nhuận và ngày 30 thiếu thì làm giỗ ngày nào?
21. Các mốc 49 ngày, 100 ngày, giỗ đầu tính ngày mất là ngày thứ nhất hay ngày thứ không?

### Tài khoản, riêng tư, phạm vi

22. Xác minh quyền đại diện bằng gì (CCCD, mã biên nhận, gặp trực tiếp)? Hai người cùng nhận là đại diện thì ai quyết?
23. Tên, pháp danh và vị trí ô có được tra cứu công khai không, hay cần gia đình đồng ý?
24. Ai được xem CCCD và camera? Lưu bao lâu?
25. Trang tưởng niệm và VPPOS có nằm trong phạm vi bàn giao lần này không?
26. Ai tạo, khóa tài khoản nội bộ và đặt lại mật khẩu? Hiện chưa có màn hình cho việc này.

---

## Phụ lục. Giới hạn của lần rà soát

- Các mục ghi "Đọc code" chưa được bấm thử. Nên chạy lại những mục này trước khi đưa vào biên bản nghiệm thu.
- Khi thử N-12, bước đối soát được mô phỏng bằng cách sửa dữ liệu giống kết quả của màn tài chính, chưa làm qua hai tab thật.
- Khi thử N-11, bước duyệt được mô phỏng bằng cách đổi trạng thái phiếu, đúng thay đổi mà nút duyệt ở admin thực hiện.
- Khi thử T-02, đăng ký được gọi thẳng qua hàm của kho dữ liệu, không qua form. Theo code, form không kiểm tra thêm gì.
- Chưa kiểm tra hiển thị trên điện thoại thật, trình duyệt khác và tốc độ với dữ liệu lớn.
- Số dòng đúng với commit `3b5f987`, sẽ lệch khi code thay đổi.
