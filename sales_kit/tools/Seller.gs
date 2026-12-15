/**
 * 판매자 관리 (판매 학원 목록) · 제작: 스텔라원장
 * 단어앱·흘려듣기 페이지가 학원 코드(?k=)로 이 목록을 확인합니다.
 *
 * [설치] (처음 한 번)
 * 1) 구글 스프레드시트 새로 만들기 (이름 예: 판매 학원 목록)
 * 2) 확장 프로그램 → Apps Script → 이 코드 붙여넣기 → 💾 저장
 * 3) setup 선택 → ▶ 실행 → 권한 허용 → 「안내」 탭에 판매자 키가 생겨요
 * 4) 배포 → 새 배포 → 웹 앱 · 실행: 나 · 액세스: 모든 사용자 → 배포
 * 5) 웹 앱 주소(…/exec)를 Claude에게 한 번만 보내 주세요 (앱에 연결해 드립니다)
 *
 * 이후에는 판매자 관리 화면(seller_admin.html)에서 학원을 등록·중지·연장하면 됩니다.
 * 시트에서 직접 고쳐도 바로 반영돼요.
 */

const SH = '판매 학원', COLS = ['코드', '학원명', '레벨', '웹앱 주소', '시트 주소', '시작일', '만료일', '사용', '연락처', '메모', '등록일'];
const C = n => COLS.indexOf(n);

// 시트에서 연 경우 그 시트를, 따로 만든 프로젝트면 「판매 학원 목록」 시트를 자동으로 만들어 씁니다
function ss_() {
  const a = SpreadsheetApp.getActiveSpreadsheet(); if (a) return a;
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const n = SpreadsheetApp.create('판매 학원 목록'); props.setProperty('SHEET_ID', n.getId()); return n;
}

function setup() {
  const ss = ss_();
  const sh = ss.getSheetByName(SH) || ss.insertSheet(SH, 0);
  sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold').setBackground('#DCE9F8');
  sh.setFrozenRows(1);
  sh.getRange('H2:H').insertCheckboxes();
  sh.getRange('F2:G').setNumberFormat('yyyy-mm-dd');
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('SELLER_KEY');
  if (!key) { key = 'seller-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10); props.setProperty('SELLER_KEY', key); }
  const info = ss.getSheetByName('안내') || ss.insertSheet('안내');
  info.clear();
  info.getRange(1, 1, 3, 2).setValues([['판매자 키', key], ['어디에 쓰나요?', '판매자 관리 화면에 처음 한 번 입력 (다른 사람에게 알려 주지 마세요)'], ['제작', '스텔라원장']]);
  info.getRange('A1:A3').setFontWeight('bold'); info.setColumnWidth(2, 520);
  const d = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1'); if (d && ss.getSheets().length > 2) ss.deleteSheet(d);
  Logger.log('판매자 키: ' + key);
  Logger.log('판매 학원 목록 시트: ' + ss.getUrl());
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function safe_(fn) { try { const r = fn(); r.ok = true; return r; } catch (e) { return { ok: false, error: String(e && e.message || e) }; } }
function sheet_() { const s = ss_().getSheetByName(SH); if (!s) throw new Error('setup을 먼저 실행해 주세요.'); return s; }
function ymd_(v) { if (!v) return ''; if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd'); return String(v).slice(0, 10); }
function today_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); }

function rows_() {
  const sh = sheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COLS.length).getValues().map((r, i) => ({ row: i + 2, r: r })).filter(x => String(x.r[0]).trim());
}
function out_(x) {
  const r = x.r, on = r[C('사용')] === true || String(r[C('사용')]).toUpperCase() === 'TRUE';
  return {
    code: String(r[C('코드')]).trim(), name: String(r[C('학원명')]), levels: String(r[C('레벨')] || '1A').split(/[,\s/+]+/).filter(Boolean).map(s => s.toUpperCase()),
    api: String(r[C('웹앱 주소')] || '').trim(), sheet: String(r[C('시트 주소')] || '').trim(),
    start: ymd_(r[C('시작일')]), end: ymd_(r[C('만료일')]), on: on,
    phone: String(r[C('연락처')] || ''), memo: String(r[C('메모')] || ''), created: ymd_(r[C('등록일')]),
  };
}
function status_(a) {
  if (!a.on) return 'off';
  if (a.end && a.end < today_()) return 'expired';
  return 'ok';
}

// 앱이 부르는 곳: 학원 코드 1개만 확인 (목록은 공개하지 않음)
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'get') return json_(safe_(() => {
    const x = rows_().find(y => String(y.r[0]).trim() === String(p.k || '').trim());
    if (!x) return { found: false };
    const a = out_(x), st = status_(a);
    if (st !== 'ok') return { found: true, status: st, name: a.name };
    return { found: true, status: 'ok', name: a.name, levels: a.levels, api: a.api, sheet: a.sheet || '#' };
  }));
  return json_({ ok: true, service: 'seller' });
}

function doPost(e) {
  return json_(safe_(() => {
    const b = JSON.parse(e.postData.contents || '{}');
    if (String(b.key || '') !== PropertiesService.getScriptProperties().getProperty('SELLER_KEY')) throw new Error('판매자 키가 올바르지 않습니다.');
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      switch (b.action) {
        case 'list': return { list: rows_().map(out_).map(a => (a.status = status_(a), a)), today: today_() };
        case 'add': return { item: add_(b.item || {}) };
        case 'update': return { item: update_(b.item || {}) };
        default: throw new Error('알 수 없는 요청');
      }
    } finally { lock.releaseLock(); }
  }));
}

function newCode_() {
  const used = new Set(rows_().map(x => String(x.r[0])));
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  for (;;) { let c = ''; for (let i = 0; i < 8; i++) c += abc[Math.floor(Math.random() * abc.length)]; if (!used.has(c)) return c; }
}
function vals_(a, old) {
  const v = old ? old.slice() : COLS.map(() => '');
  if (a.name != null) v[C('학원명')] = String(a.name).trim();
  if (a.levels) v[C('레벨')] = [].concat(a.levels).join(',');
  if (a.api != null) v[C('웹앱 주소')] = String(a.api).trim();
  if (a.sheet != null) v[C('시트 주소')] = String(a.sheet).trim();
  if (a.start != null) v[C('시작일')] = a.start;
  if (a.end != null) v[C('만료일')] = a.end;
  if (a.on != null) v[C('사용')] = !!a.on;
  if (a.phone != null) v[C('연락처')] = String(a.phone);
  if (a.memo != null) v[C('메모')] = String(a.memo);
  return v;
}
function add_(a) {
  if (!String(a.name || '').trim()) throw new Error('학원명을 입력해 주세요.');
  const v = vals_(a, null);
  v[C('코드')] = newCode_(); v[C('등록일')] = today_();
  if (a.on == null) v[C('사용')] = true;
  if (!v[C('시작일')]) v[C('시작일')] = today_();
  const sh = sheet_(); sh.appendRow(v);
  return out_({ row: sh.getLastRow(), r: v });
}
function update_(a) {
  const x = rows_().find(y => String(y.r[0]).trim() === String(a.code || ''));
  if (!x) throw new Error('학원을 찾을 수 없습니다.');
  const v = vals_(a, x.r);
  sheet_().getRange(x.row, 1, 1, COLS.length).setValues([v]);
  return out_({ row: x.row, r: v });
}
