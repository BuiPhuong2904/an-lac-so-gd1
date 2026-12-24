/* =============================================================================
   ALSMedia - ảnh minh họa dùng chung cho wireframes An Lạc Số
   Ảnh nằm trong thư mục images/. Thiếu ảnh nào thì chỗ đó tự trở về biểu tượng cũ.
   Khi làm thật: thay thumb() bằng ảnh nhân viên chụp, camera() bằng luồng hình thật.
   ============================================================================= */
(function (global) {
  'use strict';
  var DIR = 'images/';
  var BY_TASK = { 'Lễ an vị': 'thap-cot', 'Mâm lễ': 'mam-chay', 'Chuẩn bị mâm lễ': 'mam-chay', 'Chăm sóc định kỳ': 'hoa-cung' };
  var BY_ICON = { 'flame': 'nen-cung', 'calendar-days': 'tung-kinh', 'flower-2': 'huong', 'utensils': 'mam-chay', 'sprout': 'hoa-cung', 'heart-handshake': 'tung-kinh', 'book-open': 'tung-kinh', 'lamp': 'nen-cung' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(name, alt, cls) {
    return '<img src="' + DIR + name + '.jpg" alt="' + esc(alt) + '" loading="lazy" onerror="this.remove()" class="' + (cls || 'absolute inset-0 w-full h-full object-cover') + '" />';
  }
  function taskImage(type) { return BY_TASK[type] || 'hoa-cung'; }
  // Ảnh thu nhỏ của một dòng nhật ký ảnh; bấm để phóng to
  function thumb(log, cls) {
    return '<button type="button" data-photo-zoom data-title="' + esc(log.note) + '" data-meta="' + esc('Ô ' + log.slot + ' · ' + log.time + ' · NV: ' + log.staff) + '" aria-label="' + esc('Phóng to ảnh: ' + log.note) + '" class="relative shrink-0 overflow-hidden rounded-xl bg-wood-100 text-wood-700 border border-[#EAE2D6] flex items-center justify-center ' + (cls || 'w-16 h-16') + '">' +
      '<i data-lucide="image" class="w-5 h-5"></i>' + img(taskImage(log.type), log.note) + '</button>';
  }
  function service(icon, name, cls) {
    return '<span class="relative shrink-0 overflow-hidden rounded-xl bg-gold-50 border border-gold-400/50 text-gold-700 flex items-center justify-center ' + (cls || 'w-14 h-14') + '"><i data-lucide="' + esc(icon) + '" class="w-5 h-5"></i>' + img(BY_ICON[icon] || 'nen-cung', name) + '</span>';
  }
  function cameraName(cam) { return /chánh điện/i.test(cam.zone + ' ' + cam.name) ? 'chanh-dien' : (/từ bi/i.test(cam.zone + ' ' + cam.name) ? 'thap-ngoai' : 'thap-cot'); }
  function camera(cam) {
    var d = new Date(), two = function (n) { return (n < 10 ? '0' : '') + n; };
    return img(cameraName(cam), 'Hình minh họa ' + cam.name) + '<span class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30"></span>' +
      '<span class="absolute bottom-2 left-2.5 right-2.5 flex justify-between gap-2 text-[10px] text-white tabular-nums"><span class="truncate font-semibold">' + esc(cam.name) + '</span><span class="shrink-0">' + two(d.getHours()) + ':' + two(d.getMinutes()) + ' · Hình minh họa</span></span>';
  }

  var lastFocus = null;
  function closeZoom() {
    var box = document.getElementById('alsPhotoZoom');
    if (!box) return;
    box.remove();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-photo-zoom]'), pic = b && b.querySelector('img');
    if (!pic) return;
    closeZoom(); lastFocus = b;
    var box = document.createElement('div');
    box.id = 'alsPhotoZoom';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', b.getAttribute('data-title') || 'Ảnh');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(29,22,19,.82);display:flex;align-items:center;justify-content:center;padding:16px';
    box.innerHTML = '<figure style="margin:0;max-width:760px;width:100%;background:#fff;border-radius:16px;overflow:hidden">' +
      '<img src="' + esc(pic.getAttribute('src')) + '" alt="' + esc(pic.alt) + '" style="display:block;width:100%;max-height:70vh;object-fit:cover" />' +
      '<figcaption style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:12px;color:#54423B"><span><strong style="display:block;font-size:14px;color:#2B211D">' + esc(b.getAttribute('data-title')) + '</strong>' + esc(b.getAttribute('data-meta')) + (b.hasAttribute('data-real') ? '' : ' · Ảnh minh họa') + '</span>' +
      '<button type="button" style="flex-shrink:0;padding:8px 14px;border-radius:10px;background:#2B211D;color:#FFB733;font-weight:700">Đóng</button></figcaption></figure>';
    box.addEventListener('click', function (ev) { if (ev.target === box || ev.target.closest('button')) closeZoom(); });
    document.body.appendChild(box);
    box.querySelector('button').focus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.getElementById('alsPhotoZoom')) { e.stopImmediatePropagation(); closeZoom(); }
  }, true);

  // ==================== ẢNH NHÀ CHÙA TỰ TẢI LÊN ====================
  // Tệp ảnh nằm trong IndexedDB của trình duyệt; dữ liệu chung chỉ giữ mã 'img:...'.
  // Khi làm thật: saveFile() gửi ảnh lên máy chủ, load() trả về đường dẫn ảnh trên máy chủ.
  var SITE_IMAGES = {
    logo: DIR + 'vp-pagoda-logo.png', hero: DIR + 'chua.jpg',
    ben0: DIR + 'huong.jpg', ben1: DIR + 'tung-kinh.jpg', ben2: DIR + 'hoa-cung.jpg',
    pkg0: DIR + 'thap-cot.jpg', pkg1: DIR + 'hoa-sen.jpg', pkg2: DIR + 'thap-ngoai.jpg'
  };
  var dbPromise = null, urls = {};
  function openDb() {
    if (!dbPromise) {
      dbPromise = new Promise(function (ok, fail) {
        var rq = global.indexedDB.open('ALS_MEDIA', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('images'); };
        rq.onsuccess = function () { ok(rq.result); };
        rq.onerror = function () { fail(rq.error); };
      });
      dbPromise.catch(function () { dbPromise = null; });
    }
    return dbPromise;
  }
  function withStore(mode, fn) {
    return openDb().then(function (db) {
      return new Promise(function (ok, fail) {
        var tx = db.transaction('images', mode), rq = fn(tx.objectStore('images'));
        tx.oncomplete = function () { ok(rq && rq.result); };
        tx.onerror = tx.onabort = function () { fail(tx.error); };
      });
    });
  }
  // Thu nhỏ rồi lưu. keepAlpha: giữ nền trong suốt (logo)
  function saveFile(file, maxSide, keepAlpha) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.reject(new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP.'));
    if (file.size > 10 * 1024 * 1024) return Promise.reject(new Error('Ảnh lớn hơn 10 MB, vui lòng chọn ảnh nhẹ hơn.'));
    return new Promise(function (ok, fail) {
      var src = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(src); fail(new Error('Không đọc được ảnh này. Tệp có thể đã hỏng.')); };
      im.onload = function () {
        var k = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        var g = c.getContext('2d');
        if (!keepAlpha) { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height); }
        g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(src);
        c.toBlob(function (b) { b ? ok(b) : fail(new Error('Không xử lý được ảnh này.')); }, keepAlpha ? 'image/png' : 'image/jpeg', 0.82);
      };
      im.src = src;
    }).then(function (blob) {
      var ref = 'img:' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      return withStore('readwrite', function (st) { return st.put(blob, ref); }).then(function () { return ref; }, function () {
        throw new Error('Trình duyệt này không cho lưu ảnh (có thể đang ở chế độ ẩn danh hoặc hết chỗ).');
      });
    });
  }
  // Trả về đường dẫn hiển thị, hoặc '' khi máy này không có tệp ảnh đó
  function load(ref) {
    if (!/^img:/.test(ref || '')) return Promise.resolve('');
    if (!urls[ref]) {
      urls[ref] = withStore('readonly', function (st) { return st.get(ref); }).then(function (b) { return b ? URL.createObjectURL(b) : ''; }, function () { return ''; });
      urls[ref].then(function (u) { if (!u) delete urls[ref]; });
    }
    return urls[ref];
  }
  // Gắn ảnh vào thẻ <img>: có ảnh tải lên thì dùng, không thì về ảnh mặc định; không có cả hai thì ẩn
  function show(node, ref, def) {
    var want = ref || def || '';
    if (node.getAttribute('data-want') === want) return;
    node.setAttribute('data-want', want);
    var put = function (u) {
      node.hidden = !u;
      if (u) node.src = u;
      // Máy không có tệp ảnh thì bỏ luôn khung, không để ô trống
      else if (node.parentNode.hasAttribute('data-photo-zoom')) node.parentNode.style.display = 'none';
    };
    if (!ref) { put(def); return; }
    load(ref).then(function (u) { if (node.getAttribute('data-want') === want) put(u || def); });
  }
  function hydrate(root) {
    root.querySelectorAll('img[data-media]').forEach(function (n) { show(n, n.getAttribute('data-media'), n.getAttribute('data-def')); });
  }
  // Dọn ảnh không còn nơi nào dùng. Ảnh mới tải trong 1 giờ được giữ, phòng khi tab khác đang soạn dở.
  function prune(used) {
    return withStore('readwrite', function (st) {
      var rq = st.getAllKeys();
      rq.onsuccess = function () {
        rq.result.forEach(function (k) {
          if (used.indexOf(k) === -1 && Date.now() - Number(String(k).slice(4).split('-')[0]) > 3600000) st.delete(k);
        });
      };
      return rq;
    }).catch(function () { /* không dọn được thì để lần sau */ });
  }

  // Logo dùng chung cho mọi trang, đổi theo Nội dung trang chủ đã đăng
  var logoNodes = null;
  function applyLogo(ref) {
    if (!logoNodes) logoNodes = Array.prototype.slice.call(document.querySelectorAll('img[src$="vp-pagoda-logo.png"]'));
    logoNodes.forEach(function (n) { n.style.objectFit = 'contain'; show(n, ref, SITE_IMAGES.logo); });
    var icon = document.querySelector('link[rel="icon"]');
    load(ref).then(function (u) { if (icon) icon.href = u || SITE_IMAGES.logo; });
  }
  function syncLogo() { if (global.ALSStore) applyLogo(ALSStore.getSiteConfig().images.logo); }
  document.addEventListener('DOMContentLoaded', syncLogo);
  global.addEventListener('storage', syncLogo);

  global.ALSMedia = { img: img, thumb: thumb, service: service, camera: camera, taskImage: taskImage, SITE_IMAGES: SITE_IMAGES, saveFile: saveFile, load: load, show: show, hydrate: hydrate, prune: prune, applyLogo: applyLogo };
})(window);
