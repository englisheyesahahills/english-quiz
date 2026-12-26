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
 *
 * [학원별 학생 수] 매일 새벽 6시에 각 학원 시트에서 학생 수만 가져와 칸에 적습니다(이름·기록은 안 가져옴).
 *   새 코드로 바꾼 뒤 setup을 한 번 다시 실행하면 칸 제목과 매일 자동 실행이 생겨요(외부 접속 권한 허용).
 *   학원 시트도 새 코드(vocablab_sheet_code.txt)로 다시 배포해야 학생 수가 들어옵니다.
 *
 * [시험(OMR) 채점] 「시험 정답」 탭: 시험ID · 레벨 · 정답·해설(JSON) 한 줄씩
 *   정답은 공개 페이지에 두지 않고 여기서만 채점합니다 (sayshine_test.html이 action=grade로 부름).
 *   새 시험을 만들면 Claude가 주는 한 줄을 이 탭에 붙여 넣으면 됩니다.
 *   코드를 고친 뒤에는 배포 관리 → ✏️ 수정 → 버전: 새 버전 으로 다시 배포해야 반영돼요(주소는 그대로).
 */

const SH = '판매 학원', COLS = ['코드', '학원명', '레벨', '웹앱 주소', '시트 주소', '시작일', '만료일', '사용', '연락처', '메모', '등록일',
  '등급', '원장명', '주소', '계약 학생 수', '월 이용료', '결제 상태', '학생 수', '이번 달 학습 학생', '마지막 학습', '학생 수 확인일'];
const GRADES = ['LEVEL 1 CONTENT', 'LEVEL 2 SPEAKING', 'LEVEL 3 SIGNATURE'], PAYS = ['미정', '입금 완료', '미입금'];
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
  if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());
  sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold').setBackground('#DCE9F8');
  sh.setFrozenRows(1);
  sh.getRange('H2:H').insertCheckboxes();
  sh.getRange('F2:G').setNumberFormat('yyyy-mm-dd');
  sh.getRange(2, C('계약 학생 수') + 1, sh.getMaxRows() - 1, 2).setNumberFormat('#,##0');
  sh.getRange(1, C('등급') + 1, 1, 6).setBackground('#FFF1C2');
  sh.getRange(1, C('학생 수') + 1, 1, 4).setBackground('#E3F6EA');
  const dv = l => SpreadsheetApp.newDataValidation().requireValueInList(l, true).setAllowInvalid(true).build();
  sh.getRange(2, C('등급') + 1, sh.getMaxRows() - 1, 1).setDataValidation(dv(GRADES));
  sh.getRange(2, C('결제 상태') + 1, sh.getMaxRows() - 1, 1).setDataValidation(dv(PAYS));
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('SELLER_KEY');
  if (!key) { key = 'seller-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10); props.setProperty('SELLER_KEY', key); }
  const info = ss.getSheetByName('안내') || ss.insertSheet('안내');
  info.clear();
  info.getRange(1, 1, 3, 2).setValues([['판매자 키', key], ['어디에 쓰나요?', '판매자 관리 화면에 처음 한 번 입력 (다른 사람에게 알려 주지 마세요)'], ['제작', '스텔라원장']]);
  info.getRange('A1:A3').setFontWeight('bold'); info.setColumnWidth(2, 520);
  examSheet_();
  installDaily_();
  const d = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1'); if (d && ss.getSheets().length > 2) ss.deleteSheet(d);
  Logger.log('판매자 키: ' + key);
  Logger.log('판매 학원 목록 시트: ' + ss.getUrl());
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function safe_(fn) { try { const r = fn(); r.ok = true; return r; } catch (e) { return { ok: false, error: String(e && e.message || e) }; } }
function sheet_() {
  const s = ss_().getSheetByName(SH); if (!s) throw new Error('setup을 먼저 실행해 주세요.');
  // 새 칸이 생긴 뒤 setup을 다시 안 돌렸어도 칸 제목은 맞춰 둡니다
  if (s.getMaxColumns() < COLS.length) s.insertColumnsAfter(s.getMaxColumns(), COLS.length - s.getMaxColumns());
  const h = s.getRange(1, 1, 1, COLS.length).getValues()[0];
  if (h[COLS.length - 1] !== COLS[COLS.length - 1]) s.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
  return s;
}
function num_(v) { const n = Number(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return String(v == null ? '' : v).trim() === '' || isNaN(n) ? '' : n; }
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
    grade: String(r[C('등급')] || ''), owner: String(r[C('원장명')] || ''), addr: String(r[C('주소')] || ''),
    seats: num_(r[C('계약 학생 수')]), fee: num_(r[C('월 이용료')]), pay: String(r[C('결제 상태')] || ''),
    students: num_(r[C('학생 수')]), active: num_(r[C('이번 달 학습 학생')]), last: ymd_(r[C('마지막 학습')]), checked: r[C('학생 수 확인일')] instanceof Date ? ymd_(r[C('학생 수 확인일')]) : String(r[C('학생 수 확인일')] || ''),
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
    return { found: true, status: 'ok', name: a.name, levels: a.levels, api: a.api, sheet: a.sheet || '#', start: a.start, end: a.end, grade: a.grade };
  }));
  if (p.action === 'grade') return json_(safe_(() => grade_(p)));
  return json_({ ok: true, service: 'seller' });
}

