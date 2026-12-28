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

  global.ALSMoves = { open: open, detailHtml: detailHtml, familyHtml: familyHtml, bind: bind };
})(window);
