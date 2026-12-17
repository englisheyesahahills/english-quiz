/* SAY & SHINE 시험(OMR) 공용 · 제작: 스텔라원장
   sayshine_test.html(응시·선생님 입력)과 sayshine_result.html(학부모 결과지)이 함께 씁니다.
   - 체험 코드(api 없음): 정답을 sayshine_tests/demo_keys/ 에서 읽어 이 기기에서 채점, 결과는 링크에 담김
   - 판매 학원: 판매자 웹앱(SELLER_API, action=grade)이 채점 → 학원 시트 「시험결과」 탭에 저장 */
(function () {
  var SS = {};
  var BASE = 'sayshine_tests/';
  SS.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  SS.CIRC = ['①', '②', '③', '④', '⑤'];
  SS.img = function (w) { return 'vocab_media/img/' + w + '.png'; };
  SS.au = function (w) { return /\.mp3$/.test(w) ? w : 'vocab_media/audio/' + w + '.mp3'; };
  SS.say = function (q) { var a = q.audiof || q.audio || ''; return a.replace(/^.*\//, '').replace(/\.mp3$/, '').replace(/^(\w)(_\1)+$/, '/$1/ 소리').replace(/_/g, ' '); };
  SS.isDemo = function (a) { return !a || !a.api; };

  function getJSON(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('파일을 불러오지 못했어요'); return r.json(); }); }
  SS.catalog = function () { return getJSON(BASE + 'catalog.json'); };
  SS.exam = function (id) { return getJSON(BASE + encodeURIComponent(id) + '.json'); };
  SS.demoKey = function (id) { return getJSON(BASE + 'demo_keys/' + encodeURIComponent(id) + '.json'); };

  // 학원이 쓸 수 있는 시험만 (레벨 기준)
  SS.allowed = function (acad, t) {
    var lv = (acad && acad.levels) || [];
    return lv.indexOf(t.level) >= 0 || lv.indexOf('TEST') >= 0 || lv.indexOf('ALL') >= 0;
  };

  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, "'").replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim(); }
  SS.isRight = function (k, a) {
    if (Array.isArray(k)) return k.some(function (x) { return norm(x) === norm(a) && norm(a) !== ''; });
    return Number(a) === Number(k);
  };
  // 채점: key 배열(문항 순서) → {score,total,wrong:[번호]}
  SS.grade = function (exam, ans, key) {
    var wrong = [], score = 0;
    exam.questions.forEach(function (q, i) { if (SS.isRight(key[i], ans[i])) score++; else wrong.push(q.no); });
    return { score: score, total: exam.questions.length, wrong: wrong };
  };

  SS.post = function (api, body) {
    return fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (d) { if (!d.ok) throw new Error(d.error || '서버 오류'); return d; });
  };
  SS.get = function (u) { return fetch(u, { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (d) { if (!d.ok) throw new Error(d.error || '서버 오류'); return d; }); };

  // 판매 학원: 판매자 웹앱이 채점하고 정답·해설을 돌려줌
  SS.sellerGrade = function (code, examId, ans) {
    var api = (window.SELLER_API || '').trim();
    return SS.get(api + '?action=grade&k=' + encodeURIComponent(code) + '&e=' + encodeURIComponent(examId) + '&a=' + encodeURIComponent(JSON.stringify(ans)));
  };

  SS.pageUrl = function (file, q) {
    var u = location.href.replace(/[^\/]*(\?.*)?(#.*)?$/, '') + file;
    return u + '?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  };
  // 결과지 링크: 판매 학원은 결과번호, 체험은 답안을 링크에 담음
  SS.resultUrl = function (code, rec) {
    if (rec.rid) return SS.pageUrl('sayshine_result.html', { k: code, r: rec.rid });
    return SS.pageUrl('sayshine_result.html', { k: code, e: rec.exam, n: rec.name, c: rec.cls || '', a: rec.ans.map(function (x) { return x == null ? '' : x; }).join('.'), t: rec.at });
  };

  // 오디오 (한 번에 하나만)
  var cur = null;
  SS.play = function (w, btn) {
    try { if (cur) { cur.pause(); } } catch (e) {}
    cur = new Audio(SS.au(w));
    if (btn) { btn.classList.add('on'); cur.onended = cur.onerror = function () { btn.classList.remove('on'); }; }
    cur.play().catch(function () { if (btn) btn.classList.remove('on'); });
  };

  // 문항 본문 (응시 화면·결과지 공용)
  SS.stemHTML = function (q) {
    var h = '<div class="q-q">' + SS.esc(q.q) + '</div><div class="q-stem">';
    var au = q.audiof || q.audio;
    if (au) h += '<button type="button" class="q-play" data-au="' + SS.esc(au) + '" aria-label="듣기">🔊</button>';
    if (q.pic) h += '<img class="q-pic" src="' + SS.img(q.pic) + '" alt="">';
    if (q.picf) h += '<img class="q-pic" src="' + BASE + SS.esc(q.picf) + '" alt="">';
    if (q.word) h += '<span class="q-word">' + SS.esc(q.word).replace('_', '<u>&nbsp;?&nbsp;</u>') + '</span>';
    if (q.big) h += '<span class="q-big">' + SS.esc(q.big) + '</span>';
    return h + '</div>';
  };
  SS.choiceHTML = function (c) {
    if (/^pic:/.test(c)) return '<img src="' + BASE + SS.esc(c.slice(4)) + '" alt="">';
    if (/^img:/.test(c)) return '<img src="' + SS.img(c.slice(4)) + '" alt="">';
    return '<span class="c-txt">' + SS.esc(c) + '</span>';
  };
  SS.bindPlay = function (root) {
    root.addEventListener('click', function (e) { var b = e.target.closest('.q-play'); if (b) { e.preventDefault(); SS.play(b.getAttribute('data-au'), b); } });
  };

  SS.fmtDate = function (t) { var d = new Date(Number(t) || t); if (isNaN(d)) return ''; return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.'; };
  SS.copy = function (txt) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt);
    var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t); return Promise.resolve();
  };
  window.SS = SS;
})();
