/* SAY & SHINE PHONICS — Teacher Dashboard (Korean admin UI) */
(function () {
  const SPL = window.SPL, html = SPL.html, I = SPL.Icon, Btn = SPL.Btn;
  const { useState, useMemo } = React;
  const clone = o => JSON.parse(JSON.stringify(o));
  const strip = u => { const o = {}; Object.keys(u).forEach(k => { if (k[0] !== '_') o[k] = u[k]; }); return clone(o); };

  /* Export helper: tries a download (works on GitHub Pages), always offers copy. */
  SPL.exportText = async (name, text, type) => {
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (e) {}
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: type || 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
    SPL.toast(copied ? `${name} 내용을 클립보드에 복사했습니다. (다운로드가 막힌 환경에서는 붙여넣기로 저장하세요)` : `${name} 다운로드를 시도했습니다.`);
  };
  const csv = rows => rows.map(r => r.map(c => { const s = c == null ? '' : String(c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');

  function Pin({ onOk }) {
    const [v, setV] = useState(''); const [err, setErr] = useState('');
    const ok = e => { e.preventDefault(); if (v === SPL.Store.get('pin', '0000')) onOk(); else setErr('PIN이 맞지 않습니다.'); };
    return html`<main class="pin"><form class="mbox ko" onSubmit=${ok}><h2>Teacher Dashboard</h2>
      <p>학생 정보 보호를 위해 교사용 PIN을 입력하세요. (처음 PIN: 0000 — 보안 탭에서 변경)</p>
      <input class="inp" type="password" inputmode="numeric" autofocus value=${v} onInput=${e => setV(e.target.value)} aria-label="PIN" style="font-size:28px;text-align:center;width:200px" />
      <div style="color:var(--coral);min-height:24px">${err}</div>
      <button class="btn gold" type="submit">열기</button></form></main>`;
  }

  SPL.Dashboard = function Dashboard({ go }) {
    const [unlocked, setUnlocked] = useState(() => !!SPL.unlocked);
    const [tab, setTab] = useState(0);
    if (!unlocked) return html`<${Pin} onOk=${() => { SPL.unlocked = true; setUnlocked(true); }} />`;
    const tabs = ['수업 설정', '콘텐츠 편집', '학생·반', '평가 기록', '수업 기록', '보안·데이터'];
    return html`<main class="dash">
      <header class="phead"><button class="tbtn" onClick=${() => go('home')}><${I} n="home" /><span class="lbl">Home</span></button><h1>Teacher Dashboard</h1>
        <span class="ko" style="font-size:14px">${SPL.Store.persistent ? '이 기기 브라우저에 저장' : '저장소 사용 불가: 창을 닫으면 사라집니다'}</span></header>
      <div class="dwrap">
        <div class="tabs">${tabs.map((t, i) => html`<button class=${'tab' + (i === tab ? ' on' : '')} onClick=${() => setTab(i)}>${t}</button>`)}</div>
        ${tab === 0 && html`<${Setup} go=${go} />`}
        ${tab === 1 && html`<${Content} />`}
        ${tab === 2 && html`<${Classes} />`}
        ${tab === 3 && html`<${Results} />`}
        ${tab === 4 && html`<${Lessons} />`}
        ${tab === 5 && html`<${Security} />`}
      </div></main>`;
  };

  function Setup({ go }) {
    const ctx = SPL.useCtx(); const s = ctx.settings; const set = ctx.setSettings; const D = SPL.D;
    const classes = SPL.getClasses(); const teams = s.teams || []; const ls = SPL.lesson(s.lessonId);
    return html`
      <div class="panel"><h2>레슨·반 선택</h2>
        <div class="frow"><label>레슨</label><select class="inp" value=${ls.id} onChange=${e => set({ lessonId: e.target.value })}>${D.lessons.map(l => html`<option value=${l.id}>${l.id} ${l.title}</option>`)}</select>
          <label>반</label><select class="inp" value=${SPL.currentClass(s).id} onChange=${e => set({ classId: e.target.value })}>${classes.map(c => html`<option value=${c.id}>${c.name}</option>`)}</select></div>
        <p class="help">수업 흐름(${ls.flow.length}단계) — 단계를 눌러 바로 시작합니다. 순서·구성은 콘텐츠 편집 → 레슨에서 바꿀 수 있습니다.</p>
        <div class="chips">${ls.flow.map((g, i) => html`<button class="chip" style="min-height:44px" onClick=${() => go('lesson', i)}>${i + 1}. ${D.scenes[g].title}</button>`)}</div></div>
      <div class="panel"><h2>시간·화면</h2>
        <div class="frow"><label>수업 시간(분)</label><input class="inp" type="number" min="10" max="120" value=${s.minutes || ls.minutes} onInput=${e => set({ minutes: +e.target.value })} style="width:100px" />
          <label>모범답안 강조</label>${[['basic', 'Basic'], ['standard', 'Standard'], ['advanced', 'Advanced']].map(([k, l]) => html`<button class=${'tab' + ((s.level || 'standard') === k ? ' on' : '')} onClick=${() => set({ level: k })}>${l}</button>`)}</div>
        <div class="frow"><label>Teacher/Kids 대화 띠</label><button class=${'tab' + (s.talk !== false ? ' on' : '')} onClick=${() => set({ talk: s.talk === false })}>${s.talk !== false ? '표시' : '숨김'}</button>
          <label>가이드 한국어 팁</label><button class=${'tab' + (s.showKo !== false ? ' on' : '')} onClick=${() => set({ showKo: s.showKo === false })}>${s.showKo !== false ? '표시' : '숨김'}</button></div></div>
      <div class="panel"><h2>팀 별 모으기</h2>
        <div class="frow">${[0, 2, 3, 4].map(n => html`<button class=${'tab' + (teams.length === n ? ' on' : '')} onClick=${() => set({ teams: n ? ['Sun', 'Moon', 'Star', 'Sky'].slice(0, n).map((name, i) => ({ name, n: (teams[i] || {}).n || 0 })) : [] })}>${n ? n + '팀' : '사용 안 함'}</button>`)}
          ${teams.length > 0 && html`<${Btn} cls="sm" icon="reset" onClick=${() => set({ teams: teams.map(t => Object.assign({}, t, { n: 0 })) })}>별 초기화</${Btn}>`}</div>
        <div class="frow">${teams.map((t, i) => html`<input class="inp" value=${t.name} onInput=${e => set({ teams: teams.map((x, j) => j === i ? Object.assign({}, x, { name: e.target.value }) : x) })} style="width:140px" />`)}</div></div>`;
  }

  function Content() {
    const ctx = SPL.useCtx(); const D = SPL.D;
    const [sec, setSec] = useState('words'); const [draft, setDraft] = useState(() => strip(D));
    const secs = [['words', '단어(이미지·음원·단서)'], ['letters', '글자(소리·동작·노래·질문)'], ['lessons', '레슨 구성·순서'], ['scenes', '활동 가이드'], ['frames', '말하기 문장 틀'], ['classroom', '교실 영어']];
    const save = () => { const ov = {}; ['words', 'letters', 'lessons', 'scenes', 'frames', 'classroom', 'assets'].forEach(k => { ov[k] = draft[k]; }); SPL.Store.set('data:qv' + SPL.bookId, ov); ctx.reload(); SPL.toast('저장했습니다 (이 기기). 원본 파일에 반영하려면 JSON 내보내기 후 data/qv' + SPL.bookId + '.json 을 교체하세요.'); };
    const W = draft.words;
    return html`<div class="panel"><h2>콘텐츠 편집 · ${D.book}</h2>
      <p class="help">이미지: ${D.assets.wordImages}<b>단어.png</b> · 노래 그림: ${D.assets.sceneImages}<b>song_a.jpg</b> · 단어 음원: ${D.assets.wordAudio}<b>단어.mp3</b> · 문장 음원: ${D.assets.sentenceAudio}<b>it_says_meow.mp3</b> · 낱소리: 선생님이 직접 (발음 카드)</p>
      <div class="tabs" style="margin-bottom:12px">${secs.map(([k, l]) => html`<button class=${'tab' + (sec === k ? ' on' : '')} onClick=${() => setSec(k)}>${l}</button>`)}</div>
      ${sec === 'words' ? html`<div class="scrollx"><table class="t"><thead><tr><th>id</th><th>단어</th><th>관사</th><th>이미지</th><th>음원</th><th>단서 문장</th><th>질문</th></tr></thead><tbody>
        ${Object.keys(W).map(id => html`<tr key=${id}><td>${id}</td>${['word', 'art', 'image', 'audio', 'clue', 'q'].map(f => html`<td><input class="inp" value=${W[id][f] || ''} onInput=${e => { const n = clone(draft); n.words[id][f] = e.target.value; setDraft(n); }} /></td>`)}</tr>`)}
        </tbody></table></div>`
      : html`<${JsonBox} key=${sec} value=${draft[sec]} onChange=${v => { const n = clone(draft); n[sec] = v; setDraft(n); }} help=${{ letters: '글자별 ipa, action(동작), mouth, tipKo(한국어 발음 팁), chant(교재 노래 4줄), qa(그림 질문/답), sightWords', lessons: '레슨별 letters, words(교재 단어 4개), flow(활동 순서: hello, peekaboo, meetLetter, yesNo, hideSeek, letterPop, firstLetter, singSay, traceWrite, spinSay, goodbye, soundBaskets, alphabetOrder, bingo, unitCheck)', scenes: '활동별 title, mode(참여 방식), objective, tipsKo, errors, correction, extension', frames: 'Spin & Say 문장 틀: {a} {w} = a bee, {ws} = bees, {A} {w} = A bee', classroom: '수업 시작·끝 교실 영어 [선생님, 학생]' }[sec]} />`}
      <div class="tools" style="margin-top:14px;position:sticky;bottom:0;background:#fff;padding:8px 0">
        <${Btn} cls="gold" icon="check" onClick=${save}>저장</${Btn}>
        <${Btn} icon="note" onClick=${() => { const o = strip(D); SPL.exportText('qv' + SPL.bookId + '.json', JSON.stringify(Object.assign(o, strip(draft)), null, 1), 'application/json'); }}>JSON 내보내기</${Btn}>
        <${Btn} icon="reset" onClick=${() => { SPL.Store.remove('data:qv' + SPL.bookId); ctx.reload(); setDraft(strip(D._base)); SPL.toast('원본 파일 내용으로 되돌렸습니다.'); }}>원본으로 되돌리기</${Btn}>
        ${D._edited && html`<span class="chip">이 기기에서 수정된 버전 사용 중</span>`}</div></div>`;
  }
  function JsonBox({ value, onChange, help }) {
    const [t, setT] = useState(() => JSON.stringify(value, null, 2)); const [err, setErr] = useState('');
    return html`<div><p class="help">${help}</p><textarea class="inp" style="min-height:420px" value=${t} onInput=${e => { setT(e.target.value); try { onChange(JSON.parse(e.target.value)); setErr(''); } catch (x) { setErr('JSON 형식 오류: ' + x.message); } }}></textarea>
      <div style="color:var(--coral)">${err}</div></div>`;
  }

  function Classes() {
    const [cs, setCs] = useState(SPL.getClasses()); const [names, setNames] = useState('');
    const save = n => { setCs(n); SPL.Store.set('classes', n); };
    return html`<div class="panel"><h2>학생·반 관리</h2><p class="help">학생 이름은 이 기기에만 저장됩니다. 랜덤 선택은 모든 학생이 한 번씩 뽑힐 때까지 중복되지 않습니다.</p>
      ${cs.map((c, ci) => html`<div class="panel" style="background:var(--cream);margin-bottom:10px">
        <div class="frow"><input class="inp" value=${c.name} onInput=${e => save(cs.map((x, j) => j === ci ? Object.assign({}, x, { name: e.target.value }) : x))} />
          <span class="counter">${c.students.length}명</span>
          ${cs.length > 1 && html`<button class="btn sm" onClick=${() => save(cs.filter((_, j) => j !== ci))}>반 삭제</button>`}</div>
        <div class="roster">${c.students.map(s => html`<span class="rchip">${s.name} <button aria-label=${s.name + ' 삭제'} onClick=${() => save(cs.map((x, j) => j === ci ? Object.assign({}, x, { students: x.students.filter(y => y.id !== s.id) }) : x))}>×</button></span>`)}</div>
        <div class="frow" style="margin-top:8px"><input class="inp" placeholder="학생 이름 (쉼표로 여러 명)" value=${names} onInput=${e => setNames(e.target.value)} style="flex:1" />
          <${Btn} cls="sm" onClick=${() => { const add = names.split(/[,\n]/).map(x => x.trim()).filter(Boolean).map(n => ({ id: SPL.uid(), name: n })); save(cs.map((x, j) => j === ci ? Object.assign({}, x, { students: x.students.concat(add) }) : x)); setNames(''); }}>추가</${Btn}></div>
      </div>`)}
      <${Btn} onClick=${() => save(cs.concat({ id: SPL.uid(), name: '새 반', students: [] }))}>+ 반 추가</${Btn}></div>`;
  }

  function Results() {
    const all = SPL.Store.get('results', []); const cs = SPL.getClasses();
    const [cf, setCf] = useState(''); const [sf, setSf] = useState(''); const [rows, setRows] = useState(all);
    const list = rows.filter(r => (!cf || r.classId === cf) && (!sf || r.name.includes(sf))).slice().reverse();
    const exitLog = SPL.Store.get('exitLog', []).filter(x => !cf || x.classId === cf);
    const speak = SPL.Store.get('speakLog', []).filter(x => !cf || x.classId === cf);
    const F = [['name', '글자 이름'], ['sound', '글자 소리'], ['word', '단어']];
    const avg = f => { const v = list.map(r => r.pct && r.pct[f]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const exp = () => SPL.exportText('stella_phonics_results.csv', csv([['날짜', '반', '학생', '레슨', '이름%', '소리%', '단어%'], ...list.map(r => [r.date, r.className, r.name, r.lesson + ' ' + r.title, r.pct.name, r.pct.sound, r.pct.word])]), 'text/csv');
    const ex = {}; exitLog.forEach(x => { const e = ex[x.name] = ex[x.name] || { ok: 0, n: 0 }; e.n++; if (x.ok) e.ok++; });
    return html`<div class="panel"><h2>Unit Check 결과</h2>
      <div class="frow"><select class="inp" value=${cf} onChange=${e => setCf(e.target.value)}><option value="">전체 반</option>${cs.map(c => html`<option value=${c.id}>${c.name}</option>`)}</select>
        <input class="inp" placeholder="학생 이름 검색" value=${sf} onInput=${e => setSf(e.target.value)} /><${Btn} cls="gold sm" icon="note" onClick=${exp}>CSV 내보내기</${Btn}></div>
      ${list.length === 0 ? html`<p class="help">아직 저장된 평가가 없습니다. 각 Review 레슨의 Unit Check에서 저장하세요.</p>` : html`
        <div style="display:grid;gap:6px;margin:10px 0">${F.map(([f, l]) => { const a = avg(f); return html`<div class="domrow"><span>${l}</span><div class="bar"><i style=${'width:' + (a || 0) + '%'}></i></div><span>${a == null ? '—' : a + '%'}</span></div>`; })}</div>
        <div class="scrollx"><table class="t"><thead><tr><th>날짜</th><th>반</th><th>학생</th><th>레슨</th>${F.map(([, l]) => html`<th>${l}</th>`)}<th></th></tr></thead><tbody>
          ${list.map(r => html`<tr><td style="white-space:nowrap">${r.date}</td><td>${r.className}</td><td>${r.name}</td><td>${r.title}</td>${F.map(([f]) => html`<td class="num">${r.pct[f] == null ? '—' : r.pct[f] + '%'}</td>`)}
            <td><button class="btn sm" onClick=${() => { const n = all.filter(x => x.id !== r.id); SPL.Store.set('results', n); setRows(n); }}>삭제</button></td></tr>`)}</tbody></table></div>`}
      <h2 style="margin-top:18px">Exit Ticket (매 수업 마무리)</h2>
      <div class="roster">${Object.entries(ex).map(([n, e]) => html`<span class="rchip">${n} · ${e.ok}/${e.n}</span>`)}</div>
      <h2 style="margin-top:18px">발화 기록 (교사 확인)</h2>
      <div class="roster">${Object.entries(speak.reduce((m, x) => (m[x.name] = (m[x.name] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).map(([n, c]) => html`<span class="rchip">${n} · ${c}회</span>`)}</div>
    </div>`;
  }

  function Lessons() {
    const [log, setLog] = useState(SPL.Store.get('lessonLog', [])); const [note, setNote] = useState('');
    const ctx = SPL.useCtx(); const cls = SPL.currentClass(ctx.settings); const ls = SPL.lesson(ctx.settings.lessonId);
    const add = () => { const n = log.concat({ id: SPL.uid(), date: SPL.today(), classId: cls.id, className: cls.name, lesson: ls.id, title: ls.title, note }); setLog(n); SPL.Store.set('lessonLog', n); setNote(''); };
    return html`<div class="panel"><h2>반별 수업 진행 기록</h2>
      <p class="help">수업 마지막 Goodbye 화면의 '수업 기록 저장'으로 자동 추가됩니다.</p>
      <div class="frow"><input class="inp" placeholder=${cls.name + ' 메모'} value=${note} onInput=${e => setNote(e.target.value)} style="flex:1" /><${Btn} cls="sm" onClick=${add}>기록 추가</${Btn}>
        <${Btn} cls="sm" icon="note" onClick=${() => SPL.exportText('stella_lesson_log.csv', csv([['날짜', '반', '레슨', 'Exit Ticket', '팀 별', '메모'], ...log.map(r => [r.date, r.className, r.lesson + ' ' + (r.title || ''), r.exit || '', r.teams || '', r.note || ''])]), 'text/csv')}>CSV</${Btn}></div>
      <div class="scrollx"><table class="t"><thead><tr><th>날짜</th><th>반</th><th>레슨</th><th>Exit</th><th>메모</th><th></th></tr></thead><tbody>
        ${log.slice().reverse().map(r => html`<tr><td style="white-space:nowrap">${r.date}</td><td>${r.className}</td><td>${r.lesson} ${r.title || ''}</td><td>${r.exit || ''}</td><td>${r.note || ''}</td>
          <td><button class="btn sm" onClick=${() => { const n = log.filter(x => x.id !== r.id); setLog(n); SPL.Store.set('lessonLog', n); }}>삭제</button></td></tr>`)}</tbody></table></div></div>`;
  }

  function Security() {
    const [p, setP] = useState('');
    return html`<div class="panel"><h2>보안·데이터</h2>
      <p class="help">현재 버전은 이 기기의 브라우저(LocalStorage)에만 저장하며, 서버로 전송하지 않습니다. 여러 기기에서 공유하려면 js/core.js 의 Store 어댑터를 로그인·데이터베이스 API로 교체하면 됩니다. PIN은 화면 잠금 용도이며 실제 보안(암호화)은 아닙니다.</p>
      <div class="frow"><label>새 PIN</label><input class="inp" type="password" inputmode="numeric" value=${p} onInput=${e => setP(e.target.value)} />
        <${Btn} cls="sm" onClick=${() => { if (p.length >= 4) { SPL.Store.set('pin', p); setP(''); SPL.toast('PIN을 변경했습니다.'); } else SPL.toast('PIN은 4자리 이상으로 입력하세요.'); }}>변경</${Btn}></div>
      <div class="frow"><${Btn} cls="sm" icon="note" onClick=${() => { const o = {}; SPL.Store.keys().forEach(k => { o[k] = SPL.Store.get(k); }); delete o.pin; SPL.exportText('stella_phonics_backup.json', JSON.stringify(o, null, 2), 'application/json'); }}>전체 백업 내보내기</${Btn}>
        <${Btn} cls="coral sm" icon="reset" onClick=${() => { if (SPL._confirmReset) { SPL.Store.keys().forEach(k => SPL.Store.remove(k)); SPL.toast('모든 기록을 삭제했습니다. 새로고침하세요.'); SPL._confirmReset = false; } else { SPL._confirmReset = true; SPL.toast('한 번 더 누르면 이 기기의 모든 기록(학생·평가·설정)이 삭제됩니다.'); } }}>모든 기록 삭제</${Btn}></div></div>`;
  }
})();
