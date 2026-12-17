/* SAY & SHINE PHONICS — app shell, routing, lesson runner */
(function () {
  const SPL = window.SPL, html = SPL.html, I = SPL.Icon, Btn = SPL.Btn;
  const { useState, useEffect, useRef, useMemo, useCallback } = React;

  class Boundary extends React.Component {
    constructor(p) { super(p); this.state = { err: null }; }
    static getDerivedStateFromError(err) { return { err }; }
    componentDidCatch(err) { console.error(err); }
    render() {
      if (this.state.err) return html`<div class="act"><div class="body" style="text-align:center">
        <div class="prompt">This activity could not open.</div><div class="sub ko">데이터를 확인해 주세요: ${String(this.state.err.message || this.state.err)}</div>
        <div class="tools" style="justify-content:center"><${Btn} cls="gold" icon="reset" onClick=${() => this.setState({ err: null })}>Try again</${Btn}></div></div></div>`;
      return this.props.children;
    }
  }
  const route = () => (location.hash || '#home').slice(1) || 'home';

  function App() {
    const [ready, setReady] = useState(false); const [err, setErr] = useState(null); const [ver, setVer] = useState(0);
    const [r, setR] = useState(route());
    const [settings, setS] = useState(() => SPL.Store.get('settings', { showKo: true, level: 'standard', talk: true, lessonId: 'U1L1' }));
    const setSettings = useCallback(p => setS(s => { const n = Object.assign({}, s, p); SPL.Store.set('settings', n); return n; }), []);
    const load = useCallback(async () => {
      try { SPL.setData(await SPL.loadData()); setReady(true); setVer(v => v + 1); }
      catch (e) { setErr('데이터를 불러오지 못했습니다 (' + e.message + '). 웹 서버(GitHub Pages 등)에서 열어 주세요.'); }
    }, []);
    useEffect(() => {
      load();
      const h = () => { SPL.Audio.stop(); setR(route()); };
      addEventListener('hashchange', h); return () => removeEventListener('hashchange', h);
    }, []);
    const go = useCallback((name, step) => {
      SPL.Audio.stop();
      if (name === 'lesson') SPL.pendingStep = step;
      if (location.hash !== '#' + name) location.hash = name;
      setR(name);
    }, []);
    if (err) return html`<div class="boot"><div class="boot-logo">SAY & SHINE PHONICS</div><div class="boot-msg ko">${err}</div></div>`;
    if (!ready) return html`<div class="boot"><div class="boot-logo">SAY & SHINE PHONICS</div><div class="boot-sub">Learn Sounds. Understand English. Speak Naturally.</div><div class="boot-msg">Loading…</div></div>`;
    const ctx = { settings, setSettings, go, reload: load, ver };
    let view;
    if (r === 'teacher-window') view = html`<${SPL.TeacherWindow} />`;
    else if (r === 'lesson') view = html`<${Lesson} key=${settings.lessonId + ver} />`;
    else if (r === 'review') view = html`<${SPL.ReviewZone} go=${go} />`;
    else if (r === 'homepractice') view = html`<${SPL.HomePractice} go=${go} />`;
    else if (r === 'dashboard') view = html`<${SPL.Dashboard} go=${go} />`;
    else view = html`<${SPL.Home} go=${go} />`;
    return html`<${SPL.Ctx.Provider} value=${ctx}><${Boundary} key=${r}>${view}</${Boundary}><${SoundCard} /><${SPL.Toasts} /></${SPL.Ctx.Provider}>`;
  }

  /* Letter-sound card: the teacher says the sound (no recorded phonemes needed) */
  function SoundCard() {
    const [k, setK] = useState(null); const [ko, setKo] = useState(false);
    useEffect(() => {
      SPL.onSoundCard = x => { setK(x); setKo(false); };
      const esc = e => { if (e.key === 'Escape') setK(null); };
      addEventListener('keydown', esc);
      return () => { SPL.onSoundCard = null; removeEventListener('keydown', esc); };
    }, []);
    if (!k) return null; const L = SPL.Lt(k);
    return html`<div class="scback" onClick=${() => setK(null)}><div class="soundcard" role="dialog" aria-label="letter sound" onClick=${e => e.stopPropagation()}>
      <button class="sc-x" aria-label="close" onClick=${() => setK(null)}><${I} n="close" /></button>
      <div class="sc-l">${L.upper}${L.lower}</div>
      <div class="sc-ipa">/${L.ipa}/</div>
      <div class="sc-who">Teacher, say the sound! · Everyone, say it!</div>
      <div class="sc-row"><div><b>Mouth</b>${L.mouth}</div><div><b>Action</b>${L.action}</div></div>
      <div class="sc-words">${L.words.map(id => html`<button class="sc-w" onClick=${() => SPL.Audio.word(id)}><${SPL.Photo} id=${id} reveal=${true} /><span>${SPL.W(id).word}</span></button>`)}</div>
      <div class="tools" style="justify-content:center">
        <button class="btn sm" onClick=${() => setKo(!ko)}>${ko ? '한국어 팁 닫기' : '한국어 발음 팁'}</button>
        <button class="btn solid sm" onClick=${() => setK(null)}><${I} n="check" />OK</button></div>
      ${ko && html`<div class="sc-ko ko">${L.tipKo}</div>`}
    </div></div>`;
  }

  function Lesson() {
    const ctx = SPL.useCtx(); const { settings, setSettings, go } = ctx;
    const ls = SPL.lesson(settings.lessonId);
    const flow = ls.flow;
    const [pos, setPos] = useState(() => {
      const ps = SPL.pendingStep; SPL.pendingStep = null;
      if (typeof ps === 'number') return Math.min(ps, flow.length - 1);
      return Math.min(SPL.Store.get('pos:' + ls.id, 0), flow.length - 1);
    });
    const [rk, setRk] = useState(0); const [guide, setGuide] = useState(false); const [picker, setPicker] = useState(false);
    const [info, setInfo] = useState(SPL.guideInfo);
    const [t0] = useState(Date.now()); const [now, setNow] = useState(Date.now());
    const gid = flow[pos]; const sc = SPL.D.scenes[gid] || { title: gid };
    useEffect(() => { SPL.onGuideInfo = setInfo; return () => { SPL.onGuideInfo = null; }; }, []);
    useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
    useEffect(() => { SPL.Store.set('pos:' + ls.id, pos); SPL.Audio.stop(); }, [pos]);
    const move = useCallback(d => setPos(p => Math.max(0, Math.min(flow.length - 1, p + d))), [flow.length]);
    useEffect(() => {
      const k = e => {
        if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); move(1); }
        if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); move(-1); }
        if (e.key === 'Escape') setGuide(false);
      };
      addEventListener('keydown', k); return () => removeEventListener('keydown', k);
    }, [move]);
    /* teacher window sync */
    const ch = useRef(null); const stRef = useRef(null);
    stRef.current = { type: 'state', gid, title: sc.title, lesson: ls.id + ' ' + ls.title, index: pos, total: flow.length, talk: info.talk, ko: info.ko };
    const post = () => { try { ch.current && ch.current.postMessage(stRef.current); } catch (e) {} };
    useEffect(post, [pos, info]);
    useEffect(() => {
      if (!('BroadcastChannel' in window)) return;
      const c = ch.current = new BroadcastChannel('stella-phonics');
      c.onmessage = e => { if (!e.data) return; if (e.data.type === 'hello') post(); if (e.data.type === 'nav') move(e.data.dir); };
      return () => c.close();
    }, [move]);
    const openWindow = () => { let w = null; try { w = window.open(location.pathname + '#teacher-window', 'stellaTeacher', 'width=560,height=900'); } catch (e) {} if (!w) SPL.toast('새 창을 열 수 없는 환경입니다. GitHub Pages 주소에서 열면 교사용 별도 창을 쓸 수 있습니다.'); else setTimeout(post, 800); };
    const full = () => { try { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen().catch(() => SPL.toast('이 환경에서는 전체 화면이 막혀 있습니다. 브라우저 F11 키를 사용하세요.')); } catch (e) { SPL.toast('전체 화면을 지원하지 않는 환경입니다.'); } };
    const teams = settings.teams || []; const teamColors = ['var(--coral)', 'var(--sky)', 'var(--mint)', 'var(--berry)'];
    const star = i => setSettings({ teams: teams.map((t, j) => j === i ? Object.assign({}, t, { n: t.n + 1 }) : t) });
    const mins = settings.minutes || ls.minutes; const el = Math.floor((now - t0) / 1000);
    const C = SPL.S[gid];
    return html`<div class="shell">
      <header>
        <div class="top">
          <button class="brand" onClick=${() => go('home')} aria-label="Home"><svg class="star" viewBox="0 0 24 24" fill="#e7b23c"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><span>SAY & SHINE<small>PHONICS</small></span></button>
          <div class="crumb"><span class="unit">${ls.id === 'WRAP' ? 'Wrap-up' : `U${ls.unit} ${ls.type === 'review' ? 'Review' : 'L' + ls.lesson}`} · ${ls.title}</span><span class="act">${pos + 1}. ${sc.title}</span></div>
          <span class="tbtn" title="수업 시간" style=${el > mins * 60 ? 'background:var(--coral)' : ''}><${I} n="timer" /><span class="lbl">${Math.floor(el / 60)}:${String(el % 60).padStart(2, '0')} / ${mins}:00</span></span>
          ${teams.length > 0 && html`<div class="teams">${teams.map((t, i) => html`<div class="team" style=${'background:' + teamColors[i]}>${t.name} ★${t.n}<button aria-label=${'add star ' + t.name} onClick=${() => star(i)}>+</button></div>`)}</div>`}
          <button class="tbtn" onClick=${() => setPicker(true)} title="랜덤 학생"><${I} n="dice" /><span class="lbl">Pick</span></button>
          <button class=${'tbtn' + (settings.talk !== false ? ' on' : '')} onClick=${() => setSettings({ talk: settings.talk === false })} title="Teacher/Kids talk strip"><${I} n="note" /><span class="lbl">Talk</span></button>
          <button class=${'tbtn' + (guide ? ' on' : '')} onClick=${() => setGuide(!guide)} aria-pressed=${guide}><${I} n="guide" /><span class="lbl">Teacher Guide</span></button>
          <button class="tbtn" onClick=${full} aria-label="fullscreen"><${I} n="full" /></button>
        </div>
        <div class="prog" aria-hidden="true"><i style=${'width:' + Math.round((pos + 1) / flow.length * 100) + '%'}></i></div>
      </header>
      <div class="stage">
        ${C ? html`<${Boundary} key=${gid + pos + rk}><${C} ls=${ls} /></${Boundary}>` : html`<div class="act"><div class="prompt">Missing scene: ${gid}</div></div>`}
        ${guide && html`<${SPL.GuidePanel} gid=${gid} title=${sc.title} talk=${info.talk} extraKo=${info.ko} onClose=${() => setGuide(false)} onWindow=${openWindow} />`}
      </div>
      <footer class="bottom">
        <button class="navbtn" disabled=${pos === 0} onClick=${() => move(-1)}><${I} n="left" />Prev</button>
        <nav class="steps" aria-label="Lesson flow">${flow.map((g, i) => html`<button key=${i} class=${'stepdot' + (i === pos ? ' cur' : i < pos ? ' done' : '')} title=${SPL.D.scenes[g].title} onClick=${() => setPos(i)}>${i + 1}</button>`)}</nav>
        <button class="tbtn" style="background:var(--cream2);color:var(--navy)" onClick=${() => { SPL.Audio.stop(); setRk(rk + 1); }} title="활동 초기화"><${I} n="reset" /><span class="lbl">Reset</span></button>
        <button class="navbtn next" disabled=${pos === flow.length - 1} onClick=${() => move(1)}>Next<${I} n="right" /></button>
      </footer>
      ${picker && html`<${SPL.RandomPicker} onClose=${() => setPicker(false)} />`}
    </div>`;
  }

  ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
})();
