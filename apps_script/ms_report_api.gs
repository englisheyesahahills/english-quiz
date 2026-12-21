/**
 * STELLA 중등 수업 리포트 API (수업 OMR 저장 + 학부모 조회)
 * 제작: 스텔라원장 · 잉글리시아이 스텔라
 *
 * ▶ 이 스크립트는 STELLA 중등 학습관리 · 결과 저장 스크립트와 완전히 별개입니다.
 * ▶ 설치
 *   1) 새 구글 스프레드시트 만들기 → 확장 프로그램 → Apps Script → 이 코드 전체 붙여넣기
 *   2) 프로젝트 설정(⚙) → 스크립트 속성 추가
 *        NOTION_TOKEN = (홈페이지·성적 스크립트에서 쓰는 노션 토큰 ntn_...)
 *        TEACHER_PIN  = (원장님만 아는 숫자, 예: 6자리)
 *   3) 함수 선택에서 setup 실행 → 권한 허용  (시트·비밀키 생성 + 학생 명단 동기화 + 매일 새벽 자동 동기화 예약)
 *   4) 배포 → 새 배포 → 유형: 웹 앱 → 실행: 나 / 액세스: 모든 사용자 → 배포 → 웹 앱 URL 복사
 *   5) 그 URL을 저장소 ms_report_config.js 의 MS_REPORT_API 에 넣기
 */
var STUDENT_DS = '303f4df0-1d56-802c-b2d9-000b3b3f9211';   // 노션 학생DB
var GRADES = ['중1', '중2', '중3', '고1'];
var SH_OMR = '수업OMR', SH_ST = '학생', SH_ST2 = '학생_수동', SH_REC = '기록';
var REC_HEAD = ['제출시각', '날짜', '이름', '앱', '분류', '교재/단원', 'DAY', '제목', '응시', '점수', '문항수', '틀린번호', '오답상세', '소요분'];
var OMR_HEAD = ['제출시각', '날짜', '이름', '앱', '단원', '단원명', '점수', '문항수', '객관식맞음', '객관식수', '서술형맞음', '서술형수', '이해도', '응시', '소요분', '답안JSON'];

function setup() {
  var ss = SpreadsheetApp.getActive();
  [[SH_OMR, OMR_HEAD], [SH_REC, REC_HEAD], [SH_ST, ['이름', '학부모번호뒤4', '학년', '동기화시각']], [SH_ST2, ['이름', '학부모번호뒤4', '학년', '(노션에 없거나 번호가 다른 학생을 직접 적어요)']]].forEach(function (a) {
    var s = ss.getSheetByName(a[0]) || ss.insertSheet(a[0]);
    if (s.getLastRow() === 0) { s.appendRow(a[1]); s.setFrozenRows(1); }
  });
  var P = PropertiesService.getScriptProperties();
  if (!P.getProperty('SECRET')) P.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'syncStudents') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('syncStudents').timeBased().everyDays(1).atHour(4).create();
  syncStudents();
}

/* ── 노션 학생DB → '학생' 시트 (이름 · 학부모 번호 뒤 4자리) ── */
function syncStudents() {
  var token = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!token) throw new Error('스크립트 속성 NOTION_TOKEN 이 없어요');
  var out = [], cursor = null, now = new Date();
  do {
    var body = { page_size: 100, filter: { or: GRADES.map(function (g) { return { property: '학년', select: { equals: g } }; }) } };
    if (cursor) body.start_cursor = cursor;
    var r = UrlFetchApp.fetch('https://api.notion.com/v1/data_sources/' + STUDENT_DS + '/query', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify(body),
      headers: { Authorization: 'Bearer ' + token, 'Notion-Version': '2025-09-03' }
    });
    var j = JSON.parse(r.getContentText());
    if (j.object === 'error') throw new Error('노션 오류: ' + j.message);
    j.results.forEach(function (p) {
      var pr = p.properties, name = ((pr['이름'] || {}).title || []).map(function (t) { return t.plain_text; }).join('').trim();
      var ph = String((pr['학부모연락처'] || {}).phone_number || '').replace(/\D/g, '');
      var gr = ((pr['학년'] || {}).select || {}).name || '';
      if (name && ph.length >= 4) out.push([name, "'" + ph.slice(-4), gr, now]);
    });
    cursor = j.has_more ? j.next_cursor : null;
  } while (cursor);
  var s = SpreadsheetApp.getActive().getSheetByName(SH_ST);
  if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, 4).clearContent();
  if (out.length) s.getRange(2, 1, out.length, 4).setValues(out);
  return out.length;
}

