/* =============================================================================
   ALSStore - kho dữ liệu demo dùng chung (localStorage) cho wireframes An Lạc Số GĐ 1
   Key: ALS_DEMO_STATE_V1
   API: attach(name, arr) · persist() · reload() · onChange(cb) · reset() · get(name)
   Sơ đồ ô (~10.000 ô): `slotGroups` chỉ lưu định nghĩa dãy (Tháp -> Tầng -> Phòng -> Dãy);
   `slots` chỉ lưu các ô đã phát sinh / tùy chỉnh (override). Ô còn lại được sinh khi đọc
   qua listSlots() / findSlot(). Dãy có `fill` thì một phần ô mặc định đã có người (paper: true,
   hồ sơ giấy chưa nhập hệ thống), phần còn lại là "Trống". Không lưu các ô này xuống localStorage.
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
    { id: 'nhanvien', phone: '0900000007', pass: '123456', name: 'Chú tiểu Minh Đức', role: 'Nhân viên hiện trường', group: 'staff', target: '03_nhan_vien_hien_truong.html', desc: 'Nhận việc, quét mã QR tại ô & chụp ảnh trực tiếp', shift: 'Ca ngày · 07:00 - 17:00', area: 'Tháp Bảo Ân & Tháp Từ Bi' }
  ];
  // Tài khoản nội bộ có sẵn nhưng không nằm trong danh sách tài khoản mẫu ở trang đăng nhập
  var EXTRA_ACCOUNTS = [
    { id: 'nhanvien2', phone: '0900000008', pass: '123456', name: 'Cô Tâm Hạnh', role: 'Nhân viên hiện trường', group: 'staff', target: '03_nhan_vien_hien_truong.html', desc: 'Chuẩn bị mâm lễ & chăm sóc ô', shift: 'Ca ngày · 07:00 - 17:00', area: 'Tháp Bảo Ân · Khu bếp lễ' }
  ];

  // Checklist mặc định theo loại việc. Mục có `auto` do ứng dụng tự đánh dấu khi có bằng chứng, không tick tay.
  var TASK_CHECKLISTS = {
    'Lễ an vị': [
      { key: 'slot', label: 'Kiểm tra đúng mã ô & vệ sinh ô' },
      { key: 'qr', label: 'Quét đúng mã QR tại ô', auto: 'qr' },
      { key: 'place', label: 'Đặt hũ cốt & hoa lễ an vị' },
      { key: 'photo', label: 'Chụp ảnh trực tiếp xác nhận', auto: 'photo' }
    ],
    'Chuẩn bị mâm lễ': [
      { key: 'items', label: 'Kiểm tra đúng lễ vật theo đơn' },
      { key: 'arrange', label: 'Bày biện đúng bàn lễ / ô' },
      { key: 'qr', label: 'Quét đúng mã QR tại ô', auto: 'qr' },
      { key: 'photo', label: 'Chụp ảnh mâm lễ trực tiếp', auto: 'photo' }
    ],
    'Chăm sóc định kỳ': [
      { key: 'clean', label: 'Lau dọn tủ kính & bàn thờ' },
      { key: 'flowers', label: 'Thay nước / hoa tươi' },
      { key: 'qr', label: 'Quét đúng mã QR tại ô', auto: 'qr' },
      { key: 'photo', label: 'Chụp ảnh xác nhận trực tiếp', auto: 'photo' }
    ]
  };

  // Checklist do nhà chùa soạn. Quét QR và chụp ảnh là bằng chứng bắt buộc nên luôn có mặt, không bỏ được.
  // Giữ dấu "đã làm" của mục cùng tên khi sửa việc đang làm dở.
  function buildTaskChecklist(type, items, old) {
    var base = TASK_CHECKLISTS[type] || TASK_CHECKLISTS['Chăm sóc định kỳ'], seen = {}, out = [];
    var src = Array.isArray(items) ? items.slice() : base;
    ['qr', 'photo'].forEach(function (a) { if (!src.some(function (x) { return x.auto === a; })) src.push({ auto: a }); });
    src.forEach(function (x, i) {
      var fixed = x.auto && base.find(function (b) { return b.auto === x.auto; });
      var label = (fixed ? fixed.label : String(x.label || '')).trim().slice(0, 120), k = label.toLowerCase();
      if (!label || seen[k]) return;
      seen[k] = true;
      var was = (old || []).find(function (o) { return o.label === label; });
      out.push(fixed ? { key: fixed.key, label: label, auto: fixed.auto, done: Boolean(was && was.done) } : { key: 'c' + (i + 1), label: label, done: Boolean(was && was.done) });
    });
    return out;
  }

  function getTodayVi() {
    var d = new Date();
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var yyyy = d.getFullYear();
    return dd + '/' + mm + '/' + yyyy;
  }

  // Đọc ngày "dd/mm/yyyy" hoặc "dd/mm" (thiếu năm thì lấy năm gần hôm nay nhất), kể cả khi có kèm giờ.
  // Trả về mốc thời gian UTC đầu ngày; null nếu không có ngày hoặc ngày không hợp lệ.
  function parseViDate(v) {
    var m = String(v === undefined || v === null ? '' : v).match(/(?:^|[^\d\/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?![\d\/])/);
    if (!m) return null;
    var y = Number(m[3]), mo = Number(m[2]), d = Number(m[1]);
    if (!m[3]) {
      // Đầu tháng 1 xem đơn "23/12" thì đó là tháng 12 vừa qua, không phải cuối năm nay
      var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      y = [-1, 0, 1].map(function (k) { return now.getFullYear() + k; }).sort(function (a, b) {
        return Math.abs(Date.UTC(a, mo - 1, d) - today) - Math.abs(Date.UTC(b, mo - 1, d) - today);
      })[0];
    }
    var t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? t.getTime() : null;
  }

  // ==================== ÂM LỊCH VIỆT NAM (múi giờ GMT+7) ====================
  // Thuật toán thiên văn của Hồ Ngọc Đức: tính ngày Sóc và Trung khí, không dùng bảng tra.
  var VN_TZ = 7;
  function pad2(n) { return String(n).padStart(2, '0'); }
  function jdFromDate(d, m, y) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function jdToDate(jd) {
    var t = new Date((jd - 2440588) * 86400000);
    return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear() };
  }
  function newMoonDay(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180;
    var jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var c = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr)
      - 0.0004 * Math.sin(dr * 3 * Mpr) + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr))
      + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr))
      + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var delta = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Math.floor(jd + c - delta + 0.5 + VN_TZ / 24);
  }
  function sunSector(jdn) {
    var T = (jdn - 2451545.5 - VN_TZ / 24) / 36525, T2 = T * T, dr = Math.PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2));
    return Math.floor(L / Math.PI * 6);
  }
  function lunarMonth11(y) {
    var k = Math.floor((jdFromDate(31, 12, y) - 2415021) / 29.530588853), nm = newMoonDay(k);
    return sunSector(nm) >= 9 ? newMoonDay(k - 1) : nm;
  }
  function leapMonthOffset(a11) {
    var k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = sunSector(newMoonDay(k + i));
    do { last = arc; i++; arc = sunSector(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }

  // Đổi dương -> âm. Nhận "dd/mm/yyyy" hoặc "yyyy-mm-dd"; trả null khi không phải một ngày đầy đủ.
  function readFullDate(v) {
    var s = String(v === undefined || v === null ? '' : v).trim();
    var iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), m = iso ? [0, iso[3], iso[2], iso[1]] : s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return null;
    var d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]), t = new Date(Date.UTC(y, mo - 1, d));
    if (y < 1800 || y > 2199 || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
    return { d: d, m: mo, y: y, jd: jdFromDate(d, mo, y) };
  }
  function solarToLunar(v) {
    var s = readFullDate(v);
    if (!s) return null;
    var k = Math.floor((s.jd - 2415021.076998695) / 29.530588853), start = newMoonDay(k + 1);
    if (start > s.jd) start = newMoonDay(k);
    var a11 = lunarMonth11(s.y), b11 = a11, year;
    if (a11 >= start) { year = s.y; a11 = lunarMonth11(s.y - 1); } else { year = s.y + 1; b11 = lunarMonth11(s.y + 1); }
    var diff = Math.floor((start - a11) / 29), leap = false, month = diff + 11;
    if (b11 - a11 > 365) {
      var off = leapMonthOffset(a11);
      if (diff >= off) { month = diff + 10; leap = diff === off; }
    }
    if (month > 12) month -= 12;
    if (month >= 11 && diff < 4) year -= 1;
    return { day: s.jd - start + 1, month: month, year: year, leap: leap };
  }
  // Đổi âm -> dương "dd/mm/yyyy". Ngày 30 rơi vào tháng thiếu thì lùi về 29.
  function lunarToSolar(day, month, year, leap) {
    var a11 = month < 11 ? lunarMonth11(year - 1) : lunarMonth11(year), b11 = month < 11 ? lunarMonth11(year) : lunarMonth11(year + 1);
    var k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853), off = month - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      var leapOff = leapMonthOffset(a11), leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (leap && month !== leapMonth) return '';
      if (leap || off >= leapOff) off += 1;
    } else if (leap) return '';
    var start = newMoonDay(k + off), size = newMoonDay(k + off + 1) - start, r = jdToDate(start + Math.min(day, size) - 1);
    return pad2(r.d) + '/' + pad2(r.m) + '/' + r.y;
  }
  // Chọn ngày dương thì ngày âm tự điền, người dùng vẫn sửa lại được
  function bindLunarFill(solarId, lunarId) {
    document.getElementById(solarId).addEventListener('change', function (e) {
      var v = lunarLabel(e.target.value);
      if (v) document.getElementById(lunarId).value = v + ' ÂL';
    });
  }
  function addDays(v, n) {
    var s = readFullDate(v);
    if (!s) return '';
    var r = jdToDate(s.jd + n);
    return pad2(r.d) + '/' + pad2(r.m) + '/' + r.y;
  }
  // Nhãn "13/11" (thêm "nhuận" khi rơi vào tháng nhuận); rỗng nếu ngày dương không hợp lệ
  function lunarLabel(v) {
    var l = solarToLunar(v);
    return l ? pad2(l.day) + '/' + pad2(l.month) + (l.leap ? ' nhuận' : '') : '';
  }
  function lunarYearName(y) {
    return ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'][y % 10] + ' ' +
      ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'][y % 12];
  }

  // Các mốc lễ của một hương linh. Ngày mất tính là ngày thứ nhất, nên lễ 100 ngày = ngày mất + 99.
  // Giỗ theo ngày âm; mất trong tháng nhuận thì giỗ vào tháng thường cùng số.
  function memorialMilestones(profile, today) {
    var now = readFullDate(today || getTodayVi()), p = profile || {}, death = readFullDate(p.solar), out = [];
    var dl = death ? solarToLunar(p.solar) : null, txt = String(p.lunar || '').match(/^\s*(\d{1,2})\/(\d{1,2})(?!\d|\/)/);
    if (!dl && txt && Number(txt[1]) >= 1 && Number(txt[1]) <= 30 && Number(txt[2]) >= 1 && Number(txt[2]) <= 12) dl = { day: Number(txt[1]), month: Number(txt[2]), year: null };
    var add = function (key, title, solar) {
      var left = readFullDate(solar).jd - now.jd;
      out.push({ key: key, title: title, solar: solar, lunar: lunarLabel(solar) + ' ÂL', daysLeft: left, past: left < 0 });
    };
    if (death) {
      add('d49', 'Lễ 49 ngày (Chung thất)', addDays(p.solar, 48));
      add('d100', 'Lễ 100 ngày (Tốt khốc)', addDays(p.solar, 99));
    }
    if (dl) {
      var y = solarToLunar(pad2(now.d) + '/' + pad2(now.m) + '/' + now.y).year;
      if (dl.year !== null && y <= dl.year) y = dl.year + 1;
      if (readFullDate(lunarToSolar(dl.day, dl.month, y)).jd < now.jd) y += 1;
      var nth = dl.year === null ? 0 : y - dl.year;
      add('gio', nth === 1 ? 'Giỗ đầu (Tiểu tường)' : (nth === 2 ? 'Giỗ hết (Đại tường)' : 'Giỗ hằng năm'), lunarToSolar(dl.day, dl.month, y));
    }
    return out;
  }

  // Tên dịch vụ dùng chung cho Mini App và Web Admin (orders[].serviceType)
  var LINK_TERM = 'Liên kết hồ sơ hiện có';
  var CARE_SERVICE = 'Chăm sóc & thay hoa định kỳ';

  // Ngày làm việc của demo là ngày thật trên máy, để mọi trang cùng hiện một ngày
  var DEMO_DATE = getTodayVi();
  // Tăng số này khi cần sửa dữ liệu mẫu đã lưu trong trình duyệt từ bản cũ (xem migrateDataFix)
  var DATA_FIX = 3;
  // Còn từ ngần này ngày trở xuống thì hợp đồng vào diện nhắc hạn (Bước 1 của Cảnh báo 5 bước)
  var EXPIRY_NOTICE_DAYS = 30;
  var TOWERS = { BA: 'Tháp Bảo Ân', TB: 'Tháp Từ Bi' };
  var MAINTENANCE = 'Bảo trì';

  // Quy hoạch: 2 tháp x 5 tầng x 4 phòng x 5 dãy x 50 ô = 10.000 ô.
  // Phòng 1 mỗi tầng là khu ô đôi (2.500 ô), Phòng 2 - 4 là khu ô đơn (7.500 ô).
  var SLOT_LAYOUT = 3;
  var DOUBLE_ROOM = 1;
  // Tỷ lệ ô đã có người theo tầng (%): tầng dưới gần đầy, tầng trên mới mở
  var FLOOR_USE = { BA: [76, 71, 65, 28, 6], TB: [72, 65, 32, 10, 2] };

  function hashText(t) {
    var h = 2166136261;
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15;
    return h >>> 0;
  }

  // Số ô đã an vị / đang giữ chỗ có sẵn trong một dãy 50 ô (cố định theo mã dãy, không ngẫu nhiên mỗi lần tải)
  function seedFill(tower, fl, rm, prefix) {
    var base = FLOOR_USE[tower][fl - 1], h = hashText(prefix), busy = base >= 60;
    var rate = base + (h % 9) - 4 + (busy ? 0 : (2.5 - rm) * base * 0.25);
    rate = busy ? Math.min(80, Math.max(60, rate)) : Math.max(0, rate);
    var used = Math.round(rate / 2);
    var hold = busy ? 2 + (h >>> 8) % 4 : Math.min(used, (h >>> 8) % 3);
    return { done: used - hold, hold: hold, to: 50 };
  }

  function buildSeedGroups() {
    var out = [];
    Object.keys(TOWERS).forEach(function (tower) {
      for (var fl = 1; fl <= 5; fl++) {
        for (var rm = 1; rm <= 4; rm++) {
          ['A', 'B', 'C', 'D', 'E'].forEach(function (cab) {
            var prefix = tower + '-T' + fl + '-P' + rm + '-' + cab;
            out.push({ id: prefix + '#1', tower: tower, floor: fl, room: rm, cabinet: cab, prefix: prefix, from: 1, count: 50, type: rm === DOUBLE_ROOM ? 'Ô đôi' : 'Ô đơn', fill: seedFill(tower, fl, rm, prefix), removed: [] });
          });
        }
      }
    });
    return out;
  }

  var RAM_CHAP = lunarToSolar(15, 12, 2026);

  var SEED = {
    siteConfig: {
      name: 'Chùa An Lạc',
      tagline: 'An Lạc Số · Ký gửi & Cầu siêu',
      address: 'Số 128 Đường An Lạc, Phường An Lạc, TP. Hồ Chí Minh (Địa chỉ mẫu)',
      hotline: '028 3800 0000 (Mẫu)',
      openHours: '07:00 – 18:00',
      heroTitle: 'Gửi tro cốt, đặt lễ cầu siêu và chăm sóc hương khói - ngay trên điện thoại',
      heroDesc: 'Dù ở gần hay ở xa, gia đình vẫn dễ dàng xem sơ đồ tháp cốt, đăng ký khóa lễ cầu siêu, nhận nhắc ngày giỗ âm lịch qua Zalo và xem ảnh nhà chùa chăm sóc, thay hoa định kỳ.',
      bankName: 'Vietcombank',
      bankAccount: '0071 0000 00000 (TK Mẫu)',
      bankHolder: 'CHÙA AN LẠC (DEMO)',
      packages: [
        { name: 'Ký gửi 5 năm', term: '5 năm', price: 12000000, desc: 'Gồm Thẻ An Vị QR, lau dọn hương khói định kỳ và nhắc ngày giỗ âm lịch qua Zalo.' },
        { name: 'Ký gửi 10 năm', term: '10 năm', price: 20000000, desc: 'Giữ nguyên vị trí cố định, gửi ảnh chăm sóc thay hoa định kỳ về điện thoại gia đình.' },
        { name: 'Ký gửi dài hạn', term: 'Dài hạn', price: 45000000, desc: 'Hỗ trợ ô đôi song thân, ưu tiên vị trí tầng 1 Tháp Bảo Ân và Tháp Từ Bi.' }
      ]
    },

    // Chỉ lưu phần kết nối / đối soát. Ngân hàng, STK, chủ TK luôn nằm ở siteConfig (một nguồn duy nhất).
    bankConfig: {
      mode: 'Bán tự động qua biên lai',
      status: 'Chưa kiểm tra',
      lastCheckedAt: '',
      transferPrefix: 'ALS',
      webhookUrl: 'https://api.anlacso.example/webhook/bien-dong-so-du',
      note: 'Mẫu: ngân hàng gửi mã giao dịch, số tiền và nội dung chuyển khoản về địa chỉ webhook. Hệ thống khớp theo mã đơn trong nội dung chuyển khoản.'
    },

    cameras: [
      { id: 'CAM-01', name: 'Camera Chánh điện', zone: 'Chánh điện', streamUrl: 'https://camera.anlacso.example/chanh-dien/index.m3u8', access: 'Có đơn', retentionDays: 15, enabled: true, status: 'Trực tuyến' },
      { id: 'CAM-02', name: 'Camera Tháp Bảo Ân', zone: 'Tháp Bảo Ân · Tầng 1', streamUrl: 'rtsp://camera.anlacso.example:554/bao-an/tang-1', access: 'Nội bộ', retentionDays: 30, enabled: true, status: 'Trực tuyến' },
      { id: 'CAM-03', name: 'Camera Tháp Từ Bi', zone: 'Tháp Từ Bi · Tầng 1', streamUrl: 'rtsp://camera.anlacso.example:554/tu-bi/tang-1', access: 'Nội bộ', retentionDays: 30, enabled: true, status: 'Trực tuyến' }
    ],

    // Hạn giữ chỗ mặc định. 48 giờ là số tạm, chờ nhà chùa chốt (confirmed = true khi đã chốt)
    holdPolicy: { hours: 48, confirmed: false },

    slotLayout: SLOT_LAYOUT,
    dataFix: DATA_FIX,
    slotGroups: buildSeedGroups(),

    lunarEvents: [
      { id: 'LE-01', title: 'Khóa lễ Cầu siêu sáng Rằm', type: 'Khóa lễ chung', lunar: '15/11 ÂL', solar: '23/12/2026', desc: '08:00 tại Chánh điện', remind: 'Chờ nhắc', session: 'Cầu siêu sáng Rằm' },
      { id: 'LE-02', title: 'Giỗ hết (Đại tường) · Hương linh Minh Tâm (Nguyễn Văn An)', type: 'Mốc riêng hương linh', lunar: '20/05 ÂL', solar: lunarToSolar(20, 5, 2027), desc: 'Ô BA-T1-P1-A02 · Đại diện: Chị Nguyễn Thị Lan (0900 000 005)', remind: 'Chờ nhắc', session: '' },
      { id: 'LE-03', title: 'Tụng kinh chiều Chủ nhật', type: 'Khóa lễ chung', lunar: '19/11 ÂL', solar: '27/12/2026', desc: '14:00 tại Chánh điện · Tiếp nhận cúng thất & hồi hướng', remind: 'Chờ nhắc', session: 'Tụng kinh chiều Chủ nhật' },
      { id: 'LE-04', title: 'Giỗ hằng năm · Hương linh Tịnh Hải (Đỗ Văn Long)', type: 'Tháng nhuận', lunar: '03/12 ÂL (lùi từ nhuận)', solar: '', desc: 'Ô BA-T2-P1-B01 · Tự động quy đổi lịch tháng nhuận', remind: 'Chờ nhắc', session: '' },
      { id: 'LE-05', title: 'Khóa lễ Cầu siêu Rằm tháng Chạp', type: 'Khóa lễ chung', lunar: '15/12 ÂL', solar: RAM_CHAP, desc: '08:00 tại Chánh điện', remind: 'Chờ nhắc', session: 'Cầu siêu Rằm tháng Chạp' }
    ],

    slots: [
      { code: 'BA-T1-P1-A01', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Đang lưu giữ', soul: 'Lê Thị Cúc', dharma: 'Diệu Liên', rep: 'Lê Văn Hùng', souls: [{ name: 'Lê Thị Cúc', dharma: 'Diệu Liên' }] },
      { code: 'BA-T1-P1-A02', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Sắp hết hạn', soul: 'Nguyễn Văn An', dharma: 'Minh Tâm', rep: 'Nguyễn Thị Lan', souls: [{ name: 'Nguyễn Văn An', dharma: 'Minh Tâm' }] },
      { code: 'BA-T1-P1-A03', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Trống', soul: '', dharma: '', rep: '', souls: [] },
      { code: 'BA-T1-P1-A04', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Chờ an vị', soul: 'Phạm Văn Đức & Phạm Thị Xuân', dharma: 'Quảng Trí & Diệu Xuân', rep: 'Phạm Thị Hoa', souls: [{ name: 'Phạm Văn Đức', dharma: 'Quảng Trí' }, { name: 'Phạm Thị Xuân', dharma: 'Diệu Xuân' }] },
      { code: 'BA-T1-P1-A05', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Đang giữ chỗ', soul: 'Vũ Thị Mùi', dharma: 'Tâm An', rep: 'Vũ Minh Tuấn', souls: [{ name: 'Vũ Thị Mùi', dharma: 'Tâm An' }] },
      { code: 'BA-T1-P1-A06', tower: 'BA', floor: 'Tầng 1', type: 'Ô đôi', state: 'Trống', soul: '', dharma: '', rep: '', souls: [] },
      { code: 'BA-T2-P1-B01', tower: 'BA', floor: 'Tầng 2', type: 'Ô đôi', state: 'Quá hạn', soul: 'Đỗ Văn Long', dharma: 'Tịnh Hải', rep: 'Đỗ Thị Nga', souls: [{ name: 'Đỗ Văn Long', dharma: 'Tịnh Hải' }] },
      { code: 'BA-T2-P1-B02', tower: 'BA', floor: 'Tầng 2', type: 'Ô đôi', state: 'Đang lưu giữ', soul: 'Hoàng Văn Sơn & Hoàng Thị Lan', dharma: 'Thiện Đức & Diệu Hạnh', rep: 'Hoàng Minh', souls: [{ name: 'Hoàng Văn Sơn', dharma: 'Thiện Đức' }, { name: 'Hoàng Thị Lan', dharma: 'Diệu Hạnh' }] },
      { code: 'TB-T1-P1-C01', tower: 'TB', floor: 'Tầng 1', type: 'Ô đôi', state: 'Đang lưu giữ', soul: 'Bùi Văn Hòa & Bùi Thị Sen', dharma: 'Thiện Tâm & Diệu Ngọc', rep: 'Bùi Quốc Bảo', souls: [{ name: 'Bùi Văn Hòa', dharma: 'Thiện Tâm' }, { name: 'Bùi Thị Sen', dharma: 'Diệu Ngọc' }] },
      { code: 'TB-T1-P1-C02', tower: 'TB', floor: 'Tầng 1', type: 'Ô đôi', state: 'Trống', soul: '', dharma: '', rep: '', souls: [] },
      { code: 'TB-T1-P1-C03', tower: 'TB', floor: 'Tầng 1', type: 'Ô đôi', state: 'Chờ an vị', soul: 'Ngô Văn Phúc', dharma: 'Huệ Minh', rep: 'Ngô Thị Hà', souls: [{ name: 'Ngô Văn Phúc', dharma: 'Huệ Minh' }] },
      { code: 'TB-T1-P1-C04', tower: 'TB', floor: 'Tầng 1', type: 'Ô đôi', state: 'Sắp hết hạn', soul: 'Đặng Thị Lý', dharma: 'Chân Như', rep: 'Đặng Quang', souls: [{ name: 'Đặng Thị Lý', dharma: 'Chân Như' }] }
    ],

    contracts: [
      { id: 'ALS-HD-2026-018', slot: 'BA-T1-P1-A04', soul: 'Phạm Văn Đức (Quảng Trí) & Phạm Thị Xuân (Diệu Xuân)', rep: 'Phạm Thị Hoa', pkg: 'Dài hạn', fee: 45000000, due: '-', state: 'Chờ an vị', scheduled: true, nvVerified: false, docsVerified: { deathCert: true, cremationCert: false, repCccd: true }, docsNote: 'Gia đình hẹn mang bản gốc giấy hỏa táng khi an vị' },
      { id: 'ALS-HD-2026-019', slot: 'BA-T1-P1-A05', soul: 'Vũ Thị Mùi (Tâm An)', rep: 'Vũ Minh Tuấn', pkg: '5 năm', fee: 12000000, due: '20/12/2031', state: 'Đang giữ chỗ', scheduled: false, nvVerified: false, docsVerified: { deathCert: false, cremationCert: false, repCccd: false }, docsNote: 'Mang bản gốc khi làm lễ an vị' },
      { id: 'ALS-HD-2026-011', slot: 'BA-T1-P1-A02', soul: 'Nguyễn Văn An (Minh Tâm)', rep: 'Nguyễn Thị Lan', pkg: '5 năm', fee: 12000000, due: '15/01/2027', state: 'Sắp hết hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-004', slot: 'BA-T2-P1-B01', soul: 'Đỗ Văn Long (Tịnh Hải)', rep: 'Đỗ Thị Nga', pkg: '3 năm', fee: 8000000, due: '01/11/2026', state: 'Quá hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-009', slot: 'TB-T1-P1-C01', soul: 'Bùi Văn Hòa (Thiện Tâm) & Bùi Thị Sen (Diệu Ngọc)', rep: 'Bùi Quốc Bảo', pkg: 'Dài hạn', fee: 45000000, due: '-', state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-007', slot: 'TB-T1-P1-C04', soul: 'Đặng Thị Lý (Chân Như)', rep: 'Đặng Quang', pkg: '3 năm', fee: 8000000, due: '12/01/2027', state: 'Sắp hết hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' }
    ],

    profiles: [
      { id: 'HL-01', name: 'Nguyễn Văn An', dharma: 'Minh Tâm', lunar: '20/05 ÂL', solar: '15/06/2025', age: 84, slot: 'BA-T1-P1-A02', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 2, state: 'Đang hoạt động', hasPhoto: true },
      { id: 'HL-02', name: 'Phạm Văn Đức & Phạm Thị Xuân', dharma: 'Quảng Trí & Diệu Xuân', lunar: '12/11 ÂL', solar: '20/12/2026', age: 76, slot: 'BA-T1-P1-A04', rep: 'Phạm Thị Hoa', phone: '0900 000 012', cccd: '000000003219', members: 1, state: 'Chờ kích hoạt', hasPhoto: true },
      { id: 'HL-03', name: 'Đỗ Văn Long', dharma: 'Tịnh Hải', lunar: '03/12 ÂL (lùi từ nhuận)', solar: 'Chỉ nhớ giỗ âm', age: 78, slot: 'BA-T2-P1-B01', rep: 'Đỗ Thị Nga', phone: '0900 000 013', cccd: '000000009102', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-04', name: 'Lê Văn Bình', dharma: 'Tịnh Tâm', lunar: '10/02 ÂL', solar: '12/03/2022', age: 62, slot: 'Đã di dời', rep: 'Lê Minh Tuấn', phone: '0900 000 014', cccd: '000000004411', members: 1, state: 'Đã bảo lưu', hasPhoto: false },
      { id: 'HL-05', name: 'Vũ Thị Mùi', dharma: 'Tâm An', lunar: '02/10 ÂL', solar: '10/11/2026', age: 72, slot: 'BA-T1-P1-A05', rep: 'Vũ Minh Tuấn', phone: '0900 000 015', cccd: '000000005527', members: 0, state: 'Chờ thanh toán', hasPhoto: false },
      { id: 'HL-06', name: 'Bùi Văn Hòa & Bùi Thị Sen', dharma: 'Thiện Tâm & Diệu Ngọc', lunar: '28/02 nhuận ÂL', solar: '18/04/2023', age: 79, slot: 'TB-T1-P1-C01', rep: 'Bùi Quốc Bảo', phone: '0900 000 016', cccd: '000000006638', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-07', name: 'Đặng Thị Lý', dharma: 'Chân Như', lunar: '13/08 ÂL', solar: '08/09/2022', age: 82, slot: 'TB-T1-P1-C04', rep: 'Đặng Quang', phone: '0900 000 017', cccd: '000000007749', members: 0, state: 'Đang hoạt động', hasPhoto: false }
    ],

    orders: [
      { code: 'ALS-DL-2026-101', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Nguyễn Văn An (Minh Tâm)', slot: 'BA-T1-P1-A02', deathDate: '15/06/2025 (20/05 ÂL)', age: 84, donor: 'Nguyễn Thị Lan', prayer: 'Cầu siêu độ hương linh sớm siêu sinh Tịnh độ', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 1200000, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-102', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Lê Thị Cúc (Diệu Liên)', slot: 'BA-T1-P1-A01', deathDate: '05/03/2024 (25/01 ÂL)', age: 80, donor: 'Lê Văn Hùng', prayer: 'Cầu âm siêu dương thái, gia đạo an khang', attend: 'Dự trực tiếp', guests: 3, vegMeals: 3, mode: 'Tùy tâm', amount: 0, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-103', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Vũ Thị Mùi (Tâm An)', slot: 'BA-T1-P1-A05', deathDate: '10/11/2026 (02/10 ÂL)', age: 72, donor: 'Vũ Minh Tuấn', prayer: 'Cầu vãng sinh miền cực lạc', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Chờ chuyển khoản', extra: false },
      { code: 'ALS-DL-2026-104', session: 'Cầu siêu sáng Rằm', date: '23/12', soul: 'Hoàng Thị Lan (Diệu Hạnh)', slot: 'BA-T2-P1-B02', deathDate: '04/11/2026 (26/09 ÂL)', age: 75, donor: 'Hoàng Minh', prayer: 'Cúng 49 ngày, hồi hướng công đức', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 1200000, status: 'Đang chuẩn bị', extra: true },
      { code: 'ALS-DL-2026-105', session: 'Tụng kinh chiều', date: '21/12', soul: 'Bùi Thị Sen (Diệu Ngọc)', slot: 'TB-T1-P1-C01', deathDate: '18/04/2023 (28/02 nhuận ÂL)', age: 79, donor: 'Bùi Quốc Bảo', prayer: 'Cầu an lành cho con cháu', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 800000, status: 'Đang làm lễ', extra: false },
      { code: 'ALS-DL-2026-099', session: 'Cúng thất thứ 6', date: '18/12', soul: 'Hoàng Văn Sơn (Thiện Đức)', slot: 'BA-T2-P1-B02', deathDate: '12/12/2025 (23/10 ÂL)', age: 77, donor: 'Hoàng Minh', prayer: 'Tưởng nhớ cha hiền', attend: 'Dự trực tiếp', guests: 4, vegMeals: 4, mode: 'Cố định', amount: 1000000, status: 'Hoàn thành', extra: false },
      { code: 'ALS-DL-2026-098', session: 'Đại lễ Cầu an', date: '25/12', soul: 'Đặng Thị Lý (Chân Như)', slot: 'TB-T1-P1-C04', deathDate: '08/09/2022 (13/08 ÂL)', age: 82, donor: 'Đặng Quang', prayer: 'Cầu bình an gia quyến', attend: 'Dự trực tiếp', guests: 2, vegMeals: 0, mode: 'Gợi ý', amount: 500000, status: 'Mới tạo', extra: false },
      { code: 'ALS-DL-2026-095', session: 'Đổi lịch lễ', date: '15/12', soul: 'Ngô Văn Phúc (Huệ Minh)', slot: 'TB-T1-P1-C03', deathDate: '01/12/2026 (23/10 ÂL)', age: 69, donor: 'Ngô Thị Hà', prayer: 'Xin đổi sang khóa sau', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Đã hủy', extra: false }
    ],

    // date = ngày ghi nhận. GD-904 cố ý chưa có ngày (hẹn đóng tiền mặt) để thử trường hợp thiếu ngày
    transactions: [
      { id: 'GD-901', order: 'ALS-DL-2026-101', method: 'VietQR', expected: 1200000, actual: 1200000, status: 'Đã thanh toán', date: '21/12/2026' },
      { id: 'GD-902', order: '- (Sai nội dung)', method: 'VietQR', expected: 500000, actual: 500000, status: 'Chưa khớp đơn', date: '20/12/2026' },
      { id: 'GD-903', order: 'ALS-HD-2026-019', method: 'VietQR', expected: 12000000, actual: 10000000, status: 'Thiếu tiền', date: '20/12/2026' },
      { id: 'GD-904', order: 'ALS-DL-2026-103', method: 'Tiền mặt', expected: 500000, actual: 0, status: 'Chờ thanh toán' },
      { id: 'GD-905', order: 'ALS-DL-2026-105', method: 'VietQR', expected: 800000, actual: 1000000, posted: 800000, status: 'Chuyển thừa', date: '19/12/2026' }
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
      { type: 'Chăm sóc định kỳ', slot: 'BA-T1-P1-A02', time: '10:15 19/12/2026 · 11/11 ÂL', staff: 'Minh Đức', note: 'Đã vệ sinh & thay hoa sen Minh Tâm' },
      { type: 'Chăm sóc định kỳ', slot: 'TB-T1-P1-C01', time: '14:20 19/12/2026', staff: 'Tâm Hạnh', note: 'Lau tủ kính ô đôi sạch sẽ' }
    ],

    tasks: [
      { id: 'NV-01', type: 'Lễ an vị', title: 'Lễ an vị Quảng Trí & Diệu Xuân', dharmaName: 'Quảng Trí & Diệu Xuân', slot: 'BA-T1-P1-A04', orderCode: 'ALS-HD-2026-018', deadline: '10:30 hôm nay', note: 'Ô đôi · Đặt hoa sen trắng trước giờ an vị 15 phút', status: 'Mới giao', completedAt: null, ref: 'BA-T1-P1-A04', staff: 'Chú tiểu Minh Đức', due: '10:30 hôm nay' },
      { id: 'NV-02', type: 'Chuẩn bị mâm lễ', title: 'Mâm lễ chay 49 ngày Diệu Hạnh', dharmaName: 'Diệu Hạnh', slot: 'BA-T2-P1-B02', orderCode: 'ALS-DL-2026-104', deadline: '09:00 hôm nay (Gấp)', note: '1 mâm chay cao, 1 bình hoa cúc, 5 trái cây', status: 'Quá hạn', completedAt: null, ref: 'ALS-DL-2026-104', staff: 'Cô Tâm Hạnh', due: '09:00 hôm nay' },
      { id: 'NV-03', type: 'Chăm sóc định kỳ', title: 'Vệ sinh & thay hoa định kỳ ô đôi', dharmaName: 'Thiện Tâm & Diệu Ngọc', slot: 'TB-T1-P1-C01', orderCode: 'ALS-CS-2026-089', deadline: '16:00 hôm nay', note: 'Lau tủ kính, thay nước bình hoa', status: 'Đã nhận việc', completedAt: null, ref: 'TB-T1-P1-C01', staff: 'Chú tiểu Minh Đức', due: '16:00 hôm nay' },
      { id: 'NV-04', type: 'Chăm sóc định kỳ', title: 'Vệ sinh định kỳ Minh Tâm', dharmaName: 'Minh Tâm', slot: 'BA-T1-P1-A02', orderCode: 'ALS-CS-2026-077', deadline: '19/12/2026 · 11/11 ÂL', note: 'Đã vệ sinh và gửi ảnh về Zalo thân nhân', status: 'Hoàn thành', completedAt: '10:15 19/12/2026 · 11/11 ÂL', ref: 'BA-T1-P1-A02', staff: 'Chú tiểu Minh Đức', due: '19/12/2026 · 11/11 ÂL' }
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

    // offline = số hồ sơ ghi tại chùa, không có đơn trên hệ thống
    sessions: [
      { name: 'Cầu siêu sáng Rằm', date: '23/12/2026 · 08:00', shortDate: '23/12', cap: 20, offline: 8, full: false, desc: 'Chánh điện · Tự động tổng hợp đơn Đã xác nhận vào Sớ Cầu Siêu.' },
      { name: 'Tụng kinh chiều Chủ nhật', date: '27/12/2026 · 14:00', shortDate: '27/12', cap: 20, full: false, desc: 'Chánh điện · Phù hợp cúng tuần thất, 49 ngày, 100 ngày.' },
      { name: 'Đại lễ Cầu an', date: '25/12/2026 · 08:30', shortDate: '25/12', cap: 20, full: true, desc: 'Đã đủ 20/20 hồ sơ (Hệ thống tự khóa nhận thêm đơn mới).' },
      { name: 'Trọn 7 tuần thất', date: '28/12/2026 · 08:00', shortDate: '28/12', cap: 20, offline: 15, full: false, desc: 'Chánh điện · Cúng đủ 7 tuần thất cho hương linh mới mất.' },
      { name: 'Cầu siêu Rằm tháng Chạp', date: RAM_CHAP + ' · 08:00', shortDate: RAM_CHAP.slice(0, 5), cap: 20, full: false, desc: 'Chánh điện · Khóa lễ cầu siêu cuối năm.' }
    ],

    auditLogs: [
      { time: '09:10 21/12/2026', actor: 'HT. Thích Tâm An (Trụ trì)', action: 'Xem CCCD (NĐ 13)', target: 'HL-01', detail: 'Đối chiếu hồ sơ gia hạn ô BA-T1-P1-A02' },
      { time: '16:40 20/12/2026', actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', action: 'Lên lịch an vị', target: 'ALS-HD-2026-018', detail: 'Giao việc quét QR ô đôi BA-T1-P1-A04' }
    ],

    alertSteps: { 'ALS-HD-2026-011': 1, 'ALS-HD-2026-004': 4 },

    alertHistory: {
      'ALS-HD-2026-011': [
        { step: 1, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: '08:30 16/12/2026', channel: 'Zalo', note: 'Đã gửi tin nhắc hạn, gia đình đã xem nhưng chưa phản hồi' }
      ],
      'ALS-HD-2026-004': [
        { step: 1, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: '08:15 02/10/2026', channel: 'Zalo', note: 'Đã gửi tin nhắc hạn, chưa có phản hồi' },
        { step: 2, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: '08:20 25/10/2026', channel: 'Zalo', note: 'Đã gửi tin nhắc lần 2, chưa có phản hồi' },
        { step: 3, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: '15:40 05/11/2026', channel: 'Điện thoại', note: 'Không liên hệ được · Gọi 3 lần trong ngày, không ai nghe máy' },
        { step: 4, actor: 'Cư sĩ Phúc Thành (Ban hộ tự)', time: '10:10 20/11/2026', channel: 'Thư bảo đảm', note: 'Đã gửi thư bảo đảm về địa chỉ người đại diện, chờ hồi báo' }
      ]
    }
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
    try { global.localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  function isPlainObject(v) { return Boolean(v) && typeof v === 'object' && !Array.isArray(v); }

  // Dữ liệu cũ chưa có nhật ký: chỉ lấy nhật ký mẫu của các bước mà hợp đồng đã thực sự đi qua
  function backfillAlertHistory(steps) {
    var out = {};
    Object.keys(SEED.alertHistory).forEach(function (id) {
      out[id] = clone(SEED.alertHistory[id]).filter(function (h) { return h.step <= (Number(steps[id]) || 0); });
    });
    return out;
  }

  function isTaskFinished(t) { return t.status === 'Hoàn thành' || t.status === 'Đã chuẩn bị'; }

  // Việc cũ hoặc việc vừa giao từ Web Admin chưa có checklist thì thêm theo loại việc
  function ensureTaskChecklist(t) {
    if (Array.isArray(t.checklist) && t.checklist.length) return t;
    var type = TASK_CHECKLISTS[t.type] ? t.type
      : (/^Lễ an vị/.test(t.title || '') ? 'Lễ an vị' : (/mâm/i.test(t.title || '') ? 'Chuẩn bị mâm lễ' : 'Chăm sóc định kỳ'));
    t.checklist = clone(TASK_CHECKLISTS[type]).map(function (it) { it.done = isTaskFinished(t); return it; });
    return t;
  }

  // Dữ liệu lưu theo quy hoạch cũ (dãy E là ô đôi ở mọi phòng): đổi loại ô và thêm độ phủ cho các dãy mẫu.
  // Mã ô, hợp đồng, hồ sơ giữ nguyên; dãy do Web Admin tự thêm không bị đụng tới.
  function migrateSlotLayout(d) {
    if (!Array.isArray(d.slots)) d.slots = clone(SEED.slots);
    var seedById = {};
    SEED.slotGroups.forEach(function (g) { seedById[g.id] = g; });
    d.slotGroups.forEach(function (g) {
      var seed = seedById[g.id];
      if (!seed || g.fill) return;
      var inGroup = d.slots.filter(function (o) { var loc = locateSlot(d.slotGroups, o.code); return loc && loc.group === g; });
      var oldType = g.cabinet === 'E' ? 'Ô đôi' : 'Ô đơn';
      // Dãy đang có ô thờ hai hương linh thì giữ là dãy ô đôi
      var keepDouble = seed.type === 'Ô đơn' && inGroup.some(function (o) { return !isSlotFree(o) && (o.souls || []).length > 1; });
      if (g.type === oldType && !keepDouble) {
        g.type = seed.type;
        inGroup.forEach(function (o) { o.type = seed.type; });
      }
      g.fill = clone(seed.fill);
    });
    // Phòng 1 là khu ô đôi: bản ghi riêng của từng ô còn mang loại cũ thì đưa về đúng loại của dãy, tránh lẫn Đơn / Đôi
    d.slots.forEach(function (o) {
      var loc = locateSlot(d.slotGroups, String(o.code || ''));
      if (loc && seedById[loc.group.id] && loc.group.room === DOUBLE_ROOM && loc.group.type === 'Ô đôi') o.type = 'Ô đôi';
    });
    // Ô còn trống theo dữ liệu cũ nhưng đang được phiếu / hồ sơ nhắc tới thì không cho độ phủ mẫu chiếm mất
    var refs = (d.holdRequests || []).filter(function (r) { return r.status === 'Chờ Ban Tri khách xác nhận'; }).concat(d.contracts || [], d.profiles || [], d.tasks || []);
    refs.forEach(function (x) {
      if (d.slots.some(function (o) { return o.code === x.slot; })) return;
      var loc = locateSlot(d.slotGroups, String(x.slot || ''));
      if (loc) d.slots.push(buildSlot(loc.group, loc.n, true));
    });
    d.slotLayout = SLOT_LAYOUT;
  }

  // Sửa một lần dữ liệu mẫu sai còn nằm trong trình duyệt; bản ghi người dùng đã tự sửa thì giữ nguyên
  function migrateDataFix(d) {
    if (!(Number(d.dataFix) >= 1)) migrateDataFix1(d);
    // Ô mẫu C04 sắp hết hạn nhưng bản cũ chưa có hợp đồng nên bị sót ở Cảnh báo 5 bước
    var add = SEED.contracts.find(function (c) { return c.slot === 'TB-T1-P1-C04'; });
    var c04 = (d.slots || []).find(function (s) { return s.code === add.slot; });
    if (Array.isArray(d.contracts) && c04 && c04.state === 'Sắp hết hạn' && sharesSoul(c04.soul, add.soul) && !activeContract(d.contracts, add.slot) &&
      !d.contracts.some(function (c) { return c.id === add.id; })) d.contracts.push(clone(add));
    migrateDataFix3(d);
    d.dataFix = DATA_FIX;
  }
  function migrateDataFix3(d) {
    // Khóa lễ và mốc lễ mẫu mới; khóa lễ Rằm bổ sung số hồ sơ ghi tại chùa
    if (Array.isArray(d.sessions)) SEED.sessions.forEach(function (x) {
      var had = d.sessions.find(function (s) { return s.name === x.name; });
      if (!had) { if (x.name === 'Trọn 7 tuần thất' || x.name === 'Cầu siêu Rằm tháng Chạp') d.sessions.push(clone(x)); }
      else if (x.offline && had.offline === undefined) had.offline = x.offline;
    });
    var le = SEED.lunarEvents.find(function (x) { return x.id === 'LE-05'; });
    if (Array.isArray(d.lunarEvents) && !d.lunarEvents.some(function (x) { return x.id === le.id || x.session === le.session; })) d.lunarEvents.push(clone(le));
    // Hợp đồng mẫu chưa có hồ sơ hương linh
    if (Array.isArray(d.profiles)) SEED.profiles.slice(4).forEach(function (x) {
      var c = activeContract(d.contracts || [], x.slot);
      if (!c || !sharesSoul(c.soul, x.name) || d.profiles.some(function (p) { return p.slot === x.slot; })) return;
      var p = clone(x), n = Number(x.id.slice(3));
      while (d.profiles.some(function (o) { return o.id === p.id; })) p.id = 'HL-' + pad2(++n);
      if (c.state === 'Chờ an vị') p.state = 'Chờ kích hoạt';
      else if (c.state !== 'Đang giữ chỗ') p.state = 'Đang hoạt động';
      d.profiles.push(p);
    });
    // Nhật ký mẫu ghi nhắc lần 2 quá sớm (mốc đúng là 7 ngày trước hạn)
    var id = 'ALS-HD-2026-011', logs = d.alertHistory && d.alertHistory[id];
    if (d.alertSteps && d.alertSteps[id] === 2 && Array.isArray(logs) && logs.length === 2 && logs[1].time === '09:05 20/12/2026') { logs.pop(); d.alertSteps[id] = 1; }
  }
  function migrateDataFix1(d) {
    var same = function (key, id, was, fields) {
      var x = (d[key] || []).find(function (r) { return r.id === id; }), s = SEED[key].find(function (r) { return r.id === id; });
      if (x && Object.keys(was).every(function (k) { return x[k] === was[k]; })) fields.forEach(function (k) { x[k] = s[k]; });
    };
    same('lunarEvents', 'LE-01', { lunar: '14/11 ÂL', solar: '23/12/2026' }, ['lunar']);
    same('lunarEvents', 'LE-02', { lunar: '15/11 ÂL', solar: '24/12/2026' }, ['title', 'lunar', 'solar']);
    same('lunarEvents', 'LE-03', { lunar: '18/11 ÂL', solar: '27/12/2026' }, ['lunar']);
    same('profiles', 'HL-02', { lunar: '11/11 ÂL', solar: '20/12/2026' }, ['lunar']);
    same('profiles', 'HL-04', { lunar: '19/02 ÂL', solar: '12/03/2022' }, ['lunar']);
    (d.orders || []).forEach(function (o) {
      if (o.deathDate === '04/11/2026 (25/09 ÂL)') o.deathDate = '04/11/2026 (26/09 ÂL)';
      if (o.deathDate === '18/04/2023 (28/02 ÂL)') o.deathDate = '18/04/2023 (28/02 nhuận ÂL)';
    });
    same('transactions', 'GD-905', { status: 'Chuyển thừa', posted: undefined }, ['posted']);
    [['photoLogs', ['time']], ['tasks', ['deadline', 'due', 'completedAt']]].forEach(function (x) {
      (d[x[0]] || []).forEach(function (r) { x[1].forEach(function (k) { if (typeof r[k] === 'string') r[k] = r[k].replace('19/12/2026 · 10/11 ÂL', '19/12/2026 · 11/11 ÂL'); }); });
    });
    // Hợp đồng còn hiệu lực nhưng ô đã trả về Trống (bấm Di dời ở bản cũ)
    (d.contracts || []).forEach(function (c) {
      var s = (d.slots || []).find(function (x) { return x.code === c.slot; });
      if (s && s.state === 'Trống' && CLOSED_CONTRACTS.indexOf(c.state) === -1) { c.state = LIQUIDATED; c.closeReason = 'Ô đã được trả trước đó'; }
    });
  }

  // Trạng thái thời hạn đi theo ngày hết hạn thật, để không sót hợp đồng vẫn ghi "Đang lưu giữ" khi đã tới hạn.
  // Chỉ nâng mức cảnh báo; quay về "Đang lưu giữ" là việc của đối soát gia hạn.
  function syncExpiryStates(d) {
    var now = readFullDate(getTodayVi()).jd, changed = false;
    (d.contracts || []).forEach(function (c) {
      var due = readFullDate(c.due), key = c.state === 'Chờ an vị' && c.resumeState ? 'resumeState' : 'state';
      if (!due || KEEPING_STATES.indexOf(c[key]) === -1) return;
      var want = due.jd < now ? 'Quá hạn' : (due.jd - now <= EXPIRY_NOTICE_DAYS ? 'Sắp hết hạn' : 'Đang lưu giữ');
      if (KEEPING_STATES.indexOf(want) <= KEEPING_STATES.indexOf(c[key])) return;
      c[key] = want;
      changed = true;
      var sl = key === 'state' && (d.slots || []).find(function (s) { return s.code === c.slot; });
      if (sl && KEEPING_STATES.indexOf(sl.state) !== -1) sl.state = want;
    });
    return changed;
  }

  function ensure() {
    var s = read();
    if (!s) {
      s = { version: VERSION, updatedAt: Date.now(), data: clone(SEED) };
      s.data.tasks.forEach(ensureTaskChecklist);
      stampHolds(s.data.contracts, s.data.holdPolicy);
      syncExpiryStates(s.data);
      write(s);
    } else {
      if (!Array.isArray(s.data.tasks)) s.data.tasks = clone(SEED.tasks);
      s.data.tasks.forEach(ensureTaskChecklist);
      if (!s.data.holdRequests) s.data.holdRequests = [];
      if (!s.data.sessions) s.data.sessions = clone(SEED.sessions);
      if (!s.data.auditLogs) s.data.auditLogs = clone(SEED.auditLogs);
      if (!s.data.alertSteps) s.data.alertSteps = clone(SEED.alertSteps);
      if (!Array.isArray(s.data.slotGroups)) s.data.slotGroups = clone(SEED.slotGroups);
      if (s.data.slotLayout !== SLOT_LAYOUT) { migrateSlotLayout(s.data); write(s); }
      if (!Array.isArray(s.data.lunarEvents)) s.data.lunarEvents = clone(SEED.lunarEvents);
      if (s.data.dataFix !== DATA_FIX) { migrateDataFix(s.data); write(s); }
      if (!s.data.siteConfig) s.data.siteConfig = {};
      Object.keys(SEED.siteConfig).forEach(function (k) {
        if (s.data.siteConfig[k] === undefined) s.data.siteConfig[k] = clone(SEED.siteConfig[k]);
      });
      if (!isPlainObject(s.data.bankConfig)) s.data.bankConfig = {};
      Object.keys(SEED.bankConfig).forEach(function (k) {
        if (s.data.bankConfig[k] === undefined) s.data.bankConfig[k] = SEED.bankConfig[k];
      });
      if (!Array.isArray(s.data.cameras)) s.data.cameras = clone(SEED.cameras);
      if (!isPlainObject(s.data.alertHistory)) s.data.alertHistory = backfillAlertHistory(s.data.alertSteps);
      // Giao dịch mẫu trong dữ liệu cũ chưa có ngày thì lấy theo SEED; giao dịch khác giữ nguyên là chưa có ngày
      if (Array.isArray(s.data.transactions)) {
        s.data.transactions.forEach(function (t) {
          if (t.date !== undefined) return;
          var seedTx = SEED.transactions.find(function (x) { return x.id === t.id; });
          if (seedTx && seedTx.date) t.date = seedTx.date;
        });
      }
      if (!isPlainObject(s.data.holdPolicy)) s.data.holdPolicy = {};
      Object.keys(SEED.holdPolicy).forEach(function (k) {
        if (s.data.holdPolicy[k] === undefined) s.data.holdPolicy[k] = SEED.holdPolicy[k];
      });
      // Ô giữ chỗ từ bản cũ chưa có hạn: tính từ lúc nâng cấp, ghi ngay để hạn không trôi theo mỗi lần mở trang
      if (stampHolds(s.data.contracts, s.data.holdPolicy)) write(s);
      if (syncExpiryStates(s.data)) write(s);
      if (Array.isArray(s.data.contracts)) {
        s.data.contracts.forEach(function (c) {
          if (!Array.isArray(c.docsFiles)) c.docsFiles = [];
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

  // Giao dịch vừa phát sinh (chưa từng có trong kho) được ghi ngày hôm nay, dù tạo từ kênh nào
  function stampNewTransactions(list, saved) {
    var known = {};
    (saved || []).forEach(function (t) { known[t.id] = true; });
    (list || []).forEach(function (t) { if (!t.date && !known[t.id]) t.date = getTodayVi(); });
  }

  // ==================== HẠN GIỮ CHỖ ====================
  function holdHours(policy) { return Number(policy && policy.hours) > 0 ? Number(policy.hours) : SEED.holdPolicy.hours; }
  // Mọi hợp đồng "Đang giữ chỗ" đều phải có hạn, dù được lập từ kênh nào
  function stampHolds(list, policy) {
    var changed = false;
    (list || []).forEach(function (c) {
      if (c.state !== 'Đang giữ chỗ' || c.holdUntil) return;
      c.holdUntil = Date.now() + holdHours(policy) * 3600000;
      changed = true;
    });
    return changed;
  }
  function fmtStamp(ms) {
    var d = new Date(ms);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function getHoldPolicy() {
    var p = ensure().data.holdPolicy, h = holdHours(p);
    return { hours: h, confirmed: Boolean(p.confirmed), label: h + ' giờ' + (p.confirmed ? '' : ' (tạm tính, chờ nhà chùa chốt)') };
  }
  // null khi hợp đồng không còn ở bước giữ chỗ. Quá hạn chỉ là cảnh báo, hệ thống không tự trả ô.
  function getHoldInfo(c) {
    if (!c || c.state !== 'Đang giữ chỗ' || !c.holdUntil) return null;
    var left = c.holdUntil - Date.now(), expired = left <= 0, abs = Math.abs(left);
    var span = abs >= 3600000 ? Math.floor(abs / 3600000) + ' giờ' : Math.max(1, Math.floor(abs / 60000)) + ' phút';
    return { until: fmtStamp(c.holdUntil), expired: expired, left: expired ? 'Quá hạn ' + span : 'Còn ' + span };
  }

  function persist() {
    var s = ensure();
    var changed = false;
    if (attached.contracts) stampHolds(attached.contracts, s.data.holdPolicy);
    if (attached.transactions) stampNewTransactions(attached.transactions, s.data.transactions);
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
      return true;
    } catch (e) { return false; }
  }

  function reset() {
    var fresh = clone(SEED);
    fresh.tasks.forEach(ensureTaskChecklist);
    write({ version: VERSION, updatedAt: Date.now(), data: fresh });
    writeAccountsBox(backfillAccounts(clone(DEMO_ACCOUNTS)));
    try {
      global.localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* ignore */ }
    reload();
  }

  function get(name) {
    var s = ensure();
    return clone(s.data[name] || []);
  }

  // Danh sách khóa lễ dùng chung cho mọi trang: cùng cách đếm chỗ, cùng cách khóa lễ đã qua.
  // state: OK (còn nhận đơn) | FULL (đủ chỗ) | CUTOFF (đã tới giờ làm lễ)
  function listSessions(sessions, orders) {
    var now = new Date(), today = parseViDate(getTodayVi()), mins = now.getHours() * 60 + now.getMinutes();
    var all = orders || get('orders');
    return (sessions || get('sessions')).map(function (x) {
      var cap = Number(x.cap) || 20, day = parseViDate(x.date || x.shortDate), hm = String(x.date || '').match(/(\d{1,2}):(\d{2})/);
      var booked = all.filter(function (o) { return o.session === x.name && o.status !== 'Đã hủy'; }).length + (Number(x.offline) || 0);
      var past = day !== null && (day < today || (day === today && Boolean(hm) && mins >= Number(hm[1]) * 60 + Number(hm[2])));
      var used = x.full ? cap : Math.min(cap, booked), left = cap - used, state = past ? 'CUTOFF' : (left ? 'OK' : 'FULL');
      return { name: x.name, date: x.date, shortDate: x.shortDate, desc: x.desc, cap: cap, used: used, left: left, day: day, state: state,
        note: state === 'CUTOFF' ? 'Đã hết hạn nhận đơn' : (state === 'FULL' ? 'Đã đủ ' + cap + '/' + cap + ' hồ sơ' : 'Còn ' + left + ' chỗ') };
    }).sort(function (a, b) {
      return ((a.state === 'CUTOFF') - (b.state === 'CUTOFF')) || ((a.day === null ? Infinity : a.day) > (b.day === null ? Infinity : b.day) ? 1 : -1);
    });
  }
  // Nạp ô chọn khóa lễ (giá trị "tên|ngày|trạng thái"), giữ lựa chọn đang có, mặc định là khóa lễ gần nhất còn chỗ
  function fillSessionSelect(sel) {
    var list = listSessions(), keep = sel.value.split('|').slice(0, 2).join('|'), key = function (x) { return x.name + '|' + x.shortDate; };
    sel.replaceChildren.apply(sel, list.map(function (x) { return new Option(x.name + ' · ' + x.shortDate + ' (' + x.note + ')', key(x) + '|' + x.state); }));
    var pick = (sel.dataset.ready && list.find(function (x) { return key(x) === keep; })) || list.find(function (x) { return x.state === 'OK'; });
    if (pick) sel.value = key(pick) + '|' + pick.state;
    sel.dataset.ready = '1';
    return list;
  }

  function phoneTaken(accs, phone, exceptId) {
    // SĐT cũ vẫn thuộc về chủ tài khoản, để người khác không nhận nhầm hồ sơ gắn theo số đó
    return accs.some(function (a) {
      return a.id !== exceptId && [a.phone].concat(a.prevPhones || []).some(function (p) { return phoneKey(p) === phoneKey(phone); });
    });
  }

  function backfillAccounts(items) {
    DEMO_ACCOUNTS.concat(EXTRA_ACCOUNTS).forEach(function (def) {
      var cur = items.find(function (a) { return a.id === def.id; });
      if (!cur) {
        if (!phoneTaken(items, def.phone)) items.push(clone(def));
        return;
      }
      Object.keys(def).forEach(function (k) { if (cur[k] === undefined) cur[k] = def[k]; });
    });
    return items;
  }

  function getAccounts() {
    try {
      var raw = global.localStorage.getItem(ACCOUNTS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === ACCOUNTS_VERSION && Array.isArray(parsed.items) && parsed.items.length) {
          return backfillAccounts(parsed.items);
        }
      }
      var fresh = backfillAccounts(clone(DEMO_ACCOUNTS));
      writeAccountsBox(fresh);
      return fresh;
    } catch (e) { /* ignore */ }
    return backfillAccounts(clone(DEMO_ACCOUNTS));
  }

  // Tài khoản mẫu ở trang đăng nhập: tên, SĐT, mật khẩu luôn đọc theo tài khoản hiện tại,
  // để nút "Vào ngay" vẫn dùng được sau khi đổi thông tin
  var liveDemoAccounts = DEMO_ACCOUNTS.map(function (def) {
    var out = clone(def);
    ['name', 'phone', 'pass'].forEach(function (k) {
      Object.defineProperty(out, k, { enumerable: true, get: function () { return (getAccount(def.id) || def)[k]; } });
    });
    return out;
  });

  function getAccount(id) { return getAccounts().find(function (a) { return a.id === id; }) || null; }

  function sessionOf(a) {
    return {
      accountId: a.id,
      name: a.name,
      role: a.role,
      phone: a.phone,
      prevPhones: a.prevPhones || [],
      prevNames: a.prevNames || [],
      target: resolveTarget(a.role),
      pendingVerify: Boolean(a.pendingVerify),
      slotRef: a.slotRef || '',
      profileId: a.profileId || '',
      loginAt: Date.now()
    };
  }

  // Vào nhanh / đổi vai trò trong bản trải nghiệm: lấy đúng thông tin mới nhất của tài khoản
  function startDemoSession(id, extra) {
    var a = getAccount(id);
    return a ? setSession(Object.assign(sessionOf(a), extra || {})) : null;
  }

  function accountIndexOf(accs, sess) {
    if (!sess) return -1;
    if (sess.accountId) return accs.findIndex(function (a) { return a.id === sess.accountId; });
    // Phiên lưu từ bản cũ chưa có accountId
    var same = accs.filter(function (a) { return a.role === sess.role && a.name === sess.name; });
    var hit = same.find(function (a) { return phoneKey(a.phone) === phoneKey(sess.phone); }) || (same.length === 1 && !sess.pendingVerify ? same[0] : null);
    return hit ? accs.indexOf(hit) : -1;
  }

  // null khi chưa đăng nhập, hoặc phiên Zalo chỉ nhập SĐT nên chưa có tài khoản
  function getCurrentAccount() {
    var accs = getAccounts();
    var a = accs[accountIndexOf(accs, getSession())];
    if (!a) return null;
    delete a.pass;
    return a;
  }

  var NO_ACCOUNT = 'Phiên này chưa gắn với tài khoản nào. Vui lòng đăng nhập lại.';
  var NOT_SAVED = 'Không lưu được: bộ nhớ trình duyệt đã đầy hoặc bị chặn.';

  function updateCurrentAccountProfile(p) {
    var accs = getAccounts();
    var sess = getSession();
    var a = accs[accountIndexOf(accs, sess)];
    if (!a) return { ok: false, error: NO_ACCOUNT };
    var name = String(p.name === undefined ? a.name : p.name).trim().replace(/\s+/g, ' ');
    var phone = String(p.phone === undefined ? a.phone : p.phone).replace(/[\s.\-]/g, '');
    if (name.length < 2 || name.length > 60) return { ok: false, error: 'Họ tên cần từ 2 đến 60 ký tự.' };
    if (/[<>"&]/.test(name)) return { ok: false, error: 'Họ tên không được chứa các ký tự < > " &.' };
    if (!/^0\d{9,10}$/.test(phone)) return { ok: false, error: 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.' };
    if (phoneTaken(accs, phone, a.id)) return { ok: false, error: 'Số điện thoại này đã được dùng cho tài khoản khác.' };
    // Đổi họ tên / SĐT không được tự mở thêm hồ sơ của gia đình khác
    if (a.group === 'family') {
      var seen = function (who) { return getFamilyProfiles(Object.assign({}, sess, who, { pendingVerify: false })).map(function (x) { return x.id; }); };
      var had = seen({}).concat(isDemoFamily(sess) ? ['HL-01'] : []);
      if (seen({ name: name, phone: phone }).some(function (id) { return had.indexOf(id) === -1; })) return { ok: false, error: 'Thông tin này đang gắn với một hồ sơ lưu giữ khác. Vui lòng liên hệ Ban Tri khách để xác minh.' };
    }
    var oldName = a.name, oldPhone = a.phone;
    var keepOld = function (list, old, now) { return (list || []).concat(old).filter(function (x, i, all) { return x !== now && all.indexOf(x) === i; }); };
    if (phoneKey(oldPhone) !== phone) a.prevPhones = keepOld(a.prevPhones, oldPhone, phone);
    if (oldName !== name) a.prevNames = keepOld(a.prevNames, oldName, name);
    a.name = name;
    a.phone = phone;
    if (!writeAccountsBox(accs)) return { ok: false, error: NOT_SAVED };
    setSession(Object.assign({}, sess, { accountId: a.id, name: name, phone: phone, prevPhones: a.prevPhones || [], prevNames: a.prevNames || [] }));
    // Việc chưa xong đang giao cho người này đi theo tên mới; nhật ký đã ghi thì giữ nguyên
    if (a.group === 'staff' && oldName !== name) {
      mutate(function (d) {
        d.tasks.forEach(function (t) { if (t.staff === oldName && !isTaskFinished(t)) t.staff = name; });
        return { ok: true };
      });
    }
    return { ok: true, account: getCurrentAccount(), changed: { name: oldName !== name, phone: phoneKey(oldPhone) !== phone } };
  }

  function changeCurrentAccountPassword(oldPass, newPass) {
    var accs = getAccounts();
    var sess = getSession();
    var a = accs[accountIndexOf(accs, sess)];
    if (!a) return { ok: false, error: NO_ACCOUNT };
    var next = String(newPass || '');
    if (a.pass !== String(oldPass || '')) return { ok: false, error: 'Mật khẩu hiện tại chưa đúng.' };
    if (next.trim().length < 4) return { ok: false, error: 'Mật khẩu mới cần ít nhất 4 ký tự.' };
    if (next !== next.trim()) return { ok: false, error: 'Mật khẩu mới không được có khoảng trắng ở đầu hoặc cuối.' };
    if (next === a.pass) return { ok: false, error: 'Mật khẩu mới phải khác mật khẩu hiện tại.' };
    a.pass = next;
    if (!writeAccountsBox(accs)) return { ok: false, error: NOT_SAVED };
    setSession(Object.assign({}, sess, { accountId: a.id }));
    return { ok: true };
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
        return setSession(sessionOf(a));
      }
    }
    return null;
  }

  function registerAccount(payload) {
    var phoneClean = String(payload.phone || '').replace(/\s+/g, '');
    var accs = getAccounts();
    if (phoneTaken(accs, phoneClean)) return { ok: false, error: 'Số điện thoại này đã được đăng ký tài khoản.' };
    var slotRef = String(payload.slotRef || '').trim();
    // SĐT trùng với người đại diện của một hồ sơ sẵn có thì cũng phải qua Ban Tri khách xác minh
    var claimed = view('profiles').find(function (p) { return !p.mergedInto && phoneKey(p.phone) && phoneKey(p.phone) === phoneKey(phoneClean); });
    if (claimed && !slotRef) slotRef = isSlotCode(claimed.slot) ? claimed.slot : claimed.id;
    var pendingVerify = payload.pendingVerify !== undefined ? Boolean(payload.pendingVerify) || Boolean(claimed) : Boolean(slotRef);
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
        term: LINK_TERM,
        by: newAcc.name + ' (' + newAcc.phone + ')',
        note: 'Yêu cầu xác minh quyền Người đại diện khi đăng ký tài khoản',
        status: 'Chờ Ban Tri khách xác nhận'
      });
      write(s);
      reload();
    }

    var sess = setSession(sessionOf(newAcc));
    return { ok: true, session: sess, account: newAcc };
  }

  // ==================== SITE CONFIG ====================
  // Trả về cấu hình trang chủ; trường nào để trống thì dùng giá trị mặc định.
  function getSiteConfig() {
    var raw = ensure().data.siteConfig || {};
    var def = SEED.siteConfig;
    var out = {};
    Object.keys(def).forEach(function (k) {
      if (k === 'packages') return;
      var v = String(raw[k] === undefined || raw[k] === null ? '' : raw[k]).trim();
      out[k] = v || def[k];
    });
    out.packages = def.packages.map(function (dp, i) {
      var p = (raw.packages || [])[i] || {};
      return {
        name: String(p.name || '').trim() || dp.name,
        term: String(p.term || '').trim() || dp.term,
        price: Number(p.price) > 0 ? Number(p.price) : dp.price,
        desc: String(p.desc || '').trim() || dp.desc
      };
    });
    return out;
  }

  function termYears(term) {
    var m = String(term || '').match(/(\d+)\s*năm/i);
    return m ? Number(m[1]) : 0;
  }

  // Gói dùng cho gia hạn: ưu tiên gói 5 năm, nếu chùa đã đổi thời hạn thì lấy gói có thời hạn đầu tiên
  function getRenewPackage() {
    var pk = getSiteConfig().packages;
    return pk.find(function (p) { return termYears(p.term) === 5; })
      || pk.find(function (p) { return termYears(p.term) > 0; })
      || clone(SEED.siteConfig.packages[0]);
  }

  function priceForTerm(term) {
    var key = String(term || '').trim().toLowerCase();
    var p = getSiteConfig().packages.find(function (x) { return x.term.toLowerCase() === key; });
    return p ? p.price : getRenewPackage().price;
  }

  // Gia hạn nối tiếp từ ngày hết hạn cũ: 15/01/2027 + 5 năm -> 15/01/2032
  function renewDue(due, term) {
    var m = String(due || '').match(/^(\d{2}\/\d{2})\/(\d{4})$/);
    return m && termYears(term) ? m[1] + '/' + (Number(m[2]) + termYears(term)) : dueForTerm(term);
  }

  // Nội dung chuyển khoản: thêm tiền tố nếu mã đơn chưa bắt đầu bằng tiền tố đó
  function transferContent(code) {
    var prefix = String(ensure().data.bankConfig.transferPrefix || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    return !prefix || String(code).toUpperCase().indexOf(prefix) === 0 ? String(code) : prefix + ' ' + code;
  }

  // Hạn lưu giữ tính từ hôm nay: "10 năm" -> cùng ngày của 10 năm sau, "Dài hạn" -> "-"
  function dueForTerm(term) {
    var m = String(term || '').match(/(\d+)\s*năm/i);
    if (!m) return '-';
    var p = getTodayVi().split('/'), y = Number(p[2]) + Number(m[1]), v = p[0] + '/' + p[1] + '/' + y;
    return readFullDate(v) ? v : '28/02/' + y;   // 29/02 rơi vào năm không nhuận
  }

  // ==================== SƠ ĐỒ Ô: DÃY Ô + OVERRIDE ====================
  function slotCode(g, n) { return g.prefix + String(n).padStart(2, '0'); }

  // Trạng thái có sẵn của các ô trong dãy: { số ô: trạng thái }. Ô số nhỏ kín trước, vẫn xen vài ô trống.
  var fillCache = {};
  function filledStates(g) {
    var f = g.fill;
    if (!f) return {};
    var key = [g.prefix, g.from, f.done, f.hold, f.to].join('|');
    if (fillCache[key]) return fillCache[key];
    var order = [], out = {};
    for (var i = 0; i < f.to; i++) order.push({ n: g.from + i, score: i + hashText(g.prefix + ':' + (g.from + i)) % 45 });
    order.sort(function (a, b) { return a.score - b.score || a.n - b.n; });
    order.slice(0, f.done + f.hold).forEach(function (x, i) {
      out[x.n] = i < f.done ? 'Đang lưu giữ' : ((i - f.done) % 3 === 2 ? 'Chờ an vị' : 'Đang giữ chỗ');
    });
    fillCache[key] = out;
    return out;
  }

  // blank = true: bỏ qua trạng thái có sẵn của dãy, dùng làm nền cho ô đã có bản ghi riêng
  function buildSlot(g, n, blank) {
    var s = { code: slotCode(g, n), tower: g.tower, floor: 'Tầng ' + g.floor, room: g.room, cabinet: g.cabinet, type: g.type, state: 'Trống', soul: '', dharma: '', rep: '', souls: [] };
    var st = blank ? '' : filledStates(g)[n];
    if (st) { s.state = st; s.paper = true; s.type = g.fill.type || g.type; }
    return s;
  }

  function locateSlot(groups, code) {
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      if (code.indexOf(g.prefix) !== 0) continue;
      var rest = code.slice(g.prefix.length);
      if (!/^\d{2,}$/.test(rest)) continue;
      var n = Number(rest);
      if (slotCode(g, n) === code && n >= g.from && n < g.from + g.count && (g.removed || []).indexOf(n) === -1) return { group: g, n: n };
    }
    return null;
  }

  function findSlot(groups, overrides, code) {
    var own = overrides.find(function (x) { return x.code === code; });
    var loc = locateSlot(groups, String(code || ''));
    if (!loc) return own || null;
    return own ? Object.assign(buildSlot(loc.group, loc.n, true), own) : buildSlot(loc.group, loc.n);
  }

  // Sinh danh sách ô đầy đủ khi đọc (không lưu lại xuống localStorage)
  function listSlots(groups, overrides) {
    var byCode = {};
    overrides.forEach(function (o) { byCode[o.code] = o; });
    var out = [];
    groups.forEach(function (g) {
      var gone = {};
      (g.removed || []).forEach(function (n) { gone[n] = true; });
      for (var n = g.from; n < g.from + g.count; n++) {
        if (gone[n]) continue;
        var own = byCode[slotCode(g, n)];
        var s = own ? Object.assign(buildSlot(g, n, true), own) : buildSlot(g, n);
        s.groupId = g.id;
        out.push(s);
      }
    });
    return out;
  }

  // Nhóm trạng thái dùng chung cho trang chủ và Web Admin; "Chờ an vị" đã có người nhận nên tính vào đang giữ chỗ
  function slotGroupState(state) {
    if (state === 'Trống') return 'empty';
    if (state === MAINTENANCE) return 'fix';
    return state === 'Đang giữ chỗ' || state === 'Chờ an vị' ? 'hold' : 'done';
  }

  function slotStats(groups, overrides) {
    var total = 0, by = {}, byCode = {};
    var add = function (state, k) { by[state] = (by[state] || 0) + k; };
    groups.forEach(function (g) {
      var removed = g.removed || [], states = filledStates(g), size = g.count - removed.length, used = 0;
      Object.keys(states).forEach(function (k) {
        var n = Number(k);
        if (n >= g.from + g.count || removed.indexOf(n) !== -1) return;
        add(states[k], 1); used++;
      });
      total += size;
      add('Trống', size - used);
    });
    // Mỗi mã ô chỉ đếm một lần và phải còn trên sơ đồ, để luôn khớp với listSlots
    overrides.forEach(function (o) { byCode[o.code] = o; });
    Object.keys(byCode).forEach(function (code) {
      var loc = locateSlot(groups, code);
      if (!loc) return;
      add(buildSlot(loc.group, loc.n).state, -1);
      add(byCode[code].state, 1);
    });
    var sum = { empty: 0, hold: 0, done: 0, fix: 0 };
    Object.keys(by).forEach(function (state) { sum[slotGroupState(state)] += by[state]; });
    return { total: total, empty: sum.empty, hold: sum.hold, done: sum.done, maintenance: sum.fix, occupied: sum.hold + sum.done, byState: by };
  }

  // Loại ô chung của một phòng; '' nếu phòng có cả hai loại dãy
  function roomType(groups, tower, floor, room) {
    var types = groups.filter(function (g) { return g.tower === tower && String(g.floor) === String(floor) && String(g.room) === String(room); }).map(function (g) { return g.type; });
    return types.length && types.every(function (t) { return t === types[0]; }) ? types[0] : '';
  }
  // "Phòng 1 · Khu ô đôi"
  function roomLabel(groups, tower, floor, room) {
    var t = roomType(groups, tower, floor, room);
    return 'Phòng ' + room + (t ? ' · Khu ' + t.toLowerCase() : '');
  }

  function isSlotFree(s) { return !s || s.state === 'Trống' || s.state === MAINTENANCE; }

  // Lấy (hoặc tạo) bản ghi override cho 1 ô trong mảng overrides
  function materializeSlot(groups, overrides, code) {
    var own = overrides.find(function (x) { return x.code === code; });
    if (own) return own;
    var loc = locateSlot(groups, String(code || ''));
    if (!loc) return null;
    own = buildSlot(loc.group, loc.n);
    overrides.push(own);
    return own;
  }

  function mutate(fn) {
    persist();
    var s = ensure();
    var res = fn(s.data);
    if (!res.ok) return res;
    s.updatedAt = Date.now();
    if (!write(s)) { reload(); return { ok: false, error: 'Không lưu được: bộ nhớ trình duyệt đã đầy hoặc bị chặn.' }; }
    reload();
    return res;
  }

  function rangeConflict(groups, prefix, from, count, exceptId) {
    var others = groups.filter(function (g) { return g.id !== exceptId; });
    for (var n = from; n < from + count; n++) {
      var code = slotCode({ prefix: prefix }, n);
      if (locateSlot(others, code)) return code;
    }
    return null;
  }

  function validCount(n) { return Number.isInteger(n) && n >= 1 && n <= 500; }

  function addSlotGroup(p) {
    return mutate(function (d) {
      var prefix = String(p.prefix || '').trim().toUpperCase();
      var from = Number(p.from), count = Number(p.count), floor = Number(p.floor), room = Number(p.room);
      var cabinet = String(p.cabinet || '').trim().toUpperCase();
      if (!TOWERS[p.tower]) return { ok: false, error: 'Tháp không hợp lệ.' };
      if (!(Number.isInteger(floor) && floor > 0 && Number.isInteger(room) && room > 0)) return { ok: false, error: 'Tầng và Phòng phải là số nguyên dương.' };
      if (!/^[A-Z0-9]{1,4}$/.test(cabinet)) return { ok: false, error: 'Tên dãy chỉ gồm 1-4 chữ cái không dấu hoặc số.' };
      if (!/^[A-Z0-9-]{2,24}$/.test(prefix)) return { ok: false, error: 'Tiền tố mã ô chỉ gồm chữ không dấu, số và dấu gạch ngang.' };
      if (!(Number.isInteger(from) && from >= 1)) return { ok: false, error: 'Số bắt đầu phải từ 1 trở lên.' };
      if (!validCount(count)) return { ok: false, error: 'Số lượng ô mỗi dãy phải từ 1 đến 500.' };
      var dup = rangeConflict(d.slotGroups, prefix, from, count, null);
      if (dup) return { ok: false, error: 'Mã ô ' + dup + ' đã tồn tại. Hãy đổi tiền tố hoặc số bắt đầu.' };
      var id = prefix + '#' + from;
      if (d.slotGroups.some(function (g) { return g.id === id; })) id += '-' + Date.now();
      var g = { id: id, tower: p.tower, floor: floor, room: room, cabinet: cabinet, prefix: prefix, from: from, count: count, type: p.type === 'Ô đôi' ? 'Ô đôi' : 'Ô đơn', removed: [] };
      d.slotGroups.push(g);
      d.slotGroups.sort(function (a, b) {
        return a.tower.localeCompare(b.tower) || a.floor - b.floor || a.room - b.room || a.cabinet.localeCompare(b.cabinet) || a.from - b.from;
      });
      return { ok: true, group: clone(g), first: slotCode(g, from), last: slotCode(g, from + count - 1) };
    });
  }

  function hasPendingHold(d, code) {
    return (d.holdRequests || []).some(function (r) { return r.slot === code && r.status === 'Chờ Ban Tri khách xác nhận'; });
  }

  // Ô trong dãy (có số >= minN) đang có hồ sơ hoặc yêu cầu giữ chỗ
  function blockedInGroup(d, g, minN) {
    var inGroup = function (code) {
      var loc = locateSlot(d.slotGroups, code);
      return loc && loc.group === g && loc.n >= minN;
    };
    var o = listSlots([g], d.slots).find(function (s) { return !isSlotFree(s) && inGroup(s.code); });
    if (o) return o.code + ' (' + o.state + ')';
    var r = (d.holdRequests || []).find(function (x) { return x.status === 'Chờ Ban Tri khách xác nhận' && inGroup(String(x.slot || '')); });
    return r ? r.slot + ' (có yêu cầu chờ duyệt)' : null;
  }

  function dropGroupOverrides(d, g, minN) {
    d.slots = d.slots.filter(function (s) {
      var loc = locateSlot(d.slotGroups, s.code);
      return !(loc && loc.group === g && loc.n >= minN);
    });
  }

  function updateSlotGroup(id, patch) {
    return mutate(function (d) {
      var g = d.slotGroups.find(function (x) { return x.id === id; });
      if (!g) return { ok: false, error: 'Không tìm thấy dãy ô.' };
      var count = Number(patch.count);
      if (!validCount(count)) return { ok: false, error: 'Số lượng ô mỗi dãy phải từ 1 đến 500.' };
      if (count < g.count) {
        var bad = blockedInGroup(d, g, g.from + count);
        if (bad) return { ok: false, error: 'Không thể thu gọn dãy: ô ' + bad + ' đang được sử dụng.' };
        dropGroupOverrides(d, g, g.from + count);
        g.removed = (g.removed || []).filter(function (n) { return n < g.from + count; });
      } else if (count > g.count) {
        var dup = rangeConflict(d.slotGroups, g.prefix, g.from + g.count, count - g.count, g.id);
        if (dup) return { ok: false, error: 'Không thể mở rộng: mã ô ' + dup + ' đã thuộc dãy khác.' };
      }
      g.count = count;
      var type = patch.type === 'Ô đôi' ? 'Ô đôi' : 'Ô đơn';
      // Đổi loại mặc định chỉ áp dụng cho ô trống; ô đã có người giữ nguyên loại
      if (g.fill && !g.fill.type && type !== g.type) g.fill.type = g.type;
      g.type = type;
      return { ok: true, group: clone(g) };
    });
  }

  function removeSlotGroup(id) {
    return mutate(function (d) {
      var g = d.slotGroups.find(function (x) { return x.id === id; });
      if (!g) return { ok: false, error: 'Không tìm thấy dãy ô.' };
      var bad = blockedInGroup(d, g, g.from);
      if (bad) return { ok: false, error: 'Không thể xóa dãy: ô ' + bad + ' đang được sử dụng.' };
      dropGroupOverrides(d, g, g.from);
      d.slotGroups.splice(d.slotGroups.indexOf(g), 1);
      return { ok: true, group: clone(g) };
    });
  }

  function updateSlot(code, patch) {
    return mutate(function (d) {
      var loc = locateSlot(d.slotGroups, code);
      var sl = materializeSlot(d.slotGroups, d.slots, code);
      if (!sl) return { ok: false, error: 'Không tìm thấy ô ' + code + '.' };
      var type = patch.type || sl.type;
      var state = patch.state || sl.state;
      if (!isSlotFree(sl) && (type !== sl.type || state !== sl.state)) {
        return { ok: false, error: 'Ô ' + code + ' đang "' + sl.state + '", chỉ sửa được ghi chú.' };
      }
      if (state === MAINTENANCE && sl.state !== MAINTENANCE && hasPendingHold(d, code)) {
        return { ok: false, error: 'Ô ' + code + ' đang có yêu cầu giữ chỗ chờ duyệt.' };
      }
      sl.type = type;
      sl.state = state;
      sl.note = String(patch.note || '').trim();
      // Ô quay về đúng mặc định của dãy thì bỏ override cho gọn (giữ nguyên các ô seed)
      var isSeed = SEED.slots.some(function (x) { return x.code === code; });
      var def = loc && buildSlot(loc.group, loc.n);
      if (!isSeed && def && def.state === 'Trống' && sl.state === 'Trống' && !sl.note && sl.type === def.type) d.slots.splice(d.slots.indexOf(sl), 1);
      return { ok: true };
    });
  }

  function removeSlot(code) {
    return mutate(function (d) {
      var loc = locateSlot(d.slotGroups, code);
      if (!loc) return { ok: false, error: 'Không tìm thấy ô ' + code + '.' };
      var idx = d.slots.findIndex(function (x) { return x.code === code; });
      var cur = findSlot(d.slotGroups, d.slots, code);
      if (!isSlotFree(cur)) return { ok: false, error: 'Không thể xóa ô ' + code + ' đang "' + cur.state + '".' };
      if (hasPendingHold(d, code)) return { ok: false, error: 'Không thể xóa ô ' + code + ': đang có yêu cầu giữ chỗ chờ duyệt.' };
      if (idx !== -1) d.slots.splice(idx, 1);
      loc.group.removed = (loc.group.removed || []).concat(loc.n);
      return { ok: true };
    });
  }

  // Lịch an vị đã hẹn của hợp đồng; hợp đồng cũ chưa ghi ngày giờ thì trả về rỗng
  function anviTime(c) { return c && c.anvi && c.anvi.date ? c.anvi.time + ' ngày ' + c.anvi.date : ''; }

  // Giao việc mới, sửa việc đã giao, hoặc lên / đổi lịch an vị. Mọi kiểm tra nằm trước thay đổi đầu tiên.
  // p: { contractId | taskId | (type, slot), date 'yyyy-mm-dd', time 'hh:mm', staff, note, checklist: [{ label, auto }], actor }
  function assignTask(p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; };
      var byId = function (list, id) { return list.find(function (x) { return x.id === id; }); };
      var t = p.taskId ? byId(d.tasks, p.taskId) : null, c = p.contractId ? byId(d.contracts, p.contractId) : null;
      if (p.taskId && (!t || isTaskFinished(t))) return fail('', 'Việc này đã hoàn thành hoặc không còn trên hệ thống.');
      if (p.contractId && !c) return fail('', 'Không tìm thấy hợp đồng ' + p.contractId + '.');
      var type = c ? 'Lễ an vị' : (t ? t.type : p.type), code = c ? c.slot : (t ? t.slot : p.slot), anvi = type === 'Lễ an vị';
      if (!TASK_CHECKLISTS[type]) return fail('', 'Loại công việc không hợp lệ.');
      if (!code) return fail('', 'Vui lòng chọn mã ô.');
      // Giao "Lễ an vị" cho ô đang chờ an vị thì đi chung lịch của hợp đồng, tránh có hai việc cho một lễ
      if (anvi && !c) {
        var act = activeContract(d.contracts, code);
        if (act && KEEPING_STATES.indexOf(act.state) === -1) c = act;
      }
      if (c) {
        if (['Đang giữ chỗ', 'Chờ an vị'].indexOf(c.state) === -1) return fail('', 'Hợp đồng ' + c.id + ' đang "' + c.state + '" nên không cần lên lịch an vị.');
        if (c.nvVerified) return fail('', 'Nhân viên đã xác nhận an vị tại ô ' + code + ', không đổi lịch được nữa.');
        if (c.state === 'Đang giữ chỗ' && d.transactions.some(function (x) { return x.order === c.id && isTxOpen(x); })) return fail('', 'Hợp đồng ' + c.id + ' chưa thu đủ phí nên chưa lên lịch an vị được.');
        t = d.tasks.find(function (x) { return x.type === 'Lễ an vị' && x.slot === code && !isTaskFinished(x); }) || t;
      }
      var day = String(p.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), time = String(p.time || '').trim();
      if (!day || !readFullDate(p.date)) return fail('date', 'Vui lòng chọn ngày.');
      if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return fail('time', 'Giờ chưa đúng, VD: 08:30.');
      if (anvi && !time) return fail('time', 'Vui lòng chọn giờ làm lễ.');
      var now = new Date();
      if (new Date(+day[1], day[2] - 1, +day[3], 23, 59, 59) < now) return fail('date', 'Ngày đã qua. Vui lòng chọn từ hôm nay trở đi.');
      if (time && new Date(+day[1], day[2] - 1, +day[3], +time.slice(0, 2), +time.slice(3)) < now) return fail('time', 'Giờ này đã qua. Vui lòng chọn giờ khác.');
      var staff = String(p.staff || '').trim();
      if (!getAccounts().some(function (a) { return a.group === 'staff' && a.name === staff; })) return fail('staff', 'Vui lòng chọn nhân viên phụ trách.');

      var date = day[3] + '/' + day[2] + '/' + day[1], when = (time ? time + ' ' : '') + date, isNew = !t, moved = Boolean(c && c.scheduled);
      if (isNew) {
        var s = d.slots.find(function (x) { return x.code === code; }), id = uniqueCode(d.tasks, 'id', 'NV-', 10, 89);
        var who = c ? c.soul : ((s && (s.dharma || s.soul)) || code);
        t = { id: id, type: type, title: c ? 'Lễ an vị ' + who : type + ' · ' + who, dharmaName: who, slot: code, orderCode: c ? c.id : id, status: 'Mới giao', completedAt: null, ref: code };
        d.tasks.unshift(t);
      } else if (t.staff !== staff || String(t.deadline || '').replace(/hôm nay.*/i, getTodayVi()) !== when) t.status = 'Mới giao';   // đổi người hoặc đổi giờ thì nhân viên phải nhận lại
      t.checklist = buildTaskChecklist(type, p.checklist, t.checklist);
      t.deadline = t.due = when; t.staff = staff; t.note = String(p.note || '').trim().slice(0, 300);
      if (c) {
        c.state = 'Chờ an vị'; c.scheduled = true; c.anvi = { date: date, time: time, staff: staff };
        d.slots.forEach(function (x) { if (x.code === code) x.state = 'Chờ an vị'; });
        d.profiles.forEach(function (x) { if (x.slot === code && !x.mergedInto) x.state = 'Chờ kích hoạt'; });
      }
      addAudit(d, p.actor, c ? (moved ? 'Đổi lịch an vị' : 'Lên lịch an vị') : (isNew ? 'Giao việc hiện trường' : 'Sửa việc hiện trường'), c ? c.id : t.id,
        'Ô ' + code + ' · ' + when + ' · Giao ' + staff + ' · Checklist ' + t.checklist.length + ' mục');
      return { ok: true, taskId: t.id, contractId: c ? c.id : '', when: when, staff: staff, isNew: isNew, moved: moved };
    });
  }

  function uniqueCode(list, field, prefix, min, span) {
    var code, tries = 0;
    do {
      code = prefix + Math.floor(min + Math.random() * span * (tries < 200 ? 1 : 100));
      tries++;
    } while ((list || []).some(function (x) { return x[field] === code; }));
    return code;
  }

  // Tệp gia đình tải lên: chỉ giữ thông tin tệp, không đọc nội dung nên không có base64 trong kho.
  // list: [{ type, file }], phần tử không có file thì bỏ qua.
  var DOC_TYPES = ['portrait', 'deathCert', 'cremationCert', 'repCccd', 'signedContract'];
  var DOC_MAX_BYTES = 10 * 1024 * 1024;
  function familyFileMetas(list, by) {
    var out = [], error = '';
    (list || []).forEach(function (x) {
      var f = x.file;
      if (error || !f || DOC_TYPES.indexOf(x.type) === -1) return;
      if (!/^image\//.test(f.type) && f.type !== 'application/pdf') { error = 'Tệp "' + f.name + '" không phải ảnh hoặc PDF.'; return; }
      if (f.size > DOC_MAX_BYTES) { error = 'Tệp "' + f.name + '" vượt quá 10 MB.'; return; }
      out.push({
        id: 'F' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), type: x.type, name: f.name, size: f.size, mime: f.type,
        uploadedAt: fmtStamp(Date.now()), uploadedBy: by, source: 'family', note: ''
      });
    });
    return error ? { ok: false, error: error } : { ok: true, files: out };
  }

  function registerSlotHold(payload) {
    var up = familyFileMetas(payload.files, payload.rep);
    if (!up.ok) return up;
    persist();
    var s = ensure();
    var d = s.data;
    var sl = materializeSlot(d.slotGroups, d.slots, payload.slotCode);
    if (!sl) return { ok: false, error: 'Mã ô ' + payload.slotCode + ' không tồn tại trên sơ đồ.' };
    if (sl.state !== 'Trống') {
      return { ok: false, error: 'Ô ' + payload.slotCode + ' không còn trống.' };
    }
    var holder = getSession();
    var contractCode = payload.contractCode || uniqueCode(d.contracts, 'id', 'ALS-HD-2026-', 20, 75);
    var txId = payload.txId || uniqueCode(d.transactions, 'id', 'GD-', 910, 85);
    sl.state = 'Đang giữ chỗ';
    sl.soul = payload.soulFull;
    sl.dharma = payload.dharmaFull;
    sl.rep = payload.rep;
    sl.souls = payload.souls || [{ name: payload.soulFull, dharma: payload.dharmaFull }];
    d.contracts = d.contracts || [];
    d.contracts.unshift({
      id: contractCode,
      slot: payload.slotCode,
      soul: payload.soulFull + ' (' + payload.dharmaFull + ')',
      rep: payload.rep,
      pkg: payload.pkg,
      fee: Number(payload.fee) || priceForTerm(payload.pkg),
      due: payload.due || '21/12/2031',
      state: 'Đang giữ chỗ',
      holdUntil: Date.now() + holdHours(d.holdPolicy) * 3600000,
      owner: holder && isFamilyRole(holder.role) ? ownerKey(holder) : '',
      scheduled: false,
      nvVerified: false,
      docsVerified: { deathCert: false, cremationCert: false, repCccd: false },
      docsNote: payload.docsNote || '',
      docsFiles: up.files
    });
    d.profiles = d.profiles || [];
    d.profiles.unshift({
      id: uniqueCode(d.profiles, 'id', 'HL-', 10, 89),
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
      hasPhoto: Boolean(payload.hasPhoto) || up.files.some(function (f) { return f.type === 'portrait'; })
    });
    d.transactions = d.transactions || [];
    d.transactions.unshift({
      id: txId,
      order: contractCode,
      method: 'VietQR',
      expected: Number(payload.fee) || priceForTerm(payload.pkg),
      actual: 0,
      status: 'Chờ thanh toán',
      date: getTodayVi()
    });
    s.updatedAt = Date.now();
    if (!write(s)) { reload(); return { ok: false, error: 'Không lưu được: bộ nhớ trình duyệt đã đầy hoặc bị chặn.' }; }
    reload();
    return { ok: true, contractCode: contractCode, txId: txId, holdUntil: fmtStamp(d.contracts[0].holdUntil) };
  }

  // ==================== ĐỐI SOÁT GIAO DỊCH ====================
  // expected = cần thu, actual = thực nhận, posted = phần thực nhận đã ghi vào Sổ công đức.
  // Sổ chỉ nhận phần (actual - posted) nên một khoản tiền không bao giờ được ghi hai lần.
  var TX_PAID = 'Đã thanh toán', TX_CLOSED = 'Đã đóng';
  function isTxOpen(t) { return t.status !== TX_PAID && t.status !== TX_CLOSED; }
  function txGap(t) { return Math.max(0, Number(t.expected || 0) - Number(t.actual || 0)); }

  function renewContractIn(d, code) {
    var m = String(code || '').match(/^(.+)-GH$/);
    return m ? d.contracts.find(function (c) { return c.id === m[1]; }) || null : null;
  }
  // Số còn phải thu của một mã đơn / hợp đồng / phiếu gia hạn
  function remainingOf(d, code, total) {
    var rel = d.transactions.filter(function (t) { return t.order === code && t.status !== TX_CLOSED; });
    var open = rel.filter(isTxOpen);
    if (open.length) return open.reduce(function (a, t) { return a + txGap(t); }, 0);
    return Math.max(0, Number(total || 0) - rel.reduce(function (a, t) { return a + Number(t.actual || 0); }, 0));
  }
  function isOrderPaidIn(d, o) {
    return Number(o.amount || 0) <= 0 || remainingOf(d, o.code, o.amount) === 0;
  }
  function isOrderPaid(o) { return isOrderPaidIn({ transactions: view('transactions') }, o); }

  // Danh sách mã đang chờ tiền để Thủ quỹ tự chọn khi gán khoản chưa khớp
  function receivablesIn(d) {
    var out = [], hasOpen = function (code) { return d.transactions.some(function (t) { return t.order === code && isTxOpen(t); }); };
    d.orders.forEach(function (o) {
      if (o.status === 'Đã hủy' || !(Number(o.amount) > 0)) return;
      if (['Mới tạo', 'Chờ chuyển khoản', 'Chờ đối soát'].indexOf(o.status) === -1 && !hasOpen(o.code) && !o.payException) return;
      var left = remainingOf(d, o.code, o.amount);
      if (left > 0) out.push({ code: o.code, kind: 'Đơn lễ', who: o.donor, soul: o.soul, remaining: left });
    });
    d.contracts.forEach(function (c) {
      if (CLOSED_CONTRACTS.indexOf(c.state) !== -1) return;
      [[c.id, 'Phí lưu giữ'], [c.id + '-GH', 'Gia hạn']].forEach(function (x) {
        var left = hasOpen(x[0]) ? remainingOf(d, x[0], 0) : 0;
        if (left > 0) out.push({ code: x[0], kind: x[1], who: c.rep, soul: c.soul, remaining: left });
      });
    });
    return out;
  }
  function listReceivables() {
    return receivablesIn({ orders: view('orders'), contracts: view('contracts'), transactions: view('transactions') });
  }

  // p.order: mã được chọn (bắt buộc với khoản chưa khớp); p.received: số tiền nhận thêm lần này
  function reconcileTransaction(id, p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; };
      var t = d.transactions.find(function (x) { return x.id === id; });
      if (!t) return fail('Không tìm thấy giao dịch ' + id + '.');
      if (!isTxOpen(t)) return fail('Giao dịch ' + id + ' đã được xử lý trước đó.');
      var posted = 0;
      var post = function (tx) {
        var actual = Number(tx.actual || 0), before = Number(tx.posted || 0), fresh = actual - before;
        if (fresh <= 0) return;
        var ord = d.orders.find(function (o) { return o.code === tx.order; });
        var ct = renewContractIn(d, tx.order) || d.contracts.find(function (c) { return c.id === tx.order; });
        var main = Math.max(0, Math.min(actual, Number(tx.expected || 0)) - before);
        var row = function (cat, amount) {
          if (amount > 0) d.meritLedger.unshift({ date: getTodayVi(), donor: ord ? ord.donor : (ct ? ct.rep : 'Tín chủ đối soát'), soul: ord ? ord.soul : (ct ? ct.soul : tx.order), cat: cat, amount: amount, tx: tx.id });
        };
        row(ct ? 'Phí lưu giữ' : (ord && ord.serviceType === CARE_SERVICE ? 'Phí chăm sóc' : 'Cúng dường lễ'), main);
        row('Phát tâm thêm', fresh - main);
        tx.posted = actual;
        posted += fresh;
      };

      if (t.status === 'Chưa khớp đơn') {
        var target = receivablesIn(d).find(function (x) { return x.code === (p && p.order); });
        if (!target) return fail('Vui lòng chọn đúng đơn hoặc hợp đồng của khoản tiền này.');
        if (!(Number(t.actual) > 0)) return fail('Giao dịch này chưa có số tiền thực nhận.');
        var opens = d.transactions.filter(function (x) { return x !== t && x.order === target.code && isTxOpen(x); });
        var left = Math.min(Number(t.actual), target.remaining);
        t.order = target.code;
        t.expected = opens.length ? left : target.remaining;
        // Phiếu chờ thu sẵn có của đơn được trừ đúng phần vừa nhận, hết nợ thì đóng lại
        opens.forEach(function (x) {
          if (x.renewTerm && !t.renewTerm) t.renewTerm = x.renewTerm;
          var cut = Math.min(txGap(x), left);
          left -= cut;
          if (txGap(x) - cut > 0) { x.expected -= cut; return; }
          if (Number(x.actual) > 0) { x.expected -= cut; x.status = TX_PAID; post(x); }
          else { x.status = TX_CLOSED; x.closedBy = t.id; }
        });
      } else {
        var add = t.status === 'Chuyển thừa' ? 0 : Number(p && p.received);
        if (!Number.isInteger(add) || add < 0) return fail('Số tiền nhận phải là số nguyên từ 0 trở lên.');
        if (add === 0 && Number(t.actual || 0) <= Number(t.posted || 0) && txGap(t) > 0) return fail('Chưa có khoản tiền mới nào để ghi sổ. Vui lòng nhập số tiền thực nhận.');
        t.actual = Number(t.actual || 0) + add;
      }
      t.status = txGap(t) > 0 ? 'Thiếu tiền' : TX_PAID;
      post(t);

      // Chỉ chuyển trạng thái đơn / hợp đồng khi đã nhận đủ
      var o = d.orders.find(function (x) { return x.code === t.order; });
      var rc = renewContractIn(d, t.order), c = rc || d.contracts.find(function (x) { return x.id === t.order; });
      var full = remainingOf(d, t.order, o ? o.amount : 0) === 0, renewed = '';
      if (o && ['Mới tạo', 'Chờ chuyển khoản', 'Chờ đối soát'].indexOf(o.status) !== -1) {
        o.status = full ? 'Đã xác nhận' : 'Chờ chuyển khoản';
      }
      var mo = (d.miniOrders || []).find(function (x) { return x.code === t.order; });
      if (mo && ['Mới tạo', 'Chờ chuyển khoản', 'Chờ đối soát'].indexOf(mo.status) !== -1) mo.status = full ? 'Đã xác nhận' : 'Chờ chuyển khoản';
      if (full && rc && CLOSED_CONTRACTS.indexOf(rc.state) === -1) {
        renewed = t.renewTerm || getRenewPackage().term;
        rc.due = renewDue(rc.due, renewed);
        // Khép lại đợt nhắc hạn này; lần tới hạn sau bắt đầu lại từ Bước 1, nhật ký cũ vẫn giữ
        d.alertSteps[rc.id] = 0;
        var calls = d.alertHistory[rc.id] || [];
        if (calls.length) calls[calls.length - 1].renewed = true;
        // Đang chờ an vị lại ở ô mới thì giữ bước quét QR, chỉ cộng thêm hạn
        if (rc.state === 'Chờ an vị') { if (rc.resumeState) rc.resumeState = 'Đang lưu giữ'; }
        else {
          rc.state = 'Đang lưu giữ';
          var rs = d.slots.find(function (x) { return x.code === rc.slot; });
          if (rs) rs.state = 'Đang lưu giữ';
        }
      } else if (full && c && !rc && c.state === 'Đang giữ chỗ') {
        c.state = 'Chờ an vị';
        var sl = d.slots.find(function (x) { return x.code === c.slot; });
        if (sl) sl.state = 'Chờ an vị';
      }
      return { ok: true, tx: clone(t), posted: posted, full: full, remaining: remainingOf(d, t.order, o ? o.amount : 0), renewed: renewed, contract: rc ? clone(rc) : null };
    });
  }

  // ==================== PHIẾU THU TẠI QUẦY ====================
  // Quầy chỉ lập phiếu chờ thu. Ghi sổ, cộng hạn, xác nhận đơn đều do reconcileTransaction làm khi Thủ quỹ đối soát.
  var COUNTER_METHODS = ['Tiền mặt', 'VietQR'];
  function addAudit(d, actor, action, target, detail) {
    if (!Array.isArray(d.auditLogs)) d.auditLogs = [];
    d.auditLogs.unshift({ time: fmtStamp(Date.now()), actor: actor || 'Hệ thống', action: action, target: target, detail: detail });
  }
  function counterTx(d, p, order, amount) {
    var t = {
      id: uniqueCode(d.transactions, 'id', 'GD-', 910, 85), order: order, method: p.method, expected: amount, actual: 0,
      status: p.method === 'Tiền mặt' ? 'Chờ đối soát' : 'Chờ thanh toán', date: getTodayVi(), source: 'Tại quầy', createdBy: p.actor || ''
    };
    d.transactions.unshift(t);
    return t;
  }
  // Chỉ gia hạn hợp đồng đã an vị; đang giữ chỗ mà gia hạn sẽ bỏ qua bước quét QR
  function canRenewContract(c) {
    return Boolean(c) && (KEEPING_STATES.indexOf(c.state) !== -1 || (c.state === 'Chờ an vị' && Boolean(c.resumeState)));
  }

  // Mọi ô cần nhắc hạn: theo hợp đồng (kể cả đang chờ an vị lại sau khi chuyển ô), cộng các ô tới hạn chưa có hợp đồng.
  function listExpiring() {
    var contracts = view('contracts'), slots = view('slots'), out = [];
    var worst = function (list) { return list.indexOf('Quá hạn') !== -1 ? 'Quá hạn' : (list.indexOf('Sắp hết hạn') !== -1 ? 'Sắp hết hạn' : ''); };
    contracts.forEach(function (c) {
      if (CLOSED_CONTRACTS.indexOf(c.state) !== -1) return;
      var sl = activeContract(contracts, c.slot) === c && slots.find(function (s) { return s.code === c.slot; });
      var st = worst([c.state, c.resumeState, sl ? sl.state : '']);
      if (st) out.push({ contract: c, slot: c.slot, state: st, soul: c.soul, rep: c.rep });
    });
    slots.forEach(function (s) {
      var st = worst([s.state]);
      if (st && !activeContract(contracts, s.code)) out.push({ contract: null, slot: s.code, state: st, soul: s.soul, rep: s.rep });
    });
    return out;
  }

  function createCounterRenewal(contractId, p) {
    return mutate(function (d) {
      var c = d.contracts.find(function (x) { return x.id === contractId; });
      if (!c) return { ok: false, error: 'Không tìm thấy hợp đồng ' + contractId + '.' };
      if (!canRenewContract(c)) return { ok: false, error: 'Hợp đồng ' + c.id + ' đang "' + c.state + '" nên không gia hạn được.' };
      if (COUNTER_METHODS.indexOf(p.method) === -1) return { ok: false, error: 'Vui lòng chọn hình thức thu.' };
      var pkg = getSiteConfig().packages.find(function (x) { return x.term === p.term; });
      if (!pkg) return { ok: false, error: 'Vui lòng chọn gói gia hạn có trong bảng giá.' };
      var code = c.id + '-GH', open = d.transactions.find(function (t) { return t.order === code && isTxOpen(t); });
      if (open) return { ok: false, error: 'Hợp đồng ' + c.id + ' đã có phiếu gia hạn ' + open.id + ' đang chờ đối soát.' };
      var t = counterTx(d, p, code, pkg.price);
      t.renewTerm = pkg.term;
      addAudit(d, p.actor, 'Lập phiếu gia hạn tại quầy', c.id, 'Gói ' + pkg.term + ' · ' + fmtMoney(pkg.price) + ' · ' + p.method + ' · Phiếu ' + t.id + ' chờ Thủ quỹ đối soát');
      return { ok: true, tx: clone(t) };
    });
  }

  function createCounterOrder(order, p) {
    return mutate(function (d) {
      var amount = Number(order.amount || 0), t = null;
      if (!Number.isInteger(amount) || amount < 0) return { ok: false, error: 'Số tiền của đơn không hợp lệ.' };
      if (amount > 0 && COUNTER_METHODS.indexOf(p.method) === -1) return { ok: false, error: 'Vui lòng chọn hình thức thu.' };
      var o = Object.assign({}, order, { code: uniqueCode(d.orders.concat(d.miniOrders || []), 'code', 'ALS-DL-2026-', 130, 69), amount: amount });
      if (amount > 0) t = counterTx(d, p, o.code, amount);
      o.status = !t ? 'Đã xác nhận' : (t.status === 'Chờ đối soát' ? 'Chờ đối soát' : 'Chờ chuyển khoản');
      d.orders.unshift(o);
      addAudit(d, p.actor, 'Tạo đơn tại quầy', o.code, t ? fmtMoney(amount) + ' · ' + p.method + ' · Phiếu ' + t.id + ' chờ Thủ quỹ đối soát' : 'Cúng dường tùy tâm, không thu trước');
      return { ok: true, order: clone(o), tx: t ? clone(t) : null };
    });
  }

  // ==================== HỦY GIỮ CHỖ ====================
  // Kiểm tra trước, chưa đổi dữ liệu. reported: gia đình hoặc quầy đã báo có tiền nhưng Thủ quỹ chưa nhận.
  function planCancelHold(d, contractId) {
    var fail = function (msg) { return { ok: false, error: msg }; };
    var c = d.contracts.find(function (x) { return x.id === contractId; });
    if (!c) return fail('Không tìm thấy hợp đồng ' + contractId + '.');
    if (c.state !== 'Đang giữ chỗ') return fail('Hợp đồng ' + c.id + ' đang "' + c.state + '", không còn ở bước giữ chỗ nên không hủy được.');
    var rel = d.transactions.filter(function (t) { return t.order === c.id && t.status !== TX_CLOSED; });
    var got = rel.reduce(function (a, t) { return a + Number(t.actual || 0); }, 0);
    if (got > 0) return fail('Nhà chùa đã nhận ' + fmtMoney(got) + ' cho hợp đồng ' + c.id + '. Cần thống nhất việc hoàn tiền với Thủ quỹ và gia đình trước, nên chưa thể hủy giữ chỗ.');
    var s = d.slots.find(function (x) { return x.code === c.slot; });
    if (!s || s.state !== 'Đang giữ chỗ' || activeContract(d.contracts, c.slot) !== c) return fail('Ô ' + c.slot + ' không khớp với hợp đồng ' + c.id + '. Vui lòng kiểm tra lại sơ đồ ô.');
    return { ok: true, contract: c, slot: s, openTx: rel.filter(isTxOpen), reported: rel.some(function (t) { return isTxOpen(t) && t.status !== 'Chờ thanh toán'; }) };
  }
  function previewCancelHold(contractId) {
    persist();
    var r = planCancelHold(ensure().data, contractId);
    return r.ok ? clone(r) : r;
  }
  // p: { reason, actor, noMoneyChecked }
  function cancelHold(contractId, p) {
    return mutate(function (d) {
      var r = planCancelHold(d, contractId), reason = String((p && p.reason) || '').trim();
      if (!r.ok) return r;
      if (!reason) return { ok: false, error: 'Vui lòng nhập lý do hủy giữ chỗ.' };
      if (r.reported && !p.noMoneyChecked) return { ok: false, needCheck: true, error: 'Khoản tiền của ô này đã được báo chuyển. Cần Thủ quỹ kiểm tra chưa nhận được tiền trước khi hủy.' };
      var c = r.contract, code = c.slot;
      c.state = 'Đã hủy giữ chỗ'; c.closedAt = fmtStamp(Date.now()); c.closeReason = reason;
      r.openTx.forEach(function (t) { t.status = TX_CLOSED; t.closedBy = c.id; });
      Object.assign(r.slot, { state: 'Trống', soul: '', dharma: '', rep: '', souls: [] });
      delete r.slot.paper;
      // Giữ lại hồ sơ để còn thông tin liên hệ, nhưng không trỏ vào ô đã trả
      d.profiles.forEach(function (x) {
        if (x.slot !== code || x.mergedInto || x.state !== 'Chờ thanh toán') return;
        x.state = HOLD_CANCELLED; x.slot = 'Đã trả ô'; x.lastSlot = code; c.profileId = x.id;
      });
      addAudit(d, p.actor, 'Hủy giữ chỗ', c.id, 'Ô ' + code + ' → Trống' + (r.openTx.length ? ' · Đóng phiếu ' + r.openTx.map(function (t) { return t.id; }).join(', ') : '') + (r.reported ? ' · Đã kiểm tra chưa nhận tiền' : '') + ' · Lý do: ' + reason);
      return { ok: true, contractId: c.id, slotCode: code };
    });
  }

  // ==================== DI DỜI ====================
  // Kiểm tra trước, chưa đổi dữ liệu. newSlot rỗng = đưa tro cốt ra khỏi chùa.
  function planRelocation(d, profileId, newSlot) {
    var fail = function (msg) { return { ok: false, error: msg }; };
    var p = d.profiles.find(function (x) { return x.id === profileId; });
    if (!p || p.mergedInto) return fail('Hồ sơ này không còn hiệu lực.');
    if (p.state === 'Đã bảo lưu') return fail('Hồ sơ này đã di dời trước đó.');
    var old = isSlotCode(p.slot) ? p.slot : '', found = old ? findSlot(d.slotGroups, d.slots, old) : null;
    if (!found || isSlotFree(found)) return fail('Hồ sơ chưa gắn với ô đang sử dụng nên không thể di dời.');
    if (!sharesSoul(found.soul, p.name) && personKey(found.rep) !== personKey(p.rep)) return fail('Thông tin hồ sơ không khớp người đang ở ô ' + old + '. Vui lòng kiểm tra lại mã ô.');
    var other = d.profiles.find(function (x) { return x !== p && !x.mergedInto && x.state !== 'Đã bảo lưu' && x.slot === old; });
    if (other) return fail('Ô ' + old + ' còn gắn hồ sơ ' + other.id + ' (' + other.name + '). Vui lòng gộp hoặc sửa hồ sơ đó trước.');
    var c = activeContract(d.contracts, old), to = String(newSlot || '').trim().toUpperCase();
    var openTx = c ? d.transactions.filter(function (t) { return (t.order === c.id || t.order === c.id + '-GH') && isTxOpen(t); }) : [];
    if (to) {
      var target = findSlot(d.slotGroups, d.slots, to);
      if (!target) return fail('Mã ô ' + to + ' không có trên sơ đồ.');
      if (to === old) return fail('Ô mới phải khác ô hiện tại.');
      if (target.state !== 'Trống' || hasPendingHold(d, to)) return fail('Ô ' + to + ' không còn trống.');
      if ((found.souls || []).length > 1 && target.type !== 'Ô đôi') return fail('Ô ' + old + ' đang có hai hương linh nên ô mới phải là ô đôi.');
    } else {
      var busy = openTx.find(function (t) { return t.status !== 'Chờ thanh toán' || Number(t.actual) > 0; });
      if (busy) return fail('Giao dịch ' + busy.id + ' (' + busy.status + ') của hợp đồng chưa xử lý xong. Thủ quỹ cần đối soát trước khi di dời.');
    }
    return {
      ok: true, profile: p, oldSlot: old, newSlot: to, contract: c, openTx: openTx, slotState: found.state,
      tasks: d.tasks.filter(function (t) { return t.slot === old && !isTaskFinished(t); }),
      orders: d.orders.filter(function (o) { return o.slot === old && ['Hoàn thành', 'Đã hủy'].indexOf(o.status) === -1; })
    };
  }
  function previewRelocation(profileId, newSlot) {
    persist();
    var r = planRelocation(ensure().data, profileId, newSlot);
    return r.ok ? clone(r) : r;
  }

  function relocateProfile(profileId, opts) {
    return mutate(function (d) {
      var r = planRelocation(d, profileId, opts && opts.newSlot), reason = String((opts && opts.reason) || '').trim();
      if (!r.ok) return r;
      if (!reason) return { ok: false, error: 'Vui lòng nhập lý do di dời.' };
      var p = r.profile, c = r.contract, from = materializeSlot(d.slotGroups, d.slots, r.oldSlot), mark = { at: getTodayVi(), from: r.oldSlot, to: r.newSlot, reason: reason };
      if (r.newSlot) {
        var to = materializeSlot(d.slotGroups, d.slots, r.newSlot), keeping = KEEPING_STATES.indexOf(from.state) !== -1;
        ['soul', 'dharma', 'rep', 'souls', 'state'].forEach(function (k) { to[k] = from[k]; });
        p.slot = r.newSlot;
        if (c) {
          c.slot = r.newSlot;
          // Sang ô mới phải quét QR lại tại ô đó rồi mới trở về trạng thái cũ
          if (keeping) { c.resumeState = c.state; c.state = to.state = 'Chờ an vị'; c.scheduled = true; delete c.anvi; p.state = 'Chờ kích hoạt'; }
          c.nvVerified = false;
          c.moves = (c.moves || []).concat(mark);
        }
        r.tasks.forEach(function (t) { t.slot = r.newSlot; if (t.ref === r.oldSlot) t.ref = r.newSlot; });
        r.orders.forEach(function (o) { o.slot = r.newSlot; });
        d.lunarEvents.forEach(function (ev) { ['title', 'desc'].forEach(function (k) { ev[k] = String(ev[k] || '').split(r.oldSlot).join(r.newSlot); }); });
        if (c && c.scheduled && !r.tasks.some(function (t) { return t.type === 'Lễ an vị'; })) {
          var task = { id: uniqueCode(d.tasks, 'id', 'NV-', 10, 89), type: 'Lễ an vị', title: 'An vị tại ô mới ' + p.name, dharmaName: p.dharma || p.name, slot: r.newSlot, orderCode: c.id, deadline: 'Hôm nay', note: 'Chuyển từ ô ' + r.oldSlot + ' sang ô ' + r.newSlot + '. Quét QR tại ô mới.', status: 'Mới giao', completedAt: null, ref: r.newSlot, staff: (getAccount('nhanvien') || {}).name || '', due: 'Hôm nay' };
          ensureTaskChecklist(task);
          d.tasks.unshift(task);
        }
      } else {
        p.state = 'Đã bảo lưu'; p.slot = 'Đã di dời'; p.lastSlot = r.oldSlot;
        if (c) { c.state = LIQUIDATED; c.closedAt = mark.at; c.closeReason = reason; c.profileId = p.id; }
        r.openTx.forEach(function (t) { t.status = TX_CLOSED; t.closedBy = c.id; });
        d.tasks = d.tasks.filter(function (t) { return r.tasks.indexOf(t) === -1; });
      }
      Object.assign(from, { state: 'Trống', soul: '', dharma: '', rep: '', souls: [] });
      delete from.paper;
      return { ok: true, oldSlot: r.oldSlot, newSlot: r.newSlot, contractId: c ? c.id : '', contractState: c ? c.state : '', tasks: r.tasks.map(function (t) { return t.id; }) };
    });
  }

  // ==================== SO KHỚP TÊN / LIÊN KẾT HỒ SƠ ====================
  var MERGED = 'Đã gộp';
  var HOLD_CANCELLED = 'Đã hủy giữ chỗ';
  var LIQUIDATED = 'Đã thanh lý';
  var CLOSED_CONTRACTS = ['Đã hủy giữ chỗ', LIQUIDATED, MERGED];
  var KEEPING_STATES = ['Đang lưu giữ', 'Sắp hết hạn', 'Quá hạn'];
  var NO_SOUL_YET = 'Chờ cập nhật hương linh';
  var RELIC_DOCS = [
    { key: 'deathCert', label: 'Giấy chứng tử' },
    { key: 'cremationCert', label: 'Giấy xác nhận hỏa táng' },
    { key: 'repCccd', label: 'CCCD người đại diện' }
  ];

  // Ưu tiên mảng trang đang giữ trong bộ nhớ, trang nào không attach thì đọc từ kho
  function view(name) { return attached[name] || ensure().data[name] || []; }
  function viewAll() {
    var out = {};
    ['profiles', 'slots', 'contracts', 'orders', 'lunarEvents', 'photoLogs'].forEach(function (k) { out[k] = view(k); });
    return out;
  }

  function normText(v) {
    return String(v === undefined || v === null ? '' : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/[^a-z0-9&]+/g, ' ').trim();
  }
  // "Phạm Văn Đức (Quảng Trí) & Phạm Thị Xuân" -> ['pham van duc', 'pham thi xuan']
  function soulKeys(v) {
    return normText(String(v || '').replace(/\([^)]*\)/g, ' ')).split('&').map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function sharesSoul(a, b) {
    var kb = soulKeys(b);
    return soulKeys(a).some(function (x) { return kb.indexOf(x) !== -1; });
  }
  function personKey(v) { return normText(v).replace(/^(chi|anh|co|chu|ong|ba|bac) /, ''); }
  function phoneKey(v) { return String(v || '').replace(/\D/g, ''); }
  function mentionsSoul(text, p) {
    var t = ' ' + normText(text) + ' ';
    return soulKeys(p.name).concat(soulKeys(p.dharma)).some(function (k) { return k.length > 3 && t.indexOf(' ' + k + ' ') !== -1; });
  }
  function slotCodesIn(text) { return String(text || '').match(/[A-Z0-9]+(?:-[A-Z0-9]+)+/g) || []; }
  function isSlotCode(v) { return /^[A-Z0-9]+(-[A-Z0-9]+)+$/.test(String(v || '')); }

  function activeContract(contracts, code) {
    return contracts.find(function (c) { return c.slot === code && CLOSED_CONTRACTS.indexOf(c.state) === -1; }) || null;
  }

  // Hồ sơ đã gộp -> hồ sơ chính đang dùng
  function resolveProfile(ref, list) {
    var all = list || view('profiles');
    var byId = function (id) { return all.find(function (x) { return x.id === id; }) || null; };
    var p = typeof ref === 'string' ? byId(ref) : ref;
    for (var i = 0; p && p.mergedInto && i < 20; i++) {
      var next = byId(p.mergedInto);
      if (!next) break;
      p = next;
    }
    return p || null;
  }

  // Bản ghi có profileId thì theo profileId; bản ghi cũ thì suy theo ô, rồi theo tên + người đại diện
  function profileLinks(p, data) {
    var d = data || viewAll();
    var onSlot = isSlotCode(p.slot);
    var act = onSlot ? activeContract(d.contracts || [], p.slot) : null;
    var uniqueName = !(d.profiles || []).some(function (x) { return x.id !== p.id && !x.mergedInto && sharesSoul(x.name, p.name); });
    var pick = function (list, rule) {
      return (list || []).filter(function (x) { return x.profileId ? x.profileId === p.id : rule(x); });
    };
    return {
      contracts: pick(d.contracts, function (c) { return onSlot && c.slot === p.slot && (c === act || sharesSoul(c.soul, p.name)); }),
      orders: pick(d.orders, function (o) {
        if (onSlot && o.slot === p.slot) return true;
        return sharesSoul(o.soul, p.name) && (personKey(o.donor) === personKey(p.rep) || (!isSlotCode(o.slot) && uniqueName));
      }),
      lunarEvents: pick(d.lunarEvents, function (ev) {
        if (ev.type === 'Khóa lễ chung') return false;
        var codes = slotCodesIn(ev.title + ' ' + ev.desc);
        return codes.length ? codes.indexOf(p.slot) !== -1 : mentionsSoul(ev.title + ' ' + ev.desc, p);
      }),
      photoLogs: pick(d.photoLogs, function (x) { return onSlot && x.slot === p.slot; })
    };
  }

  // Các hồ sơ một tài khoản gia đình được xem: ô chính, ô đã được duyệt liên kết,
  // và hồ sơ khớp cả họ tên lẫn SĐT người đại diện
  function getFamilyProfiles(sess, mainSlot) {
    // Chưa đăng nhập hoặc còn chờ xác minh thì không được xem hồ sơ nào, kể cả khi trang truyền vào ô chính
    if (!sess || sess.pendingVerify) return [];
    var linkedId = sess.profileId ? (resolveProfile(sess.profileId) || {}).id : '';
    return view('profiles').filter(function (p) {
      if (p.mergedInto || p.state === HOLD_CANCELLED) return false;
      if (mainSlot && p.slot === mainSlot) return true;
      // Đã duyệt liên kết thì đi theo hồ sơ, vì ô có thể đổi và được giao cho gia đình khác
      if (linkedId ? p.id === linkedId : (sess.slotRef && p.slot === sess.slotRef)) return true;
      // Đổi SĐT / họ tên tài khoản không làm mất hồ sơ đã gắn theo thông tin cũ
      var phones = [sess.phone].concat(sess.prevPhones || []).map(phoneKey);
      var names = [sess.name].concat(sess.prevNames || []).map(personKey);
      return Boolean(phoneKey(p.phone)) && phones.indexOf(phoneKey(p.phone)) !== -1 && names.indexOf(personKey(p.rep)) !== -1;
    });
  }

  // Hai tài khoản mẫu dùng chung một gia đình (hồ sơ HL-01), kể cả sau khi hồ sơ được chuyển ô
  function isDemoFamily(sess) { return Boolean(sess) && ['nguoidaidien', 'thanhvien'].indexOf(sess.accountId) !== -1; }
  function demoFamilySlot() {
    var p = resolveProfile('HL-01');
    return p && isSlotCode(p.slot) ? p.slot : '';
  }
  // Hồ sơ chính của phiên đăng nhập. Cổng gia đình trên web và Mini App cùng đọc từ đây.
  function getMainProfile(sess) {
    if (!sess || sess.pendingVerify || !isFamilyRole(sess.role)) return null;
    if (isDemoFamily(sess)) return resolveProfile('HL-01');
    var list = getFamilyProfiles(sess), linked = sess.profileId ? resolveProfile(sess.profileId) : null;
    return list.find(function (p) { return linked && p.id === linked.id; }) || list[0] || null;
  }
  // Mã gia đình khai có thể là mã ô, mã hồ sơ hoặc mã biên nhận (hợp đồng)
  function profileByRef(d, ref) {
    var want = String(ref || '').trim().toUpperCase();
    var bySlot = function (code) { return d.profiles.find(function (p) { return !p.mergedInto && p.slot === code; }) || null; };
    if (!want) return null;
    var hit = bySlot(want) || resolveProfile(want, d.profiles);
    if (hit) return hit.state === HOLD_CANCELLED ? null : hit;
    var c = d.contracts.find(function (x) { return x.id === want && x.state !== HOLD_CANCELLED; });
    return c ? (c.profileId && resolveProfile(c.profileId, d.profiles)) || bySlot(c.slot) : null;
  }
  function requestPhone(r) {
    var m = String(r.by || '').match(/\(([^()]*)\)\s*$/);
    return m ? phoneKey(m[1]) : '';
  }
  function isMyRequest(r, sess) {
    return Boolean(sess) && Boolean(requestPhone(r)) && [sess.phone].concat(sess.prevPhones || []).map(phoneKey).indexOf(requestPhone(r)) !== -1;
  }
  // Duyệt phiếu liên kết: gắn thẳng vào một hồ sơ có thật, không tìm được hồ sơ thì không duyệt
  function approveLinkRequest(code, actor) {
    return mutate(function (d) {
      var r = d.holdRequests.find(function (x) { return x.code === code && x.term === LINK_TERM && x.status === 'Chờ Ban Tri khách xác nhận'; });
      if (!r) return { ok: false, error: 'Phiếu ' + code + ' không còn chờ duyệt.' };
      var p = profileByRef(d, r.slot);
      if (!p) return { ok: false, error: 'Mã "' + r.slot + '" chưa khớp hồ sơ hương linh nào. Hãy kiểm tra lại mã hoặc tạo hồ sơ trước khi duyệt.' };
      r.status = 'Đã lập hợp đồng';
      r.profileId = p.id;
      addAudit(d, actor, 'Duyệt liên kết hồ sơ', r.code, 'Gắn ' + r.by + ' với hồ sơ ' + p.id + ' (' + p.name + ') theo mã ' + r.slot);
      return { ok: true, request: clone(r), profile: clone(p) };
    });
  }

  // Hợp đồng của một hồ sơ: đang hiệu lực tại ô, hoặc bản đã thanh lý gắn với hồ sơ
  function getProfileContract(p) {
    if (!p) return null;
    var list = view('contracts');
    return (isSlotCode(p.slot) && activeContract(list, p.slot)) || list.find(function (c) { return c.profileId === p.id; }) || null;
  }
  // Dấu chủ sở hữu ghi trên đơn đặt từ Mini App, trang chủ, Cổng gia đình
  function ownerKey(sess) {
    if (!sess) return '';
    return isDemoFamily(sess) ? 'gia-dinh-mau' : (sess.accountId || 'sdt-' + phoneKey(sess.phone));
  }

  // Phiếu liên kết đã được Ban Tri khách duyệt thì mở quyền cho cả phiên và tài khoản
  function syncPendingVerify() {
    var sess = getSession();
    if (!sess || !sess.slotRef || (!sess.pendingVerify && sess.profileId)) return sess;
    var want = String(sess.slotRef).trim().toUpperCase();
    var ok = view('holdRequests').find(function (r) {
      return r.term === LINK_TERM && r.status === 'Đã lập hợp đồng' && String(r.slot || '').trim().toUpperCase() === want && isMyRequest(r, sess);
    });
    if (!ok) return sess;
    // Phiếu duyệt từ bản cũ chưa ghi mã hồ sơ thì tìm theo mã gia đình đã khai
    var p = ok.profileId ? resolveProfile(ok.profileId) : profileByRef({ profiles: view('profiles'), contracts: view('contracts') }, want);
    var patch = { pendingVerify: false, slotRef: want, profileId: p ? p.id : '' };
    if (!sess.pendingVerify && !p) return sess;
    var accs = getAccounts(), a = accs[accountIndexOf(accs, sess)];
    if (a) { Object.assign(a, patch); writeAccountsBox(accs); }
    return setSession(Object.assign({}, sess, patch));
  }

  // ==================== QUY TRÌNH XÁ LỢI (6 BƯỚC) ====================
  // Chỉ suy ra từ ô, hợp đồng, giao dịch, việc an vị. Không lưu thêm trạng thái nào.
  function fmtMoney(n) { return Number(n || 0).toLocaleString('vi-VN') + ' ₫'; }

  function getContractPayment(c) {
    var rel = view('transactions').filter(function (t) { return t.order === c.id && t.status !== TX_CLOSED; });
    var open = rel.filter(isTxOpen);
    return {
      paid: !open.length,
      status: open.length ? open[0].status : (rel.length ? 'Đã thanh toán' : 'Không còn khoản chờ thu'),
      remaining: open.reduce(function (a, t) { return a + Math.max(0, Number(t.expected || 0) - Number(t.actual || 0)); }, 0)
    };
  }

  function buildRelicProcess(ref) {
    var slots = view('slots'), contracts = view('contracts');
    var profile = null, given = null, code = '';
    if (typeof ref === 'string') { profile = resolveProfile(ref); code = profile ? profile.slot : ref; }
    else if (ref && ref.code) code = ref.code;
    else if (ref && (ref.pkg || ref.docsVerified)) { given = ref; code = ref.slot; }
    else if (ref) { profile = resolveProfile(ref); code = profile.slot; }

    var slot = findSlot(view('slotGroups'), slots, code);
    if (isSlotFree(slot)) slot = null;
    var act = slot ? activeContract(contracts, code) : null;
    var c = given || act;
    var closed = given && CLOSED_CONTRACTS.indexOf(given.state) !== -1 ? given.state : '';
    var gone = !closed && Boolean((profile && (profile.state === 'Đã bảo lưu' || profile.slot === 'Đã di dời')) || (given && (!act || act.id !== given.id)));

    var dv = c ? (c.docsVerified || {}) : null;
    var docs = RELIC_DOCS.map(function (x) { return { key: x.key, label: x.label, done: Boolean(dv && dv[x.key]) }; });
    var missingDocs = docs.filter(function (x) { return !x.done; }).map(function (x) { return x.label; });
    var docsCount = 3 - missingDocs.length;
    var pay = c ? getContractPayment(c) : null;
    var state = slot ? slot.state : '';
    var keeping = Boolean(slot) && !gone && !closed && KEEPING_STATES.indexOf(state) !== -1;
    var scheduled = keeping || Boolean(c && (c.scheduled || c.nvVerified)) || Boolean(slot && view('tasks').some(function (t) {
      return t.type === 'Lễ an vị' && t.slot === code && t.status !== 'Hoàn thành';
    }));
    var scanned = Boolean(c && c.nvVerified);
    var photo = slot ? view('photoLogs').find(function (x) { return x.type === 'Lễ an vị' && x.slot === code; }) : null;
    var renewTx = c ? view('transactions').find(function (t) { return t.order === c.id + '-GH' && isTxOpen(t); }) : null;
    var due = c && c.due && c.due !== '-' ? c.due : '';

    var cur;
    if (closed || gone) cur = gone ? 6 : 1;
    else if (!slot) cur = 1;
    else if (keeping) cur = 6;
    else if (state === 'Chờ an vị') cur = scanned ? 6 : (scheduled ? 5 : 4);
    else if (!c) cur = 1;
    else cur = missingDocs.length ? 2 : (!pay.paid ? 3 : 4);

    var noContract = 'Chưa có hợp đồng trên hệ thống';
    var askDocs = 'mang bản gốc ' + missingDocs.join(', ') + ' đến Ban Tri khách để đối chiếu';
    var askPay = !pay || pay.paid ? '' : (pay.status === 'Chờ đối soát' || !pay.remaining
      ? 'nhà chùa đang đối soát khoản chuyển khoản, gia đình chưa cần làm gì thêm'
      : 'chuyển khoản ' + fmtMoney(pay.remaining) + ' với nội dung "' + transferContent(c.id) + '" hoặc nộp tại Ban Tri khách');
    var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

    // Kết quả thực của từng bước: true / false / null (không có số liệu)
    var fact = {
      1: Boolean(slot),
      2: c ? !missingDocs.length : null,
      3: pay ? pay.paid : null,
      4: scheduled,
      5: scanned || Boolean(keeping && photo) || (keeping && !c ? null : false),
      6: false
    };
    var last = { short: '', tone: 'ok', detail: 'Chưa tới', now: '', next: '' };
    if (closed) {
      last = { short: closed, tone: 'muted', detail: 'Không áp dụng', now: closed, next: closed === MERGED ? 'Hợp đồng đã gộp về ô ' + given.slot + '.' : (closed === LIQUIDATED ? 'Hợp đồng đã thanh lý sau khi di dời. Hồ sơ vẫn được nhà chùa lưu lại.' : 'Ô đã được trả lại. Gia đình có thể đăng ký giữ chỗ ô khác.') };
    } else if (gone) {
      last = { short: 'Đã di dời', tone: 'muted', detail: 'Đã di dời, hồ sơ được bảo lưu', now: 'Đã di dời khỏi ô', next: 'Hồ sơ vẫn được nhà chùa lưu lại. Liên hệ Ban Tri khách khi cần xác nhận.' };
    } else if (cur === 6 && !keeping) {
      last = { short: 'Chờ kích hoạt lưu giữ', tone: 'warn', detail: 'NV đã xác nhận, chờ nhà chùa kích hoạt', now: 'Đã an vị, đang hoàn tất xác nhận', next: 'Nhà chùa đang hoàn tất xác nhận, gia đình chưa cần làm gì thêm.' };
    } else if (keeping && state === 'Đang lưu giữ') {
      last = { short: 'Đang lưu giữ', tone: 'ok', detail: due ? 'Đang lưu giữ · Hạn ' + due : 'Đang lưu giữ', now: 'Đang lưu giữ & chăm sóc', next: 'Gia đình chưa cần làm gì thêm. Nhà chùa chăm sóc định kỳ và gửi ảnh tại ô.' };
    } else if (keeping) {
      var late = state === 'Quá hạn';
      last = {
        short: state, tone: late ? 'danger' : 'warn',
        detail: state + (due ? ' · Hạn ' + due : '') + (renewTx ? ' · Có phiếu gia hạn chờ đối soát' : ''),
        now: late ? 'Đã quá hạn lưu giữ' : 'Sắp hết hạn lưu giữ',
        next: renewTx ? 'Nhà chùa đã nhận yêu cầu gia hạn và đang đối soát, gia đình chưa cần làm gì thêm.'
          : (late ? 'Ô vẫn được giữ nguyên. Người đại diện vui lòng gia hạn hoặc liên hệ Ban Tri khách.'
            : 'Người đại diện gia hạn' + (due ? ' trước ngày ' + due : '') + ' để giữ nguyên vị trí ô.')
      };
    }

    var now = { short: last.short, tone: last.tone, now: last.now, next: last.next };
    if (!closed && !gone) {
      if (cur === 1) now = slot
        ? { short: 'Chờ lập hợp đồng', tone: 'warn', now: 'Đã giữ chỗ ô', next: 'Ban Tri khách đang lập hợp đồng lưu giữ và sẽ liên hệ gia đình.' }
        : { short: 'Chưa giữ chỗ ô', tone: 'warn', now: 'Chưa giữ chỗ ô', next: 'Đăng ký giữ chỗ một ô trống hoặc liên hệ Ban Tri khách để được hỗ trợ.' };
      if (cur === 2) now = { short: 'Chờ đối chiếu giấy tờ', tone: 'warn', now: 'Đối chiếu giấy tờ bản gốc', next: 'Gia đình ' + askDocs + '.' + (askPay ? ' Về tịnh tài lưu giữ: ' + askPay + '.' : '') };
      if (cur === 3) now = { short: pay.status === 'Chờ đối soát' ? 'Chờ đối soát' : 'Chờ thu đủ phí', tone: 'warn', now: 'Thanh toán tịnh tài lưu giữ', next: cap(askPay) + '.' };
      if (cur === 4) now = { short: 'Chờ xếp lịch an vị', tone: 'warn', now: 'Hẹn ngày làm lễ an vị', next: 'Ban Tri khách sẽ liên hệ gia đình để hẹn ngày giờ làm lễ.' };
      if (cur === 5) now = { short: 'Chờ NV quét QR', tone: 'warn', now: 'Đã xếp lịch lễ an vị', next: (anviTime(c) ? 'Lễ an vị hẹn lúc ' + anviTime(c) + ' tại ô ' + code + '. ' : '') + 'Nhà chùa sẽ quét mã tại ô và gửi ảnh xác nhận sau lễ an vị.' };
    }
    // Việc còn sót ở bước khác: vẫn phải nhắc dù hồ sơ đã đi tiếp
    var attention = [];
    if (!closed && !gone && c) {
      if (missingDocs.length && cur !== 2) { attention.push('Thiếu ' + missingDocs.length + ' giấy tờ'); now.next += ' Gia đình cũng cần ' + askDocs + '.'; }
      if (!pay.paid && cur !== 3) { attention.push(pay.status === 'Chờ đối soát' ? 'Phí chờ đối soát' : 'Chưa thu đủ phí'); if (cur !== 2) now.next += ' Về tịnh tài lưu giữ: ' + askPay + '.'; }
    }

    var defs = [
      { key: 'hold', label: 'Tiếp nhận & Giữ chỗ', family: 'Giữ chỗ ô', detail: closed || (slot ? 'Ô ' + code : (gone ? 'Đã trả ô' : (isSlotCode(code) ? 'Ô ' + code + ' chưa được giữ' : 'Chưa gắn ô'))) },
      { key: 'docs', label: 'Đối chiếu giấy tờ bản gốc', family: 'Đối chiếu giấy tờ', detail: c ? docsCount + '/3 giấy tờ' : noContract },
      { key: 'payment', label: 'Thanh toán / Đối soát VietQR', family: 'Thanh toán', detail: pay ? pay.status + (pay.remaining ? ' · Còn ' + fmtMoney(pay.remaining) : '') : noContract },
      { key: 'schedule', label: 'Xếp lịch an vị', family: 'Hẹn ngày an vị', detail: scheduled ? (anviTime(c) ? 'Hẹn ' + anviTime(c) : 'Đã xếp lịch') : 'Chưa xếp lịch' },
      { key: 'verify', label: 'NV quét QR & Ảnh xác nhận an vị', family: 'Lễ an vị', detail: (scanned ? 'Đã quét QR' : (keeping ? 'Không có vết quét QR' : 'Chưa quét QR')) + (photo ? ' · Có ảnh an vị' : '') },
      { key: 'care', label: 'Đang lưu giữ & Chăm sóc định kỳ', family: 'Lưu giữ & chăm sóc', detail: last.detail }
    ];
    var steps = defs.map(function (x, i) {
      var no = i + 1, st;
      if (closed) st = no === 1 ? 'ended' : 'todo';
      else if (gone) st = no === 6 ? 'ended' : (fact[no] === true || no === 1 ? 'done' : 'unknown');
      else if (no === cur) st = 'current';
      else if (fact[no] === true) st = 'done';
      else if (fact[no] === null) st = 'unknown';
      else st = no < cur || (no === 3 && cur === 2) ? (no === 3 && pay.status === 'Chờ đối soát' ? 'waiting' : 'pending') : 'todo';
      return { no: no, key: x.key, label: x.label, familyLabel: x.family, status: st, detail: x.detail };
    });
    return {
      steps: steps, current: cur, shortLabel: now.short, tone: now.tone, attention: attention,
      familyNow: now.now, familyNext: now.next, docs: docs, docsCount: docsCount,
      slotCode: code, contract: c, payment: pay, ended: Boolean(closed || gone)
    };
  }

  // Nhận hồ sơ, ô, hợp đồng hoặc mã; trả về đúng 6 bước
  function getRelicProcessSteps(profileOrSlot) { return buildRelicProcess(profileOrSlot).steps; }

  // ==================== GỘP HỒ SƠ TRÙNG ====================
  var MERGE_FIELDS = [
    { key: 'dharma', label: 'Pháp danh', of: 'soul' }, { key: 'lunar', label: 'Ngày mất (âm)', of: 'soul' },
    { key: 'solar', label: 'Ngày mất (dương)', of: 'soul' }, { key: 'age', label: 'Tuổi thọ', of: 'soul' },
    { key: 'rep', label: 'Người đại diện', of: 'rep' }, { key: 'relation', label: 'Quan hệ', of: 'rep' },
    { key: 'phone', label: 'SĐT', of: 'rep' }, { key: 'cccd', label: 'CCCD', of: 'rep' }, { key: 'address', label: 'Địa chỉ', of: 'rep' }
  ];
  function isBlankField(v) {
    var s = String(v === undefined || v === null ? '' : v).trim();
    return ['', '0', '-', 'Chưa cập nhật', 'Đang cập nhật', 'Chỉ nhớ giỗ âm'].indexOf(s) !== -1 || /^0{9,}$/.test(s);
  }

  // Sửa trực tiếp trên d. Mọi kiểm tra nằm trước thay đổi đầu tiên.
  function applyMerge(d, keepId, mergeId, reason) {
    var fail = function (msg) { return { ok: false, error: msg }; };
    if (!keepId || !mergeId) return fail('Vui lòng chọn đủ hai hồ sơ.');
    if (keepId === mergeId) return fail('Không thể gộp hồ sơ với chính nó.');
    var byId = function (id) { return (d.profiles || []).find(function (x) { return x.id === id; }); };
    var keep = byId(keepId), gone = byId(mergeId);
    if (!keep || !gone) return fail('Không tìm thấy hồ sơ ' + (keep ? mergeId : keepId) + '.');
    var done = [keep, gone].find(function (x) { return x.mergedInto; });
    if (done) return fail('Hồ sơ ' + done.id + ' đã được gộp vào ' + done.mergedInto + ' trước đó.');
    if (soulKeys(gone.name).length > soulKeys(keep.name).length) return fail('Hồ sơ ' + gone.id + ' có nhiều hương linh hơn. Hãy chọn ' + gone.id + ' làm hồ sơ chính để không mất thông tin.');

    ['contracts', 'orders', 'lunarEvents', 'photoLogs', 'tasks', 'transactions', 'slots'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    var held = function (p) { return d.slots.find(function (s) { return s.code === p.slot && !isSlotFree(s); }) || null; };
    var oldCode = gone.slot, sameSlot = keep.slot === oldCode;
    var ks = held(keep), gs = held(gone);
    var gc = gs ? activeContract(d.contracts, gs.code) : null, kc = ks ? activeContract(d.contracts, ks.code) : null;
    var adopt = !sameSlot && !ks && Boolean(gs), release = !sameSlot && Boolean(ks) && Boolean(gs);

    if (adopt || release) {
      // Ô phải đúng là của hồ sơ đó, tránh đụng nhầm ô của gia đình khác khi mã ô bị gõ sai
      var wrong = [[gone, gs], [keep, ks]].find(function (x) {
        if (!x[1]) return false;
        var claimed = d.profiles.some(function (o) { return o !== keep && o !== gone && !o.mergedInto && o.slot === x[1].code; });
        return claimed || (x[1].soul !== NO_SOUL_YET && !sharesSoul(x[0].name, x[1].soul));
      });
      if (wrong) return fail('Ô ' + wrong[1].code + ' trên sơ đồ đang ghi hương linh "' + wrong[1].soul + '", chưa khớp với hồ sơ ' + wrong[0].id + '. Hãy sửa vị trí ô của hồ sơ này trước khi gộp.');
    }
    if (release) {
      var placed = function (s, c) { return KEEPING_STATES.indexOf(s.state) !== -1 || Boolean(c && c.nvVerified); };
      if (placed(gs, gc)) {
        return fail(placed(ks, kc)
          ? 'Hai hồ sơ đang lưu giữ tro cốt ở hai ô khác nhau (' + ks.code + ' và ' + gs.code + ') nên không thể gộp. Hãy kiểm tra thực tế và làm thủ tục di dời trước.'
          : 'Hồ sơ ' + gone.id + ' đã an vị tại ô ' + gs.code + '. Hãy chọn ' + gone.id + ' làm hồ sơ chính.');
      }
    }

    var links = profileLinks(gone, d), had = profileLinks(keep, d);   // had: đã thuộc hồ sơ chính từ trước, không tính là chuyển
    var isNew = function (kind) { return function (x) { return had[kind].indexOf(x) === -1; }; };
    // Ô từng có hợp đồng của người khác: chỉ chuyển bản ghi có nhắc đúng hương linh này
    var hadPrior = release && d.contracts.some(function (c) { return c !== gc && c.slot === oldCode && c.state !== 'Đã hủy giữ chỗ' && c.state !== LIQUIDATED; });
    var mine = function (x, text) { return !hadPrior || x.profileId || mentionsSoul(text, gone); };

    // 1. Bổ sung trường đang trống ở hồ sơ chính
    var filled = [], conflicts = [];
    var sameSouls = soulKeys(gone.name).length === soulKeys(keep.name).length;
    var sameRep = isBlankField(keep.rep) || personKey(keep.rep) === personKey(gone.rep);
    MERGE_FIELDS.forEach(function (f) {
      var a = keep[f.key], b = gone[f.key];
      if (isBlankField(b) || String(a) === String(b)) return;
      if (f.key === 'phone' && phoneKey(a) === phoneKey(b)) return;
      if (f.key === 'rep' && personKey(a) === personKey(b)) return;
      if (!isBlankField(a)) { conflicts.push(f.label); return; }
      // CCCD, SĐT... chỉ có nghĩa khi cùng một người đại diện
      if (f.of === 'soul' ? !sameSouls : !sameRep) { conflicts.push(f.label); return; }
      keep[f.key] = b;
      filled.push(f.label);
    });
    keep.hasPhoto = Boolean(keep.hasPhoto || gone.hasPhoto);
    keep.members = Math.max(Number(keep.members) || 0, Number(gone.members) || 0);
    if (adopt) { keep.slot = oldCode; filled.push('Vị trí ô'); }

    // 2. Chuyển liên kết tại chỗ, không tạo bản ghi mới
    var newCode = keep.slot;
    var moveList = function (list, textOf) {
      return list.filter(function (x) { return mine(x, textOf(x)); }).map(function (x) {
        x.profileId = keep.id;
        if (release && x.slot === oldCode) x.slot = newCode;
        return x;
      });
    };
    var moved = {
      orders: moveList(links.orders, function (x) { return x.soul; }).filter(isNew('orders')).length,
      photoLogs: moveList(links.photoLogs, function (x) { return x.note; }).filter(isNew('photoLogs')).length,
      lunarEvents: moveList(links.lunarEvents, function (x) { return x.title + ' ' + x.desc; }).map(function (ev) {
        if (release) ['title', 'desc'].forEach(function (k) { ev[k] = String(ev[k] || '').split(oldCode).join(newCode); });
        return ev;
      }).filter(isNew('lunarEvents')).length,
      contracts: 0
    };
    links.contracts.forEach(function (c) {
      if (hadPrior && c !== gc && !sharesSoul(c.soul, gone.name)) return;
      c.profileId = keep.id;
      if (isNew('contracts')(c)) moved.contracts++;
      if (!release || c.slot !== oldCode) return;
      c.mergedFromSlot = oldCode;
      c.slot = newCode;
      if (c !== gc) return;
      c.mergedPrevState = c.state;
      c.state = MERGED;
      // Xếp cuối để tra theo ô luôn gặp hợp đồng chính trước
      d.contracts.splice(d.contracts.indexOf(c), 1);
      d.contracts.push(c);
    });

    // 3. Trả ô giữ chỗ trùng; không đụng tới ô (và slot.souls) của hồ sơ chính
    var openTx = [], droppedTx = [], droppedTasks = [];
    if (release) {
      Object.assign(gs, { state: 'Trống', soul: '', dharma: '', rep: '', souls: [] });
      if (gc) d.transactions = d.transactions.filter(function (t) {
        if (t.order !== gc.id) return true;
        var nothing = t.status === 'Chờ thanh toán' && !Number(t.actual);
        (nothing ? droppedTx : openTx).push(t.id);
        return !nothing;
      });
      d.tasks = d.tasks.filter(function (t) {
        if (t.slot !== oldCode || t.status === 'Hoàn thành') return true;
        if (t.type === 'Lễ an vị') { droppedTasks.push(t.id); return false; }
        if (t.ref === oldCode) t.ref = newCode;
        t.slot = newCode;
        return true;
      });
    }

    // 4. Trạng thái hồ sơ chính theo đúng ô đang giữ; hồ sơ phụ giữ lại để truy vết
    var fs = held(keep);
    if (fs) keep.state = KEEPING_STATES.indexOf(fs.state) !== -1 ? 'Đang hoạt động' : (fs.state === 'Chờ an vị' ? 'Chờ kích hoạt' : 'Chờ thanh toán');
    keep.mergedFrom = (keep.mergedFrom || []).concat(gone.id);
    gone.mergedPrevState = gone.state;
    gone.mergedFromSlot = oldCode;
    gone.mergedInto = keep.id;
    gone.mergedAt = getTodayVi();
    gone.mergedReason = String(reason || '').trim();
    gone.state = MERGED;
    gone.slot = MERGED;
    return {
      ok: true, profile: clone(keep), moved: moved, filled: filled, conflicts: conflicts,
      releasedSlot: release ? oldCode : '', droppedTx: droppedTx, openTx: openTx, droppedTasks: droppedTasks
    };
  }

  function mergeProfiles(keepId, mergeId, reason) {
    return mutate(function (d) { return applyMerge(d, keepId, mergeId, reason); });
  }
  // Chạy thử trên bản đọc tạm, không ghi xuống kho
  function previewMergeProfiles(keepId, mergeId) {
    persist();
    return applyMerge(ensure().data, keepId, mergeId, '');
  }

  // ==================== HỘP THÔNG TIN CÁ NHÂN (dùng chung 4 kênh) ====================
  // opts: { rows: [{ label, value }], hint, onSaved(res), onPassword(), host }
  // host: khung điện thoại chứa hộp. Trang truyền host phải có sẵn CSS .frame-modal và .frame-sheet;
  // không truyền thì hộp mở giữa trang như bình thường.
  function openProfileModal(opts) {
    var doc = global.document;
    var sess = getSession();
    if (!sess || doc.getElementById('alsProfileModal')) return;
    opts = opts || {};
    var acc = getCurrentAccount();
    var opener = doc.activeElement;
    var escH = function (v) {
      return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };
    var inputCls = 'w-full h-10 px-3 rounded-xl bg-wood-50 border border-[#E2D9CC] text-sm text-wood-900 focus:outline-none focus:border-gold-500 focus:bg-white';
    var field = function (id, label, type, value, ac) {
      return '<div><label for="' + id + '" class="block font-semibold text-wood-900 mb-1">' + label + '</label>' +
        '<input id="' + id + '" type="' + type + '" value="' + escH(value) + '" autocomplete="' + ac + '" required aria-describedby="' + id + 'Err" class="' + inputCls + '" />' +
        '<p id="' + id + 'Err" class="hidden mt-1 text-[11px] font-medium text-rose-700"></p></div>';
    };
    var row = function (r) {
      return '<div class="flex items-start justify-between gap-3 py-2"><dt class="text-wood-700 shrink-0">' + escH(r.label) + '</dt><dd class="font-semibold text-wood-900 text-right min-w-0 break-words">' + escH(r.value) + '</dd></div>';
    };
    var msg = function (id) { return '<p id="' + id + '" role="status" class="hidden rounded-xl border px-3 py-2 font-medium"></p>'; };

    var host = opts.host || null;
    // Trong khung điện thoại, hai nút lưu nằm ở thanh cố định dưới đáy thay vì cuối từng form
    var submitBtn = function (formId, label, cls) {
      return '<button type="submit" form="' + formId + '" class="w-full py-2.5 rounded-xl font-bold ' + cls + '">' + label + '</button>';
    };
    var saveBtn = submitBtn('alsProfileForm', 'Lưu thông tin', 'bg-gold-500 hover:bg-gold-600 text-wood-950');
    var passBtn = submitBtn('alsPassForm', 'Đổi mật khẩu', 'bg-wood-900 hover:bg-wood-800 text-gold-400');

    var box = doc.createElement('div');
    box.id = 'alsProfileModal';
    box.className = host ? 'frame-modal bg-wood-950/60 flex items-end justify-center' : 'fixed inset-0 z-[70] bg-wood-950/60 flex items-center justify-center p-3';
    box.innerHTML =
      '<div role="dialog" aria-modal="true" aria-labelledby="alsProfileTitle" class="' + (host ? 'frame-sheet border-t' : 'border rounded-2xl w-full max-w-md max-h-[90vh]') + ' bg-white border-[#EAE2D6] shadow-2xl flex flex-col overflow-hidden text-xs text-wood-900">' +
        '<div class="px-5 py-3.5 border-b border-[#EAE2D6] flex items-center justify-between gap-2 shrink-0"><h3 id="alsProfileTitle" class="text-sm font-extrabold">Thông tin cá nhân</h3>' +
          '<button type="button" data-als-close aria-label="Đóng" class="w-9 h-9 -mr-2 rounded-lg hover:bg-wood-50 text-wood-700 text-lg font-bold">&times;</button></div>' +
        '<div class="p-5 space-y-5 flex-1 min-h-0 overflow-y-auto overscroll-contain">' +
          '<dl class="divide-y divide-[#EAE2D6]" id="alsProfileRows"></dl>' +
          (acc
            ? '<form id="alsProfileForm" novalidate class="space-y-3 border-t border-[#EAE2D6] pt-4"><h4 class="text-sm font-bold">Sửa họ tên, số điện thoại</h4>' +
                field('alsPfName', 'Họ tên', 'text', acc.name, 'name') + field('alsPfPhone', 'Số điện thoại (dùng để đăng nhập)', 'tel', acc.phone, 'tel') +
                (opts.hint ? '<p class="text-[11px] text-wood-700 leading-relaxed">' + escH(opts.hint) + '</p>' : '') + msg('alsPfMsg') +
                (host ? '' : saveBtn) + '</form>' +
              '<form id="alsPassForm" novalidate class="space-y-3 border-t border-[#EAE2D6] pt-4"><h4 class="text-sm font-bold">Đổi mật khẩu</h4>' +
                field('alsPwOld', 'Mật khẩu hiện tại', 'password', '', 'current-password') + field('alsPwNew', 'Mật khẩu mới (ít nhất 4 ký tự)', 'password', '', 'new-password') +
                field('alsPwAgain', 'Nhập lại mật khẩu mới', 'password', '', 'new-password') + msg('alsPwMsg') +
                (host ? '' : passBtn) + '</form>'
            : '<p class="rounded-xl bg-amber-50 border border-amber-300 text-amber-950 px-3 py-2.5 leading-relaxed">Phiên này chỉ dùng số điện thoại, chưa có tài khoản An Lạc Số nên chưa sửa được thông tin và mật khẩu. <a href="auth.html#register" class="font-bold underline">Đăng ký tài khoản</a></p>') +
        '</div>' +
        (host && acc ? '<div class="p-3 border-t border-[#EAE2D6] grid grid-cols-2 gap-2 shrink-0">' + saveBtn + passBtn + '</div>' : '') +
      '</div>';
    (host || doc.body).appendChild(box);

    var $ = function (id) { return doc.getElementById(id); };
    function drawRows() {
      var now = getSession() || sess;
      $('alsProfileRows').innerHTML = [{ label: 'Họ tên', value: now.name }, { label: 'Số điện thoại', value: now.phone || (acc && acc.phone) || 'Chưa có' }, { label: 'Vai trò', value: now.role }]
        .concat(opts.rows || []).map(row).join('');
    }
    function say(id, text, ok) {
      $(id).className = 'rounded-xl border px-3 py-2 font-medium ' + (ok ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200');
      $(id).textContent = text;
      $(id).scrollIntoView({ block: 'nearest' });
    }
    // Lỗi hiện ngay dưới ô nhập, thay cho bong bóng mặc định của trình duyệt
    function fieldError(id, text) {
      $(id + 'Err').textContent = text;
      $(id + 'Err').classList.toggle('hidden', !text);
      $(id).style.borderColor = text ? '#BE123C' : '';
      if (text) $(id).setAttribute('aria-invalid', 'true'); else $(id).removeAttribute('aria-invalid');
    }
    // errors: { idÔNhập: 'nội dung lỗi' }; trả về true nếu có lỗi và đưa con trỏ tới ô lỗi đầu tiên
    function showFieldErrors(form, msgId, errors) {
      $(msgId).className = 'hidden';
      var bad = null;
      form.querySelectorAll('input').forEach(function (n) {
        fieldError(n.id, errors[n.id] || '');
        if (errors[n.id] && !bad) bad = n;
      });
      if (!bad) return false;
      bad.focus({ preventScroll: true });
      bad.parentNode.scrollIntoView({ block: 'nearest' });   // cuộn cả nhãn, ô và dòng lỗi vào tầm nhìn
      return true;
    }
    function close() {
      doc.removeEventListener('keydown', onKey, true);
      box.remove();
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var items = box.querySelectorAll('button, input, a[href]');
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    // Phiên có thể đã đổi ở tab khác trong lúc hộp đang mở
    function sameAccount(msgId) {
      var now = getCurrentAccount();
      if (now && now.id === acc.id) return true;
      say(msgId, 'Phiên đăng nhập đã thay đổi. Vui lòng đóng và mở lại mục này.', false);
      return false;
    }
    doc.addEventListener('keydown', onKey, true);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-als-close]')) close(); });
    drawRows();
    box.querySelector('[data-als-close]').focus();
    if (!acc) return;

    box.addEventListener('input', function (e) { if (e.target.id && $(e.target.id + 'Err')) fieldError(e.target.id, ''); });
    $('alsProfileForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = {};
      if (!$('alsPfName').value.trim()) errs.alsPfName = 'Vui lòng nhập họ tên.';
      if (!$('alsPfPhone').value.trim()) errs.alsPfPhone = 'Vui lòng nhập số điện thoại.';
      if (showFieldErrors(e.target, 'alsPfMsg', errs)) return;
      if (!sameAccount('alsPfMsg')) return;
      var res = updateCurrentAccountProfile({ name: $('alsPfName').value, phone: $('alsPfPhone').value });
      if (!res.ok) {
        if (res.error.indexOf('Họ tên') === 0) errs.alsPfName = res.error;
        else if (res.error.indexOf('Số điện thoại') === 0) errs.alsPfPhone = res.error;
        if (!showFieldErrors(e.target, 'alsPfMsg', errs)) say('alsPfMsg', res.error, false);
        return;
      }
      $('alsPfName').value = res.account.name;
      $('alsPfPhone').value = res.account.phone;
      var any = res.changed.name || res.changed.phone;
      if (any && opts.onSaved) opts.onSaved(res);
      drawRows();
      say('alsPfMsg', any ? 'Đã lưu thông tin.' + (res.changed.phone ? ' Lần sau đăng nhập bằng số ' + res.account.phone + '.' : '') : 'Thông tin không có gì thay đổi.', true);
    });
    $('alsPassForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var oldPw = $('alsPwOld').value, newPw = $('alsPwNew').value, again = $('alsPwAgain').value, errs = {};
      if (!oldPw) errs.alsPwOld = 'Vui lòng nhập mật khẩu hiện tại.';
      if (!newPw) errs.alsPwNew = 'Vui lòng nhập mật khẩu mới.';
      else if (newPw.trim().length < 4) errs.alsPwNew = 'Mật khẩu mới cần ít nhất 4 ký tự.';
      if (!again) errs.alsPwAgain = 'Vui lòng nhập lại mật khẩu mới.';
      else if (newPw !== again) errs.alsPwAgain = 'Mật khẩu nhập lại không khớp.';
      if (showFieldErrors(e.target, 'alsPwMsg', errs)) return;
      if (!sameAccount('alsPwMsg')) return;
      var res = changeCurrentAccountPassword(oldPw, newPw);
      if (!res.ok) {
        if (res.error.indexOf('Mật khẩu hiện tại') === 0) errs.alsPwOld = res.error;
        else if (res.error.indexOf('Mật khẩu mới') === 0) errs.alsPwNew = res.error;
        if (!showFieldErrors(e.target, 'alsPwMsg', errs)) say('alsPwMsg', res.error, false);
        return;
      }
      e.target.reset();
      if (opts.onPassword) opts.onPassword();
      say('alsPwMsg', 'Đã đổi mật khẩu. Lần đăng nhập sau dùng mật khẩu mới.', true);
    });
  }

  global.ALSStore = {
    KEY: KEY,
    SESSION_KEY: SESSION_KEY,
    ACCOUNTS_KEY: ACCOUNTS_KEY,
    seed: SEED,
    demoAccounts: liveDemoAccounts,
    getTodayVi: getTodayVi,
    listSessions: listSessions,
    fillSessionSelect: fillSessionSelect,
    parseViDate: parseViDate,
    solarToLunar: solarToLunar,
    lunarToSolar: lunarToSolar,
    lunarLabel: lunarLabel,
    bindLunarFill: bindLunarFill,
    lunarYearName: lunarYearName,
    memorialMilestones: memorialMilestones,
    isTxOpen: isTxOpen,
    isOrderPaid: isOrderPaid,
    listReceivables: listReceivables,
    reconcileTransaction: reconcileTransaction,
    createCounterRenewal: createCounterRenewal,
    createCounterOrder: createCounterOrder,
    canRenewContract: canRenewContract,
    listExpiring: listExpiring,
    getHoldPolicy: getHoldPolicy,
    getHoldInfo: getHoldInfo,
    previewCancelHold: previewCancelHold,
    cancelHold: cancelHold,
    getMainProfile: getMainProfile,
    approveLinkRequest: approveLinkRequest,
    isMyRequest: isMyRequest,
    LINK_TERM: LINK_TERM,
    previewRelocation: previewRelocation,
    relocateProfile: relocateProfile,
    isDemoFamily: isDemoFamily,
    demoFamilySlot: demoFamilySlot,
    getProfileContract: getProfileContract,
    ownerKey: ownerKey,
    syncPendingVerify: syncPendingVerify,
    CARE_SERVICE: CARE_SERVICE,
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
    getAccount: getAccount,
    getCurrentAccount: getCurrentAccount,
    startDemoSession: startDemoSession,
    updateCurrentAccountProfile: updateCurrentAccountProfile,
    changeCurrentAccountPassword: changeCurrentAccountPassword,
    openProfileModal: openProfileModal,
    ensureTaskChecklist: ensureTaskChecklist,
    getChecklistTemplate: function (type) { return buildTaskChecklist(type); },
    assignTask: assignTask,
    isTaskFinished: isTaskFinished,
    registerSlotHold: registerSlotHold,
    DEMO_DATE: DEMO_DATE,
    TOWERS: TOWERS,
    MAINTENANCE: MAINTENANCE,
    getSiteConfig: getSiteConfig,
    dueForTerm: dueForTerm,
    getRenewPackage: getRenewPackage,
    priceForTerm: priceForTerm,
    renewDue: renewDue,
    transferContent: transferContent,
    findSlot: findSlot,
    listSlots: listSlots,
    slotStats: slotStats,
    slotGroupState: slotGroupState,
    roomType: roomType,
    roomLabel: roomLabel,
    isSlotFree: isSlotFree,
    materializeSlot: materializeSlot,
    addSlotGroup: addSlotGroup,
    updateSlotGroup: updateSlotGroup,
    removeSlotGroup: removeSlotGroup,
    updateSlot: updateSlot,
    removeSlot: removeSlot,
    resolveProfile: resolveProfile,
    getProfileLinks: profileLinks,
    getFamilyProfiles: getFamilyProfiles,
    getContractPayment: getContractPayment,
    getRelicProcess: buildRelicProcess,
    getRelicProcessSteps: getRelicProcessSteps,
    sharesSoul: sharesSoul,
    phoneKey: phoneKey,
    mergeProfiles: mergeProfiles,
    previewMergeProfiles: previewMergeProfiles
  };
})(window);