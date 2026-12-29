/* =============================================================================
   ALSMoves - phần giao diện dùng chung cho Mini App và cổng gia đình:
   yêu cầu đổi ô trong chùa, chuyển khỏi chùa và các bước gia đình cần xác nhận.
   Dữ liệu và quy tắc nằm ở als_store.js.
   ============================================================================= */
(function (global) {
  'use strict';
  var S = global.ALSStore, SLOT = S.MOVE_SLOT, LEAVE = S.MOVE_LEAVE;
  var LABEL = 'block text-[11px] font-semibold text-wood-900 mb-1';
  var INPUT = 'w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9CC] focus:bg-white focus:border-gold-500 focus:outline-none text-xs';
  var BTN = 'px-3 py-2 rounded-lg text-[11px] font-bold ';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return Number(n || 0).toLocaleString('vi-VN') + ' ₫'; }
  function dateVi(v) { var m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(v || ''); }
  function field(id, label, html) { return '<div><label for="' + id + '" class="' + LABEL + '">' + label + '</label>' + html + '</div>'; }
  function input(id, attrs) { return '<input id="' + id + '" class="' + INPUT + '" ' + (attrs || 'type="text"') + ' />'; }
  function select(id, list) { return '<select id="' + id + '" class="' + INPUT + '">' + list.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x || 'Chọn lý do') + '</option>'; }).join('') + '</select>'; }

  function formHtml(kind) {
    if (kind === SLOT) return '<p class="p-2.5 rounded-xl bg-gold-50 border border-gold-400/50 leading-relaxed">Ban Tri khách sẽ gọi xác nhận, chọn ô và báo phí nếu có. Gia đình đồng ý rồi mới chuyển. Ô hiện tại được giữ cho tới khi an vị xong ở ô mới.</p>' +
      field('mvReason', 'Lý do đổi ô *', select('mvReason', [''].concat(S.MOVE_SLOT_REASONS))) +
      field('mvWish', 'Mã ô mong muốn (không bắt buộc)', input('mvWish', 'type="text" list="mvWishList" autocomplete="off" autocapitalize="characters" placeholder="Gõ để tìm ô trống"') + '<datalist id="mvWishList"></datalist>') +
      field('mvNote', 'Ghi chú', '<textarea id="mvNote" rows="2" maxlength="300" class="' + INPUT + ' resize-none" placeholder="VD: Mẹ tôi lớn tuổi, muốn ô ở tầng thấp"></textarea>');
    return '<p class="p-2.5 rounded-xl bg-gold-50 border border-gold-400/50 leading-relaxed">Dùng khi gia đình đổi sang chùa khác hoặc đưa về quê, về nhà. Khi đến nhận, người nhận mang CCCD bản gốc và Thẻ An Vị. Ô được giữ cho tới khi bàn giao xong.</p>' +
      field('mvDest', 'Nơi chuyển tới *', input('mvDest', 'type="text" maxlength="120" placeholder="VD: Chùa tại Bến Tre"')) +
      field('mvDate', 'Ngày dự kiến *', input('mvDate', 'type="date"')) +
      '<div class="grid grid-cols-2 gap-2">' + field('mvReceiver', 'Người đến nhận *', input('mvReceiver', 'type="text" maxlength="60"')) + field('mvReceiverRel', 'Quan hệ *', input('mvReceiverRel', 'type="text" maxlength="40" placeholder="VD: Con trai"')) + '</div>' +
      field('mvReceiverPhone', 'Số điện thoại người nhận *', input('mvReceiverPhone', 'type="tel" inputmode="tel"')) +
      field('mvReason', 'Lý do *', input('mvReason', 'type="text" maxlength="200" placeholder="VD: Gia đình chuyển về quê"')) +
      '<label class="flex items-start gap-2 cursor-pointer"><input id="mvAgreed" type="checkbox" class="mt-0.5 accent-[#DB7400]" /><span>Các thành viên trong gia đình đã thống nhất việc chuyển đi *</span></label>';
  }

  // Mở hộp thoại gửi yêu cầu. o: { host, kind, profile, sess, source, onDone(kết quả) }
  function open(o) {
    var box = document.createElement('div'), back = document.activeElement, host = o.host || document.body, fixed = host === document.body;
    box.className = (fixed ? 'fixed items-center p-4' : 'absolute items-end p-2') + ' inset-0 z-50 bg-wood-950/60 backdrop-blur-[2px] flex justify-center';
    box.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="mvTitle" class="bg-white rounded-2xl shadow-2xl border border-[#EAE2D6] w-full ' + (fixed ? 'max-w-md max-h-[90vh]' : 'max-h-[88%]') + ' flex flex-col overflow-hidden">' +
      '<div class="px-4 py-3 border-b border-[#EAE2D6] flex items-center justify-between gap-2"><div class="min-w-0"><h3 id="mvTitle" class="text-sm font-extrabold text-wood-900">' + esc(o.kind) + '</h3><p class="text-[11px] text-wood-700">' + esc(o.profile.name + ' - Ô ' + o.profile.slot) + '</p></div>' +
      '<button type="button" data-mv-close aria-label="Đóng" class="w-9 h-9 rounded-lg bg-wood-50 text-wood-700 text-sm font-bold shrink-0">&times;</button></div>' +
      '<form novalidate class="p-4 space-y-3 text-xs text-wood-900 overflow-y-auto">' + formHtml(o.kind) +
      '<p id="mvFormErr" role="alert" class="text-[11px] font-semibold text-rose-700 empty:hidden"></p><button type="submit" class="w-full py-2.5 rounded-xl bg-wood-900 hover:bg-wood-800 text-gold-400 font-bold">Gửi yêu cầu</button></form></div>';
    host.appendChild(box);
    var get = function (id) { return box.querySelector('#' + id); }, val = function (id) { var n = get(id); return n ? n.value.trim() : ''; };
    var close = function () { box.remove(); document.removeEventListener('keydown', onKey); if (back && back.focus) back.focus(); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-mv-close]')) close(); });
    if (get('mvWish')) {
      var fill = function () {
        var q = val('mvWish').toUpperCase();
        get('mvWishList').innerHTML = S.listSlots(S.get('slotGroups'), S.get('slots')).filter(function (x) { return x.state === 'Trống' && x.code.indexOf(q) !== -1; }).slice(0, 50).map(function (x) { return '<option value="' + esc(x.code) + '">' + esc(x.type) + '</option>'; }).join('');
      };
      get('mvWish').addEventListener('input', fill); fill();
    }
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var agreed = get('mvAgreed');
      var r = S.createFamilyRequest({ kind: o.kind, sess: o.sess, profileId: o.profile.id, note: val('mvNote'), source: o.source, move: {
        reason: val('mvReason'), wishSlot: val('mvWish'), dest: val('mvDest'), date: val('mvDate'), receiver: val('mvReceiver'), receiverRel: val('mvReceiverRel'), receiverPhone: val('mvReceiverPhone'), agreed: Boolean(agreed && agreed.checked)
      } });
      get('mvFormErr').textContent = r.ok ? '' : r.error;
      if (!r.ok) { var bad = r.field && get(r.field); if (bad) bad.focus(); return; }
      close(); o.onDone(r);
    });
    box.querySelector('select,input').focus();
  }

  // Nội dung chi tiết của một yêu cầu đổi ô / chuyển khỏi chùa
  function detailHtml(r) {
    var m = r.move, p = r.proposal, rows = [];
    if (!m) return '';
    if (r.kind === SLOT) { rows.push(['Lý do', m.reason]); if (m.wishSlot) rows.push(['Ô mong muốn', m.wishSlot]); }
    else rows.push(['Nơi chuyển tới', m.dest], ['Ngày dự kiến', dateVi(m.date)], ['Người nhận', m.receiver + ' (' + m.receiverRel + ') - ' + m.receiverPhone], ['Lý do', m.reason]);
    if (p) rows.push(['Ô nhà chùa đề nghị', p.slot], ['Phí đổi ô', p.fee ? money(p.fee) : 'Không thu phí']);
    if (p && p.note) rows.push(['Nhà chùa nhắn', p.note]);
    if (r.pauseReason) rows.push(['Lý do tạm dừng', r.pauseReason]);
    return '<dl class="grid gap-1 text-[11px]">' + rows.map(function (x) { return '<div class="flex gap-2"><dt class="text-wood-700 shrink-0">' + x[0] + ':</dt><dd class="font-semibold text-wood-900 min-w-0 break-words">' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  // Việc gia đình cần làm ở bước hiện tại. Thành viên chỉ xem, không có nút.
  function familyHtml(r, isRep) {
    if (!r.move) return '';
    var html = detailHtml(r), btn = function (act, label, look) { return '<button type="button" data-mv-act="' + act + '" data-mv-code="' + esc(r.code) + '" class="' + BTN + look + '">' + label + '</button>'; };
    var main = 'bg-gold-500 hover:bg-gold-600 text-wood-950', soft = 'bg-white border border-[#E2D9CC] text-wood-900';
    if (r.status === 'Chờ gia đình xác nhận') html += isRep ? '<div class="flex flex-wrap gap-2 pt-1">' + btn('accept', 'Đồng ý ô ' + esc(r.proposal.slot), main) + btn('decline', 'Xin chọn ô khác', soft) + '</div>' : '<p class="text-[11px] text-wood-700">Chờ Người đại diện xác nhận.</p>';
    if (r.status === 'Chờ thu phí') {
      var t = S.getMoveFee(r), b = S.get('siteConfig');
      html += '<p class="text-[11px] p-2 rounded-lg bg-white border border-[#EAE2D6]">' + esc(b.bankName) + ' - <strong>' + esc(b.bankAccount) + '</strong> - ' + esc(b.bankHolder) + '<br>Nội dung: <strong>' + esc(r.feeOrder) + '</strong> - Còn phải nộp: <strong>' + money(t.left) + '</strong></p>';
      html += t.reported ? '<p class="text-[11px] text-wood-700">Đã báo chuyển khoản, chờ Thủ quỹ đối soát.</p>' : (isRep ? btn('paid', 'Tôi đã chuyển khoản', main) : '');
    }
    if (r.status === 'Chờ chuyển ô') html += '<p class="text-[11px] text-wood-700">Đã đủ điều kiện. Nhà chùa sẽ hẹn ngày chuyển sang ô mới.</p>';
    return html;
  }
  // Gắn một lần vào danh sách yêu cầu. done(kết quả, thông báo)
  function bind(node, getSess, done) {
    node.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mv-act]');
      if (!b) return;
      var act = b.getAttribute('data-mv-act');
      var r = S.familyMoveStep(b.getAttribute('data-mv-code'), act, getSess());
      done(r, r.ok ? { accept: 'Đã xác nhận ô mới.', decline: 'Đã báo nhà chùa chọn ô khác.', paid: 'Đã báo chuyển khoản. Chờ Thủ quỹ đối soát.' }[act] : r.error);
    });
  }

  // ---------- Gửi thêm người thân vào ô đôi ----------
  function addSoulHtml(p, o) {
    if (!o.canEdit || !S.canAddSecondSoul(p.slot)) return '';
    var waiting = S.get('familyRequests').some(function (r) { return r.kind === S.ADD_SOUL && r.slot === p.slot && S.isRequestOpen(r); });
    if (waiting) return '<p class="text-[11px] p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">Đã gửi yêu cầu thêm người vào ô đôi. Nhà chùa sẽ liên hệ đối chiếu giấy tờ.</p>';
    var f = function (name, label, attrs) { return '<label class="block ' + LABEL + '">' + label + '<input name="' + name + '" class="' + INPUT + ' mt-1 font-normal" ' + attrs + ' /></label>'; };
    return '<details data-add-soul-box class="rounded-xl bg-gold-50 border border-gold-400/50 px-3 py-2.5"><summary class="cursor-pointer text-xs font-bold text-gold-700">Ô đôi còn một chỗ - gửi thêm người thân</summary>' +
      '<form data-add-soul="' + esc(p.id) + '" novalidate class="mt-2 space-y-2">' +
      f('name', 'Thế danh *', 'type="text" maxlength="60"') + f('dharma', 'Pháp danh', 'type="text" maxlength="40"') +
      '<div class="grid grid-cols-2 gap-2">' + f('solar', 'Ngày mất (Dương)', 'type="date"') + f('lunar', 'Hoặc ngày giỗ (Âm)', 'type="text" placeholder="VD: 02/03 ÂL"') + '</div>' +
      '<p class="text-[11px] text-wood-700">Không thu thêm phí lưu giữ, hạn hợp đồng giữ nguyên.</p>' +
      '<p data-add-soul-err role="alert" class="hidden text-[11px] font-semibold text-rose-700"></p>' +
      '<button type="submit" class="' + BTN + 'w-full bg-gold-500 hover:bg-gold-600 text-wood-950">Gửi yêu cầu cho nhà chùa</button></form></details>';
  }

  // ---------- Sơ đồ gia đình: cha mẹ ở trên, con ở dưới; bấm vào ai thì cả trang hiện thông tin người đó ----------
  var LINE = '#E3B866';
  var TREE_CSS = '.als-tree-scroll{overflow-x:auto;padding:3px 0}.als-tree-row{display:flex;align-items:flex-start;width:max-content;margin:0 auto}' +
    '.als-branch{position:relative;display:flex;flex-direction:column;align-items:center;padding:0 5px}' +
    '.als-tree-kids>.als-branch{padding-top:18px}' +
    '.als-tree-kids>.als-branch::before{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:' + LINE + '}' +
    '.als-tree-kids>.als-branch::after{content:"";position:absolute;top:0;left:calc(50% - 1px);width:2px;height:18px;background:' + LINE + '}' +
    '.als-tree-kids>.als-branch:first-child::before{left:50%}.als-tree-kids>.als-branch:last-child::before{right:50%}.als-tree-kids>.als-branch:only-child::before{display:none}' +
    '.als-tree-couple{display:flex;align-items:center}.als-tree-pair{width:16px;height:2px;background:' + LINE + '}' +
    '.als-tree-former{width:16px;border-top:2px dashed ' + LINE + '}' +
    '.als-tree-line{width:2px;height:16px;background:' + LINE + '}' +
    '.als-tree-card{display:block;width:142px;min-height:58px;text-align:center;border:2px solid #EAE2D6;border-radius:14px;background:#fff;padding:8px 6px}' +
    '.als-tree-card:hover{border-color:#FFB733}.als-tree-card[aria-pressed="true"]{border-color:#DB7400;background:#FFF8EC;box-shadow:0 0 0 3px rgba(250,156,20,.18)}';

  function familyTree(box, list, o) {
    var byId = {}, kids = {}, roots = [], seen = {};
    list.forEach(function (p) { byId[p.id] = p; });
    var partner = function (p) { var x = p.spouseId && byId[p.spouseId]; return x && x.spouseId === p.id ? x : null; };
    var hasParent = function (p) { return Boolean(p.parentId && byId[p.parentId]); };
    list.forEach(function (p) {
      if (hasParent(p)) (kids[p.parentId] = kids[p.parentId] || []).push(p);
      // Người có vợ / chồng đã nằm dưới cha mẹ thì đứng cạnh người đó, không làm gốc riêng
      else if (!(partner(p) && hasParent(partner(p))) && !besideSomeone(p)) roots.push(p);
    });
    // Vợ / chồng trước không có chỗ riêng trong cây thì đứng cạnh người đã ghi, nối bằng nét đứt
    function besideSomeone(p) { return !hasParent(p) && !partner(p) && !kids[p.id] && list.some(function (x) { return x.formerSpouseId === p.id; }); }
    var picked = byId[o.mainId] || list[0], many = list.length > 1;
    if (!document.getElementById('alsTreeCss')) {
      var css = document.createElement('style');
      css.id = 'alsTreeCss'; css.textContent = TREE_CSS;
      document.head.appendChild(css);
    }
    if (!box.alsTree) {
      box.alsTree = {};
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-tree-pick]');
        if (b) box.alsTree.o.onSelect(b.getAttribute('data-tree-pick'));
      });
      box.addEventListener('submit', function (e) {
        var form = e.target.closest('[data-add-soul]');
        if (!form) return;
        e.preventDefault();
        var v = function (n) { return form.elements[n].value; }, cur = box.alsTree.o;
        var r = S.createFamilyRequest({ kind: S.ADD_SOUL, sess: cur.sess(), profileId: form.getAttribute('data-add-soul'), source: cur.source, soul: { name: v('name'), dharma: v('dharma'), solar: v('solar'), lunar: v('lunar') } });
        if (!r.ok) { var err = form.querySelector('[data-add-soul-err]'); err.textContent = r.error; err.classList.remove('hidden'); return; }
        cur.onSent(r);
      });
      box.addEventListener('change', function (e) {
        var id = e.target.getAttribute && e.target.getAttribute('data-parent-of');
        if (id) box.alsTree.o.onParent(id, e.target.value);
        var former = e.target.getAttribute && e.target.getAttribute('data-former-of');
        if (former) box.alsTree.o.onFormer(former, e.target.value);
        var mate = e.target.getAttribute && e.target.getAttribute('data-spouse-of');
        if (mate) box.alsTree.o.onSpouse(mate, e.target.value);
      });
    }
    box.alsTree.o = o;
    if (!picked) { box.innerHTML = ''; return; }

    function card(p) {
      var on = p.id === picked.id, c = S.getProfileContract(p), state = c ? c.state : '';
      var warn = state === 'Sắp hết hạn' || state === 'Quá hạn';
      return '<button type="button" data-tree-pick="' + esc(p.id) + '" aria-pressed="' + on + '" class="als-tree-card">' +
        '<span class="block text-xs font-bold text-wood-900">' + esc(p.name) + '</span>' +
        (S.dharmaText(p.dharma) ? '<span class="block text-[11px] text-wood-700">' + esc(S.dharmaText(p.dharma)) + '</span>' : '') +
        (warn ? '<span class="block text-[11px] font-bold text-rose-700">' + esc(state) + '</span>' : '') +
        (p.formerSpouseId && byId[p.formerSpouseId] ? '<span class="block text-[11px] text-wood-700">Vợ/chồng trước: ' + esc(byId[p.formerSpouseId].name) + '</span>' : '') +
        (on ? '<span class="block text-[11px] font-bold text-gold-700">Đang xem</span>' : '') +
      '</button>';
    }
    // Một nhánh: một người (kèm vợ / chồng nếu có) và các con bên dưới
    function node(p) {
      if (seen[p.id]) return '';
      seen[p.id] = true;
      var mate = partner(p);
      if (mate && seen[mate.id]) mate = null;
      if (mate) seen[mate.id] = true;
      var below = (kids[p.id] || []).concat(mate ? kids[mate.id] || [] : []).map(node).filter(Boolean);
      return '<div class="als-branch">' +
        couple(p, mate) +
        (below.length ? '<div class="als-tree-line"></div><div class="als-tree-row als-tree-kids">' + below.join('') + '</div>' : '') + '</div>';
    }
    function couple(p, mate) {
      var before = [p, mate].map(function (x) { var y = x && byId[x.formerSpouseId]; if (!y || seen[y.id] || !besideSomeone(y)) return ''; seen[y.id] = true; return card(y) + '<span class="als-tree-former" title="Vợ chồng trước"></span>'; }).join('');
      var now = mate ? card(p) + '<span class="als-tree-pair" title="Vợ chồng"></span>' + card(mate) : card(p);
      return before || mate ? '<div class="als-tree-couple">' + before + now + '</div>' : now;
    }
    var tree = roots.map(node).join('') + list.map(node).join('');

    var pickOther = function (attr, label, current) {
      return '<label class="mt-1.5 flex flex-wrap items-center gap-2">' + label + '<select ' + attr + '="' + esc(picked.id) + '" class="px-2 py-1 rounded-lg bg-white border border-[#E2D9CC] text-[11px]"><option value="">Không chọn</option>' +
        list.filter(function (x) { return x.id !== picked.id; }).map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === current ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>';
    };
    var choose = many && o.canEdit ? '<details class="text-[11px] text-wood-700"><summary class="cursor-pointer font-semibold text-gold-700">Sửa quan hệ của ' + esc(picked.name) + '</summary>' +
      pickOther('data-parent-of', 'Là con của', picked.parentId) + pickOther('data-spouse-of', 'Vợ / chồng là', picked.spouseId) + (o.onFormer ? pickOther('data-former-of', 'Vợ / chồng trước là', picked.formerSpouseId) : '') +
      '<p class="mt-1.5">Anh chị em: chọn cùng một người ở "Là con của".</p></details>' : '';

    box.innerHTML = (many ? '<section class="warm-card p-4 space-y-3" aria-label="Sơ đồ gia đình">' +
        '<div><h2 class="text-sm font-extrabold text-wood-900">Gia đình của bạn</h2><p class="text-[11px] text-wood-700">Bấm vào một người để xem thông tin. Đường ngang nối vợ chồng (nét đứt là vợ chồng trước), đường dọc nối cha mẹ với con.</p></div>' +
        '<div class="als-tree-scroll"><div class="als-tree-row">' + tree + '</div></div>' + choose + '</section>' : '') +
      addSoulHtml(picked, o) + o.body(picked, S.getRelicProcess(picked));
  }

  // Thẻ Người kế thừa, dùng chung cho Mini App và web gia đình
  function heirCard(box, sess, main, done) {
    var h = (main && main.heir) || null, can = Boolean(sess) && !sess.pendingVerify && sess.role === 'Người đại diện' && Boolean(main);
    if (!can) { box.innerHTML = '<p class="text-wood-700">Khi hồ sơ đã được liên kết, Người đại diện khai người kế thừa tại đây.</p>'; return; }
    var v = function (k) { return 'value="' + esc(h ? h[k] : '') + '"'; };
    box.innerHTML = '<p class="text-wood-700 leading-relaxed">Người kế thừa <strong>chưa xem được gì</strong> cho tới khi nhà chùa duyệt chuyển quyền. Khi đó tài khoản của bạn sẽ khóa.</p>' +
      (h ? '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200"><p class="font-bold text-wood-900">' + esc(h.name) + ' - ' + esc(h.rel) + '</p><p class="text-wood-700 tabular-nums">' + esc(h.phone) + (h.email ? ' - ' + esc(h.email) : '') + '. Khai ngày ' + esc(h.at) + '</p></div>' : '') +
      '<details' + (h ? '' : ' open') + '><summary class="cursor-pointer font-bold text-gold-700">' + (h ? 'Đổi người kế thừa' : 'Khai người kế thừa') + '</summary><form novalidate data-heir-form class="pt-2 space-y-2">' +
        '<div class="grid grid-cols-2 gap-2">' + field('hrName', 'Họ và tên *', input('hrName', 'type="text" maxlength="60" ' + v('name'))) + field('hrRel', 'Quan hệ với bạn *', input('hrRel', 'type="text" maxlength="40" ' + v('rel'))) +
        field('hrPhone', 'Số điện thoại *', input('hrPhone', 'type="tel" ' + v('phone'))) + field('hrEmail', 'Email để nhận thông báo *', input('hrEmail', 'type="email" ' + v('email'))) + '</div>' +
        '<p data-heir-err role="alert" class="font-semibold text-rose-700 empty:hidden"></p><button type="submit" class="' + BTN + 'bg-wood-900 text-gold-400">Lưu người kế thừa</button></form></details>' +
      (h && h.email ? '<button type="button" data-heir-mail class="' + BTN + 'w-full bg-white text-wood-900 border border-[#E2D9CC]">Xem thư đã gửi tới ' + esc(h.email) + '</button>' : '') +
      (h ? '<button type="button" data-heir-ask class="' + BTN + 'w-full bg-gold-50 text-gold-700 border border-gold-400/60">Đề nghị chuyển quyền cho ' + esc(h.name) + '</button>' : '');
    box.querySelector('[data-heir-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      var val = function (id) { return box.querySelector('#' + id).value; };
      var r = S.setHeir(sess, { name: val('hrName'), rel: val('hrRel'), phone: val('hrPhone'), email: val('hrEmail') });
      if (!r.ok) { box.querySelector('[data-heir-err]').textContent = r.error; return; }
      done('Đã lưu người kế thừa.');
    });
    var seeMail = box.querySelector('[data-heir-mail]');
    if (seeMail) seeMail.addEventListener('click', function () {
      var m = S.get('outbox').find(function (x) { return x.to === h.email && x.kind === 'khai'; });
      S.askConfirm({ title: m ? m.subject : 'Chưa có thư', text: m ? 'Gửi tới ' + m.to + ' lúc ' + m.at + '. ' + m.body + ' (Bản mô phỏng, không gửi thư thật.)' : 'Hãy bấm Lưu người kế thừa để gửi lại thư.', ok: 'Đóng', onOk: function () { return ''; } });
    });
    var ask = box.querySelector('[data-heir-ask]');
    if (ask) ask.addEventListener('click', function () {
      S.askConfirm({ title: 'Đề nghị chuyển quyền', text: 'Nhà chùa sẽ gọi xác nhận. Sau khi duyệt, ' + h.name + ' quản lý toàn bộ hồ sơ và tài khoản của bạn bị khóa.', reason: 'Lý do *', ok: 'Gửi đề nghị', onOk: function (why) {
        var r = S.createFamilyRequest({ kind: 'Đổi chủ hồ sơ', sess: sess, profileId: main.id, note: why });
        if (!r.ok) return r.error;
        done('Đã gửi đề nghị chuyển quyền.');
        return '';
      } });
    });
  }

  // Nút "Link xem lễ" trên đơn đã được xác nhận
  function viewLinkButton(order) {
    return ['Đã xác nhận', 'Đang chuẩn bị', 'Đang làm lễ'].indexOf(order.status) === -1 ? '' : '<button type="button" data-view-link="' + esc(order.code) + '" class="' + BTN + 'bg-white border border-gold-400/60 text-gold-700">Gửi link xem lễ cho người thân</button>';
  }
  global.document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-view-link]');
    if (!b) return;
    var r = S.createViewLink(S.getSession(), b.getAttribute('data-view-link'));
    if (!r.ok) { S.askConfirm({ title: 'Chưa tạo được link', text: r.error, ok: 'Đã hiểu', onOk: function () { return ''; } }); return; }
    var url = new URL('xem_le.html?m=' + r.token, global.location.href).href;
    S.askConfirm({ title: 'Link xem lễ', text: r.session + ', ngày ' + r.date + '. Người thân mở link là xem được, không cần đăng nhập. Link hết hạn sau ngày lễ. ' + url, ok: 'Sao chép link', onOk: function () {
      if (global.navigator.clipboard) global.navigator.clipboard.writeText(url);
      return '';
    } });
  });

  global.ALSMoves = { heirCard: heirCard, viewLinkButton: viewLinkButton, open: open, detailHtml: detailHtml, familyHtml: familyHtml, bind: bind, familyTree: familyTree };
})(window);