/* ── 학생 앱 → 수업 OMR 결과 저장 ── */
function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return txt('bad'); }
  if (d.kind === 'rec' && d.name) return saveRec(d);
  if (d.kind !== 'omr' || !/^(m3g|m2y)$/.test(d.app) || !d.name) return txt('bad');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ts = d.timestamp ? new Date(d.timestamp) : new Date();
    SpreadsheetApp.getActive().getSheetByName(SH_OMR).appendRow([
      ts, Utilities.formatDate(ts, 'Asia/Seoul', 'yyyy-MM-dd'), clip(d.name, 20), d.app, +d.unit || 0, clip(d.unitTitle, 80),
      +d.score || 0, +d.total || 0, +d.mcOk || 0, +d.mcTot || 0, +d.saOk || 0, +d.saTot || 0,
      clip(d.self, 20), clip(d.attempt, 20), +d.minutes || 0, clip(JSON.stringify(d.answers || []), 4000)]);
  } finally { lock.releaseLock(); }
  return txt('ok');
}

/* ── 다른 중등 앱(모의고사 OMR·숙제·학습지·미니테스트 등) 기록 저장 ── */
function saveRec(d) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(SH_REC);
  if (!sh) { sh = ss.insertSheet(SH_REC); sh.appendRow(REC_HEAD); sh.setFrozenRows(1); }
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ts = d.timestamp ? new Date(d.timestamp) : new Date(); if (isNaN(ts)) ts = new Date();
    sh.appendRow([ts, Utilities.formatDate(ts, 'Asia/Seoul', 'yyyy-MM-dd'), clip(d.name, 20), clip(d.page, 60), clip(d.cat, 40), clip(d.unit, 60), d.day == null ? '' : d.day,
      clip(d.title, 120), clip(d.attempt, 30), d.score == null ? '' : +d.score, d.total == null ? '' : +d.total, clip(d.wrongNums, 300), clip(d.wrongDetail, 1500), +d.minutes || 0]);
  } finally { lock.releaseLock(); }
  return txt('ok');
}
function recs(filterName, withDetail) {
  var s = SpreadsheetApp.getActive().getSheetByName(SH_REC); if (!s || s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, REC_HEAD.length).getValues()
    .filter(function (r) { return !filterName || norm(r[2]) === filterName; })
    .map(function (r) {
      var o = { ts: new Date(r[0]).toISOString(), date: ymd(r[1], r[0]), name: r[2], page: r[3], cat: r[4], unit: r[5], day: r[6], title: r[7], attempt: r[8], score: r[9], total: r[10], wrong: r[11], min: r[13] };
      if (withDetail) o.detail = r[12];
      return o;
    });
}