// ---------------- 시험(OMR) 채점 ----------------
const SH_EXAM = '시험 정답';
function examSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(SH_EXAM);
  if (!sh) {
    sh = ss.insertSheet(SH_EXAM);
    sh.getRange(1, 1, 1, 3).setValues([['시험ID', '레벨', '정답·해설(JSON)']]).setFontWeight('bold').setBackground('#FFF1C2');
    sh.setFrozenRows(1); sh.setColumnWidth(1, 120); sh.setColumnWidth(3, 600);
  }
  return sh;
}
function norm_(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, "'").replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim(); }
function right_(k, a) {
  if (Array.isArray(k)) return norm_(a) !== '' && k.some(x => norm_(x) === norm_(a));
  return Number(a) === Number(k);
}
function grade_(p) {
  const x = rows_().find(y => String(y.r[0]).trim() === String(p.k || '').trim());
  if (!x) throw new Error('학원 코드를 찾을 수 없어요.');
  const a = out_(x), st = status_(a);
  if (st !== 'ok') throw new Error(st === 'expired' ? '이용 기간이 끝났어요.' : '지금은 사용할 수 없어요.');
  const sh = examSheet_(), n = sh.getLastRow() - 1;
  const row = n > 0 ? sh.getRange(2, 1, n, 3).getValues().find(r => String(r[0]).trim() === String(p.e || '').trim()) : null;
  if (!row) throw new Error('시험을 찾을 수 없어요.');
  const lv = String(row[1] || '').trim().toUpperCase();
  if (lv && a.levels.indexOf(lv) < 0 && a.levels.indexOf('TEST') < 0 && a.levels.indexOf('ALL') < 0) throw new Error('이 학원에서 쓸 수 없는 시험이에요.');
  const d = JSON.parse(row[2]), key = d.key || [], ans = JSON.parse(p.a || '[]');
  const wrong = []; let score = 0;
  key.forEach((k, i) => { if (right_(k, ans[i])) score++; else wrong.push(i + 1); });
  return { score: score, total: key.length, wrong: wrong, key: key, exp: d.exp || {} };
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
        case 'usage': refreshUsage_(); return { list: rows_().map(out_).map(a => (a.status = status_(a), a)), today: today_() };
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
  if (a.grade != null) v[C('등급')] = GRADES.indexOf(a.grade) >= 0 ? a.grade : '';
  if (a.owner != null) v[C('원장명')] = String(a.owner).trim();
  if (a.addr != null) v[C('주소')] = String(a.addr).trim();
  if (a.seats != null) v[C('계약 학생 수')] = num_(a.seats);
  if (a.fee != null) v[C('월 이용료')] = num_(a.fee);
  if (a.pay != null) v[C('결제 상태')] = PAYS.indexOf(a.pay) >= 0 ? a.pay : '';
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

// ---------------- 학원별 학생 수 (매일 자동) ----------------
// 각 학원 시트 웹앱의 ?action=stats 에서 숫자 3개만 받아 옵니다 (학생 이름·기록은 받지 않음).
function refreshUsage() { refreshUsage_(); }
function refreshUsage_() {
  const sh = sheet_(), list = rows_().filter(x => String(x.r[C('웹앱 주소')] || '').trim());
  if (!list.length) return;
  const reqs = list.map(x => ({ url: String(x.r[C('웹앱 주소')]).trim() + '?action=stats', muteHttpExceptions: true, followRedirects: true }));
  const res = UrlFetchApp.fetchAll(reqs), t = today_();
  res.forEach((r, i) => {
    let d = null; try { d = JSON.parse(r.getContentText()); } catch (e) {}
    const row = list[i].row;
    if (!d || !d.ok || d.students == null) { sh.getRange(row, C('학생 수 확인일') + 1).setValue(t + ' 실패'); return; }
    sh.getRange(row, C('학생 수') + 1, 1, 4).setValues([[Number(d.students) || 0, Number(d.active) || 0, d.last || '', t]]);
  });
}
function installDaily_() {
  if (ScriptApp.getProjectTriggers().some(g => g.getHandlerFunction() === 'refreshUsage')) return;
  ScriptApp.newTrigger('refreshUsage').timeBased().everyDays(1).atHour(6).inTimezone('Asia/Seoul').create();
}
