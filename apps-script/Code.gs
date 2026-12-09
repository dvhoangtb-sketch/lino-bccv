/**
 * BCCV Lino — nhận báo cáo từ ứng dụng máy tính và ghi vào Google Sheet "Tổng hợp BCCV".
 * Cách cài: xem README.md (mục "Nối với Google Sheet").
 * Gửi lại báo cáo cùng ngày, cùng nhân viên thì bản cũ được thay bằng bản mới (không bị đếm trùng).
 */
const SHEET_ID = '1nBulQAPnpOLGR7K5_DZag8hpK9RQkrDbm8jc6OkOVNY';
const PLATS = ['Facebook', 'TikTok', 'YouTube', 'Instagram', 'Zalo OA'];

function doGet() {
  return json_({ ok: true, app: 'BCCV Lino' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const staff = String(d.staff || '').trim();
    if (!staff) return json_({ ok: false, error: 'Thiếu tên nhân viên' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) return json_({ ok: false, error: 'Ngày báo cáo không hợp lệ' });

    lock.waitLock(20000);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const tz = ss.getSpreadsheetTimeZone();
    const day = Utilities.parseDate(d.date, tz, 'yyyy-MM-dd');
    const bc = ss.getSheetByName('Báo cáo');
    const tp = ss.getSheetByName('Tái phí');
    const tt = ss.getSheetByName('Tương tác');

    // Xoá bản đã gửi trước đó của cùng nhân viên, cùng ngày
    let replaced = removeOld_(bc, 2, 3, d.date, staff, tz);
    removeOld_(tp, 1, 2, d.date, staff, tz);
    removeOld_(tt, 1, 2, d.date, staff, tz);

    const v = d.video || {}, p = d.posts || {}, s = d.sched || null;
    append_(bc, [[
      new Date(), day, staff, n_(v.test), n_(v.chua), n_(v.xong),
      ...PLATS.map(k => n_(p[k])),
      s ? n_(s.n) : '', s ? (s.p || '') : '',
      s && s.until ? Utilities.parseDate(s.until, tz, 'yyyy-MM-dd') : '',
      String(d.text || '')
    ]]);

    const hv = (d.hv || []).filter(h => h && String(h.name || '').trim());
    if (hv.length) append_(tp, hv.map(h => [day, staff, t_(h.name), t_(h.yr), n_(h.b), n_(h.tot), t_(h.st), t_(h.goi), t_(h.note)]));

    const kh = (d.kh || []).filter(k => k && String(k.who || '').trim());
    if (kh.length) append_(tt, kh.map(k => [day, staff, t_(k.who), t_(k.rel), t_(k.kid), (k.acts || []).join(', '), t_(k.res), t_(k.note)]));

    return json_({ ok: true, replaced: replaced > 0 });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function removeOld_(sh, dateCol, staffCol, dateStr, staff, tz) {
  const last = lastRow_(sh);
  if (last < 2) return 0;
  const width = Math.max(dateCol, staffCol);
  const rows = sh.getRange(2, 1, last - 1, width).getValues();
  const key = staff.toLowerCase();
  let removed = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    const dv = rows[i][dateCol - 1];
    const ds = (dv && typeof dv.getTime === 'function') ? Utilities.formatDate(dv, tz, 'yyyy-MM-dd') : String(dv).trim();
    if (ds === dateStr && String(rows[i][staffCol - 1]).trim().toLowerCase() === key) {
      sh.deleteRow(i + 2);
      removed++;
    }
  }
  return removed;
}

// Dòng cuối có dữ liệu ở cột A (không tính cột công thức tự tràn)
function lastRow_(sh) {
  const vals = sh.getRange('A:A').getValues();
  for (let i = vals.length - 1; i >= 0; i--) if (vals[i][0] !== '') return i + 1;
  return 1;
}

function append_(sh, rows) {
  const start = lastRow_(sh) + 1;
  const need = start + rows.length - 1 - sh.getMaxRows();
  if (need > 0) sh.insertRowsAfter(sh.getMaxRows(), need + 200);
  sh.getRange(start, 1, rows.length, rows[0].length).setValues(rows);
}

function n_(x) {
  if (x === '' || x === null || x === undefined) return '';
  const v = Number(x);
  return isNaN(v) ? '' : v;
}

// Giữ chữ là chữ (tránh "2017" thành số hay "1/2" thành ngày)
function t_(x) {
  const s = String(x === null || x === undefined ? '' : x).trim();
  return s && /^[=+\-@\d]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