/* ── 학부모·원장 조회 (JSONP) ── */
function doGet(e) {
  var q = e.parameter || {}, cb = q.callback, res;
  try {
    if (q.action === 'login') res = login(q.name, q.code);
    else if (q.action === 'report') res = report(q.token);
    else if (q.action === 'all') res = all(q.pin);
    else res = { ok: true, msg: 'STELLA 중등 수업 리포트 API' };
  } catch (x) { res = { ok: false, msg: '잠시 후 다시 시도해 주세요.' }; }
  var s = JSON.stringify(res);
  if (cb && /^[A-Za-z_$][\w$]{0,40}$/.test(cb)) return ContentService.createTextOutput(cb + '(' + s + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
}

function norm(n) { return String(n || '').replace(/\s+/g, ''); }
function ymd(v, ts) { var d = v instanceof Date ? v : (ts instanceof Date ? ts : null); if (d && !/^\d{4}-\d{2}-\d{2}/.test(String(v))) return Utilities.formatDate(d, 'Asia/Seoul', 'yyyy-MM-dd'); return String(v).slice(0, 10); }
function clip(v, n) { return String(v == null ? '' : v).slice(0, n); }
function txt(s) { return ContentService.createTextOutput(s); }
function students() {
  var ss = SpreadsheetApp.getActive(), m = [];
  [SH_ST, SH_ST2].forEach(function (n) {
    var s = ss.getSheetByName(n); if (!s || s.getLastRow() < 2) return;
    s.getRange(2, 1, s.getLastRow() - 1, 3).getValues().forEach(function (r) {
      var c = String(r[1]).replace(/\D/g, ''); if (c.length && c.length < 4) c = ('0000' + c).slice(-4); if (r[0] && c.length >= 4) m.push({ name: String(r[0]).trim(), code: c.slice(-4), grade: r[2] });
    });
  });
  return m;
}
function sign(s) {
  var k = PropertiesService.getScriptProperties().getProperty('SECRET');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, k)).replace(/=+$/, '');
}
function login(name, code) {
  name = norm(name); code = String(code || '').replace(/\D/g, '');
  if (!name || code.length !== 4) return { ok: false, msg: '이름과 뒷번호 4자리를 입력해 주세요.' };
  var C = CacheService.getScriptCache(), fk = 'f_' + name, f = +(C.get(fk) || 0);
  if (f >= 8) return { ok: false, msg: '여러 번 틀려서 10분 동안 잠겼어요. 잠시 후 다시 시도해 주세요.' };
  var st = students().filter(function (s) { return norm(s.name) === name && s.code === code; })[0];
  if (!st) { C.put(fk, String(f + 1), 600); return { ok: false, msg: '이름 또는 번호가 맞지 않아요. 학원에 등록된 학부모님 번호 뒤 4자리를 입력해 주세요.' }; }
  var exp = Date.now() + 1000 * 60 * 60 * 24 * 180, base = st.name + '|' + exp;
  return { ok: true, name: st.name, grade: st.grade, token: Utilities.base64EncodeWebSafe(base, Utilities.Charset.UTF_8) + '.' + sign(base) };
}
function rows(filterName) {
  var s = SpreadsheetApp.getActive().getSheetByName(SH_OMR); if (s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, OMR_HEAD.length).getValues()
    .filter(function (r) { return !filterName || norm(r[2]) === filterName; })
    .map(function (r) {
      var a = []; try { a = JSON.parse(r[15] || '[]'); } catch (x) { }
      return { ts: new Date(r[0]).toISOString(), date: ymd(r[1], r[0]), name: r[2], app: r[3], unit: r[4], title: r[5], score: r[6], total: r[7], mcOk: r[8], mcTot: r[9], saOk: r[10], saTot: r[11], self: r[12], attempt: r[13], min: r[14], ans: a };
    });
}
function report(token) {
  var p = String(token || '').split('.'); if (p.length !== 2) return { ok: false, relogin: true, msg: '다시 로그인해 주세요.' };
  var base = Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString('UTF-8');
  if (sign(base) !== p[1] || +base.split('|')[1] < Date.now()) return { ok: false, relogin: true, msg: '다시 로그인해 주세요.' };
  var name = base.split('|')[0];
  return { ok: true, name: name, rows: rows(norm(name)), recs: recs(norm(name), false) };
}
function all(pin) {
  var P = PropertiesService.getScriptProperties().getProperty('TEACHER_PIN');
  if (!P || String(pin) !== String(P)) return { ok: false, msg: '선생님 비밀번호가 맞지 않아요.' };
  return { ok: true, rows: rows(null), recs: recs(null, true), students: students().map(function (s) { return { name: s.name, grade: s.grade }; }) };
}
