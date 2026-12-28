/* 학원 코드 확인 · 제작: 스텔라원장
   1) academies.js의 고정 목록(체험용 등) → 2) 판매자 관리 시트(SELLER_API)에서 확인 */
window.kitResolve = function (cb) {
  var p = new URLSearchParams(location.search), k = (p.get('k') || '').trim();
  try { if (k) localStorage.setItem('kit_vocab_code', k); else k = localStorage.getItem('kit_vocab_code') || ''; } catch (e) {}
  var A = window.ACADEMIES || {};
  if (A[k]) return cb(Object.assign({ code: k }, A[k]));
  var api = (window.SELLER_API || '').trim();
  if (!k || !api) return cb(null, 'nocode');
  var ck = 'kit_cfg_' + k, cached = null;
  try { cached = JSON.parse(localStorage.getItem(ck) || 'null'); } catch (e) {}
  var done = false, fin = function (c, why) { if (done) return; done = true; cb(c, why); };
  var t = setTimeout(function () { fin(cached, cached ? null : 'net'); }, 9000);
  fetch(api + '?action=get&k=' + encodeURIComponent(k), { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (d) {
    clearTimeout(t);
    if (!d || !d.ok) return fin(cached, cached ? null : 'net');
    if (!d.found) { try { localStorage.removeItem(ck); } catch (e) {} return fin(null, 'nocode'); }
    if (d.status !== 'ok') { try { localStorage.removeItem(ck); } catch (e) {} return fin(null, d.status); }
    var c = { code: k, name: d.name, levels: d.levels, api: d.api, sheet: d.sheet, start: d.start || '', end: d.end || '', grade: d.grade || '' };
    try { localStorage.setItem(ck, JSON.stringify(c)); } catch (e) {}
    fin(c);
  }).catch(function () { clearTimeout(t); fin(cached, cached ? null : 'net'); });
};
window.kitStopPage = function (why) {
  var m = { nocode: '학원 전용 링크로 들어와 주세요.<br><small>링크는 학원에 문의해 주세요.</small>',
    expired: '이용 기간이 끝났어요.<br><small>학원에 문의해 주세요.</small>',
    off: '지금은 사용할 수 없어요.<br><small>학원에 문의해 주세요.</small>',
    net: '인터넷 연결을 확인해 주세요.<br><small><button onclick="location.reload()" style="margin-top:10px;border:0;border-radius:999px;padding:8px 18px;background:#2F7BD0;color:#fff;font-size:15px">다시 시도</button></small>' };
  return '<div style="padding:70px 20px;text-align:center;font:18px/1.7 sans-serif;color:#263553"><img src="vocab_media/img/lumi.png" style="width:90px"><br>' + (m[why] || m.nocode) + '</div>';
};
/* 잠긴 콘텐츠 주소 받기: 학원 코드가 맞으면 하루짜리 열쇠가 든 주소를 줍니다.
   cb('…/vocab_media/')는 처음 한 번, 그 뒤로는 열쇠가 끝나기 전에 스스로 새로 받아 다시 부릅니다.
   지금은 체험 코드만 잠긴 주소를 쓰고, 받지 못하면 공개 폴더를 그대로 씁니다. */
window.KIT_CONTENT = 'https://sayshine-content.englisheyesahahills.workers.dev';
window.kitMedia = function (code, cb) {
  var pub = 'vocab_media/', exp = 0, busy = false;
  if (!/^demo/.test(code || '') || !window.fetch) return cb(pub);
  function load(first) {
    if (busy) return; busy = true;
    var done = false, end = function (b) { if (done) return; done = true; busy = false; if (b || first) cb(b || pub); };
    setTimeout(function () { end(null); }, 6000);
    fetch(KIT_CONTENT + '/s?k=' + encodeURIComponent(code)).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return end(null);
      if (!done) exp = d.exp; end(KIT_CONTENT + d.base + pub);
    }).catch(function () { end(null); });
  }
  function check() { if (exp && exp - Date.now() / 1000 < 7200) load(false); }
  load(true); setInterval(check, 600000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
};
