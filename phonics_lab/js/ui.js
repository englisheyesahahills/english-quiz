/* SAY & SHINE PHONICS — shared UI components */
(function () {
  const SPL = window.SPL, html = SPL.html;
  const { useState, useEffect, useRef, useContext, createContext } = React;
  SPL.Ctx = createContext(null);
  SPL.useCtx = () => useContext(SPL.Ctx);

  /* ---------- icons ---------- */
  const P = {
    speaker: 'M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z',
    slow: 'M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-6-6V4zm0 4v4l3 2 1-1.6-2-1.3V8h-2z',
    eye: 'M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z',
    eyeoff: 'M3 4.3 4.3 3 21 19.7 19.7 21l-3.2-3.2A10.6 10.6 0 0 1 12 19C6 19 2 12 2 12a18 18 0 0 1 4.3-5.2L3 4.3zM12 5c6 0 10 7 10 7a18 18 0 0 1-2.9 3.9l-3.2-3.2A4 4 0 0 0 11.3 8.1L8.9 5.6A9.8 9.8 0 0 1 12 5z',
    shuffle: 'M17 3l4 4-4 4V8h-2.5l-7 8H4v-2h2.6l7-8H17V3zm0 10l4 4-4 4v-3h-3.4l-2.2-2.5 1.3-1.5 1.8 2H17v-3zM4 6h3.5l2.2 2.5-1.3 1.5L6.6 8H4V6z',
    repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
    zoom: 'M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm-1 2h2v2h2v2h-2v2H9v-2H7V9h2V7z',
    home: 'M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z',
    left: 'M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z', right: 'M8.6 5.4 10 4l8 8-8 8-1.4-1.4 6.6-6.6z',
    guide: 'M5 3h11l3 3v15H5V3zm2 4v2h10V7H7zm0 4v2h10v-2H7zm0 4v2h7v-2H7z',
    full: 'M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4z',
    dice: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 3.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-4 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
    star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z',
    reset: 'M12 4a8 8 0 1 1-7.7 10h2.1A6 6 0 1 0 12 6v3L7.5 5 12 1v3z',
    check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
    pen: 'M3 17.2V21h3.8L17.8 10l-3.8-3.8L3 17.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8L20.7 7z',
    eraser: 'M16.2 3.6 21.4 8.8a2 2 0 0 1 0 2.8L13 20H21v2H8l-5.4-5.4a2 2 0 0 1 0-2.8L13.4 3.6a2 2 0 0 1 2.8 0zM5 15.2 9.8 20H11l3.2-3.2-4.8-4.8L5 15.2z',
    play: 'M8 5v14l11-7z', close: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z',
    win: 'M3 4h18v16H3V4zm2 4v10h14V8H5z', book: 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4V4zm16 0h-4a3 3 0 0 0-1 .2V18a2 2 0 0 1 1-.3h4V4z',
    hl: 'M15 3l6 6-9 9H6v-6l9-9zm-9 17h14v2H6z', next: 'M5 6l9 6-9 6V6zm11 0h3v12h-3z', timer: 'M9 1h6v2H9V1zm3 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 3v6l4 2 .8-1.6L13 13V8h-2z',
    cam: 'M9 4l-1.8 2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4H9zm3 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    note: 'M3 3h18v18H3V3zm2 2v14h14V5H5zm2 3h10v2H7V8zm0 4h10v2H7v-2z',
    up: 'M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z',
    down: 'M22 3h-4v12h4V3zM2 14a2 2 0 0 0 2 2h6.3l-1 4.6v.3c0 .4.2.8.4 1.1l1.1 1L17.4 16.4c.4-.4.6-.9.6-1.4V5a2 2 0 0 0-2-2H7a2 2 0 0 0-1.8 1.2l-3 7.1c-.1.2-.2.5-.2.7v2z'
  };
  SPL.Icon = ({ n }) => html`<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d=${P[n] || ''}/></svg>`;
  const I = SPL.Icon;

  /* ---------- photo with clear placeholder ---------- */
  SPL.Photo = function Photo({ id, entry, src, reveal, label }) {
    const e = entry || (id ? SPL.W(id) : null);
    const s = src || SPL.img(e);
    const [bad, setBad] = useState(!s);
    useEffect(() => setBad(!s), [s]);
    const file = (s || '').split('/').pop();
    return html`<div class="ph">
      ${!bad && html`<img src=${s} alt=${reveal && e ? e.word : 'picture'} draggable="false" onError=${() => setBad(true)} />`}
      ${bad && html`<div class="miss" role="img" aria-label="image placeholder"><${I} n="cam" />
        <b>${reveal ? (label || (e && e.word) || '') : 'Photo'}</b><span>${reveal ? file : 'image file needed'}</span></div>`}
    </div>`;
  };

  /* ---------- word card ---------- */
  SPL.Card = function Card({ id, onClick, state, showWord, speak = true, badge, children, label }) {
    const e = SPL.W(id);
    return html`<div class=${'card ' + (state || '')}>
      ${speak && html`<button class="spk" aria-label="play word" onClick=${ev => { ev.stopPropagation(); SPL.Audio.word(id); }}><${I} n="speaker" /></button>`}
      <button style="display:block;padding:0;width:100%" aria-label=${showWord ? e.word : 'picture card'} onClick=${() => onClick && onClick(id)}>
        <${SPL.Photo} entry=${e} reveal=${showWord} />
      </button>
      ${showWord !== undefined && html`<div class=${'w' + (showWord ? '' : ' hide')}>${label || e.word}</div>`}
      ${badge != null && html`<div class="badge">${badge}</div>`}
      ${children}
    </div>`;
  };

  /* ---------- Teacher-talk strip: T line -> Kids line ---------- */
  SPL.Talk = function Talk({ lines }) {
    const ctx = SPL.useCtx();
    const [i, setI] = useState(0);
    useEffect(() => setI(0), [lines && lines.map(l => l[0]).join('|')]);
    if (!lines || !lines.length) return null;
    const on = ctx.settings.talk !== false;
    if (!on) return html`<div class="talk off"><button class="tbtn mini" onClick=${() => ctx.setSettings({ talk: true })}><${I} n="note" />Talk</button></div>`;
    const [t, k] = lines[Math.min(i, lines.length - 1)];
    return html`<div class="talk" aria-label="classroom talk">
      <button class="bub t" onClick=${() => SPL.Audio.text(t)}><span class="who">Teacher</span>${t}</button>
      <span class="arrow" aria-hidden="true">→</span>
      <button class="bub k" onClick=${() => k && !/^[(/]/.test(k) && SPL.Audio.text(k.split(' / ')[0])}><span class="who">Kids</span>${k}</button>
      <div class="tnav">
        <span class="counter">${Math.min(i, lines.length - 1) + 1}/${lines.length}</span>
        <button class="tbtn mini" aria-label="next talk" onClick=${() => setI((i + 1) % lines.length)}><${I} n="next" /></button>
        <button class="tbtn mini" aria-label="hide talk" onClick=${() => ctx.setSettings({ talk: false })}><${I} n="eyeoff" /></button>
      </div>
    </div>`;
  };

  /* ---------- activity frame ---------- */
  SPL.guideInfo = { talk: [], ko: [] };
  SPL.Act = function Act({ gid, title, tabs, tab, onTab, tools, children, note, talk, ko }) {
    const g = (SPL.D.scenes || {})[gid] || {};
    const sig = JSON.stringify([talk, ko]);
    useEffect(() => { SPL.guideInfo = { talk: talk || [], ko: ko || [] }; SPL.onGuideInfo && SPL.onGuideInfo(SPL.guideInfo); }, [sig]);
    return html`<section class="act" aria-label=${title || g.title}>
      <div class="acthead">
        <h1>${title || g.title}</h1>
        ${g.mode && html`<span class="mode"><${I} n="star" />${g.mode}</span>`}
        <div style="flex:1"></div>
        ${tools && html`<div class="tools">${tools}</div>`}
      </div>
      ${tabs && html`<div class="tabs" role="tablist">${tabs.map((t, i) => html`<button role="tab" aria-selected=${i === tab} class=${'tab' + (i === tab ? ' on' : '')} onClick=${() => onTab(i)}>${t}</button>`)}</div>`}
      ${note && html`<div class="note">${note}</div>`}
      <div class="body">${children}</div>
      ${talk && html`<${SPL.Talk} lines=${talk} />`}
    </section>`;
  };

  SPL.Btn = ({ icon, children, onClick, cls = '', title, disabled }) => html`<button class=${'btn ' + cls} onClick=${onClick} title=${title} disabled=${disabled}>${icon && html`<${I} n=${icon} />`}${children}</button>`;

  /* ---------- feedback (no negative sounds) ---------- */
  SPL.Feedback = ({ fb }) => html`<div class=${'fb ' + (fb ? fb.kind : '')} aria-live="polite">${fb ? fb.text : ''}</div>`;
  SPL.good = (setFb, text) => { setFb({ kind: 'good', text: text || SPL.pick(['Great listening!', 'You got it!', 'Well done!', 'Excellent!']) }); SPL.Audio.praise(); };
  SPL.tryAgain = (setFb, text) => { setFb({ kind: 'try', text: text || 'Good try! Listen again.' }); SPL.Audio.again(); };

  /* ---------- reveal ---------- */
  SPL.Reveal = function Reveal({ label = 'Show answer', children, open: o }) {
    const [open, setOpen] = useState(!!o);
    return open ? html`<div class="reveal">${children}<div style="margin-top:6px"><${SPL.Btn} cls="sm" icon="eyeoff" onClick=${() => setOpen(false)}>Hide</${SPL.Btn}></div></div>`
      : html`<div><${SPL.Btn} cls="gold" icon="eye" onClick=${() => setOpen(true)}>${label}</${SPL.Btn}></div>`;
  };

  /* Basic → Standard → Advanced, one at a time */
  SPL.Answers = function Answers({ answers }) {
    const [n, setN] = useState(0);
    const ctx = SPL.useCtx();
    const lv = [['basic', 'Basic'], ['standard', 'Standard'], ['advanced', 'Advanced']];
    useEffect(() => setN(0), [answers]);
    const target = (ctx && ctx.settings.level) || 'standard';
    return html`<div class="reveal" style="display:grid;gap:6px">
      ${lv.slice(0, n).map(([k, l]) => html`<div style=${k === target ? 'background:#fff4cf;border-radius:10px;padding:2px 8px' : 'padding:2px 8px'}>
        <span class="lv">${l}</span> ${answers[k]}
        <button class="btn sm" style="margin-left:8px" aria-label="listen" onClick=${() => SPL.Audio.text(answers[k])}><${I} n="speaker" /></button></div>`)}
      <div class="tools">
        ${n < 3 && html`<${SPL.Btn} cls="gold sm" icon="eye" onClick=${() => setN(n + 1)}>Show ${lv[n][1]} answer</${SPL.Btn}>`}
        ${n > 0 && html`<${SPL.Btn} cls="sm" icon="eyeoff" onClick=${() => setN(0)}>Hide</${SPL.Btn}>`}
      </div>
    </div>`;
  };

  /* ---------- think timer (wait time) ---------- */
  SPL.ThinkTimer = function ThinkTimer({ sec = 5 }) {
    const [t, setT] = useState(0);
    useEffect(() => { if (t <= 0) return; const id = setTimeout(() => setT(t - 1), 1000); return () => clearTimeout(id); }, [t]);
    return t > 0 ? html`<span class="think" aria-live="polite">${t}</span>`
      : html`<${SPL.Btn} icon="timer" onClick=${() => setT(sec)}>Think time ${sec}s</${SPL.Btn}>`;
  };

  /* ---------- Lumi mascot ---------- */
  SPL.Lumi = function Lumi({ msg }) {
    const [bad, setBad] = useState(false);
    const src = (SPL.D && SPL.D.assets.lumi) || 'assets/images/lumi/lumi.png';
    return html`<div class="lumi">
      <div class="av">${!bad ? html`<img src=${src} alt="Lumi" onError=${() => setBad(true)} />`
        : html`<svg viewBox="0 0 100 100" width="100%" height="100%" aria-label="Lumi"><circle cx="50" cy="50" r="50" fill="#fbf5e6"/><path d="M50 14l9 20 22 3-16 15 4 22-19-10-19 10 4-22-16-15 22-3z" fill="#e7b23c"/><circle cx="43" cy="44" r="3.5" fill="#16264a"/><circle cx="57" cy="44" r="3.5" fill="#16264a"/><path d="M43 54q7 6 14 0" stroke="#16264a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`}</div>
      <div class="bubble">${msg}</div>
    </div>`;
  };

  /* ---------- teacher guide ---------- */
  SPL.GuideBody = function GuideBody({ gid, talk, extraKo, showKo }) {
    const g = (SPL.D.scenes || {})[gid];
    if (!g) return html`<p>이 활동의 가이드가 없습니다 (data/qv1a.json → scenes.${gid}).</p>`;
    const L = ({ a }) => html`<ul>${(a || []).map(t => html`<li><span>${t}</span></li>`)}</ul>`;
    return html`<div>
      <div class="mode" style="margin-top:4px"><${I} n="star" />${g.mode}</div>
      <h4>Activity Objective</h4><p style="margin:0">${g.objective}</p>
      <h4>Teacher's Script → Expected Response</h4>
      <ul>${(talk || []).map(([t, k]) => html`<li><button class="say" aria-label="listen" onClick=${() => SPL.Audio.text(t)}><${I} n="speaker" /></button><span><b>T:</b> ${t}<br/><span style="color:var(--goldInk)"><b>Ss:</b> ${k}</span></span></li>`)}</ul>
      ${showKo && html`<h4>Common Errors (예상 오류)</h4><div class="ko"><${L} a=${g.errors} /></div>`}
      <h4>Correction Guide</h4><${L} a=${g.correction} />
      <h4>Extension Activity</h4><p style="margin:0">${g.extension}</p>
      ${showKo && html`<h4>Teaching Tips (한국어)</h4><div class="ko"><${L} a=${(extraKo || []).concat(g.tipsKo || [])} /></div>`}
    </div>`;
  };
  SPL.GuidePanel = function GuidePanel({ gid, title, talk, extraKo, onClose, onWindow }) {
    const ctx = SPL.useCtx();
    const showKo = ctx.settings.showKo !== false;
    return html`<aside class="guide" aria-label="Teacher Guide">
      <header><h3>Teacher Guide · ${title}</h3>
        <button class="tbtn" onClick=${() => ctx.setSettings({ showKo: !showKo })} title="한국어 팁">${showKo ? '한글 ON' : '한글 OFF'}</button>
        <button class="tbtn" onClick=${onWindow} title="교사용 별도 창"><${I} n="win" /></button>
        <button class="tbtn" onClick=${onClose} aria-label="close"><${I} n="close" /></button></header>
      <div class="gbody"><${SPL.GuideBody} gid=${gid} talk=${talk} extraKo=${extraKo} showKo=${showKo} /></div>
    </aside>`;
  };

  /* ---------- classes, random picker (no repeats until everyone had a turn) ---------- */
  SPL.getClasses = () => SPL.Store.get('classes', [
    { id: 'demo', name: '데모반', students: ['Amy', 'Ben', 'Chloe', 'Daniel', 'Ella', 'Finn', 'Grace', 'Henry'].map((n, i) => ({ id: 's' + i, name: n })) }
  ]);
  SPL.currentClass = (settings) => { const cs = SPL.getClasses(); return cs.find(c => c.id === settings.classId) || cs[0]; };
  SPL.pickStudent = (cls) => {
    if (!cls || !cls.students.length) return null;
    const key = 'bag:' + cls.id;
    let bag = SPL.Store.get(key, []).filter(id => cls.students.some(s => s.id === id));
    const last = SPL.Store.get('last:' + cls.id);
    if (!bag.length) bag = SPL.shuffle(cls.students.map(s => s.id)).filter((id, i, a) => !(a.length > 1 && i === 0 && id === last));
    if (!bag.length) bag = cls.students.map(s => s.id);
    const id = bag.shift();
    SPL.Store.set(key, bag); SPL.Store.set('last:' + cls.id, id);
    return cls.students.find(s => s.id === id);
  };
  SPL.RandomPicker = function RandomPicker({ onClose }) {
    const ctx = SPL.useCtx();
    const cls = SPL.currentClass(ctx.settings);
    const [s, setS] = useState(() => SPL.pickStudent(cls));
    const [spin, setSpin] = useState(false);
    const again = async () => {
      setSpin(true);
      for (let i = 0; i < 8; i++) { setS(SPL.pick(cls.students)); await SPL.wait(70); }
      setS(SPL.pickStudent(cls)); setSpin(false);
    };
    const left = SPL.Store.get('bag:' + cls.id, []).length;
    return html`<div class="modal" onClick=${e => e.target === e.currentTarget && onClose()}><div class="mbox" role="dialog" aria-label="Random student">
      <h2>Who's next? <span class="ko" style="font-size:16px;color:var(--muted)">${cls.name} · 남은 차례 ${left}명</span></h2>
      <div class="picked" style=${spin ? 'opacity:.5' : ''}>${s ? s.name : '학생 명단이 비어 있습니다'}</div>
      <div class="tools" style="justify-content:center">
        <${SPL.Btn} cls="gold" icon="dice" onClick=${again}>Pick again</${SPL.Btn}>
        <${SPL.Btn} cls="mint" icon="check" onClick=${() => { if (s) { SPL.logSpeak(ctx, s, 'random'); SPL.toast(s.name + ' 발화 기록'); } onClose(); }}>Spoke ✓</${SPL.Btn}>
        <${SPL.Btn} onClick=${onClose}>Close</${SPL.Btn}>
      </div></div></div>`;
  };
  SPL.logSpeak = (ctx, student, activity) => {
    const log = SPL.Store.get('speakLog', []);
    log.push({ date: SPL.today(), t: Date.now(), classId: SPL.currentClass(ctx.settings).id, studentId: student.id, name: student.name, lesson: ctx.settings.lessonId || '', activity });
    SPL.Store.set('speakLog', log.slice(-3000));
  };
  /* Teacher-checked speaking: tap names of students who spoke. */
  SPL.SpeakTally = function SpeakTally({ activity }) {
    const ctx = SPL.useCtx();
    const cls = SPL.currentClass(ctx.settings);
    const [on, setOn] = useState({});
    return html`<div><div class="counter" style="margin-bottom:4px">Who spoke? (teacher check)</div><div class="roster">
      ${cls.students.map(s => html`<button class=${'rchip' + (on[s.id] ? ' on' : '')} onClick=${() => { if (!on[s.id]) SPL.logSpeak(ctx, s, activity); setOn(Object.assign({}, on, { [s.id]: !on[s.id] })); }}>${s.name}</button>`)}
    </div></div>`;
  };

  /* ---------- toasts ---------- */
  SPL.Toasts = function Toasts() {
    const [list, setList] = useState([]);
    useEffect(() => SPL.onToast(m => {
      const id = SPL.uid(); setList(l => l.concat({ id, m }).slice(-3));
      setTimeout(() => setList(l => l.filter(x => x.id !== id)), 5200);
    }), []);
    return html`<div class="toasts" aria-live="polite">${list.map(t => html`<div class="toast" key=${t.id}>${t.m}</div>`)}</div>`;
  };

  /* ---------- small item stepper used by many activities ---------- */
  SPL.useItems = (items, shuffle) => {
    const [order, setOrder] = useState(() => shuffle ? SPL.shuffle(items) : items);
    const [i, setI] = useState(0);
    return {
      item: order[i], i, n: order.length,
      next: () => setI((i + 1) % order.length), prev: () => setI((i - 1 + order.length) % order.length),
      reshuffle: () => { setOrder(SPL.shuffle(items)); setI(0); }
    };
  };
  SPL.Stepper = ({ it, onNext }) => html`<div class="tools">
    <span class="counter">${it.i + 1} / ${it.n}</span>
    <${SPL.Btn} cls="sm" icon="left" onClick=${() => { it.prev(); onNext && onNext(); }} title="previous item"></${SPL.Btn}>
    <${SPL.Btn} cls="solid sm" icon="next" onClick=${() => { it.next(); onNext && onNext(); }}>Next item</${SPL.Btn}>
    <${SPL.Btn} cls="sm" icon="shuffle" onClick=${() => { it.reshuffle(); onNext && onNext(); }} title="random order"></${SPL.Btn}>
  </div>`;
})();
