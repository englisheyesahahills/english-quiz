/* SAY & SHINE 월간 학습 리포트 공용 · 제작: 스텔라원장
   monthly_report.html(선생님: 만들기·보내기)과 monthly_result.html(학부모: 보기)이 함께 씁니다.
   리포트 내용은 서버에 저장하지 않고 링크(# 뒤)에 압축해 담습니다. 링크를 받은 사람만 볼 수 있어요. */
(function () {
  'use strict';
  var MR = {};
  var esc = MR.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* 단어 평가 5영역 (단어앱과 같은 이름) */
  MR.SEC = ['듣고 이해하기', '스스로 말하기', '의미 이해하기', '문장 활용하기', '소리와 문자 연결'];
  /* 2026-12-26부터 말하기 없는 평가 (리포트 데이터 sn=1). 예전 링크는 예전 이름으로 보여요 */
  MR.SEC2 = ['듣고 이해하기', '그림에 맞는 단어 고르기', '의미 이해하기', '문장 듣고 이해하기', '소리와 문자 연결'];
  /* 수업 관찰 3가지 */
  MR.OBS = [
    ['소리 구별', '비슷한 소리를 듣고 구별해요'],
    ['따라 말하기', '소리·단어를 정확히 따라 말해요'],
    ['문장 말하기', '배운 단어로 문장을 말해요']
  ];
  MR.STAR_TXT = { 1: '연습 중이에요', 2: '잘하고 있어요', 3: '아주 잘해요' };

  /* ---------- 링크 인코딩 (vocab_share.js와 같은 방식) ---------- */
  function b64u(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(str) { str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; var s = atob(str), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (a) { return new Uint8Array(a); }); }
  MR.encode = function (o) {
    var raw = new TextEncoder().encode(JSON.stringify(o));
    if (typeof CompressionStream !== 'undefined') {
      return pipe(raw, new CompressionStream('deflate-raw')).then(function (z) { return 'z' + b64u(z); }).catch(function () { return 'j' + b64u(raw); });
    }
    return Promise.resolve('j' + b64u(raw));
  };
  MR.decode = function (code) {
    code = String(code || '').replace(/^#/, '');
    var k = code.charAt(0), body = code.slice(1), p;
    if (k === 'j') p = Promise.resolve(unb64u(body));
    else if (k === 'z') {
      if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('old'));
      p = pipe(unb64u(body), new DecompressionStream('deflate-raw'));
    } else return Promise.reject(new Error('bad'));
    return p.then(function (b) { return JSON.parse(new TextDecoder().decode(b)); });
  };
  MR.viewUrl = function (o) {
    return MR.encode(o).then(function (c) { return new URL('monthly_result.html', location.href).href.split('#')[0].split('?')[0] + '#' + c; });
  };

  MR.monthLabel = function (m) { var p = String(m || '').split('-'); return p.length === 2 ? Number(p[0]) + '년 ' + Number(p[1]) + '월' : String(m || ''); };
  MR.monthShort = function (m) { var p = String(m || '').split('-'); return p.length === 2 ? Number(p[1]) + '월' : ''; };
  MR.fmtDate = function (d) { var m = String(d || '').split('-'); return m.length === 3 ? Number(m[1]) + '/' + Number(m[2]) : String(d || ''); };
  MR.pct = function (a, b) { return b > 0 ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0; };

  /* 학부모께 보내는 안내문 */
  MR.message = function (o, url) {
    var head = o.ac ? '[' + o.ac + '] ' : '';
    var lines = [head + (o.n || '') + ' 학생의 ' + MR.monthShort(o.m) + ' 학습 리포트입니다.'];
    if (o.st) lines.push('· 단어앱 학습: ' + o.st.d + '일' + (o.st.mt ? ' (Daily Mission ' + o.st.md + '/' + o.st.mt + '일)' : ''));
    if (o.vt && o.vt.length) lines.push('· 단어 평가: ' + o.vt[o.vt.length - 1][1] + '점');
    (o.ex || []).forEach(function (e) { if (e[4] === 'b') lines.push('· ' + e[0] + ': ' + e[1] + ' / ' + e[2]); });
    lines.push('', '아래 링크에서 학습 기록, 수업 관찰, 다음 달 목표를 보실 수 있어요.', url);
    return lines.join('\n');
  };

  function stars(n) { n = Number(n) || 0; var h = ''; for (var i = 1; i <= 3; i++) h += '<span class="' + (i <= n ? 'on' : '') + '">★</span>'; return h; }
  function bar(p, cls) { return '<div class="mr-bar"><i class="' + (cls || '') + '" style="width:' + Math.max(p > 0 ? 4 : 0, p) + '%"></i></div>'; }
  function tone(p) { return p >= 80 ? 'good' : p >= 60 ? 'mid' : 'low'; }
  /* 시험 결과지(○／·해설) 링크: 시트에 저장된 시험만 (결과번호 e[5]) */
  function paperLink(o, e) {
    if (!e[5] || !o.k) return '';
    var u = new URL('sayshine_result.html', location.href).href.split('#')[0].split('?')[0] + '?k=' + encodeURIComponent(o.k) + '&r=' + encodeURIComponent(e[5]);
    return '<a class="mr-paper" href="' + esc(u) + '" target="_blank" rel="noopener">📄 틀린 문제 시험지로 보기</a>';
  }
  function para(t) { return esc(t).replace(/\n/g, '<br>'); }

  /* ---------- 리포트 화면 (학부모 페이지·선생님 미리보기 공용) ---------- */
  MR.CSS = '' +
    '.mr{--navy:#1E2A5A;--gold:#FFC83D;--blue:#1E2A5A;--ink:#263553;--mute:#6B7590;--cream:#FFF8E7;--line:#E7DCC4;color:var(--ink);font-family:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;line-height:1.6;background:var(--cream)}' +
    '.mr *{box-sizing:border-box}' +
    '.mr-hd{background:var(--navy);color:#fff;padding:22px 20px 20px;border-bottom:6px solid var(--gold);position:relative;overflow:hidden}' +
    '.mr-hd .ac{color:var(--gold);font-weight:700;font-size:14px}' +
    '.mr-hd h1{margin:2px 0 0;font-size:25px;line-height:1.3}' +
    '.mr-hd .nm{font-size:19px;font-weight:800;margin-top:8px}.mr-hd .nm small{font-size:13px;font-weight:400;color:#C9D3EE;margin-left:6px}' +
    '.mr-hd img{position:absolute;right:14px;bottom:8px;width:74px;height:74px;opacity:.95}' +
    '.mr-main{padding:0 14px 6px}' +
    '.mr-card{background:#fff;border:1.5px solid var(--line);border-radius:16px;padding:15px 16px;margin-top:14px}' +
    '.mr h2{font-size:17px;margin:0 0 10px;color:var(--navy);border-left:5px solid var(--navy);padding-left:8px;line-height:1.3}' +
    '.mr h2 small{font-size:12px;color:var(--mute);font-weight:400;margin-left:6px}' +
    '.mr-tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.mr-tile{background:#F7F4EC;border-radius:12px;padding:10px 12px}' +
    '.mr-tile small{display:block;font-size:12px;color:var(--mute)}.mr-tile b{font-size:22px;color:var(--navy)}.mr-tile b span{font-size:13px;color:var(--mute);font-weight:400;margin-left:2px}' +
    '.mr-tile .mr-bar{margin-top:6px}' +
    '.mr-bar{height:10px;background:#E4E8F3;border-radius:8px;overflow:hidden}.mr-bar i{display:block;height:100%;border-radius:8px;background:var(--blue)}' +
    '.mr-bar i.mid{background:#5AA7E6}.mr-bar i.low{background:#E8A33D}.mr-bar i.gold{background:var(--gold)}' +
    '.mr-row{margin:9px 0}.mr-row .top{display:flex;justify-content:space-between;font-weight:700;font-size:15px}.mr-row .top span{color:var(--mute);font-weight:400;font-size:13px}' +
    '.mr-tests{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px}.mr-tests div{background:#EEF2FA;border-radius:10px;padding:6px 10px;font-size:13px;text-align:center}.mr-tests b{display:block;font-size:18px;color:var(--navy)}' +
    '.mr-chips{display:flex;flex-wrap:wrap;gap:6px}.mr-chip{background:#FFF1C7;border-radius:999px;padding:5px 11px;font-weight:700;font-size:14px}' +
    '.mr-book{display:flex;align-items:center;gap:14px;background:#1E2A5A;color:#fff;border-radius:14px;padding:14px 16px;margin-bottom:10px}' +
    '.mr-book .sc{flex:none;width:78px;height:78px;border-radius:50%;background:#fff;color:var(--navy);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 0 6px var(--gold)}' +
    '.mr-book .sc b{font-size:24px;line-height:1}.mr-book .sc span{font-size:11px;color:var(--mute)}' +
    '.mr-book .tt{font-weight:800;font-size:16px}.mr-book .sub{font-size:13px;color:#C9D3EE}' +
    '.mr-paper{display:inline-block;margin-top:6px;font-size:13px;font-weight:700;color:var(--navy);background:#FFF1C7;border-radius:999px;padding:3px 11px;text-decoration:none}.mr-book .mr-paper{background:var(--gold)}' +
    '.mr-obs{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px dashed var(--line)}.mr-obs:last-of-type{border-bottom:0}' +
    '.mr-obs b{font-size:15px}.mr-obs small{display:block;color:var(--mute);font-size:12px}' +
    '.mr-st{text-align:right;white-space:nowrap}.mr-st span{font-size:22px;color:#DCDCDC}.mr-st span.on{color:var(--gold);text-shadow:0 0 1px #C99A10}.mr-st em{display:block;font-style:normal;font-size:12px;color:var(--mute)}' +
    '.mr-say{background:#F7F4EC;border-radius:12px;padding:11px 13px;margin-top:10px;font-size:15px}' +
    '.mr-goal{display:grid;gap:10px}.mr-goal div{background:#F7F4EC;border-radius:12px;padding:10px 13px;font-size:15px}.mr-goal small{display:block;font-weight:700;color:var(--navy);font-size:13px}' +
    '.mr-muted{color:var(--mute);font-size:13px}' +
    '.mr-ft{background:var(--navy);color:#C9D3EE;text-align:center;padding:16px 10px 18px;margin-top:18px;font-size:12px}.mr-ft b{color:var(--gold);font-size:15px;letter-spacing:.5px}' +
    '@media print{.mr-card{break-inside:avoid}}';

  MR.render = function (o) {
    var h = '<div class="mr">';
    h += '<div class="mr-hd">' + (o.ac ? '<div class="ac">' + esc(o.ac) + '</div>' : '<div class="ac">SAY &amp; SHINE</div>') +
      '<h1>' + esc(MR.monthLabel(o.m)) + ' 학습 리포트</h1>' +
      '<div class="nm">' + esc(o.n || '') + ' <small>' + esc([o.c, o.lv].filter(Boolean).join(' · ')) + '</small></div>' +
      '<img src="vocab_media/img/lumi.png" alt="" onerror="this.remove()"></div><div class="mr-main">';

    /* 1. 한눈에 */
    var st = o.st || {}, ls = o.ls || null;
    h += '<div class="mr-card"><h2>이번 달 한눈에</h2><div class="mr-tiles">';
    h += '<div class="mr-tile"><small>📚 단어앱 학습한 날</small><b>' + (st.d || 0) + '<span>일</span></b></div>';
    if (st.mt) { var mp = MR.pct(st.md || 0, st.mt); h += '<div class="mr-tile"><small>🚀 Daily Mission</small><b>' + mp + '<span>%</span></b>' + bar(mp, 'gold') + '<div class="mr-muted">' + (st.md || 0) + ' / ' + st.mt + '일</div></div>'; }
    else h += '<div class="mr-tile"><small>🚀 Daily Mission 완료</small><b>' + (st.md || 0) + '<span>일</span></b></div>';
    h += '<div class="mr-tile"><small>⭐ 외운 단어 (누적)</small><b>' + (st.wl || 0) + '<span>개</span></b>' + (st.wp ? '<div class="mr-muted">이번 달 연습 ' + st.wp + '개</div>' : '') + '</div>';
    if (ls && ls[1]) { var lp = MR.pct(ls[0], ls[1]); h += '<div class="mr-tile"><small>🎬 흘려듣기 (집)</small><b>' + ls[0] + '<span>일</span></b>' + bar(lp, 'gold') + '<div class="mr-muted">목표 ' + ls[1] + '일</div></div>'; }
    else if (ls) h += '<div class="mr-tile"><small>🎬 흘려듣기 (집)</small><b>' + ls[0] + '<span>일</span></b></div>';
    else h += '<div class="mr-tile"><small>🌟 모은 별</small><b>' + (st.s || 0) + '<span>개</span></b></div>';
    h += '</div></div>';

    /* 2. 교재 시험 */
    var ex = o.ex || [];
    if (ex.length) {
      h += '<div class="mr-card"><h2>교재 시험 결과</h2>';
      ex.filter(function (e) { return e[4] === 'b'; }).forEach(function (e) {
        var p = MR.pct(e[1], e[2]);
        h += '<div class="mr-book"><div class="sc"><b>' + esc(e[1]) + '</b><span>/ ' + esc(e[2]) + '</span></div><div><div class="sub">📘 교재 한 권 종합 시험</div><div class="tt">' + esc(e[0]) + '</div><div class="sub">' + (e[3] ? esc(MR.fmtDate(e[3])) + ' · ' : '') + '정답률 ' + p + '%</div>' + paperLink(o, e) + '</div></div>';
      });
      var un = ex.filter(function (e) { return e[4] !== 'b'; });
      un.forEach(function (e) {
        var p = MR.pct(e[1], e[2]);
        h += '<div class="mr-row"><div class="top">' + esc(e[0]) + ' <span>' + (e[3] ? esc(MR.fmtDate(e[3])) + ' · ' : '') + esc(e[1]) + ' / ' + esc(e[2]) + '</span></div>' + bar(p, tone(p)) + paperLink(o, e) + '</div>';
      });
      if (o.en) h += '<div class="mr-say">' + para(o.en) + '</div>';
      h += '</div>';
    }

    /* 3. 단어 평가 */
    var vt = o.vt || [];
    h += '<div class="mr-card"><h2>단어 평가<small>100점 만점</small></h2>';
    if (!vt.length) h += '<div class="mr-muted">이번 달에는 단어 평가가 없었어요.</div>';
    else {
      h += '<div class="mr-tests">';
      vt.forEach(function (t) { h += '<div>' + esc(MR.fmtDate(t[0])) + '<b>' + esc(t[1]) + '</b></div>'; });
      h += '</div>';
      var last = vt[vt.length - 1][1];
      if (o.vp != null) { var dlt = last - o.vp; h += '<div class="mr-muted">지난달 마지막 평가 ' + o.vp + '점 → 이번 달 ' + last + '점 (' + (dlt >= 0 ? '+' : '') + dlt + ')</div>'; }
      if (o.sec && o.sec.length) {
        h += '<div style="margin-top:8px">';
        o.sec.forEach(function (p, i) { if (p == null) return; h += '<div class="mr-row"><div class="top">' + esc((o.sn ? MR.SEC2 : MR.SEC)[i]) + ' <span>' + p + '%</span></div>' + bar(p, tone(p)) + '</div>'; });
        h += '</div>';
      }
      if (o.ww && o.ww.length) {
        h += '<div style="margin-top:10px"><b style="font-size:14px">복습하면 좋은 단어</b><div class="mr-chips" style="margin-top:6px">';
        o.ww.forEach(function (w) { h += '<span class="mr-chip">' + esc((w[0] ? w[0] + ' ' : '') + w[1]) + (w[2] ? ' <small style="font-weight:400">' + esc(w[2]) + '</small>' : '') + '</span>'; });
        h += '</div></div>';
      }
    }
    h += '</div>';

    /* 4. 수업 관찰 */
    var ob = o.ob || [];
    if (ob.some(function (x) { return x; }) || o.cm) {
      h += '<div class="mr-card"><h2>수업 관찰</h2>';
      MR.OBS.forEach(function (x, i) {
        if (!ob[i]) return;
        h += '<div class="mr-obs"><div><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div><div class="mr-st">' + stars(ob[i]) + '<em>' + esc(MR.STAR_TXT[ob[i]] || '') + '</em></div></div>';
      });
      if (o.cm) h += '<div class="mr-say">💬 ' + para(o.cm) + '</div>';
      h += '</div>';
    }

    /* 5. 다음 달 목표 */
    if (o.nx || o.hp) {
      h += '<div class="mr-card"><h2>다음 달 목표</h2><div class="mr-goal">';
      if (o.nx) h += '<div><small>🎯 다음 달에 배울 내용</small>' + para(o.nx) + '</div>';
      if (o.hp) h += '<div><small>🏠 집에서 이렇게 도와주세요</small>' + para(o.hp) + '</div>';
      h += '</div></div>';
    }
    h += '</div><div class="mr-ft"><b>SAY &amp; SHINE</b><br>Every sound becomes a sentence<br><span style="opacity:.7">제작: 스텔라원장</span></div></div>';
    return h;
  };

  MR.copy = function (text) {
    function fb() { var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); return ok; }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fb(); });
    return Promise.resolve(fb());
  };
  window.MR = MR;
})();
