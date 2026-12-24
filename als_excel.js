/* Đọc và ghi tệp Excel (.xlsx) và CSV ngay trong trình duyệt, không cần thư viện ngoài.
   Chỉ làm đúng phần dự án cần: đọc trang tính đầu tiên, ghi một trang tính có dòng tiêu đề in đậm. */
(function (global) {
  'use strict';
  var MAX_FILE = 5 * 1024 * 1024, MAX_PART = 30 * 1024 * 1024;

  // ==================== ZIP ====================
  var CRC = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  // Ghi zip dạng không nén: tệp lớn hơn một chút nhưng Excel mở bình thường
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], pos = 0;
    var rec = function (fields) {
      var len = fields.reduce(function (a, f) { return a + f[0]; }, 0), b = new Uint8Array(len), v = new DataView(b.buffer), at = 0;
      fields.forEach(function (f) { if (f[0] === 2) v.setUint16(at, f[1], true); else v.setUint32(at, f[1], true); at += f[0]; });
      return b;
    };
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var common = [[2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0x21], [4, crc], [4, data.length], [4, data.length], [2, name.length], [2, 0]];
      parts.push(rec([[4, 0x04034b50]].concat(common)), name, data);
      dir.push(rec([[4, 0x02014b50], [2, 20]].concat(common, [[2, 0], [2, 0], [2, 0], [4, 0], [4, pos]])), name);
      pos += 30 + name.length + data.length;
    });
    var size = dir.reduce(function (a, x) { return a + x.length; }, 0);
    return parts.concat(dir, [rec([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, pos], [2, 0]])]);
  }

  function inflate(bytes) {
    if (!global.DecompressionStream) return Promise.reject(new Error('Trình duyệt này chưa đọc được tệp Excel. Hãy lưu tệp sang dạng CSV rồi thử lại.'));
    var reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), out = [], total = 0;
    return (function next() {
      return reader.read().then(function (r) {
        if (r.done) return new Blob(out).text();
        total += r.value.length;
        if (total > MAX_PART) { reader.cancel(); throw new Error('Tệp quá lớn sau khi giải nén.'); }
        out.push(r.value);
        return next();
      });
    })();
  }
  function unzip(buf) {
    var v = new DataView(buf), end = -1, files = {};
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break; }
    if (end < 0) throw new Error('Tệp không phải định dạng Excel .xlsx.');
    var n = v.getUint16(end + 10, true), p = v.getUint32(end + 16, true), dec = new TextDecoder();
    for (var k = 0; k < n; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new Error('Tệp Excel bị lỗi.');
      var nl = v.getUint16(p + 28, true), name = dec.decode(new Uint8Array(buf, p + 46, nl));
      files[name] = { method: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return function (name) {
      var f = files[name];
      if (!f) return Promise.resolve('');
      var data = new Uint8Array(buf, f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), f.size);
      return f.method === 0 ? Promise.resolve(new TextDecoder().decode(data)) : inflate(data);
    };
  }

  // ==================== ĐỌC ====================
  function xml(text) { return new DOMParser().parseFromString(text, 'application/xml'); }
  function tags(node, name) { return Array.prototype.slice.call(node.getElementsByTagNameNS('*', name)); }
  function colIndex(ref) { var n = 0; String(ref).replace(/[^A-Z]/g, '').split('').forEach(function (c) { n = n * 26 + c.charCodeAt(0) - 64; }); return n - 1; }
  function textOf(node) { return tags(node, 't').filter(function (t) { return t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''); }

  function readXlsx(buf) {
    var get = unzip(buf);
    return Promise.all([get('xl/workbook.xml'), get('xl/_rels/workbook.xml.rels'), get('xl/sharedStrings.xml')]).then(function (r) {
      var sheet = r[0] && tags(xml(r[0]), 'sheet')[0];
      if (!sheet) throw new Error('Tệp Excel không có trang tính nào.');
      var rid = sheet.getAttribute('r:id') || sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      var rel = tags(xml(r[1]), 'Relationship').find(function (x) { return x.getAttribute('Id') === rid; });
      var path = rel ? rel.getAttribute('Target') : 'worksheets/sheet1.xml';
      path = path.charAt(0) === '/' ? path.slice(1) : 'xl/' + path;
      var shared = r[2] ? tags(xml(r[2]), 'si').map(textOf) : [];
      return get(path).then(function (s) {
        return tags(xml(s), 'row').map(function (row) {
          var out = [];
          tags(row, 'c').forEach(function (c, i) {
            var type = c.getAttribute('t'), v = tags(c, 'v')[0], val = v ? v.textContent : '';
            if (type === 's') val = shared[Number(val)] || '';
            else if (type === 'inlineStr') val = textOf(c);
            else if (val !== '' && type !== 'str' && type !== 'b' && type !== 'e') val = Number(val);
            out[c.getAttribute('r') ? colIndex(c.getAttribute('r')) : i] = val;
          });
          for (var k = 0; k < out.length; k++) if (out[k] === undefined) out[k] = '';
          return out;
        });
      });
    });
  }

  function readCsv(text) {
    text = text.replace(/^\uFEFF/, '');
    var first = text.split(/\r?\n/)[0], sep = first.split(';').length > first.split(',').length ? ';' : (first.indexOf('\t') !== -1 ? '\t' : ',');
    var rows = [], row = [], cell = '', quoted = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
      else if (c === '"') quoted = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // Trả về Promise danh sách dòng, mỗi dòng là một mảng ô
  function read(file) {
    if (!file) return Promise.reject(new Error('Vui lòng chọn tệp.'));
    if (file.size > MAX_FILE) return Promise.reject(new Error('Tệp lớn hơn 5 MB. Vui lòng chia nhỏ tệp.'));
    if (/\.csv$/i.test(file.name)) return file.text().then(readCsv);
    if (/\.xlsx$/i.test(file.name)) return file.arrayBuffer().then(readXlsx);
    return Promise.reject(new Error('Chỉ nhận tệp .xlsx hoặc .csv.'));
  }

  // Ngày kiểu số của Excel (vd: 45337) thành dd/mm/yyyy
  function toDateText(v) {
    if (typeof v !== 'number' || v < 1 || v > 80000) return String(v === undefined || v === null ? '' : v).trim();
    var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000);
    return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear();
  }

  // ==================== GHI ====================
  function esc(v) { return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function colName(i) { var s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; }
  // rows[0..headRows-1] là phần tiêu đề, in đậm. Số giữ kiểu số để cộng được trong Excel.
  function build(sheetName, rows, headRows) {
    var width = [];
    var body = rows.map(function (row, r) {
      return '<row r="' + (r + 1) + '">' + row.map(function (v, c) {
        if (v === undefined || v === null || v === '') return '';
        var bold = r < (headRows || 1);
        if (r >= (headRows || 1) - 1) width[c] = Math.min(60, Math.max(width[c] || 10, String(v).length + 3));
        var at = ' r="' + colName(c) + (r + 1) + '"';
        return typeof v === 'number' && isFinite(v) ? '<c' + at + ' s="' + (bold ? 1 : 2) + '"><v>' + v + '</v></c>' : '<c' + at + ' s="' + (bold ? 1 : 0) + '" t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    var cols = []; for (var i = 0; i < width.length; i++) cols.push('<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (width[i] || 10) + '" customWidth="1"/>');
    var H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    var name = esc(String(sheetName).replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31));
    return new Blob(zip([
      { name: '[Content_Types].xml', text: H + '<Types xmlns="' + P + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { name: '_rels/.rels', text: H + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: H + '<workbook xmlns="' + M + '" xmlns:r="' + R + '"><sheets><sheet name="' + name + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', text: H + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="rId1" Type="' + R + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + R + '/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', text: H + '<styleSheet xmlns="' + M + '"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>' },
      { name: 'xl/worksheets/sheet1.xml', text: H + '<worksheet xmlns="' + M + '">' + (cols.length ? '<cols>' + cols.join('') + '</cols>' : '') + '<sheetData>' + body + '</sheetData></worksheet>' }
    ]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function download(blob, fileName) {
    var a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  global.ALSExcel = { read: read, build: build, download: download, toDateText: toDateText };
})(window);
