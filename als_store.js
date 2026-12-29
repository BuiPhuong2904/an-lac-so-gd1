/* =============================================================================
   ALSStore - kho dữ liệu demo dùng chung (localStorage) cho wireframes An Lạc Số GĐ 1
   Key: ALS_DEMO_STATE_V1
   API: attach(name, arr) - persist() - reload() - onChange(cb) - reset() - get(name)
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
    { id: 'banhotu', phone: '0900000003', pass: '123456', name: 'Cư sĩ Phúc Thành', role: 'Ban hộ tự', group: 'internal', target: '01_web_admin.html', desc: 'Ghi sổ tro cốt & theo dõi cảnh báo' },
    { id: 'thuquy', phone: '0900000004', pass: '123456', name: 'Cô Diệu Hoa', role: 'Thủ quỹ', group: 'internal', target: '01_web_admin.html', desc: 'Đối soát VietQR, thu tiền mặt & Sổ công đức' },
    { id: 'nguoidaidien', phone: '0900000005', pass: '123456', name: 'Chị Nguyễn Thị Lan', role: 'Người đại diện', group: 'family', target: 'portal_gia_dinh.html', desc: 'Chủ hồ sơ ô BA-T1-P1-A02 (Hương linh Minh Tâm)' },
    { id: 'thanhvien', phone: '0900000006', pass: '123456', name: 'Anh Nguyễn Minh Quân', role: 'Thành viên gia đình', group: 'family', target: 'portal_gia_dinh.html', desc: 'Con trai - Xem lịch âm, đặt lễ & xem camera' },
    { id: 'nentang', phone: '0900000009', pass: '123456', name: 'Quản trị An Lạc Số', role: 'Quản trị nền tảng', group: 'platform', target: '05_super_admin.html', desc: 'Danh sách chùa, gói phân hệ & số liệu tổng hợp; không xem hồ sơ gia đình' },
    { id: 'nhanvien', phone: '0900000007', pass: '123456', name: 'Chú tiểu Minh Đức', role: 'Nhân viên hiện trường', group: 'staff', target: '03_nhan_vien_hien_truong.html', desc: 'Nhận việc, quét mã QR tại ô & chụp ảnh trực tiếp', shift: 'Ca ngày - 07:00 - 17:00', area: 'Tháp Bảo Ân & Tháp Từ Bi' }
  ];
  // Tài khoản nội bộ có sẵn nhưng không nằm trong danh sách tài khoản mẫu ở trang đăng nhập
  var EXTRA_ACCOUNTS = [
    { id: 'nhanvien2', phone: '0900000008', pass: '123456', name: 'Cô Tâm Hạnh', role: 'Nhân viên hiện trường', group: 'staff', target: '03_nhan_vien_hien_truong.html', desc: 'Chuẩn bị mâm lễ & chăm sóc ô', shift: 'Ca ngày - 07:00 - 17:00', area: 'Tháp Bảo Ân - Khu bếp lễ' }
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
    ],
    // Việc tự tạo sau khi Trụ trì duyệt an vị ngoại lệ, không giao tay từ màn Giao việc
    'Quét bổ sung mã QR': [
      { key: 'stick', label: 'Dán mã QR in lại tại đúng ô' },
      { key: 'qr', label: 'Quét đúng mã QR tại ô', auto: 'qr' },
      { key: 'photo', label: 'Chụp ảnh mã QR đã dán', auto: 'photo' }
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

  // Các mốc lễ của một hương linh, tính theo quy ước ở Cấu hình vận hành (ops):
  // firstDay: ngày mất là ngày thứ 1 (100 ngày = ngày mất + 99) hay đếm từ hôm sau; leapRule: mất tháng nhuận giỗ tháng nào; day30: ngày 30 rơi vào tháng thiếu.
  // Hồ sơ ô đôi: soul2 giữ ngày mất, tuổi của người thứ hai (tên và pháp danh thứ hai nằm sau dấu &)
  function profileSouls(p) {
    var names = String((p && p.name) || '').split(/\s*&\s*/), dh = String((p && p.dharma) || '').split(/\s*&\s*/), s2 = p && p.soul2;
    return names.map(function (n, i) {
      var src = i ? s2 : p;
      return { name: n, dharma: dh[i] || '-', solar: (src && src.solar) || 'Chưa cập nhật', lunar: (src && src.lunar) || 'Chưa cập nhật', age: Number(src && src.age) || 0 };
    });
  }
  // Ngày mất dạng ngày/tháng/năm, dù ô nhập trả về 2026-12-20
  function normDeathDate(v) { var x = readFullDate(v); return x ? pad2(x.d) + '/' + pad2(x.m) + '/' + x.y : String(v || '').trim(); }
  function memorialMilestones(profile, today, ops) {
    ops = ops || getOpsConfig();
    var list = profile && profile.soul2 ? profileSouls(profile) : [];
    if (list.length < 2) return soulMilestones(profile, today, ops);
    var out = [];
    list.forEach(function (x, i) {
      soulMilestones(x, today, ops).forEach(function (m) { if (i) m.key += '-' + (i + 1); m.who = x.name; m.whoDharma = x.dharma; out.push(m); });
    });
    return out.sort(function (a, b) { return a.past !== b.past ? (a.past ? 1 : -1) : (a.past ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft); });
  }
  function soulMilestones(profile, today, ops) {
    var now = readFullDate(today || getTodayVi()), p = profile || {}, death = readFullDate(p.solar), out = [], on = function (k) { return ops.marks.indexOf(k) !== -1; };
    var dl = death ? solarToLunar(p.solar) : null, txt = String(p.lunar || '').match(/^\s*(\d{1,2})\/(\d{1,2})(?!\d|\/)/), shift = ops.firstDay === 'next' ? 1 : 0;
    if (!dl && txt && Number(txt[1]) >= 1 && Number(txt[1]) <= 30 && Number(txt[2]) >= 1 && Number(txt[2]) <= 12) dl = { day: Number(txt[1]), month: Number(txt[2]), year: null, leap: /nhuận/.test(p.lunar) && !/lùi/.test(p.lunar) };
    var add = function (key, title, solar, note) {
      var left = readFullDate(solar).jd - now.jd;
      out.push({ key: key, title: title, solar: solar, lunar: lunarLabel(solar) + ' ÂL', daysLeft: left, past: left < 0, note: note || '' });
    };
    // Đổi ngày giỗ âm của một năm ra ngày dương, kèm ghi chú khi phải áp quy ước
    var anni = function (month, year) {
      var leap = dl.leap && ops.leapRule === 'leap' ? lunarToSolar(dl.day, month, year, true) : '', solar = leap || lunarToSolar(dl.day, month, year), note = [];
      if (dl.leap) note.push(leap ? 'Giỗ đúng tháng nhuận' : 'Mất tháng nhuận, giỗ vào tháng thường cùng số');
      if (dl.day === 30 && solarToLunar(solar).day === 29) { note.push(ops.day30 === 'next' ? 'Tháng thiếu, chuyển sang mùng 1' : 'Tháng thiếu, lùi về ngày 29'); if (ops.day30 === 'next') solar = addDays(solar, 1); }
      return { solar: solar, note: note.join(' - ') };
    };
    if (death) {
      if (on('d3')) add('d3', 'Cúng 3 ngày (Mở cửa mả)', addDays(p.solar, 2 + shift));
      // Các tuần thất đã qua không liệt kê, tránh làm dài danh sách của hồ sơ cũ
      if (on('that')) for (var w = 1; w <= 6; w++) { var ws = addDays(p.solar, w * 7 - 1 + shift); if (readFullDate(ws).jd >= now.jd) add('t' + w, 'Tuần thất thứ ' + w, ws); }
      add('d49', 'Lễ 49 ngày (Chung thất)', addDays(p.solar, 48 + shift));
      if (on('d100')) add('d100', 'Lễ 100 ngày (Tốt khốc)', addDays(p.solar, 99 + shift));
    }
    if (dl) {
      var y = solarToLunar(pad2(now.d) + '/' + pad2(now.m) + '/' + now.y).year;
      if (dl.year !== null && y <= dl.year) y = dl.year + 1;
      var hit = anni(dl.month, y);
      if (readFullDate(hit.solar).jd < now.jd) hit = anni(dl.month, ++y);
      var nth = dl.year === null ? 0 : y - dl.year;
      add('gio', nth === 1 ? 'Giỗ đầu (Tiểu tường)' : (nth === 2 ? 'Giỗ hết (Đại tường)' : 'Giỗ hằng năm'), hit.solar, hit.note);
      if (on('mantang') && dl.year !== null) {
        var mt = dl.month - 1 + Number(ops.mourningMonths), end = anni(mt % 12 + 1, dl.year + Math.floor(mt / 12));
        add('mantang', 'Mãn tang (' + ops.mourningMonths + ' tháng)', end.solar, end.note);
      }
    }
    return out.filter(function (m) { return !m.past || m.key !== 'd3'; });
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
  var SEED_TOWERS = [{ code: 'BA', name: 'Tháp Bảo Ân', closed: false }, { code: 'TB', name: 'Tháp Từ Bi', closed: false }];
  var CLOSED_TOWERS = {};
  // TOWERS và CLOSED_TOWERS luôn theo danh sách tháp chùa đã khai; giữ nguyên đối tượng để nơi đang tham chiếu thấy ngay
  function syncTowers(list) {
    Object.keys(TOWERS).forEach(function (k) { delete TOWERS[k]; });
    Object.keys(CLOSED_TOWERS).forEach(function (k) { delete CLOSED_TOWERS[k]; });
    list.forEach(function (t) { TOWERS[t.code] = t.name; if (t.closed) CLOSED_TOWERS[t.code] = true; });
  }
  // Tháp ngừng dùng: ô trống không nhận thêm
  function applyTowerState(s) {
    if (s && CLOSED_TOWERS[s.tower] && s.state === 'Trống') s.state = MAINTENANCE;
    return s;
  }
  var MAINTENANCE = 'Bảo trì';
  // Ô đang giữ cho việc đổi ô: ô mới chờ gia đình đồng ý, hoặc ô cũ chờ an vị xong ở ô mới.
  // moveRef là mã yêu cầu (ô mới) hoặc mã hợp đồng (ô cũ).
  var MOVING = 'Đang chuyển';
  var MOVE_SLOT = 'Đổi ô trong chùa', MOVE_LEAVE = 'Chuyển khỏi chùa', DATA_REQUEST = 'Dữ liệu cá nhân', ADD_SOUL = 'Gửi thêm hương linh';
  var MOVE_SLOT_REASONS = ['Muốn ô ở tầng thấp, dễ thắp hương', 'Muốn gần người thân đã an vị', 'Đổi sang ô đôi', 'Ô hiện tại hư hỏng hoặc ẩm', 'Lý do khác'];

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
    Object.keys(FLOOR_USE).forEach(function (tower) {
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

  // ==================== NGÀY CỦA DỮ LIỆU MẪU ====================
  // Tính theo ngày mở demo để hợp đồng, khóa lễ, đơn lễ không bị cũ. dayAt(-1) là hôm qua, dayAt(1) là ngày mai.
  function dayAt(n) { return addDays(DEMO_DATE, n); }
  function stampAt(n, hm) { return hm + ' ' + dayAt(n); }
  function addYears(v, n) { var p = v.split('/'), x = p[0] + '/' + p[1] + '/' + (Number(p[2]) + n); return readFullDate(x) ? x : '28/02/' + (Number(p[2]) + n); }
  function withLunar(v) { return v + ' (' + lunarLabel(v) + ' ÂL)'; }
  function withLunarDash(v) { return v + ' - ' + lunarLabel(v) + ' ÂL'; }
  function monthNameVi(m) { return m === 1 ? 'Giêng' : (m === 12 ? 'Chạp' : String(m)); }
  // Ngày Rằm gần nhất, tính từ hôm nay cộng from ngày (step = -1 là lùi về trước)
  function fullMoonFrom(from, step) {
    for (var i = 0, v; i < 32; i++) { v = dayAt(from + i * step); if (solarToLunar(v).day === 15) return { date: v, name: 'Rằm tháng ' + monthNameVi(solarToLunar(v).month) }; }
  }
  function nextLunar(day, month) {
    var y = solarToLunar(DEMO_DATE).year, v = lunarToSolar(day, month, y);
    return readFullDate(v).jd > readFullDate(DEMO_DATE).jd ? v : lunarToSolar(day, month, y + 1);
  }
  var NEXT_RAM = fullMoonFrom(3, 1), LAST_RAM = fullMoonFrom(-5, -1);
  var NEXT_SUNDAY = dayAt(6 - readFullDate(DEMO_DATE).jd % 7 || 7), NEXT_CAU_AN = nextLunar(8, 1);
  var SES_RAM = 'Cầu siêu ' + NEXT_RAM.name, SES_SUNDAY = 'Tụng kinh chiều Chủ nhật', SES_DONE = 'Cầu siêu hồi hướng', SES_CAU_AN = 'Đại lễ Cầu an đầu năm';
  // Ngày hết hạn của ba hợp đồng mẫu đang nhắc hạn: còn 25 ngày, còn 22 ngày, quá hạn 51 ngày
  var DUE_AN = dayAt(25), DUE_LY = dayAt(22), DUE_LONG = dayAt(-51);
  // Quá hạn lâu: Phan Văn Tài quá 12 tháng chờ, Trịnh Văn Sáng đã ở khu thờ chung hơn 24 tháng
  var DUE_TAI = dayAt(-400), COMMON_SANG = dayAt(-745), DUE_SANG = dayAt(-1180);
  var DEATH_AN = '29/06/2021', DEATH_LY = '08/09/2021', DEATH_MUI = dayAt(-42), DEATH_HANH = dayAt(-48), DEATH_PHUC = dayAt(-20), DEATH_DUC = dayAt(-12);

  var SEED = {
    siteConfig: {
      name: 'VP Pagoda',
      tagline: 'An Lạc Số - Ký gửi & Cầu siêu',
      address: 'Số 128 Đường An Lạc, Phường An Lạc, TP. Hồ Chí Minh (Địa chỉ mẫu)',
      hotline: '028 3800 0000 (Mẫu)',
      openHours: '07:00 – 18:00',
      heroTitle: 'Gửi tro cốt, đặt lễ cầu siêu và chăm sóc hương khói - ngay trên điện thoại',
      heroDesc: 'Dù ở gần hay ở xa, gia đình vẫn dễ dàng xem sơ đồ tháp cốt, đăng ký khóa lễ cầu siêu, nhận nhắc ngày giỗ âm lịch qua Zalo và xem ảnh nhà chùa chăm sóc, thay hoa định kỳ.',
      bankName: 'Vietcombank',
      bankAccount: '0071 0000 00000 (TK Mẫu)',
      bankHolder: 'VP PAGODA (DEMO)',
      packages: [
        { name: 'Ký gửi 5 năm', term: '5 năm', price: 12000000, price2: 21000000, desc: 'Gồm Thẻ An Vị QR, lau dọn hương khói định kỳ và nhắc ngày giỗ âm lịch qua Zalo.' },
        { name: 'Ký gửi 10 năm', term: '10 năm', price: 20000000, price2: 35000000, desc: 'Giữ nguyên vị trí cố định, gửi ảnh chăm sóc thay hoa định kỳ về điện thoại gia đình.' },
        { name: 'Ký gửi dài hạn', term: '30 năm', price: 45000000, price2: 79000000, desc: 'Cho gia đình muốn gửi lâu dài. Hết 30 năm được gia hạn tiếp và giữ nguyên vị trí ô.' }
      ],
      // Ảnh nhà chùa tự tải lên: { vị trí: 'img:mã' }. Bỏ trống thì dùng ảnh mặc định. Tệp ảnh nằm ở ALSMedia, không nằm trong localStorage.
      images: {},
      // Chữ các phần trên trang chủ. Dùng được {tên chùa}, {ngân hàng}, {số tài khoản}, {chủ tài khoản} và **chữ đậm**
      texts: {
        benTitle: 'Web này giúp gia đình bạn làm gì?',
        benDesc: 'Mọi việc liên quan đến ký gửi tro cốt, cúng giỗ và thăm viếng tại {tên chùa} đều gói gọn trong một nơi dễ dùng.',
        ben0T: 'Không lo quên ngày giỗ',
        ben0D: 'Hệ thống tự tính sẵn ngày 49 ngày, 100 ngày, giỗ đầu và giỗ hằng năm (kể cả năm có tháng nhuận), rồi nhắn nhắc trước qua Zalo để cả nhà kịp chuẩn bị.',
        ben1T: 'Đặt lễ cầu siêu dù ở xa',
        ben1D: 'Con cháu đi làm xa hay ở nước ngoài vẫn đăng ký ghi sớ trực tuyến được. Có thể chọn dự trực tiếp hoặc ủy thác nhà chùa, xem trực tiếp khóa lễ và nhận ảnh mâm lễ.',
        ben2T: 'An tâm chốn an nghỉ',
        ben2D: 'Xem trực tiếp ô còn trống tại Tháp Bảo Ân & Tháp Từ Bi, có Thẻ An Vị QR định danh và nhận ảnh nhân viên nhà chùa lau dọn, thay hoa định kỳ ngay tại ô.',
        stepTitle: 'Sử dụng chỉ với 3 bước đơn giản',
        step0T: 'Chọn việc cần đăng ký',
        step0D: 'Chọn ô ký gửi còn trống trên sơ đồ bên dưới hoặc điền phiếu đăng ký khóa lễ cầu siêu trực tiếp ngay trên trang này.',
        step1T: 'Xác nhận & Cúng dường minh bạch',
        step1D: 'Đăng ký tùy tâm được xác nhận ngay không cần trả trước. Nếu ủy thác lễ phẩm hoặc ký gửi, chuyển khoản VietQR thẳng vào tài khoản {tên chùa}.',
        step2T: 'Theo dõi qua Zalo hoặc Web',
        step2D: 'Nhận Phiếu công đức điện tử, lịch nhắc giỗ tự động, xem camera khóa lễ và ảnh chăm sóc tại ô bất cứ lúc nào.',
        faqTitle: 'Câu hỏi gia đình thường hỏi'
      },
      faq: [
        { q: 'Chuyển khoản cúng dường hoặc ký gửi có đúng tài khoản của chùa không?', a: 'Đúng. Mọi mã VietQR trên hệ thống đều chuyển thẳng vào tài khoản đứng tên **{chủ tài khoản}** ({ngân hàng} - {số tài khoản}), không qua tài khoản cá nhân. Sau khi nhận được, hệ thống tự cấp Phiếu công đức điện tử cho gia đình.' },
        { q: 'Gia đình ở xa không tới chùa được thì đăng ký lễ có yên tâm không?', a: 'Gia đình chỉ cần chọn hình thức **Ủy thác cho Nhà chùa từ xa**. Đến giờ làm lễ, gia đình có thể mở Zalo Mini App xem trực tiếp khóa lễ tại Chánh điện và nhận ảnh chụp lễ phẩm thực tế từ nhân viên nhà chùa.' },
        { q: 'Chỉ nhớ ngày giỗ âm lịch (không nhớ ngày dương) có đăng ký được không?', a: 'Được. Khi tạo hồ sơ, gia đình chỉ cần đánh dấu **Chỉ nhớ giỗ âm**, hệ thống sẽ tự quy đổi ra ngày dương lịch mỗi năm (kể cả năm có tháng nhuận) để nhắc gia đình trước 7 ngày.' },
        { q: 'Thông tin cá nhân của người thân có bị lộ ra ngoài không?', a: 'Không. Trang chủ không cho tra cứu tên hương linh. Tên, vị trí ô, số điện thoại, CCCD và lịch sử công đức chỉ hiện cho gia đình sau khi đăng nhập.' },
        { q: 'Ô đôi tính tiền thế nào nếu mới gửi một người?', a: 'Tính theo ô, không theo số người. Gia đình trả giá ô đôi một lần, sau này gửi thêm người thứ hai **không thu thêm phí lưu giữ**.' },
        { q: 'Hết hạn mà gia đình chưa kịp gia hạn thì sao?', a: 'Nhà chùa nhắc nhiều lần và vẫn giữ nguyên ô ít nhất **12 tháng** sau ngày hết hạn. Hệ thống không tự di dời tro cốt. Gia đình nên khai thêm một người liên hệ thứ hai để nhà chùa dễ báo tin.' }
      ],
      // Khối tự do: { id, title, text, imgs: [mã ảnh], side: 'left'|'right', btn, url, place: 'top'|'benefits'|'slots'|'faq', on }
      blocks: []
    },
    // Bản nháp trang chủ: chỉ giữ các mục khác bản đang hiển thị. Tài khoản thụ hưởng không đi qua nháp.
    siteDraft: { changes: null, by: '', at: '', pubBy: '', pubAt: '' },

    // Chỉ lưu phần kết nối / đối soát. Ngân hàng, STK, chủ TK luôn nằm ở siteConfig (một nguồn duy nhất).
    bankConfig: {
      mode: 'Bán tự động qua biên lai',
      status: 'Chưa kiểm tra',
      lastCheckedAt: '',
      transferPrefix: 'ALS',
      webhookUrl: 'https://api.anlacso.example/webhook/bien-dong-so-du',
      note: 'Mẫu: ngân hàng gửi mã giao dịch, số tiền và nội dung chuyển khoản về hệ thống. Hệ thống khớp theo mã đơn trong nội dung chuyển khoản.'
    },

    cameras: [
      { id: 'CAM-01', name: 'Camera Chánh điện', zone: 'Chánh điện', streamUrl: 'https://camera.anlacso.example/chanh-dien/index.m3u8', access: 'Có đơn', retentionDays: 15, enabled: true, status: 'Trực tuyến' },
      { id: 'CAM-02', name: 'Camera Tháp Bảo Ân', zone: 'Tháp Bảo Ân - Tầng 1', streamUrl: 'rtsp://camera.anlacso.example:554/bao-an/tang-1', access: 'Nội bộ', retentionDays: 30, enabled: true, status: 'Trực tuyến' },
      { id: 'CAM-03', name: 'Camera Tháp Từ Bi', zone: 'Tháp Từ Bi - Tầng 1', streamUrl: 'rtsp://camera.anlacso.example:554/tu-bi/tang-1', access: 'Nội bộ', retentionDays: 30, enabled: true, status: 'Trực tuyến' }
    ],

    // Hạn giữ chỗ mặc định. 48 giờ là số tạm, chờ nhà chùa chốt (confirmed = true khi đã chốt)
    holdPolicy: { hours: 48, confirmed: false },
    // Hạn chốt tính bằng giờ trước giờ lễ. marks: các mốc tùy chọn đang bật. Đều là số tạm, chờ nhà chùa chốt.
    opsConfig: { autoRelease: false, cutoffSo: 2, cutoffTray: 24, firstDay: 'same', leapRule: 'normal', day30: 'back', marks: ['that', 'd100'], mourningMonths: 27, replyDays: 3, graceMonths: 12, commonMonths: 24, tempDays: 30, moveNoticeDays: 15 },

    // kind: session (theo khóa lễ) | care (tại ô, tên cố định vì sổ sách và giao việc dựa vào tên này)
    services: [
      { id: 'DV-01', kind: 'session', enabled: true, name: 'Cầu siêu chung', icon: 'flame', desc: 'Ghi tên hương linh vào Sớ của khóa lễ chung', fit: 'common', modes: ['free', 'suggest', 'fixed'], pricing: 'free', suggest: 500000, fixedAmount: 1200000, fixedLabel: 'Mâm lễ chay đầy đủ', tray: 'fixed', prayer: 'Cầu siêu độ hương linh vãng sinh Tịnh độ' },
      { id: 'DV-02', kind: 'session', enabled: true, name: 'Cúng tuần thất / 49 / 100 ngày', icon: 'calendar-days', desc: 'Tụng kinh, hồi hướng theo mốc sau ngày mất', fit: 'memorial', modes: ['free', 'suggest', 'fixed'], pricing: 'suggest', suggest: 800000, fixedAmount: 1200000, fixedLabel: 'Mâm lễ chay đầy đủ', tray: 'fixed', prayer: 'Cúng thất, hồi hướng công đức cho hương linh' },
      { id: 'DV-03', kind: 'session', enabled: true, name: 'Giỗ hằng năm', icon: 'flower-2', desc: 'Lễ giỗ theo ngày âm lịch của hương linh', fit: 'nograd', modes: ['free', 'suggest', 'fixed'], pricing: 'suggest', suggest: 500000, fixedAmount: 1200000, fixedLabel: 'Mâm lễ chay đầy đủ', tray: 'fixed', prayer: 'Tưởng nhớ ngày giỗ, cầu hương linh siêu sinh Tịnh độ' },
      { id: 'DV-04', kind: 'session', enabled: true, name: 'Mâm lễ chay', icon: 'utensils', desc: 'Nhà chùa chuẩn bị mâm chay cúng trong khóa lễ', fit: 'nograd', modes: ['suggest', 'fixed'], pricing: 'fixed', suggest: 500000, fixedAmount: 1200000, fixedLabel: 'Mâm lễ chay đầy đủ', tray: 'always', prayer: 'Dâng mâm lễ chay, hồi hướng cho hương linh' },
      { id: 'DV-05', kind: 'care', enabled: true, name: CARE_SERVICE, icon: 'sprout', desc: 'Lau dọn, thay hoa tại ô và gửi ảnh cho gia đình', fit: 'all', modes: ['free', 'suggest', 'fixed'], pricing: 'fixed', suggest: 300000, fixedAmount: 800000, fixedLabel: 'Gói chăm sóc định kỳ', tray: 'none', prayer: 'Lau dọn, thay hoa tại ô' }
    ],

    // Sổ nhận, trả tro cốt. Không lưu số CCCD, chỉ ghi đã đối chiếu giấy tờ.
    relicLedger: [
      { no: 'SNT-2026-002', kind: 'Nhận vào', date: dayAt(-2), time: '08:40', soul: 'Lê Thị Cúc (Diệu Liên)', slot: 'BA-T1-P1-A01', contractId: 'ALS-HD-2026-017', profileId: 'HL-08', person: 'Lê Văn Hùng', relation: 'Con trai', phone: '0900 000 018', idChecked: true, condition: 'Hũ sứ trắng, gia đình thờ tại nhà rồi đưa về chùa', items: 'Di ảnh 20 x 25', staff: 'Chú tiểu Minh Đức', note: '', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-2026-001', kind: 'Nhận vào', date: '10/01/2026', time: '09:20', soul: 'Hoàng Văn Sơn (Thiện Đức)', slot: 'BA-T2-P1-B02', contractId: 'ALS-HD-2026-002', profileId: 'HL-09', person: 'Hoàng Minh', relation: 'Con trai', phone: '0900 000 019', idChecked: true, condition: 'Hũ đá trắng còn nguyên niêm phong', items: '', staff: 'Cô Tâm Hạnh', note: 'Ô đôi, gia đình đã đưa thêm hương linh Hoàng Thị Lan', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-2022-002', kind: 'Nhận vào', date: addYears(DUE_AN, -5), time: '09:00', soul: 'Nguyễn Văn An (Minh Tâm)', slot: 'BA-T1-P1-A02', contractId: 'ALS-HD-2022-011', profileId: 'HL-01', person: 'Nguyễn Thị Lan', relation: 'Con gái', phone: '0900 000 005', idChecked: true, condition: 'Hũ sứ trắng còn nguyên niêm phong', items: 'Di ảnh 20 x 25', staff: 'Chú tiểu Minh Đức', note: '', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-2022-001', kind: 'Nhận vào', date: addYears(DUE_LY, -5), time: '14:30', soul: 'Đặng Thị Lý (Chân Như)', slot: 'TB-T1-P1-C04', contractId: 'ALS-HD-2022-007', profileId: 'HL-07', person: 'Đặng Quang', relation: 'Con trai', phone: '0900 000 017', idChecked: true, condition: 'Hũ đá xanh, nắp kín', items: '', staff: 'Cô Tâm Hạnh', note: '', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-2021-001', kind: 'Nhận vào', date: addYears(DUE_LONG, -5), time: '08:30', soul: 'Đỗ Văn Long (Tịnh Hải)', slot: 'BA-T2-P1-B01', contractId: 'ALS-HD-2021-004', profileId: 'HL-03', person: 'Đỗ Thị Nga', relation: 'Con gái', phone: '0900 000 013', idChecked: true, condition: 'Hũ sứ nâu, quai có vết nứt cũ', items: '', staff: 'Chú tiểu Minh Đức', note: 'Gia đình đã biết vết nứt trước khi gửi', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-2023-001', kind: 'Nhận vào', date: '10/06/2023', time: '10:00', soul: 'Bùi Văn Hòa (Thiện Tâm) & Bùi Thị Sen (Diệu Ngọc)', slot: 'TB-T1-P1-C01', contractId: 'ALS-HD-2023-009', profileId: 'HL-06', person: 'Bùi Quốc Bảo', relation: 'Con trai', phone: '0900 000 016', idChecked: true, condition: 'Hai hũ sứ trắng còn nguyên niêm phong', items: 'Bài vị gỗ', staff: 'Cô Tâm Hạnh', note: '', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-2020-001', kind: 'Nhận vào', date: addYears(DUE_TAI, -5), time: '09:10', soul: 'Phan Văn Tài (Minh Đạt)', slot: 'TB-T2-P1-A01', contractId: 'ALS-HD-2020-003', profileId: 'HL-11', person: 'Phan Thị Hương', relation: 'Con gái', phone: '0900 000 021', idChecked: true, condition: 'Hũ sứ trắng còn nguyên niêm phong', items: '', staff: 'Cô Tâm Hạnh', note: '', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)' },
      { no: 'SNT-' + COMMON_SANG.slice(6) + '-009', kind: 'Chuyển khu thờ chung', date: COMMON_SANG, time: '09:30', soul: 'Trịnh Văn Sáng (Quảng Minh)', slot: 'TB-T2-P1-A02 → Khu thờ chung', contractId: 'ALS-HD-2018-001', profileId: 'HL-12', person: 'Trịnh Thị Thu', relation: '', phone: '0900 000 022', idChecked: false, condition: 'Hũ sứ nâu, nắp kín', items: 'Bài vị gỗ', staff: 'Cô Tâm Hạnh', note: 'Người chứng kiến: Cư sĩ Phúc Thành. Quá hạn, không liên hệ được gia đình', by: 'HT. Thích Tâm An (Trụ trì)' }
    ],
    stocktakes: [],

    familyContacts: [
      { key: 'sdt-0900000005', profileIds: ['HL-01'], name: 'Nguyễn Thị Lan', phone: '0900 000 005', phone2: '', email: '', address: 'Phường Bình Tân, TP. Hồ Chí Minh (Địa chỉ mẫu)', prefer: 'Buổi tối, sau 19:00', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', at: stampAt(-5, '08:40') }
    ],
    familyNotes: [
      { id: 'GC-1001', key: 'sdt-0900000013', profileIds: ['HL-03'], kind: 'Gọi điện', text: 'Số chính không liên lạc được, cần hỏi người thân số khác.', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', at: stampAt(-47, '15:45') }
    ],

    // general: dùng được cho thông báo chung. Nội dung mẫu do Zalo duyệt nên không sửa trong Web Admin.
    zaloTemplates: [
      { id: 'ZT-01', name: 'Nhắc khóa lễ đã đặt', status: 'Đã duyệt', body: 'Kính gửi {nguoi_nhan}, khóa lễ {le} diễn ra lúc {ngay}. Mời gia đình sắp xếp về chùa hoặc theo dõi từ xa.' },
      { id: 'ZT-02', name: 'Nhắc khoản chưa thanh toán', status: 'Đã duyệt', body: 'Kính gửi {nguoi_nhan}, khoản {ma} còn {so_tien} chưa thanh toán. Nếu gia đình đã chuyển khoản, xin bỏ qua tin này.' },
      { id: 'ZT-03', name: 'Nhắc mốc lễ của hương linh', status: 'Đã duyệt', body: 'Kính gửi {nguoi_nhan}, {le} của hương linh {huong_linh} vào ngày {ngay}. Gia đình có thể đặt lễ tại chùa.' },
      { id: 'ZT-04', name: 'Nhắc hạn lưu giữ', status: 'Đã duyệt', body: 'Kính gửi {nguoi_nhan}, ô {o} của hương linh {huong_linh} hết hạn lưu giữ ngày {ngay}. Mời gia đình liên hệ nhà chùa để gia hạn.' },
      { id: 'ZT-05', name: 'Thăm hỏi sau an vị', status: 'Chờ duyệt', body: 'Kính gửi {nguoi_nhan}, hương linh {huong_linh} đã an vị tại ô {o}. Gia đình cần hỗ trợ gì xin nhắn nhà chùa.' },
      { id: 'ZT-06', name: 'Thông báo từ nhà chùa', status: 'Đã duyệt', general: true, body: 'Kính gửi {nguoi_nhan}, nhà chùa có thông báo mới. Mời gia đình xem chi tiết trong mục Thông báo trên ứng dụng.' }
    ],
    customRules: [
      { id: 'CB-01', custom: true, enabled: false, name: 'Thăm hỏi sau an vị', trigger: 'anvi', days: 7, recipient: 'Người đại diện', channel: 'Thông báo ứng dụng', backup: 'SMS', template: '', content: 'Kính gửi {nguoi_nhan}, hương linh {huong_linh} đã an vị tại ô {o} từ ngày {ngay}. Gia đình cần hỗ trợ gì xin nhắn nhà chùa.', action: 'Xem hồ sơ', by: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', at: stampAt(-2, '09:00') }
    ],
    ruleRuns: {},
    broadcasts: [],

    slotLayout: SLOT_LAYOUT,
    dataFix: DATA_FIX,
    // Sự cố camera; mỗi camera chỉ có một sự cố đang mở
    cameraIncidents: [
      { id: 'SC-001', camId: 'CAM-01', camName: 'Camera Chánh điện', kind: 'Mất tín hiệu', openedAt: stampAt(-4, '08:05'), openedBy: 'Hệ thống', owner: 'ĐĐ. Thích Minh Tuệ', checks: { power: true, network: true, device: true }, backup: '', status: 'Đã xong', cause: 'Đứt cáp mạng tại Chánh điện, đã thay cáp', makeup: 'Đã gửi ảnh hoặc video bù', orders: [], closedAt: stampAt(-4, '08:40'), closedBy: 'ĐĐ. Thích Minh Tuệ' }
    ],
    consents: {},
    consentLogs: [],
    moveBatches: [],
    viewLinks: [],
    // Thư mô phỏng đã gửi (bản trải nghiệm không có máy chủ thư)
    outbox: [],
    // Dữ liệu của đơn vị cung cấp nền tảng: chỉ có thông tin nhà chùa và số đếm, không có hồ sơ gia đình
    platform: {
      v: 2,
      temples: [
        { id: 'CH-01', name: 'VP Pagoda', type: 'Nhà chùa', province: 'TP. Hồ Chí Minh', contact: 'HT. Thích Tâm An', phone: '028 3800 0000', stage: 'Thí điểm', active: true, live: true, modules: 'ABCDEFGHI', cap: 500, zalo: 'shared' },
        { id: 'CH-02', name: 'Chùa Từ Bi (mẫu)', type: 'Nhà chùa', province: 'Đồng Nai', contact: 'Ban trị sự', phone: '0251 000 0000', stage: 'Hoạt động', active: true, modules: 'ABCDEFGI', cap: 800, zalo: 'shared', stats: { slots: 3000, used: 1740, families: 1420, orders: 96 } },
        { id: 'CH-03', name: 'Dòng tộc Nguyễn Hữu (mẫu)', type: 'Dòng tộc', province: 'Bình Dương', contact: 'Hội đồng gia tộc', phone: '0274 000 0000', stage: 'Khởi tạo', active: true, modules: 'ABCDFI', cap: 300, zalo: 'shared', stats: { slots: 800, used: 210, families: 180, orders: 0 } }
      ],
      plans: [
        { id: 'basic', name: 'Cơ bản', modules: 'ABC' },
        { id: 'standard', name: 'Tiêu chuẩn', modules: 'ABCDEFGI' },
        { id: 'full', name: 'Đầy đủ', modules: 'ABCDEFGHI' }
      ],
      templates: [
        { code: 'ALS-MSG-01', name: 'Nhắc lễ 49 ngày / 100 ngày / Giỗ', group: 'Ngày riêng hương linh', status: 'Đã duyệt' },
        { code: 'ALS-MSG-02', name: 'Báo tiền đã về & xác nhận đơn', group: 'Đơn đặt lễ & tiền', status: 'Đã duyệt' },
        { code: 'ALS-MSG-03', name: 'Nhắc hợp đồng sắp hết hạn lưu giữ', group: 'Hợp đồng & phí', status: 'Đã duyệt' },
        { code: 'ALS-MSG-04', name: 'Cảnh báo đổi giờ / hủy khóa lễ gấp', group: 'Vận hành & sự cố', status: 'Chờ duyệt' },
        { code: 'ALS-MSG-05', name: 'Thông báo Đại lễ Vu Lan / Phật đản', group: 'Ngày lễ chung', status: 'Từ chối' }
      ],
      log: []
    },
    slotGroups: buildSeedGroups(),
    towers: SEED_TOWERS,

    lunarEvents: [
      { id: 'LE-01', title: 'Khóa lễ ' + SES_RAM, type: 'Khóa lễ chung', lunar: lunarLabel(NEXT_RAM.date) + ' ÂL', solar: NEXT_RAM.date, desc: '08:00 tại Chánh điện', remind: 'Chờ nhắc', session: SES_RAM },
      { id: 'LE-02', title: 'Giỗ hằng năm - Hương linh Minh Tâm (Nguyễn Văn An)', type: 'Mốc riêng hương linh', lunar: '20/05 ÂL', solar: nextLunar(20, 5), desc: 'Ô BA-T1-P1-A02 - Đại diện: Chị Nguyễn Thị Lan (0900 000 005)', remind: 'Chờ nhắc', session: '' },
      { id: 'LE-03', title: SES_SUNDAY, type: 'Khóa lễ chung', lunar: lunarLabel(NEXT_SUNDAY) + ' ÂL', solar: NEXT_SUNDAY, desc: '14:00 tại Chánh điện - Tiếp nhận cúng thất & hồi hướng', remind: 'Chờ nhắc', session: SES_SUNDAY },
      { id: 'LE-04', title: 'Giỗ hằng năm - Hương linh Tịnh Hải (Đỗ Văn Long)', type: 'Tháng nhuận', lunar: '03/12 ÂL (lùi từ nhuận)', solar: '', desc: 'Ô BA-T2-P1-B01 - Tự động quy đổi lịch tháng nhuận', remind: 'Chờ nhắc', session: '' },
      { id: 'LE-05', title: SES_CAU_AN, type: 'Khóa lễ chung', lunar: '08/01 ÂL', solar: NEXT_CAU_AN, desc: '08:30 tại Chánh điện', remind: 'Chờ nhắc', session: SES_CAU_AN }
    ],

    slots: [
      { code: 'BA-T1-P2-A27', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Đang lưu giữ', soul: 'Nguyễn Văn Khải', dharma: 'Minh Quang', rep: 'Nguyễn Thị Lan', souls: [{ name: 'Nguyễn Văn Khải', dharma: 'Minh Quang' }] },
      { code: 'BA-T1-P2-A33', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Đang lưu giữ', soul: 'Nguyễn Thị Hồng', dharma: 'Diệu An', rep: 'Nguyễn Thị Lan', souls: [{ name: 'Nguyễn Thị Hồng', dharma: 'Diệu An' }] },
      { code: 'BA-T1-P2-A35', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Đang lưu giữ', soul: 'Lê Thị Hiền', dharma: 'Diệu Hiền', rep: 'Nguyễn Thị Lan', souls: [{ name: 'Lê Thị Hiền', dharma: 'Diệu Hiền' }] },
      { code: 'BA-T1-P2-A38', tower: 'BA', floor: 'Tầng 1', type: 'Ô đơn', state: 'Đang lưu giữ', soul: 'Nguyễn Thị Thảo', dharma: 'Diệu Thảo', rep: 'Nguyễn Thị Lan', souls: [{ name: 'Nguyễn Thị Thảo', dharma: 'Diệu Thảo' }] },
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
      { code: 'TB-T1-P1-C04', tower: 'TB', floor: 'Tầng 1', type: 'Ô đôi', state: 'Sắp hết hạn', soul: 'Đặng Thị Lý', dharma: 'Chân Như', rep: 'Đặng Quang', souls: [{ name: 'Đặng Thị Lý', dharma: 'Chân Như' }] },
      { code: 'TB-T2-P1-A01', tower: 'TB', floor: 'Tầng 2', type: 'Ô đôi', state: 'Quá hạn', soul: 'Phan Văn Tài', dharma: 'Minh Đạt', rep: 'Phan Thị Hương', souls: [{ name: 'Phan Văn Tài', dharma: 'Minh Đạt' }] }
    ],

    contracts: [
      { id: 'ALS-HD-2015-002', slot: 'BA-T1-P2-A27', soul: 'Nguyễn Văn Khải (Minh Quang)', rep: 'Nguyễn Thị Lan', pkg: '30 năm', fee: 45000000, due: addYears(dayAt(-2), 20), state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2023-021', slot: 'BA-T1-P2-A33', soul: 'Nguyễn Thị Hồng (Diệu An)', rep: 'Nguyễn Thị Lan', pkg: '30 năm', fee: 45000000, due: addYears(dayAt(-2), 20), state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2018-006', slot: 'BA-T1-P2-A35', soul: 'Lê Thị Hiền (Diệu Hiền)', rep: 'Nguyễn Thị Lan', pkg: '30 năm', fee: 45000000, due: addYears(dayAt(-2), 20), state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2024-009', slot: 'BA-T1-P2-A38', soul: 'Nguyễn Thị Thảo (Diệu Thảo)', rep: 'Nguyễn Thị Lan', pkg: '30 năm', fee: 45000000, due: addYears(dayAt(-2), 20), state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-018', slot: 'BA-T1-P1-A04', soul: 'Phạm Văn Đức (Quảng Trí) & Phạm Thị Xuân (Diệu Xuân)', rep: 'Phạm Thị Hoa', pkg: '30 năm', fee: 79000000, due: addYears(dayAt(-2), 30), state: 'Chờ an vị', scheduled: true, nvVerified: false, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc', contact2: { name: 'Phạm Quốc Huy', phone: '0900 000 042' }, waterClause: true },
      { id: 'ALS-HD-2026-019', slot: 'BA-T1-P1-A05', soul: 'Vũ Thị Mùi (Tâm An)', rep: 'Vũ Minh Tuấn', pkg: '5 năm', fee: 21000000, due: addYears(dayAt(-2), 5), state: 'Đang giữ chỗ', scheduled: false, nvVerified: false, docsVerified: { deathCert: true, cremationCert: false, repCccd: true }, docsNote: 'Gia đình báo mất giấy hỏa táng, đang xin xác nhận lại' },
      { id: 'ALS-HD-2022-011', slot: 'BA-T1-P1-A02', soul: 'Nguyễn Văn An (Minh Tâm)', rep: 'Nguyễn Thị Lan', pkg: '5 năm', fee: 12000000, due: DUE_AN, state: 'Sắp hết hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2021-004', slot: 'BA-T2-P1-B01', soul: 'Đỗ Văn Long (Tịnh Hải)', rep: 'Đỗ Thị Nga', pkg: '5 năm', fee: 12000000, due: DUE_LONG, state: 'Quá hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc', contact2: { name: 'Đỗ Văn Nam', phone: '0900 000 043' } },
      { id: 'ALS-HD-2023-009', slot: 'TB-T1-P1-C01', soul: 'Bùi Văn Hòa (Thiện Tâm) & Bùi Thị Sen (Diệu Ngọc)', rep: 'Bùi Quốc Bảo', pkg: 'Dài hạn', fee: 45000000, due: '-', state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2022-007', slot: 'TB-T1-P1-C04', soul: 'Đặng Thị Lý (Chân Như)', rep: 'Đặng Quang', pkg: '5 năm', fee: 12000000, due: DUE_LY, state: 'Sắp hết hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-017', slot: 'BA-T1-P1-A01', soul: 'Lê Thị Cúc (Diệu Liên)', rep: 'Lê Văn Hùng', pkg: '10 năm', fee: 35000000, due: addYears(dayAt(-2), 10), state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      { id: 'ALS-HD-2026-016', slot: 'TB-T1-P1-C03', soul: 'Ngô Văn Phúc (Huệ Minh)', rep: 'Ngô Thị Hà', pkg: '5 năm', fee: 21000000, due: addYears(dayAt(-6), 5), state: 'Chờ an vị', scheduled: false, nvVerified: false, docsVerified: { deathCert: true, cremationCert: true, repCccd: false }, docsNote: 'Chờ gia đình mang CCCD bản gốc' },
      { id: 'ALS-HD-2026-002', slot: 'BA-T2-P1-B02', soul: 'Hoàng Văn Sơn (Thiện Đức) & Hoàng Thị Lan (Diệu Hạnh)', rep: 'Hoàng Minh', pkg: 'Dài hạn', fee: 45000000, due: '-', state: 'Đang lưu giữ', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc' },
      // Hai hợp đồng mẫu cho phần quá hạn lâu: một đã hết 12 tháng chờ, một đang ở khu thờ chung
      { id: 'ALS-HD-2020-003', slot: 'TB-T2-P1-A01', soul: 'Phan Văn Tài (Minh Đạt)', rep: 'Phan Thị Hương', pkg: '5 năm', fee: 12000000, due: DUE_TAI, state: 'Quá hạn', scheduled: true, nvVerified: true, docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc', contact2: { name: 'Phan Văn Lộc', phone: '0900 000 044' }, waterClause: true },
      { id: 'ALS-HD-2018-001', slot: 'TB-T2-P1-A02', soul: 'Trịnh Văn Sáng (Quảng Minh)', rep: 'Trịnh Thị Thu', pkg: '5 năm', fee: 10000000, due: DUE_SANG, state: 'Khu thờ chung', scheduled: true, nvVerified: true, profileId: 'HL-12', commonAt: COMMON_SANG, closedAt: COMMON_SANG, closeReason: 'Quá hạn, đã liên hệ đủ 5 bước nhưng không gặp được gia đình', docsVerified: { deathCert: true, cremationCert: true, repCccd: true }, docsNote: 'Đã đối chiếu đủ bản gốc', contact2: { name: 'Trịnh Văn Hải', phone: '0900 000 045' }, waterClause: true }
    ],

    profiles: [
      { id: 'HL-01', name: 'Nguyễn Văn An', dharma: 'Minh Tâm', lunar: '20/05 ÂL', solar: DEATH_AN, age: 84, slot: 'BA-T1-P1-A02', parentId: 'HL-13', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 2, state: 'Đang hoạt động', hasPhoto: true },
      { id: 'HL-02', name: 'Phạm Văn Đức & Phạm Thị Xuân', dharma: 'Quảng Trí & Diệu Xuân', lunar: lunarLabel(DEATH_DUC) + ' ÂL', solar: DEATH_DUC, age: 76, soul2: { lunar: '14/01 ÂL', solar: '14/02/2022', age: 70 }, slot: 'BA-T1-P1-A04', rep: 'Phạm Thị Hoa', phone: '0900 000 012', cccd: '000000003219', members: 1, state: 'Chờ kích hoạt', hasPhoto: true },
      { id: 'HL-03', name: 'Đỗ Văn Long', dharma: 'Tịnh Hải', lunar: '03/12 ÂL (lùi từ nhuận)', solar: 'Chỉ nhớ giỗ âm', age: 78, slot: 'BA-T2-P1-B01', rep: 'Đỗ Thị Nga', phone: '0900 000 013', cccd: '000000009102', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-04', name: 'Lê Văn Bình', dharma: 'Tịnh Tâm', lunar: '10/02 ÂL', solar: '12/03/2022', age: 62, slot: 'Đã di dời', rep: 'Lê Minh Tuấn', phone: '0900 000 014', cccd: '000000004411', members: 1, state: 'Đã bảo lưu', hasPhoto: false },
      { id: 'HL-05', name: 'Vũ Thị Mùi', dharma: 'Tâm An', lunar: lunarLabel(DEATH_MUI) + ' ÂL', solar: DEATH_MUI, age: 72, slot: 'BA-T1-P1-A05', rep: 'Vũ Minh Tuấn', phone: '0900 000 015', cccd: '000000005527', members: 0, state: 'Chờ thanh toán', hasPhoto: false },
      { id: 'HL-06', name: 'Bùi Văn Hòa & Bùi Thị Sen', dharma: 'Thiện Tâm & Diệu Ngọc', lunar: '10/11 ÂL', solar: '03/12/2022', age: 81, soul2: { lunar: '28/02 nhuận ÂL', solar: '18/04/2023', age: 79 }, slot: 'TB-T1-P1-C01', rep: 'Bùi Quốc Bảo', phone: '0900 000 016', cccd: '000000006638', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-07', name: 'Đặng Thị Lý', dharma: 'Chân Như', lunar: '02/08 ÂL', solar: DEATH_LY, age: 82, slot: 'TB-T1-P1-C04', rep: 'Đặng Quang', phone: '0900 000 017', cccd: '000000007749', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-08', name: 'Lê Thị Cúc', dharma: 'Diệu Liên', lunar: '25/01 ÂL', solar: '05/03/2024', age: 80, slot: 'BA-T1-P1-A01', rep: 'Lê Văn Hùng', phone: '0900 000 018', cccd: '000000001850', members: 0, state: 'Đang hoạt động', hasPhoto: true },
      { id: 'HL-09', name: 'Hoàng Văn Sơn & Hoàng Thị Lan', dharma: 'Thiện Đức & Diệu Hạnh', lunar: '23/10 ÂL', solar: '12/12/2025', age: 77, soul2: { lunar: lunarLabel(DEATH_HANH) + ' ÂL', solar: DEATH_HANH, age: 75 }, slot: 'BA-T2-P1-B02', rep: 'Hoàng Minh', phone: '0900 000 019', cccd: '000000001961', members: 0, state: 'Đang hoạt động', hasPhoto: true },
      { id: 'HL-10', name: 'Ngô Văn Phúc', dharma: 'Huệ Minh', lunar: lunarLabel(DEATH_PHUC) + ' ÂL', solar: DEATH_PHUC, age: 69, slot: 'TB-T1-P1-C03', rep: 'Ngô Thị Hà', phone: '0900 000 020', cccd: '000000002072', members: 0, state: 'Chờ kích hoạt', hasPhoto: false },
      { id: 'HL-11', name: 'Phan Văn Tài', dharma: 'Minh Đạt', lunar: '06/05 ÂL', solar: '26/06/2020', age: 74, slot: 'TB-T2-P1-A01', rep: 'Phan Thị Hương', phone: '0900 000 021', cccd: '000000002183', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-12', name: 'Trịnh Văn Sáng', dharma: 'Quảng Minh', lunar: '20/02 ÂL', solar: '05/04/2018', age: 81, slot: 'Khu thờ chung', lastSlot: 'TB-T2-P1-A02', rep: 'Trịnh Thị Thu', phone: '0900 000 022', cccd: '000000002294', members: 0, state: 'Khu thờ chung', hasPhoto: false },
      { id: 'HL-13', name: 'Nguyễn Văn Khải', dharma: 'Minh Quang', lunar: '12/03 ÂL', solar: '02/04/2010', age: 79, slot: 'BA-T1-P2-A27', spouseId: 'HL-15', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-14', name: 'Nguyễn Thị Hồng', dharma: 'Diệu An', lunar: '09/08 ÂL', solar: '18/09/2023', age: 41, slot: 'BA-T1-P2-A33', parentId: 'HL-01', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-15', name: 'Lê Thị Hiền', dharma: 'Diệu Hiền', lunar: '05/10 ÂL', solar: '11/11/2014', age: 76, slot: 'BA-T1-P2-A35', spouseId: 'HL-13', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 0, state: 'Đang hoạt động', hasPhoto: false },
      { id: 'HL-16', name: 'Nguyễn Thị Thảo', dharma: 'Diệu Thảo', lunar: '16/02 ÂL', solar: '12/03/2025', age: 80, slot: 'BA-T1-P2-A38', parentId: 'HL-13', rep: 'Nguyễn Thị Lan', phone: '0900 000 005', cccd: '000000008812', members: 0, state: 'Đang hoạt động', hasPhoto: false }
    ],

    orders: [
      { code: 'ALS-DL-2026-101', owner: 'gia-dinh-mau', session: SES_RAM, date: NEXT_RAM.date.slice(0, 5), soul: 'Nguyễn Văn An (Minh Tâm)', slot: 'BA-T1-P1-A02', deathDate: withLunar(DEATH_AN), age: 84, donor: 'Nguyễn Thị Lan', prayer: 'Cầu siêu độ hương linh sớm siêu sinh Tịnh độ', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 1200000, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-109', owner: 'gia-dinh-mau', session: SES_SUNDAY, date: NEXT_SUNDAY.slice(0, 5), soul: 'Nguyễn Văn An (Minh Tâm)', slot: 'BA-T1-P1-A02', deathDate: withLunar(DEATH_AN), age: 84, donor: 'Nguyễn Thị Lan', prayer: 'Tụng kinh hồi hướng cho hương linh', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Chờ chuyển khoản', extra: false },
      { code: 'ALS-DL-2026-102', session: SES_DONE, date: dayAt(-1).slice(0, 5), soul: 'Lê Thị Cúc (Diệu Liên)', slot: 'BA-T1-P1-A01', deathDate: '05/03/2024 (25/01 ÂL)', age: 80, donor: 'Lê Văn Hùng', prayer: 'Cầu âm siêu dương thái, gia đạo an khang', attend: 'Dự trực tiếp', guests: 3, vegMeals: 3, mode: 'Tùy tâm', amount: 0, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-097', session: SES_DONE, date: dayAt(-1).slice(0, 5), soul: 'Phạm Thị Xuân (Diệu Xuân)', slot: 'BA-T1-P1-A04', deathDate: '14/02/2022 (14/01 ÂL)', age: 70, donor: 'Phạm Thị Hoa', prayer: 'Cầu siêu độ hương linh vãng sinh Tịnh độ', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Tùy tâm', amount: 0, status: 'Đã xác nhận', extra: false },
      { code: 'ALS-DL-2026-103', session: SES_SUNDAY, date: NEXT_SUNDAY.slice(0, 5), soul: 'Vũ Thị Mùi (Tâm An)', slot: 'BA-T1-P1-A05', deathDate: withLunar(DEATH_MUI), age: 72, donor: 'Vũ Minh Tuấn', prayer: 'Cầu vãng sinh miền cực lạc', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Chờ chuyển khoản', extra: false },
      { code: 'ALS-DL-2026-104', session: 'Lễ 49 ngày', date: dayAt(0).slice(0, 5), soul: 'Hoàng Thị Lan (Diệu Hạnh)', slot: 'BA-T2-P1-B02', deathDate: withLunar(DEATH_HANH), age: 75, donor: 'Hoàng Minh', prayer: 'Cúng 49 ngày, hồi hướng công đức', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 1200000, status: 'Đang chuẩn bị', extra: true },
      { code: 'ALS-DL-2026-105', session: 'Lễ cầu siêu riêng', date: dayAt(0).slice(0, 5), soul: 'Bùi Thị Sen (Diệu Ngọc)', slot: 'TB-T1-P1-C01', deathDate: '18/04/2023 (28/02 nhuận ÂL)', age: 79, donor: 'Bùi Quốc Bảo', prayer: 'Cầu siêu, hồi hướng bình an cho con cháu', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Cố định', amount: 800000, status: 'Đang làm lễ', extra: false },
      { code: 'ALS-DL-2026-099', session: 'Giỗ đầu (Tiểu tường)', date: '01/12', soul: 'Hoàng Văn Sơn (Thiện Đức)', slot: 'BA-T2-P1-B02', deathDate: '12/12/2025 (23/10 ÂL)', age: 77, donor: 'Hoàng Minh', prayer: 'Tưởng nhớ cha hiền', attend: 'Dự trực tiếp', guests: 4, vegMeals: 4, mode: 'Cố định', amount: 1000000, status: 'Hoàn thành', extra: false },
      { code: 'ALS-DL-2026-098', session: SES_CAU_AN, date: NEXT_CAU_AN.slice(0, 5), soul: 'Đặng Thị Lý (Chân Như)', slot: 'TB-T1-P1-C04', deathDate: withLunar(DEATH_LY), age: 82, donor: 'Đặng Quang', prayer: 'Cầu bình an gia quyến', attend: 'Dự trực tiếp', guests: 2, vegMeals: 0, mode: 'Gợi ý', amount: 500000, status: 'Mới tạo', extra: false },
      { code: 'ALS-DL-2026-095', session: 'Tụng kinh hồi hướng', date: dayAt(-6).slice(0, 5), soul: 'Ngô Văn Phúc (Huệ Minh)', slot: 'TB-T1-P1-C03', deathDate: withLunar(DEATH_PHUC), age: 69, donor: 'Ngô Thị Hà', prayer: 'Gia đình bận việc, xin hủy để đăng ký khóa sau', attend: 'Dự trực tiếp', guests: 2, vegMeals: 2, mode: 'Gợi ý', amount: 500000, status: 'Đã hủy', extra: false },
      { code: 'ALS-DL-2026-091', owner: 'gia-dinh-mau', session: 'Cầu siêu ' + LAST_RAM.name, date: LAST_RAM.date.slice(0, 5), soul: 'Nguyễn Văn An (Minh Tâm)', slot: 'BA-T1-P1-A02', deathDate: withLunar(DEATH_AN), age: 84, donor: 'Nguyễn Thị Lan', prayer: 'Cầu siêu độ hương linh vãng sinh Tịnh độ', attend: 'Ủy thác từ xa', guests: 0, vegMeals: 0, mode: 'Tùy tâm', amount: 0, status: 'Hoàn thành', extra: false }
    ],

    // date = ngày ghi nhận. GD-904 cố ý chưa có ngày (hẹn đóng tiền mặt) để thử trường hợp thiếu ngày
    transactions: [
      { id: 'GD-901', order: 'ALS-DL-2026-101', method: 'VietQR', expected: 1200000, actual: 1200000, status: 'Đã thanh toán', date: dayAt(-1) },
      { id: 'GD-902', order: '- (Sai nội dung)', method: 'VietQR', expected: 500000, actual: 500000, status: 'Chưa khớp đơn', date: dayAt(-2) },
      { id: 'GD-903', order: 'ALS-HD-2026-019', method: 'VietQR', expected: 21000000, actual: 19000000, status: 'Thiếu tiền', date: dayAt(-2) },
      { id: 'GD-904', order: 'ALS-DL-2026-103', method: 'Tiền mặt', expected: 500000, actual: 0, status: 'Chờ thanh toán', date: dayAt(-1) },
      { id: 'GD-905', order: 'ALS-DL-2026-105', method: 'VietQR', expected: 800000, actual: 1000000, posted: 800000, status: 'Chuyển thừa', date: dayAt(-3) },
      { id: 'GD-906', order: 'ALS-DL-2026-109', method: 'VietQR', expected: 500000, actual: 0, status: 'Chờ thanh toán', date: dayAt(-1) },
      { id: 'GD-900', order: 'ALS-HD-2026-018', method: 'VietQR', expected: 79000000, actual: 79000000, status: 'Đã thanh toán', date: dayAt(-2) },
      { id: 'GD-899', order: 'ALS-HD-2026-017', method: 'VietQR', expected: 35000000, actual: 35000000, status: 'Đã thanh toán', date: dayAt(-4) },
      { id: 'GD-898', order: 'ALS-HD-2026-016', method: 'Tiền mặt', expected: 21000000, actual: 21000000, status: 'Đã thanh toán', date: dayAt(-5) },
      { id: 'GD-897', order: 'ALS-DL-2026-104', method: 'VietQR', expected: 1200000, actual: 1200000, status: 'Đã thanh toán', date: dayAt(-5) },
      { id: 'GD-896', order: 'ALS-DL-2026-099', method: 'Tiền mặt', expected: 1000000, actual: 1000000, status: 'Đã thanh toán', date: '01/12/2026' }
    ],

    meritLedger: [
      { tx: 'GD-901', date: dayAt(-1), donor: 'Nguyễn Thị Lan', soul: 'Minh Tâm', cat: 'Cúng dường lễ', amount: 1200000 },
      { tx: 'GD-900', date: dayAt(-2), donor: 'Phạm Thị Hoa', soul: 'Quảng Trí & Diệu Xuân', cat: 'Phí lưu giữ', amount: 79000000 },
      { tx: 'GD-905', date: dayAt(-3), donor: 'Bùi Quốc Bảo', soul: 'Diệu Ngọc', cat: 'Cúng dường lễ', amount: 800000 },
      { tx: 'GD-899', date: dayAt(-4), donor: 'Lê Văn Hùng', soul: 'Diệu Liên', cat: 'Phí lưu giữ', amount: 35000000 },
      { tx: 'GD-898', date: dayAt(-5), donor: 'Ngô Thị Hà', soul: 'Huệ Minh', cat: 'Phí lưu giữ', amount: 21000000 },
      { tx: 'GD-897', date: dayAt(-5), donor: 'Hoàng Minh', soul: 'Diệu Hạnh', cat: 'Cúng dường lễ', amount: 1200000 },
      { tx: 'GD-896', date: '01/12/2026', donor: 'Hoàng Minh', soul: 'Thiện Đức', cat: 'Cúng dường lễ', amount: 1000000 },
      { date: '01/12/2026', donor: 'Hoàng Minh', soul: 'Thiện Đức', cat: 'Phát tâm thêm', amount: 500000 }
    ],

    photoLogs: [
      { type: 'Lễ an vị', slot: 'BA-T1-P1-A01', time: stampAt(-2, '09:15'), staff: 'Minh Đức', note: 'Hoàn tất an vị Diệu Liên' },
      { type: 'Mâm lễ', slot: 'BA-T2-P1-B02', time: stampAt(-7, '07:45'), staff: 'Tâm Hạnh', note: 'Mâm lễ chay tuần thất thứ 6 Diệu Hạnh' },
      { type: 'Chăm sóc định kỳ', slot: 'BA-T1-P1-A02', time: '10:15 ' + withLunarDash(dayAt(-3)), staff: 'Minh Đức', note: 'Đã vệ sinh & thay hoa sen Minh Tâm' },
      { type: 'Chăm sóc định kỳ', slot: 'TB-T1-P1-C01', time: stampAt(-3, '14:20'), staff: 'Tâm Hạnh', note: 'Lau tủ kính ô đôi sạch sẽ' }
    ],

    tasks: [
      { id: 'NV-01', type: 'Lễ an vị', title: 'Lễ an vị Quảng Trí & Diệu Xuân', dharmaName: 'Quảng Trí & Diệu Xuân', slot: 'BA-T1-P1-A04', orderCode: 'ALS-HD-2026-018', deadline: '10:30 hôm nay', note: 'Ô đôi - Đặt hoa sen trắng trước giờ an vị 15 phút', status: 'Mới giao', completedAt: null, ref: 'BA-T1-P1-A04', staff: 'Chú tiểu Minh Đức', due: '10:30 hôm nay' },
      { id: 'NV-02', type: 'Chuẩn bị mâm lễ', title: 'Mâm lễ chay 49 ngày Diệu Hạnh', dharmaName: 'Diệu Hạnh', slot: 'BA-T2-P1-B02', orderCode: 'ALS-DL-2026-104', deadline: stampAt(-1, '16:00'), note: '1 mâm chay cao, 1 bình hoa cúc, 5 trái cây', status: 'Quá hạn', completedAt: null, ref: 'ALS-DL-2026-104', staff: 'Cô Tâm Hạnh', due: stampAt(-1, '16:00') },
      { id: 'NV-03', type: 'Chăm sóc định kỳ', title: 'Vệ sinh & thay hoa định kỳ ô đôi', dharmaName: 'Thiện Tâm & Diệu Ngọc', slot: 'TB-T1-P1-C01', orderCode: 'ALS-CS-2026-089', deadline: '16:00 hôm nay', note: 'Lau tủ kính, thay nước bình hoa', status: 'Đã nhận việc', completedAt: null, ref: 'TB-T1-P1-C01', staff: 'Chú tiểu Minh Đức', due: '16:00 hôm nay' },
      { id: 'NV-04', type: 'Chăm sóc định kỳ', title: 'Vệ sinh định kỳ Minh Tâm', dharmaName: 'Minh Tâm', slot: 'BA-T1-P1-A02', orderCode: 'ALS-CS-2026-077', deadline: withLunarDash(dayAt(-3)), note: 'Đã vệ sinh và gửi ảnh về Zalo thân nhân', status: 'Hoàn thành', completedAt: '10:15 ' + withLunarDash(dayAt(-3)), ref: 'BA-T1-P1-A02', staff: 'Chú tiểu Minh Đức', due: withLunarDash(dayAt(-3)) }
    ],

    // Cùng mã với orders, chỉ thêm phần chữ hiện trên Mini App
    miniOrders: [
      { code: 'ALS-DL-2026-109', owner: 'gia-dinh-mau', title: SES_SUNDAY, attend: 'Dự trực tiếp (2 người)', status: 'Chờ chuyển khoản', note: 'Gợi ý 500.000 ₫' },
      { code: 'ALS-DL-2026-101', owner: 'gia-dinh-mau', title: SES_RAM, attend: 'Ủy thác từ xa', status: 'Đã xác nhận', note: 'Cố định 1.200.000 ₫' },
      { code: 'ALS-DL-2026-091', owner: 'gia-dinh-mau', title: 'Cầu siêu ' + LAST_RAM.name, attend: 'Ủy thác từ xa', status: 'Hoàn thành', note: 'Đã gửi ảnh khóa lễ' }
    ],

    holdRequests: [],

    // offline = số hồ sơ ghi tại chùa, không có đơn trên hệ thống
    sessions: [
      { name: SES_DONE, date: dayAt(-1) + ' - 08:00', shortDate: dayAt(-1).slice(0, 5), cap: 20, offline: 8, full: false, desc: 'Chánh điện - Khóa lễ cầu siêu chung.' },
      { name: SES_SUNDAY, date: NEXT_SUNDAY + ' - 14:00', shortDate: NEXT_SUNDAY.slice(0, 5), cap: 20, full: false, desc: 'Chánh điện - Phù hợp cúng tuần thất, 49 ngày, 100 ngày.' },
      { name: 'Trọn 7 tuần thất', date: dayAt(5) + ' - 08:00', shortDate: dayAt(5).slice(0, 5), cap: 20, offline: 15, full: false, desc: 'Chánh điện - Cúng đủ 7 tuần thất cho hương linh mới mất.' },
      { name: SES_RAM, date: NEXT_RAM.date + ' - 08:00', shortDate: NEXT_RAM.date.slice(0, 5), cap: 20, offline: 6, full: false, desc: 'Chánh điện - Tên trong đơn đã xác nhận tự vào Sớ cầu siêu.' },
      { name: SES_CAU_AN, date: NEXT_CAU_AN + ' - 08:30', shortDate: NEXT_CAU_AN.slice(0, 5), cap: 20, full: true, desc: 'Đã đủ 20/20 hồ sơ, tạm khóa nhận thêm đơn mới.' }
    ],

    auditLogs: [
      { time: stampAt(-1, '09:10'), actor: 'HT. Thích Tâm An (Trụ trì)', action: 'Xem CCCD', target: 'HL-01', detail: 'Đối chiếu hồ sơ gia hạn ô BA-T1-P1-A02' },
      { time: stampAt(-2, '16:40'), actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', action: 'Lên lịch an vị', target: 'ALS-HD-2026-018', detail: 'Giao việc quét QR ô đôi BA-T1-P1-A04' }
    ],

    // required: không tắt được. days: số ngày nhắc trước hạn (riêng care-late là số ngày tối đa giữa hai lần chăm sóc)
    alertRules: [
      { id: 'contract-expiring', name: 'Hợp đồng sắp hết hạn', desc: 'Tin nhắc ở Bước 1 và Bước 2 của quy trình nhắc hạn', required: true, enabled: true, days: [30, 7], recipient: 'Người đại diện', recipients: ['Người đại diện', 'Cả gia đình'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: 'SMS' },
      { id: 'payment-received', name: 'Tiền đã về', desc: 'Gửi khi Thủ quỹ đối soát đủ tiền', required: true, enabled: true, recipient: 'Người đại diện', recipients: ['Người đại diện'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: 'SMS' },
      { id: 'session-change', name: 'Khóa lễ đổi giờ hoặc hủy', desc: 'Gửi ngay cho mọi gia đình đã đặt, kể cả giờ yên lặng', required: true, enabled: true, recipient: 'Người đặt lễ', recipients: ['Người đặt lễ'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: 'SMS' },
      { id: 'memorial', name: 'Ngày giỗ, tuần thất, 49 và 100 ngày', desc: 'Nhắc theo mốc riêng của từng hương linh', required: false, enabled: true, days: [7, 1], recipient: 'Cả gia đình', recipients: ['Người đại diện', 'Cả gia đình'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: 'SMS' },
      { id: 'grand', name: 'Đại lễ và khóa lễ chung', desc: 'Rằm, Vu Lan và các khóa lễ chung', required: false, enabled: true, days: [3], recipient: 'Người đại diện', recipients: ['Người đại diện', 'Cả gia đình'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: '' },
      { id: 'camera-incident', name: 'Camera khóa lễ gián đoạn', desc: 'Báo gia đình có đơn khi camera lỗi và khi đã khắc phục', required: false, enabled: true, recipient: 'Người đặt lễ', recipients: ['Người đặt lễ'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Thông báo ứng dụng'], backup: '' },
      { id: 'care-photo', name: 'Ảnh chăm sóc và kết quả lễ', desc: 'Gửi khi nhân viên hoàn thành việc hoặc khóa lễ hoàn mãn', required: false, enabled: true, recipient: 'Người đại diện', recipients: ['Người đại diện', 'Cả gia đình'], channel: 'Zalo', channels: ['Zalo', 'Thông báo ứng dụng', 'Email'], backup: '' },
      { id: 'request-result', name: 'Kết quả yêu cầu của gia đình', desc: 'Đổi ô, chuyển khỏi chùa, đổi chủ hồ sơ, cấp lại thẻ', required: false, enabled: true, recipient: 'Người đại diện', recipients: ['Người đại diện'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: 'SMS' },
      { id: 'payment-due', name: 'Khoản còn phải thu', desc: 'Gửi khi nhà chùa bấm nhắc ở mục Khoản còn phải thu, mỗi gia đình tối đa một lần mỗi ngày', required: false, enabled: true, recipient: 'Người đại diện', recipients: ['Người đại diện'], channel: 'Zalo', channels: ['Zalo', 'SMS', 'Email'], backup: 'SMS' },
      { id: 'general', name: 'Thông báo chung của nhà chùa', desc: 'Lịch mở cửa, việc chùa và các cảnh báo nhà chùa tự tạo', required: false, enabled: true, recipient: 'Người đại diện', recipients: ['Người đại diện'], channel: 'Thông báo ứng dụng', channels: ['Thông báo ứng dụng', 'Zalo', 'SMS', 'Email'], backup: '' },
      { id: 'care-late', name: 'Ô lâu chưa được chăm sóc', desc: 'Hiện trong Việc cần xử lý khi quá số ngày này', required: false, enabled: true, days: [30], recipient: 'Thầy tri khách', recipients: ['Thầy tri khách'], channel: 'Web Admin', channels: ['Web Admin'], backup: '' }
    ],
    quietHours: { from: '22:00', to: '06:30' },
    notifyPrefs: {},
    // owner: dấu chủ của gia đình nhận tin (xem ownerKey), để Mini App và cổng gia đình lọc đúng tin của mình
    sendLogs: [
      { id: 'TB-0905', rule: 'payment-received', to: 'Nguyễn Thị Lan', phone: '0900 000 005', channel: 'Zalo', content: 'Nhà chùa đã nhận 1.200.000 ₫ cho phiếu ALS-DL-2026-101.', ref: 'ALS-DL-2026-101', owner: 'gia-dinh-mau', profileId: 'HL-01', time: stampAt(-1, '09:20'), status: 'Đã xem', seenAt: stampAt(-1, '09:41') },
      { id: 'TB-0904', rule: 'care-photo', to: 'Nguyễn Thị Lan', phone: '0900 000 005', channel: 'Zalo', content: 'Nhà chùa đã chăm sóc tại ô BA-T1-P1-A02. Mời gia đình xem ảnh.', ref: 'NV-04', owner: 'gia-dinh-mau', profileId: 'HL-01', time: stampAt(-3, '10:16'), status: 'Đã gửi' },
      { id: 'TB-0903', rule: 'contract-expiring', to: 'Nguyễn Thị Lan', phone: '0900 000 005', channel: 'Zalo', content: 'Nhắc lần 1: Ô BA-T1-P1-A02 hết hạn lưu giữ ngày ' + DUE_AN + '. Mời gia đình gia hạn để giữ nguyên vị trí.', ref: 'ALS-HD-2022-011', owner: 'gia-dinh-mau', profileId: 'HL-01', time: stampAt(-5, '08:30'), status: 'Đã xem', seenAt: stampAt(-5, '19:05') },
      { id: 'TB-0902', rule: 'contract-expiring', to: 'Đỗ Thị Nga', phone: '0900 000 013', channel: 'Zalo', content: 'Nhắc lần 2: Ô BA-T2-P1-B01 hết hạn lưu giữ ngày ' + DUE_LONG + '. Mời gia đình gia hạn để giữ nguyên vị trí.', ref: 'ALS-HD-2021-004', owner: 'sdt-0900000013', profileId: 'HL-03', time: stampAt(-58, '08:20'), status: 'Lỗi', error: 'Người nhận chưa quan tâm Zalo OA của nhà chùa' },
      { id: 'TB-0901', rule: 'contract-expiring', to: 'Đỗ Thị Nga', phone: '0900 000 013', channel: 'Zalo', content: 'Nhắc lần 1: Ô BA-T2-P1-B01 hết hạn lưu giữ ngày ' + DUE_LONG + '. Mời gia đình gia hạn để giữ nguyên vị trí.', ref: 'ALS-HD-2021-004', owner: 'sdt-0900000013', profileId: 'HL-03', time: stampAt(-81, '08:15'), status: 'Đã gửi' }
    ],

    familyMembers: [
      { id: 'TV-01', profileId: 'HL-01', accountId: 'nguoidaidien', name: 'Nguyễn Thị Lan', rel: 'Con gái', phone: '0900 000 005', status: 'Đã duyệt', isRep: true },
      { id: 'TV-02', profileId: 'HL-01', accountId: 'thanhvien', name: 'Nguyễn Minh Quân', rel: 'Con trai', phone: '0900 000 006', status: 'Đã duyệt', isRep: false },
      { id: 'TV-03', profileId: 'HL-01', accountId: '', name: 'Trần Thu Hà', rel: 'Cháu nội', phone: '0900 000 021', status: 'Chờ duyệt', isRep: false }
    ],
    familyRequests: [
      { code: 'YC-101', kind: 'Gọi lại tư vấn', by: 'Trần Quốc Việt', phone: '0900 000 031', owner: '', profileId: '', slot: '', contractId: '', note: 'Muốn hỏi ô đôi cho song thân tại Tháp Bảo Ân', status: 'Mới gửi', createdAt: stampAt(-1, '16:20'), source: 'Trang chủ' }
    ],
    lunarReplies: [],
    anviExceptions: [],

    alertSteps: { 'ALS-HD-2022-011': 1, 'ALS-HD-2021-004': 4, 'ALS-HD-2020-003': 5 },

    alertHistory: {
      'ALS-HD-2022-011': [
        { step: 1, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: stampAt(-5, '08:30'), channel: 'Zalo', note: 'Đã gửi tin nhắc hạn, gia đình đã xem nhưng chưa phản hồi' }
      ],
      'ALS-HD-2021-004': [
        { step: 1, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: stampAt(-81, '08:15'), channel: 'Zalo', note: 'Đã gửi tin nhắc hạn, chưa có phản hồi' },
        { step: 2, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: stampAt(-58, '08:20'), channel: 'Zalo', note: 'Đã gửi tin nhắc lần 2, chưa có phản hồi' },
        { step: 3, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: stampAt(-47, '15:40'), channel: 'Điện thoại', note: 'Không liên hệ được - Gọi 3 lần trong ngày, không ai nghe máy' },
        { step: 4, actor: 'Cư sĩ Phúc Thành (Ban hộ tự)', time: stampAt(-32, '10:10'), channel: 'Thư bảo đảm', note: 'Đã gửi thư bảo đảm về địa chỉ người đại diện, chờ hồi báo' }
      ],
      'ALS-HD-2020-003': [
        { step: 1, actor: 'Hệ thống', time: stampAt(-430, '08:00'), channel: 'Zalo', note: 'Tự gửi khi tới ngày nhắc' },
        { step: 2, actor: 'Hệ thống', time: stampAt(-407, '08:00'), channel: 'Zalo', note: 'Tự gửi khi tới ngày nhắc' },
        { step: 3, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: stampAt(-392, '09:20'), channel: 'Điện thoại', note: 'Không liên hệ được - Số của người đại diện không còn dùng' },
        { step: 4, actor: 'Cư sĩ Phúc Thành (Ban hộ tự)', time: stampAt(-370, '10:00'), channel: 'Thư bảo đảm', note: 'Thư bảo đảm bị trả lại, không có người nhận' },
        { step: 5, actor: 'HT. Thích Tâm An (Trụ trì)', time: stampAt(-350, '15:00'), channel: 'Trụ trì', note: 'Tiếp tục giữ ô và liên hệ gia đình - Giữ thêm đủ 12 tháng' },
        { step: 5, actor: 'ĐĐ. Thích Minh Tuệ (Thầy tri khách)', time: stampAt(-120, '09:40'), channel: 'Điện thoại', note: 'Không liên hệ được - Gọi người liên hệ thứ hai, không ai nghe máy' }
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
      if (!had) { if (x.name === 'Trọn 7 tuần thất' || x.name === SES_RAM) d.sessions.push(clone(x)); }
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
    var id = 'ALS-HD-2022-011', logs = d.alertHistory && d.alertHistory[id];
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
      (d[x[0]] || []).forEach(function (r) { x[1].forEach(function (k) { if (typeof r[k] === 'string') r[k] = r[k].replace('19/12/2026 - 10/11 ÂL', '19/12/2026 - 11/11 ÂL'); }); });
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
    var now = readFullDate(getTodayVi()).jd, notice = expiryNoticeDays(d), changed = false;
    (d.contracts || []).forEach(function (c) {
      var due = readFullDate(c.due), key = c.state === 'Chờ an vị' && c.resumeState ? 'resumeState' : 'state';
      if (!due || KEEPING_STATES.indexOf(c[key]) === -1) return;
      var want = due.jd < now ? 'Quá hạn' : (due.jd - now <= notice ? 'Sắp hết hạn' : 'Đang lưu giữ');
      if (KEEPING_STATES.indexOf(want) <= KEEPING_STATES.indexOf(c[key])) return;
      c[key] = want;
      changed = true;
      var sl = key === 'state' && (d.slots || []).find(function (s) { return s.code === c.slot; });
      if (sl && KEEPING_STATES.indexOf(sl.state) !== -1) sl.state = want;
    });
    return changed;
  }

  // Dữ liệu lưu từ bản trước chưa có đời trước, đời sau của gia đình mẫu: bổ sung một lần, không đụng dữ liệu đang có.
  // Bỏ qua nếu mã hồ sơ, mã hợp đồng hoặc ô đã được dùng cho việc khác.
  function addDemoGenerations(d) {
    if (!Array.isArray(d.profiles) || !Array.isArray(d.contracts) || !Array.isArray(d.slots)) return false;
    var main = d.profiles.find(function (p) { return p.id === 'HL-01'; });
    var seedMain = SEED.profiles.find(function (p) { return p.id === 'HL-01'; });
    if (!main || main.name.indexOf(seedMain.name) !== 0 || main.rep !== seedMain.rep) return false;
    var added = false;
    ['HL-13', 'HL-14', 'HL-15', 'HL-16'].forEach(function (id) {
      var p = SEED.profiles.find(function (x) { return x.id === id; });
      var c = SEED.contracts.find(function (x) { return x.slot === p.slot; });
      var slot = SEED.slots.find(function (x) { return x.code === p.slot; });
      var taken = d.profiles.some(function (x) { return x.id === id || x.slot === p.slot; })
        || d.contracts.some(function (x) { return x.id === c.id || x.slot === p.slot; })
        || d.slots.some(function (x) { return x.code === p.slot; });
      if (taken) return;
      d.profiles.push(clone(p)); d.contracts.push(clone(c)); d.slots.push(clone(slot));
      added = true;
    });
    // Nối vợ chồng cho dữ liệu đã có người cha từ bản trước
    var dad = d.profiles.find(function (p) { return p.id === 'HL-13'; }), mom = d.profiles.find(function (p) { return p.id === 'HL-15'; });
    if (added && dad && mom && dad.spouseId === undefined && mom.spouseId === 'HL-13') dad.spouseId = 'HL-15';
    if (added && main.parentId === undefined && d.profiles.some(function (p) { return p.id === 'HL-13'; })) main.parentId = 'HL-13';
    return added;
  }

  function ensure() {
    var s = read();
    if (!s) {
      s = { version: VERSION, updatedAt: Date.now(), data: clone(SEED) };
      s.data.tasks.forEach(ensureTaskChecklist);
      stampHolds(s.data.contracts, s.data.holdPolicy);
      stampMerits(s.data.meritLedger);
      syncExpiryStates(s.data);
      write(s);
      syncTowers(s.data.towers);
    } else {
      if (!Array.isArray(s.data.tasks)) s.data.tasks = clone(SEED.tasks);
      s.data.tasks.forEach(ensureTaskChecklist);
      if (!s.data.holdRequests) s.data.holdRequests = [];
      if (!s.data.sessions) s.data.sessions = clone(SEED.sessions);
      if (!s.data.outbox) s.data.outbox = [];
      if (!s.data.platform || s.data.platform.v !== SEED.platform.v) s.data.platform = clone(SEED.platform);
      if (!s.data.auditLogs) s.data.auditLogs = clone(SEED.auditLogs);
      // Nhật ký lưu từ bản cũ còn đuôi tên nghị định thì bỏ đi khi hiển thị
      if (Array.isArray(s.data.auditLogs)) s.data.auditLogs.forEach(function (a) { if (a && typeof a.action === 'string') a.action = a.action.replace(/ \(N\u0110 13\)$/, ''); });
      if (!s.data.alertSteps) s.data.alertSteps = clone(SEED.alertSteps);
      if (!Array.isArray(s.data.slotGroups)) s.data.slotGroups = clone(SEED.slotGroups);
      if (s.data.slotLayout !== SLOT_LAYOUT) { migrateSlotLayout(s.data); write(s); }
      if (!Array.isArray(s.data.lunarEvents)) s.data.lunarEvents = clone(SEED.lunarEvents);
      if (s.data.dataFix !== DATA_FIX) { migrateDataFix(s.data); write(s); }
      if (!s.data.siteConfig) s.data.siteConfig = {};
      Object.keys(SEED.siteConfig).forEach(function (k) {
        if (s.data.siteConfig[k] === undefined) s.data.siteConfig[k] = clone(SEED.siteConfig[k]);
      });
      // Dữ liệu lưu từ trước khi đổi tên: chỉ đổi khi vẫn là tên mẫu cũ, tên nhà chùa tự nhập thì giữ nguyên
      if (s.data.siteConfig.name === 'Ch\u00f9a An L\u1ea1c') s.data.siteConfig.name = SEED.siteConfig.name;
      if (s.data.siteConfig.bankHolder === 'CH\u00d9A AN L\u1ea0C (DEMO)') s.data.siteConfig.bankHolder = SEED.siteConfig.bankHolder;
      // Câu trả lời mẫu cũ nói trang công khai có hiện tên hương linh, nay đã bỏ tra cứu ở trang chủ
      [s.data.siteConfig, s.data.siteDraft].forEach(function (cfg) { ((cfg && cfg.faq) || []).forEach(function (x) { if (/^Không\. Trên trang tra cứu và tưởng niệm công khai/.test(x.a)) x.a = SEED.siteConfig.faq.find(function (f) { return f.q.indexOf('Thông tin cá nhân') === 0; }).a; }); });
      if (!isPlainObject(s.data.bankConfig)) s.data.bankConfig = {};
      Object.keys(SEED.bankConfig).forEach(function (k) {
        if (s.data.bankConfig[k] === undefined) s.data.bankConfig[k] = SEED.bankConfig[k];
      });
      if (!Array.isArray(s.data.cameras)) s.data.cameras = clone(SEED.cameras);
      if (!Array.isArray(s.data.towers) || !s.data.towers.length) s.data.towers = clone(SEED.towers);
      syncTowers(s.data.towers);
      if (addDemoGenerations(s.data)) write(s);
      ['alertRules', 'sendLogs', 'familyMembers', 'familyRequests', 'lunarReplies', 'anviExceptions', 'services', 'relicLedger', 'stocktakes', 'familyContacts', 'familyNotes', 'zaloTemplates', 'customRules', 'broadcasts', 'cameraIncidents', 'consentLogs', 'moveBatches', 'viewLinks'].forEach(function (k) { if (!Array.isArray(s.data[k])) s.data[k] = clone(SEED[k]); });
      // Bản cũ chỉ có một loại "Di dời tro cốt", hỏi nơi chuyển tới nên hiểu là chuyển khỏi chùa
      s.data.familyRequests.forEach(function (x) { if (x.kind === 'Di dời tro cốt') x.kind = MOVE_LEAVE; });
      ['quietHours', 'notifyPrefs', 'opsConfig', 'ruleRuns', 'siteDraft', 'consents'].forEach(function (k) { if (!isPlainObject(s.data[k])) s.data[k] = clone(SEED[k]); });
      Object.keys(SEED.opsConfig).forEach(function (k) { if (s.data.opsConfig[k] === undefined) s.data.opsConfig[k] = clone(SEED.opsConfig[k]); });
      if (stampMerits(s.data.meritLedger)) write(s);
      // Mẫu cảnh báo mới thêm ở bản sau, và cảnh báo bắt buộc luôn phải bật
      // Bảng giá lưu từ bản cũ chưa có giá ô đôi, gói dài hạn chưa ghi số năm
      [s.data.siteConfig, (s.data.siteDraft || {}).changes].forEach(function (cfg) {
        ((cfg && cfg.packages) || []).forEach(function (p, i) {
          var def = SEED.siteConfig.packages[i];
          if (!def || p.price2 !== undefined) return;
          p.price2 = Number(p.price) === def.price ? def.price2 : '';
          if (p.term === 'Dài hạn') { p.term = def.term; p.desc = def.desc; }
        });
      });
      SEED.alertRules.forEach(function (def) {
        var cur = s.data.alertRules.find(function (r) { return r.id === def.id; });
        if (!cur) { s.data.alertRules.push(clone(def)); return; }
        Object.keys(def).forEach(function (k) { if (cur[k] === undefined) cur[k] = clone(def[k]); });
        if (def.required) { cur.required = true; cur.enabled = true; }
      });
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
    if (attached.meritLedger) stampMerits(attached.meritLedger);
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
  // state: OK (còn nhận đơn) | FULL (đủ chỗ) | CUTOFF (đã qua hạn chốt nhận đơn). started: đã tới giờ lễ. trayClosed: hết hạn nhận đơn có mâm lễ
  function listSessions(sessions, orders) {
    var now = new Date(), today = parseViDate(getTodayVi()), mins = now.getHours() * 60 + now.getMinutes();
    var all = orders || get('orders'), ops = getOpsConfig();
    return (sessions || get('sessions')).map(function (x) {
      var cap = Number(x.cap) || 20, day = parseViDate(x.date || x.shortDate), hm = String(x.date || '').match(/(\d{1,2}):(\d{2})/);
      var booked = all.reduce(function (n, o) { return n + (o.session === x.name && o.status !== 'Đã hủy' ? orderSouls(o).length : 0); }, 0) + (Number(x.offline) || 0);
      var past = day !== null && (day < today || (day === today && Boolean(hm) && mins >= Number(hm[1]) * 60 + Number(hm[2])));
      var used = x.full && !x.status ? cap : Math.min(cap, booked), left = cap - used;
      var at = sessionParts(x.date), stop = at ? at.at - ops.cutoffSo * 3600000 : null, trayStop = at ? at.at - ops.cutoffTray * 3600000 : null;
      var closed = past || (stop !== null && now.getTime() >= stop), state = closed || x.status ? 'CUTOFF' : (left ? 'OK' : 'FULL'), trayClosed = closed || (trayStop !== null && now.getTime() >= trayStop);
      return { name: x.name, date: x.date, shortDate: x.shortDate, desc: x.desc, cap: cap, used: used, left: left, day: day, state: state, status: x.status || '', closeReason: x.closeReason || '', started: past, trayClosed: trayClosed, cutoffAt: stop === null ? '' : fmtStamp(stop), trayCutoffAt: trayStop === null ? '' : fmtStamp(trayStop),
        note: x.status ? (x.status === 'Đã hủy' ? 'Đã hủy' : 'Đã hoàn thành') : state === 'CUTOFF' ? 'Đã hết hạn nhận đơn' : (state === 'FULL' ? 'Đã đủ ' + cap + '/' + cap + ' hồ sơ' : 'Còn ' + left + ' chỗ' + (trayClosed ? ', hết hạn đặt mâm lễ' : '')) };
    }).sort(function (a, b) {
      return ((a.state === 'CUTOFF') - (b.state === 'CUTOFF')) || ((a.day === null ? Infinity : a.day) > (b.day === null ? Infinity : b.day) ? 1 : -1);
    });
  }
  // Nạp ô chọn khóa lễ (giá trị "tên|ngày|trạng thái"), giữ lựa chọn đang có, mặc định là khóa lễ gần nhất còn chỗ
  // service: chỉ hiện khóa lễ hợp với dịch vụ đang chọn
  function fillSessionSelect(sel, service) {
    var list = listSessions().filter(function (x) { return !x.status && serviceFits(service, x); }), keep = sel.value.split('|').slice(0, 2).join('|'), key = function (x) { return x.name + '|' + x.shortDate; };
    sel.replaceChildren.apply(sel, list.map(function (x) { return new Option(x.name + ' - ' + x.shortDate + ' (' + x.note + ')', key(x) + '|' + x.state); }));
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
      // Mô tả mẫu cũ khi Ban hộ tự còn được đối soát
      if (def.id === 'banhotu' && cur.desc === 'Giám sát vận hành & duyệt đối soát') cur.desc = def.desc;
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
  var liveDemoAccounts = DEMO_ACCOUNTS.filter(function (a) { return a.id !== 'thanhvien'; }).map(function (def) {
    var out = clone(def);
    ['name', 'phone', 'pass', 'role', 'desc'].forEach(function (k) {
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
    return a && !a.locked ? setSession(Object.assign(sessionOf(a), extra || {})) : null;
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
    if (next.trim().length < 6) return { ok: false, error: 'Mật khẩu mới cần ít nhất 6 ký tự.' };
    if (next !== next.trim()) return { ok: false, error: 'Mật khẩu mới không được có khoảng trắng ở đầu hoặc cuối.' };
    if (next === a.pass) return { ok: false, error: 'Mật khẩu mới phải khác mật khẩu hiện tại.' };
    a.pass = next; delete a.mustChangePass;
    if (!writeAccountsBox(accs)) return { ok: false, error: NOT_SAVED };
    setSession(Object.assign({}, sess, { accountId: a.id }));
    return { ok: true };
  }

  function getSession() {
    try {
      var raw = global.localStorage.getItem(SESSION_KEY), sess = raw ? JSON.parse(raw) : null;
      // Tài khoản vừa bị khóa thì phiên đang mở cũng hết hiệu lực
      if (sess && sess.accountId && isInternalSide(sess.role) && (getAccount(sess.accountId) || {}).locked) { clearSession(); return null; }
      return sess;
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

  var PLATFORM_ROLE = 'Quản trị nền tảng';
  // 9 phân hệ A–I; phân hệ A (sơ đồ) là phần lõi của mọi gói
  var PLATFORM_MODULES = [
    { id: 'A', name: 'Sơ đồ ô / mộ', core: true }, { id: 'B', name: 'Lưu giữ & hợp đồng' }, { id: 'C', name: 'Hồ sơ & thân nhân' },
    { id: 'D', name: 'Lịch âm & lễ' }, { id: 'E', name: 'Đặt lễ & dịch vụ' }, { id: 'F', name: 'VietQR & công đức' },
    { id: 'G', name: 'Khóa lễ & Sớ' }, { id: 'H', name: 'Camera & ảnh' }, { id: 'I', name: 'Cảnh báo 5 bước' }
  ];
  // Số liệu của chùa đang chạy demo được đếm từ dữ liệu thật, chỉ trả về con số
  function getPlatform() {
    var s = ensure(), d = s.data, p = clone(d.platform);
    p.temples.forEach(function (t) {
      if (!t.live) { t.stats = t.stats || { slots: 0, used: 0, families: 0, orders: 0 }; return; }
      var st = slotStats(d.slotGroups, d.slots);
      t.stats = { slots: st.total, used: st.occupied, families: (d.profiles || []).length, orders: (d.miniOrders || []).length };
    });
    p.modules = clone(PLATFORM_MODULES);
    return p;
  }
  function platformAction(fn) {
    var sess = getSession();
    if (!sess || sess.role !== PLATFORM_ROLE) return { ok: false, error: 'Chỉ Quản trị nền tảng mới được thực hiện.' };
    return mutate(function (d) {
      var res = fn(d.platform);
      if (res.ok) d.platform.log = [{ at: new Date().toLocaleString('vi-VN'), by: sess.name, action: res.action }].concat(d.platform.log || []).slice(0, 50);
      return res;
    });
  }
  function findById(list, id) { return list.find(function (x) { return x.id === id; }); }
  function sortModules(list) { return PLATFORM_MODULES.map(function (m) { return m.id; }).filter(function (k) { return list.indexOf(k) !== -1; }).join(''); }
  function templeAction(id, fn) {
    return platformAction(function (p) {
      var t = findById(p.temples, id);
      return t ? fn(t, p) : { ok: false, error: 'Không tìm thấy đơn vị.' };
    });
  }
  function addTemple(f) {
    return platformAction(function (p) {
      var name = String(f.name || '').trim(), province = String(f.province || '').trim(), contact = String(f.contact || '').trim(), phone = String(f.phone || '').trim(), plan = findById(p.plans, f.plan);
      if (name.length < 3) return { ok: false, field: 'name', error: 'Vui lòng nhập tên đơn vị.' };
      if (p.temples.some(function (t) { return t.name.toLowerCase() === name.toLowerCase(); })) return { ok: false, field: 'name', error: 'Tên này đã có trong danh sách.' };
      if (!province) return { ok: false, field: 'province', error: 'Vui lòng nhập tỉnh, thành.' };
      if (!contact) return { ok: false, field: 'contact', error: 'Vui lòng nhập người liên hệ.' };
      if (!/^0[\d\s.]{8,13}$/.test(phone)) return { ok: false, field: 'phone', error: 'Số điện thoại bắt đầu bằng 0, có 9 đến 11 chữ số.' };
      if (!plan) return { ok: false, field: 'plan', error: 'Vui lòng chọn gói.' };
      var next = p.temples.reduce(function (m, t) { return Math.max(m, Number(t.id.slice(3)) || 0); }, 0) + 1;
      p.temples.push({ id: 'CH-' + String(next).padStart(2, '0'), name: name, type: f.type === 'Dòng tộc' ? 'Dòng tộc' : 'Nhà chùa', province: province, contact: contact, phone: phone, stage: 'Khởi tạo', active: true, modules: plan.modules, cap: 500, zalo: 'shared', stats: { slots: 0, used: 0, families: 0, orders: 0 } });
      return { ok: true, action: 'Thêm ' + name + ' (gói ' + plan.name + ')' };
    });
  }
  function setTempleActive(id, active) {
    return templeAction(id, function (t) {
      t.active = Boolean(active);
      return { ok: true, action: (t.active ? 'Mở lại dịch vụ cho ' : 'Tạm ngưng dịch vụ của ') + t.name };
    });
  }
  function setTemplePlan(id, planId) {
    return templeAction(id, function (t, p) {
      var plan = findById(p.plans, planId);
      if (!plan) return { ok: false, error: 'Không tìm thấy gói.' };
      t.modules = plan.modules;
      return { ok: true, action: 'Chuyển ' + t.name + ' sang gói ' + plan.name };
    });
  }
  function setTempleModule(id, moduleId, on) {
    return templeAction(id, function (t) {
      var mod = findById(PLATFORM_MODULES, moduleId);
      if (!mod) return { ok: false, error: 'Không có phân hệ này.' };
      t.modules = sortModules(t.modules.split('').filter(function (k) { return k !== moduleId; }).concat(on ? moduleId : []));
      return { ok: true, action: (on ? 'Bật' : 'Tắt') + ' phân hệ ' + moduleId + '. ' + mod.name + ' cho ' + t.name };
    });
  }
  // Đơn vị đang dùng đúng gói này được cập nhật theo gói
  function setPlanModule(planId, moduleId, on) {
    return platformAction(function (p) {
      var plan = findById(p.plans, planId), mod = findById(PLATFORM_MODULES, moduleId);
      if (!plan || !mod || mod.core) return { ok: false, error: 'Không đổi được phân hệ này.' };
      var before = plan.modules;
      plan.modules = sortModules(before.split('').filter(function (k) { return k !== moduleId; }).concat(on ? moduleId : []));
      if (p.plans.some(function (x) { return x !== plan && x.modules === plan.modules; })) return { ok: false, error: 'Gói sẽ trùng hệt một gói khác.' };
      p.temples.forEach(function (t) { if (t.modules === before) t.modules = plan.modules; });
      return { ok: true, action: (on ? 'Thêm ' : 'Bỏ ') + 'phân hệ ' + moduleId + (on ? ' vào gói ' : ' khỏi gói ') + plan.name };
    });
  }
  function setTempleMessaging(id, change) {
    return templeAction(id, function (t) {
      if (change.cap !== undefined) {
        var cap = Number(change.cap);
        if (!(cap >= 100 && cap <= 2000)) return { ok: false, error: 'Trần gửi tin từ 100 đến 2.000 tin mỗi ngày.' };
        t.cap = cap;
        return { ok: true, action: 'Đặt trần ' + cap + ' tin/ngày cho ' + t.name };
      }
      t.zalo = change.zalo === 'own' ? 'own' : 'shared';
      return { ok: true, action: 'Đổi Zalo OA của ' + t.name + ' sang ' + (t.zalo === 'own' ? 'OA riêng' : 'OA chung của nền tảng') };
    });
  }
  function reviewTemplate(code, approve) {
    return platformAction(function (p) {
      var z = p.templates.find(function (x) { return x.code === code; });
      if (!z) return { ok: false, error: 'Không tìm thấy mẫu tin.' };
      z.status = approve ? 'Đã duyệt' : 'Từ chối';
      return { ok: true, action: (approve ? 'Duyệt mẫu tin ' : 'Từ chối mẫu tin ') + code };
    });
  }

  function isInternalSide(role) { return isInternalRole(role) || role === 'Nhân viên hiện trường'; }
  // Gia đình dùng một đăng nhập. Vai Thành viên gia đình đang ẩn, đổi thành true để mở lại.
  var MEMBERS_ENABLED = false;
  function isFamilyRole(role) {
    return role === 'Người đại diện' || role === 'Thành viên gia đình';
  }

  function resolveTarget(role) {
    if (isInternalRole(role)) return '01_web_admin.html';
    if (role === 'Nhân viên hiện trường') return '03_nhan_vien_hien_truong.html';
    if (role === PLATFORM_ROLE) return '05_super_admin.html';
    return 'portal_gia_dinh.html';
  }

  var authError = '';
  function getAuthError() { return authError; }
  function authenticate(identifier, password) {
    authError = 'Số điện thoại hoặc mật khẩu chưa đúng.';
    var q = String(identifier || '').trim().toLowerCase().replace(/\s+/g, '');
    var p = String(password || '');
    if (!q || !p) return null;
    var accs = getAccounts();
    for (var i = 0; i < accs.length; i++) {
      var a = accs[i];
      var phoneNorm = String(a.phone || '').replace(/\s+/g, '').toLowerCase();
      var idNorm = String(a.id || '').toLowerCase();
      if ((q === phoneNorm || q === idNorm) && a.pass === p) {
        if (a.locked) { authError = a.group === 'family' ? 'Tài khoản này đã khóa vì quyền đại diện đã được chuyển. Vui lòng liên hệ nhà chùa.' : 'Tài khoản này đã bị khóa. Vui lòng liên hệ Trụ trì.'; return null; }
        if (!MEMBERS_ENABLED && a.role === 'Thành viên gia đình') { authError = 'Gia đình nay dùng chung một đăng nhập của Người đại diện. Người thân xem lễ bằng link gia đình gửi.'; return null; }
        authError = '';
        return setSession(sessionOf(a));
      }
    }
    return null;
  }

  function registerAccount(payload) {
    var phoneClean = String(payload.phone || '').replace(/\s+/g, '');
    if (!phoneOk(phoneClean)) return { ok: false, error: 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.' };
    var accs = getAccounts();
    if (phoneTaken(accs, phoneClean)) return { ok: false, error: 'Số điện thoại này đã được đăng ký tài khoản.' };
    var slotRef = String(payload.slotRef || '').trim();
    // SĐT trùng với người đại diện của một hồ sơ sẵn có thì cũng phải qua Ban Tri khách xác minh
    var claimed = view('profiles').find(function (p) { return !p.mergedInto && phoneKey(p.phone) && phoneKey(p.phone) === phoneKey(phoneClean); });
    if (claimed && !slotRef) slotRef = isSlotCode(claimed.slot) ? claimed.slot : claimed.id;
    // Người thân được mời: vào danh sách chờ người đại diện duyệt, không tự nhận quyền chủ hồ sơ
    var invite = MEMBERS_ENABLED && !claimed && view('familyMembers').find(function (m) { return m.status === 'Đã mời' && phoneKey(m.phone) === phoneKey(phoneClean); });
    if (invite) slotRef = '';
    var pendingVerify = invite ? true : payload.pendingVerify !== undefined ? Boolean(payload.pendingVerify) || Boolean(claimed) : Boolean(slotRef);
    var role = invite ? 'Thành viên gia đình' : 'Người đại diện';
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
      desc: invite ? 'Thành viên gia đình (chờ người đại diện duyệt)' : pendingVerify ? 'Người đại diện mới (chờ xác minh liên kết hồ sơ)' : 'Người đại diện mới (chưa gắn ô lưu giữ)'
    };
    if (invite) newAcc.inviteWait = true;
    accs.unshift(newAcc);
    writeAccountsBox(accs);
    if (invite) mutate(function (d) {
      var m = d.familyMembers.find(function (x) { return x.id === invite.id; });
      m.accountId = newAcc.id; m.status = 'Chờ duyệt';
      return { ok: true };
    });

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
  // draft = true: lấy bản nháp đè lên bản đang hiển thị (dùng cho Xem trước)
  function getSiteConfig(draft) {
    var d = ensure().data, raw = d.siteConfig || {};
    if (draft === true && d.siteDraft && d.siteDraft.changes) raw = Object.assign({}, raw, d.siteDraft.changes);
    var def = SEED.siteConfig;
    var out = {};
    Object.keys(def).forEach(function (k) {
      if (['packages', 'images', 'texts', 'faq', 'blocks'].indexOf(k) !== -1) return;
      var v = String(raw[k] === undefined || raw[k] === null ? '' : raw[k]).trim();
      out[k] = v || def[k];
    });
    out.packages = def.packages.map(function (dp, i) {
      var p = (raw.packages || [])[i] || {};
      return {
        name: String(p.name || '').trim() || dp.name,
        term: String(p.term || '').trim() || dp.term,
        price: Number(p.price) > 0 ? Number(p.price) : dp.price,
        // Chưa điền giá ô đôi thì tạm tính 1,75 lần ô đơn, làm tròn triệu
        price2: Number(p.price2) > 0 ? Number(p.price2) : (Number(p.price) > 0 && Number(p.price) !== dp.price ? Math.round(Number(p.price) * 1.75 / 1e6) * 1e6 : dp.price2),
        desc: String(p.desc || '').trim() || dp.desc
      };
    });
    out.images = isPlainObject(raw.images) ? clone(raw.images) : {};
    out.texts = {};
    Object.keys(def.texts).forEach(function (k) { out.texts[k] = String((raw.texts || {})[k] || '').trim() || def.texts[k]; });
    out.faq = clone(Array.isArray(raw.faq) ? raw.faq : def.faq).filter(function (x) { return String(x.q || '').trim() && String(x.a || '').trim(); });
    out.blocks = clone(Array.isArray(raw.blocks) ? raw.blocks : []);
    return out;
  }

  function hasSiteDraft() { return Boolean((ensure().data.siteDraft || {}).changes); }
  // Chỉ nhận liên kết an toàn: trang trong hệ thống, mục trên trang chủ, http(s), gọi điện, email. Sai thì trả về ''
  function safeLink(url) {
    var u = String(url || '').trim();
    return /^(https?:\/\/[^\s]+|tel:[+\d\s.]+|mailto:[^\s]+@[^\s]+|#[\w-]+|[\w-]+\.html([?#][^\s]*)?)$/i.test(u) ? u : '';
  }

  function termYears(term) {
    var m = String(term || '').match(/(\d+)\s*năm/i);
    return m ? Number(m[1]) : 0;
  }

  // Gói dùng cho gia hạn: ưu tiên gói 5 năm, nếu chùa đã đổi thời hạn thì lấy gói có thời hạn đầu tiên
  // Bảng giá theo loại ô: price là giá phải trả của loại ô đó
  function listPackages(type) {
    return getSiteConfig().packages.map(function (p) { if (type === 'Ô đôi') p.price = p.price2; return p; });
  }
  function slotTypeOf(code) { var s = isSlotCode(code) ? findSlot(view('slotGroups'), view('slots'), code) : null; return s ? s.type : 'Ô đơn'; }
  // Đổ các gói vào ô chọn theo loại ô, giữ nguyên gói đã chọn. Dòng chọn chỉ ghi thời hạn, số tiền hiện bên dưới.
  function fillPackages(sel, type) {
    var html = listPackages(type).map(function (p) { return '<option value="' + escDoc(p.term + '|' + p.price + '|' + dueForTerm(p.term)) + '">' + escDoc(p.term) + '</option>'; }).join('');
    if (sel.dataset.src !== html) {
      var i = Math.max(0, sel.selectedIndex);
      sel.innerHTML = html; sel.dataset.src = html; sel.selectedIndex = i;
    }
    sel.dataset.slotType = type;
    var note = sel.parentNode.querySelector('[data-pkg-price]');
    if (!note) {
      note = document.createElement('p');
      note.setAttribute('data-pkg-price', '');
      note.setAttribute('aria-live', 'polite');
      note.className = 'mt-1 text-[11px] text-wood-700';
      sel.parentNode.appendChild(note);
      var show = function () {
        var v = String(sel.value || '').split('|');
        note.textContent = v[1] ? 'Phí lưu giữ ' + String(sel.dataset.slotType || 'Ô đơn').toLowerCase() + ': ' + fmtMoney(Number(v[1])) : '';
      };
      sel.addEventListener('change', show);
      if (sel.form) sel.form.addEventListener('reset', function () { setTimeout(show, 0); });
      sel.showPackagePrice = show;
    }
    sel.showPackagePrice();
  }
  function getRenewPackage(code) {
    var pk = listPackages(slotTypeOf(code));
    return pk.find(function (p) { return termYears(p.term) === 5; })
      || pk.find(function (p) { return termYears(p.term) > 0; })
      || clone(SEED.siteConfig.packages[0]);
  }

  function priceForTerm(term, code) {
    var key = String(term || '').trim().toLowerCase();
    var p = listPackages(slotTypeOf(code)).find(function (x) { return x.term.toLowerCase() === key; });
    return p ? p.price : getRenewPackage(code).price;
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
    return applyTowerState(own ? Object.assign(buildSlot(loc.group, loc.n, true), own) : buildSlot(loc.group, loc.n));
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
        out.push(applyTowerState(s));
      }
    });
    return out;
  }

  // Nhóm trạng thái dùng chung cho trang chủ và Web Admin; "Chờ an vị" đã có người nhận nên tính vào đang giữ chỗ
  function slotGroupState(state) {
    if (state === 'Trống') return 'empty';
    if (state === MAINTENANCE) return 'fix';
    return state === 'Đang giữ chỗ' || state === 'Chờ an vị' || state === MOVING ? 'hold' : 'done';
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
  // "Phòng 1 - Khu ô đôi"
  function roomLabel(groups, tower, floor, room) {
    var t = roomType(groups, tower, floor, room);
    return 'Phòng ' + room + (t ? ' - Khu ' + t.toLowerCase() : '');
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

  // ---------- Quản lý tháp ----------
  function listTowers() {
    var groups = view('slotGroups'), all = listSlots(groups, view('slots'));
    return (ensure().data.towers || []).map(function (t) {
      var mine = all.filter(function (x) { return x.tower === t.code; });
      return { code: t.code, name: t.name, closed: Boolean(t.closed), total: mine.length, used: mine.filter(function (x) { return !isSlotFree(x); }).length,
        hasGroups: groups.some(function (g) { return g.tower === t.code; }) };
    });
  }
  function saveTower(p) {
    return mutate(function (d) {
      var code = String(p.code || '').trim().toUpperCase(), name = String(p.name || '').trim().replace(/\s+/g, ' ');
      var cur = d.towers.find(function (t) { return t.code === code; });
      if (p.isNew && cur) return { ok: false, error: 'Mã tháp ' + code + ' đã có.' };
      if (!/^[A-Z]{2,4}$/.test(code)) return { ok: false, error: 'Mã tháp gồm 2-4 chữ cái không dấu, ví dụ DT.' };
      if (name.length < 2 || name.length > 40 || /[<>"&]/.test(name)) return { ok: false, error: 'Tên tháp từ 2 đến 40 ký tự, không dùng < > " &.' };
      if (d.towers.some(function (t) { return t.code !== code && t.name.toLowerCase() === name.toLowerCase(); })) return { ok: false, error: 'Tên tháp này đã có.' };
      var before = cur ? cur.name : '';
      if (cur) cur.name = name; else d.towers.push({ code: code, name: name, closed: false });
      syncTowers(d.towers);
      addAudit(d, p.actor, cur ? 'Đổi tên tháp' : 'Thêm tháp', code, cur ? before + ' → ' + name : name);
      return { ok: true };
    });
  }
  function setTowerClosed(code, closed, actor) {
    return mutate(function (d) {
      var t = d.towers.find(function (x) { return x.code === code; });
      if (!t) return { ok: false, error: 'Không tìm thấy tháp.' };
      t.closed = Boolean(closed);
      syncTowers(d.towers);
      addAudit(d, actor, closed ? 'Ngừng dùng tháp' : 'Dùng lại tháp', code, t.name);
      return { ok: true };
    });
  }
  function removeTower(code, actor) {
    return mutate(function (d) {
      var t = d.towers.find(function (x) { return x.code === code; });
      if (!t) return { ok: false, error: 'Không tìm thấy tháp.' };
      if (d.slotGroups.some(function (g) { return g.tower === code; })) return { ok: false, error: t.name + ' còn dãy ô. Hãy xóa hết dãy ô trước (dãy còn hương linh sẽ không xóa được).' };
      if (d.towers.length === 1) return { ok: false, error: 'Cần giữ lại ít nhất một tháp.' };
      d.towers = d.towers.filter(function (x) { return x.code !== code; });
      syncTowers(d.towers);
      addAudit(d, actor, 'Xóa tháp', code, t.name);
      return { ok: true };
    });
  }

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
        if (openException(d, c.id)) return fail('', 'Nhân viên đã báo không quét được QR, đang chờ Trụ trì duyệt nên chưa đổi lịch được.');
        if (c.nvVerified) return fail('', 'Nhân viên đã xác nhận an vị tại ô ' + code + ', không đổi lịch được nữa.');
        var lackDocs = c.resumeState ? [] : docsGap(c);
        if (lackDocs.length) return fail('', 'Chưa lên lịch an vị được: còn thiếu ' + lackDocs.map(function (x) { return x.label; }).join(', ') + '. Cần đối chiếu bản gốc, hoặc Trụ trì duyệt ngoại lệ.');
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
      if (!activeStaff().some(function (a) { return a.name === staff; })) return fail('staff', 'Vui lòng chọn nhân viên phụ trách.');

      var date = day[3] + '/' + day[2] + '/' + day[1], when = (time ? time + ' ' : '') + date, isNew = !t, moved = Boolean(c && c.scheduled);
      if (isNew) {
        var s = d.slots.find(function (x) { return x.code === code; }), id = uniqueCode(d.tasks, 'id', 'NV-', 10, 89);
        var who = c ? c.soul : ((s && (s.dharma || s.soul)) || code);
        t = { id: id, type: type, title: c ? 'Lễ an vị ' + who : type + ' - ' + who, dharmaName: who, slot: code, orderCode: c ? c.id : id, status: 'Mới giao', completedAt: null, ref: code };
        d.tasks.unshift(t);
      } else if (t.staff !== staff || String(t.deadline || '').replace(/hôm nay.*/i, getTodayVi()) !== when) t.status = 'Mới giao';   // đổi người hoặc đổi giờ thì nhân viên phải nhận lại
      if (t.issue) { t.lastIssue = t.issue; delete t.issue; t.status = 'Mới giao'; }   // sửa lại việc nghĩa là sự cố đã được xử lý
      t.checklist = buildTaskChecklist(type, p.checklist, t.checklist);
      t.deadline = t.due = when; t.staff = staff; t.note = String(p.note || '').trim().slice(0, 300);
      if (c) {
        c.state = 'Chờ an vị'; c.scheduled = true; c.anvi = { date: date, time: time, staff: staff };
        d.slots.forEach(function (x) { if (x.code === code) x.state = 'Chờ an vị'; });
        d.profiles.forEach(function (x) { if (x.slot === code && !x.mergedInto) x.state = 'Chờ kích hoạt'; });
      }
      addAudit(d, p.actor, c ? (moved ? 'Đổi lịch an vị' : 'Lên lịch an vị') : (isNew ? 'Giao việc hiện trường' : 'Sửa việc hiện trường'), c ? c.id : t.id,
        'Ô ' + code + ' - ' + when + ' - Giao ' + staff + ' - Checklist ' + t.checklist.length + ' mục');
      return { ok: true, taskId: t.id, contractId: c ? c.id : '', when: when, staff: staff, isNew: isNew, moved: moved };
    });
  }

  // Mã hợp đồng, đơn lễ mang năm hiện tại
  function codePrefix(kind) { return 'ALS-' + kind + '-' + getTodayVi().slice(6) + '-'; }
  function uniqueCode(list, field, prefix, min, span) {
    // Đánh số tiếp theo số lớn nhất đang có, không bắt đầu thấp hơn min
    var top = (list || []).reduce(function (a, x) {
      var v = String(x[field] || ''), n = v.indexOf(prefix) === 0 && /^\d+$/.test(v.slice(prefix.length)) ? Number(v.slice(prefix.length)) : 0;
      return Math.max(a, n);
    }, 0);
    return prefix + (/^ALS-/.test(prefix) ? String(Math.max(min, top + 1)).padStart(3, '0') : Math.max(min, top + 1));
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

  function checkDeathDate(v) {
    var x = readFullDate(v);
    return x && x.jd > readFullDate(getTodayVi()).jd ? 'Ngày mất không được sau hôm nay.' : '';
  }
  // Người liên hệ thứ hai: không bắt buộc, nhưng đã khai thì phải đủ tên và số điện thoại khác người đại diện
  function readContact2(x, mainPhone) {
    var name = String((x && x.name) || '').trim(), phone = String((x && x.phone) || '').trim();
    if (!name && !phone) return { value: null };
    if (!name || !phone) return { error: 'Người liên hệ thứ hai cần có đủ họ tên và số điện thoại.' };
    if (!phoneOk(phone)) return { error: 'Số điện thoại người liên hệ thứ hai cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.' };
    if (phoneKey(phone) === phoneKey(mainPhone)) return { error: 'Số của người liên hệ thứ hai phải khác số người đại diện.' };
    return { value: { name: name, phone: fmtPhone(phone) } };
  }
  function registerSlotHold(payload) {
    var up = familyFileMetas(payload.files, payload.rep);
    if (!up.ok) return up;
    if (!phoneOk(payload.phone)) return { ok: false, error: 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.' };
    var idNo = String(payload.cccd || '').replace(/\s/g, '');
    if (idNo && !/^\d{12}$/.test(idNo)) return { ok: false, error: 'Số CCCD cần đủ 12 chữ số, hoặc để trống và mang bản gốc tới chùa.' };
    var badDay = checkDeathDate(payload.solar) || (payload.soul2 ? checkDeathDate(payload.soul2.solar) : '');
    if (badDay) return { ok: false, error: badDay };
    var c2 = readContact2(payload.contact2, payload.phone);
    if (c2.error) return { ok: false, error: c2.error };
    persist();
    var s = ensure();
    var d = s.data;
    var sl = materializeSlot(d.slotGroups, d.slots, payload.slotCode);
    if (!sl) return { ok: false, error: 'Mã ô ' + payload.slotCode + ' không tồn tại trên sơ đồ.' };
    if (sl.state !== 'Trống') {
      return { ok: false, error: 'Ô ' + payload.slotCode + ' không còn trống.' };
    }
    var holder = getSession(), feeNow = priceForTerm(payload.pkg, payload.slotCode);   // giá theo loại ô, không lấy số trang gửi lên
    var contractCode = payload.contractCode || uniqueCode(d.contracts, 'id', codePrefix('HD'), 1, 75);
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
      soul: (payload.souls || [{ name: payload.soulFull, dharma: payload.dharmaFull }]).map(function (x) { return x.name + (x.dharma && ['-', 'Đang cập nhật'].indexOf(x.dharma) === -1 ? ' (' + x.dharma + ')' : ''); }).join(' & '),
      rep: payload.rep,
      pkg: payload.pkg,
      fee: feeNow,
      due: dueForTerm(payload.pkg),
      contact2: c2.value,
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
      solar: normDeathDate(payload.solar) || 'Chưa cập nhật',
      age: Number(payload.age) || 0,
      slot: payload.slotCode,
      rep: payload.rep,
      phone: payload.phone,
      cccd: idNo,
      members: 0,
      state: 'Chờ thanh toán',
      hasPhoto: Boolean(payload.hasPhoto) || up.files.some(function (f) { return f.type === 'portrait'; })
    });
    if (payload.soul2 && soulKeys(payload.soulFull).length > 1) d.profiles[0].soul2 = { lunar: payload.soul2.lunar || 'Chưa cập nhật', solar: normDeathDate(payload.soul2.solar) || 'Chưa cập nhật', age: Number(payload.soul2.age) || 0 };
    d.transactions = d.transactions || [];
    d.transactions.unshift({
      id: txId,
      order: contractCode,
      method: 'VietQR',
      expected: feeNow,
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
      [[c.id, 'Phí lưu giữ'], [c.id + '-GH', 'Gia hạn'], [c.id + '-DO', 'Phí đổi ô']].forEach(function (x) {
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
        var ct = renewContractIn(d, tx.order) || d.contracts.find(function (c) { return c.id === tx.order || c.id + '-DO' === tx.order; });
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
      // Tiền thừa là của gia đình: phải hỏi trước, không tự ghi thành công đức
      var over = Number(t.actual || 0) - Number(t.expected || 0), sNote = String((p && p.surplusNote) || '').trim();
      if (over > 0) {
        if (!p || ['gift', 'return'].indexOf(p.surplus) === -1) return { ok: false, field: 'surplus', error: 'Khoản này thừa ' + fmtMoney(over) + '. Vui lòng chọn cách gia đình muốn xử lý.' };
        if (!sNote) return { ok: false, field: 'surplus', error: 'Vui lòng ghi ai đã xác nhận.' };
        t.surplusNote = sNote;
        if (p.surplus === 'return') { t.returned = over; if (p.approve) t.returnOk = p.approve; t.actual = Number(t.expected || 0); }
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
      var mv = full && d.familyRequests.find(function (x) { return x.feeOrder === t.order && x.status === 'Chờ thu phí'; });
      if (mv) mv.status = 'Chờ chuyển ô';
      if (full && posted > 0) {
        var text = 'Nhà chùa đã nhận đủ tiền cho ' + t.order + (renewed ? ', hạn mới đến ' + rc.due : '') + '.';
        var payer = (c && d.profiles.find(function (x) { return !x.mergedInto && x.slot === c.slot; })) || (mv && resolveProfile(mv.profileId, d.profiles));
        if (o) noticeOrder(d, 'payment-received', o, { content: text }); else if (payer) noticeProfile(d, 'payment-received', payer, { ref: t.order, content: text });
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
      var pkg = listPackages(slotTypeOf(c.slot)).find(function (x) { return x.term === p.term; });
      if (!pkg) return { ok: false, error: 'Vui lòng chọn gói gia hạn có trong bảng giá.' };
      var code = c.id + '-GH', open = d.transactions.find(function (t) { return t.order === code && isTxOpen(t); });
      if (open) return { ok: false, error: 'Hợp đồng ' + c.id + ' đã có phiếu gia hạn ' + open.id + ' đang chờ đối soát.' };
      var t = counterTx(d, p, code, pkg.price);
      t.renewTerm = pkg.term;
      addAudit(d, p.actor, 'Lập phiếu gia hạn tại quầy', c.id, 'Gói ' + pkg.term + ' - ' + fmtMoney(pkg.price) + ' - ' + p.method + ' - Phiếu ' + t.id + ' chờ Thủ quỹ đối soát');
      return { ok: true, tx: clone(t) };
    });
  }

  function createCounterOrder(order, p) {
    return mutate(function (d) {
      var amount = Number(order.amount || 0), t = null, late = checkSessionFor(order.session, orderSouls(order).length, Boolean(order.tray), order.serviceId ? getService(order.serviceId) : null);
      if (late) return { ok: false, error: late };
      if (!Number.isInteger(amount) || amount < 0) return { ok: false, error: 'Số tiền của đơn không hợp lệ.' };
      if (amount > 0 && COUNTER_METHODS.indexOf(p.method) === -1) return { ok: false, error: 'Vui lòng chọn hình thức thu.' };
      var o = Object.assign({}, order, { code: uniqueCode(d.orders.concat(d.miniOrders || []), 'code', codePrefix('DL'), 130, 69), amount: amount });
      if (amount > 0) t = counterTx(d, p, o.code, amount);
      o.status = !t ? 'Đã xác nhận' : (t.status === 'Chờ đối soát' ? 'Chờ đối soát' : 'Chờ chuyển khoản');
      d.orders.unshift(o);
      addAudit(d, p.actor, 'Tạo đơn tại quầy', o.code, t ? fmtMoney(amount) + ' - ' + p.method + ' - Phiếu ' + t.id + ' chờ Thủ quỹ đối soát' : 'Cúng dường tùy tâm, không thu trước');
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
    if (isTempKept(c)) return fail('Hũ cốt đang tạm gửi tại chùa (' + c.tempKeep.no + '). Cần trả lại cho gia đình và ghi sổ trước khi hủy giữ chỗ.');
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
      addAudit(d, p.actor, 'Hủy giữ chỗ', c.id, 'Ô ' + code + ' → Trống' + (r.openTx.length ? ' - Đóng phiếu ' + r.openTx.map(function (t) { return t.id; }).join(', ') : '') + (r.reported ? ' - Đã kiểm tra chưa nhận tiền' : '') + ' - Lý do: ' + reason);
      return { ok: true, contractId: c.id, slotCode: code };
    });
  }

  // ==================== DI DỜI ====================
  // Kiểm tra trước, chưa đổi dữ liệu. newSlot rỗng = đưa tro cốt ra khỏi chùa.
  function openMoveRequest(d, profileId) { return d.familyRequests.find(function (x) { return (x.kind === MOVE_SLOT || x.kind === MOVE_LEAVE) && x.profileId === profileId && isRequestOpen(x); }); }
  // Trả các ô đang giữ cho một việc đổi ô về Trống. ref: mã yêu cầu hoặc mã hợp đồng
  function releaseMovedSlots(slots, ref) {
    slots.forEach(function (s) { if (s.state === MOVING && s.moveRef === ref) { s.state = 'Trống'; delete s.moveRef; } });
  }
  // Gia đình đã gửi yêu cầu thì phải đi đúng các bước của yêu cầu đó
  function moveRequestBlock(r, to) {
    if (!r) return '';
    if (r.status === 'Tạm dừng') return 'Yêu cầu ' + r.code + ' đang tạm dừng: ' + r.pauseReason + '. Cần mở lại trước.';
    if (r.kind === MOVE_LEAVE) return to ? 'Gia đình đang xin chuyển khỏi chùa (' + r.code + '). Cần xử lý yêu cầu đó trước.' : '';
    if (!to) return 'Gia đình đang xin đổi ô trong chùa (' + r.code + '). Cần xử lý yêu cầu đó trước.';
    if (r.status !== 'Chờ chuyển ô') return 'Yêu cầu ' + r.code + ' đang ở bước "' + r.status + '", chưa chuyển ô được.';
    return r.proposal.slot === to ? '' : 'Gia đình đã đồng ý ô ' + r.proposal.slot + ', không phải ô ' + to + '.';
  }
  function planRelocation(d, profileId, newSlot, skipRequest) {
    var fail = function (msg) { return { ok: false, error: msg }; };
    var p = d.profiles.find(function (x) { return x.id === profileId; });
    if (!p || p.mergedInto) return fail('Hồ sơ này không còn hiệu lực.');
    if (p.state === 'Đã bảo lưu') return fail('Hồ sơ này đã di dời trước đó.');
    var ask = openMoveRequest(d, p.id), block = skipRequest ? '' : moveRequestBlock(ask, String(newSlot || '').trim().toUpperCase());
    if (block) return fail(block);
    var old = isSlotCode(p.slot) ? p.slot : '', found = old ? findSlot(d.slotGroups, d.slots, old) : null;
    if (!found || isSlotFree(found)) return fail('Hồ sơ chưa gắn với ô đang sử dụng nên không thể di dời.');
    if (!sharesSoul(found.soul, p.name) && personKey(found.rep) !== personKey(p.rep)) return fail('Thông tin hồ sơ không khớp người đang ở ô ' + old + '. Vui lòng kiểm tra lại mã ô.');
    var other = d.profiles.find(function (x) { return x !== p && !x.mergedInto && x.state !== 'Đã bảo lưu' && x.slot === old; });
    if (other) return fail('Ô ' + old + ' còn gắn hồ sơ ' + other.id + ' (' + other.name + '). Vui lòng gộp hoặc sửa hồ sơ đó trước.');
    var batch = batchHolding(d, old);
    if (batch) return fail('Ô ' + old + ' đang nằm trong đợt chuyển ô ' + batch.id + '. Bỏ ô này khỏi đợt rồi mới xử lý riêng.');
    var c = activeContract(d.contracts, old), to = String(newSlot || '').trim().toUpperCase();
    var openTx = c ? d.transactions.filter(function (t) { return (t.order === c.id || t.order === c.id + '-GH' || t.order === c.id + '-DO') && isTxOpen(t); }) : [];
    if (to) {
      var target = findSlot(d.slotGroups, d.slots, to);
      if (!target) return fail('Mã ô ' + to + ' không có trên sơ đồ.');
      if (to === old) return fail('Ô mới phải khác ô hiện tại.');
      var mine = target.state === MOVING && ask && target.moveRef === ask.code;
      if (!mine && (target.state !== 'Trống' || hasPendingHold(d, to))) return fail('Ô ' + to + ' không còn trống.');
      if ((found.souls || []).length > 1 && target.type !== 'Ô đôi') return fail('Ô ' + old + ' đang có hai hương linh nên ô mới phải là ô đôi.');
    } else {
      if (isTempKept(c)) return fail('Hũ cốt đang tạm gửi, chưa an vị tại ô. Hãy dùng nút Trả hũ tạm gửi ở mục Lưu giữ & An vị.');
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

  // opts khi rời chùa: checks { idChecked, agreed, moneySettled }, handover { dest, person, relation, phone, condition }
  function checkHandover(opts) {
    var h = (opts && opts.handover) || {}, k = (opts && opts.checks) || {}, has = function (v) { return Boolean(String(v || '').trim()); };
    if (!has(h.dest)) return 'Vui lòng nhập nơi chuyển tới.';
    if (!has(h.person)) return 'Vui lòng nhập người nhận tro cốt.';
    if (!phoneOk(h.phone)) return 'Số điện thoại người nhận cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.';
    if (!has(h.condition)) return 'Vui lòng ghi tình trạng hũ cốt khi bàn giao.';
    if (!k.idChecked) return 'Cần đối chiếu CCCD bản gốc của người đại diện và người nhận.';
    if (!k.agreed) return 'Cần xác nhận gia đình đã thống nhất. Nếu còn tranh chấp thì chưa bàn giao.';
    if (!k.moneySettled) return 'Cần chốt các khoản thu và hoàn với Thủ quỹ trước khi bàn giao.';
    return '';
  }
  function relocateProfile(profileId, opts) {
    return mutate(function (d) {
      var r = planRelocation(d, profileId, opts && opts.newSlot), reason = String((opts && opts.reason) || '').trim();
      if (!r.ok) return r;
      if (!reason) return { ok: false, error: 'Vui lòng nhập lý do di dời.' };
      var lack = r.newSlot ? '' : checkHandover(opts), voucher = '';
      if (lack) return { ok: false, error: lack };
      var p = r.profile, c = r.contract, from = materializeSlot(d.slotGroups, d.slots, r.oldSlot), mark = { at: getTodayVi(), from: r.oldSlot, to: r.newSlot, reason: reason };
      if (r.newSlot) {
        d.relicLedger.unshift({ no: relicNo(d), kind: 'Chuyển ô', date: getTodayVi(), time: fmtStamp(Date.now()).slice(0, 5), soul: p.name + (dharmaText(p.dharma) ? ' (' + dharmaText(p.dharma) + ')' : ''), slot: r.oldSlot + ' → ' + r.newSlot, contractId: c ? c.id : '', profileId: p.id, person: p.rep, relation: '', phone: p.phone, idChecked: false, condition: '', items: '', staff: '', note: reason, by: (opts && opts.actor) || '' });
        var to = materializeSlot(d.slotGroups, d.slots, r.newSlot), keeping = KEEPING_STATES.indexOf(from.state) !== -1;
        ['soul', 'dharma', 'rep', 'souls', 'state'].forEach(function (k) { to[k] = from[k]; });
        delete to.moveRef;
        p.slot = r.newSlot;
        if (c) {
          c.slot = r.newSlot;
          // Sang ô mới phải quét QR lại tại ô đó rồi mới trở về trạng thái cũ
          if (keeping) { c.resumeState = c.state; c.state = to.state = 'Chờ an vị'; c.scheduled = true; delete c.anvi; p.state = 'Chờ kích hoạt'; }
          c.nvVerified = false; delete c.anviException;
          c.moves = (c.moves || []).concat(mark);
        }
        // Việc quét bổ sung ở ô cũ không còn cần: ô mới có việc an vị quét QR riêng
        d.tasks = d.tasks.filter(function (t) { return !(t.type === RESCAN_TYPE && t.slot === r.oldSlot && !isTaskFinished(t)); });
        r.tasks.forEach(function (t) { t.slot = r.newSlot; if (t.ref === r.oldSlot) t.ref = r.newSlot; if (t.status === 'Chờ duyệt ngoại lệ') t.status = 'Mới giao'; });
        r.orders.forEach(function (o) { o.slot = r.newSlot; });
        d.lunarEvents.forEach(function (ev) { ['title', 'desc'].forEach(function (k) { ev[k] = String(ev[k] || '').split(r.oldSlot).join(r.newSlot); }); });
        if (c && c.scheduled && !r.tasks.some(function (t) { return t.type === 'Lễ an vị'; })) {
          var task = { id: uniqueCode(d.tasks, 'id', 'NV-', 10, 89), type: 'Lễ an vị', title: 'An vị tại ô mới ' + p.name, dharmaName: p.dharma || p.name, slot: r.newSlot, orderCode: c.id, deadline: 'Hôm nay', note: 'Chuyển từ ô ' + r.oldSlot + ' sang ô ' + r.newSlot + '. Quét QR tại ô mới.', status: 'Mới giao', completedAt: null, ref: r.newSlot, staff: (getAccount('nhanvien') || {}).name || '', due: 'Hôm nay' };
          ensureTaskChecklist(task);
          d.tasks.unshift(task);
        }
      } else {
        // Bàn giao xong mới ghi sổ trả và thanh lý, cùng một lần xác nhận
        var h = opts.handover;
        voucher = relicNo(d);
        d.relicLedger.unshift({ no: voucher, kind: 'Trả ra', date: getTodayVi(), time: fmtStamp(Date.now()).slice(0, 5), soul: p.name + (dharmaText(p.dharma) ? ' (' + dharmaText(p.dharma) + ')' : ''), slot: r.oldSlot, contractId: c ? c.id : '', profileId: p.id, person: String(h.person).trim(), relation: String(h.relation || '').trim(), phone: fmtPhone(h.phone), idChecked: true, condition: String(h.condition).trim(), items: '', staff: '', note: 'Chuyển tới: ' + String(h.dest).trim() + '. ' + reason, by: opts.actor || '' });
        if (c) releaseMovedSlots(d.slots, c.id);
        p.state = 'Đã bảo lưu'; p.slot = 'Đã di dời'; p.lastSlot = r.oldSlot;
        if (c) { c.state = LIQUIDATED; c.closedAt = mark.at; c.closeReason = reason; c.profileId = p.id; }
        r.openTx.forEach(function (t) { t.status = TX_CLOSED; t.closedBy = c.id; });
        d.tasks = d.tasks.filter(function (t) { return r.tasks.indexOf(t) === -1; });
      }
      // Hũ cốt vẫn ở ô cũ cho tới khi an vị xong ở ô mới nên chưa cho gia đình khác đăng ký
      var holdOld = Boolean(r.newSlot && c && keeping);
      Object.assign(from, { state: holdOld ? MOVING : 'Trống', soul: '', dharma: '', rep: '', souls: [] });
      if (holdOld) from.moveRef = c.id;
      delete from.paper;
      if (c) d.anviExceptions.forEach(function (x) { if (x.contractId === c.id && x.status === 'Chờ Trụ trì duyệt') { x.status = 'Đã từ chối'; x.decision = 'Hợp đồng đã đổi ô'; } });
      var ask = openMoveRequest(d, p.id);
      if (ask) closeRequestIn(d, ask, 'Đã xong', r.newSlot ? 'Đã chuyển hồ sơ sang ô ' + r.newSlot + (holdOld ? ', nhà chùa đang làm lễ an vị tại ô mới.' : '.') : 'Đã đưa tro cốt ra khỏi chùa.', opts.actor || '');
      return { ok: true, voucher: voucher, holdOld: holdOld, request: ask ? ask.code : '', oldSlot: r.oldSlot, newSlot: r.newSlot, contractId: c ? c.id : '', contractState: c ? c.state : '', tasks: r.tasks.map(function (t) { return t.id; }) };
    });
  }

  // ==================== ĐỢT CHUYỂN Ô HÀNG LOẠT ====================
  // Chùa dời vì việc chung: không chờ từng gia đình đồng ý, Trụ trì duyệt, báo trước, không thu phí.
  // Ô đích được giữ ngay khi lập đợt; ô cũ chỉ trả khi nhân viên đã quét QR cả hai ô và chụp ảnh.
  // item.s: cho (chờ chuyển) | xong | vuong (đang vướng) | bo (đã bỏ khỏi đợt)
  var BATCH_WAIT = 'Chờ Trụ trì duyệt', BATCH_RUN = 'Đang chuyển', BATCH_DONE = 'Hoàn tất', BATCH_CANCEL = 'Đã hủy';
  function isBatchOpen(b) { return b.status === BATCH_WAIT || b.status === BATCH_RUN; }
  function batchHolding(d, code) {
    return (d.moveBatches || []).find(function (b) { return isBatchOpen(b) && b.items.some(function (x) { return x.f === code && (x.s === 'cho' || x.s === 'vuong'); }); });
  }
  function inScope(g, a) {
    return g.tower === a.tower && (!a.floor || String(g.floor) === String(a.floor)) && (!a.room || String(g.room) === String(a.room)) && (!a.cabinet || String(g.cabinet) === String(a.cabinet));
  }
  function scopeLabel(a) {
    return [TOWERS[a.tower] || a.tower, a.floor ? 'Tầng ' + a.floor : '', a.room ? 'Phòng ' + String(a.room).replace(/^Phòng /, '') : '', a.cabinet ? 'Dãy ' + String(a.cabinet).replace(/^Dãy /, '') : ''].filter(Boolean).join(' - ');
  }
  function moveNoticeDays(d) { var n = Number((d.opsConfig || {}).moveNoticeDays); return n >= 0 ? n : 15; }
  function daysUntil(v) { return Math.round((parseViDate(v) - parseViDate(getTodayVi())) / 86400000); }

  function planBatchIn(d, from, to) {
    var fail = function (msg) { return { ok: false, error: msg }; };
    if (!from || !from.tower || !to || !to.tower) return fail('Vui lòng chọn khu cần dời và khu chuyển đến.');
    var src = d.slotGroups.filter(function (g) { return inScope(g, from); });
    var srcIds = {}; src.forEach(function (g) { srcIds[g.id] = true; });
    var dst = d.slotGroups.filter(function (g) { return inScope(g, to) && !srcIds[g.id]; });
    if (!src.length) return fail('Khu cần dời chưa có dãy ô nào.');
    if (!dst.length) return fail('Khu chuyển đến phải khác khu cần dời.');
    var held = {};
    (d.holdRequests || []).forEach(function (r) { if (r.status === 'Chờ Ban Tri khách xác nhận') held[r.slot] = true; });
    var asking = {};
    d.familyRequests.forEach(function (r) {
      if ((r.kind !== MOVE_SLOT && r.kind !== MOVE_LEAVE) || !isRequestOpen(r)) return;
      var p = d.profiles.find(function (x) { return x.id === r.profileId; });
      if (p) asking[p.slot] = r.code;
    });
    var free = { 'Ô đơn': [], 'Ô đôi': [] }, items = [], skipped = [], short = { 'Ô đơn': 0, 'Ô đôi': 0 };
    listSlots(dst, d.slots).forEach(function (x) { if (x.state === 'Trống' && !held[x.code] && free[x.type]) free[x.type].push(x.code); });
    var used = { 'Ô đơn': 0, 'Ô đôi': 0 };
    listSlots(src, d.slots).forEach(function (x) {
      if (x.state === 'Trống' || x.state === MAINTENANCE) return;
      var why = '';
      if (batchHolding(d, x.code)) why = 'Đã nằm trong đợt ' + batchHolding(d, x.code).id;
      else if (asking[x.code]) why = 'Gia đình đang có yêu cầu ' + asking[x.code];
      else if (KEEPING_STATES.indexOf(x.state) === -1) why = 'Đang "' + x.state + '"';
      if (why) { skipped.push({ code: x.code, why: why }); return; }
      var t = free[x.type] ? free[x.type][used[x.type]] : '';
      if (!t) { short[x.type] = (short[x.type] || 0) + 1; return; }
      used[x.type]++;
      items.push({ f: x.code, t: t, s: 'cho' });
    });
    if (!items.length) return fail(short['Ô đơn'] + short['Ô đôi'] ? 'Khu chuyển đến không còn ô trống cùng loại.' : 'Khu cần dời không có hũ cốt nào chuyển được.');
    var contact = items.filter(function (i) { return batchContact(d, i.f); }).length;
    return { ok: true, items: items, skipped: skipped, shortSingle: short['Ô đơn'], shortDouble: short['Ô đôi'], contact: contact };
  }
  function batchContact(d, code) {
    var c = activeContract(d.contracts, code), p = d.profiles.find(function (x) { return x.slot === code && !x.mergedInto && x.state !== 'Đã bảo lưu'; });
    if (p) return { to: p.rep, phone: p.phone, profileId: p.id };
    return c && c.rep && c.phone ? { to: c.rep, phone: c.phone, profileId: '' } : null;
  }
  function planMoveBatch(from, to) { persist(); var r = planBatchIn(ensure().data, from, to); return r.ok ? clone(r) : r; }

  function createMoveBatch(p) {
    return mutate(function (d) {
      var reason = String(p.reason || '').trim(), date = String(p.date || ''), need = moveNoticeDays(d);
      if (reason.length < 5) return { ok: false, error: 'Vui lòng ghi lý do di dời, ít nhất 5 ký tự.' };
      if (!readFullDate(date) || daysUntil(date) < need) return { ok: false, error: 'Ngày chuyển phải sau hôm nay ít nhất ' + need + ' ngày để kịp báo gia đình.' };
      var r = planBatchIn(d, p.from, p.to);
      if (!r.ok) return r;
      var id = 'DC-' + String(d.moveBatches.length + 1).padStart(2, '0');
      r.items.forEach(function (i) {
        var t = materializeSlot(d.slotGroups, d.slots, i.t);
        t.state = MOVING; t.moveRef = id;
      });
      d.moveBatches.unshift({ id: id, status: BATCH_WAIT, from: clone(p.from), to: clone(p.to), fromText: scopeLabel(p.from), toText: scopeLabel(p.to), reason: reason, date: date, items: r.items, createdAt: fmtStamp(Date.now()), createdBy: p.actor || '' });
      addAudit(d, p.actor, 'Lập đợt chuyển ô', id, scopeLabel(p.from) + ' → ' + scopeLabel(p.to) + ' - ' + r.items.length + ' ô - ' + reason);
      return { ok: true, id: id, count: r.items.length };
    });
  }

  function findBatch(d, id) { return (d.moveBatches || []).find(function (b) { return b.id === id; }); }
  function approveMoveBatch(id, actor) {
    return mutate(function (d) {
      var b = findBatch(d, id), need = moveNoticeDays(d), sent = 0, failed = 0, none = 0;
      if (!b || b.status !== BATCH_WAIT) return { ok: false, error: 'Đợt này không còn chờ duyệt.' };
      if (daysUntil(b.date) < need) return { ok: false, error: 'Ngày chuyển ' + b.date + ' không còn đủ ' + need + ' ngày báo trước. Hãy hủy và lập đợt mới.' };
      b.status = BATCH_RUN; b.approvedBy = actor || ''; b.approvedAt = fmtStamp(Date.now());
      b.items.forEach(function (i) {
        if (i.s !== 'cho') return;
        var x = batchContact(d, i.f);
        if (!x) { none++; return; }
        var st = sendNotice(d, 'general', { to: x.to, phone: x.phone, profileId: x.profileId, ref: b.id, urgent: true, freeText: true, content: 'Nhà chùa dời ô ' + i.f + ' sang ô ' + i.t + ' từ ngày ' + b.date + '. Lý do: ' + b.reason + '. Gia đình không phải đóng phí. Quý gia đình có thể đến chứng kiến hoặc liên hệ nhà chùa để xin ô khác.' });
        if (st === 'Lỗi') failed++; else if (st) sent++;
      });
      addAudit(d, actor, 'Duyệt đợt chuyển ô', b.id, 'Báo gia đình: ' + sent + ' tin' + (failed ? ', ' + failed + ' lỗi' : '') + (none ? ', ' + none + ' ô chưa có liên hệ' : ''));
      return { ok: true, sent: sent, failed: failed, none: none };
    });
  }

  function closeBatchIfDone(b) {
    if (b.status === BATCH_RUN && !b.items.some(function (i) { return i.s === 'cho' || i.s === 'vuong'; })) { b.status = BATCH_DONE; b.doneAt = fmtStamp(Date.now()); }
  }
  // p: { scanOld, scanNew, photoAt, actor, staff }
  function moveBatchItem(id, code, p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; };
      var b = findBatch(d, id), i = b && b.items.find(function (x) { return x.f === code; });
      if (!b || b.status !== BATCH_RUN || !i || i.s !== 'cho') return fail('Hũ này không còn trong danh sách chờ chuyển.');
      if (daysUntil(b.date) > 0 && !b.demoStart) return fail('Chưa tới ngày chuyển ' + b.date + ' đã báo gia đình.');
      if (p.scanOld !== i.f || p.scanNew !== i.t) return fail('Mã QR quét được không khớp ô ' + i.f + ' và ô ' + i.t + '.');
      if (!p.photoAt) return fail('Cần chụp ảnh trực tiếp tại ô mới.');
      var from = materializeSlot(d.slotGroups, d.slots, i.f), to = materializeSlot(d.slotGroups, d.slots, i.t);
      if (!from || !to || KEEPING_STATES.indexOf(from.state) === -1 || to.state !== MOVING || to.moveRef !== b.id) return fail('Ô ' + i.f + ' hoặc ô ' + i.t + ' đã thay đổi từ khi lập đợt. Hãy báo vướng.');
      var c = activeContract(d.contracts, i.f), mine = d.profiles.filter(function (x) { return x.slot === i.f && !x.mergedInto && x.state !== 'Đã bảo lưu'; });
      ['soul', 'dharma', 'rep', 'souls', 'state'].forEach(function (k) { to[k] = from[k]; });
      if (from.paper) to.paper = true;
      delete to.moveRef;
      Object.assign(from, { state: 'Trống', soul: '', dharma: '', rep: '', souls: [] });
      delete from.paper;
      mine.forEach(function (x) { x.slot = i.t; });
      if (c) { c.slot = i.t; c.moves = (c.moves || []).concat({ at: getTodayVi(), from: i.f, to: i.t, reason: b.reason }); }
      d.tasks.forEach(function (t) { if (t.slot === i.f && !isTaskFinished(t)) { t.slot = i.t; if (t.ref === i.f) t.ref = i.t; } });
      d.orders.forEach(function (o) { if (o.slot === i.f && ['Hoàn thành', 'Đã hủy'].indexOf(o.status) === -1) o.slot = i.t; });
      d.lunarEvents.forEach(function (ev) { ['title', 'desc'].forEach(function (k) { ev[k] = String(ev[k] || '').split(i.f).join(i.t); }); });
      d.relicLedger.unshift({ no: relicNo(d), kind: 'Chuyển ô', date: getTodayVi(), time: fmtStamp(Date.now()).slice(0, 5), soul: mine.length ? mine[0].name : (to.soul || 'Hồ sơ giấy'), slot: i.f + ' → ' + i.t, contractId: c ? c.id : '', profileId: mine.length ? mine[0].id : '', person: c ? c.rep : (to.rep || ''), relation: '', phone: '', idChecked: false, condition: '', items: '', staff: p.staff || '', note: 'Đợt ' + b.id + ': ' + b.reason, by: p.actor || '' });
      d.photoLogs.unshift({ type: 'Chuyển ô', slot: i.t, time: p.photoAt, staff: p.staff || '', note: 'Đợt ' + b.id + ': chuyển từ ô ' + i.f });
      i.s = 'xong'; i.at = fmtStamp(Date.now()); delete i.n;
      closeBatchIfDone(b);
      addAudit(d, p.actor, 'Chuyển ô theo đợt', b.id, i.f + ' → ' + i.t);
      return { ok: true, done: b.status === BATCH_DONE };
    });
  }
  // action: flag (báo vướng) | resume (chuyển lại) | drop (bỏ khỏi đợt, trả ô đích)
  function setBatchItem(id, code, action, note, actor) {
    return mutate(function (d) {
      var b = findBatch(d, id), i = b && b.items.find(function (x) { return x.f === code; });
      if (!b || !isBatchOpen(b) || !i || (i.s !== 'cho' && i.s !== 'vuong')) return { ok: false, error: 'Hũ này không còn sửa được.' };
      var text = String(note || '').trim();
      if (action === 'flag') {
        if (text.length < 3) return { ok: false, error: 'Vui lòng ghi rõ đang vướng gì.' };
        i.s = 'vuong'; i.n = text;
      } else if (action === 'resume') { i.s = 'cho'; delete i.n; }
      else if (action === 'drop') { i.s = 'bo'; releaseMovedTarget(d, b, i); closeBatchIfDone(b); }
      else return { ok: false, error: 'Thao tác không hợp lệ.' };
      addAudit(d, actor, { flag: 'Báo vướng khi chuyển ô', resume: 'Cho chuyển lại', drop: 'Bỏ khỏi đợt chuyển ô' }[action], b.id, code + (text ? ' - ' + text : ''));
      return { ok: true };
    });
  }
  function releaseMovedTarget(d, b, i) {
    var t = d.slots.find(function (x) { return x.code === i.t; });
    if (t && t.state === MOVING && t.moveRef === b.id) { t.state = 'Trống'; delete t.moveRef; }
  }
  function cancelMoveBatch(id, reason, actor) {
    return mutate(function (d) {
      var b = findBatch(d, id), text = String(reason || '').trim(), told;
      if (!b || !isBatchOpen(b)) return { ok: false, error: 'Đợt này đã kết thúc.' };
      if (text.length < 3) return { ok: false, error: 'Vui lòng nhập lý do hủy.' };
      told = b.status === BATCH_RUN;
      b.items.forEach(function (i) {
        if (i.s !== 'cho' && i.s !== 'vuong') return;
        i.s = 'bo'; releaseMovedTarget(d, b, i);
        var x = told && batchContact(d, i.f);
        if (x) sendNotice(d, 'general', { to: x.to, phone: x.phone, profileId: x.profileId, ref: b.id, urgent: true, freeText: true, content: 'Nhà chùa hủy việc dời ô ' + i.f + ' đã báo trước đó. Hũ cốt vẫn ở ô ' + i.f + '.' });
      });
      b.status = BATCH_CANCEL; b.cancelReason = text;
      addAudit(d, actor, 'Hủy đợt chuyển ô', b.id, text);
      return { ok: true };
    });
  }
  function startMoveDemo(id) {
    return mutate(function (d) { var b = findBatch(d, id); if (!b || b.status !== BATCH_RUN) return { ok: false, error: 'Đợt này chưa được duyệt.' }; b.demoStart = true; return { ok: true }; });
  }
  function listMoveBatches() { return clone(view('moveBatches')); }
  function getMoveNoticeDays() { return moveNoticeDays(ensure().data); }

  // ==================== SO KHỚP TÊN / LIÊN KẾT HỒ SƠ ====================
  var MERGED = 'Đã gộp';
  var HOLD_CANCELLED = 'Đã hủy giữ chỗ';
  var LIQUIDATED = 'Đã thanh lý';
  var COMMON = 'Khu thờ chung';   // hũ cốt quá hạn lâu, Trụ trì đã duyệt chuyển khỏi ô; gia đình vẫn nhận lại được
  var CLOSED_CONTRACTS = ['Đã hủy giữ chỗ', LIQUIDATED, MERGED, COMMON];
  var KEEPING_STATES = ['Đang lưu giữ', 'Sắp hết hạn', 'Quá hạn'];
  var NO_SOUL_YET = 'Chờ cập nhật hương linh';
  var RELIC_DOCS = [
    { key: 'deathCert', label: 'Giấy chứng tử' },
    { key: 'cremationCert', label: 'Giấy xác nhận hỏa táng' },
    { key: 'repCccd', label: 'CCCD người đại diện' }
  ];

  // Giấy tờ còn thiếu để được an vị. Giấy đã được Trụ trì duyệt ngoại lệ thì không tính là thiếu.
  function docsGap(c) {
    var dv = (c && c.docsVerified) || {}, ok = (c && c.docsException && c.docsException.missing) || [];
    return RELIC_DOCS.filter(function (x) { return !dv[x.key] && ok.indexOf(x.key) === -1; });
  }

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
  function isDemoId(id) { return ['nguoidaidien', 'thanhvien'].indexOf(id) !== -1; }
  // Thành viên bị người đại diện thu hồi quyền thì không còn được xem hồ sơ của gia đình mẫu
  function isDemoFamily(sess) {
    return Boolean(sess) && isDemoId(sess.accountId) && !view('familyMembers').some(function (m) { return m.accountId === sess.accountId && m.status === 'Đã thu hồi'; });
  }
  // Tài khoản mẫu đang giữ vai trò này (hai tài khoản có thể đã đổi vai sau khi đổi chủ hồ sơ)
  function demoFamilyAccount(role) {
    return ['nguoidaidien', 'thanhvien'].find(function (id) { return (getAccount(id) || {}).role === role; }) || (role === 'Người đại diện' ? 'nguoidaidien' : 'thanhvien');
  }
  function demoFamilySlot() {
    var p = resolveProfile('HL-01');
    return p && isSlotCode(p.slot) ? p.slot : '';
  }
  // Hồ sơ chính của phiên đăng nhập. Cổng gia đình trên web và Mini App cùng đọc từ đây.
  var SELECTED_KEY = 'ALS_DEMO_SELECTED_PROFILE';
  function readSelected() { try { return global.sessionStorage.getItem(SELECTED_KEY) || ''; } catch (e) { return ''; } }
  function selectProfile(id) { try { global.sessionStorage.setItem(SELECTED_KEY, String(id || '')); } catch (e) { /* ignore */ } }
  function getMainProfile(sess) {
    if (!sess || sess.pendingVerify || !isFamilyRole(sess.role)) return null;
    // Người gia đình đang chọn xem trên sơ đồ, chỉ nhận khi hồ sơ đó thuộc gia đình của phiên
    var picked = readSelected();
    if (picked) {
      var mine = getFamilyProfiles(sess, isDemoFamily(sess) ? demoFamilySlot() : '').find(function (p) { return p.id === picked; });
      if (mine) return mine;
    }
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
    var sess = getSession(), own = sess && sess.accountId ? getAccount(sess.accountId) : null;
    if (own && own.group === 'family' && own.locked) { clearSession(); return null; }
    // Vai trò và quyền xem hồ sơ có thể vừa đổi: được duyệt, bị thu hồi, hoặc đổi chủ hồ sơ
    if (own && own.group === 'family' && (own.role !== sess.role || Boolean(own.pendingVerify) !== Boolean(sess.pendingVerify) || (own.profileId || '') !== (sess.profileId || ''))) {
      sess = setSession(Object.assign({}, sess, { role: own.role, pendingVerify: Boolean(own.pendingVerify), profileId: own.profileId || '' }));
    }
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

  // ---- Thanh toán phí giữ ô, dùng chung cho Trang chủ, Hồ sơ Web và Mini App ----
  // Ô đang giữ của chính gia đình: do tài khoản này giữ, hoặc thuộc hồ sơ tài khoản được xem
  function listMyHolds(sess) {
    if (!sess || !isFamilyRole(sess.role)) return [];
    var me = ownerKey(sess), mine = getFamilyProfiles(sess, isDemoFamily(sess) ? demoFamilySlot() : '').map(function (p) { return p.slot; });
    return view('contracts').filter(function (c) {
      return c.state === 'Đang giữ chỗ' && ((c.owner && c.owner === me) || mine.indexOf(c.slot) !== -1);
    });
  }
  // Gia đình báo đã chuyển khoản. Chỉ đổi sang Chờ đối soát, tiền vào sổ khi Thủ quỹ xác nhận.
  function reportHoldPaid(contractId) {
    reload();
    if (!listMyHolds(getSession()).some(function (c) { return c.id === contractId; })) return { ok: false, error: 'Không tìm thấy ô đang giữ của gia đình cho mã ' + contractId + '.' };
    return mutate(function (d) {
      var open = d.transactions.filter(function (t) { return t.order === contractId && isTxOpen(t); });
      if (!open.length) return { ok: false, error: 'Khoản ' + contractId + ' không còn chờ thanh toán.' };
      if (open[0].status === 'Chờ đối soát') return { ok: false, error: 'Gia đình đã báo chuyển khoản ' + contractId + ', đang chờ Thủ quỹ đối soát.' };
      open[0].status = 'Chờ đối soát';
      open[0].reportedAt = fmtStamp(Date.now());
      return { ok: true };
    });
  }
  // Hộp VietQR của một ô đang giữ. opts.onReport chạy sau khi gia đình báo đã chuyển.
  function openHoldPay(contractId, opts) {
    opts = opts || {};
    var find = function () { return listMyHolds(getSession()).find(function (c) { return c.id === contractId; }); };
    if (!find()) return { ok: false, error: 'Ô này không còn ở trạng thái giữ chỗ.' };
    var doc = global.document, old = doc.getElementById('alsHoldPay');
    if (old) old.remove();
    var back = doc.activeElement, box = doc.createElement('div'), note = '', noteBad = false;
    box.id = 'alsHoldPay';
    box.className = 'fixed inset-0 z-[70] bg-wood-950/60 flex items-center justify-center p-3';
    var row = function (label, value, cls) { return '<p class="flex justify-between gap-3"><span class="text-wood-700 shrink-0">' + label + '</span><strong class="text-right break-words min-w-0 ' + (cls || 'text-wood-900') + '">' + escDoc(value) + '</strong></p>'; };
    var draw = function () {
      var c = find(), cfg = getSiteConfig(), pay = c ? getContractPayment(c) : null, h = c ? getHoldInfo(c) : null;
      var sent = pay && pay.status === 'Chờ đối soát', body;
      if (!c) body = '<p class="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-2.5 font-medium">Ô này không còn ở bước giữ chỗ. Vui lòng xem trạng thái mới nhất trong Hồ sơ gia đình.</p>';
      else body = '<div class="mx-auto w-44 h-44 rounded-2xl border-2 border-gold-400 bg-white p-3 flex flex-col items-center justify-center">' +
          '<svg viewBox="0 0 100 100" class="w-32 h-32 text-wood-900" fill="currentColor" role="img" aria-label="Mã VietQR minh họa"><g fill="none" stroke="currentColor" stroke-width="6"><rect x="6" y="6" width="28" height="28" rx="3"/><rect x="66" y="6" width="28" height="28" rx="3"/><rect x="6" y="66" width="28" height="28" rx="3"/></g><path d="M14 14h12v12H14zM74 14h12v12H74zM14 74h12v12H14zM44 12h10v10H44zM44 28h10v10H44zM16 44h14v10H16zM68 46h12v10H68zM44 72h10v16H44zM66 70h14v14H66zM84 74h10v16H84z"/><path d="M42 44h16v16H42z" fill="#FA9C14"/></svg>' +
          '<span class="text-[10px] font-bold text-gold-700 mt-1 tabular-nums">' + escDoc(c.id) + '</span></div>' +
        '<div class="bg-wood-50 border border-[#EAE2D6] rounded-xl p-3 space-y-1">' + row('Ngân hàng:', cfg.bankName) + row('Chủ TK:', cfg.bankHolder) + row('Số tài khoản:', cfg.bankAccount, 'text-wood-900 tabular-nums') +
          row('Số tiền:', fmtMoney(pay.remaining), 'text-gold-700 tabular-nums') + row('Nội dung:', transferContent(c.id), 'text-wood-900 tabular-nums') + '</div>' +
        (h ? '<p class="text-wood-700">Giữ ô đến <strong class="text-wood-900 tabular-nums">' + h.until + '</strong> (' + h.left.toLowerCase() + ').</p>' : '') +
        (sent ? '<p class="rounded-xl bg-sky-50 border border-sky-200 text-sky-900 px-3 py-2.5 font-medium">Đã báo chuyển khoản. Thủ quỹ sẽ đối soát, sau đó nhà chùa hẹn ngày an vị.</p>' : '');
      box.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="alsHoldPayTitle" class="bg-white border border-[#EAE2D6] rounded-2xl shadow-2xl w-full max-w-sm max-h-[92vh] flex flex-col overflow-hidden text-xs text-wood-900">' +
        '<div class="px-5 py-3.5 border-b border-[#EAE2D6] flex items-center justify-between gap-2 shrink-0"><div class="min-w-0"><h3 id="alsHoldPayTitle" class="text-sm font-extrabold">Thanh toán phí giữ ô</h3>' + (c ? '<p class="text-[11px] text-wood-700 tabular-nums">Ô ' + escDoc(c.slot) + ' - ' + escDoc(c.pkg) + ' - ' + escDoc(sent ? 'Chờ đối soát' : pay.status) + '</p>' : '') + '</div>' +
          '<button type="button" data-hp-close aria-label="Đóng" class="w-9 h-9 -mr-2 rounded-lg hover:bg-wood-50 text-wood-700 text-lg font-bold">&times;</button></div>' +
        '<div class="p-5 space-y-3 overflow-y-auto">' + body + '<p role="status" class="font-medium ' + (noteBad ? 'text-rose-700' : 'text-emerald-800') + (note ? '' : ' hidden') + '">' + escDoc(note) + '</p></div>' +
        '<div class="px-5 py-3.5 border-t border-[#EAE2D6] space-y-2 shrink-0">' +
          (c && !sent && !pay.paid ? '<button type="button" data-hp-paid class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Xác nhận đã chuyển</button><button type="button" data-hp-copy class="w-full py-2 rounded-xl bg-gold-50 hover:bg-gold-100 text-gold-700 border border-gold-400/60 font-bold">Sao chép STK &amp; Nội dung</button>'
            : '<button type="button" data-hp-close class="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-wood-950 font-bold">Đóng</button>') +
          (opts.link ? '<a href="' + escDoc(opts.link) + '" class="block text-center py-1 font-bold text-gold-700 hover:underline">Theo dõi trong Hồ sơ gia đình →</a>' : '') +
        '</div></div>';
    };
    var focusMain = function () { (box.querySelector('[data-hp-paid]') || box.querySelector('[data-hp-close]')).focus(); };
    var onStore = function (e) { if (e.key === KEY || e.key === SESSION_KEY || e.key === null) { reload(); draw(); } };
    var close = function () { box.remove(); doc.removeEventListener('keydown', onKey); global.removeEventListener('storage', onStore); if (back && back.isConnected && back.focus) back.focus(); };
    var onKey = function (e) {
      if (!box.isConnected) { doc.removeEventListener('keydown', onKey); global.removeEventListener('storage', onStore); return; }
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('button,a'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('[data-hp-close]')) { close(); return; }
      if (e.target.closest('[data-hp-copy]')) {
        var text = getSiteConfig().bankAccount.replace(/\s*\(.*?\)/g, '').trim() + ' - ' + transferContent(contractId);
        var done = function (ok) { note = ok ? 'Đã sao chép số tài khoản và nội dung.' : 'Trình duyệt chặn sao chép. Vui lòng chép tay thông tin ở trên.'; noteBad = !ok; draw(); box.querySelector('[data-hp-copy]') && box.querySelector('[data-hp-copy]').focus(); };
        if (global.navigator.clipboard && global.navigator.clipboard.writeText) global.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false);
      } else if (e.target.closest('[data-hp-paid]')) {
        var res = reportHoldPaid(contractId);
        note = res.ok ? '' : res.error; noteBad = !res.ok;
        draw(); focusMain();
        if (res.ok && opts.onReport) opts.onReport(contractId);
      }
    });
    doc.addEventListener('keydown', onKey);
    global.addEventListener('storage', onStore);
    draw();
    doc.body.appendChild(box);
    focusMain();
    return { ok: true };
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
    var inCommon = closed === COMMON || Boolean(profile && profile.state === COMMON);
    if (inCommon) closed = '';
    var gone = inCommon || !closed && Boolean((profile && (profile.state === 'Đã bảo lưu' || profile.slot === 'Đã di dời')) || (given && (!act || act.id !== given.id)));

    var dv = c ? (c.docsVerified || {}) : null;
    var docs = RELIC_DOCS.map(function (x) { return { key: x.key, label: x.label, done: Boolean(dv && dv[x.key]) }; });
    var missingDocs = c ? docsGap(c).map(function (x) { return x.label; }) : docs.map(function (x) { return x.label; });
    var docsCount = docs.filter(function (x) { return x.done; }).length, docsWaived = Boolean(c && c.docsException && docsCount < 3);
    var pay = c ? getContractPayment(c) : null;
    var state = slot ? slot.state : '';
    var keeping = Boolean(slot) && !gone && !closed && KEEPING_STATES.indexOf(state) !== -1;
    var scheduled = keeping || Boolean(c && (c.scheduled || c.nvVerified)) || Boolean(slot && view('tasks').some(function (t) {
      return t.type === 'Lễ an vị' && t.slot === code && t.status !== 'Hoàn thành';
    }));
    var scanned = Boolean(c && c.nvVerified), exc = Boolean(c && c.anviException);
    var waitingExc = c && !scanned ? openException({ anviExceptions: view('anviExceptions') }, c.id) : null;
    var photo = slot ? view('photoLogs').find(function (x) { return x.type === 'Lễ an vị' && x.slot === code; }) : null;
    var renewTx = c ? view('transactions').find(function (t) { return t.order === c.id + '-GH' && isTxOpen(t); }) : null;
    var due = c && c.due && c.due !== '-' ? c.due : '';

    var cur;
    if (closed || gone) cur = gone ? 6 : 1;
    else if (!slot) cur = 1;
    else if (keeping) cur = 6;
    else if (state === 'Chờ an vị') cur = scanned ? 6 : (scheduled ? 5 : (c && missingDocs.length && !c.resumeState ? 2 : 4));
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
      5: exc || (c && c.imported && keeping) ? null : scanned || Boolean(keeping && photo) || (keeping && !c ? null : false),
      6: false
    };
    var last = { short: '', tone: 'ok', detail: 'Chưa tới', now: '', next: '' };
    if (closed) {
      last = { short: closed, tone: 'muted', detail: 'Không áp dụng', now: closed, next: closed === MERGED ? 'Hợp đồng đã gộp về ô ' + given.slot + '.' : (closed === LIQUIDATED ? 'Hợp đồng đã thanh lý' + (/thủy táng/.test(given.closeReason) ? ' sau lễ thủy táng' : (/khu thờ chung/.test(given.closeReason) ? ', gia đình đã nhận lại tro cốt' : ' sau khi di dời')) + '. Hồ sơ vẫn được nhà chùa lưu lại.' : 'Ô đã được trả lại. Gia đình có thể đăng ký giữ chỗ ô khác.') };
    } else if (inCommon) {
      last = { short: COMMON, tone: 'muted', detail: 'Đã chuyển sang khu thờ chung', now: 'Đang ở khu thờ chung', next: 'Hũ cốt được thờ tại khu thờ chung của nhà chùa. Gia đình liên hệ Ban Tri khách để nhận lại.' };
    } else if (gone) {
      last = { short: 'Đã di dời', tone: 'muted', detail: 'Đã di dời, hồ sơ được bảo lưu', now: 'Đã di dời khỏi ô', next: 'Hồ sơ vẫn được nhà chùa lưu lại. Liên hệ Ban Tri khách khi cần xác nhận.' };
    } else if (cur === 6 && !keeping) {
      last = { short: 'Chờ kích hoạt lưu giữ', tone: 'warn', detail: 'NV đã xác nhận, chờ nhà chùa kích hoạt', now: 'Đã an vị, đang hoàn tất xác nhận', next: 'Nhà chùa đang hoàn tất xác nhận, gia đình chưa cần làm gì thêm.' };
    } else if (keeping && state === 'Đang lưu giữ') {
      last = { short: 'Đang lưu giữ', tone: 'ok', detail: due ? 'Đang lưu giữ - Hạn ' + due : 'Đang lưu giữ', now: 'Đang lưu giữ & chăm sóc', next: 'Gia đình chưa cần làm gì thêm. Nhà chùa chăm sóc định kỳ và gửi ảnh tại ô.' };
    } else if (keeping) {
      var late = state === 'Quá hạn';
      last = {
        short: state, tone: late ? 'danger' : 'warn',
        detail: state + (due ? ' - Hạn ' + due : '') + (renewTx ? ' - Có phiếu gia hạn chờ đối soát' : ''),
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
      if (cur === 2) now = { short: 'Chờ đối chiếu giấy tờ', tone: 'warn', now: 'Đối chiếu giấy tờ bản gốc', next: 'Gia đình ' + askDocs + '. Đủ giấy tờ mới xếp được lịch an vị.' + (askPay ? ' Về tịnh tài lưu giữ: ' + askPay + '.' : '') };
      if (cur === 3) now = { short: pay.status === 'Chờ đối soát' ? 'Chờ đối soát' : 'Chờ thu đủ phí', tone: 'warn', now: 'Thanh toán tịnh tài lưu giữ', next: cap(askPay) + '.' };
      if (cur === 4) now = { short: 'Chờ xếp lịch an vị', tone: 'warn', now: 'Hẹn ngày làm lễ an vị', next: 'Ban Tri khách sẽ liên hệ gia đình để hẹn ngày giờ làm lễ.' };
      if (cur === 5) now = { short: 'Chờ NV quét QR', tone: 'warn', now: 'Đã xếp lịch lễ an vị', next: (anviTime(c) ? 'Lễ an vị hẹn lúc ' + anviTime(c) + ' tại ô ' + code + '. ' : '') + 'Nhà chùa sẽ quét mã tại ô và gửi ảnh xác nhận sau lễ an vị.' };
    }
    // Việc còn sót ở bước khác: vẫn phải nhắc dù hồ sơ đã đi tiếp
    var attention = [];
    if (!closed && !gone && c) {
      if (missingDocs.length && cur !== 2) { attention.push('Thiếu ' + missingDocs.length + ' giấy tờ'); now.next += ' Gia đình cũng cần ' + askDocs + '.'; }
      if (exc) attention.push(EXCEPTION_LABEL);
      if (waitingExc) attention.push('Chờ Trụ trì duyệt ngoại lệ');
      if (!pay.paid && cur !== 3) { attention.push(pay.status === 'Chờ đối soát' ? 'Phí chờ đối soát' : 'Chưa thu đủ phí'); if (cur !== 2) now.next += ' Về tịnh tài lưu giữ: ' + askPay + '.'; }
    }

    var defs = [
      { key: 'hold', label: 'Tiếp nhận & Giữ chỗ', family: 'Giữ chỗ ô', detail: closed || (slot ? 'Ô ' + code : (gone ? 'Đã trả ô' : (isSlotCode(code) ? 'Ô ' + code + ' chưa được giữ' : 'Chưa gắn ô'))) },
      { key: 'docs', label: 'Đối chiếu giấy tờ bản gốc', family: 'Đối chiếu giấy tờ', detail: c ? docsCount + '/3 giấy tờ' + (docsWaived ? ' - Trụ trì duyệt thiếu giấy' : '') : noContract },
      { key: 'payment', label: 'Thanh toán / Đối soát VietQR', family: 'Thanh toán', detail: pay ? pay.status + (pay.remaining ? ' - Còn ' + fmtMoney(pay.remaining) : '') : noContract },
      { key: 'schedule', label: 'Xếp lịch an vị', family: 'Hẹn ngày an vị', detail: scheduled ? (anviTime(c) ? 'Hẹn ' + anviTime(c) : 'Đã xếp lịch') : 'Chưa xếp lịch' },
      { key: 'verify', label: 'NV quét QR & Ảnh xác nhận an vị', family: 'Lễ an vị', detail: exc ? EXCEPTION_LABEL : (c && c.imported && keeping && !scanned ? 'An vị trước khi có hệ thống' : '') || (scanned ? 'Đã quét QR' : (keeping ? 'Không có vết quét QR' : 'Chưa quét QR')) + (photo ? ' - Có ảnh an vị' : '') },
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
                field('alsPwOld', 'Mật khẩu hiện tại', 'password', '', 'current-password') + field('alsPwNew', 'Mật khẩu mới (ít nhất 6 ký tự)', 'password', '', 'new-password') +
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
      else if (newPw.trim().length < 6) errs.alsPwNew = 'Mật khẩu mới cần ít nhất 6 ký tự.';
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

  // ==================== CẢNH BÁO & NHẬT KÝ GỬI TIN ====================
  // Bản trải nghiệm không gửi tin thật: mỗi tin chỉ là một dòng nhật ký để xem đúng luồng.
  // Tin đang chờ (giờ yên lặng hoặc hẹn trước) tự tính là "Đã gửi" khi qua giờ hẹn, không cần tác vụ nền.
  var SEND_LOG_MAX = 600;
  function alertRuleIn(d, id) { return (d.alertRules || []).concat(d.customRules || []).find(function (r) { return r.id === id; }) || null; }
  function getAlertRule(id) { return alertRuleIn({ alertRules: view('alertRules') }, id); }
  function expiryNoticeDays(d) {
    var r = alertRuleIn(d, 'contract-expiring'), n = r && Number((r.days || [])[0]);
    return n > 0 ? n : EXPIRY_NOTICE_DAYS;
  }
  function toMinutes(v) { var m = String(v || '').match(/^(\d{1,2}):(\d{2})$/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
  // Trả về mốc hết giờ yên lặng nếu thời điểm đó đang nằm trong khung yên lặng, ngược lại trả về 0
  function quietUntil(at, from, to) {
    var a = toMinutes(from), b = toMinutes(to);
    if (a === null || b === null || a === b) return 0;
    var d = new Date(at), m = d.getHours() * 60 + d.getMinutes(), inside = a < b ? m >= a && m < b : m >= a || m < b;
    if (!inside) return 0;
    var end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(b / 60), b % 60);
    if (end <= d) end.setDate(end.getDate() + 1);
    return end.getTime();
  }
  // Dấu chủ của người nhận, để Mini App và cổng gia đình lọc đúng thông báo của mình
  function ownerOf(d, p) {
    if (p.owner) return p.owner;
    if (p.profileId === 'HL-01' && !(getAccount('nguoidaidien') || {}).locked) return 'gia-dinh-mau';
    var key = phoneKey(p.phone), a = key && getAccounts().find(function (x) { return x.group === 'family' && phoneKey(x.phone) === key; });
    return a ? ownerKey({ accountId: a.id }) : (key ? 'sdt-' + key : '');
  }
  // p: { to, phone, owner, profileId, content, ref, urgent, sendAfter }. Trả về trạng thái tin, hoặc '' nếu không gửi
  function sendNotice(d, ruleId, p) {
    var r = alertRuleIn(d, ruleId);
    // Tin khẩn vẫn gửi khi mẫu đang tắt hoặc gia đình đã tắt loại tin này
    if (!r || (!r.required && !r.enabled && !p.urgent)) return '';
    var owner = ownerOf(d, p), pref = (d.notifyPrefs || {})[owner] || {};
    if (!r.required && !p.urgent && (pref.off || []).indexOf(r.custom ? 'general' : ruleId) !== -1) return '';
    // freeText: nội dung tự soạn nên không được chuyển sang Zalo dù gia đình chọn nhận qua Zalo
    var channel = p.channel || (p.freeText && pref.channel === 'Zalo' ? r.channel : pref.channel || r.channel), now = Date.now(), at = Math.max(now, p.sendAfter || 0);
    var q = p.urgent ? 0 : quietUntil(at, pref.from || d.quietHours.from, pref.to || d.quietHours.to);
    if (q) at = q;
    var needPhone = channel !== 'Thông báo ứng dụng' && channel !== 'Email', bad = needPhone && !/^0\d{9,10}$/.test(phoneKey(p.phone));
    var log = {
      id: uniqueCode(d.sendLogs, 'id', 'TB-', 1000, 8999), rule: ruleId, to: p.to || 'Gia đình', phone: p.phone || '', channel: channel, content: p.content, ref: p.ref || '',
      owner: owner, profileId: p.profileId || '', time: fmtStamp(at), status: bad ? 'Lỗi' : (at > now ? 'Chờ gửi' : 'Đã gửi')
    };
    if (log.status === 'Chờ gửi') log.sendAfter = at;
    if (p.noEmail) { bad = true; log.status = 'Lỗi'; }
    if (p.action) log.action = p.action;
    if (bad) log.error = p.noEmail ? 'Chưa có email' : 'Chưa có số điện thoại hợp lệ';
    d.sendLogs.unshift(log);
    if (d.sendLogs.length > SEND_LOG_MAX) d.sendLogs.length = SEND_LOG_MAX;
    return log.status;
  }
  // Gửi cho người đại diện, hoặc cả gia đình khi mẫu cảnh báo chọn vậy
  function noticeProfile(d, ruleId, prof, p) {
    var r = alertRuleIn(d, ruleId), list = [{ to: prof.rep, phone: prof.phone }], n = 0;
    if (MEMBERS_ENABLED && r && r.recipient === 'Cả gia đình') familyMembersIn(d, prof).forEach(function (m) {
      if (!m.isRep && m.status === 'Đã duyệt' && m.phone && phoneKey(m.phone) !== phoneKey(prof.phone)) list.push({ to: m.name, phone: m.phone });
    });
    list.forEach(function (x) { if (sendNotice(d, ruleId, Object.assign({}, p, x, { profileId: prof.id }))) n++; });
    return n;
  }
  function noticeOrder(d, ruleId, o, p) {
    var prof = d.profiles.find(function (x) { return !x.mergedInto && x.slot === o.slot && sharesSoul(o.soul, x.name); });
    return sendNotice(d, ruleId, Object.assign({ to: o.donor, phone: o.phone || (prof && personKey(prof.rep) === personKey(o.donor) ? prof.phone : (prof ? prof.phone : '')), owner: o.owner || '', profileId: prof ? prof.id : '', ref: o.code }, p));
  }
  function dropQueuedIn(d, ref) {
    d.sendLogs = d.sendLogs.filter(function (x) { return !(x.ref === ref && x.status === 'Chờ gửi' && x.sendAfter > Date.now()); });
  }
  function dropQueuedNotices(ref) { return mutate(function (d) { dropQueuedIn(d, ref); return { ok: true }; }); }
  function liveLog(x) { return x.status === 'Chờ gửi' && x.sendAfter <= Date.now() ? Object.assign({}, x, { status: 'Đã gửi' }) : Object.assign({}, x); }
  function listSendLogs() { return view('sendLogs').map(liveLog); }

  function updateAlertRule(id, p) {
    return mutate(function (d) {
      var r = alertRuleIn(d, id), fail = function (field, msg) { return { ok: false, field: field, error: msg }; };
      if (!r) return fail('', 'Không tìm thấy mẫu cảnh báo này.');
      if (r.required && p.enabled === false) return fail('enabled', '"' + r.name + '" là cảnh báo bắt buộc nên không tắt được.');
      var days = r.days ? (p.days || []).map(Number) : null;
      if (days) {
        if (days.length !== r.days.length || days.some(function (n) { return !Number.isInteger(n) || n < 1 || n > 365; })) return fail('days', 'Số ngày phải là số nguyên từ 1 đến 365.');
        if (days.length > 1 && days[1] >= days[0]) return fail('days', 'Lần nhắc sau phải gần hạn hơn lần nhắc trước.');
      }
      if (r.recipients.indexOf(p.recipient) === -1) return fail('recipient', 'Vui lòng chọn người nhận.');
      if (r.channels.indexOf(p.channel) === -1) return fail('channel', 'Vui lòng chọn kênh gửi.');
      if (p.backup && p.backup === p.channel) return fail('backup', 'Kênh dự phòng phải khác kênh gửi chính.');
      var was = [r.enabled ? 'bật' : 'tắt', (r.days || []).join('/'), r.recipient, r.channel, r.backup || 'không dự phòng'].join(', ');
      r.enabled = r.required || Boolean(p.enabled); if (days) r.days = days;
      r.recipient = p.recipient; r.channel = p.channel; r.backup = p.backup || '';
      var now = [r.enabled ? 'bật' : 'tắt', (r.days || []).join('/'), r.recipient, r.channel, r.backup || 'không dự phòng'].join(', ');
      if (was !== now) addAudit(d, p.actor, 'Sửa thiết lập cảnh báo', r.name, was + ' → ' + now);
      return { ok: true, changed: was !== now };
    });
  }
  function setQuietHours(p) {
    return mutate(function (d) {
      if (toMinutes(p.from) === null || toMinutes(p.to) === null) return { ok: false, error: 'Vui lòng nhập đủ giờ bắt đầu và giờ kết thúc.' };
      if (p.from === p.to) return { ok: false, error: 'Giờ bắt đầu và giờ kết thúc phải khác nhau.' };
      addAudit(d, p.actor, 'Sửa giờ yên lặng', 'Cảnh báo', d.quietHours.from + ' – ' + d.quietHours.to + ' → ' + p.from + ' – ' + p.to);
      d.quietHours = { from: p.from, to: p.to };
      return { ok: true };
    });
  }
  // Tin lỗi được gửi lại qua kênh dự phòng (nếu có), dùng số điện thoại mới nhất trên hồ sơ
  function retryNotice(id, actor) {
    return mutate(function (d) {
      var x = d.sendLogs.find(function (l) { return l.id === id; });
      if (!x || x.status !== 'Lỗi') return { ok: false, error: 'Tin này không còn ở trạng thái lỗi.' };
      var r = alertRuleIn(d, x.rule), prof = x.profileId && resolveProfile(x.profileId, d.profiles), phone = prof ? prof.phone : x.phone;
      if (!/^0\d{9,10}$/.test(phoneKey(phone))) return { ok: false, error: 'Người nhận chưa có số điện thoại hợp lệ. Hãy cập nhật hồ sơ trước.' };
      x.phone = phone; x.channel = (r && r.backup) || (x.error === 'Chưa có email' ? 'SMS' : x.channel); x.status = 'Đã gửi'; x.time = fmtStamp(Date.now()); delete x.error;
      addAudit(d, actor, 'Gửi lại tin', x.id, 'Qua ' + x.channel + ' cho ' + x.to);
      return { ok: true, log: clone(x) };
    });
  }
  // Bước 1 và 2 của quy trình nhắc hạn là tin Zalo nên cũng phải có trong nhật ký gửi tin
  function contractText(c, step) { return 'Nhắc lần ' + step + ': Ô ' + c.slot + ' hết hạn lưu giữ ngày ' + c.due + '. Mời gia đình gia hạn để giữ nguyên vị trí.'; }
  function logContractReminder(contractId, step) {
    return mutate(function (d) {
      var c = d.contracts.find(function (x) { return x.id === contractId; });
      var prof = c && d.profiles.find(function (x) { return !x.mergedInto && x.slot === c.slot; });
      if (!prof) return { ok: false, error: 'Không tìm thấy hồ sơ của hợp đồng.' };
      return { ok: true, sent: noticeProfile(d, 'contract-expiring', prof, { ref: c.id, content: contractText(c, step) }) };
    });
  }

  // Cài đặt nhận tin của từng gia đình
  var FAMILY_CHANNELS = ['Zalo', 'Thông báo ứng dụng', 'SMS', 'Email'];
  function getNotifyPrefs(sess) {
    var p = view('notifyPrefs')[ownerKey(sess)] || {}, q = view('quietHours');
    return { channel: p.channel || 'Zalo', from: p.from || q.from || '22:00', to: p.to || q.to || '06:30', off: (p.off || []).slice() };
  }
  function saveNotifyPrefs(sess, p) {
    if (!sess) return { ok: false, error: 'Vui lòng đăng nhập để lưu cài đặt.' };
    if (FAMILY_CHANNELS.indexOf(p.channel) === -1) return { ok: false, error: 'Vui lòng chọn kênh nhận tin.' };
    if (toMinutes(p.from) === null || toMinutes(p.to) === null || p.from === p.to) return { ok: false, error: 'Giờ yên lặng cần đủ giờ bắt đầu và kết thúc, và hai giờ phải khác nhau.' };
    return mutate(function (d) {
      // Chỉ được tắt những mẫu tùy chọn
      var off = (p.off || []).filter(function (id) { var r = alertRuleIn(d, id); return r && !r.required; });
      d.notifyPrefs[ownerKey(sess)] = { channel: p.channel, from: p.from, to: p.to, off: off };
      return { ok: true };
    });
  }
  function isMyNotice(x, sess, ids) {
    var phones = [sess.phone].concat(sess.prevPhones || []).map(phoneKey);
    return (x.owner && x.owner === ownerKey(sess)) || (x.profileId && ids.indexOf(x.profileId) !== -1) || (Boolean(phoneKey(x.phone)) && phones.indexOf(phoneKey(x.phone)) !== -1);
  }
  function myProfileIds(sess) { return getFamilyProfiles(sess, isDemoFamily(sess) ? demoFamilySlot() : '').map(function (p) { return p.id; }); }
  // Thông báo của gia đình đang đăng nhập; tài khoản chờ xác minh chưa được xem
  function listFamilyNotices(sess) {
    if (!sess || sess.pendingVerify) return [];
    var ids = myProfileIds(sess);
    return listSendLogs().filter(function (x) { return (x.status === 'Đã gửi' || x.status === 'Đã xem') && isMyNotice(x, sess, ids); });
  }
  function markNoticesSeen(sess) {
    if (!listFamilyNotices(sess).some(function (x) { return x.status === 'Đã gửi'; })) return { ok: false };
    return mutate(function (d) {
      var ids = myProfileIds(sess);
      d.sendLogs.forEach(function (x) { if (liveLog(x).status === 'Đã gửi' && isMyNotice(x, sess, ids)) { x.status = 'Đã xem'; x.seenAt = fmtStamp(Date.now()); delete x.sendAfter; } });
      return { ok: true };
    });
  }

  // Xếp lịch nhắc các mốc lễ đang "Chờ nhắc": hẹn gửi 08:00 trước ngày lễ theo số ngày đã thiết lập
  // auto: chỉ lấy mốc đã tới số ngày nhắc trước
  function scheduleLunarIn(d, auto) {
      var today = parseViDate(getTodayVi()), out = { ok: true, events: 0, sent: 0, self: 0, skipped: [] };
      var data = { profiles: d.profiles, contracts: d.contracts, lunarEvents: d.lunarEvents, orders: [], photoLogs: [] };
      d.lunarEvents.forEach(function (ev) {
        if (ev.remind !== 'Chờ nhắc' || ev.cancelled) return;
        var day = ev.solar ? parseViDate(ev.solar) : null;
        if (day === null) { out.skipped.push(ev.title + ' (chưa có ngày dương)'); return; }
        if (day < today) { out.skipped.push(ev.title + ' (đã qua)'); return; }
        var common = ev.type === 'Khóa lễ chung', ruleId = common ? 'grand' : 'memorial', r = alertRuleIn(d, ruleId);
        if (!r.enabled) { out.skipped.push(ev.title + ' (mẫu "' + r.name + '" đang tắt)'); return; }
        var y = ev.solar.split('/'), days = r.days || [1];
        if (auto && day - today > Math.max.apply(null, days) * 86400000) return;
        d.profiles.forEach(function (p) {
          if (p.mergedInto || p.state !== 'Đang hoạt động') return;
          if (!common && profileLinks(p, data).lunarEvents.indexOf(ev) === -1) return;
          if (d.lunarReplies.some(function (x) { return x.eventId === ev.id && x.profileId === p.id; })) { out.self++; return; }
          var seen = false;
          days.forEach(function (n) {
            var at = new Date(+y[2], y[1] - 1, +y[0] - n, 8, 0).getTime();
            // Mốc nhắc đã qua thì chỉ gửi ngay một lần, không gửi dồn nhiều tin
            if (at <= Date.now()) { if (seen) return; seen = true; at = 0; }
            // Cùng ngày giỗ đó gia đình đã được nhắc theo lịch tự tính thì không gửi lại
            if (!common && !at && toldSince(d, day - days[0] * 86400000, function (x, ref) { return x.profileId === p.id && (ref === ev.id || (/^MT\|/.test(ref) && ref.split('|')[3] === ev.solar)); })) return;
            out.sent += noticeProfile(d, ruleId, p, { ref: ev.id, sendAfter: at, content: ev.title + ' vào ' + ev.lunar + ' (' + ev.solar + '). Gia đình có thể đặt lễ tại chùa hoặc báo tự cúng tại nhà.' });
          });
        });
        ev.remind = 'Đã lên lịch nhắc';
        out.events++;
      });
      return out;
  }
  function scheduleLunarReminders(actor) {
    return mutate(function (d) {
      var out = scheduleLunarIn(d);
      if (!out.events) return { ok: false, error: out.skipped.length ? 'Chưa xếp lịch được: ' + out.skipped.join('; ') + '.' : 'Không có mốc lễ nào đang chờ nhắc.' };
      addAudit(d, actor, 'Lên lịch nhắc lễ', out.events + ' mốc lễ', out.sent + ' tin' + (out.self ? ' - Bỏ qua ' + out.self + ' gia đình đã báo tự cúng tại nhà' : '') + (out.skipped.length ? ' - Chưa xếp: ' + out.skipped.join('; ') : ''));
      return out;
    });
  }

  // ==================== GIA ĐÌNH BÁO TỰ CÚNG TẠI NHÀ ====================
  function setLunarReply(eventId, sess, on) {
    return mutate(function (d) {
      var ev = d.lunarEvents.find(function (x) { return x.id === eventId; }) || autoEventById(d, eventId), p = getMainProfile(sess), owner = ownerKey(sess);
      if (!ev) return { ok: false, error: 'Mốc lễ này vừa được nhà chùa thay đổi.' };
      if (!p) return { ok: false, error: 'Tài khoản chưa liên kết hồ sơ hương linh nào.' };
      // Mốc riêng của người thân thứ hai thì ghi theo đúng hồ sơ đó
      var data = { profiles: d.profiles, contracts: d.contracts, lunarEvents: d.lunarEvents, orders: [], photoLogs: [] };
      var mine = getFamilyProfiles(sess, isDemoFamily(sess) ? demoFamilySlot() : '').find(function (x) { return ev.auto ? x.id === ev.profileId : profileLinks(x, data).lunarEvents.indexOf(ev) !== -1; });
      if (!mine && ev.type !== 'Khóa lễ chung') return { ok: false, error: 'Mốc lễ này không thuộc hồ sơ của gia đình.' };
      mine = mine || p;
      d.lunarReplies = d.lunarReplies.filter(function (x) { return !(x.eventId === eventId && x.owner === owner); });
      if (on) d.lunarReplies.unshift({ eventId: eventId, owner: owner, profileId: mine.id, soul: mine.name, by: sess.name, reply: 'Tự cúng tại nhà', at: fmtStamp(Date.now()) });
      return { ok: true };
    });
  }

  // ==================== YÊU CẦU CỦA GIA ĐÌNH ====================
  var REQUEST_KINDS = ['Gọi lại tư vấn', MOVE_SLOT, MOVE_LEAVE, 'Đổi chủ hồ sơ', 'Báo mất Thẻ An Vị', DATA_REQUEST, ADD_SOUL];
  // Đổi ô: Mới gửi → Đang xử lý → Chờ gia đình xác nhận → Chờ thu phí (nếu có) → Chờ chuyển ô → Đã xong. Có thể Tạm dừng giữa chừng.
  function isRequestOpen(r) { return r.status !== 'Đã xong' && r.status !== 'Từ chối'; }
  function fmtPhone(v) { return phoneKey(v).replace(/^(\d{4})(\d{3})(\d{3,4})$/, '$1 $2 $3'); }
  function checkMoveIn(d, kind, prof, m) {
    var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, txt = function (v, n) { return String(v || '').trim().slice(0, n); };
    if (kind === MOVE_SLOT) {
      var wish = txt(m.wishSlot, 24).toUpperCase();
      if (MOVE_SLOT_REASONS.indexOf(m.reason) === -1) return fail('mvReason', 'Vui lòng chọn lý do đổi ô.');
      if (wish) { var plan = planRelocation(d, prof.id, wish, true); if (!plan.ok) return fail('mvWish', plan.error); }
      return { ok: true, move: { reason: m.reason, wishSlot: wish } };
    }
    var day = String(m.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!txt(m.dest, 120)) return fail('mvDest', 'Vui lòng nhập nơi chuyển tới.');
    if (!day || parseViDate(day[3] + '/' + day[2] + '/' + day[1]) < parseViDate(getTodayVi())) return fail('mvDate', 'Vui lòng chọn ngày dự kiến từ hôm nay trở đi.');
    if (!txt(m.receiver, 60)) return fail('mvReceiver', 'Vui lòng nhập người đến nhận.');
    if (!txt(m.receiverRel, 40)) return fail('mvReceiverRel', 'Vui lòng nhập quan hệ với hương linh.');
    if (!phoneOk(m.receiverPhone)) return fail('mvReceiverPhone', 'Số điện thoại người nhận cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
    if (!txt(m.reason, 200)) return fail('mvReason', 'Vui lòng ghi lý do.');
    if (!m.agreed) return fail('mvAgreed', 'Cần xác nhận gia đình đã thống nhất việc chuyển đi.');
    return { ok: true, move: { reason: txt(m.reason, 200), dest: txt(m.dest, 120), date: m.date, receiver: txt(m.receiver, 60), receiverRel: txt(m.receiverRel, 40), receiverPhone: fmtPhone(m.receiverPhone) } };
  }
  // p: { kind, by, phone, sess, profileId, note, memberId, source, move }
  function createFamilyRequest(p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; };
      if (REQUEST_KINDS.indexOf(p.kind) === -1) return fail('Loại yêu cầu không hợp lệ.');
      var by = String(p.by || (p.sess && p.sess.name) || '').trim(), phone = String(p.phone || (p.sess && p.sess.phone) || ''), note = String(p.note || '').trim().slice(0, 500);
      if (!by) return fail('Vui lòng nhập họ tên.');
      if (!/^0\d{9,10}$/.test(phoneKey(phone))) return fail('Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
      var r = { code: uniqueCode(d.familyRequests, 'code', 'YC-', 100, 899), kind: p.kind, by: by, phone: fmtPhone(phone), owner: p.sess ? ownerKey(p.sess) : '', profileId: '', slot: '', contractId: '', note: note, status: 'Mới gửi', createdAt: fmtStamp(Date.now()), source: p.source || 'Trang chủ' };
      if (p.kind === 'Gọi lại tư vấn') {
        if (d.familyRequests.some(function (x) { return x.kind === r.kind && isRequestOpen(x) && phoneKey(x.phone) === phoneKey(phone); })) return fail('Số điện thoại này đã có yêu cầu gọi lại đang chờ. Ban Tri khách sẽ gọi sớm.');
      } else if (p.kind === DATA_REQUEST) {
        if (!p.sess) return fail('Vui lòng đăng nhập để gửi yêu cầu.');
        if (!note) return fail('Vui lòng ghi nội dung cần xem, sửa hoặc xóa.');
        if (d.familyRequests.some(function (x) { return x.kind === r.kind && x.owner === r.owner && isRequestOpen(x); })) return fail('Yêu cầu về dữ liệu trước đó đang được nhà chùa xử lý.');
        r.profileId = p.profileId || '';
      } else {
        var prof = resolveProfile(p.profileId, d.profiles);
        if (!prof || !isSlotCode(prof.slot)) return fail('Hồ sơ này không còn gắn với ô nào tại chùa.');
        if (d.familyRequests.some(function (x) { return x.kind === r.kind && x.profileId === prof.id && isRequestOpen(x); })) return fail('Yêu cầu "' + r.kind + '" của hồ sơ này đang được nhà chùa xử lý.');
        var c = activeContract(d.contracts, prof.slot);
        r.profileId = prof.id; r.slot = prof.slot; r.contractId = c ? c.id : '';
        if (p.kind === MOVE_SLOT || p.kind === MOVE_LEAVE) {
          var before = openMoveRequest(d, prof.id);
          if (before) return fail('Yêu cầu "' + before.kind + '" (' + before.code + ') đang được xử lý. Cần xong yêu cầu đó trước.');
          if (!c || KEEPING_STATES.indexOf(c.state) === -1) return fail('Hợp đồng chưa ở trạng thái lưu giữ nên chưa thể gửi yêu cầu này.');
          var mv = checkMoveIn(d, p.kind, prof, p.move || {});
          if (!mv.ok) return mv;
          r.move = mv.move;
        }
        if (p.kind === ADD_SOUL) {
          if (!requireRepOf(p.sess, prof)) return fail('Chỉ Người đại diện của hồ sơ này mới được gửi yêu cầu.');
          if (!canAddSecondSoul(prof.slot)) return fail('Ô này không nhận thêm hương linh được.');
          var two = p.soul || {}, soulName = String(two.name || '').trim().replace(/\s+/g, ' '), lunar = String(two.lunar || '').trim();
          if (soulName.length < 2 || /[<>"&]/.test(soulName)) return fail('Vui lòng nhập thế danh của người được gửi thêm.');
          if (!readFullDate(two.solar) && !/^\d{1,2}\/\d{1,2}(\D|$)/.test(lunar)) return fail('Cần ngày mất dương hoặc ngày giỗ âm.');
          var late = checkDeathDate(two.solar);
          if (late) return fail(late);
          r.addSoul = { name: soulName, dharma: String(two.dharma || '').trim().slice(0, 40), solar: String(two.solar || ''), lunar: lunar.slice(0, 20) };
          r.note = 'Người gửi thêm: ' + soulName + (r.addSoul.dharma ? ' (' + r.addSoul.dharma + ')' : '') + ' - ' + (r.addSoul.solar ? 'mất ngày ' + r.addSoul.solar.split('-').reverse().join('/') : 'giỗ ' + lunar) + '. Gia đình sẽ mang giấy chứng tử, giấy hỏa táng bản gốc tới chùa.';
        }
        if (p.kind === 'Đổi chủ hồ sơ') {
          if (!prof.heir) return fail('Vui lòng khai người kế thừa trước khi đề nghị chuyển quyền.');
          if (!note) return fail('Vui lòng ghi lý do chuyển quyền.');
          r.newRep = prof.heir.name + ' (' + prof.heir.rel + ')'; r.heirPhone = prof.heir.phone;
        }
        if (p.kind === 'Báo mất Thẻ An Vị') prof.card = Object.assign(cardOf(prof), { status: 'Đã khóa', lockedAt: r.createdAt });
      }
      d.familyRequests.unshift(r);
      addAudit(d, by + ' (' + ((p.sess && p.sess.role) || 'Khách') + ')', 'Gửi yêu cầu', r.code, r.kind + (r.slot ? ' - Ô ' + r.slot : '') + (r.newRep ? ' - Chuyển quyền cho ' + r.newRep : ''));
      return { ok: true, request: clone(r) };
    });
  }
  function closeRequestIn(d, r, status, result, actor) {
    r.status = status; r.result = result; r.doneBy = actor; r.doneAt = fmtStamp(Date.now());
    if (r.kind !== 'Gọi lại tư vấn') sendNotice(d, 'request-result', { to: r.by, phone: r.phone, owner: r.owner, profileId: r.profileId, ref: r.code, content: r.kind + (r.slot ? ' (ô ' + r.slot + ')' : '') + ': ' + (status === 'Từ chối' ? 'chưa thực hiện được. ' : 'đã xong. ') + result });
  }
  function moveNotice(d, r, text) { sendNotice(d, 'request-result', { to: r.by, phone: r.phone, owner: r.owner, profileId: r.profileId, ref: r.code, content: text, action: 'Xem hồ sơ' }); }
  function moveFeeTx(d, r) { return r.feeOrder ? d.transactions.filter(function (t) { return t.order === r.feeOrder && isTxOpen(t); }) : []; }
  function getMoveFee(r) {
    var open = moveFeeTx({ transactions: view('transactions') }, r);
    return { left: open.reduce(function (a, t) { return a + txGap(t); }, 0), reported: open.some(function (t) { return t.status === 'Chờ đối soát'; }) };
  }
  // Gia đình đồng ý ô mới (trên app, hoặc tại quầy do Tri khách ghi nhận)
  function acceptMoveIn(d, r, actor) {
    if (r.kind !== MOVE_SLOT || r.status !== 'Chờ gia đình xác nhận') return 'Yêu cầu này không còn chờ xác nhận.';
    var c = d.contracts.find(function (x) { return x.id === r.contractId; });
    if (!c || CLOSED_CONTRACTS.indexOf(c.state) !== -1) return 'Hợp đồng không còn hiệu lực.';
    r.acceptedBy = actor; r.acceptedAt = fmtStamp(Date.now());
    if (r.proposal.fee > 0) {
      r.feeOrder = c.id + '-DO'; r.status = 'Chờ thu phí';
      counterTx(d, { method: 'VietQR', actor: actor }, r.feeOrder, r.proposal.fee);
    } else r.status = 'Chờ chuyển ô';
    addAudit(d, actor, 'Gia đình đồng ý ô mới', r.code, 'Ô ' + r.slot + ' → ' + r.proposal.slot + (r.proposal.fee ? ' - Phí ' + fmtMoney(r.proposal.fee) : ' - Không thu phí'));
    return '';
  }
  // Bước phía nhà chùa. p: { action: 'propose' | 'accept' | 'pause' | 'resume', slot, fee, note, reason, actor }
  function staffMoveStep(code, p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; }, r = d.familyRequests.find(function (x) { return x.code === code; });
      if (!r || !r.move && r.kind !== MOVE_LEAVE || !isRequestOpen(r)) return fail('Yêu cầu ' + code + ' không còn chờ xử lý.');
      if (p.action === 'pause') {
        var why = String(p.reason || '').trim().slice(0, 300);
        if (r.status === 'Tạm dừng') return fail('Yêu cầu này đang tạm dừng.');
        if (!why) return fail('Vui lòng ghi lý do tạm dừng.');
        r.prevStatus = r.status; r.status = 'Tạm dừng'; r.pauseReason = why;
        addAudit(d, p.actor, 'Tạm dừng yêu cầu', r.code, r.kind + ' - ' + why);
        moveNotice(d, r, r.kind + ' (ô ' + r.slot + ') đang tạm dừng: ' + why);
      } else if (p.action === 'resume') {
        if (r.status !== 'Tạm dừng') return fail('Yêu cầu này không tạm dừng.');
        r.status = r.prevStatus || 'Đang xử lý'; delete r.prevStatus; delete r.pauseReason;
        // Thủ quỹ có thể đã đối soát phí trong lúc tạm dừng
        if (r.status === 'Chờ thu phí' && !moveFeeTx(d, r).length) r.status = 'Chờ chuyển ô';
        addAudit(d, p.actor, 'Mở lại yêu cầu', r.code, r.kind + ' - ' + r.status);
      } else if (p.action === 'accept') {
        var err = acceptMoveIn(d, r, p.actor);
        if (err) return fail(err);
      } else if (p.action === 'propose') {
        var fee = Number(p.fee || 0), to = String(p.slot || '').trim().toUpperCase();
        if (r.kind !== MOVE_SLOT || ['Mới gửi', 'Đang xử lý', 'Chờ gia đình xác nhận'].indexOf(r.status) === -1) return fail('Bước này không đổi ô đề nghị được nữa.');
        if (!to) return fail('Vui lòng chọn ô mới.');
        if (!Number.isInteger(fee) || fee < 0) return fail('Phí đổi ô phải là số nguyên từ 0 trở lên.');
        var plan = planRelocation(d, r.profileId, to, true);
        if (!plan.ok) return fail(plan.error);
        releaseMovedSlots(d.slots, r.code);
        Object.assign(materializeSlot(d.slotGroups, d.slots, to), { state: MOVING, moveRef: r.code });
        r.proposal = { slot: to, fee: fee, note: String(p.note || '').trim().slice(0, 300), by: p.actor, at: fmtStamp(Date.now()) };
        r.status = 'Chờ gia đình xác nhận'; r.owner2 = r.owner2 || p.actor;
        addAudit(d, p.actor, 'Đề nghị ô mới', r.code, 'Ô ' + r.slot + ' → ' + to + ' - ' + (fee ? 'Phí ' + fmtMoney(fee) : 'Không thu phí'));
        moveNotice(d, r, 'Nhà chùa đề nghị chuyển từ ô ' + r.slot + ' sang ô ' + to + (fee ? ', phí ' + fmtMoney(fee) : ', không thu phí') + '. Mời gia đình xác nhận.');
      } else return fail('Thao tác không hợp lệ.');
      return { ok: true, request: clone(r) };
    });
  }
  // Bước phía gia đình: 'accept' | 'decline' | 'paid'. Chỉ Người đại diện của đúng hồ sơ
  function familyMoveStep(code, action, sess) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; }, r = d.familyRequests.find(function (x) { return x.code === code; });
      if (!sess || sess.role !== 'Người đại diện') return fail('Chỉ Người đại diện được xác nhận.');
      if (!r || !isRequestOpen(r) || !(r.owner === ownerKey(sess) || myProfileIds(sess).indexOf(r.profileId) !== -1)) return fail('Yêu cầu này không còn chờ gia đình.');
      var actor = sess.name + ' (Người đại diện)';
      if (action === 'accept') { var err = acceptMoveIn(d, r, actor); if (err) return fail(err); }
      else if (action === 'decline') {
        if (r.status !== 'Chờ gia đình xác nhận') return fail('Yêu cầu này không còn chờ xác nhận.');
        releaseMovedSlots(d.slots, r.code);
        addAudit(d, actor, 'Gia đình xin ô khác', r.code, 'Không nhận ô ' + r.proposal.slot);
        delete r.proposal; r.status = 'Đang xử lý';
      } else if (action === 'paid') {
        var tx = moveFeeTx(d, r);
        if (r.status !== 'Chờ thu phí' || !tx.length) return fail('Không còn khoản phí nào chờ nộp.');
        tx.forEach(function (t) { t.status = 'Chờ đối soát'; });
        addAudit(d, actor, 'Báo đã chuyển khoản', r.feeOrder, 'Phí đổi ô - Yêu cầu ' + r.code);
      } else return fail('Thao tác không hợp lệ.');
      return { ok: true, request: clone(r) };
    });
  }
  // p: { action: 'take' | 'done' | 'reject', result, actor }
  function resolveFamilyRequest(code, p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; };
      var r = d.familyRequests.find(function (x) { return x.code === code; }), text = String(p.result || '').trim().slice(0, 300);
      if (!r || !isRequestOpen(r)) return fail('Yêu cầu ' + code + ' đã được xử lý trước đó.');
      if (p.action === 'take') {
        if (r.status !== 'Mới gửi') return fail('Yêu cầu ' + code + ' đã có người nhận xử lý.');
        r.status = 'Đang xử lý'; r.owner2 = p.actor;
        addAudit(d, p.actor, 'Nhận xử lý yêu cầu', r.code, r.kind + ' - ' + r.by);
        return { ok: true, request: clone(r) };
      }
      if (!text) return fail(p.action === 'reject' ? 'Vui lòng ghi lý do từ chối.' : 'Vui lòng ghi kết quả xử lý.');
      if (p.action === 'reject') {
        // Đóng yêu cầu đổi ô: trả ô đang giữ và đóng phiếu phí chưa thu
        var fees = moveFeeTx(d, r), got = r.feeOrder && r.status !== 'Đã xong' ? d.transactions.some(function (t) { return t.order === r.feeOrder && t.status !== TX_CLOSED && (Number(t.actual) > 0 || t.status === 'Chờ đối soát'); }) : false;
        if (got) return fail('Gia đình đã nộp hoặc đã báo chuyển phí đổi ô. Thủ quỹ cần xử lý khoản này trước khi từ chối.');
        fees.forEach(function (t) { t.status = TX_CLOSED; t.closedBy = r.code; });
        releaseMovedSlots(d.slots, r.code);
        // Từ chối cấp lại thẻ (vd: gia đình đã tìm thấy) thì mở lại thẻ cũ
        if (r.kind === 'Báo mất Thẻ An Vị') { var kp = resolveProfile(r.profileId, d.profiles); if (kp && kp.card) kp.card.status = 'Đang hiệu lực'; }
        closeRequestIn(d, r, 'Từ chối', text, p.actor);
      } else {
        var prof = r.profileId ? resolveProfile(r.profileId, d.profiles) : null;
        if (r.kind === MOVE_SLOT || r.kind === MOVE_LEAVE) return fail('Yêu cầu này chỉ đóng khi đã thực hiện di dời trên hồ sơ.');
        if (r.kind === ADD_SOUL) return fail('Yêu cầu này chỉ đóng khi đã thêm hương linh vào ô trên Sơ đồ ô.');
        if (r.kind === 'Đổi chủ hồ sơ') { var moved = changeRepIn(d, prof, r); if (moved.error) return fail(moved.error); }
        if (r.kind === 'Báo mất Thẻ An Vị') renewCardIn(prof);
        closeRequestIn(d, r, 'Đã xong', text, p.actor);
      }
      addAudit(d, p.actor, r.status === 'Từ chối' ? 'Từ chối yêu cầu' : 'Hoàn tất yêu cầu', r.code, r.kind + ' - ' + text);
      return { ok: true, request: clone(r), moved: typeof moved === 'object' ? moved : null };
    });
  }
  // Chuyển quyền Người đại diện cho người kế thừa đã khai: cả gia đình chuyển một lần, tài khoản cũ bị khóa.
  // Trả về { error } hoặc { name, phone, pass } (pass chỉ có khi phải tạo tài khoản mới)
  function changeRepIn(d, prof, r) {
    var heir = prof && prof.heir;
    if (!heir) return { error: 'Hồ sơ chưa khai người kế thừa.' };
    if (r && r.heirPhone && phoneKey(r.heirPhone) !== phoneKey(heir.phone)) return { error: 'Người kế thừa đã đổi sau khi gửi yêu cầu. Vui lòng từ chối và nhờ gia đình gửi lại.' };
    var oldKey = phoneKey(prof.phone), oldName = personKey(prof.rep), newKey = phoneKey(heir.phone);
    var mine = d.profiles.filter(function (x) { return !x.mergedInto && (x === prof || (Boolean(oldKey) && phoneKey(x.phone) === oldKey && personKey(x.rep) === oldName)); });
    var accs = getAccounts(), to = accs.find(function (a) { return phoneKey(a.phone) === newKey; }), pass = '';
    if (to && to.group !== 'family') return { error: 'Số của người kế thừa đang là tài khoản nội bộ.' };
    var isDemoHome = mine.some(function (x) { return x.id === 'HL-01'; });
    var olds = accs.filter(function (a) { return a !== to && a.group === 'family' && !a.locked && (phoneKey(a.phone) === oldKey || (isDemoHome && isDemoId(a.id) && a.role === 'Người đại diện')); });
    var oldOwners = olds.map(function (a) { return isDemoId(a.id) ? 'gia-dinh-mau' : a.id; }).concat(oldKey ? ['sdt-' + oldKey] : []);
    if (!to) {
      pass = tempPass();
      to = { id: 'user_' + Date.now(), phone: newKey, pass: pass, name: heir.name, role: 'Người đại diện', group: 'family', target: resolveTarget('Người đại diện'), mustChangePass: true };
      accs.unshift(to);
    }
    var name = bareName(to.name);
    Object.assign(to, { role: 'Người đại diện', pendingVerify: false, profileId: prof.id, slotRef: '', locked: false, desc: 'Người đại diện (nhận quyền từ ' + prof.rep + ')' });
    olds.forEach(function (a) { a.locked = true; a.lockedReason = 'Đã chuyển quyền cho ' + name; });
    mine.forEach(function (x) {
      var c = activeContract(d.contracts, x.slot);
      x.rep = name; x.phone = fmtPhone(heir.phone); x.relation = heir.rel || '';
      // CCCD đang lưu là của người đại diện cũ nên phải đối chiếu lại
      x.cccd = ''; delete x.heir;
      d.slots.forEach(function (sl) { if (sl.code === x.slot) sl.rep = name; });
      if (c) { c.rep = name; if (c.phone) c.phone = x.phone; if (c.docsVerified) c.docsVerified.repCccd = false; }
      d.familyMembers.forEach(function (m) { if (m.profileId === x.id && m.isRep) { m.isRep = false; m.status = 'Đã thu hồi'; } });
    });
    var newOwner = isDemoId(to.id) ? 'gia-dinh-mau' : to.id;
    [d.orders, d.miniOrders, d.familyRequests].forEach(function (list) { (list || []).forEach(function (o) { if (o.owner && oldOwners.indexOf(o.owner) !== -1) o.owner = newOwner; }); });
    if (!writeAccountsBox(accs)) return { error: NOT_SAVED };
    // Mật khẩu tạm chỉ nằm trong bản xem trước trả về, không lưu vào hộp thư đã gửi
    var subject = 'Bạn đã nhận quyền Người đại diện', hello = 'Kính gửi ' + name + ', nhà chùa đã chuyển quyền quản lý hồ sơ của gia đình cho bạn. ';
    var login = pass ? 'Đăng nhập bằng số ' + fmtPhone(heir.phone) + ', mật khẩu tạm ' + pass + '.' : 'Bạn đăng nhập bằng tài khoản sẵn có, số ' + fmtPhone(heir.phone) + '.';
    sendMail(d, heir.email, 'nhanquyen', subject, hello + (pass ? 'Đăng nhập bằng số ' + fmtPhone(heir.phone) + ', mật khẩu tạm gửi trong thư.' : login));
    return { name: name, phone: fmtPhone(heir.phone), pass: pass, mail: heir.email ? { to: heir.email, subject: subject, body: hello + login } : null };
  }
  function sendMail(d, to, kind, subject, body) {
    if (to) d.outbox = [{ to: to, kind: kind, subject: subject, body: body, at: fmtStamp(Date.now()) }].concat(d.outbox || []).slice(0, 30);
  }
  function setHeir(sess, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; };
      var ids = sess ? myProfileIds(sess) : [], mine = d.profiles.filter(function (x) { return ids.indexOf(x.id) !== -1; });
      if (!mine.length || !requireRepOf(sess, mine[0])) return fail('', 'Chỉ Người đại diện mới được khai người kế thừa.');
      var name = String(p.name || '').trim().replace(/\s+/g, ' '), rel = String(p.rel || '').trim(), phone = phoneKey(p.phone), email = String(p.email || '').trim();
      if (name.length < 2 || /[<>"&]/.test(name)) return fail('name', 'Vui lòng nhập họ tên, không dùng các ký tự < > " &.');
      if (!rel || /[<>"&]/.test(rel)) return fail('rel', 'Vui lòng nhập quan hệ.');
      if (!/^0\d{9,10}$/.test(phone)) return fail('phone', 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
      if (phone === phoneKey(sess.phone) || mine.some(function (x) { return phoneKey(x.phone) === phone; })) return fail('phone', 'Người kế thừa phải dùng số khác số của bạn.');
      if (!email) return fail('email', 'Vui lòng nhập email để gửi thông báo cho người kế thừa.');
      if (email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return fail('email', 'Email chưa đúng định dạng.');
      if (getAccounts().some(function (a) { return a.group !== 'family' && phoneKey(a.phone) === phone; })) return fail('phone', 'Số này không dùng được. Vui lòng liên hệ Ban Tri khách.');
      mine.forEach(function (x) { x.heir = { name: name, rel: rel, phone: fmtPhone(phone), email: email, at: getTodayVi() }; });
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Khai người kế thừa', mine[0].id, name + ' - ' + rel);
      sendMail(d, email, 'khai', 'Bạn được khai là người kế thừa', 'Kính gửi ' + name + ', ' + sess.name + ' đã khai bạn là người kế thừa hồ sơ lưu giữ tại chùa. Hiện bạn chưa cần làm gì. Khi nhà chùa duyệt chuyển quyền, bạn sẽ nhận thư kèm thông tin đăng nhập.');
      return { ok: true };
    });
  }
  // Người đại diện không còn tự gửi yêu cầu được: người kế thừa đến chùa, Trụ trì đối chiếu giấy tờ rồi duyệt
  function transferToHeir(profileId, reason, actor) {
    return mutate(function (d) {
      var prof = resolveProfile(profileId, d.profiles), text = String(reason || '').trim();
      if (!prof) return { ok: false, error: 'Không tìm thấy hồ sơ.' };
      if (text.length < 5) return { ok: false, error: 'Vui lòng ghi giấy tờ đã đối chiếu và lý do.' };
      var x = changeRepIn(d, prof, null);
      if (x.error) return { ok: false, error: x.error };
      d.familyRequests.forEach(function (r) { if (r.kind === 'Đổi chủ hồ sơ' && r.profileId === prof.id && isRequestOpen(r)) closeRequestIn(d, r, 'Đã xong', 'Đã chuyển quyền cho ' + x.name + '.', actor || ''); });
      addAudit(d, actor, 'Chuyển quyền cho người kế thừa', prof.id, x.name + ' - ' + text);
      return { ok: true, name: x.name, phone: x.phone, pass: x.pass, mail: x.mail };
    });
  }

  // ==================== LINK XEM LỄ ====================
  // Người thân xem khóa lễ không cần đăng nhập. Trang xem chỉ có tên khóa lễ và ngày, không có thông tin cá nhân.
  var VIEW_STATES = ['Đã xác nhận', 'Đang chuẩn bị', 'Đang làm lễ'];
  function sessionDay(d, order) {
    var s = d.sessions.find(function (x) { return x.name === order.session; });
    return s ? String(s.date).slice(0, 10) : '';
  }
  function createViewLink(sess, code) {
    return mutate(function (d) {
      var o = d.orders.find(function (x) { return x.code === code; }), ids = sess ? myProfileIds(sess) : [];
      var mine = o && sess && !sess.pendingVerify && ((o.owner && o.owner === ownerKey(sess)) || d.profiles.some(function (p) { return ids.indexOf(p.id) !== -1 && p.slot === o.slot; }));
      if (!mine) return { ok: false, error: 'Không tìm thấy đơn lễ của gia đình.' };
      var day = sessionDay(d, o);
      if (VIEW_STATES.indexOf(o.status) === -1 || !day) return { ok: false, error: 'Chỉ tạo được link khi nhà chùa đã xác nhận đơn.' };
      if (parseViDate(day) < parseViDate(getTodayVi())) return { ok: false, error: 'Khóa lễ này đã qua.' };
      var link = d.viewLinks.find(function (x) { return x.order === code; });
      if (!link) { link = { token: Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8), order: code, at: getTodayVi() }; d.viewLinks.push(link); }
      return { ok: true, token: link.token, session: o.session, date: day };
    });
  }
  function getViewLink(token) {
    var d = ensure().data, link = (d.viewLinks || []).find(function (x) { return x.token === token; });
    var o = link && d.orders.find(function (x) { return x.code === link.order; }), day = o ? sessionDay(d, o) : '';
    if (!o || !day || o.status === 'Đã hủy') return { ok: false, error: 'Link không đúng hoặc đã bị hủy.' };
    var gap = parseViDate(day) - parseViDate(getTodayVi());
    if (gap < 0) return { ok: false, error: 'Khóa lễ đã kết thúc nên link đã hết hạn.' };
    return { ok: true, session: o.session, date: day, today: gap === 0 };
  }

  // ==================== QUYỀN RIÊNG TƯ CỦA GIA ĐÌNH ====================
  // Mặc định đều tắt: nhà chùa chỉ được dùng khi gia đình tự bật
  var CONSENTS = [
    { id: 'photo-public', name: 'Cho nhà chùa dùng ảnh tại ô để giới thiệu', desc: 'Không kèm tên và mã ô' },
    { id: 'temple-news', name: 'Nhận tin về hoạt động khác của nhà chùa', desc: 'Khóa tu, từ thiện, đại lễ' }
  ];
  function getConsents(sess) { var c = (sess && view('consents')[ownerKey(sess)]) || {}; return { on: (c.on || []).slice(), at: c.at || '' }; }
  function saveConsents(sess, on) {
    if (!sess) return { ok: false, error: 'Vui lòng đăng nhập để lưu.' };
    return mutate(function (d) {
      var list = CONSENTS.filter(function (x) { return on.indexOf(x.id) !== -1; });
      d.consents[ownerKey(sess)] = { on: list.map(function (x) { return x.id; }), at: fmtStamp(Date.now()) };
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Cập nhật quyền đồng ý', 'Quyền riêng tư', list.length ? 'Đang cho phép: ' + list.map(function (x) { return x.name; }).join('; ') : 'Không cho phép mục tùy chọn nào');
      return { ok: true };
    });
  }

  // ==================== ĐỒNG Ý XỬ LÝ DỮ LIỆU & QUY ĐỊNH LƯU GIỮ ====================
  // Ô đồng ý không tích sẵn. Mỗi lần gửi phiếu lưu lại: ai, lúc nào, ở phiếu nào, đồng ý nội dung gì.
  var CONSENT_VERSION = 'TB-01';
  function noticeSections(kind) {
    var c = getSiteConfig();
    if (kind === 'terms') return ['Quy định lưu giữ tro cốt', [
      ['Giữ chỗ', 'Ô được giữ ' + getHoldPolicy().hours + ' giờ kể từ lúc gửi phiếu. Tiền chỉ được ghi nhận sau khi Thủ quỹ đối soát.'],
      ['Giấy tờ', 'Cần bản gốc giấy chứng tử (trích lục khai tử), giấy xác nhận hỏa táng và CCCD người đại diện. Đủ giấy tờ mới xếp lịch an vị. Đã mang hũ cốt đến mà thiếu giấy thì nhà chùa nhận tạm gửi tối đa ' + getOpsConfig().tempDays + ' ngày. Mất giấy tờ thì Trụ trì xem xét từng trường hợp.'],
      ['Người đại diện', 'Người đứng tên chịu trách nhiệm về thông tin, gia hạn và mọi yêu cầu đổi ô hoặc đưa tro cốt đi nơi khác.'],
      ['Giá ô đôi', 'Tính theo ô, không theo số người. Gửi thêm người thứ hai không thu thêm phí lưu giữ.'],
      ['Người liên hệ thứ hai', 'Nên khai thêm một người để nhà chùa báo tin khi không gọi được người đại diện. Gia đình cần báo trước cho người này.'],
      ['Hết hạn', overdueTerms()],
      ['Đổi ô, chuyển đi', 'Gia đình gửi yêu cầu, nhà chùa đối chiếu giấy tờ rồi mới bàn giao và lập biên bản.'],
      ['Hoàn tiền', 'Mức hoàn khi hủy giữ chỗ hoặc chuyển đi trước hạn theo quy định của nhà chùa. Ban Tri khách báo cụ thể trước khi gia đình ký hợp đồng.']
    ]];
    return ['Thông báo về dữ liệu cá nhân', [
      ['Bên giữ dữ liệu', c.name + ' - ' + c.address + ' - ' + c.hotline],
      ['Dữ liệu thu thập', 'Họ tên, số điện thoại, CCCD của người đăng ký; tên, pháp danh, ngày mất, ảnh và giấy tờ của người thân; lịch sử đặt lễ và công đức.'],
      ['Dữ liệu nhạy cảm', 'Thông tin về tín ngưỡng, ảnh giấy tờ tùy thân và giao dịch chuyển tiền là dữ liệu nhạy cảm, chỉ người được phân quyền mới xem.'],
      ['Dùng để làm gì', 'Lập hồ sơ lưu giữ, ghi tên vào Sớ, đối soát tiền, nhắc lễ và nhắc hạn. Không bán, không dùng để quảng cáo.'],
      ['Quyền của gia đình', 'Xem, sửa, xóa hoặc rút lại đồng ý bất cứ lúc nào bằng cách gửi yêu cầu Dữ liệu cá nhân trên Mini App hoặc gọi Ban Tri khách. Nhà chùa phản hồi trong 2 ngày làm việc.'],
      ['Khi không đồng ý', 'Gia đình vẫn có thể đến chùa làm thủ tục trực tiếp với Ban Tri khách.']
    ]];
  }
  function openNotice(kind) {
    var doc = global.document, old = doc.getElementById('alsNotice'), back = doc.activeElement, x = noticeSections(kind), box = doc.createElement('div');
    if (old) old.remove();
    box.id = 'alsNotice'; box.className = 'fixed inset-0 z-[80] bg-wood-950/60 flex items-center justify-center p-3';
    box.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="alsNoticeTitle" class="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden text-wood-900"><div class="px-5 py-3.5 border-b border-[#EAE2D6] flex items-center justify-between gap-2"><h3 id="alsNoticeTitle" class="text-sm font-extrabold">' + escDoc(x[0]) + '</h3><button type="button" data-close-notice aria-label="Đóng" class="w-8 h-8 rounded-lg hover:bg-wood-50 text-lg font-bold">&times;</button></div>' +
      '<dl class="p-5 overflow-y-auto space-y-3 text-xs leading-relaxed">' + x[1].map(function (r) { return '<div><dt class="font-bold">' + escDoc(r[0]) + '</dt><dd class="text-wood-700 mt-0.5">' + escDoc(r[1]) + '</dd></div>'; }).join('') + '<p class="text-[11px] text-wood-700 pt-2 border-t border-[#EAE2D6]">Bản mẫu, cần nhà chùa và người phụ trách pháp lý duyệt trước khi dùng thật.</p></dl>' +
      '<div class="px-5 py-3 border-t border-[#EAE2D6]"><button type="button" data-close-notice class="w-full py-2.5 rounded-xl bg-wood-900 text-gold-400 text-xs font-bold">Đã đọc</button></div></div>';
    var shut = function () { box.remove(); doc.removeEventListener('keydown', key, true); if (back && back.focus) back.focus(); };
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-close-notice]')) shut(); });
    doc.addEventListener('keydown', key, true);
    doc.body.appendChild(box);
    box.querySelector('[data-close-notice]').focus();
  }
  // Gắn ô đồng ý vào ngay trên nút gửi của một phiếu.
  // o: { form: tên phiếu, purpose, terms: có quy định lưu giữ hay không, who, phone: id ô nhập, onError }
  function mountConsent(formId, o) {
    var doc = global.document, form = doc.getElementById(formId), btn = form && form.querySelector('button[type="submit"]');
    if (!btn || form.querySelector('[data-als-consent]')) return;
    var link = function (kind, text) { return '<button type="button" data-open-notice="' + kind + '" class="font-bold text-gold-700 underline">' + text + '</button>'; };
    var line = function (key, html) { return '<label class="flex items-start gap-2 cursor-pointer"><input type="checkbox" data-als-consent="' + key + '" class="accent-[#DB7400] w-4 h-4 mt-0.5 shrink-0" /><span>' + html + '</span></label>'; };
    var box = doc.createElement('div');
    box.className = 'rounded-xl bg-wood-50 border border-[#EAE2D6] p-3 space-y-2 text-[11px] leading-relaxed text-wood-900';
    box.innerHTML = line('data', 'Tôi đồng ý để nhà chùa dùng thông tin trong phiếu này, gồm cả <strong>dữ liệu nhạy cảm</strong> về tín ngưỡng' + (o.terms ? ' và giấy tờ tùy thân' : '') + ', để ' + escDoc(o.purpose) + '. Tôi có thể rút lại bất cứ lúc nào. ' + link('privacy', 'Xem thông báo')) +
      (o.terms ? line('terms', 'Tôi đã đọc và đồng ý ' + link('terms', 'quy định lưu giữ tro cốt') + '.') : '') +
      '<p data-consent-err role="alert" class="hidden font-semibold text-rose-700">Vui lòng đánh dấu đồng ý để gửi phiếu.</p>';
    btn.parentNode.insertBefore(box, btn);
    var err = box.querySelector('[data-consent-err]'), ticks = function () { return Array.prototype.slice.call(box.querySelectorAll('[data-als-consent]')); };
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-open-notice]'); if (b) { e.preventDefault(); openNotice(b.getAttribute('data-open-notice')); } });
    box.addEventListener('change', function () { if (ticks().every(function (x) { return x.checked; })) err.classList.add('hidden'); });
    form.addEventListener('submit', function (e) {
      var miss = ticks().find(function (x) { return !x.checked; });
      if (miss) { e.preventDefault(); e.stopImmediatePropagation(); err.classList.remove('hidden'); miss.focus(); return; }
      var val = function (id) { var n = id && doc.getElementById(id); return n ? n.value.trim() : ''; }, sess = getSession() || {};
      var who = val(o.who) || sess.name || 'Khách', phone = val(o.phone) || sess.phone || '';
      mutate(function (d) {
        d.consentLogs.unshift({ at: fmtStamp(Date.now()), who: who, phone: phone, form: o.form, purpose: o.purpose, terms: Boolean(o.terms), version: CONSENT_VERSION });
        addAudit(d, who, 'Đồng ý xử lý dữ liệu cá nhân', o.form, 'Mục đích: ' + o.purpose + (o.terms ? ' - Đã đồng ý quy định lưu giữ' : '') + ' - Bản thông báo ' + CONSENT_VERSION);
        return { ok: true };
      });
    }, true);
    form.addEventListener('reset', function () { err.classList.add('hidden'); });
  }
  function resetConsent(formId) { var f = global.document.getElementById(formId); if (f) f.querySelectorAll('[data-als-consent]').forEach(function (x) { x.checked = false; }); }

  // Hộp hỏi lại trước khi hủy, thu hồi. o: { title, text, ok, reason (nhãn ô lý do, bỏ trống nếu không cần), onOk(reason) trả về lỗi hoặc rỗng }
  function dialogBox(id, title, body, foot) {
    var doc = global.document, old = doc.getElementById(id), back = doc.activeElement, box = doc.createElement('div');
    if (old) old.remove();
    box.id = id; box.className = 'fixed inset-0 z-[75] bg-wood-950/60 flex items-center justify-center p-3';
    box.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="' + id + 'Title" class="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[92vh] flex flex-col overflow-hidden text-wood-900"><div class="px-5 py-3.5 border-b border-[#EAE2D6] flex items-center justify-between gap-2"><h3 id="' + id + 'Title" class="text-sm font-extrabold">' + escDoc(title) + '</h3><button type="button" data-shut aria-label="Đóng" class="w-8 h-8 rounded-lg hover:bg-wood-50 text-lg font-bold">&times;</button></div><div class="p-5 overflow-y-auto space-y-3 text-xs leading-relaxed">' + body + '<p data-err role="alert" class="hidden p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold"></p></div><div class="px-5 py-3 border-t border-[#EAE2D6]">' + foot + '</div></div>';
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    var shut = function () { box.remove(); doc.removeEventListener('keydown', key, true); if (back && back.isConnected && back.focus) back.focus(); };
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-shut]')) shut(); });
    doc.addEventListener('keydown', key, true);
    doc.body.appendChild(box);
    return { box: box, shut: shut, err: function (t) { var n = box.querySelector('[data-err]'); n.textContent = t || ''; n.classList.toggle('hidden', !t); } };
  }
  function askConfirm(o) {
    var d = dialogBox('alsConfirm', o.title, '<p>' + escDoc(o.text) + '</p>' + (o.reason ? '<label class="block font-semibold">' + escDoc(o.reason) + '<textarea data-why rows="2" maxlength="200" class="mt-1 w-full px-3 py-2 rounded-xl bg-wood-50 border border-[#E2D9CC] font-normal focus:outline-none focus:border-gold-500"></textarea></label>' : ''),
      '<div class="grid grid-cols-2 gap-2"><button type="button" data-shut class="py-2.5 rounded-xl border border-[#E2D9CC] font-semibold text-xs">Quay lại</button><button type="button" data-ok class="py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs">' + escDoc(o.ok) + '</button></div>');
    d.box.querySelector('[data-ok]').addEventListener('click', function () { var w = d.box.querySelector('[data-why]'), e = o.onOk(w ? w.value.trim() : ''); if (e) d.err(e); else d.shut(); });
    (d.box.querySelector('[data-why]') || d.box.querySelector('[data-ok]')).focus();
  }
  // Hộp thanh toán dùng cho đơn lễ và gia hạn. o: { code, amount, title, label, renewTerm, by, onDone(way) }
  function openPayBox(o) {
    var cfg = getSiteConfig(), row = function (a, b, cls) { return '<p class="flex justify-between gap-3"><span class="text-wood-700 shrink-0">' + a + '</span><strong class="text-right break-words min-w-0 ' + (cls || '') + '">' + escDoc(b) + '</strong></p>'; };
    var d = dialogBox('alsPayBox', o.title, '<div class="mx-auto w-40 h-40 rounded-2xl border-2 border-gold-400 bg-white p-3 flex flex-col items-center justify-center text-center"><span class="text-2xl font-extrabold text-gold-700">VietQR</span><span class="text-[10px] text-wood-700 mt-1">Hình minh họa</span></div>' +
      '<div class="rounded-xl bg-wood-50 border border-[#EAE2D6] p-3 space-y-1">' + row('Nội dung thu', o.label) + row('Ngân hàng', cfg.bankName) + row('Chủ tài khoản', cfg.bankHolder) + row('Số tài khoản', cfg.bankAccount, 'tabular-nums') + row('Số tiền', fmtMoney(o.amount), 'text-gold-700 tabular-nums') + row('Nội dung chuyển khoản', transferContent(o.code), 'tabular-nums') + '</div>' +
      '<p class="text-wood-700">Sau khi chuyển, bấm báo để Thủ quỹ kiểm tra. Khoản này chỉ được ghi nhận khi nhà chùa đã đối soát.</p><input data-file type="file" accept="image/*,application/pdf" class="hidden" />',
      '<div class="space-y-2 text-xs"><button type="button" data-way="sent" class="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-wood-950 font-bold">Tôi đã chuyển khoản</button><div class="grid grid-cols-2 gap-2"><button type="button" data-way="receipt" class="py-2.5 rounded-xl border border-[#E2D9CC] font-semibold">Gửi ảnh biên lai</button><button type="button" data-way="cash" class="py-2.5 rounded-xl border border-[#E2D9CC] font-semibold">Nộp tiền mặt tại chùa</button></div></div>');
    var file = d.box.querySelector('[data-file]'), send = function (way) {
      var r = reportPayment({ code: o.code, amount: o.amount, renewTerm: o.renewTerm, by: o.by || (getSession() || {}).name || '', way: way, file: file.files[0] });
      if (!r.ok) { d.err(r.error); return; }
      d.shut(); if (o.onDone) o.onDone(way, r.txId);
    };
    file.addEventListener('change', function () { if (file.files.length) send('receipt'); });
    d.box.addEventListener('click', function (e) { var b = e.target.closest('[data-way]'); if (!b) return; if (b.getAttribute('data-way') === 'receipt') file.click(); else send(b.getAttribute('data-way')); });
    d.box.querySelector('[data-way]').focus();
  }
  function payDoneText(way, code) { return way === 'cash' ? 'Đã ghi nhận sẽ nộp tiền mặt cho ' + code + '. Gia đình nộp tại Ban Tri khách và nhận biên nhận.' : (way === 'receipt' ? 'Đã gửi ảnh biên lai ' + code + '. ' : 'Đã báo chuyển khoản ' + code + '. ') + (way === 'cash' ? '' : 'Chờ Thủ quỹ kiểm tra.'); }

  // Hạn xử lý yêu cầu dữ liệu cá nhân tính từ lúc nhận: phản hồi 2 ngày làm việc; rút đồng ý 15, xem hoặc sửa 10, xóa 20 ngày.
  function dataRequestDeadline(r) {
    var from = String(r.createdAt || '').slice(-10), n = 0, v = from, t = String(r.note || '').toLowerCase();
    if (!readFullDate(from)) return null;
    while (n < 2) { v = addDays(v, 1); if (readFullDate(v).jd % 7 < 5) n++; }
    var days = /xóa/.test(t) ? 20 : (/rút|ngừng|dừng/.test(t) ? 15 : 10);
    return { reply: v, done: addDays(from, days), days: days };
  }

  // ==================== SỰ CỐ CAMERA ====================
  var CAMERA_LOST = 'Mất tín hiệu', PHONE_BACKUP = 'Điện thoại tại chỗ';
  var CAMERA_MAKEUPS = ['Đã gửi ảnh hoặc video bù', 'Không cần bù, lễ không bị ảnh hưởng'];
  function incidentIn(d, camId) { return d.cameraIncidents.find(function (x) { return x.camId === camId && x.status !== 'Đã xong'; }) || null; }
  function getCameraIncident(camId) { return incidentIn({ cameraIncidents: view('cameraIncidents') }, camId); }
  // "Tạm dừng" là nhà chùa chủ động tắt; "Mất tín hiệu" là lỗi đang chờ xử lý
  function cameraState(cam) { return cam.enabled === false ? 'Tạm dừng' : (getCameraIncident(cam.id) ? CAMERA_LOST : 'Trực tuyến'); }
  // Đơn bị ảnh hưởng: lễ đang diễn ra hoặc diễn ra trong hôm nay
  function ordersOnAir(d) {
    var today = getTodayVi().slice(0, 5);
    return d.orders.filter(function (o) { return o.status === 'Đang làm lễ' || (['Đã xác nhận', 'Đang chuẩn bị'].indexOf(o.status) !== -1 && String(o.date || '').slice(0, 5) === today); });
  }
  function reportCameraIncident(camId, actor) {
    return mutate(function (d) {
      var cam = d.cameras.find(function (x) { return x.id === camId; });
      if (!cam) return { ok: false, error: 'Không tìm thấy camera này.' };
      if (cam.enabled === false) return { ok: false, error: cam.name + ' đang tạm dừng nên không ghi sự cố.' };
      var old = incidentIn(d, camId);
      if (old) return { ok: false, error: cam.name + ' đã có sự cố ' + old.id + ' đang xử lý.' };
      var n = d.cameraIncidents.reduce(function (m, x) { return Math.max(m, Number(String(x.id).replace(/\D/g, '')) || 0); }, 0) + 1;
      var hit = cam.access === 'Có đơn' ? ordersOnAir(d) : [];
      var x = { id: 'SC-' + String(n).padStart(3, '0'), camId: cam.id, camName: cam.name, kind: CAMERA_LOST, openedAt: fmtStamp(Date.now()), openedBy: actor, owner: '', checks: { power: false, network: false, device: false }, backup: '', status: 'Mới', orders: hit.map(function (o) { return o.code; }) };
      d.cameraIncidents.unshift(x);
      hit.forEach(function (o) { noticeOrder(d, 'camera-incident', o, { urgent: true, content: 'Camera khóa lễ ' + o.session + ' đang gián đoạn, nhà chùa đang xử lý. Khóa lễ vẫn diễn ra bình thường.' }); });
      addAudit(d, actor, 'Ghi sự cố camera', x.id, cam.name + ' - ' + CAMERA_LOST + ' - ' + hit.length + ' đơn lễ bị ảnh hưởng');
      return { ok: true, incident: clone(x) };
    });
  }
  // p: { action: 'take' | 'check' | 'backup' | 'close', key, on, backup, cause, makeup, actor }
  function updateCameraIncident(id, p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; }, x = d.cameraIncidents.find(function (e) { return e.id === id; });
      if (!x || x.status === 'Đã xong') return fail('Sự cố này đã được xử lý.');
      if (p.action === 'take') {
        if (x.owner) return fail(x.owner + ' đang xử lý sự cố này.');
        x.owner = p.actor; x.status = 'Đang xử lý';
        addAudit(d, p.actor, 'Nhận xử lý sự cố camera', x.id, x.camName);
      } else if (!x.owner) return fail('Vui lòng bấm Nhận xử lý trước.');
      else if (p.action === 'check') x.checks[p.key] = Boolean(p.on);
      else if (p.action === 'backup') {
        var cam = d.cameras.find(function (c) { return c.id === p.backup; });
        if (p.backup && p.backup !== PHONE_BACKUP && (!cam || cam.enabled === false || cam.access !== 'Có đơn' || cam.id === x.camId || incidentIn(d, cam.id))) return fail('Nguồn dự phòng này hiện không dùng được.');
        x.backup = p.backup || '';
        addAudit(d, p.actor, 'Đổi nguồn dự phòng', x.id, x.camName + ' - ' + (cam ? cam.name : x.backup || 'Không dùng dự phòng'));
      } else if (p.action === 'close') {
        var cause = String(p.cause || '').trim().slice(0, 300);
        if (!cause) return fail('Vui lòng ghi nguyên nhân và cách khắc phục.');
        if (x.orders.length && CAMERA_MAKEUPS.indexOf(p.makeup) === -1) return fail('Vui lòng chọn việc gửi bù cho gia đình.');
        x.cause = cause; x.makeup = x.orders.length ? p.makeup : ''; x.status = 'Đã xong'; x.closedAt = fmtStamp(Date.now()); x.closedBy = p.actor;
        d.orders.forEach(function (o) { if (x.orders.indexOf(o.code) !== -1) noticeOrder(d, 'camera-incident', o, { content: 'Camera khóa lễ ' + o.session + ' đã hoạt động lại.' + (x.makeup === CAMERA_MAKEUPS[0] ? ' Nhà chùa đã gửi ảnh hoặc video bù đến gia đình.' : '') }); });
        addAudit(d, p.actor, 'Đóng sự cố camera', x.id, x.camName + ' - ' + cause + (x.makeup ? ' - ' + x.makeup : ''));
      } else return fail('Thao tác không hợp lệ.');
      return { ok: true, incident: clone(x) };
    });
  }

  // ==================== THẺ AN VỊ ====================
  function cardOf(p) { return p.card ? p.card : { version: 1, status: 'Đang hiệu lực', issuedAt: '' }; }
  function getCard(p) {
    var c = cardOf(p);
    return { no: 'TAV-' + String(p.id).replace(/^HL-/, '') + '-' + pad2(c.version), version: c.version, status: isSlotCode(p.slot) ? c.status : 'Hết hiệu lực', issuedAt: c.issuedAt || '', lockedAt: c.lockedAt || '' };
  }
  function renewCardIn(p) { p.card = { version: cardOf(p).version + 1, status: 'Đang hiệu lực', issuedAt: getTodayVi() }; }
  function reissueCard(profileId, reason, actor) {
    return mutate(function (d) {
      var p = resolveProfile(profileId, d.profiles), why = String(reason || '').trim();
      if (!p || !isSlotCode(p.slot)) return { ok: false, error: 'Hồ sơ này không còn gắn với ô nào nên không cấp thẻ được.' };
      if (!why) return { ok: false, error: 'Vui lòng ghi lý do cấp lại thẻ.' };
      renewCardIn(p);
      var r = d.familyRequests.find(function (x) { return x.kind === 'Báo mất Thẻ An Vị' && x.profileId === p.id && isRequestOpen(x); });
      if (r) closeRequestIn(d, r, 'Đã xong', 'Đã cấp thẻ mới ' + getCard(p).no, actor);
      addAudit(d, actor, 'Cấp lại Thẻ An Vị', p.id, getCard(p).no + ' - Thẻ cũ hết hiệu lực - Lý do: ' + why);
      return { ok: true, card: getCard(p) };
    });
  }

  // ==================== THÀNH VIÊN GIA ĐÌNH ====================
  function bareName(v) { return String(v || '').replace(/^(Chị|Anh|Cô|Chú|Ông|Bà|Bác)\s+/i, ''); }
  function memberName(m) { var a = m.accountId && getAccount(m.accountId); return a ? bareName(a.name) : m.name; }
  function familyMembersIn(d, prof) {
    var list = d.familyMembers.filter(function (m) { return m.profileId === prof.id; }).map(function (m) {
      var a = m.accountId && getAccount(m.accountId);
      return Object.assign({}, m, { name: memberName(m), phone: a ? a.phone : m.phone });
    });
    if (!list.some(function (m) { return m.isRep; })) list.unshift({ id: '', profileId: prof.id, name: prof.rep, rel: prof.relation || '', phone: prof.phone, status: 'Đã duyệt', isRep: true });
    return list.sort(function (a, b) { return Boolean(b.isRep) - Boolean(a.isRep); });
  }
  function getFamilyMembers(profileId) {
    var p = resolveProfile(profileId);
    return p ? familyMembersIn({ familyMembers: view('familyMembers') }, p) : [];
  }
  function requireRepOf(sess, p) { return Boolean(sess) && !sess.pendingVerify && sess.role === 'Người đại diện' && Boolean(p) && myProfileIds(sess).indexOf(p.id) !== -1; }
  // Quan hệ cha mẹ - con giữa các hồ sơ của một gia đình, dùng để xếp hồ sơ theo đời
  function setProfileParent(sess, childId, parentId) {
    return mutate(function (d) {
      var child = resolveProfile(childId, d.profiles);
      if (!requireRepOf(sess, child)) return { ok: false, error: 'Chỉ Người đại diện mới được sắp xếp hồ sơ.' };
      if (parentId) {
        var up = resolveProfile(parentId, d.profiles), seen = {};
        if (!up || myProfileIds(sess).indexOf(up.id) === -1) return { ok: false, error: 'Hồ sơ cha mẹ không thuộc gia đình này.' };
        while (up && !seen[up.id]) {
          if (up.id === child.id) return { ok: false, error: 'Không thể chọn chính hồ sơ này hoặc đời con cháu của nó.' };
          seen[up.id] = true;
          up = up.parentId ? resolveProfile(up.parentId, d.profiles) : null;
        }
      }
      if (parentId && child.spouseId === resolveProfile(parentId, d.profiles).id) return { ok: false, error: 'Hai người đang là vợ chồng nên không thể là cha mẹ và con.' };
      if (parentId) child.parentId = parentId; else delete child.parentId;
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Sắp xếp gia phả', child.id, parentId ? 'Là con của ' + resolveProfile(parentId, d.profiles).name : 'Bỏ liên kết cha mẹ');
      return { ok: true };
    });
  }

  // Vợ chồng ghi hai chiều; chọn người mới thì liên kết cũ của cả hai được gỡ
  function setProfileSpouse(sess, profileId, spouseId) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; }, a = resolveProfile(profileId, d.profiles), b = spouseId ? resolveProfile(spouseId, d.profiles) : null;
      if (!requireRepOf(sess, a)) return fail('Chỉ Người đại diện mới được sắp xếp hồ sơ.');
      if (spouseId) {
        if (!b || b.id === a.id || myProfileIds(sess).indexOf(b.id) === -1) return fail('Vui lòng chọn một người khác trong gia đình.');
        var isUp = function (x, y) {
          var seen = {};
          while (x && x.parentId && !seen[x.id]) { seen[x.id] = true; if (x.parentId === y.id) return true; x = resolveProfile(x.parentId, d.profiles); }
          return false;
        };
        if (isUp(a, b) || isUp(b, a)) return fail('Hai người đang là đời trên, đời dưới của nhau.');
        if (a.parentId && a.parentId === b.parentId) return fail('Hai người đang là anh chị em.');
      }
      d.profiles.forEach(function (x) { if (x.spouseId && (x.spouseId === a.id || x.id === a.id || (b && (x.spouseId === b.id || x.id === b.id)))) delete x.spouseId; });
      if (b) { a.spouseId = b.id; b.spouseId = a.id; if (a.formerSpouseId === b.id) delete a.formerSpouseId; if (b.formerSpouseId === a.id) delete b.formerSpouseId; }
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Sắp xếp gia phả', a.id, b ? 'Vợ / chồng: ' + b.name : 'Bỏ liên kết vợ chồng');
      return { ok: true };
    });
  }

  // Tái hôn: ghi thêm vợ / chồng trước, không đụng tới liên kết vợ chồng hiện tại
  function setProfileFormerSpouse(sess, profileId, formerId) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; }, a = resolveProfile(profileId, d.profiles), b = formerId ? resolveProfile(formerId, d.profiles) : null;
      if (!requireRepOf(sess, a)) return fail('Chỉ Người đại diện mới được sắp xếp hồ sơ.');
      if (formerId) {
        if (!b || b.id === a.id || myProfileIds(sess).indexOf(b.id) === -1) return fail('Vui lòng chọn một người khác trong gia đình.');
        if (a.spouseId === b.id) return fail('Người này đang là vợ / chồng hiện tại.');
        if (a.parentId === b.id || b.parentId === a.id || (a.parentId && a.parentId === b.parentId)) return fail('Hai người đang là cha mẹ - con hoặc anh chị em.');
        a.formerSpouseId = b.id;
      } else delete a.formerSpouseId;
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Sắp xếp gia phả', a.id, b ? 'Vợ / chồng trước: ' + b.name : 'Bỏ vợ / chồng trước');
      return { ok: true };
    });
  }

  function inviteMember(sess, p) {
    return mutate(function (d) {
      var prof = resolveProfile(p.profileId, d.profiles), fail = function (field, msg) { return { ok: false, field: field, error: msg }; };
      var name = String(p.name || '').trim().replace(/\s+/g, ' '), rel = String(p.rel || '').trim(), phone = phoneKey(p.phone);
      if (!requireRepOf(sess, prof)) return fail('', 'Chỉ Người đại diện của hồ sơ này mới được mời thành viên.');
      if (name.length < 2 || /[<>"&]/.test(name)) return fail('name', 'Vui lòng nhập họ tên, không dùng các ký tự < > " &.');
      if (!rel) return fail('rel', 'Vui lòng nhập quan hệ với hương linh.');
      if (!/^0\d{9,10}$/.test(phone)) return fail('phone', 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
      var cur = familyMembersIn(d, prof).find(function (m) { return phoneKey(m.phone) === phone; });
      if (cur && cur.status !== 'Đã thu hồi') return fail('phone', cur.name + ' đã có trong danh sách với số điện thoại này.');
      var acc = getAccounts().find(function (a) { return phoneKey(a.phone) === phone; });
      if (acc && (acc.group !== 'family' || getFamilyProfiles(sessionOf(acc)).some(function (x) { return x.id !== prof.id; }))) return fail('phone', 'Số điện thoại này đang dùng cho một tài khoản khác. Vui lòng liên hệ Ban Tri khách.');
      if (cur) d.familyMembers = d.familyMembers.filter(function (m) { return m.id !== cur.id; });
      // Đã có tài khoản thì chỉ chờ người đại diện duyệt; chưa có thì chờ người thân đăng ký bằng đúng số này
      var m = { id: uniqueCode(d.familyMembers, 'id', 'TV-', 10, 89), profileId: prof.id, accountId: acc ? acc.id : '', name: name, rel: rel, phone: fmtPhone(phone), status: acc ? 'Chờ duyệt' : 'Đã mời', isRep: false, invitedAt: fmtStamp(Date.now()) };
      d.familyMembers.push(m);
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Mời thành viên gia đình', prof.id, name + ' - ' + rel);
      return { ok: true, member: clone(m) };
    });
  }
  // Duyệt / thu hồi có hiệu lực thật: tài khoản của thành viên được mở hoặc mất quyền xem hồ sơ
  function setMemberStatus(sess, memberId, status) {
    return mutate(function (d) {
      var m = d.familyMembers.find(function (x) { return x.id === memberId; }), prof = m && resolveProfile(m.profileId, d.profiles);
      if (!m || !requireRepOf(sess, prof)) return { ok: false, error: 'Chỉ Người đại diện của hồ sơ này mới được thực hiện.' };
      if (m.isRep) return { ok: false, error: 'Không thể thay đổi quyền của Người đại diện tại đây.' };
      var refused = status === 'Đã thu hồi' && m.status === 'Chờ duyệt';
      m.status = status; m.refused = refused;
      var accs = getAccounts(), a = m.accountId && accs.find(function (x) { return x.id === m.accountId; });
      if (a && !isDemoId(a.id)) {
        a.role = 'Thành viên gia đình'; a.pendingVerify = status !== 'Đã duyệt'; a.profileId = status === 'Đã duyệt' ? prof.id : ''; a.slotRef = '';
        delete a.inviteWait;
        if (!writeAccountsBox(accs)) return { ok: false, error: NOT_SAVED };
      }
      addAudit(d, sess.name + ' (' + sess.role + ')', status === 'Đã duyệt' ? 'Duyệt thành viên gia đình' : (refused ? 'Từ chối thành viên gia đình' : status === 'Đã thu hồi' ? 'Thu hồi quyền thành viên' : 'Cập nhật thành viên'), prof.id, memberName(m));
      return { ok: true, member: clone(m), refused: refused };
    });
  }

  // ==================== KHÓA LỄ & SỚ ====================
  // Chỉ đơn đã xác nhận mới được ghi tên vào Sớ
  var SO_READY = ['Đã xác nhận', 'Đang chuẩn bị', 'Đang làm lễ', 'Hoàn thành'];
  function orderSouls(o) { return (o.souls || []).length ? o.souls : [{ soul: o.soul, deathDate: o.deathDate, age: o.age, slot: o.slot }]; }
  // Tách nhiều hương linh trong một đơn, ghép đúng hồ sơ của gia đình nếu trùng tên
  function parseSouls(texts, family) {
    var names = [];
    [].concat(texts).forEach(function (text) {
      var m = String(text || '').trim().match(/^(.*?)\s*\(Pháp danh\s+(.*?)\)\s*$/i), base = m ? m[1] : String(text || ''), dh = m ? m[2].split(/\s*&\s*/) : [];
      base.split('&').forEach(function (x, i) {
        x = x.trim().replace(/\s+/g, ' ');
        if (x) x += dh[i] && dh[i] !== 'Đang cập nhật' ? ' (Pháp danh ' + dh[i] + ')' : '';
        if (x && names.indexOf(x) === -1) names.push(x);
      });
    });
    var souls = names.map(function (n) {
      var bare = n.replace(/\s*\(Pháp danh.*$/i, ''), p = (family || []).find(function (f) { return sharesSoul(bare, f.name); });
      var one = p && (profileSouls(p).find(function (s) { return sharesSoul(bare, s.name); }) || profileSouls(p)[0]);
      return p ? { soul: n, deathDate: one.solar + ' (' + one.lunar + ')', age: one.age, slot: p.slot } : { soul: n, deathDate: 'Theo thông tin đăng ký', age: 0, slot: '' };
    });
    return { souls: souls, label: names.join(' & ') };
  }
  function sessionOrders(d, name) { return d.orders.filter(function (o) { return o.session === name && o.status !== 'Đã hủy'; }); }
  function sessionTotals(name) {
    var list = sessionOrders({ orders: view('orders') }, name), out = { orders: list.length, ready: 0, waiting: 0, souls: 0, trays: 0, veg: 0, guests: 0, waitTrays: 0, waitVeg: 0, printed: 0, unprinted: 0 };
    list.forEach(function (o) {
      var ok = SO_READY.indexOf(o.status) !== -1, tray = orderHasTray(o) ? 1 : 0, veg = Number(o.vegMeals) || 0;
      if (!ok) { out.waiting++; out.waitTrays += tray; out.waitVeg += veg; return; }
      out.ready++; out.souls += orderSouls(o).length; out.trays += tray; out.veg += veg; out.guests += Number(o.guests) || 0;
      if (o.soPrinted) out.printed++; else out.unprinted++;
    });
    return out;
  }
  // onlyNew: chỉ các đơn chưa in, dùng cho bản in bổ sung
  function listSoOrders(name, onlyNew) {
    return sessionOrders({ orders: view('orders') }, name).filter(function (o) { return SO_READY.indexOf(o.status) !== -1 && !(onlyNew && o.soPrinted); });
  }
  function markSoPrinted(name, codes, actor) {
    return mutate(function (d) {
      var hit = sessionOrders(d, name).filter(function (o) { return codes.indexOf(o.code) !== -1 && !o.soPrinted; });
      if (!hit.length) return { ok: false, error: 'Các đơn này đã được đánh dấu in trước đó.' };
      hit.forEach(function (o) { o.soPrinted = { at: fmtStamp(Date.now()), by: actor }; });
      addAudit(d, actor, 'Đánh dấu đã in Sớ', name, hit.length + ' đơn: ' + hit.map(function (o) { return o.code; }).join(', '));
      return { ok: true, count: hit.length };
    });
  }
  function sessionParts(v) { var m = String(v || '').match(/(\d{2})\/(\d{2})\/(\d{4}).*?(\d{1,2}:\d{2})/); return m ? { date: m[1] + '/' + m[2] + '/' + m[3], time: m[4].padStart(5, '0'), at: new Date(+m[3], m[2] - 1, +m[1], +m[4].split(':')[0], +m[4].split(':')[1]).getTime() } : null; }
  function readSessionForm(p) {
    var day = String(p.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), cap = Number(p.cap);
    if (!day) return { field: 'date', error: 'Vui lòng chọn ngày làm lễ.' };
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time || '')) return { field: 'time', error: 'Vui lòng chọn giờ làm lễ.' };
    if (!Number.isInteger(cap) || cap < 1 || cap > 500) return { field: 'cap', error: 'Sức chứa phải là số nguyên từ 1 đến 500.' };
    var date = day[3] + '/' + day[2] + '/' + day[1];
    var at = sessionParts(date + ' - ' + p.time).at;
    if (at <= Date.now()) return { field: 'date', error: 'Thời điểm này đã qua. Vui lòng chọn ngày giờ sắp tới.' };
    return { full: date + ' - ' + p.time, date: date, time: p.time, short: date.slice(0, 5), cap: cap };
  }
  function createSession(p) {
    return mutate(function (d) {
      var name = String(p.name || '').trim(), f = readSessionForm(p);
      if (!name) return { ok: false, field: 'name', error: 'Vui lòng nhập tên khóa lễ.' };
      if (/[|<>"]/.test(name)) return { ok: false, field: 'name', error: 'Tên khóa lễ không được chứa các ký tự | < > ".' };
      // Đơn lễ gắn với khóa lễ theo tên, nên hai khóa lễ trùng tên sẽ bị gộp danh sách
      if (d.sessions.some(function (x) { return x.name === name; })) return { ok: false, field: 'name', error: 'Đã có khóa lễ trùng tên. Hãy thêm ngày hoặc tháng vào tên để phân biệt.' };
      if (f.error) return { ok: false, field: f.field, error: f.error };
      d.sessions.unshift({ name: name, date: f.full, shortDate: f.short, cap: f.cap, full: false, desc: String(p.desc || '').trim() || 'Chánh điện - Nhận đăng ký trực tuyến và tại quầy.' });
      addAudit(d, p.actor, 'Mở khóa lễ mới', name, 'Ngày ' + f.full + ' - Sức chứa ' + f.cap + ' hồ sơ');
      return { ok: true };
    });
  }
  // Mỗi đơn báo một lần, gửi ngay kể cả giờ yên lặng vì gia đình có thể đang trên đường tới chùa
  function noticeSession(d, list, content) {
    var out = { sent: 0, failed: [] };
    list.forEach(function (o) { var st = noticeOrder(d, 'session-change', o, { content: content, urgent: true }); if (st === 'Lỗi') out.failed.push(o.donor); else if (st) out.sent++; });
    return out;
  }
  function moveOrderIn(d, o, ses) {
    o.session = ses.name; o.date = ses.shortDate; delete o.soPrinted;
    var mo = (d.miniOrders || []).find(function (x) { return x.code === o.code; });
    if (mo && !mo.serviceType) mo.title = ses.name; else if (mo) mo.title = ses.name;
    d.tasks.forEach(function (t) { if (t.orderCode === o.code && !isTaskFinished(t)) { t.deadline = t.due = String(ses.date).slice(0, 10); t.status = 'Mới giao'; } });
  }
  function updateSession(name, p) {
    return mutate(function (d) {
      var s = d.sessions.find(function (x) { return x.name === name; }), f = readSessionForm(p), reason = String(p.reason || '').trim();
      if (!s || s.status) return { ok: false, error: 'Khóa lễ này đã kết thúc hoặc đã hủy nên không sửa được.' };
      if (f.error) return { ok: false, field: f.field, error: f.error };
      var list = sessionOrders(d, name), used = list.reduce(function (a, o) { return a + orderSouls(o).length; }, 0) + (Number(s.offline) || 0), old = s.date, moved = f.full !== s.date;
      if (f.cap < used) return { ok: false, field: 'cap', error: 'Khóa lễ đã có ' + used + ' hồ sơ nên sức chứa không được nhỏ hơn số này.' };
      if (moved && list.length && !reason) return { ok: false, field: 'reason', error: 'Khóa lễ đã có người đặt. Vui lòng ghi lý do đổi giờ để báo gia đình.' };
      var capWas = s.cap;
      s.cap = f.cap; s.desc = String(p.desc || '').trim() || s.desc;
      if (f.cap > capWas) s.full = false;
      var res = { sent: 0, failed: [] };
      if (moved) {
        s.date = f.full; s.shortDate = f.short;
        list.forEach(function (o) { moveOrderIn(d, o, s); });
        d.lunarEvents.forEach(function (ev) {
          if (ev.session !== name) return;
          ev.solar = f.date; ev.lunar = lunarLabel(f.date) + ' ÂL'; ev.desc = String(ev.desc || '').replace(/\d{1,2}:\d{2}/, f.time);
          dropQueuedIn(d, ev.id); if (ev.remind === 'Đã lên lịch nhắc') ev.remind = 'Chờ nhắc';
        });
        res = noticeSession(d, list, 'Khóa lễ "' + name + '" đổi giờ: ' + old + ' → ' + f.full + '. Lý do: ' + (reason || 'điều chỉnh lịch') + '.');
      }
      addAudit(d, p.actor, moved ? 'Đổi giờ khóa lễ' : 'Sửa khóa lễ', name, (moved ? old + ' → ' + f.full + ' - Báo ' + res.sent + '/' + list.length + ' gia đình - Lý do: ' + (reason || '-') : 'Sức chứa ' + capWas + ' → ' + f.cap));
      return { ok: true, moved: moved, booked: list.length, sent: res.sent, failed: res.failed };
    });
  }
  // p: { reason, moveTo, actor }. Không chọn khóa thay thế thì hủy các đơn, đơn đã thu tiền được đánh dấu để Thủ quỹ xử lý
  function cancelSession(name, p) {
    return mutate(function (d) {
      var s = d.sessions.find(function (x) { return x.name === name; }), reason = String(p.reason || '').trim();
      if (!s || s.status) return { ok: false, error: 'Khóa lễ này đã kết thúc hoặc đã hủy trước đó.' };
      if (!reason) return { ok: false, field: 'reason', error: 'Vui lòng ghi lý do hủy khóa lễ.' };
      var list = sessionOrders(d, name), to = null;
      if (list.some(function (o) { return o.status === 'Hoàn thành' || o.status === 'Đang làm lễ'; })) return { ok: false, error: 'Khóa lễ đang diễn ra hoặc đã làm lễ nên không hủy được.' };
      if (p.moveTo) {
        var info = listSessions(d.sessions, d.orders).find(function (x) { return x.name === p.moveTo && x.name !== name; });
        to = d.sessions.find(function (x) { return x.name === p.moveTo; });
        var need = list.reduce(function (a, o) { return a + orderSouls(o).length; }, 0);
        if (!info || info.state !== 'OK') return { ok: false, field: 'moveTo', error: 'Khóa lễ thay thế không còn nhận đơn.' };
        if (info.left < need) return { ok: false, field: 'moveTo', error: 'Khóa lễ thay thế chỉ còn ' + info.left + ' chỗ, không đủ cho ' + need + ' hồ sơ.' };
      }
      s.status = 'Đã hủy'; s.closeReason = reason; s.closedAt = fmtStamp(Date.now());
      var res = noticeSession(d, list, 'Khóa lễ "' + name + '" (' + s.date + ') đã hủy. Lý do: ' + reason + '. ' + (to ? 'Phiếu của gia đình được chuyển sang "' + to.name + '" (' + to.date + ').' : 'Ban Tri khách sẽ liên hệ về phiếu đã đăng ký.'));
      var refund = [];
      list.forEach(function (o) {
        if (to) { moveOrderIn(d, o, to); return; }
        var rel = d.transactions.filter(function (t) { return t.order === o.code && t.status !== TX_CLOSED; });
        if (rel.some(function (t) { return Number(t.actual) > 0 || t.status === 'Chờ đối soát'; })) { o.refundNeeded = true; refund.push(o.code); }
        rel.forEach(function (t) { if (t.status === 'Chờ thanh toán' && !(Number(t.actual) > 0)) { t.status = TX_CLOSED; t.closedBy = o.code; } });
        o.status = 'Đã hủy'; o.cancelReason = 'Nhà chùa hủy khóa lễ: ' + reason;
        var mo = (d.miniOrders || []).find(function (x) { return x.code === o.code; }); if (mo) mo.status = 'Đã hủy';
        d.tasks = d.tasks.filter(function (t) { return t.orderCode !== o.code || isTaskFinished(t); });
      });
      d.lunarEvents.forEach(function (ev) { if (ev.session === name) { ev.cancelled = true; dropQueuedIn(d, ev.id); } });
      addAudit(d, p.actor, 'Hủy khóa lễ', name, list.length + ' đơn ' + (to ? 'chuyển sang ' + to.name : 'đã hủy') + ' - Báo ' + res.sent + '/' + list.length + ' gia đình' + (refund.length ? ' - Cần xử lý tiền: ' + refund.join(', ') : '') + ' - Lý do: ' + reason);
      return { ok: true, booked: list.length, sent: res.sent, failed: res.failed, refund: refund, movedTo: to ? to.name : '' };
    });
  }
  // Đơn đã hủy mà đã nhận tiền: Thủ quỹ đề nghị, riêng hoàn tiền phải được Trụ trì duyệt
  var REFUND_WAYS = [['back', 'Hoàn lại cho gia đình'], ['move', 'Giữ lại cho khóa lễ khác'], ['gift', 'Gia đình phát tâm công đức'], ['none', 'Đã kiểm tra, chưa nhận được tiền']];
  function settleOrderMoney(code, p) {
    var way = REFUND_WAYS.find(function (x) { return x[0] === p.way; }), text = String(p.note || '').trim();
    if (!way) return { ok: false, field: 'way', error: 'Vui lòng chọn cách xử lý.' };
    if (!text) return { ok: false, field: 'note', error: 'Vui lòng ghi rõ ai xác nhận, số tiền và ngày.' };
    if (way[0] === 'back' && !p.approve) {
      return mutate(function (d) {
        var o = d.orders.find(function (x) { return x.code === code; });
        if (!o || !o.refundNeeded) return { ok: false, error: 'Đơn này không còn khoản cần xử lý.' };
        o.refundAsk = { note: text, by: p.actor || '', at: fmtStamp(Date.now()) };
        addAudit(d, p.actor, 'Đề nghị hoàn tiền', code, text);
        return { ok: true, waiting: true };
      });
    }
    return settleRefund(code, way[1] + ': ' + text, p.actor);
  }
  // Phần chuyển thừa trả lại gia đình cũng phải được Trụ trì duyệt
  function approveReturn(id, actor) {
    return mutate(function (d) {
      var t = d.transactions.find(function (x) { return x.id === id; });
      if (!t || !t.returned || t.returnOk) return { ok: false, error: 'Khoản này không còn chờ duyệt.' };
      t.returnOk = actor || 'Trụ trì';
      addAudit(d, actor, 'Duyệt trả lại phần thừa', id, fmtMoney(t.returned) + ' - ' + (t.surplusNote || ''));
      return { ok: true, amount: t.returned };
    });
  }
  function settleRefund(code, note, actor) {
    return mutate(function (d) {
      var o = d.orders.find(function (x) { return x.code === code; }), text = String(note || '').trim();
      if (!o || !o.refundNeeded) return { ok: false, error: 'Đơn này không còn khoản cần xử lý.' };
      if (!text) return { ok: false, error: 'Vui lòng ghi cách xử lý khoản tiền.' };
      o.refundNeeded = false; o.refundNote = text; delete o.refundAsk;
      d.transactions.forEach(function (t) { if (t.order === code && isTxOpen(t)) { t.status = TX_CLOSED; t.closedBy = code; } });
      addAudit(d, actor, 'Xử lý tiền đơn đã hủy', code, text);
      return { ok: true };
    });
  }
  function completeSession(name, actor) {
    return mutate(function (d) {
      var s = d.sessions.find(function (x) { return x.name === name; }), at = s && sessionParts(s.date);
      if (!s || s.status) return { ok: false, error: 'Khóa lễ này đã kết thúc hoặc đã hủy trước đó.' };
      if (at && at.at > Date.now()) return { ok: false, error: 'Khóa lễ chưa tới giờ (' + s.date + ') nên chưa thể hoàn thành.' };
      var done = 0, left = [];
      sessionOrders(d, name).forEach(function (o) {
        if (SO_READY.indexOf(o.status) === -1) { left.push(o.code); return; }
        if (o.status === 'Hoàn thành') return;
        o.status = 'Hoàn thành'; done++;
        var mo = (d.miniOrders || []).find(function (x) { return x.code === o.code; }); if (mo) mo.status = 'Hoàn thành';
        noticeOrder(d, 'care-photo', o, { content: 'Khóa lễ "' + name + '" đã hoàn mãn. Cảm ơn gia đình đã đồng hành cùng nhà chùa.' });
      });
      s.status = 'Hoàn thành'; s.closedAt = fmtStamp(Date.now());
      addAudit(d, actor, 'Hoàn thành khóa lễ', name, done + ' đơn hoàn thành' + (left.length ? ' - Chưa xác nhận, giữ nguyên: ' + left.join(', ') : ''));
      return { ok: true, done: done, left: left };
    });
  }

  // ==================== AN VỊ NGOẠI LỆ & SỰ CỐ HIỆN TRƯỜNG ====================
  var RESCAN_TYPE = 'Quét bổ sung mã QR';
  var EXCEPTION_LABEL = 'An vị ngoại lệ - chưa quét QR';
  var EXCEPTION_REASONS = ['Mã QR bị mờ hoặc rách', 'Mã QR bị mất', 'Camera điện thoại bị hỏng', 'Ô thiếu sáng, không quét được'];
  var ISSUE_KINDS = ['Ô hoặc tủ kính bị hư hỏng', 'Thiếu lễ vật hoặc dụng cụ', 'Không vào được khu vực', 'Trùng lịch, không kịp làm', 'Lý do khác'];
  function openException(d, contractId) { return d.anviExceptions.find(function (x) { return x.contractId === contractId && x.status === 'Chờ Trụ trì duyệt'; }) || null; }
  function getOpenException(contractId) { return openException({ anviExceptions: view('anviExceptions') }, contractId); }
  // p: { taskId, typedCode, reason, note, photoAt, staff }
  function requestAnviException(p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; };
      var t = d.tasks.find(function (x) { return x.id === p.taskId; });
      if (!t || t.type !== 'Lễ an vị' || isTaskFinished(t)) return fail('', 'Chỉ báo không quét được cho việc an vị đang làm.');
      var c = d.contracts.find(function (x) { return x.slot === t.slot && x.state === 'Chờ an vị'; });
      if (!c) return fail('', 'Ô ' + t.slot + ' không có hợp đồng đang chờ an vị.');
      if (openException(d, c.id)) return fail('', 'Yêu cầu của ô này đang chờ Trụ trì duyệt.');
      if (EXCEPTION_REASONS.indexOf(p.reason) === -1) return fail('reason', 'Vui lòng chọn lý do không quét được.');
      if (String(p.typedCode || '').trim().toUpperCase() !== t.slot) return fail('typedCode', 'Mã ô nhập tay không khớp với ô được giao. Hãy kiểm tra lại biển tên trên ô.');
      if (!p.photoAt) return fail('photo', 'Vui lòng chụp ảnh trực tiếp tại ô.');
      var x = { code: uniqueCode(d.anviExceptions, 'code', 'NL-', 100, 899), contractId: c.id, slot: t.slot, taskId: t.id, soul: c.soul, reason: p.reason, note: String(p.note || '').trim().slice(0, 300), staff: p.staff, photoAt: p.photoAt, sentAt: fmtStamp(Date.now()), status: 'Chờ Trụ trì duyệt' };
      d.anviExceptions.unshift(x);
      t.status = 'Chờ duyệt ngoại lệ';
      addAudit(d, p.staff + ' (Nhân viên hiện trường)', 'Báo không quét được QR', c.id, 'Ô ' + t.slot + ' - ' + x.reason + ' - Đã nhập tay đúng mã ô, có ảnh lúc ' + x.photoAt);
      return { ok: true, code: x.code };
    });
  }
  // p: { approve, reason, actor, role }
  function decideAnviException(code, p) {
    return mutate(function (d) {
      var x = d.anviExceptions.find(function (e) { return e.code === code; }), why = String(p.reason || '').trim();
      if (p.role !== 'Trụ trì') return { ok: false, error: 'Chỉ Trụ trì được duyệt an vị ngoại lệ.' };
      if (!x || x.status !== 'Chờ Trụ trì duyệt') return { ok: false, error: 'Yêu cầu này đã được xử lý trước đó.' };
      if (why.length < 5) return { ok: false, error: 'Vui lòng ghi rõ lý do quyết định.' };
      var c = d.contracts.find(function (e) { return e.id === x.contractId; }), t = d.tasks.find(function (e) { return e.id === x.taskId; });
      if (!c || c.state !== 'Chờ an vị' || c.slot !== x.slot) return { ok: false, error: 'Hợp đồng đã đổi ô hoặc đổi trạng thái nên không duyệt được yêu cầu này.' };
      if (p.approve && needRelicEntryIn(d, c)) return { ok: false, error: 'Chưa ghi sổ nhận tro cốt của hợp đồng ' + c.id + '. Vui lòng ghi sổ ở mục Sổ tro cốt & Kiểm kê trước khi duyệt an vị.' };
      x.decidedBy = p.actor; x.decidedAt = fmtStamp(Date.now()); x.decision = why; x.status = p.approve ? 'Đã duyệt' : 'Đã từ chối';
      if (!p.approve) {
        if (t) { t.status = 'Đã nhận việc'; t.note = ('Trụ trì chưa duyệt ngoại lệ: ' + why + '. ' + (t.note || '')).slice(0, 300); }
        addAudit(d, p.actor, 'Từ chối an vị ngoại lệ', c.id, 'Ô ' + x.slot + ' - Lý do: ' + why);
        return { ok: true, approved: false, contractId: c.id };
      }
      // Không đánh dấu "đã quét QR": hồ sơ mang nhãn ngoại lệ cho tới khi quét bổ sung
      c.state = c.resumeState || 'Đang lưu giữ'; delete c.resumeState; delete c.addSoul;
      releaseMovedSlots(d.slots, c.id);
      c.anviException = { code: x.code, at: x.decidedAt, by: p.actor };
      d.slots.forEach(function (s) { if (s.code === c.slot) s.state = c.state; });
      d.profiles.forEach(function (f) { if (f.slot === c.slot && !f.mergedInto) f.state = 'Đang hoạt động'; });
      if (t) { t.status = 'Hoàn thành'; t.completedAt = x.photoAt; ensureTaskChecklist(t).checklist.forEach(function (i) { if (i.auto !== 'qr') i.done = true; }); }
      d.photoLogs.unshift({ type: 'Lễ an vị', slot: x.slot, time: x.photoAt, staff: x.staff, note: EXCEPTION_LABEL });
      var who = c.soul, id = uniqueCode(d.tasks, 'id', 'NV-', 10, 89);
      d.tasks.unshift({ id: id, type: RESCAN_TYPE, title: 'In lại mã & quét bổ sung ô ' + x.slot, dharmaName: who, slot: x.slot, orderCode: c.id, deadline: getTodayVi(), due: getTodayVi(), note: 'Nhận mã QR in lại từ Ban Tri khách, dán tại ô rồi quét. Lý do trước đó: ' + x.reason + '.', status: 'Mới giao', completedAt: null, ref: x.slot, staff: x.staff, checklist: buildTaskChecklist(RESCAN_TYPE) });
      x.rescanTaskId = id;
      addAudit(d, p.actor, 'Duyệt an vị ngoại lệ', c.id, 'Ô ' + x.slot + ' - Chưa quét QR - NV báo: ' + x.reason + ' - Lý do duyệt: ' + why + ' - Đã giao việc quét bổ sung ' + id);
      return { ok: true, approved: true, contractId: c.id, taskId: id };
    });
  }
  // Gọi sau khi nhân viên hoàn thành một việc: gỡ nhãn ngoại lệ nếu là việc quét bổ sung, và báo cho gia đình
  function afterTaskDone(taskId) {
    return mutate(function (d) {
      var t = d.tasks.find(function (x) { return x.id === taskId; });
      if (!t || !isTaskFinished(t)) return { ok: false, error: 'Việc này chưa hoàn thành.' };
      if (t.type === RESCAN_TYPE) {
        var c = d.contracts.find(function (x) { return x.id === t.orderCode && x.slot === t.slot; });
        if (c && c.anviException) {
          var ex = d.anviExceptions.find(function (x) { return x.code === c.anviException.code; });
          if (ex) ex.clearedAt = fmtStamp(Date.now());
          delete c.anviException; c.nvVerified = true;
          addAudit(d, t.staff + ' (Nhân viên hiện trường)', 'Quét bổ sung mã QR', c.id, 'Ô ' + t.slot + ' - Đã gỡ nhãn an vị ngoại lệ');
        }
      } else {
        var p = d.profiles.find(function (x) { return !x.mergedInto && x.slot === t.slot; });
        if (p) noticeProfile(d, 'care-photo', p, { ref: t.id, content: (t.type === 'Lễ an vị' ? 'Đã có ảnh xác nhận an vị' : (t.type === 'Chuẩn bị mâm lễ' ? 'Mâm lễ đã chuẩn bị xong' : 'Nhà chùa đã chăm sóc')) + ' tại ô ' + t.slot + '. Mời gia đình xem ảnh.' });
      }
      return { ok: true };
    });
  }
  function reportTaskIssue(taskId, p) {
    return mutate(function (d) {
      var t = d.tasks.find(function (x) { return x.id === taskId; }), note = String(p.note || '').trim().slice(0, 300);
      if (!t || isTaskFinished(t)) return { ok: false, error: 'Việc này đã hoàn thành hoặc không còn trên hệ thống.' };
      if (t.status === 'Chờ duyệt ngoại lệ') return { ok: false, error: 'Việc này đang chờ Trụ trì duyệt ngoại lệ.' };
      if (ISSUE_KINDS.indexOf(p.kind) === -1) return { ok: false, field: 'kind', error: 'Vui lòng chọn loại sự cố.' };
      if (p.kind === 'Lý do khác' && !note) return { ok: false, field: 'note', error: 'Vui lòng mô tả sự cố.' };
      t.issue = { kind: p.kind, note: note, by: p.staff, at: fmtStamp(Date.now()) };
      t.status = 'Có sự cố';
      addAudit(d, p.staff + ' (Nhân viên hiện trường)', 'Báo sự cố hiện trường', t.id, 'Ô ' + t.slot + ' - ' + p.kind + (note ? ' - ' + note : ''));
      return { ok: true };
    });
  }

  // Ô đang lưu giữ mà lần chăm sóc gần nhất đã quá số ngày cho phép. Ô hồ sơ giấy chưa nhập thì chưa theo dõi được.
  function listCareOverdue() {
    var r = getAlertRule('care-late');
    if (!r || !r.enabled) return [];
    var max = (r.days || [30])[0], today = parseViDate(getTodayVi()), logs = view('photoLogs'), tasks = view('tasks');
    return view('slots').filter(function (s) { return KEEPING_STATES.indexOf(s.state) !== -1; }).map(function (s) {
      var last = logs.reduce(function (m, x) {
        var t = x.slot === s.code && (x.type === 'Chăm sóc định kỳ' || x.type === 'Lễ an vị') ? parseViDate(x.time) : null;
        return t !== null && (m === null || t > m) ? t : m;
      }, null);
      var busy = tasks.find(function (t) { return t.slot === s.code && t.type === 'Chăm sóc định kỳ' && !isTaskFinished(t); });
      return { slot: s.code, soul: s.soul, days: last === null ? null : Math.round((today - last) / 86400000), task: busy ? busy.id : '' };
    }).filter(function (x) { return x.days === null || x.days > max; }).sort(function (a, b) { return (b.days === null ? 1e9 : b.days) - (a.days === null ? 1e9 : a.days); });
  }

  // ==================== TÀI KHOẢN NỘI BỘ ====================
  var INTERNAL_ROLES = ['Trụ trì', 'Thầy tri khách', 'Ban hộ tự', 'Thủ quỹ', 'Nhân viên hiện trường'];
  function tempPass() { return String(Math.floor(100000 + Math.random() * 900000)); }
  function listInternalAccounts() {
    return getAccounts().filter(function (a) { return a.group === 'internal' || a.group === 'staff'; }).map(function (a) { delete a.pass; return a; })
      .sort(function (a, b) { return INTERNAL_ROLES.indexOf(a.role) - INTERNAL_ROLES.indexOf(b.role); });
  }
  function activeStaff() { return getAccounts().filter(function (a) { return a.group === 'staff' && !a.locked; }); }
  // Quyền xét theo phiên đang đăng nhập, không theo nút bấm trên màn hình
  function accountAdmin(fn) {
    var me = getCurrentAccount(), accs = getAccounts();
    if (!me || me.role !== 'Trụ trì') return { ok: false, error: 'Chỉ Trụ trì được quản lý tài khoản nội bộ.' };
    var res = fn(accs, me);
    if (res.ok && !writeAccountsBox(accs)) return { ok: false, error: NOT_SAVED };
    if (res.ok) mutate(function (d) { addAudit(d, me.name + ' (Trụ trì)', res.audit[0], res.audit[1], res.audit[2]); return { ok: true }; });
    return res;
  }
  function createInternalAccount(p) {
    return accountAdmin(function (accs) {
      var name = String(p.name || '').trim().replace(/\s+/g, ' '), phone = phoneKey(p.phone), staff = p.role === 'Nhân viên hiện trường';
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; };
      if (name.length < 2 || name.length > 60 || /[<>"&]/.test(name)) return fail('name', 'Họ tên cần từ 2 đến 60 ký tự và không chứa < > " &.');
      if (accs.some(function (a) { return (a.group === 'staff' || a.group === 'internal') && a.name === name; })) return fail('name', 'Đã có tài khoản nội bộ trùng họ tên này. Hãy thêm pháp danh hoặc chức danh để phân biệt.');
      if (!/^0\d{9,10}$/.test(phone)) return fail('phone', 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
      if (phoneTaken(accs, phone)) return fail('phone', 'Số điện thoại này đã được dùng cho tài khoản khác.');
      if (INTERNAL_ROLES.indexOf(p.role) === -1) return fail('role', 'Vui lòng chọn vai trò.');
      var pass = tempPass(), a = { id: 'nb_' + Date.now().toString(36), phone: phone, pass: pass, name: name, role: p.role, group: staff ? 'staff' : 'internal', target: resolveTarget(p.role), desc: 'Tài khoản nội bộ', mustChangePass: true, createdAt: getTodayVi() };
      if (staff) { a.shift = String(p.shift || '').trim(); a.area = String(p.area || '').trim(); }
      accs.push(a);
      return { ok: true, tempPass: pass, name: name, audit: ['Thêm tài khoản nội bộ', name, p.role] };
    });
  }
  function setAccountLocked(id, locked) {
    return accountAdmin(function (accs, me) {
      var a = accs.find(function (x) { return x.id === id && x.group !== 'family'; });
      if (!a) return { ok: false, error: 'Không tìm thấy tài khoản này.' };
      if (a.id === me.id) return { ok: false, error: 'Bạn không thể tự khóa tài khoản đang đăng nhập.' };
      a.locked = Boolean(locked);
      return { ok: true, name: a.name, audit: [locked ? 'Khóa tài khoản' : 'Mở khóa tài khoản', a.name, a.role] };
    });
  }
  function resetAccountPassword(id) {
    return accountAdmin(function (accs, me) {
      var a = accs.find(function (x) { return x.id === id && x.group !== 'family'; });
      if (!a) return { ok: false, error: 'Không tìm thấy tài khoản này.' };
      if (a.id === me.id) return { ok: false, error: 'Hãy đổi mật khẩu của bạn ở mục Thông tin cá nhân.' };
      a.pass = tempPass(); a.mustChangePass = true;
      return { ok: true, name: a.name, tempPass: a.pass, audit: ['Cấp lại mật khẩu', a.name, 'Mật khẩu tạm, phải đổi khi đăng nhập'] };
    });
  }

  // ==================== NHẬP HỒ SƠ GIẤY HÀNG LOẠT ====================
  // Chỉ nhận ô đang ghi "đã có người, hồ sơ giấy". Ô Trống phải lập hợp đồng mới để đi đúng quy trình an vị có quét QR.
  function checkImportRows(rows) {
    var groups = view('slotGroups'), slots = view('slots'), contracts = view('contracts'), seen = {};
    return rows.map(function (x) {
      var err = [], code = String(x.slot || '').trim().toUpperCase(), s = code ? findSlot(groups, slots, code) : null, r = Object.assign({}, x, { slot: code });
      if (!code) err.push('Thiếu mã ô');
      else if (seen[code]) err.push('Mã ô bị lặp trong tệp');
      else if (!s) err.push('Mã ô không có trên sơ đồ');
      else if (s.state === 'Trống') err.push('Ô đang Trống, cần lập hợp đồng mới');
      else if (!s.paper || activeContract(contracts, code)) err.push('Ô đã có hồ sơ trên hệ thống');
      if (code) seen[code] = true;
      if (!String(x.name || '').trim()) err.push('Thiếu tên hương linh');
      if (!String(x.rep || '').trim()) err.push('Thiếu người đại diện');
      if (!/^0\d{9,10}$/.test(phoneKey(x.phone))) err.push('Số điện thoại chưa đúng');
      if (x.solar && !readFullDate(x.solar)) err.push('Ngày mất chưa đúng dạng ngày/tháng/năm');
      if (x.due && x.due !== '-' && !readFullDate(x.due)) err.push('Ngày hết hạn chưa đúng dạng ngày/tháng/năm');
      if (!x.solar && !x.lunar) err.push('Cần ngày mất dương hoặc ngày giỗ âm');
      if (x.lunar && !/^\d{1,2}\/\d{1,2}(\D|$)/.test(x.lunar)) err.push('Ngày giỗ âm chưa đúng dạng ngày/tháng');
      if (x.age && !(Number(x.age) > 0 && Number(x.age) < 130)) err.push('Tuổi chưa đúng');
      r.errors = err;
      return r;
    });
  }
  function importPaperProfiles(rows, actor) {
    var good = checkImportRows(rows).filter(function (r) { return !r.errors.length; });
    if (!good.length) return { ok: false, error: 'Không có dòng nào hợp lệ để nhập.' };
    return mutate(function (d) {
      good.forEach(function (r) {
        var s = materializeSlot(d.slotGroups, d.slots, r.slot), name = String(r.name).trim(), dharma = String(r.dharma || '').trim() || '-', rep = String(r.rep).trim(), due = r.due && r.due !== '-' ? r.due : '-';
        var pid = uniqueCode(d.profiles, 'id', 'HL-', 100, 899);
        var lunar = String(r.lunar || '').trim() || lunarLabel(r.solar);
        Object.assign(s, { state: 'Đang lưu giữ', soul: name, dharma: dharma, rep: rep, souls: [{ name: name, dharma: dharma }] }); delete s.paper;
        d.profiles.unshift({ id: pid, name: name, dharma: dharma, lunar: lunar ? lunar.replace(/\s*ÂL$/i, '') + ' ÂL' : 'Chưa cập nhật', solar: r.solar || 'Chỉ nhớ giỗ âm', age: Number(r.age) || 0, slot: r.slot, rep: rep, phone: fmtPhone(r.phone), cccd: '', members: 0, state: 'Đang hoạt động', hasPhoto: false, imported: true });
        d.contracts.unshift({ id: uniqueCode(d.contracts, 'id', codePrefix('HD'), 1, 799), slot: r.slot, soul: name + (dharma !== '-' ? ' (' + dharma + ')' : ''), rep: rep, pkg: String(r.pkg || '').trim() || 'Theo hồ sơ giấy', fee: Number(r.fee) || 0, due: due, state: 'Đang lưu giữ', scheduled: true, nvVerified: false, imported: true, docsVerified: { deathCert: false, cremationCert: false, repCccd: false }, docsNote: 'Nhập từ hồ sơ giấy, cần đối chiếu lại bản gốc', docsFiles: [] });
      });
      syncExpiryStates(d);
      addAudit(d, actor, 'Nhập hồ sơ giấy từ Excel', good.length + ' hồ sơ', 'Ô: ' + good.slice(0, 20).map(function (r) { return r.slot; }).join(', ') + (good.length > 20 ? '…' : ''));
      return { ok: true, count: good.length };
    });
  }

  // ==================== DANH MỤC DỊCH VỤ & GÓI LỄ ====================
  // Một nguồn duy nhất cho Mini App, trang chủ, cổng gia đình và quầy.
  var PRICING_MODES = { free: 'Tùy tâm', suggest: 'Gợi ý', fixed: 'Cố định' };
  var SERVICE_FITS = {
    all: 'Mọi khóa lễ',
    common: 'Khóa lễ chung, trừ khóa tụng kinh tuần thất',
    memorial: 'Chỉ khóa tụng kinh, tuần thất, 49 và 100 ngày',
    nograd: 'Mọi khóa lễ, trừ đại lễ'
  };
  var TRAY_RULES = { none: 'Không có mâm lễ', fixed: 'Có mâm lễ khi chọn gói cố định', always: 'Luôn có mâm lễ' };
  function listServices(all) { return clone(view('services')).filter(function (s) { return all || s.enabled; }); }
  function getService(ref) { return listServices(true).find(function (s) { return s.id === ref || s.name === ref; }) || null; }
  function serviceFits(s, ses) {
    if (!s) return true;
    if (s.kind === 'care') return false;
    var memorial = /thất|tụng kinh|49 ngày|100 ngày/i.test(ses.name), grand = /đại lễ|trọn 7/i.test(ses.name);
    return s.fit === 'common' ? !memorial : (s.fit === 'memorial' ? memorial : (s.fit === 'nograd' ? !grand : true));
  }
  function serviceHasTray(s, pricing) { return Boolean(s) && (s.tray === 'always' || (s.tray === 'fixed' && pricing === 'fixed')); }
  function servicePricing(s) {
    return ['free', 'suggest', 'fixed'].filter(function (m) { return s.modes.indexOf(m) !== -1; }).map(function (m) {
      return { value: m, label: m === 'free' ? 'Cúng dường tùy tâm (miễn trả trước)' : (m === 'suggest' ? 'Mức gợi ý - ' + fmtMoney(s.suggest) + ' (có thể sửa)' : s.fixedLabel + ' - ' + fmtMoney(s.fixedAmount) + ' (cố định)') };
    });
  }
  // Tính tiền theo danh mục đang lưu, không tin số tiền do trang gửi lên (trừ mức gợi ý vốn được sửa)
  function quoteService(ref, pricing, custom) {
    var s = getService(ref);
    if (!s || !s.enabled) return { ok: false, error: 'Dịch vụ này nhà chùa vừa tạm ngừng nhận. Vui lòng chọn dịch vụ khác.' };
    if (s.modes.indexOf(pricing) === -1) return { ok: false, error: 'Nhà chùa vừa đổi mức cúng dường của dịch vụ này. Vui lòng chọn lại.' };
    var amt = pricing === 'free' ? 0 : (pricing === 'fixed' ? s.fixedAmount : Number(custom));
    if (pricing === 'suggest' && !(Number.isInteger(amt) && amt >= 10000)) return { ok: false, field: 'amount', error: 'Vui lòng nhập số tiền là số nguyên, từ 10.000 ₫ trở lên.' };
    return { ok: true, service: s, amount: amt, isFree: pricing === 'free', mode: PRICING_MODES[pricing], tray: serviceHasTray(s, pricing) };
  }
  // Nạp ô chọn dịch vụ / mức cúng dường, giữ lựa chọn đang có
  function fillServiceSelect(sel, withCare) {
    var list = listServices().filter(function (s) { return withCare || s.kind !== 'care'; }), keep = sel.value;
    sel.replaceChildren.apply(sel, list.map(function (s) { return new Option(s.name, s.id); }));
    if (list.some(function (s) { return s.id === keep; })) sel.value = keep;
    return getService(sel.value);
  }
  function fillPricingSelect(sel, s) {
    var list = s ? servicePricing(s) : [], keep = sel.dataset.service === (s && s.id) ? sel.value : '';
    sel.replaceChildren.apply(sel, list.map(function (x) { return new Option(x.label, x.value); }));
    if (s) { sel.value = list.some(function (x) { return x.value === keep; }) ? keep : s.pricing; sel.dataset.service = s.id; }
  }
  // Kiểm tra khóa lễ trước khi nhận đơn: còn chỗ, còn trong hạn chốt (đơn có mâm lễ chốt sớm hơn đơn chỉ ghi Sớ)
  function checkSessionFor(name, need, tray, service) {
    var s = listSessions().find(function (x) { return x.name === name; });
    if (!s) return 'Vui lòng chọn khóa lễ còn nhận đơn.';
    if (service && !serviceFits(service, s)) return 'Khóa lễ "' + name + '" không nhận dịch vụ ' + service.name + '. Vui lòng chọn khóa lễ khác.';
    if (s.state === 'CUTOFF') return 'Khóa lễ "' + name + '" đã hết hạn nhận đơn. Vui lòng chọn khóa lễ sắp tới.';
    if (s.state === 'FULL') return 'Khóa lễ "' + name + '" đã đủ ' + s.cap + '/' + s.cap + ' hồ sơ. Vui lòng chọn khóa lễ khác.';
    if (tray && s.trayClosed) return 'Khóa lễ "' + name + '" đã hết hạn nhận đơn có mâm lễ (chốt lúc ' + s.trayCutoffAt + '). Gia đình vẫn có thể ghi tên vào Sớ hoặc chọn khóa lễ khác.';
    if (need > s.left) return 'Khóa lễ chỉ còn ' + s.left + ' chỗ, không đủ cho ' + need + ' hương linh.';
    return '';
  }
  function orderHasTray(o) { return o.tray !== undefined ? Boolean(o.tray) : (o.mode === 'Cố định' || o.serviceType === 'Mâm lễ chay'); }
  // Gia đình tự đổi, tự hủy được tới hạn chốt; sau đó liên hệ nhà chùa
  function canSelfChange(o) {
    if (!o || o.serviceType === CARE_SERVICE) return '';
    var s = listSessions().find(function (x) { return x.name === o.session; });
    if (!s) return '';
    return s.state === 'CUTOFF' || (orderHasTray(o) && s.trayClosed) ? 'Khóa lễ đã qua hạn chốt nên không tự đổi hoặc hủy được. Vui lòng gọi Ban Tri khách ' + getSiteConfig().hotline + '.' : '';
  }
  // Gia đình tự hủy đơn. Đã có tiền hoặc đã báo chuyển thì đánh dấu để nhà chùa hoàn lại hoặc chuyển sang lễ khác.
  function cancelMyOrder(sess, code, reason) {
    return mutate(function (d) {
      var o = d.orders.find(function (x) { return x.code === code; }), mo = (d.miniOrders || []).find(function (x) { return x.code === code; }), why = String(reason || '').trim().slice(0, 200);
      if (!sess || !(o || mo)) return { ok: false, error: 'Không tìm thấy đơn ' + code + '.' };
      if (['Mới tạo', 'Chờ chuyển khoản', 'Chờ đối soát', 'Đã xác nhận'].indexOf((o || mo).status) === -1) return { ok: false, error: 'Đơn đang "' + (o || mo).status + '" nên không tự hủy được.' };
      var late = canSelfChange(o); if (late) return { ok: false, error: late };
      var rel = d.transactions.filter(function (t) { return t.order === code && t.status !== TX_CLOSED; }), paid = rel.some(function (t) { return Number(t.actual) > 0 || t.status === 'Chờ đối soát'; });
      if (o) { o.status = 'Đã hủy'; o.cancelReason = why; if (paid) o.refundNeeded = true; }
      if (mo) mo.status = 'Đã hủy';
      if (!paid) rel.forEach(function (t) { t.status = TX_CLOSED; t.closedBy = code; });
      addAudit(d, sess.name + ' (' + sess.role + ')', 'Gia đình hủy đơn lễ', code, (why || 'Không ghi lý do') + (paid ? ' - Có tiền cần xử lý' : ''));
      return { ok: true, refund: paid };
    });
  }
  // way: 'sent' (báo đã chuyển) | 'receipt' (kèm ảnh biên lai) | 'cash' (hẹn nộp tại chùa). Chỉ báo cho Thủ quỹ, chưa tính là đã thu.
  function reportPayment(p) {
    var up = p.way === 'receipt' ? familyFileMetas([{ type: 'portrait', file: p.file }], p.by) : null;
    if (up && (!up.ok || !up.files.length)) return { ok: false, error: up.error || 'Vui lòng chọn ảnh biên lai.' };
    return mutate(function (d) {
      var rel = d.transactions.filter(function (t) { return t.order === p.code && t.status !== TX_CLOSED; }), t = rel.find(isTxOpen), o = d.orders.find(function (x) { return x.code === p.code; }), mo = (d.miniOrders || []).find(function (x) { return x.code === p.code; });
      if (!t && !p.renewTerm && rel.some(function (x) { return x.status === TX_PAID; })) return { ok: false, error: 'Khoản ' + p.code + ' đã được nhà chùa xác nhận đủ.' };
      if (p.way === 'cash' && t && (t.status === 'Chờ đối soát' || Number(t.actual) > 0)) return { ok: false, error: 'Gia đình đã báo chuyển khoản này, vui lòng chờ Thủ quỹ kiểm tra.' };
      if (!t) {
        t = { id: uniqueCode(d.transactions, 'id', 'GD-', 910, 85), order: p.code, method: 'VietQR', expected: Number(p.amount) || 0, actual: 0, status: 'Chờ thanh toán', date: getTodayVi() };
        if (p.renewTerm) t.renewTerm = p.renewTerm;
        d.transactions.unshift(t);
      }
      if (p.way === 'cash') { t.method = 'Tiền mặt'; t.status = 'Chờ thanh toán'; t.source = 'Gia đình hẹn nộp tại chùa'; }
      else {
        if (t.method === 'Tiền mặt') t.method = 'VietQR';
        t.status = 'Chờ đối soát'; t.reportedAt = fmtStamp(Date.now());
        if (up) t.receipt = { name: up.files[0].name, size: up.files[0].size, at: t.reportedAt };
        t.source = t.receipt ? 'Có ảnh biên lai: ' + t.receipt.name : 'Gia đình báo đã chuyển';
        [o, mo].forEach(function (x) { if (x && ['Mới tạo', 'Chờ chuyển khoản'].indexOf(x.status) !== -1) x.status = 'Chờ đối soát'; });
      }
      return { ok: true, txId: t.id };
    });
  }
  function saveService(id, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, cur = id ? d.services.find(function (x) { return x.id === id; }) : null;
      if (id && !cur) return fail('', 'Không tìm thấy dịch vụ này.');
      var care = Boolean(cur) && cur.kind === 'care', name = care ? cur.name : String(p.name || '').trim().replace(/\s+/g, ' ');
      var modes = ['free', 'suggest', 'fixed'].filter(function (m) { return (p.modes || []).indexOf(m) !== -1; }), suggest = Number(p.suggest), fixed = Number(p.fixedAmount), label = String(p.fixedLabel || '').trim();
      if (name.length < 2 || /[<>"&|]/.test(name)) return fail('name', 'Vui lòng nhập tên dịch vụ, không dùng các ký tự < > " & |.');
      if (d.services.some(function (x) { return x !== cur && normText(x.name) === normText(name); })) return fail('name', 'Đã có dịch vụ trùng tên.');
      if (!modes.length) return fail('modes', 'Vui lòng chọn ít nhất một mức cúng dường.');
      if (modes.indexOf('suggest') !== -1 && !(Number.isInteger(suggest) && suggest >= 10000)) return fail('suggest', 'Mức gợi ý phải là số nguyên, từ 10.000 ₫ trở lên.');
      if (modes.indexOf('fixed') !== -1 && !(Number.isInteger(fixed) && fixed >= 10000)) return fail('fixedAmount', 'Mức cố định phải là số nguyên, từ 10.000 ₫ trở lên.');
      if (modes.indexOf('fixed') !== -1 && !label) return fail('fixedLabel', 'Vui lòng nhập tên gói cố định để gia đình biết gồm những gì.');
      if (modes.indexOf(p.pricing) === -1) return fail('pricing', 'Mức chọn sẵn phải nằm trong các mức đang áp dụng.');
      var next = {
        name: name, desc: String(p.desc || '').trim(), icon: p.icon || 'flame', fit: care ? 'all' : (SERVICE_FITS[p.fit] ? p.fit : 'all'), modes: modes, pricing: p.pricing,
        suggest: suggest > 0 ? suggest : 0, fixedAmount: fixed > 0 ? fixed : 0, fixedLabel: label, tray: care ? 'none' : (TRAY_RULES[p.tray] ? p.tray : 'none'), prayer: String(p.prayer || '').trim() || name
      };
      var price = function (s) { return s.modes.map(function (m) { return PRICING_MODES[m] + (m === 'free' ? '' : ' ' + fmtMoney(m === 'fixed' ? s.fixedAmount : s.suggest)); }).join(', '); };
      if (cur) {
        var was = cur.name + ' - ' + price(cur);
        Object.assign(cur, next);
        addAudit(d, p.actor, 'Sửa dịch vụ', cur.id, was + ' → ' + next.name + ' - ' + price(next));
        return { ok: true, service: clone(cur) };
      }
      var s = Object.assign({ id: uniqueCode(d.services, 'id', 'DV-', 10, 89), kind: 'session', enabled: true }, next);
      d.services.push(s);
      addAudit(d, p.actor, 'Thêm dịch vụ', s.id, s.name + ' - ' + price(s));
      return { ok: true, service: clone(s) };
    });
  }
  function setServiceEnabled(id, on, actor) {
    return mutate(function (d) {
      var s = d.services.find(function (x) { return x.id === id; });
      if (!s) return { ok: false, error: 'Không tìm thấy dịch vụ này.' };
      if (!on && s.kind !== 'care' && !d.services.some(function (x) { return x !== s && x.enabled && x.kind !== 'care'; })) return { ok: false, error: 'Cần giữ ít nhất một dịch vụ lễ đang nhận đơn.' };
      s.enabled = Boolean(on);
      addAudit(d, actor, on ? 'Bật dịch vụ' : 'Tắt dịch vụ', s.id, s.name + (on ? ' nhận đơn lại' : ' tạm ngừng nhận đơn mới, đơn đã đặt giữ nguyên'));
      return { ok: true, name: s.name };
    });
  }

  // ==================== CẤU HÌNH VẬN HÀNH ====================
  function opsOf(d) { return Object.assign({}, SEED.opsConfig, isPlainObject(d.opsConfig) ? d.opsConfig : {}); }
  function getOpsConfig() { return opsOf({ opsConfig: view('opsConfig') }); }
  function saveOpsConfig(section, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = d.opsConfig = opsOf(d), was, now;
      var hours = function (v, min, max) { v = Number(v); return Number.isInteger(v) && v >= min && v <= max ? v : null; };
      if (section === 'hold') {
        var h = hours(p.hours, 1, 720);
        if (h === null) return fail('hours', 'Thời hạn giữ chỗ phải là số giờ nguyên từ 1 đến 720.');
        was = d.holdPolicy.hours + ' giờ, ' + (c.autoRelease ? 'tự trả ô' : 'chỉ cảnh báo');
        d.holdPolicy.hours = h; d.holdPolicy.confirmed = Boolean(p.confirmed); c.autoRelease = Boolean(p.autoRelease);
        now = h + ' giờ, ' + (c.autoRelease ? 'tự trả ô' : 'chỉ cảnh báo') + (p.confirmed ? ', nhà chùa đã chốt' : ', tạm tính');
      } else if (section === 'cutoff') {
        var a = hours(p.cutoffSo, 0, 240), b = hours(p.cutoffTray, 0, 240);
        if (a === null) return fail('cutoffSo', 'Hạn chốt đơn chỉ ghi Sớ phải là số giờ nguyên từ 0 đến 240.');
        if (b === null) return fail('cutoffTray', 'Hạn chốt đơn có mâm lễ phải là số giờ nguyên từ 0 đến 240.');
        if (b < a) return fail('cutoffTray', 'Đơn có mâm lễ cần thời gian chuẩn bị nên hạn chốt phải sớm hơn hoặc bằng đơn chỉ ghi Sớ.');
        was = 'ghi Sớ ' + c.cutoffSo + ' giờ, mâm lễ ' + c.cutoffTray + ' giờ';
        c.cutoffSo = a; c.cutoffTray = b;
        now = 'ghi Sớ ' + a + ' giờ, mâm lễ ' + b + ' giờ';
      } else if (section === 'overdue') {
        var g = hours(p.graceMonths, 1, 60), cm = hours(p.commonMonths, 1, 120), td = hours(p.tempDays, 1, 180);
        if (g === null) return fail('graceMonths', 'Thời gian giữ nguyên ô phải từ 1 đến 60 tháng.');
        if (cm === null) return fail('commonMonths', 'Thời gian ở khu thờ chung phải từ 1 đến 120 tháng.');
        if (td === null) return fail('tempDays', 'Thời gian tạm gửi phải từ 1 đến 180 ngày.');
        var say = function () { return 'giữ ô ' + c.graceMonths + ' tháng, khu thờ chung ' + c.commonMonths + ' tháng, tạm gửi ' + c.tempDays + ' ngày'; };
        was = say(); c.graceMonths = g; c.commonMonths = cm; c.tempDays = td; now = say();
      } else {
        var m = hours(p.mourningMonths, 12, 36), w = hours(p.replyDays, 1, 60);
        if (m === null) return fail('mourningMonths', 'Số tháng mãn tang phải từ 12 đến 36.');
        if (w === null) return fail('replyDays', 'Số ngày chờ phản hồi phải từ 1 đến 60.');
        var txt = function () { return [c.firstDay === 'same' ? 'ngày mất là ngày thứ 1' : 'đếm từ hôm sau', c.leapRule === 'normal' ? 'nhuận giỗ tháng thường' : 'nhuận giỗ tháng nhuận nếu có', c.day30 === 'back' ? 'tháng thiếu lùi về 29' : 'tháng thiếu sang mùng 1', 'mốc: ' + (c.marks.join(', ') || 'chỉ mốc chính')].join('; '); };
        was = txt();
        c.firstDay = p.firstDay === 'next' ? 'next' : 'same'; c.leapRule = p.leapRule === 'leap' ? 'leap' : 'normal'; c.day30 = p.day30 === 'next' ? 'next' : 'back';
        c.marks = ['d3', 'that', 'd100', 'mantang'].filter(function (k) { return (p.marks || []).indexOf(k) !== -1; });
        c.mourningMonths = m; c.replyDays = w;
        now = txt();
        // Ngày lễ có thể đã đổi: bỏ các tin hẹn giờ theo ngày cũ, lần xếp lịch sau sẽ tính lại
        d.sendLogs = d.sendLogs.filter(function (x) { return !(x.status === 'Chờ gửi' && x.sendAfter > Date.now() && String(x.ref).indexOf('MT|') === 0); });
      }
      addAudit(d, p.actor, 'Sửa cấu hình vận hành', { hold: 'Thời hạn giữ chỗ', overdue: 'Quá hạn và tạm gửi', cutoff: 'Hạn chốt nhận đơn', lunar: 'Quy ước lịch âm' }[section], was + ' → ' + now);
      return { ok: true };
    });
  }

  // ==================== LỊCH GIỖ, TUẦN THẤT TỰ TÍNH ====================
  // Mốc tự tính có dạng giống lunarEvents để Mini App và nhắc lịch dùng chung. Mã chứa ngày dương nên đổi quy ước là ra mốc mới.
  function milestoneId(p, m) { return 'MT|' + p.id + '|' + m.key + '|' + m.solar; }
  // Pháp danh để hiện lên màn hình: bỏ phần chưa có của ô đôi ("Minh Tâm & -" thành "Minh Tâm")
  function dharmaText(v) { return String(v || '').split(/\s*&\s*/).filter(function (x) { return x && ['-', 'Đang cập nhật'].indexOf(x) === -1; }).join(' & '); }
  function soulTag(name, dharma) {
    dharma = dharmaText(dharma); return dharma && dharma !== '-' && dharma !== 'Đang cập nhật' ? dharma + ' (' + name + ')' : name; }
  function autoEvent(p, m) {
    return { id: milestoneId(p, m), auto: true, profileId: p.id, title: m.title + ' - Hương linh ' + soulTag(m.who || p.name, m.who ? m.whoDharma : p.dharma), type: 'Mốc riêng hương linh', lunar: m.lunar, solar: m.solar, desc: (isSlotCode(p.slot) ? 'Ô ' + p.slot + ' - ' : '') + 'Hệ thống tính theo ngày mất' + (m.note ? ' - ' + m.note : ''), session: '', remind: '' };
  }
  function autoEventById(d, id) {
    var a = String(id || '').split('|'), p = a[0] === 'MT' && resolveProfile(a[1], d.profiles);
    var m = p && memorialMilestones(p, null, opsOf(d)).find(function (x) { return x.key === a[2] && x.solar === a[3]; });
    return m ? autoEvent(p, m) : null;
  }
  function hasLiveCare(p) { return !p.mergedInto && p.state !== HOLD_CANCELLED && p.state !== 'Đã bảo lưu' && p.state !== COMMON; }
  function memorialRowsIn(d, days) {
    var ops = opsOf(d), out = [], data = { profiles: d.profiles, contracts: d.contracts, lunarEvents: d.lunarEvents, orders: d.orders, photoLogs: [] };
    d.profiles.filter(hasLiveCare).forEach(function (p) {
      var near = memorialMilestones(p, null, ops).filter(function (m) { return !m.past && m.daysLeft <= days; });
      if (!near.length) return;
      var links = profileLinks(p, data);
      near.forEach(function (m) {
        var id = milestoneId(p, m), at = parseViDate(m.solar), manual = links.lunarEvents.find(function (e) { return e.solar === m.solar; });
        var ord = links.orders.find(function (o) {
          if (o.status === 'Đã hủy' || o.serviceType === CARE_SERVICE) return false;
          if (o.lunarEventId) return o.lunarEventId === id || (manual && o.lunarEventId === manual.id);
          var t = parseViDate(o.date); return t !== null && Math.abs(t - at) <= 3 * 86400000;
        });
        var self = d.lunarReplies.find(function (x) { return x.profileId === p.id && (x.eventId === id || (manual && x.eventId === manual.id)); });
        var logs = d.sendLogs.filter(function (x) { var ref = bareRef(x.ref); return ref === id || (manual && ref === manual.id && x.profileId === p.id); }).map(liveLog), sent = logs.filter(function (x) { return x.status === 'Đã gửi' || x.status === 'Đã xem'; });
        var first = sent.reduce(function (a, x) { var t = parseViDate(x.time); return a === null || t < a ? t : a; }, null), waited = first === null ? 0 : Math.round((parseViDate(getTodayVi()) - first) / 86400000);
        out.push({
          id: id, profileId: p.id, soul: m.who || p.name, dharma: m.who ? m.whoDharma : p.dharma, slot: p.slot, rep: p.rep, phone: p.phone, key: m.key, title: m.title, solar: m.solar, lunar: m.lunar, note: m.note, daysLeft: m.daysLeft,
          reply: ord ? 'Đã đặt lễ' : (self ? 'Tự cúng tại nhà' : 'Chưa phản hồi'), order: ord ? ord.code : '', notice: sent.length ? 'Đã nhắc' : (logs.some(function (x) { return x.status === 'Chờ gửi'; }) ? 'Đã hẹn nhắc' : (logs.length ? 'Gửi lỗi' : 'Chưa nhắc')),
          late: !ord && !self && first !== null && waited >= ops.replyDays, waited: waited
        });
      });
    });
    return out.sort(function (a, b) { return a.daysLeft - b.daysLeft; });
  }
  function allForMemorial() { return { profiles: view('profiles'), contracts: view('contracts'), lunarEvents: view('lunarEvents'), orders: view('orders'), lunarReplies: view('lunarReplies'), sendLogs: view('sendLogs'), opsConfig: view('opsConfig') }; }
  function listMemorialCalendar(days) { return memorialRowsIn(allForMemorial(), days || 60); }
  // Mốc tự tính của một hồ sơ cho Mini App; bỏ mốc mà nhà chùa đã nhập tay cùng ngày
  function familyMilestones(p, days) {
    var manual = profileLinks(p).lunarEvents;
    return memorialMilestones(p).filter(function (m) { return !m.past && m.daysLeft <= (days || 366) && !manual.some(function (e) { return e.solar === m.solar; }); }).map(function (m) { return autoEvent(p, m); });
  }
  function memorialText(x, p) { return x.title + ' của hương linh ' + (x.soul || p.name) + ' vào ' + x.lunar + ' (' + x.solar + '). Gia đình có thể đặt lễ tại chùa hoặc báo tự cúng tại nhà.'; }
  // ids: các mốc cần nhắc; now = nhắc ngay, không đợi tới số ngày đã thiết lập
  function remindMilestones(ids, actor, now) {
    return mutate(function (d) {
      var r = alertRuleIn(d, 'memorial'), out = { ok: true, marks: 0, sent: 0, skipped: 0 };
      if (!r.enabled) return { ok: false, error: 'Mẫu "' + r.name + '" đang tắt trong Thiết lập cảnh báo.' };
      memorialRowsIn(d, 400).forEach(function (x) {
        if (ids.indexOf(x.id) === -1) return;
        if (x.reply !== 'Chưa phản hồi' || (!now && x.notice !== 'Chưa nhắc')) { out.skipped++; return; }
        var p = d.profiles.find(function (y) { return y.id === x.profileId; }), y = x.solar.split('/'), seen = false;
        (now ? [0] : r.days || [1]).forEach(function (n) {
          var at = now ? 0 : new Date(+y[2], y[1] - 1, +y[0] - n, 8, 0).getTime();
          if (at <= Date.now()) { if (seen) return; seen = true; at = 0; }
          out.sent += noticeProfile(d, 'memorial', p, { ref: x.id, sendAfter: at, action: 'Đặt lễ', content: memorialText(x, p) });
        });
        out.marks++;
      });
      if (!out.marks) return { ok: false, error: 'Không có mốc nào cần nhắc: các gia đình đã phản hồi hoặc đã được hẹn nhắc.' };
      addAudit(d, actor, now ? 'Nhắc mốc lễ' : 'Xếp lịch nhắc mốc tự tính', out.marks + ' mốc', out.sent + ' tin' + (out.skipped ? ' - Bỏ qua ' + out.skipped + ' mốc đã phản hồi hoặc đã hẹn' : ''));
      return out;
    });
  }

  // ==================== GIA ĐÌNH & KHÁCH HÀNG ====================
  // Không lưu bảng khách riêng: gom từ hồ sơ, hợp đồng, đơn lễ, sổ công đức. Chỉ lưu thêm liên hệ phụ và ghi chú.
  var CONTACT_KINDS = ['Ghi chú', 'Gọi điện', 'Gặp tại chùa', 'Nhắn tin riêng'];
  function phoneOk(v) { return /^0\d{9,10}$/.test(phoneKey(v)); }
  function buildFamilies(d) {
    var map = {}, list = [], codes = {};
    var make = function (key, name, phone) {
      if (map[key]) return map[key];
      var f = map[key] = { key: key, name: name || 'Chưa ghi tên', phone: phone || '', profiles: [], contracts: [], orders: [], merits: [], requests: [], receivables: [], owners: [], contact: null, account: null };
      list.push(f); return f;
    };
    var add = function (arr, x) { if (arr.indexOf(x) === -1) arr.push(x); };
    var keyOf = function (name, phone) { return phoneKey(phone) ? 'sdt-' + phoneKey(phone) : 'ten-' + personKey(name); };
    var bySoul = function (name, soul) { return list.find(function (f) { return personKey(f.name) === personKey(name) && f.profiles.some(function (p) { return sharesSoul(soul, p.name) || sharesSoul(soul, p.dharma); }); }); };
    d.profiles.forEach(function (p) {
      if (p.mergedInto) return;
      var f = make(keyOf(p.rep, p.phone), p.rep, p.phone), links = profileLinks(p, d);
      f.profiles.push(p);
      add(f.owners, ownerOf(d, { profileId: p.id, phone: p.phone }));
      links.contracts.concat(d.contracts.filter(function (c) { return c.profileId === p.id; })).forEach(function (c) { if (!codes[c.id]) { codes[c.id] = f; f.contracts.push(c); } });
      links.orders.forEach(function (o) { if (!codes[o.code]) { codes[o.code] = f; f.orders.push(o); } });
    });
    d.contracts.forEach(function (c) { if (!codes[c.id] && CLOSED_CONTRACTS.indexOf(c.state) === -1) { var f = bySoul(c.rep, c.soul) || make('ten-' + personKey(c.rep), c.rep, ''); codes[c.id] = f; f.contracts.push(c); } });
    d.orders.forEach(function (o) {
      if (codes[o.code]) return;
      var f = (o.owner && o.owner !== 'khach' && list.find(function (x) { return x.owners.indexOf(o.owner) !== -1; })) || (phoneKey(o.phone) && map['sdt-' + phoneKey(o.phone)]) || bySoul(o.donor, o.soul) || make(keyOf(o.donor, o.phone), o.donor, o.phone);
      codes[o.code] = f; f.orders.push(o);
      if (o.owner && o.owner !== 'khach') add(f.owners, o.owner);
    });
    d.meritLedger.forEach(function (m) {
      var tx = m.tx && d.transactions.find(function (t) { return t.id === m.tx; });
      var f = (tx && codes[String(tx.order).replace(/-GH$/, '')]) || bySoul(m.donor, m.soul) || make('ten-' + personKey(m.donor), m.donor, '');
      f.merits.push(m);
    });
    d.familyRequests.forEach(function (r) { var f = (r.profileId && list.find(function (x) { return x.profiles.some(function (p) { return p.id === r.profileId; }); })) || make(keyOf(r.by, r.phone), r.by, r.phone); f.requests.push(r); });
    var mine = function (f, x) { return x.key === f.key || (x.profileIds || []).some(function (id) { return f.profiles.some(function (p) { return p.id === id; }); }); };
    d.familyContacts.forEach(function (c) {
      var f = list.find(function (x) { return mine(x, c); }) || make(c.key, c.name, c.phone);
      f.contact = c;
      if (!f.profiles.length) { f.name = c.name || f.name; f.phone = c.phone || f.phone; }
    });
    receivablesIn(d).forEach(function (r) {
      var f = codes[r.code.replace(/-GH$/, '')], days = d.transactions.filter(function (t) { return t.order === r.code && isTxOpen(t); }).map(function (t) { return parseViDate(t.date); }).filter(function (t) { return t !== null; });
      if (!f) return;
      r.since = days.length ? Math.max(0, Math.round((parseViDate(getTodayVi()) - Math.min.apply(null, days)) / 86400000)) : null;
      f.receivables.push(r);
    });
    var accs = getAccounts();
    list.forEach(function (f) {
      f.account = accs.find(function (a) { return a.group === 'family' && phoneKey(a.phone) && phoneKey(a.phone) === phoneKey(f.phone); }) || null;
      f.notes = d.familyNotes.filter(function (n) { return mine(f, n); });
      f.owed = f.receivables.reduce(function (a, r) { return a + r.remaining; }, 0);
      f.given = f.merits.reduce(function (a, m) { return a + Number(m.amount || 0); }, 0);
      f.overdue = f.contracts.filter(function (c) { return c.state === 'Quá hạn' || c.resumeState === 'Quá hạn'; });
      f.active = f.profiles.filter(hasLiveCare);
      f.kind = f.active.length || f.contracts.some(function (c) { return CLOSED_CONTRACTS.indexOf(c.state) === -1; }) ? 'Đang gửi tro cốt' : (f.profiles.length ? 'Đã kết thúc lưu giữ' : (f.orders.length || f.merits.length ? 'Khách đặt lễ, công đức' : 'Khách liên hệ'));
    });
    return list;
  }
  function familyData() {
    var d = {};
    ['profiles', 'contracts', 'orders', 'lunarEvents', 'photoLogs', 'meritLedger', 'transactions', 'familyRequests', 'familyContacts', 'familyNotes', 'sendLogs', 'familyMembers'].forEach(function (k) { d[k] = view(k); });
    return d;
  }
  function listFamilies() { return buildFamilies(familyData()); }
  function getFamily(key) { return listFamilies().find(function (f) { return f.key === key; }) || null; }
  function familyKeyOfProfile(id) { var f = listFamilies().find(function (x) { return x.profiles.some(function (p) { return p.id === id; }); }); return f ? f.key : ''; }
  function stampMs(v) { var t = parseViDate(v), m = String(v || '').match(/(\d{1,2}):(\d{2})/); return t === null ? 0 : t + (m ? (m[1] * 60 + Number(m[2])) * 60000 : 0); }
  function familyHistory(f) {
    var ids = f.profiles.map(function (p) { return p.id; }), out = [], calls = view('alertHistory');
    listSendLogs().forEach(function (x) { if (ids.indexOf(x.profileId) !== -1 || (x.owner && f.owners.indexOf(x.owner) !== -1) || (phoneKey(f.phone) && phoneKey(x.phone) === phoneKey(f.phone))) out.push({ time: x.time, kind: 'Tin ' + x.channel, text: x.content, by: 'Gửi ' + x.to, state: x.status }); });
    f.contracts.forEach(function (c) { (calls[c.id] || []).forEach(function (h) { if (h.step >= 3) out.push({ time: h.time, kind: h.channel, text: h.note, by: h.actor, state: 'Nhắc hạn' }); }); });
    f.requests.forEach(function (r) { out.push({ time: r.createdAt, kind: 'Gia đình yêu cầu', text: r.kind + (r.note ? ': ' + r.note : ''), by: r.by, state: r.status }); });
    f.notes.forEach(function (n) { out.push({ time: n.at, kind: n.kind, text: n.text, by: n.by, state: '' }); });
    return out.sort(function (a, b) { return stampMs(b.time) - stampMs(a.time); });
  }
  // key rỗng = thêm khách mới
  function saveFamilyContact(key, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, list = buildFamilies(d), f = key ? list.find(function (x) { return x.key === key; }) : null;
      var name = String(p.name || '').trim().replace(/\s+/g, ' '), phone = String(p.phone || '').trim(), phone2 = String(p.phone2 || '').trim(), email = String(p.email || '').trim();
      if (key && !f) return fail('', 'Gia đình này không còn trong danh sách.');
      var locked = Boolean(f) && f.profiles.length > 0;   // tên và SĐT chính lấy từ hồ sơ hương linh
      if (!locked) {
        if (name.length < 2 || /[<>"&]/.test(name)) return fail('name', 'Vui lòng nhập họ tên, không dùng các ký tự < > " &.');
        if ((phone || !f) && !phoneOk(phone)) return fail('phone', 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
        var other = phone && list.find(function (x) { return x !== f && phoneKey(x.phone) === phoneKey(phone); });
        if (other) return fail('phone', 'Số này đang thuộc ' + other.name + '. Hãy mở gia đình đó để cập nhật.');
      }
      if (phone2 && !phoneOk(phone2)) return fail('phone2', 'Số điện thoại phụ cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('email', 'Email chưa đúng định dạng.');
      var c = f && f.contact;
      if (!c) { c = { key: '', profileIds: [] }; d.familyContacts.unshift(c); }
      var old = f ? f.key : '';
      Object.assign(c, { profileIds: locked ? f.profiles.map(function (x) { return x.id; }) : [], name: locked ? f.name : name, phone: locked ? f.phone : phone, phone2: phone2, email: email, address: String(p.address || '').trim(), prefer: String(p.prefer || ''), by: p.actor || '', at: fmtStamp(Date.now()) });
      // Khách chưa có hồ sơ được nhận diện theo tên hoặc SĐT trên đơn, nên giữ khóa cũ nếu khóa đó đã có dữ liệu
      c.key = f && (locked || f.orders.length || f.merits.length || f.requests.length) ? old : 'sdt-' + phoneKey(phone);
      if (old && old !== c.key) d.familyNotes.forEach(function (n) { if (n.key === old) n.key = c.key; });
      addAudit(d, p.actor, f ? 'Sửa thông tin liên hệ' : 'Thêm khách hàng', c.name, f ? 'Cập nhật địa chỉ, email hoặc số phụ' : 'Thêm vào danh sách gia đình và khách hàng');
      return { ok: true, key: c.key };
    });
  }
  function addFamilyNote(key, p) {
    return mutate(function (d) {
      var f = buildFamilies(d).find(function (x) { return x.key === key; }), text = String(p.text || '').trim();
      if (!f) return { ok: false, error: 'Gia đình này không còn trong danh sách.' };
      if (!text) return { ok: false, error: 'Vui lòng nhập nội dung.' };
      d.familyNotes.unshift({ id: uniqueCode(d.familyNotes, 'id', 'GC-', 1000, 8999), key: f.key, profileIds: f.profiles.map(function (x) { return x.id; }), kind: CONTACT_KINDS.indexOf(p.kind) === -1 ? 'Ghi chú' : p.kind, text: text.slice(0, 500), by: p.actor || '', at: fmtStamp(Date.now()) });
      return { ok: true };
    });
  }

  // ==================== KHOẢN CÒN PHẢI THU ====================
  function listFamilyDebts() { return listFamilies().filter(function (f) { return f.owed > 0; }).sort(function (a, b) { return b.owed - a.owed; }); }
  function remindDebt(key, actor) {
    return mutate(function (d) {
      var f = buildFamilies(d).find(function (x) { return x.key === key; }), r = alertRuleIn(d, 'payment-due'), today = getTodayVi();
      if (!f || !f.owed) return { ok: false, error: 'Gia đình này không còn khoản phải thu.' };
      if (!r.enabled) return { ok: false, error: 'Mẫu "' + r.name + '" đang tắt trong Thiết lập cảnh báo.' };
      if (f.receivables.every(function (y) { return toldSince(d, parseViDate(today), function (x, ref) { return (x.rule === 'payment-due' && ref === f.key) || ref === y.code; }); })) return { ok: false, error: 'Hôm nay đã nhắc gia đình này rồi.' };
      var st = sendNotice(d, 'payment-due', { to: f.name, phone: f.phone, owner: f.owners[0] || '', profileId: f.profiles[0] ? f.profiles[0].id : '', ref: f.key, action: 'Thanh toán',
        content: 'Gia đình còn ' + fmtMoney(f.owed) + ' chưa thanh toán: ' + f.receivables.map(function (x) { return x.code + ' (' + fmtMoney(x.remaining) + ')'; }).join(', ') + '. Nếu đã chuyển khoản, xin bỏ qua tin này.' });
      if (!st) return { ok: false, error: 'Gia đình đã tắt nhận loại tin này.' };
      addAudit(d, actor, 'Nhắc khoản phải thu', f.name, fmtMoney(f.owed) + ' - ' + st);
      return { ok: true, status: st, name: f.name };
    });
  }

  // ==================== SỔ NHẬN, TRẢ TRO CỐT ====================
  var TEMP_IN = 'Tạm gửi', TEMP_OUT = 'Trả tạm gửi', TO_COMMON = 'Chuyển khu thờ chung', WATER = 'Thủy táng';
  var RELIC_KINDS = ['Nhận vào', 'Trả ra', 'Chuyển ô', TEMP_IN, TEMP_OUT, TO_COMMON, WATER];
  function relicNo(d) { var y = getTodayVi().slice(6), n = d.relicLedger.reduce(function (a, x) { var m = x.no.match(/^SNT-(\d{4})-(\d+)$/); return m && m[1] === y ? Math.max(a, Number(m[2])) : a; }, 0); return 'SNT-' + y + '-' + String(n + 1).padStart(3, '0'); }
  // Việc chưa ghi sổ: hợp đồng chờ an vị hoặc đang lưu giữ chưa có phiếu nhận, hồ sơ đã di dời chưa có phiếu trả
  function relicPendingIn(d) {
    var has = function (kind, fn) { return d.relicLedger.some(function (x) { return x.kind === kind && fn(x); }); }, out = [];
    d.contracts.forEach(function (c) {
      if (c.state !== 'Chờ an vị' && KEEPING_STATES.indexOf(c.state) === -1) return;
      if (c.state === 'Chờ an vị' && !c.resumeState && docsGap(c).length) return;   // chưa đủ giấy tờ thì chỉ nhận tạm gửi
      if (has('Nhận vào', function (x) { return x.contractId === c.id && (!c.addSoul || x.soul === c.addSoul); })) return;
      var p = d.profiles.find(function (x) { return !x.mergedInto && x.slot === c.slot; });
      out.push({ kind: 'Nhận vào', ref: c.id, contractId: c.id, profileId: p ? p.id : '', soul: c.addSoul || c.soul, slot: c.slot, person: c.rep, phone: p ? p.phone : '' });
    });
    d.profiles.forEach(function (p) {
      if (p.mergedInto || p.state !== 'Đã bảo lưu' || has(WATER, function (x) { return x.profileId === p.id; }) || has('Trả ra', function (x) { return x.profileId === p.id; })) return;
      var c = d.contracts.find(function (x) { return x.profileId === p.id; });
      out.push({ kind: 'Trả ra', ref: p.id, contractId: c ? c.id : '', profileId: p.id, soul: p.name, slot: p.lastSlot || 'Không rõ ô cũ', person: p.rep, phone: p.phone });
    });
    return out;
  }
  // Hợp đồng chờ an vị mà chưa ghi sổ nhận tro cốt. Hũ cốt chuyển từ ô khác trong chùa thì không cần nhận lại
  function needRelicEntryIn(d, c) { return Boolean(c) && c.state === 'Chờ an vị' && (!c.resumeState || Boolean(c.addSoul)) && !d.relicLedger.some(function (x) { return x.kind === 'Nhận vào' && x.contractId === c.id && (!c.addSoul || x.soul === c.addSoul); }); }
  function needRelicEntry(contractId) { return needRelicEntryIn({ relicLedger: view('relicLedger') }, view('contracts').find(function (x) { return x.id === contractId; })); }
  function listRelicPending() { return relicPendingIn({ relicLedger: view('relicLedger'), contracts: view('contracts'), profiles: view('profiles') }); }
  // p: { kind, ref, date, time, person, relation, phone, idChecked, condition, items, staff, note, actor }
  function addRelicEntry(p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, src = relicPendingIn(d).find(function (x) { return x.kind === p.kind && x.ref === p.ref; });
      if (!src) return fail('ref', 'Vui lòng chọn hồ sơ còn chờ ghi sổ.');
      var day = String(p.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), person = String(p.person || '').trim();
      if (!day || toMinutes(p.time) === null) return fail('date', 'Vui lòng chọn ngày và giờ giao nhận.');
      var date = day[3] + '/' + day[2] + '/' + day[1];
      if (parseViDate(date) > parseViDate(getTodayVi())) return fail('date', 'Ngày giao nhận không được sau hôm nay.');
      if (!person) return fail('person', 'Vui lòng nhập người ' + (p.kind === 'Trả ra' ? 'nhận lại' : 'giao') + ' tro cốt.');
      if (!phoneOk(p.phone)) return fail('phone', 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
      if (!p.idChecked) return fail('idChecked', 'Cần đối chiếu giấy tờ của người ' + (p.kind === 'Trả ra' ? 'nhận' : 'giao') + ' trước khi ghi sổ.');
      if (!String(p.condition || '').trim()) return fail('condition', 'Vui lòng ghi tình trạng hũ cốt.');
      var x = { no: relicNo(d), kind: p.kind, date: date, time: p.time, soul: src.soul, slot: src.slot, contractId: src.contractId, profileId: src.profileId, person: person, relation: String(p.relation || '').trim(), phone: p.phone, idChecked: true, condition: String(p.condition).trim(), items: String(p.items || '').trim(), staff: String(p.staff || '').trim(), note: String(p.note || '').trim(), by: p.actor || '' };
      d.relicLedger.unshift(x);
      var kept = p.kind === 'Nhận vào' && d.contracts.find(function (y) { return y.id === src.contractId; });
      if (isTempKept(kept)) kept.tempKeep.outAt = date;   // hết tạm gửi, chuyển sang nhận chính thức
      addAudit(d, p.actor, p.kind === 'Trả ra' ? 'Ghi sổ trả tro cốt' : 'Ghi sổ nhận tro cốt', x.no, x.soul + ' - Ô ' + x.slot + ' - ' + person);
      return { ok: true, entry: clone(x) };
    });
  }

  // ==================== GỬI THÊM NGƯỜI THỨ HAI VÀO Ô ĐÔI ====================
  // Ô đôi thường gửi một người trước, nhiều năm sau mới đưa người còn lại vào. Ô và hạn lưu giữ giữ nguyên.
  function canAddSecondSoul(code) {
    var s = findSlot(view('slotGroups'), view('slots'), code), c = activeContract(view('contracts'), code);
    return Boolean(s && c) && s.type === 'Ô đôi' && ['Đang lưu giữ', 'Sắp hết hạn'].indexOf(s.state) !== -1 && soulKeys(s.soul).length === 1;
  }
  // p: { slot, name, dharma, lunar, solar, age, docs, actor }
  function addSecondSoul(p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, name = String(p.name || '').trim().replace(/\s+/g, ' '), dharma = String(p.dharma || '').trim() || '-', late = checkDeathDate(p.solar);
      if (!canAddSecondSoul(p.slot)) return fail('', 'Ô này không nhận thêm hương linh được.');
      if (name.length < 2 || /&/.test(name)) return fail('name', 'Vui lòng nhập thế danh của hương linh.');
      if (!readFullDate(p.solar) && !/^\d{1,2}\/\d{1,2}(\D|$)/.test(String(p.lunar || '').trim())) return fail('solar', 'Cần ngày mất dương hoặc ngày giỗ âm.');
      if (late) return fail('solar', late);
      if (!p.docs) return fail('docs', 'Cần đối chiếu giấy chứng tử và giấy xác nhận hỏa táng bản gốc.');
      var c = activeContract(d.contracts, p.slot), prof = d.profiles.find(function (x) { return x.slot === p.slot && !x.mergedInto; }), s = d.slots.find(function (x) { return x.code === p.slot; });
      if (!prof || !s) return fail('', 'Ô này chưa có hồ sơ hương linh. Vui lòng lập hồ sơ trước.');
      if (sharesSoul(s.soul, name)) return fail('name', 'Hương linh này đã có trong ô.');
      var tag = name + (dharma !== '-' ? ' (' + dharma + ')' : '');
      prof.name += ' & ' + name; prof.dharma = (prof.dharma || '-') + ' & ' + dharma;
      prof.soul2 = { solar: normDeathDate(p.solar) || 'Chỉ nhớ giỗ âm', lunar: String(p.lunar || '').trim() || lunarLabel(p.solar) + ' ÂL', age: Number(p.age) || 0 };
      s.soul = prof.name; s.dharma = prof.dharma; s.souls = (s.souls || []).concat({ name: name, dharma: dharma });
      c.soul += ' & ' + tag; c.addSoul = tag; c.resumeState = c.state;
      c.state = s.state = 'Chờ an vị'; prof.state = 'Chờ kích hoạt';
      c.scheduled = false; c.nvVerified = false; delete c.anvi; delete c.anviException;
      d.familyRequests.filter(function (x) { return x.kind === ADD_SOUL && x.slot === p.slot && isRequestOpen(x); }).forEach(function (x) { closeRequestIn(d, x, 'Đã xong', 'Đã nhận ' + tag + ' vào ô ' + p.slot + '. Nhà chùa sẽ hẹn ngày làm lễ an vị.', p.actor); });
      addAudit(d, p.actor, 'Gửi thêm hương linh vào ô đôi', c.id, 'Ô ' + p.slot + ' - ' + tag + ' - Chờ xếp lịch an vị');
      return { ok: true, contractId: c.id, soul: tag };
    });
  }

  // ==================== TÁCH MỘT NGƯỜI KHỎI Ô ĐÔI ====================
  function canSplitSoul(code) {
    var s = findSlot(view('slotGroups'), view('slots'), code), c = activeContract(view('contracts'), code);
    return Boolean(s && c) && (s.souls || []).length === 2 && ['Đang lưu giữ', 'Sắp hết hạn'].indexOf(s.state) !== -1;
  }
  // p: { slot, index (0|1), newSlot ('' = đưa khỏi chùa), person, phone, reason, docs, role, actor }
  function splitDoubleSoul(p) {
    return mutate(function (d) {
      var fail = function (msg) { return { ok: false, error: msg }; }, to = String(p.newSlot || '').trim().toUpperCase(), reason = String(p.reason || '').trim();
      if (p.role !== 'Trụ trì') return fail('Chỉ Trụ trì được tách hũ cốt khỏi ô đôi.');
      var s = findSlot(d.slotGroups, d.slots, p.slot), c = activeContract(d.contracts, p.slot), prof = d.profiles.find(function (x) { return x.slot === p.slot && !x.mergedInto && x.state !== 'Đã bảo lưu'; });
      if (!s || !c || !prof || (s.souls || []).length !== 2 || ['Đang lưu giữ', 'Sắp hết hạn'].indexOf(s.state) === -1) return fail('Ô này không tách được: cần ô đôi đang lưu giữ đủ hai người.');
      if (batchHolding(d, p.slot)) return fail('Ô đang nằm trong đợt chuyển ô. Bỏ ô khỏi đợt trước.');
      if (openMoveRequest(d, prof.id)) return fail('Hồ sơ đang có yêu cầu di dời. Xử lý yêu cầu đó trước.');
      if (!p.docs) return fail('Cần đối chiếu CCCD và văn bản đồng ý của gia đình.');
      if (reason.length < 5) return fail('Vui lòng ghi lý do tách.');
      if (to) {
        var target = findSlot(d.slotGroups, d.slots, to);
        if (!target || target.state !== 'Trống' || hasPendingHold(d, to)) return fail('Ô ' + to + ' không còn trống hoặc không có trên sơ đồ.');
      } else if (!String(p.person || '').trim() || !phoneOk(p.phone)) return fail('Vui lòng nhập người nhận và số điện thoại hợp lệ.');
      var i = Number(p.index) === 1 ? 1 : 0, gone = s.souls[i], stay = s.souls[1 - i];
      var dates = [{ solar: prof.solar, lunar: prof.lunar, age: prof.age }, prof.soul2 || {}];
      var tag = function (x) { return x.name + (x.dharma && x.dharma !== '-' ? ' (' + x.dharma + ')' : ''); };
      var from = materializeSlot(d.slotGroups, d.slots, p.slot);
      from.souls = [stay]; from.soul = stay.name; from.dharma = stay.dharma;
      c.soul = tag(stay); delete c.addSoul;
      var moved = clone(prof);
      ['spouseId', 'formerSpouseId', 'parentId', 'card', 'soul2', 'lastSlot'].forEach(function (k) { delete moved[k]; });
      Object.assign(moved, { id: uniqueCode(d.profiles, 'id', 'HL-', 10, 89), name: gone.name, dharma: gone.dharma, solar: dates[i].solar || 'Chưa rõ', lunar: dates[i].lunar || 'Chưa rõ', age: dates[i].age || 0 });
      Object.assign(prof, { name: stay.name, dharma: stay.dharma, solar: dates[1 - i].solar || prof.solar, lunar: dates[1 - i].lunar || prof.lunar, age: dates[1 - i].age || prof.age });
      delete prof.soul2;
      d.profiles.push(moved);
      var entry = { no: relicNo(d), date: getTodayVi(), time: fmtStamp(Date.now()).slice(0, 5), soul: tag(gone), contractId: c.id, profileId: moved.id, relation: '', idChecked: true, condition: '', items: '', staff: '', by: p.actor || '' };
      if (to) {
        var dest = materializeSlot(d.slotGroups, d.slots, to), id = c.id + '-T';
        Object.assign(dest, { soul: gone.name, dharma: gone.dharma, rep: from.rep, souls: [gone], state: 'Chờ an vị' });
        var nc = clone(c);
        ['moves', 'anvi', 'anviException', 'resumeState', 'tempKeep', 'docsAsk'].forEach(function (k) { delete nc[k]; });
        Object.assign(nc, { id: id, slot: to, soul: tag(gone), fee: 0, state: 'Chờ an vị', scheduled: true, nvVerified: false, splitFrom: c.id });
        d.contracts.push(nc);
        moved.slot = to; moved.state = 'Chờ kích hoạt';
        var task = { id: uniqueCode(d.tasks, 'id', 'NV-', 10, 89), type: 'Lễ an vị', title: 'An vị tại ô mới ' + gone.name, dharmaName: gone.dharma || gone.name, slot: to, orderCode: id, deadline: 'Hôm nay', note: 'Tách từ ô đôi ' + p.slot + ' sang ô ' + to + '. Quét QR tại ô mới.', status: 'Mới giao', completedAt: null, ref: to, staff: (getAccount('nhanvien') || {}).name || '', due: 'Hôm nay' };
        ensureTaskChecklist(task);
        d.tasks.unshift(task);
        d.relicLedger.unshift(Object.assign(entry, { kind: 'Chuyển ô', slot: p.slot + ' → ' + to, person: prof.rep, phone: prof.phone, note: 'Tách khỏi ô đôi. ' + reason }));
      } else {
        moved.state = 'Đã bảo lưu'; moved.slot = 'Đã di dời'; moved.lastSlot = p.slot;
        d.relicLedger.unshift(Object.assign(entry, { kind: 'Trả ra', slot: p.slot, person: String(p.person).trim(), phone: fmtPhone(p.phone), note: 'Tách khỏi ô đôi. ' + reason }));
      }
      addAudit(d, p.actor, 'Tách hũ cốt khỏi ô đôi', c.id, tag(gone) + ': ' + p.slot + ' → ' + (to || 'đưa khỏi chùa') + ' - ' + reason);
      return { ok: true, soul: gone.name, stay: stay.name, newSlot: to };
    });
  }

  // ==================== THIẾU GIẤY TỜ: DUYỆT NGOẠI LỆ & TẠM GỬI ====================
  var WAIT_ABBOT = 'Chờ Trụ trì duyệt';
  function findContract(d, id) { return d.contracts.find(function (x) { return x.id === id; }) || null; }
  function beforePlacement(c) { return Boolean(c) && ['Đang giữ chỗ', 'Chờ an vị'].indexOf(c.state) !== -1 && !c.resumeState && !c.nvVerified; }
  // p: { reason, commit, actor }. CCCD người đại diện luôn phải có, không xin ngoại lệ được.
  function askDocsException(id, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = findContract(d, id), gap = c ? docsGap(c) : [], why = String(p.reason || '').trim();
      if (!beforePlacement(c) || !gap.length) return fail('', 'Hợp đồng này không cần xin duyệt thiếu giấy tờ.');
      if (gap.some(function (x) { return x.key === 'repCccd'; })) return fail('', 'Cần đối chiếu CCCD người đại diện trước. Giấy này không xin duyệt ngoại lệ được.');
      if (c.docsAsk && c.docsAsk.status === WAIT_ABBOT) return fail('', 'Đã gửi Trụ trì duyệt trước đó.');
      if (why.length < 10) return fail('reason', 'Vui lòng ghi rõ vì sao thiếu và giấy tờ thay thế đã xem.');
      if (!p.commit) return fail('commit', 'Cần gia đình ký bản cam kết trước khi trình Trụ trì.');
      c.docsAsk = { status: WAIT_ABBOT, missing: gap.map(function (x) { return x.key; }), reason: why, by: p.actor || '', at: fmtStamp(Date.now()) };
      addAudit(d, p.actor, 'Xin duyệt thiếu giấy tờ', c.id, 'Thiếu ' + gap.map(function (x) { return x.label; }).join(', ') + ' - ' + why);
      return { ok: true };
    });
  }
  // p: { approve, reason, role, actor }
  function decideDocsException(id, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = findContract(d, id), why = String(p.reason || '').trim();
      if (p.role !== 'Trụ trì') return fail('', 'Chỉ Trụ trì được duyệt thiếu giấy tờ.');
      if (!c || !c.docsAsk || c.docsAsk.status !== WAIT_ABBOT) return fail('', 'Yêu cầu này đã được xử lý trước đó.');
      if (why.length < 5) return fail('reason', 'Vui lòng ghi rõ lý do quyết định.');
      c.docsAsk.status = p.approve ? 'Đã duyệt' : 'Không duyệt'; c.docsAsk.decision = why;
      if (p.approve) c.docsException = { missing: c.docsAsk.missing.slice(), reason: why, by: p.actor || '', at: fmtStamp(Date.now()) };
      addAudit(d, p.actor, p.approve ? 'Duyệt thiếu giấy tờ' : 'Không duyệt thiếu giấy tờ', c.id, why);
      return { ok: true, approved: Boolean(p.approve) };
    });
  }
  function isTempKept(c) { return Boolean(c && c.tempKeep && !c.tempKeep.outAt); }
  function tempKeepInfo(c) {
    if (!isTempKept(c)) return null;
    var left = Math.round((parseViDate(c.tempKeep.until) - parseViDate(getTodayVi())) / 86400000);
    return { no: c.tempKeep.no, until: c.tempKeep.until, left: left, late: left < 0 };
  }
  function ledgerRow(d, kind, c, p) {
    var prof = d.profiles.find(function (x) { return x.id === c.profileId || (!x.mergedInto && x.slot === c.slot); }) || {};
    var x = { no: relicNo(d), kind: kind, date: getTodayVi(), time: fmtStamp(Date.now()).slice(0, 5), soul: c.soul, slot: p.slot, contractId: c.id, profileId: prof.id || '', person: String(p.person || c.rep).trim(), relation: String(p.relation || '').trim(), phone: p.phone || prof.phone || '', idChecked: Boolean(p.idChecked), condition: String(p.condition || '').trim(), items: String(p.items || '').trim(), staff: String(p.staff || '').trim(), note: String(p.note || '').trim(), by: p.actor || '' };
    d.relicLedger.unshift(x);
    return x;
  }
  function handCheck(p, fail) {
    if (!String(p.person || '').trim()) return fail('person', 'Vui lòng nhập họ tên.');
    if (!phoneOk(p.phone)) return fail('phone', 'Số điện thoại cần có 10 hoặc 11 chữ số và bắt đầu bằng 0.');
    if (!String(p.condition || '').trim()) return fail('condition', 'Vui lòng ghi tình trạng hũ cốt.');
    return p.idChecked ? null : fail('idChecked', 'Cần đối chiếu giấy tờ tùy thân trước.');
  }
  // Gia đình đã mang hũ cốt đến nhưng thiếu giấy: giữ riêng, có biên nhận và ngày hẹn
  function receiveTemp(id, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = findContract(d, id), gap = c ? docsGap(c) : [];
      if (!beforePlacement(c) || !gap.length) return fail('', 'Hồ sơ đã đủ giấy tờ, không cần nhận tạm gửi.');
      if (isTempKept(c)) return fail('', 'Hũ cốt này đang tạm gửi rồi.');
      var bad = handCheck(p, fail); if (bad) return bad;
      var until = addDays(getTodayVi(), opsOf(d).tempDays), x = ledgerRow(d, TEMP_IN, c, Object.assign({}, p, { slot: 'Kệ tạm gửi', note: ['Thiếu ' + gap.map(function (g) { return g.label; }).join(', ') + '. Hẹn bổ sung trước ' + until, p.note].filter(Boolean).join('. ') }));
      c.tempKeep = { no: x.no, at: x.date, until: until, person: x.person };
      addAudit(d, p.actor, 'Nhận tạm gửi tro cốt', c.id, x.no + ' - Hẹn đủ giấy tờ trước ' + until);
      return { ok: true, entry: clone(x), until: until };
    });
  }
  function returnTemp(id, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = findContract(d, id);
      if (!isTempKept(c)) return fail('', 'Hũ cốt này không còn tạm gửi.');
      var bad = handCheck(p, fail); if (bad) return bad;
      var x = ledgerRow(d, TEMP_OUT, c, Object.assign({}, p, { slot: 'Kệ tạm gửi' }));
      c.tempKeep.outAt = x.date;
      addAudit(d, p.actor, 'Trả tro cốt tạm gửi', c.id, x.no + ' - ' + x.person);
      return { ok: true, entry: clone(x) };
    });
  }

  // ==================== QUÁ HẠN LÂU: KHU THỜ CHUNG ====================
  function addMonthsVi(v, n) {
    var p = v.split('/').map(Number), m = p[1] - 1 + n, y = p[2] + Math.floor(m / 12), last = new Date(y, m % 12 + 1, 0).getDate();
    return String(Math.min(p[0], last)).padStart(2, '0') + '/' + String(m % 12 + 1).padStart(2, '0') + '/' + y;
  }
  // null khi chưa quá hạn. until: ngày sớm nhất Trụ trì được xét chuyển khu thờ chung
  function overdueInfo(c) {
    var due = parseViDate(c && c.due), today = parseViDate(getTodayVi());
    if (due === null || due >= today) return null;
    var until = addMonthsVi(c.due, getOpsConfig().graceMonths);
    return { days: Math.round((today - due) / 86400000), until: until, passed: parseViDate(until) <= today };
  }
  // Điều khoản quá hạn dùng chung cho quy định, giấy ký gửi và hợp đồng in
  function overdueTerms(c) {
    var o = getOpsConfig();
    return 'Quá hạn, nhà chùa vẫn giữ nguyên ô ít nhất ' + o.graceMonths + ' tháng và tiếp tục liên hệ người đại diện cùng người liên hệ thứ hai. Sau đó nếu vẫn không liên hệ được, Trụ trì mới xét chuyển hũ cốt sang khu thờ chung và lập biên bản. Gia đình vẫn nhận lại được. ' +
      (c && !c.waterClause ? 'Gia đình không ký điều khoản thủy táng nên nhà chùa tiếp tục giữ tại khu thờ chung.' : (c ? 'Gia đình đồng ý: ' : 'Nếu gia đình đã ký đồng ý từ đầu: ') + 'sau thêm ' + o.commonMonths + ' tháng ở khu thờ chung mà không có người nhận, nhà chùa được làm lễ thủy táng.');
  }
  function commonInfo(c) {
    var until = addMonthsVi(c.commonAt, getOpsConfig().commonMonths), passed = parseViDate(until) <= parseViDate(getTodayVi());
    return { until: until, passed: passed, canWater: passed && Boolean(c.waterClause) };
  }
  function listCommon() { return view('contracts').filter(function (c) { return c.state === COMMON; }); }
  // p: { witness, condition, reason, role, actor }
  function moveToCommon(id, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = findContract(d, id), o = c && overdueInfo(c);
      if (p.role !== 'Trụ trì') return fail('', 'Chỉ Trụ trì được duyệt chuyển khu thờ chung.');
      if (!c || c.state !== 'Quá hạn' || !o) return fail('', 'Hợp đồng này không ở trạng thái quá hạn.');
      if ((Number(d.alertSteps[id]) || 0) < 5) return fail('', 'Cần đi đủ 5 bước liên hệ gia đình trước.');
      if (!o.passed) return fail('', 'Nhà chùa giữ nguyên ô tới ' + o.until + ', chưa được chuyển.');
      var prof = d.profiles.find(function (x) { return !x.mergedInto && x.slot === c.slot; });
      var r = prof ? planRelocation(d, prof.id, '') : { ok: false, error: 'Hợp đồng chưa có hồ sơ hương linh.' };
      if (!r.ok) return fail('', r.error);
      if (!String(p.witness || '').trim()) return fail('witness', 'Biên bản cần có người chứng kiến.');
      if (!String(p.condition || '').trim()) return fail('condition', 'Vui lòng ghi tình trạng hũ cốt.');
      if (String(p.reason || '').trim().length < 10) return fail('reason', 'Vui lòng ghi rõ lý do và các lần đã liên hệ.');
      var from = materializeSlot(d.slotGroups, d.slots, r.oldSlot), reason = String(p.reason).trim();
      var x = ledgerRow(d, TO_COMMON, c, { slot: r.oldSlot + ' → ' + COMMON, condition: p.condition, staff: p.staff, note: 'Người chứng kiến: ' + String(p.witness).trim() + '. ' + reason, actor: p.actor });
      prof.state = COMMON; prof.slot = COMMON; prof.lastSlot = r.oldSlot;
      c.state = COMMON; c.profileId = prof.id; c.commonAt = c.closedAt = getTodayVi(); c.closeReason = reason;
      releaseMovedSlots(d.slots, c.id);
      r.openTx.forEach(function (t) { t.status = TX_CLOSED; t.closedBy = c.id; });
      d.tasks = d.tasks.filter(function (t) { return r.tasks.indexOf(t) === -1; });
      Object.assign(from, { state: 'Trống', soul: '', dharma: '', rep: '', souls: [] });
      delete from.paper;
      addAudit(d, p.actor, 'Chuyển khu thờ chung', c.id, 'Ô ' + r.oldSlot + ' → ' + COMMON + ' - ' + x.no + ' - ' + reason);
      return { ok: true, entry: clone(x), oldSlot: r.oldSlot };
    });
  }
  // mode 'return': gia đình nhận lại; 'water': lễ thủy táng, chỉ khi gia đình đã ký điều khoản và đủ thời gian chờ
  function closeCommon(id, mode, p) {
    return mutate(function (d) {
      var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, c = findContract(d, id);
      if (!c || c.state !== COMMON) return fail('', 'Hũ cốt này không còn ở khu thờ chung.');
      var info = commonInfo(c), x;
      if (mode === 'water') {
        if (p.role !== 'Trụ trì') return fail('', 'Chỉ Trụ trì được duyệt lễ thủy táng.');
        if (!c.waterClause) return fail('', 'Gia đình chưa ký điều khoản thủy táng, nhà chùa tiếp tục giữ tại khu thờ chung.');
        if (!info.passed) return fail('', 'Cần giữ tại khu thờ chung tới ' + info.until + '.');
        if (!String(p.place || '').trim()) return fail('place', 'Vui lòng ghi nơi làm lễ.');
        if (!String(p.witness || '').trim()) return fail('witness', 'Biên bản cần có người chứng kiến.');
        if (!p.confirm) return fail('confirm', 'Cần xác nhận vì việc này không hoàn tác được.');
        x = ledgerRow(d, WATER, c, { slot: COMMON, staff: p.staff, note: 'Nơi làm lễ: ' + String(p.place).trim() + '. Người chứng kiến: ' + String(p.witness).trim(), actor: p.actor });
        c.closeReason = 'Đã làm lễ thủy táng theo điều khoản gia đình đã ký';
      } else {
        var bad = handCheck(p, fail); if (bad) return bad;
        x = ledgerRow(d, 'Trả ra', c, Object.assign({}, p, { slot: COMMON }));
        c.closeReason = 'Gia đình đã nhận lại từ khu thờ chung';
      }
      var prof = d.profiles.find(function (y) { return y.id === c.profileId; });
      if (prof) { prof.state = 'Đã bảo lưu'; prof.slot = mode === 'water' ? 'Đã thủy táng' : 'Đã di dời'; }
      c.state = LIQUIDATED; c.closedAt = getTodayVi();
      addAudit(d, p.actor, mode === 'water' ? 'Ghi lễ thủy táng' : 'Trả tro cốt từ khu thờ chung', c.id, x.no + ' - ' + c.closeReason);
      return { ok: true, entry: clone(x) };
    });
  }

  // ==================== KIỂM KÊ Ô ====================
  // Kiểm theo từng dãy. Sổ sách được chụp lại lúc mở đợt để so với thực tế.
  var CHECK_RESULTS = ['Khớp', 'Có hũ nhưng sổ ghi trống', 'Sổ có nhưng không thấy hũ', 'Sai tên hoặc sai thẻ', 'Ô hư hỏng'];
  function slotPrefix(code) { return String(code).replace(/\d+$/, ''); }
  function openStocktake(prefix, actor) {
    return mutate(function (d) {
      if (d.stocktakes.some(function (x) { return x.prefix === prefix && x.status === 'Đang kiểm'; })) return { ok: false, error: 'Dãy ' + prefix + ' đang có đợt kiểm kê chưa chốt.' };
      var list = listSlots(d.slotGroups, d.slots).filter(function (s) { return slotPrefix(s.code) === prefix; });
      if (!list.length) return { ok: false, error: 'Không tìm thấy dãy ' + prefix + '.' };
      var y = getTodayVi().slice(6), n = d.stocktakes.reduce(function (a, x) { return Math.max(a, Number(x.id.split('-')[2]) || 0); }, 0) + 1;
      var k = { id: 'KK-' + y + '-' + String(n).padStart(2, '0'), prefix: prefix, status: 'Đang kiểm', openedAt: fmtStamp(Date.now()), openedBy: actor || '', rows: list.map(function (s) { return { code: s.code, soul: s.soul || '', book: KEEPING_STATES.indexOf(s.state) !== -1 || d.contracts.some(function (c) { return c.slot === s.code && c.addSoul; }) ? 'Có hũ' : 'Trống', state: s.state, result: '', note: '' }; }) };
      d.stocktakes.unshift(k);
      addAudit(d, actor, 'Mở đợt kiểm kê', k.id, 'Dãy ' + prefix + ' - ' + k.rows.length + ' ô');
      return { ok: true, id: k.id };
    });
  }
  function setStocktakeRow(id, code, result, note) {
    return mutate(function (d) {
      var k = d.stocktakes.find(function (x) { return x.id === id; }), row = k && k.rows.find(function (x) { return x.code === code; });
      if (!row || k.status !== 'Đang kiểm') return { ok: false, error: 'Đợt kiểm kê này đã chốt.' };
      if (result && CHECK_RESULTS.indexOf(result) === -1) return { ok: false, error: 'Vui lòng chọn kết quả kiểm.' };
      if (result === CHECK_RESULTS[1] && row.book === 'Có hũ') return { ok: false, error: 'Ô ' + code + ' trên sổ đang có hũ, không phải ô trống.' };
      if (result === CHECK_RESULTS[2] && row.book === 'Trống') return { ok: false, error: 'Ô ' + code + ' trên sổ đang trống.' };
      row.result = result; row.note = String(note || '').trim().slice(0, 200);
      return { ok: true };
    });
  }
  function matchRestStocktake(id) {
    return mutate(function (d) {
      var k = d.stocktakes.find(function (x) { return x.id === id; });
      if (!k || k.status !== 'Đang kiểm') return { ok: false, error: 'Đợt kiểm kê này đã chốt.' };
      var n = 0; k.rows.forEach(function (r) { if (!r.result) { r.result = 'Khớp'; n++; } });
      return n ? { ok: true, count: n } : { ok: false, error: 'Mọi ô đã có kết quả.' };
    });
  }
  function closeStocktake(id, actor) {
    return mutate(function (d) {
      var k = d.stocktakes.find(function (x) { return x.id === id; });
      if (!k || k.status !== 'Đang kiểm') return { ok: false, error: 'Đợt kiểm kê này đã chốt.' };
      var left = k.rows.filter(function (r) { return !r.result; }).length, bad = k.rows.filter(function (r) { return r.result !== 'Khớp'; }), silent = bad.find(function (r) { return !r.note; });
      if (left) return { ok: false, error: 'Còn ' + left + ' ô chưa kiểm.' };
      if (silent) return { ok: false, error: 'Ô ' + silent.code + ' lệch nhưng chưa có ghi chú.' };
      k.status = 'Đã chốt'; k.closedAt = fmtStamp(Date.now()); k.closedBy = actor || '';
      addAudit(d, actor, 'Chốt kiểm kê', k.id, 'Dãy ' + k.prefix + ' - ' + k.rows.length + ' ô - ' + (bad.length ? bad.length + ' ô lệch: ' + bad.map(function (r) { return r.code; }).join(', ') : 'khớp toàn bộ'));
      return { ok: true, bad: bad.length };
    });
  }
  function resolveStocktakeRow(id, code, text, actor) {
    return mutate(function (d) {
      var k = d.stocktakes.find(function (x) { return x.id === id; }), row = k && k.rows.find(function (x) { return x.code === code; }), t = String(text || '').trim();
      if (!row || k.status !== 'Đã chốt' || row.result === 'Khớp' || row.fixed) return { ok: false, error: 'Ô này không còn chênh lệch cần xử lý.' };
      if (!t) return { ok: false, error: 'Vui lòng ghi cách xử lý.' };
      row.fixed = { text: t, by: actor || '', at: fmtStamp(Date.now()) };
      addAudit(d, actor, 'Xử lý lệch kiểm kê', code, k.id + ' - ' + row.result + ' - ' + t);
      return { ok: true };
    });
  }
  function listStocktakeGaps() { var out = []; view('stocktakes').forEach(function (k) { if (k.status === 'Đã chốt') k.rows.forEach(function (r) { if (r.result !== 'Khớp' && !r.fixed) out.push({ id: k.id, code: r.code, result: r.result }); }); }); return out; }

  // ==================== CẢNH BÁO TỰ TẠO (5 PHẦN THEO BRD) ====================
  // Khi nào → Gửi cho ai → Kênh nào → Nội dung → Xem trước và bật. Zalo chỉ được dùng mẫu đã duyệt.
  var RULE_TRIGGERS = {
    contract: { label: 'Hợp đồng sắp hết hạn', when: 'Trước ngày hết hạn (ngày)', vars: ['nguoi_nhan', 'huong_linh', 'o', 'ngay'] },
    milestone: { label: 'Sắp tới giỗ, tuần thất, 49 hoặc 100 ngày', when: 'Trước ngày lễ (ngày)', vars: ['nguoi_nhan', 'huong_linh', 'o', 'ngay', 'le'] },
    session: { label: 'Sắp tới khóa lễ gia đình đã đặt', when: 'Trước ngày lễ (ngày)', vars: ['nguoi_nhan', 'huong_linh', 'ngay', 'le', 'ma'] },
    unpaid: { label: 'Khoản chưa thanh toán đủ', when: 'Sau ngày phát sinh (ngày)', vars: ['nguoi_nhan', 'huong_linh', 'ma', 'so_tien'] },
    anvi: { label: 'Sau lễ an vị', when: 'Sau ngày an vị (ngày)', vars: ['nguoi_nhan', 'huong_linh', 'o', 'ngay'] }
  };
  var RULE_VARS = { nguoi_nhan: 'Người nhận', huong_linh: 'Hương linh', o: 'Mã ô', ngay: 'Ngày', le: 'Tên lễ', ma: 'Mã đơn hoặc hợp đồng', so_tien: 'Số tiền còn thiếu' };
  var RULE_ACTIONS = ['', 'Đặt lễ', 'Thanh toán', 'Xem hồ sơ'];
  var RULE_CHANNELS = ['Zalo', 'Thông báo ứng dụng', 'SMS', 'Email'];
  function fillVars(text, v) { return String(text || '').replace(/\{(\w+)\}/g, function (all, k) { return v[k] !== undefined ? v[k] : all; }); }
  function zaloTemplateIn(d, id) { return (d.zaloTemplates || []).find(function (t) { return t.id === id; }) || null; }
  function ruleText(d, r) { var t = r.channel === 'Zalo' ? zaloTemplateIn(d, r.template) : null; return t ? t.body : r.content; }
  function badVars(text, allow) { var bad = (String(text).match(/\{(\w+)\}/g) || []).filter(function (x) { return allow.indexOf(x.slice(1, -1)) === -1; }); return bad[0] || ''; }
  // Tin về cùng một việc: tin tự tạo ghi ref "CB-xx|việc", tin có sẵn chỉ ghi mã việc
  function bareRef(ref) { return String(ref || '').replace(/^CB-\d+\|/, ''); }
  // Đã có tin nào về việc này từ ngày "from" trở đi chưa. Tin lỗi không tính vì gia đình chưa nhận được, trừ khi withFailed
  function toldSince(d, from, same, withFailed) {
    return d.sendLogs.some(function (x) { var t = parseViDate(x.time); return x.rule !== 'test' && (withFailed || x.status !== 'Lỗi') && t !== null && t >= from && same(x, bareRef(x.ref)); });
  }
  function aboutContract(c) { return function (x, ref) { return (x.rule === 'contract-expiring' && ref === c.id) || ref === c.id + '|' + c.due; }; }
  function aboutMilestone(d, p, m) {
    var id = milestoneId(p, m), typed = d.lunarEvents.filter(function (e) { return e.type !== 'Khóa lễ chung' && e.solar === m.solar; }).map(function (e) { return e.id; });
    return function (x, ref) { return ref === id || (x.profileId === p.id && typed.indexOf(ref) !== -1); };
  }
  function aboutSession(d, o, s) {
    var ids = d.lunarEvents.filter(function (e) { return e.session === s.name; }).map(function (e) { return e.id; });
    return function (x, ref) { return ref === o.code + '|' + s.date || (x.rule === 'grand' && ids.indexOf(ref) !== -1 && Boolean(phoneKey(o.phone)) && phoneKey(x.phone) === phoneKey(o.phone)); };
  }
  function aboutDebt(codes) { return function (x, ref) { return codes.some(function (k) { return ref === k || (x.rule === 'payment-due' && String(x.content).indexOf(k + ' (') !== -1); }); }; }
  // Danh sách trường hợp đang khớp điều kiện, kể cả trường hợp đã gửi (sent = true)
  function ruleHitsIn(d, r) {
    var today = parseViDate(getTodayVi()), n = Number(r.days), out = [], gap = function (v) { var t = parseViDate(v); return t === null ? null : Math.round((t - today) / 86400000); };
    var profOf = function (code) { return d.profiles.find(function (p) { return !p.mergedInto && p.slot === code; }); };
    var push = function (key, date, x) { out.push(Object.assign({ key: r.id + '|' + key, date: date, sent: Boolean((d.ruleRuns || {})[r.id + '|' + key]) }, x)); };
    if (r.trigger === 'contract') d.contracts.forEach(function (c) {
      var left = gap(c.due), p = profOf(c.slot);
      if (p && CLOSED_CONTRACTS.indexOf(c.state) === -1 && left !== null && left >= 0 && left <= n) push(c.id + '|' + c.due, c.due, { from: today - (n - left) * 86400000, same: aboutContract(c), profile: p, vars: { huong_linh: p.name, o: c.slot, ngay: c.due } });
    });
    else if (r.trigger === 'milestone') d.profiles.filter(hasLiveCare).forEach(function (p) {
      memorialMilestones(p, null, opsOf(d)).forEach(function (m) { if (!m.past && m.daysLeft <= n) push(milestoneId(p, m), m.solar, { from: today - (n - m.daysLeft) * 86400000, same: aboutMilestone(d, p, m), profile: p, vars: { huong_linh: p.name, o: p.slot, ngay: m.solar + ' (' + m.lunar + ')', le: m.title } }); });
    });
    else if (r.trigger === 'session') {
      var ses = {}; d.sessions.forEach(function (s) { if (!s.status) ses[s.name] = s; });
      d.orders.forEach(function (o) { var s = ses[o.session], left = s ? gap(String(s.date).slice(0, 10)) : null; if (left !== null && left >= 0 && left <= n && o.status !== 'Đã hủy' && o.status !== 'Hoàn thành') push(o.code + '|' + s.date, s.date, { from: today - (n - left) * 86400000, same: aboutSession(d, o, s), order: o, vars: { huong_linh: o.soul, ngay: s.date, le: s.name, ma: o.code } }); });
    } else if (r.trigger === 'unpaid') receivablesIn(d).forEach(function (x) {
      var days = d.transactions.filter(function (t) { return t.order === x.code && isTxOpen(t); }).map(function (t) { return gap(t.date); }).filter(function (t) { return t !== null; }), since = days.length ? -Math.min.apply(null, days) : null;
      if (since === null || since < n) return;
      var o = d.orders.find(function (y) { return y.code === x.code; }), c = o ? null : d.contracts.find(function (y) { return y.id === x.code.replace(/-GH$/, ''); }), p = c && profOf(c.slot);
      if (o || p) push(x.code, '', { from: today - (since - n) * 86400000, same: aboutDebt([x.code]), order: o, profile: p, vars: { huong_linh: x.soul, ma: x.code, so_tien: fmtMoney(x.remaining) } });
    });
    // Quá 7 ngày kể từ lúc tới hạn thì thôi, để bật cảnh báo mới không gửi dồn cho các lễ đã lâu
    else if (r.trigger === 'anvi') d.photoLogs.forEach(function (l) { var left = gap(l.time), p = profOf(l.slot); if (l.type === 'Lễ an vị' && p && left !== null && -left >= n && -left <= n + 7) push(l.slot + '|' + l.time, l.time, { profile: p, vars: { huong_linh: p.name, o: l.slot, ngay: String(l.time).replace(/^.*?(\d{2}\/\d{2}\/\d{4}).*$/, '$1') } }); });
    // Gia đình đã được nhắc việc này trong cùng đợt (nhắc có sẵn hoặc cảnh báo khác) thì không gửi thêm
    out.forEach(function (h) { h.told = !h.sent && Boolean(h.same) && toldSince(d, h.from, h.same); h.sent = h.sent || h.told; });
    out.forEach(function (h) { h.vars.nguoi_nhan = h.order ? h.order.donor : h.profile.rep; h.text = fillVars(ruleText(d, r), h.vars); });
    return out;
  }
  function ruleData() { var d = familyData(); ['sessions', 'zaloTemplates', 'opsConfig', 'ruleRuns'].forEach(function (k) { d[k] = view(k); }); return d; }
  function readRule(d, p) {
    var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, tr = RULE_TRIGGERS[p.trigger], days = Number(p.days), name = String(p.name || '').trim();
    if (name.length < 3) return fail('name', 'Vui lòng đặt tên cảnh báo.');
    if (!tr) return fail('trigger', 'Vui lòng chọn thời điểm gửi.');
    if (!Number.isInteger(days) || days < 0 || days > 365) return fail('days', 'Số ngày phải là số nguyên từ 0 đến 365.');
    if (['Người đại diện', 'Cả gia đình'].indexOf(p.recipient) === -1) return fail('recipient', 'Vui lòng chọn người nhận.');
    if (RULE_CHANNELS.indexOf(p.channel) === -1) return fail('channel', 'Vui lòng chọn kênh gửi.');
    if (p.backup && (p.backup === p.channel || p.backup === 'Zalo')) return fail('backup', 'Kênh dự phòng phải khác kênh chính và không dùng Zalo.');
    var text = String(p.content || '').trim(), tpl = null;
    if (p.channel === 'Zalo') {
      tpl = zaloTemplateIn(d, p.template);
      if (!tpl) return fail('template', 'Tin Zalo phải dùng mẫu đã được Zalo duyệt. Vui lòng chọn mẫu.');
      if (tpl.status !== 'Đã duyệt') return fail('template', 'Mẫu "' + tpl.name + '" chưa được Zalo duyệt nên chưa dùng được.');
      text = tpl.body;
    } else if (text.length < 10) return fail('content', 'Vui lòng nhập nội dung tin, ít nhất 10 ký tự.');
    if (p.channel === 'SMS' && text.length > 300) return fail('content', 'Tin SMS dài tối đa 300 ký tự, hiện có ' + text.length + '.');
    var bad = badVars(text, tr.vars);
    if (bad) return fail(tpl ? 'template' : 'content', (tpl ? 'Mẫu này' : 'Nội dung') + ' dùng thông tin ' + bad + ' không có ở "' + tr.label + '".');
    return { ok: true, rule: { name: name, trigger: p.trigger, days: days, recipient: p.recipient, channel: p.channel, backup: p.backup || '', template: tpl ? tpl.id : '', content: tpl ? '' : text, action: RULE_ACTIONS.indexOf(p.action) === -1 ? '' : p.action } };
  }
  // Xem trước khi lưu: có bao nhiêu trường hợp khớp hôm nay và tin mẫu
  function previewRule(p) {
    var d = ruleData(), r = readRule(d, p);
    if (!r.ok) return r;
    var hits = ruleHitsIn(d, Object.assign({ id: p.id || 'MOI' }, r.rule)), fresh = hits.filter(function (h) { return !h.sent; });
    return { ok: true, count: fresh.length, sample: fresh.length ? fresh[0].text : fillVars(ruleText(d, r.rule), { nguoi_nhan: 'Nguyễn Thị Lan', huong_linh: 'Nguyễn Văn An', o: 'BA-T1-P1-A02', ngay: getTodayVi(), le: 'Cầu siêu sáng Rằm', ma: 'ALS-DL-2026-101', so_tien: '500.000 ₫' }), names: fresh.slice(0, 5).map(function (h) { return h.vars.nguoi_nhan; }) };
  }
  function saveCustomRule(id, p) {
    return mutate(function (d) {
      var r = readRule(d, p), cur = id && d.customRules.find(function (x) { return x.id === id; });
      if (!r.ok) return r;
      if (id && !cur) return { ok: false, error: 'Không tìm thấy cảnh báo này.' };
      if (d.customRules.some(function (x) { return x !== cur && normText(x.name) === normText(r.rule.name); })) return { ok: false, field: 'name', error: 'Đã có cảnh báo trùng tên.' };
      if (cur) Object.assign(cur, r.rule, { enabled: Boolean(p.enabled) });
      else { cur = Object.assign({ id: uniqueCode(d.customRules, 'id', 'CB-', 10, 89), custom: true, enabled: Boolean(p.enabled), by: p.actor || '', at: fmtStamp(Date.now()) }, r.rule); d.customRules.unshift(cur); }
      addAudit(d, p.actor, id ? 'Sửa cảnh báo tự tạo' : 'Tạo cảnh báo', cur.id, cur.name + ' - ' + RULE_TRIGGERS[cur.trigger].label + ' - ' + cur.days + ' ngày - ' + cur.channel + ' - ' + (cur.enabled ? 'đang bật' : 'đang tắt'));
      return { ok: true, id: cur.id };
    });
  }
  function setCustomRule(id, act, actor) {
    return mutate(function (d) {
      var r = d.customRules.find(function (x) { return x.id === id; });
      if (!r) return { ok: false, error: 'Không tìm thấy cảnh báo này.' };
      if (act === 'delete') d.customRules = d.customRules.filter(function (x) { return x !== r; }); else r.enabled = act === 'on';
      addAudit(d, actor, act === 'delete' ? 'Xóa cảnh báo tự tạo' : (r.enabled ? 'Bật cảnh báo tự tạo' : 'Tắt cảnh báo tự tạo'), r.id, r.name);
      return { ok: true, name: r.name };
    });
  }
  // Gửi thử cho chính người đang thiết lập, không gửi cho gia đình
  function testRule(p, me) {
    return mutate(function (d) {
      var r = readRule(d, p);
      if (!r.ok) return r;
      var pv = previewRule(p);
      d.sendLogs.unshift({ id: uniqueCode(d.sendLogs, 'id', 'TB-', 1000, 8999), rule: 'test', to: (me.name || 'Người thiết lập') + ' (gửi thử)', phone: me.phone || '', channel: r.rule.channel, content: '[Gửi thử] ' + pv.sample, ref: 'GUI-THU', owner: '', profileId: '', time: fmtStamp(Date.now()), status: 'Đã gửi' });
      return { ok: true };
    });
  }
  function runRulesIn(d, only) {
    var out = { rules: 0, hits: 0, sent: 0, failed: 0, told: 0 };
    if (!isPlainObject(d.ruleRuns)) d.ruleRuns = {};
    d.customRules.forEach(function (r) {
      if (!r.enabled || (only && r.id !== only)) return;
      out.rules++;
      ruleHitsIn(d, r).forEach(function (h) {
        if (h.told) out.told++;
        if (h.sent) return;
        d.ruleRuns[h.key] = getTodayVi(); out.hits++;
        var p = { ref: h.key, content: h.text, action: r.action, freeText: r.channel !== 'Zalo' }, top = d.sendLogs[0];
        if (h.order) noticeOrder(d, r.id, h.order, p); else noticeProfile(d, r.id, h.profile, p);
        (top ? d.sendLogs.slice(0, d.sendLogs.indexOf(top)) : d.sendLogs).forEach(function (x) { if (x.status === 'Lỗi') out.failed++; else out.sent++; });
      });
    });
    return out;
  }
  function runCustomRules(actor, only) {
    return mutate(function (d) {
      var out = runRulesIn(d, only);
      if (!out.rules) return { ok: false, error: 'Không có cảnh báo tự tạo nào đang bật.' };
      if (!out.hits) return { ok: false, none: true, error: 'Chưa có trường hợp mới nào tới hạn gửi.' + (out.told ? ' ' + out.told + ' trường hợp đã được nhắc rồi nên không gửi lại.' : '') };
      addAudit(d, actor, 'Quét cảnh báo tự tạo', out.hits + ' trường hợp', out.sent + ' tin' + (out.failed ? ' - ' + out.failed + ' tin lỗi' : '') + (out.told ? ' - Bỏ qua ' + out.told + ' trường hợp đã nhắc' : ''));
      return Object.assign({ ok: true }, out);
    });
  }

  // ==================== THÔNG BÁO CHUNG ====================
  function broadcastTargets(d, audience) {
    var a = String(audience || 'all').split(':'), fams = buildFamilies(d), seen = {};
    var ok = function (f) {
      if (a[0] === 'tower') return f.active.some(function (p) { return String(p.slot).indexOf(a[1] + '-') === 0; });
      if (a[0] === 'session') return f.orders.some(function (o) { return o.session === audience.slice(8) && o.status !== 'Đã hủy'; });
      return a[0] === 'every' ? true : f.active.length > 0;
    };
    return fams.filter(ok).map(function (f) { return { to: f.name, phone: f.phone, owner: f.owners[0] || '', profileId: f.active[0] ? f.active[0].id : '', email: f.contact ? f.contact.email : '', profiles: f.active }; }).filter(function (x) { var k = phoneKey(x.phone) || x.to; if (seen[k]) return false; seen[k] = true; return true; });
  }
  function readBroadcast(d, p) {
    var fail = function (field, msg) { return { ok: false, field: field, error: msg }; }, title = String(p.title || '').trim(), text = String(p.content || '').trim(), tpl = null, at = 0;
    if (title.length < 3) return fail('title', 'Vui lòng nhập tiêu đề thông báo.');
    if (RULE_CHANNELS.indexOf(p.channel) === -1) return fail('channel', 'Vui lòng chọn kênh gửi.');
    if (p.channel === 'Zalo') {
      tpl = zaloTemplateIn(d, p.template);
      if (!tpl || !tpl.general) return fail('template', 'Tin Zalo phải dùng mẫu thông báo chung đã được Zalo duyệt.');
      if (tpl.status !== 'Đã duyệt') return fail('template', 'Mẫu "' + tpl.name + '" chưa được Zalo duyệt nên chưa dùng được.');
      text = tpl.body;
    } else if (text.length < 10) return fail('content', 'Vui lòng nhập nội dung, ít nhất 10 ký tự.');
    if (p.channel === 'SMS' && text.length > 300) return fail('content', 'Tin SMS dài tối đa 300 ký tự, hiện có ' + text.length + '.');
    if (badVars(text, ['nguoi_nhan'])) return fail(tpl ? 'template' : 'content', 'Thông báo chung chỉ dùng được thông tin {nguoi_nhan}.');
    if (p.sendAt) { at = new Date(p.sendAt).getTime(); if (!(at > Date.now())) return fail('sendAt', 'Giờ hẹn gửi phải sau thời điểm hiện tại.'); }
    var list = broadcastTargets(d, p.audience);
    if (!list.length) return fail('audience', 'Nhóm này chưa có gia đình nào để gửi.');
    return { ok: true, title: title, text: text, at: at, list: list };
  }
  function previewBroadcast(p) { var d = ruleData(), r = readBroadcast(d, p); return r.ok ? { ok: true, count: r.list.length, noPhone: r.list.filter(function (x) { return !phoneOk(x.phone); }).length, noEmail: r.list.filter(function (x) { return !x.email; }).length, sample: r.title + ': ' + fillVars(r.text, { nguoi_nhan: r.list[0].to }) } : r; }
  function sendBroadcast(p) {
    return mutate(function (d) {
      var r = readBroadcast(d, p), rule = alertRuleIn(d, 'general');
      if (!r.ok) return r;
      if (!rule.enabled && !p.urgent) return { ok: false, error: 'Mẫu "' + rule.name + '" đang tắt trong Thiết lập cảnh báo.' };
      var id = 'TBC-' + String(d.broadcasts.reduce(function (a, x) { return Math.max(a, Number(x.id.slice(4)) || 0); }, 0) + 1).padStart(2, '0'), out = { sent: 0, failed: 0, off: 0 };
      r.list.forEach(function (x) {
        var st = sendNotice(d, 'general', { to: x.to, phone: x.phone, owner: x.owner, profileId: x.profileId, ref: id, channel: p.channel, noEmail: p.channel === 'Email' && !x.email, urgent: Boolean(p.urgent), sendAfter: r.at, content: r.title + ': ' + fillVars(r.text, { nguoi_nhan: x.to }) });
        if (!st) out.off++; else if (st === 'Lỗi') out.failed++; else out.sent++;
      });
      d.broadcasts.unshift({ id: id, title: r.title, content: r.text, audience: p.audience || 'all', audienceText: p.audienceText || '', channel: p.channel, urgent: Boolean(p.urgent), sendAt: r.at ? fmtStamp(r.at) : '', at: fmtStamp(Date.now()), by: p.actor || '', count: r.list.length, failed: out.failed, off: out.off });
      addAudit(d, p.actor, r.at ? 'Hẹn gửi thông báo chung' : 'Gửi thông báo chung', id, r.title + ' - ' + r.list.length + ' gia đình - ' + p.channel + (p.urgent ? ' - Khẩn' : ''));
      return Object.assign({ ok: true, id: id, count: r.list.length }, out);
    });
  }
  function listBroadcasts() {
    var logs = listSendLogs();
    return clone(view('broadcasts')).map(function (b) { var x = logs.filter(function (l) { return l.ref === b.id; }); b.seen = x.filter(function (l) { return l.status === 'Đã xem'; }).length; b.waiting = x.filter(function (l) { return l.status === 'Chờ gửi'; }).length; b.error = x.filter(function (l) { return l.status === 'Lỗi'; }).length; return b; });
  }
  function cancelBroadcast(id, actor) {
    return mutate(function (d) {
      var b = d.broadcasts.find(function (x) { return x.id === id; }), wait = function (x) { return x.ref === id && x.status === 'Chờ gửi' && x.sendAfter > Date.now(); }, n = d.sendLogs.filter(wait).length;
      if (!b || b.cancelled || !n) return { ok: false, error: 'Thông báo này đã gửi nên không thu hồi được.' };
      d.sendLogs = d.sendLogs.filter(function (x) { return !wait(x); }); b.cancelled = fmtStamp(Date.now());
      addAudit(d, actor, 'Hủy thông báo hẹn giờ', id, b.title + ' - ' + n + ' tin chưa gửi');
      return { ok: true, count: n };
    });
  }

  // Việc hệ thống tự làm mỗi khi Web Admin mở: quét cảnh báo tự tạo và trả ô giữ chỗ quá hạn (nếu nhà chùa bật)
  // Ba loại nhắc có sẵn tự gửi khi tới số ngày đã đặt ở Thiết lập cảnh báo: khóa lễ chung và mốc nhập tay, giỗ và tuần thất, hợp đồng sắp hết hạn
  function runBuiltinReminders() {
    return mutate(function (d) {
      var today = parseViDate(getTodayVi()), DAY = 86400000, ev = scheduleLunarIn(d, true), out = { ok: true, lunar: ev.sent, memorial: 0, contract: 0 };
      var mr = alertRuleIn(d, 'memorial'), md = (mr.days || [1]).slice().sort(function (a, b) { return a - b; });
      if (mr.enabled) memorialRowsIn(d, md[md.length - 1]).forEach(function (x) {
        if (x.reply !== 'Chưa phản hồi') return;
        var p = d.profiles.find(function (y) { return y.id === x.profileId; }), n = md.find(function (k) { return x.daysLeft <= k; });
        if (toldSince(d, parseViDate(x.solar) - n * DAY, aboutMilestone(d, p, x), true)) return;
        out.memorial += noticeProfile(d, 'memorial', p, { ref: x.id, action: 'Đặt lễ', content: memorialText(x, p) });
      });
      var cr = alertRuleIn(d, 'contract-expiring'), cd = cr.days || [30, 7];
      d.contracts.forEach(function (c) {
        var due = parseViDate(c.due), step = Number(d.alertSteps[c.id]) || 0, logs = d.alertHistory[c.id] || [], last = logs[logs.length - 1];
        if (due === null || KEEPING_STATES.indexOf(c.state) === -1 || step > 1 || (due - today) / DAY > cd[step]) return;
        // Đang gia hạn, hoặc hôm nay đã liên hệ rồi thì chưa nhắc tiếp
        if (d.transactions.some(function (t) { return t.order === c.id + '-GH' && isTxOpen(t); }) || (last && !last.renewed && (last.result === 'Gia đình đồng ý gia hạn' || parseViDate(last.time) === today))) return;
        var p = d.profiles.find(function (y) { return !y.mergedInto && y.slot === c.slot; });
        if (!p) return;
        var told = toldSince(d, step ? Math.max(due - cd[1] * DAY, (last && parseViDate(last.time) || 0) + DAY) : due - cd[0] * DAY, aboutContract(c));
        if (!told) out.contract += noticeProfile(d, 'contract-expiring', p, { ref: c.id, content: contractText(c, step + 1) });
        d.alertSteps[c.id] = step + 1;
        if (!Array.isArray(d.alertHistory[c.id])) d.alertHistory[c.id] = [];
        d.alertHistory[c.id].push({ step: step + 1, actor: 'Hệ thống', time: fmtStamp(Date.now()), channel: 'Zalo', result: '', note: told ? 'Gia đình đã được nhắc trong đợt này, không gửi thêm' : 'Tự gửi khi tới ngày nhắc' });
      });
      out.sent = out.lunar + out.memorial + out.contract;
      if (out.sent) addAudit(d, 'Hệ thống', 'Tự gửi nhắc', out.sent + ' tin', 'Khóa lễ và mốc nhập tay ' + out.lunar + ' - Giỗ, tuần thất ' + out.memorial + ' - Hết hạn lưu giữ ' + out.contract);
      return out;
    });
  }
  function runDailyJobs() {
    var out = { released: [], rules: null, reminders: 0 };
    if (getOpsConfig().autoRelease) view('contracts').filter(function (c) { var h = getHoldInfo(c); return h && h.expired; }).map(function (c) { return c.id; }).forEach(function (id) {
      var pv = previewCancelHold(id);
      // Gia đình đã báo chuyển khoản thì để Thủ quỹ kiểm tra, không tự trả ô
      if (pv.ok && !pv.reported) { var r = cancelHold(id, { reason: 'Quá thời hạn giữ chỗ, chưa ghi nhận thanh toán', actor: 'Hệ thống' }); if (r.ok) out.released.push(r.slotCode); }
    });
    var rm = runBuiltinReminders(); if (rm.ok) out.reminders = rm.sent;
    if (view('customRules').some(function (r) { return r.enabled; })) { var r = runCustomRules('Hệ thống'); if (r.ok) out.rules = r; }
    return out;
  }

  // ==================== PHIẾU IN ====================
  var WORDS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  function readTriple(n, full) {
    var h = Math.floor(n / 100), t = Math.floor(n % 100 / 10), u = n % 10, s = [];
    if (h || full) s.push(WORDS[h] + ' trăm');
    if (t > 1) s.push(WORDS[t] + ' mươi'); else if (t === 1) s.push('mười'); else if (u && (h || full)) s.push('lẻ');
    if (u) s.push(t > 1 && u === 1 ? 'mốt' : (t && u === 5 ? 'lăm' : WORDS[u]));
    return s.join(' ');
  }
  function moneyWords(n) {
    n = Math.round(Number(n) || 0);
    if (!n) return 'Không đồng';
    var units = ['', ' nghìn', ' triệu', ' tỷ'], parts = [], i = 0;
    while (n > 0) { parts.unshift([n % 1000, i++]); n = Math.floor(n / 1000); }
    var s = parts.map(function (x, k) { return x[0] ? readTriple(x[0], k > 0) + units[x[1]] : ''; }).filter(Boolean).join(' ') + ' đồng';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // Số phiếu công đức cấp theo thứ tự ghi sổ (dòng cũ nằm cuối danh sách), cấp rồi thì giữ nguyên
  function stampMerits(list) {
    var changed = false, max = (list || []).reduce(function (a, m) { return Math.max(a, Number(String(m.no || '').split('-')[2]) || 0); }, 0);
    for (var i = (list || []).length - 1; i >= 0; i--) if (!list[i].no) { list[i].no = 'PCD-' + (String(list[i].date || '').slice(6, 10) || getTodayVi().slice(6)) + '-' + String(++max).padStart(4, '0'); changed = true; }
    return changed;
  }
  function escDoc(v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function docSheet(o) {
    var cfg = getSiteConfig(), t = getTodayVi().split('/');
    return '<div style="font-family:Arial,sans-serif;color:#1D1613;background:#fff;max-width:760px;margin:0 auto;font-size:13px;line-height:1.55">' +
      '<div style="display:flex;justify-content:space-between;gap:16px;border-bottom:2px solid #1D1613;padding-bottom:10px"><div><strong style="font-size:14px">' + escDoc(cfg.name) + '</strong><br>' + escDoc(cfg.address) + '<br>Điện thoại: ' + escDoc(cfg.hotline) + '</div><div style="text-align:right;white-space:nowrap">Số: <strong>' + escDoc(o.no) + '</strong><br>Ngày: ' + escDoc(o.date || getTodayVi()) + '</div></div>' +
      '<h2 style="text-align:center;font-size:19px;font-weight:bold;margin:18px 0 14px">' + escDoc(o.title) + '</h2>' +
      '<table style="width:100%;border-collapse:collapse">' + o.rows.filter(function (r) { return r && r[1] !== '' && r[1] !== undefined; }).map(function (r) { return '<tr style="border-bottom:1px solid #EAE2D6"><th style="text-align:left;font-weight:600;padding:7px 12px 7px 0;width:190px;vertical-align:top">' + escDoc(r[0]) + '</th><td style="padding:7px 0">' + (r[2] ? '<strong>' + escDoc(r[1]) + '</strong>' : escDoc(r[1])) + '</td></tr>'; }).join('') + '</table>' +
      (o.text || []).map(function (x) { return '<p style="margin:12px 0 0">' + escDoc(x) + '</p>'; }).join('') +
      '<p style="text-align:right;margin:18px 0 6px">Ngày ' + t[0] + ' tháng ' + t[1] + ' năm ' + t[2] + '</p>' +
      '<div style="display:flex;justify-content:space-around;gap:20px;text-align:center;padding-bottom:80px">' + o.signs.map(function (x) { return '<div><strong>' + escDoc(x) + '</strong><br>(Ký, ghi rõ họ tên)</div>'; }).join('') + '</div></div>';
  }
  function docDeposit(contractId) {
    var c = view('contracts').find(function (x) { return x.id === contractId; });
    if (!c) return null;
    var p = view('profiles').find(function (x) { return !x.mergedInto && (x.id === c.profileId || x.slot === c.slot); }) || {}, e = view('relicLedger').find(function (x) { return x.kind === 'Nhận vào' && x.contractId === c.id; });
    return { title: 'Giấy ký gửi tro cốt ' + c.id, html: docSheet({ no: e ? e.no : c.id, date: e ? e.date : '', title: 'GIẤY KÝ GỬI TRO CỐT', signs: ['Người gửi', 'Người nhận của nhà chùa', 'Đại diện nhà chùa'], rows: [
      ['Hương linh', c.soul, 1], ['Ngày mất', p.solar ? p.solar + (p.lunar ? ' (' + p.lunar + ')' : '') : ''], ['Vị trí ô', c.slot, 1], ['Người gửi (đại diện)', c.rep + (p.relation ? ' (' + p.relation + ')' : '')], ['Số điện thoại', p.phone], ['Hợp đồng', c.id], ['Gói lưu giữ', c.pkg], ['Hạn lưu giữ', c.due === '-' ? 'Không thời hạn' : c.due],
      ['Thời điểm nhận', e ? e.time + ' ngày ' + e.date : 'Chưa ghi sổ nhận tro cốt'], ['Người giao', e ? e.person + (e.relation ? ' (' + e.relation + ')' : '') : ''], ['Tình trạng hũ cốt', e ? e.condition : ''], ['Đồ gửi kèm', e ? e.items : '']
    ], text: ['Nhà chùa nhận lưu giữ tro cốt nêu trên và thông báo cho gia đình trước khi hết hạn.' + (c.due === '-' ? '' : ' ' + overdueTerms(c)), 'Khi nhận lại tro cốt, người đại diện mang theo giấy này và giấy tờ tùy thân để đối chiếu.'] }) };
  }
  function docReceipt(txId) {
    var t = view('transactions').find(function (x) { return x.id === txId; });
    if (!t || !(Number(t.actual) > 0)) return null;
    var o = view('orders').find(function (x) { return x.code === t.order; }), c = o ? null : view('contracts').find(function (x) { return x.id === String(t.order).replace(/-GH$/, ''); }), gap = txGap(t);
    return { title: 'Biên nhận thu tiền ' + t.id, html: docSheet({ no: 'BN-' + t.id, date: t.date, title: 'BIÊN NHẬN THU TIỀN', signs: ['Người nộp tiền', 'Người thu tiền'], rows: [
      ['Người nộp', o ? o.donor : (c ? c.rep : 'Chưa xác định')], ['Hương linh', o ? o.soul : (c ? c.soul : '')], ['Nội dung thu', o ? (o.serviceType && o.serviceType !== o.session ? o.serviceType + ' - ' : '') + o.session + ' (' + o.date + ')' : (c ? (/-GH$/.test(t.order) ? 'Gia hạn lưu giữ' + (t.renewTerm ? ' ' + t.renewTerm : '') : 'Phí lưu giữ') + ' ô ' + c.slot : 'Khoản chưa khớp đơn')], ['Mã đơn, hợp đồng', t.order], ['Hình thức', t.method],
      ['Số tiền đã nhận', fmtMoney(t.actual), 1], ['Bằng chữ', moneyWords(t.actual)], ['Còn phải nộp', gap > 0 ? fmtMoney(gap) : '']
    ], text: ['Biên nhận nội bộ của nhà chùa, không thay thế hóa đơn.'] }) };
  }
  function docMerit(no) {
    var m = clone(view('meritLedger')); stampMerits(m); m = m.find(function (x) { return x.no === no; });
    if (!m) return null;
    return { title: 'Phiếu công đức ' + m.no, html: docSheet({ no: m.no, date: m.date, title: 'PHIẾU CÔNG ĐỨC', signs: ['Tín chủ', 'Đại diện nhà chùa'], rows: [['Tín chủ', m.donor, 1], ['Hồi hướng hương linh', m.soul], ['Hạng mục', m.cat], ['Số tiền', fmtMoney(m.amount), 1], ['Bằng chữ', moneyWords(m.amount)], ['Mã giao dịch', m.tx || '']],
      text: ['Nhà chùa ghi nhận tấm lòng của tín chủ và hồi hướng công đức đến hương linh cùng gia quyến.'] }) };
  }
  function docRelic(no) {
    var e = view('relicLedger').find(function (x) { return x.no === no; });
    if (!e) return null;
    var out = e.kind === 'Trả ra' || e.kind === TEMP_OUT, move = e.kind === 'Chuyển ô' || e.kind === TO_COMMON || e.kind === WATER;
    var docTitle = { 'Chuyển ô': 'BIÊN BẢN CHUYỂN Ô TRO CỐT', 'Trả ra': 'BIÊN BẢN TRẢ TRO CỐT' };
    docTitle[TEMP_IN] = 'BIÊN NHẬN TẠM GỬI TRO CỐT'; docTitle[TEMP_OUT] = 'BIÊN BẢN TRẢ TRO CỐT TẠM GỬI'; docTitle[TO_COMMON] = 'BIÊN BẢN CHUYỂN KHU THỜ CHUNG'; docTitle[WATER] = 'BIÊN BẢN LỄ THỦY TÁNG';
    return { title: 'Biên bản ' + e.no, html: docSheet({ no: e.no, date: e.date, title: docTitle[e.kind] || 'BIÊN BẢN NHẬN TRO CỐT', signs: move ? (e.kind === 'Chuyển ô' ? ['Người thực hiện', 'Đại diện nhà chùa'] : ['Người thực hiện', 'Người chứng kiến', 'Trụ trì']) : [out ? 'Người nhận lại' : 'Người giao', 'Người thực hiện', 'Đại diện nhà chùa'], rows: [
      ['Hương linh', e.soul, 1], [move ? (e.kind === 'Chuyển ô' ? 'Ô cũ → ô mới' : 'Vị trí') : 'Vị trí ô', e.slot, 1], ['Hợp đồng', e.contractId], ['Thời điểm', (e.time ? e.time + ' ngày ' : '') + e.date], [out ? 'Người nhận lại' : (move ? 'Người đại diện' : 'Người giao'), e.person + (e.relation ? ' (' + e.relation + ')' : '')], ['Số điện thoại', e.phone], ['Giấy tờ tùy thân', e.idChecked ? 'Đã đối chiếu' : ''], ['Tình trạng hũ cốt', e.condition], ['Đồ kèm theo', e.items], ['Người thực hiện', e.staff], ['Ghi chú', e.note]
    ] }) };
  }
  function getPrintDoc(kind, id) { return ({ deposit: docDeposit, receipt: docReceipt, merit: docMerit, relic: docRelic }[kind] || function () { return null; })(id); }
  // Khung xem phiếu cho Mini App và cổng gia đình. Phiếu nằm trong iframe nên bản in chỉ có đúng phiếu.
  function openPrintDoc(kind, id) {
    var doc = getPrintDoc(kind, id);
    if (!doc) return { ok: false, error: 'Không tìm thấy phiếu này.' };
    var box = document.createElement('div'), back = document.activeElement;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', doc.title);
    box.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(29,22,19,.6);display:flex;align-items:center;justify-content:center;padding:12px';
    box.innerHTML = '<div style="background:#fff;border-radius:16px;width:100%;max-width:820px;height:90vh;display:flex;flex-direction:column;overflow:hidden"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid #EAE2D6;font-size:13px"><strong style="min-width:0">' + escDoc(doc.title) + '</strong><span style="display:flex;gap:8px;flex-shrink:0"><button type="button" data-doc-print style="padding:7px 12px;border-radius:9px;background:#FA9C14;color:#1D1613;font-weight:700">In hoặc lưu PDF</button><button type="button" data-doc-close aria-label="Đóng" style="width:32px;border-radius:9px;background:#F4EEE4;font-weight:700">&times;</button></span></div><iframe title="' + escDoc(doc.title) + '" style="flex:1;border:0;width:100%"></iframe></div>';
    document.body.appendChild(box);
    var frame = box.querySelector('iframe');
    frame.srcdoc = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>' + escDoc(doc.title) + '</title><style>@page{margin:14mm}body{margin:0;padding:18px}@media print{body{padding:0}}</style></head><body>' + doc.html + '</body></html>';
    var close = function () { box.remove(); document.removeEventListener('keydown', onKey); if (back && back.focus) back.focus(); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('[data-doc-close]')) close();
      else if (e.target.closest('[data-doc-print]')) { frame.contentWindow.focus(); frame.contentWindow.print(); }
    });
    box.querySelector('[data-doc-print]').focus();
    return { ok: true };
  }

  global.ALSStore = {
    KEY: KEY,
    listServices: listServices,
    getService: getService,
    serviceFits: serviceFits,
    serviceHasTray: serviceHasTray,
    servicePricing: servicePricing,
    quoteService: quoteService,
    fillServiceSelect: fillServiceSelect,
    fillPricingSelect: fillPricingSelect,
    checkSessionFor: checkSessionFor,
    orderHasTray: orderHasTray,
    canSelfChange: canSelfChange,
    saveService: saveService,
    setServiceEnabled: setServiceEnabled,
    getOpsConfig: getOpsConfig,
    saveOpsConfig: saveOpsConfig,
    listMemorialCalendar: listMemorialCalendar,
    familyMilestones: familyMilestones,
    remindMilestones: remindMilestones,
    listFamilies: listFamilies,
    getFamily: getFamily,
    familyKeyOfProfile: familyKeyOfProfile,
    familyHistory: familyHistory,
    saveFamilyContact: saveFamilyContact,
    addFamilyNote: addFamilyNote,
    listFamilyDebts: listFamilyDebts,
    remindDebt: remindDebt,
    listRelicPending: listRelicPending,
    needRelicEntry: needRelicEntry,
    addRelicEntry: addRelicEntry,
    openStocktake: openStocktake,
    setStocktakeRow: setStocktakeRow,
    matchRestStocktake: matchRestStocktake,
    closeStocktake: closeStocktake,
    resolveStocktakeRow: resolveStocktakeRow,
    listStocktakeGaps: listStocktakeGaps,
    slotPrefix: slotPrefix,
    previewRule: previewRule,
    saveCustomRule: saveCustomRule,
    setCustomRule: setCustomRule,
    testRule: testRule,
    runCustomRules: runCustomRules,
    previewBroadcast: previewBroadcast,
    sendBroadcast: sendBroadcast,
    listBroadcasts: listBroadcasts,
    cancelBroadcast: cancelBroadcast,
    runDailyJobs: runDailyJobs,
    getPrintDoc: getPrintDoc,
    openPrintDoc: openPrintDoc,
    moneyWords: moneyWords,
    PRICING_MODES: PRICING_MODES,
    SERVICE_FITS: SERVICE_FITS,
    TRAY_RULES: TRAY_RULES,
    CONTACT_KINDS: CONTACT_KINDS,
    RELIC_KINDS: RELIC_KINDS,
    CHECK_RESULTS: CHECK_RESULTS,
    RULE_TRIGGERS: RULE_TRIGGERS,
    RULE_VARS: RULE_VARS,
    RULE_ACTIONS: RULE_ACTIONS,
    RULE_CHANNELS: RULE_CHANNELS,
    getAlertRule: getAlertRule,
    updateAlertRule: updateAlertRule,
    setQuietHours: setQuietHours,
    listSendLogs: listSendLogs,
    retryNotice: retryNotice,
    dropQueuedNotices: dropQueuedNotices,
    logContractReminder: logContractReminder,
    scheduleLunarReminders: scheduleLunarReminders,
    getNotifyPrefs: getNotifyPrefs,
    saveNotifyPrefs: saveNotifyPrefs,
    listFamilyNotices: listFamilyNotices,
    markNoticesSeen: markNoticesSeen,
    setLunarReply: setLunarReply,
    createFamilyRequest: createFamilyRequest,
    resolveFamilyRequest: resolveFamilyRequest,
    isRequestOpen: isRequestOpen,
    getCard: getCard,
    reissueCard: reissueCard,
    getFamilyMembers: getFamilyMembers,
    inviteMember: inviteMember,
    setProfileParent: setProfileParent,
    setProfileSpouse: setProfileSpouse,
    selectProfile: selectProfile,
    setMemberStatus: setMemberStatus,
    orderSouls: orderSouls,
    parseSouls: parseSouls,
    sessionTotals: sessionTotals,
    listSoOrders: listSoOrders,
    markSoPrinted: markSoPrinted,
    createSession: createSession,
    updateSession: updateSession,
    cancelSession: cancelSession,
    settleRefund: settleRefund,
    settleOrderMoney: settleOrderMoney,
    REFUND_WAYS: REFUND_WAYS,
    approveReturn: approveReturn,
    completeSession: completeSession,
    getOpenException: getOpenException,
    requestAnviException: requestAnviException,
    decideAnviException: decideAnviException,
    afterTaskDone: afterTaskDone,
    reportTaskIssue: reportTaskIssue,
    listCareOverdue: listCareOverdue,
    listInternalAccounts: listInternalAccounts,
    activeStaff: activeStaff,
    createInternalAccount: createInternalAccount,
    setAccountLocked: setAccountLocked,
    resetAccountPassword: resetAccountPassword,
    checkImportRows: checkImportRows,
    importPaperProfiles: importPaperProfiles,
    demoFamilyAccount: demoFamilyAccount,
    getAuthError: getAuthError,
    REQUEST_KINDS: REQUEST_KINDS,
    MOVING: MOVING,
    MOVE_SLOT: MOVE_SLOT,
    ADD_SOUL: ADD_SOUL,
    MOVE_LEAVE: MOVE_LEAVE,
    DATA_REQUEST: DATA_REQUEST,
    MOVE_SLOT_REASONS: MOVE_SLOT_REASONS,
    staffMoveStep: staffMoveStep,
    familyMoveStep: familyMoveStep,
    getMoveFee: getMoveFee,
    releaseMovedSlots: releaseMovedSlots,
    CONSENTS: CONSENTS,
    getConsents: getConsents,
    saveConsents: saveConsents,
    PHONE_BACKUP: PHONE_BACKUP,
    CAMERA_MAKEUPS: CAMERA_MAKEUPS,
    getCameraIncident: getCameraIncident,
    cameraState: cameraState,
    reportCameraIncident: reportCameraIncident,
    updateCameraIncident: updateCameraIncident,
    EXCEPTION_REASONS: EXCEPTION_REASONS,
    EXCEPTION_LABEL: EXCEPTION_LABEL,
    ISSUE_KINDS: ISSUE_KINDS,
    RESCAN_TYPE: RESCAN_TYPE,
    INTERNAL_ROLES: INTERNAL_ROLES,
    SO_READY: SO_READY,
    FAMILY_CHANNELS: FAMILY_CHANNELS,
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
    profileSouls: profileSouls,
    normDeathDate: normDeathDate,
    checkDeathDate: checkDeathDate,
    canAddSecondSoul: canAddSecondSoul,
    addSecondSoul: addSecondSoul,
    listPackages: listPackages,
    fillPackages: fillPackages,
    slotTypeOf: slotTypeOf,
    readContact2: readContact2,
    docsGap: docsGap,
    askDocsException: askDocsException,
    decideDocsException: decideDocsException,
    isTempKept: isTempKept,
    tempKeepInfo: tempKeepInfo,
    receiveTemp: receiveTemp,
    returnTemp: returnTemp,
    overdueInfo: overdueInfo,
    overdueTerms: overdueTerms,
    COMMON_STATE: COMMON,
    commonInfo: commonInfo,
    listCommon: listCommon,
    moveToCommon: moveToCommon,
    closeCommon: closeCommon,
    cancelMyOrder: cancelMyOrder,
    reportPayment: reportPayment,
    askConfirm: askConfirm,
    openPayBox: openPayBox,
    payDoneText: payDoneText,
    dharmaText: dharmaText,
    mountConsent: mountConsent,
    resetConsent: resetConsent,
    openNotice: openNotice,
    dataRequestDeadline: dataRequestDeadline,
    codePrefix: codePrefix,
    newCode: function (kind) { var k = { HD: ['contracts', 'id'], DL: ['orders', 'code'], GD: ['transactions', 'id'], HL: ['profiles', 'id'], NV: ['tasks', 'id'] }[kind]; return uniqueCode(view(k[0]).concat(kind === 'DL' ? view('miniOrders') : []), k[1], /^(HD|DL)$/.test(kind) ? codePrefix(kind) : kind + '-', { HL: 10, NV: 10, GD: 900 }[kind] || 1, 800); },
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
    setHeir: setHeir, transferToHeir: transferToHeir, createViewLink: createViewLink, getViewLink: getViewLink,
    addDays: addDays, planMoveBatch: planMoveBatch, createMoveBatch: createMoveBatch, approveMoveBatch: approveMoveBatch,
    moveBatchItem: moveBatchItem, setBatchItem: setBatchItem, cancelMoveBatch: cancelMoveBatch,
    startMoveDemo: startMoveDemo, listMoveBatches: listMoveBatches, getMoveNoticeDays: getMoveNoticeDays,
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
    PLATFORM_ROLE: PLATFORM_ROLE, getPlatform: getPlatform, addTemple: addTemple, setTempleActive: setTempleActive, setTemplePlan: setTemplePlan, canSplitSoul: canSplitSoul, splitDoubleSoul: splitDoubleSoul, setProfileFormerSpouse: setProfileFormerSpouse, setPlanModule: setPlanModule, setTempleModule: setTempleModule, setTempleMessaging: setTempleMessaging, reviewTemplate: reviewTemplate,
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
    listTowers: listTowers,
    saveTower: saveTower,
    setTowerClosed: setTowerClosed,
    removeTower: removeTower,
    MAINTENANCE: MAINTENANCE,
    getSiteConfig: getSiteConfig,
    hasSiteDraft: hasSiteDraft,
    safeLink: safeLink,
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
    listMyHolds: listMyHolds,
    reportHoldPaid: reportHoldPaid,
    openHoldPay: openHoldPay,
    getRelicProcess: buildRelicProcess,
    getRelicProcessSteps: getRelicProcessSteps,
    sharesSoul: sharesSoul,
    phoneKey: phoneKey,
    mergeProfiles: mergeProfiles,
    previewMergeProfiles: previewMergeProfiles
  };
})(window);