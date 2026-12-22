/* =============================================================================
   ALSStore - kho dữ liệu demo dùng chung (localStorage) cho wireframes An Lạc Số GĐ 1
   Key: ALS_DEMO_STATE_V1
   API: attach(name, arr) · persist() · reload() · onChange(cb) · reset() · get(name)
   ============================================================================= */
(function (global) {
  'use strict';
  var KEY = 'ALS_DEMO_STATE_V1';
  var SESSION_KEY = 'ALS_SESSION_V1';
  var ACCOUNTS_KEY = 'ALS_ACCOUNTS_V1';
  var VERSION = 4;
  var ACCOUNTS_VERSION = 2;

  var DEMO_ACCOUNTS = [
    { id: 'trutri', phone: '0900000001', pass: '123456', name: 'HT. Thích Tâm An', role: 'Trụ trì', group: 'internal', target: '01_web_admin.html', desc: 'Toàn quyền vận hành, audit & duyệt ngoại lệ' },
    { id: 'trikhach', phone: '0900000002', pass: '123456', name: 'ĐĐ. Thích Minh Tuệ', role: 'Thầy tri khách', group: 'internal', target: '01_web_admin.html', desc: 'Sơ đồ ô, an vị, lịch âm, đặt lễ & xuất Sớ' },
    { id: 'banhotu', phone: '0900000003', pass: '123456', name: 'Cư sĩ Phúc Thành', role: 'Ban hộ tự', group: 'internal', target: '01_web_admin.html', desc: 'Giám sát vận hành & duyệt đối soát' },
    { id: 'thuquy', phone: '0900000004', pass: '123456', name: 'Cô Diệu Hoa', role: 'Thủ quỹ', group: 'internal', target: '01_web_admin.html', desc: 'Đối soát VietQR, thu tiền mặt & Sổ công đức' },
    { id: 'nguoidaidien', phone: '0900000005', pass: '123456', name: 'Chị Nguyễn Thị Lan', role: 'Người đại diện', group: 'family', target: 'portal_gia_dinh.html', desc: 'Chủ hồ sơ ô BA-T1-P1-A02 (Hương linh Minh Tâm)' },
    { id: 'thanhvien', phone: '0900000006', pass: '123456', name: 'Anh Nguyễn Minh Quân', role: 'Thành viên gia đình', group: 'family', target: 'portal_gia_dinh.html', desc: 'Con trai · Xem lịch âm, đặt lễ & xem camera' },
    { id: 'nhanvien', phone: '0900000007', pass: '123456', name: 'Chú tiểu Minh Đức', role: 'Nhân viên hiện trường', group: 'staff', target: '03_nhan_vien_hien_truong.html', desc: 'Nhận việc, quét mã QR tại ô & chụp ảnh trực tiếp' }
  ];

  function getTodayVi() {
    var d = new Date();
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var yyyy = d.getFullYear();
    return dd + '/' + mm + '/' + yyyy;
  }

  var SEED = {
    slots: [
      { code: 'BA-T1-P1-A01', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Đang lưu giữ', soul: 'Lê Thị Cúc', dharma: 'Diệu Liên', rep: 'Lê Văn Hùng', souls: [{ name: 'Lê Thị Cúc', dharma: 'Diệu Liên' }] },
      { code: 'BA-T1-P1-A02', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Sắp hết hạn', soul: 'Nguyễn Văn An', dharma: 'Minh Tâm', rep: 'Nguyễn Thị Lan', souls: [{ name: 'Nguyễn Văn An', dharma: 'Minh Tâm' }] },
      { code: 'BA-T1-P1-A03', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Trống', soul: '', dharma: '', rep: '', souls: [] },
      { code: 'BA-T1-P1-A04', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Chờ an vị', soul: 'Phạm Văn Đức & Phạm Thị Xuân', dharma: 'Quảng Trí & Diệu Xuân', rep: 'Phạm Thị Hoa', souls: [{ name: 'Phạm Văn Đức', dharma: 'Quảng Trí' }, { name: 'Phạm Thị Xuân', dharma: 'Diệu Xuân' }] },
      { code: 'BA-T1-P1-A05', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Đang giữ chỗ', soul: 'Vũ Thị Mùi', dharma: 'Tâm An', rep: 'Vũ Minh Tuấn', souls: [{ name: 'Vũ Thị Mùi', dharma: 'Tâm An' }] },
      { code: 'BA-T1-P1-A06', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Trống', soul: '', dharma: '', rep: '', souls: [] },
      { code: 'BA-T2-P1-B01', tower: 'BA', floor: 'Tầng 2', type: 'Ô đơn', state: 'Quá hạn', soul: 'Đỗ Văn Long', dharma: 'Tịnh Hải', rep: 'Đỗ Thị Nga', souls: [{ name: 'Đỗ Văn Long', dharma: 'Tịnh Hải' }] },
      { code: 'BA-T2-P1-B02', tower: 'BA', floor: 'Tầng 2', type: 'Ô đôi', state: 'Đang lưu giữ', soul: 'Hoàng Văn Sơn & Hoàng Thị Lan', dharma: 'Thiện Đức & Diệu Hạnh', rep: 'Hoàng Minh', souls: [{ name: 'Hoàng Văn Sơn', dharma: 'Thiện Đức' }, { name: 'Hoàng Thị Lan', dharma: 'Diệu Hạnh' }] },
      { code: 'TB-T1-P1-C01', tower: 'TB', floor: 'Tầng 1', type: 'Ô đôi', state: 'Đang lưu giữ', soul: 'Bùi Văn Hòa & Bùi Thị Sen', dharma: 'Thiện Tâm & Diệu Ngọc', rep: 'Bùi Quốc Bảo', souls: [{ name: 'Bùi Văn Hòa', dharma: 'Thiện Tâm' }, { name: 'Bùi Thị Sen', dharma: 'Diệu Ngọc' }] },
      { code: 'TB-T1-P1-C02', tower: 'TB', floor: 'Tầng 1', type: 'Ô đơn', state: 'Trống', soul: '', dharma: '', rep: '', souls: [] },
      { code: 'TB-T1-P1-C03', tower: 'TB', floor: 'Tầng 1', type: 'Ô đơn', state: 'Chờ an vị', soul: 'Ngô Văn Phúc', dharma: 'Huệ Minh', rep: 'Ngô Thị Hà', souls: [{ name: 'Ngô Văn Phúc', dharma: 'Huệ Minh' }] },
      { code: 'TB-T1-P1-C04', tower: 'TB', floor: 'Tầng 1', type: 'Ô đơn', state: 'Sắp hết hạn', soul: 'Đặng Thị Lý', dharma: 'Chân Như', rep: 'Đặng Quang', souls: [{ name: 'Đặng Thị Lý', dharma: 'Chân Như' }] }
    ],

    contracts: [
      { id: 'ALS-HD-2026-018', slot: 'BA-T1-P1-A04', soul: 'Phạm Văn Đức (Quảng Trí) & Phạm Thị Xuân (Diệu Xuân)', rep: 'Phạm Thị Hoa', pkg: 'Dài hạn', fee: 45000000, due: '-', state: 'Chờ an vị', scheduled: true, nvVerified: false, docsVerified: { deathCert: true, cremationCert: false, repCccd: true }, docsNote: 'Gia đình hẹn mang bản gốc giấy hỏa táng khi an vị' },
      { id: 'ALS-HD-2026-019', slot: 'BA-T1-P1-A05', soul: 'Vũ Thị Mùi (Tâm An)', rep: 'Vũ Minh Tuấn', pkg: '5 năm', fee: 12000000, due: '20/12/2031', state: 'Đang giữ chỗ', scheduled: false, nvVerified: false, docsVerified: { deathCert: false, cremationCert: false, repCccd: false }, docsNote: 'Mang bản gốc khi làm lễ an vị' },
      { id: 'ALS-HD-2026-011', slot: 'BA-T1-P1-A02', soul: 'Nguyễn Văn An (Minh Tâm)', rep: 'Nguyễn Thị Lan', pkg: '5 năm', fee: 12000000, due: '15/01/2027', state: 'Sắp hết hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-004', slot: 'BA-T2-P1-B01', soul: 'Đỗ Văn Long (Tịnh Hải)', rep: 'Đỗ Thị Nga', pkg: '3 năm', fee: 8000000, due: '01/11/2026', state: 'Quá hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-009', slot: 'TB-T1-P1-C01', soul: 'Bùi Văn Hòa (Thiện Tâm) & Bùi Thị Sen (Diệu Ngọc)', rep: 'Bùi Quốc Bảo', pkg: 'Dài hạn', fee: 45000000, due: '-', state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' }
    ],

    profiles: [
      { id: 'HL-01', name: 'Nguyễn Văn An', dharma: 'Minh Tâm', lunar: '20/05 ÂL', solar: '15/06/2025', age: 84, slot: 'BA-T1-P1-A02', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 2, state: 'Đang hoạt động', hasPhoto: true },
      { id: 'HL-02', name: 'Phạm Văn Đức & Phạm Thị Xuân', dharma: 'Quảng Trí & Diệu Xuân', lunar: '11/11 ÂL', solar: '20/12/2026', age: 76, slot: 'BA-T1-P1-A04', rep: 'Phạm Thị Hoa', phone: '0900 000 012', cccd: '000000003219', members: 1, state: 'Chờ kích hoạt', hasPhoto: true },
      { id: 'HL-03', name: 'Đỗ Văn Long', dharma: 'Tịnh Hải', lunar: '03/12 ÂL (lùi từ nhuận)', solar: 'Chỉ nhớ giỗ âm', age: 78, slot: 'BA-T2-P1-B01', rep: 'Đỗ Thị Nga', phone: '0900 000 013', cccd: '000000009102', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-04', name: 'Lê Văn Bình', dharma: 'Tịnh Tâm', lunar: '19/02 ÂL', solar: '12/03/2022', age: 62, slot: 'Đã di dời', rep: 'Lê Minh Tuấn', phone: '0900 000 014', cccd: '000000004411', members: 1, state: 'Đã bảo lưu', hasPhoto: false }
    ],

    orders: [
      { code: 'ALS-DL-2026-101', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Nguyễn Văn An (Minh Tâm)', slot: 'BA-T1-P1-A02', deathDate: '15/06/2025 (20/05 ÂL)', age: 84, donor: 'Nguyễn Thị Lan', prayer: 'Cầu siêu độ hương linh sớm siêu sinh Tịnh độ', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 1200000, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-102', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Lê Thị Cúc (Diệu Liên)', slot: 'BA-T1-P1-A01', deathDate: '05/03/2024 (25/01 ÂL)', age: 80, donor: 'Lê Văn Hùng', prayer: 'Cầu âm siêu dương thái, gia đạo an khang', attend: 'Dự trực tiếp', guests: 3, vegMeals: 3, mode: 'Tùy tâm', amount: 0, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-103', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Vũ Thị Mùi (Tâm An)', slot: 'BA-T1-P1-A05', deathDate: '10/11/2026 (02/10 ÂL)', age: 72, donor: 'Vũ Minh Tuấn', prayer: 'Cầu vãng sinh miền cực lạc', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Chờ chuyển khoản', extra: false },
      { code: 'ALS-DL-2026-104', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Hoàng Thị Lan (Diệu Hạnh)', slot: 'BA-T2-P1-B02', deathDate: '04/11/2026 (25/09 ÂL)', age: 75, donor: 'Hoàng Minh', prayer: 'Cúng 49 ngày, hồi hướng công đức', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 1200000, status: 'Đang chuẩn bị', extra: true },
      { code: 'ALS-DL-2026-105', session: 'Tụng kinh chiều', date: '21/12', soul: 'Bùi Thị Sen (Diệu Ngọc)', slot: 'TB-T1-P1-C01', deathDate: '18/04/2023 (28/02 ÂL)', age: 79, donor: 'Bùi Quốc Bảo', prayer: 'Cầu an lành cho con cháu', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 800000, status: 'Đang làm lễ', extra: false },
      { code: 'ALS-DL-2026-099', session: 'Cúng thất thứ 6', date: '18/12', soul: 'Hoàng Văn Sơn (Thiện Đức)', slot: 'BA-T2-P1-B02', deathDate: '12/12/2025 (23/10 ÂL)', age: 77, donor: 'Hoàng Minh', prayer: 'Tưởng nhớ cha hiền', attend: 'Dự trực tiếp', guests: 4, vegMeals: 4, mode: 'Cố định', amount: 1000000, status: 'Hoàn thành', extra: false },
      { code: 'ALS-DL-2026-098', session: 'Đại lễ Cầu an', date: '25/12', soul: 'Đặng Thị Lý (Chân Như)', slot: 'TB-T1-P1-C04', deathDate: '08/09/2022 (13/08 ÂL)', age: 82, donor: 'Đặng Quang', prayer: 'Cầu bình an gia quyến', attend: 'Dự trực tiếp', guests: 2, vegMeals: 0, mode: 'Gợi ý', amount: 500000, status: 'Mới tạo', extra: false },
      { code: 'ALS-DL-2026-095', session: 'Đổi lịch lễ', date: '15/12', soul: 'Ngô Văn Phúc (Huệ Minh)', slot: 'TB-T1-P1-C03', deathDate: '01/12/2026 (23/10 ÂL)', age: 69, donor: 'Ngô Thị Hà', prayer: 'Xin đổi sang khóa sau', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Đã hủy', extra: false }
    ],

    transactions: [
      { id: 'GD-901', order: 'ALS-DL-2026-101', method: 'VietQR', expected: 1200000, actual: 1200000, status: 'Đã thanh toán' },
      { id: 'GD-902', order: '- (Sai nội dung)', method: 'VietQR', expected: 500000, actual: 500000, status: 'Chưa khớp đơn' },
      { id: 'GD-903', order: 'ALS-HD-2026-019', method: 'VietQR', expected: 12000000, actual: 10000000, status: 'Thiếu tiền' },
      { id: 'GD-904', order: 'ALS-DL-2026-103', method: 'Tiền mặt', expected: 500000, actual: 0, status: 'Chờ thanh toán' },
      { id: 'GD-905', order: 'ALS-DL-2026-105', method: 'VietQR', expected: 800000, actual: 1000000, status: 'Chuyển thừa' }
    ],

    meritLedger: [
      { date: '21/12/2026', donor: 'Nguyễn Thị Lan', soul: 'Minh Tâm', cat: 'Cúng dường lễ', amount: 1200000 },
      { date: '20/12/2026', donor: 'Phạm Thị Hoa', soul: 'Quảng Trí & Diệu Xuân', cat: 'Phí lưu giữ', amount: 45000000 },
      { date: '19/12/2026', donor: 'Bùi Quốc Bảo', soul: 'Thiện Tâm & Diệu Ngọc', cat: 'Phí chăm sóc', amount: 800000 },
      { date: '18/12/2026', donor: 'Hoàng Minh', soul: 'Thiện Đức', cat: 'Phát tâm thêm', amount: 500000 }
    ],

    photoLogs: [
      { type: 'Lễ an vị', slot: 'BA-T1-P1-A01', time: '09:15 20/12/2026', staff: 'Minh Đức', note: 'Hoàn tất an vị Diệu Liên' },
      { type: 'Mâm lễ', slot: 'BA-T2-P1-B02', time: '07:45 21/12/2026', staff: 'Tâm Hạnh', note: 'Mâm lễ chay 49 ngày Diệu Hạnh' },
      { type: 'Chăm sóc định kỳ', slot: 'BA-T1-P1-A02', time: '10:15 19/12/2026 · 10/11 ÂL', staff: 'Minh Đức', note: 'Đã vệ sinh & thay hoa sen Minh Tâm' },
      { type: 'Chăm sóc định kỳ', slot: 'TB-T1-P1-C01', time: '14:20 19/12/2026', staff: 'Tâm Hạnh', note: 'Lau tủ kính ô đôi sạch sẽ' }
    ],

    tasks: [
      { id: 'NV-01', type: 'Lễ an vị', title: 'Lễ an vị Quảng Trí & Diệu Xuân', dharmaName: 'Quảng Trí & Diệu Xuân', slot: 'BA-T1-P1-A04', orderCode: 'ALS-HD-2026-018', deadline: '10:30 hôm nay', note: 'Ô đôi · Đặt hoa sen trắng trước giờ an vị 15 phút', status: 'Mới giao', completedAt: null, ref: 'BA-T1-P1-A04', staff: 'Chú tiểu Minh Đức', due: '10:30 hôm nay' },
      { id: 'NV-02', type: 'Chuẩn bị mâm lễ', title: 'Mâm lễ chay 49 ngày Diệu Hạnh', dharmaName: 'Diệu Hạnh', slot: 'BA-T2-P1-B02', orderCode: 'ALS-DL-2026-104', deadline: '09:00 hôm nay (Gấp)', note: '1 mâm chay cao, 1 bình hoa cúc, 5 trái cây', status: 'Quá hạn', completedAt: null, ref: 'ALS-DL-2026-104', staff: 'Cô Tâm Hạnh', due: '09:00 hôm nay' },
      { id: 'NV-03', type: 'Chăm sóc định kỳ', title: 'Vệ sinh & thay hoa định kỳ ô đôi', dharmaName: 'Thiện Tâm & Diệu Ngọc', slot: 'TB-T1-P1-C01', orderCode: 'ALS-CS-2026-089', deadline: '16:00 hôm nay', note: 'Lau tủ kính, thay nước bình hoa', status: 'Đã nhận việc', completedAt: null, ref: 'TB-T1-P1-C01', staff: 'Chú tiểu Minh Đức', due: '16:00 hôm nay' },
      { id: 'NV-04', type: 'Chăm sóc định kỳ', title: 'Vệ sinh định kỳ Minh Tâm', dharmaName: 'Minh Tâm', slot: 'BA-T1-P1-A02', orderCode: 'ALS-CS-2026-077', deadline: '19/12/2026 · 10/11 ÂL', note: 'Đã vệ sinh và gửi ảnh về Zalo thân nhân', status: 'Hoàn thành', completedAt: '10:15 19/12/2026 · 10/11 ÂL', ref: 'BA-T1-P1-A02', staff: 'Chú tiểu Minh Đức', due: '19/12/2026 · 10/11 ÂL' }
    ],

    miniOrders: [
      { code: 'ALS-DL-2026-112', title: 'Đơn nháp lễ cầu an', attend: 'Dự trực tiếp', status: 'Mới tạo', note: 'Chờ chọn gói lễ' },
      { code: 'ALS-DL-2026-109', title: 'Cầu siêu sáng Rằm', attend: 'Ủy thác từ xa', status: 'Chờ chuyển khoản', note: '1.200.000 ₫' },
      { code: 'ALS-DL-2026-106', title: 'Ghi tên tụng kinh cuối tuần', attend: 'Dự trực tiếp', status: 'Đã xác nhận', note: 'Tùy tâm miễn trả trước' },
      { code: 'ALS-DL-2026-104', title: 'Lễ 49 ngày · Diệu Hạnh', attend: 'Ủy thác từ xa', status: 'Đang chuẩn bị', note: 'Mâm chay đã giao NV' },
      { code: 'ALS-DL-2026-105', title: 'Tụng kinh chiều', attend: 'Ủy thác từ xa', status: 'Đang làm lễ', note: 'Đang phát trực tiếp' },
      { code: 'ALS-DL-2026-091', title: 'Lễ cầu siêu Rằm tháng 10', attend: 'Ủy thác từ xa', status: 'Hoàn thành', note: 'Đã gửi ảnh & bản ghi' },
      { code: 'ALS-DL-2026-087', title: 'Đổi lịch thất thứ 6', attend: 'Dự trực tiếp', status: 'Đã hủy', note: 'Hủy trước hạn chốt' }
    ],

    holdRequests: [],

    sessions: [
      { name: 'Cầu siêu sáng Rằm', date: '23/12/2026 · 08:00', shortDate: '23/12', cap: 20, full: false, desc: 'Chánh điện · Tự động tổng hợp đơn Đã xác nhận vào Sớ Cầu Siêu.' },
      { name: 'Tụng kinh chiều Chủ nhật', date: '27/12/2026 · 14:00', shortDate: '27/12', cap: 20, full: false, desc: 'Chánh điện · Phù hợp cúng tuần thất, 49 ngày, 100 ngày.' },
      { name: 'Đại lễ Cầu an', date: '25/12/2026 · 08:30', shortDate: '25/12', cap: 20, full: true, desc: 'Đã đủ 20/20 hồ sơ (Hệ thống tự khóa nhận thêm đơn mới).' }
    ],

    auditLogs: [
      { time: '09:10 21/12/2026', actor: 'HT. Thích Tâm An (Trụ trì)', action: 'Xem CCCD (NĐ 13)', target: 'HL-01', detail: 'Đối chiếu hồ sơ gia hạn ô BA-T1-P1-A02' },
      { time: '16:40 20/12/2026', actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', action: 'Lên lịch an vị', target: 'ALS-HD-2026-018', detail: 'Giao việc quét QR ô đôi BA-T1-P1-A04' }
    ],

    alertSteps: { 'ALS-HD-2026-011': 2, 'ALS-HD-2026-004': 4 }
  };

  var attached = {};

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function read() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.data) return s;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function write(state) {
    try { global.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function ensure() {
    var s = read();
    if (!s) {
      s = { version: VERSION, updatedAt: Date.now(), data: clone(SEED) };
      write(s);
    } else {
      if (!s.data.holdRequests) s.data.holdRequests = [];
      if (!s.data.sessions) s.data.sessions = clone(SEED.sessions);
      if (!s.data.auditLogs) s.data.auditLogs = clone(SEED.auditLogs);
      if (!s.data.alertSteps) s.data.alertSteps = clone(SEED.alertSteps);
      if (Array.isArray(s.data.contracts)) {
        s.data.contracts.forEach(function (c) {
          if (!c.docsVerified) c.docsVerified = { deathCert: false, cremationCert: false, repCccd: false };
          if (c.docsNote === undefined) c.docsNote = '';
        });
      }
    }
    return s;
  }

  function fill(target, src) {
    if (Array.isArray(target)) {
      target.length = 0;
      (src || []).forEach(function (x) { target.push(x); });
    } else if (target && typeof target === 'object') {
      Object.keys(target).forEach(function (k) { delete target[k]; });
      Object.keys(src || {}).forEach(function (k) { target[k] = src[k]; });
    }
  }

  function attach(name, ref) {
    var s = ensure();
    var fallback = Array.isArray(ref) ? [] : {};
    var src = s.data[name] !== undefined ? s.data[name] : clone(SEED[name] || fallback);
    fill(ref, clone(src));
    attached[name] = ref;
    return ref;
  }

  function persist() {
    var s = ensure();
    var changed = false;
    Object.keys(attached).forEach(function (name) {
      var json = JSON.stringify(attached[name]);
      if (JSON.stringify(s.data[name]) !== json) {
        s.data[name] = JSON.parse(json);
        changed = true;
      }
    });
    if (changed) {
      s.updatedAt = Date.now();
      write(s);
    }
    return changed;
  }

  function reload() {
    var s = ensure();
    Object.keys(attached).forEach(function (name) {
      var fallback = Array.isArray(attached[name]) ? [] : {};
      var src = s.data[name] !== undefined ? s.data[name] : clone(SEED[name] || fallback);
      fill(attached[name], clone(src));
    });
  }

  function onChange(cb) {
    global.addEventListener('storage', function (e) {
      if (e.key === KEY || e.key === SESSION_KEY || e.key === null) {
        reload();
        if (typeof cb === 'function') cb(e);
      }
    });
  }

  function writeAccountsBox(items) {
    try {
      global.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify({ v: ACCOUNTS_VERSION, items: items }));
    } catch (e) { /* ignore */ }
  }

  function reset() {
    write({ version: VERSION, updatedAt: Date.now(), data: clone(SEED) });
    writeAccountsBox(clone(DEMO_ACCOUNTS));
    try {
      global.localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ignore */ }
    reload();
  }

  function get(name) {
    var s = ensure();
    return clone(s.data[name] || []);
  }

  function getAccounts() {
    try {
      var raw = global.localStorage.getItem(ACCOUNTS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === ACCOUNTS_VERSION && Array.isArray(parsed.items) && parsed.items.length) {
          return clone(parsed.items);
        }
      }
      var fresh = clone(DEMO_ACCOUNTS);
      writeAccountsBox(fresh);
      return clone(fresh);
    } catch (e) { /* ignore */ }
    return clone(DEMO_ACCOUNTS);
  }

  function getSession() {
    try {
      var raw = global.localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function setSession(sess) {
    try { global.localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch (e) { /* ignore */ }
    return sess;
  }

  function clearSession() {
    try { global.localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
  }

  function isInternalRole(role) {
    return ['Trụ trì', 'Thầy tri khách', 'Ban hộ tự', 'Thủ quỹ'].indexOf(role) !== -1;
  }

  function isFamilyRole(role) {
    return role === 'Người đại diện' || role === 'Thành viên gia đình';
  }

  function resolveTarget(role) {
    if (isInternalRole(role)) return '01_web_admin.html';
    if (role === 'Nhân viên hiện trường') return '03_nhan_vien_hien_truong.html';
    return 'portal_gia_dinh.html';
  }

  function authenticate(identifier, password) {
    var q = String(identifier || '').trim().toLowerCase().replace(/\s+/g, '');
    var p = String(password || '');
    if (!q || !p) return null;
    var accs = getAccounts();
    for (var i = 0; i < accs.length; i++) {
      var a = accs[i];
      var phoneNorm = String(a.phone || '').replace(/\s+/g, '').toLowerCase();
      var idNorm = String(a.id || '').toLowerCase();
      if ((q === phoneNorm || q === idNorm) && a.pass === p) {
        var dest = resolveTarget(a.role);
        var sess = {
          name: a.name,
          role: a.role,
          phone: a.phone,
          target: dest,
          pendingVerify: Boolean(a.pendingVerify),
          slotRef: a.slotRef || '',
          loginAt: Date.now()
        };
        setSession(sess);
        return sess;
      }
    }
    return null;
  }

  function registerAccount(payload) {
    var phoneClean = String(payload.phone || '').replace(/\s+/g, '');
    var accs = getAccounts();
    for (var i = 0; i < accs.length; i++) {
      if (String(accs[i].phone || '').replace(/\s+/g, '') === phoneClean) {
        return { ok: false, error: 'Số điện thoại này đã được đăng ký tài khoản.' };
      }
    }
    var slotRef = String(payload.slotRef || '').trim();
    var pendingVerify = payload.pendingVerify !== undefined ? Boolean(payload.pendingVerify) : Boolean(slotRef);
    var role = 'Người đại diện';
    var target = resolveTarget(role);
    var newAcc = {
      id: 'user_' + Date.now(),
      phone: phoneClean,
      pass: String(payload.pass || '123456'),
      name: String(payload.name || 'Thân nhân').trim(),
      role: role,
      group: 'family',
      slotRef: slotRef,
      pendingVerify: pendingVerify,
      target: target,
      desc: pendingVerify ? 'Người đại diện mới (chờ xác minh liên kết hồ sơ)' : 'Người đại diện mới (chưa gắn ô lưu giữ)'
    };
    accs.unshift(newAcc);
    writeAccountsBox(accs);

    if (pendingVerify && slotRef) {
      var s = ensure();
      s.data.holdRequests = s.data.holdRequests || [];
      s.data.holdRequests.unshift({
        code: 'LK-' + Math.floor(200 + Math.random() * 700),
        slot: slotRef,
        term: 'Liên kết hồ sơ hiện có',
        by: newAcc.name + ' (' + newAcc.phone + ')',
        note: 'Yêu cầu xác minh quyền Người đại diện khi đăng ký tài khoản',
        status: 'Chờ Ban Tri khách xác nhận'
      });
      write(s);
      reload();
    }

    var sess = {
      name: newAcc.name,
      role: newAcc.role,
      phone: newAcc.phone,
      target: target,
      slotRef: newAcc.slotRef,
      pendingVerify: pendingVerify,
      loginAt: Date.now()
    };
    setSession(sess);
    return { ok: true, session: sess, account: newAcc };
  }

  function registerSlotHold(payload) {
    var s = ensure();
    var d = s.data;
    var sl = (d.slots || []).find(function (x) { return x.code === payload.slotCode; });
    if (sl && sl.state !== 'Trống') {
      return { ok: false, error: 'Ô ' + payload.slotCode + ' không còn trống.' };
    }
    var contractCode = payload.contractCode || ('ALS-HD-2026-' + Math.floor(20 + Math.random() * 75));
    var txId = payload.txId || ('GD-' + Math.floor(910 + Math.random() * 85));
    if (sl) {
      sl.state = 'Đang giữ chỗ';
      sl.soul = payload.soulFull;
      sl.dharma = payload.dharmaFull;
      sl.rep = payload.rep;
      sl.souls = payload.souls || [{ name: payload.soulFull, dharma: payload.dharmaFull }];
    }
    d.contracts = d.contracts || [];
    d.contracts.unshift({
      id: contractCode,
      slot: payload.slotCode,
      soul: payload.soulFull + ' (' + payload.dharmaFull + ')',
      rep: payload.rep,
      pkg: payload.pkg,
      fee: Number(payload.fee) || 12000000,
      due: payload.due || '21/12/2031',
      state: 'Đang giữ chỗ',
      scheduled: false,
      nvVerified: false,
      docsVerified: { deathCert: false, cremationCert: false, repCccd: false },
      docsNote: payload.docsNote || ''
    });
    d.profiles = d.profiles || [];
    d.profiles.unshift({
      id: 'HL-' + Math.floor(10 + Math.random() * 89),
      name: payload.soulFull,
      dharma: payload.dharmaFull,
      lunar: payload.lunar || 'Chưa cập nhật',
      solar: payload.solar || 'Chưa cập nhật',
      age: Number(payload.age) || 0,
      slot: payload.slotCode,
      rep: payload.rep,
      phone: payload.phone,
      cccd: payload.cccd || '000000000000',
      members: 0,
      state: 'Chờ thanh toán',
      hasPhoto: Boolean(payload.hasPhoto)
    });
    d.transactions = d.transactions || [];
    d.transactions.unshift({
      id: txId,
      order: contractCode,
      method: 'VietQR',
      expected: Number(payload.fee) || 12000000,
      actual: 0,
      status: 'Chờ thanh toán'
    });
    s.updatedAt = Date.now();
    write(s);
    reload();
    return { ok: true, contractCode: contractCode, txId: txId };
  }

  global.ALSStore = {
    KEY: KEY,
    SESSION_KEY: SESSION_KEY,
    ACCOUNTS_KEY: ACCOUNTS_KEY,
    seed: SEED,
    demoAccounts: DEMO_ACCOUNTS,
    getTodayVi: getTodayVi,
    attach: attach,
    persist: persist,
    reload: reload,
    onChange: onChange,
    reset: reset,
    get: get,
    getAccounts: getAccounts,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    isInternalRole: isInternalRole,
    isFamilyRole: isFamilyRole,
    resolveTarget: resolveTarget,
    authenticate: authenticate,
    registerAccount: registerAccount,
    registerSlotHold: registerSlotHold
  };
})(window);