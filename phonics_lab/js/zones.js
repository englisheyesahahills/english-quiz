/* SAY & SHINE PHONICS — Home (book map), Review Zone, Home Practice, Teacher window */
(function () {
  const SPL = window.SPL, html = SPL.html, I = SPL.Icon, Btn = SPL.Btn, Card = SPL.Card;
  const { useState, useEffect, useMemo, useRef } = React;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ================= Home: book map ================= */
  SPL.Home = function Home({ go }) {
    const ctx = SPL.useCtx(); const D = SPL.D;
    const ls = SPL.lesson(ctx.settings.lessonId);
    const pick = id => ctx.setSettings({ lessonId: id });
    const pos = SPL.Store.get('pos:' + ls.id, 0);
    const units = [1, 2, 3, 4].map(u => D.lessons.filter(l => l.unit === u));
    const wrap = D.lessons.find(l => l.id === 'WRAP');
    const unitCol = ['var(--coral)', 'var(--sky)', 'var(--mint)', 'var(--berry)'];
    return html`<main class="home">
      <section class="hero">
        <div>
          <div style="display:flex;align-items:center;gap:12px"><svg class="star" viewBox="0 0 24 24" fill="#e7b23c"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>
            <span style="color:var(--cream);font-weight:600">SAY & SHINE · ${D.book}</span></div>
          <h1>SAY & SHINE PHONICS</h1>
          <p>Learn Sounds. Understand English. Speak Naturally.</p>
        </div>
        <${SPL.Lumi} msg=${`Hi, friends! Today: ${ls.title}. Let's talk, play and sing in English!`} />
      </section>
      <section class="bookmap" aria-label="Lessons">
        ${units.map((us, i) => html`<div class="unitcol" style=${'--c:' + unitCol[i]}><div class="uhead">Unit ${i + 1}</div>
          ${us.map(l => html`<button key=${l.id} class=${'lbtn' + (l.id === ls.id ? ' on' : '') + (l.type === 'review' ? ' rev' : '')} onClick=${() => pick(l.id)}>
            <span class="ln">${l.type === 'review' ? 'Review' : 'Lesson ' + l.lesson}</span><b>${l.type === 'review' ? l.title.replace('Review ', '') : l.title}</b>
            ${l.type !== 'review' && html`<span class="lw">${l.words.map(w => SPL.W(w).word).join(' · ')}</span>`}</button>`)}</div>`)}
        <div class="unitcol" style="--c:var(--gold)"><div class="uhead">Wrap-up</div>
          <button class=${'lbtn rev' + (wrap.id === ls.id ? ' on' : '')} onClick=${() => pick(wrap.id)}><span class="ln">${SPL.bookId === '2b' ? 'o · u' : SPL.bookId === '2a' ? 'a · e · i' : SPL.bookId === '1b' ? 'B to Z' : 'A to Z'}</span><b>Wrap-up</b><span class="lw">${SPL.bookId === '2b' ? 'All 13 word families' : SPL.bookId === '2a' ? 'All 18 word families' : SPL.bookId === '1b' ? 'All 21 consonants' : 'All 26 letters'}</span></button>
          <button class="lbtn tool" onClick=${() => go('review')}><span class="ln">Games</span><b>Review Zone</b><span class="lw">Mix any lessons</span></button>
          <button class="lbtn tool" onClick=${() => go('homepractice')}><span class="ln">At home</span><b>Home Practice</b><span class="lw">5–10 minutes</span></button>
          <button class="lbtn tool" onClick=${() => go('dashboard')}><span class="ln ko">강사용</span><b>Teacher Dashboard</b><span class="lw ko">반·평가·기록·편집</span></button>
        </div>
      </section>
      <section class="unitpanel" aria-label="Selected lesson">
        <h2>${ls.id === 'WRAP' ? 'Wrap-up' : `Unit ${ls.unit} · ${ls.type === 'review' ? 'Review' : 'Lesson ' + ls.lesson}`} · ${ls.title}
          ${ls.page && html`<span class="chip" style="font-size:15px;vertical-align:middle">Book p.${ls.page}</span>`} <span class="chip" style="font-size:15px;vertical-align:middle">${ctx.settings.minutes || ls.minutes} min</span></h2>
        <div><h3>Letters & sounds</h3><div class="chips">${ls.letters.map(k => html`<span class="chip sound" style="font-size:17px">${/^2/.test(SPL.bookId) ? SPL.Lt(k).upper : k.toUpperCase() + k} ${SPL.ipa(k)}</span>`)}</div>
          <h3 style="margin-top:12px">Words</h3><div class="thumbs">${ls.words.map(id => html`<button class="thumb" onClick=${() => SPL.Audio.word(id)}><${SPL.Photo} id=${id} reveal=${true} /><span>${SPL.W(id).word}</span></button>`)}</div></div>
        <div><h3>${D.scenes.singSay.title === 'Look & Say' ? 'Look & Say' : 'Phonics Song & talk'}</h3>
          ${ls.type === 'review' ? html`<p style="margin:0">Games with every letter from ${ls.title.replace('Review ', '')}: sorting, bubbles, bingo, hide & seek, unit check.</p>`
            : ls.letters.map(k => html`<p style="margin:0 0 6px"><b>${SPL.Lt(k).chant[2]}</b><br/><span style="color:var(--muted)">${SPL.Lt(k).qa[0][0]} — ${SPL.Lt(k).qa[0][1]}</span></p>`)}
          <h3 style="margin-top:10px">Sight words</h3><div class="chips">${Array.from(new Set(ls.letters.flatMap(k => SPL.Lt(k).sightWords || []))).map(s => html`<span class="chip">${s}</span>`)}</div></div>
        <div><h3>Lesson flow</h3>
          <div style="display:grid;gap:6px">${ls.flow.map((g, i) => html`<button class="urow" onClick=${() => go('lesson', i)}><span><b>${i + 1}</b> ${D.scenes[g].title}</span><em>${D.scenes[g].mode}</em></button>`)}</div>
          <div class="tools" style="margin-top:10px"><${Btn} cls="gold" icon="play" onClick=${() => go('lesson', 'resume')}>${pos > 0 ? 'Continue lesson' : 'Start lesson'}</${Btn}>
            ${pos > 0 && html`<${Btn} icon="reset" onClick=${() => go('lesson', 0)}>From the start</${Btn}>`}</div></div>
      </section>
    </main>`;
  };

  /* ================= Review Zone: mix lessons, pick a game ================= */
  SPL.ReviewZone = function ReviewZone({ go }) {
    const ctx = SPL.useCtx(); const D = SPL.D;
    const reg = D.lessons.filter(l => l.type === 'lesson');
    const curIdx = SPL.lessonIndex(ctx.settings.lessonId || reg[0].id);
    const [sel, setSel] = useState(() => SPL.Store.get('reviewSel', reg.filter(l => SPL.lessonIndex(l.id) <= Math.max(curIdx, 0)).map(l => l.id)));
    const [game, setGame] = useState(null);
    const games = [['hello', 'Quick Flash'], ['yesNo', 'Yes or No?'], ['letterPop', 'Bubble Pop'], ['bingo', 'Sound Bingo'], ['hideSeek', 'Hide & Seek'], ['firstLetter', 'First Letter'], ['soundBaskets', 'Sound Baskets'], ['spinSay', 'Spin & Say']];
    const virt = useMemo(() => { const ls = reg.filter(l => sel.includes(l.id)); return { id: 'REVIEWZONE', type: 'review', title: 'Review Zone', letters: ls.flatMap(l => l.letters), words: ls.flatMap(l => l.words), flow: [], page: '-', minutes: 5 }; }, [sel]);
    const C = game && SPL.S[game];
    return html`<main class="home" style=${game ? 'display:flex;flex-direction:column;height:100vh;overflow:hidden' : ''}>
      <header class="phead"><button class="tbtn" onClick=${() => game ? setGame(null) : go('home')}><${I} n=${game ? 'left' : 'home'} /><span class="lbl">${game ? 'Games' : 'Home'}</span></button><h1>Review Zone</h1>
        <span class="chip">${virt.letters.map(k => k.toUpperCase()).join(' ')}</span></header>
      ${game ? html`<div style="flex:1;min-height:0;display:flex;flex-direction:column;position:relative">${sel.length ? html`<${C} ls=${virt} key=${game + sel.join()} />` : html`<div class="prompt">Choose lessons first.</div>`}</div>`
        : html`<div class="dwrap" style="max-width:1200px;margin:0 auto">
          <div class="panel"><h2>Which lessons?</h2><p class="help ko">오늘 배운 레슨과 이전 레슨을 섞어 3~5분 누적 복습 게임을 합니다.</p>
            <div class="chips">${reg.map(l => html`<label class="chip" style="min-height:44px;display:inline-flex;align-items:center;gap:6px">
              <input type="checkbox" checked=${sel.includes(l.id)} onChange=${e => { const n = e.target.checked ? sel.concat(l.id) : sel.filter(x => x !== l.id); setSel(n); SPL.Store.set('reviewSel', n); }} />${l.id.replace('U', 'U').replace('L', '-')} ${l.title}</label>`)}</div></div>
          <div class="menu" style="padding:0">${games.map(([g, t], i) => html`<button class="mi" style=${'--c:' + ['var(--coral)', 'var(--sky)', 'var(--mint)', 'var(--gold)', 'var(--berry)', 'var(--navy3)', 'var(--coral)', 'var(--sky)'][i]} disabled=${!sel.length} onClick=${() => setGame(g)}>
            <span class="n">${D.scenes[g].mode}</span><b>${t}</b></button>`)}</div></div>`}
    </main>`;
  };

  /* ================= Home Practice (phone / tablet, child alone) ================= */
  SPL.HomePractice = function HomePractice({ go }) {
    const ctx = SPL.useCtx(); const D = SPL.D;
    const [lid, setLid] = useState(ctx.settings.lessonId || D.lessons[0].id); const ls = SPL.lesson(lid);
    const [act, setAct] = useState(null); const [n, setN] = useState(0); const [stars, setStars] = useState(0); const [item, setItem] = useState(null);
    const N = 5;
    const words = ls.words;
    const make = a => {
      const t = a === 'mixed' ? SPL.pick(['listen', 'look', 'first']) : a;
      const id = SPL.pick(words);
      if (t === 'listen') return { t, id, opts: SPL.shuffle([id].concat(SPL.shuffle(words.filter(x => x !== id)).slice(0, 2))) };
      if (t === 'first') { const k = SPL.letterOfWord(id); return { t, id, k, opts: SPL.shuffle([k].concat(SPL.shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter(x => x !== k)).slice(0, 2))) }; }
      return { t: 'look', id };
    };
    const begin = a => { setAct(a); setN(0); setStars(0); setItem(make(a)); };
    const ok = () => { setStars(s => s + 1); SPL.Audio.praise(); setTimeout(() => { if (n + 1 >= N) setN(N); else { setN(n + 1); setItem(make(act)); } }, 1100); };
    const [show, setShow] = useState(false); const [tried, setTried] = useState([]);
    useEffect(() => { setShow(false); setTried([]); if (item && item.t === 'listen') setTimeout(() => SPL.Audio.word(item.id), 300); }, [item]);
    const list = [['listen', 'Listen & Choose'], ['look', 'Look & Say'], ['first', 'First Letter'], ['song', 'Sing Along'], ['mixed', 'Mixed Review']];
    let body;
    if (!act) body = html`<${SPL.Lumi} msg="Let's practice for 5 minutes. Say everything out loud!" />
      <select class="inp" value=${lid} onChange=${e => setLid(e.target.value)} aria-label="lesson">${D.lessons.filter(l => l.type === 'lesson').map(l => html`<option value=${l.id}>${l.id} · ${l.title}</option>`)}</select>
      <div class="hpgrid">${list.map(([k, l], i) => html`<button key=${k} class="mi" style=${'--c:' + ['var(--coral)', 'var(--sky)', 'var(--mint)', 'var(--gold)', 'var(--navy)'][i]} onClick=${() => begin(k)}><span class="n">${i + 1}</span><b>${l}</b></button>`)}</div>
      <div class="note">부모님께: 새로 가르치기보다, 아이가 학원에서 배운 단어·소리·노래 문장을 스스로 떠올려 소리 내어 말하도록 기다려 주세요. 하루 5~10분이면 충분합니다.</div>`;
    else if (act === 'song') body = html`<div style="display:grid;gap:12px">${ls.letters.map(k => html`<div class="panel"><h2>${k.toUpperCase()}${k} song</h2>
        ${SPL.Lt(k).chant.map(c => html`<button class="songline" onClick=${() => SPL.Audio.text(c)}>${c}</button>`)}</div>`)}</div>`;
    else if (n >= N) body = html`<div class="done"><div class="stars">${'★'.repeat(stars)}</div><${SPL.Lumi} msg="Amazing! You did it! See you next time!" />
      <div class="tools"><${Btn} cls="gold" icon="repeat" onClick=${() => begin(act)}>Again</${Btn}><${Btn} icon="left" onClick=${() => setAct(null)}>More</${Btn}></div></div>`;
    else if (item.t === 'listen') body = html`<div class="prompt">Listen and touch.</div><div class="tools" style="justify-content:center"><${Btn} cls="gold" icon="speaker" onClick=${() => SPL.Audio.word(item.id)}>Listen</${Btn}></div>
      <div class="grid g3">${item.opts.map(id => html`<${Card} key=${id} id=${id} speak=${false} state=${tried.includes(id) ? 'try' : ''} onClick=${x => x === item.id ? ok() : (setTried(tried.concat(x)), SPL.Audio.again())} />`)}</div>`;
    else if (item.t === 'look') body = html`<div class="prompt">What is it? Say it!</div><div style="width:min(70vw,320px);margin:0 auto"><${Card} id=${item.id} speak=${false} showWord=${show} /></div>
      <div class="tools" style="justify-content:center">${!show ? html`<${Btn} cls="gold" icon="eye" onClick=${() => { setShow(true); SPL.Audio.word(item.id); }}>Check</${Btn}>` : html`<${Btn} cls="mint" icon="check" onClick=${ok}>I said it!</${Btn}>`}</div>`;
    else body = html`<div class="prompt">What's the first letter?</div><div style="width:min(60vw,280px);margin:0 auto"><${Card} id=${item.id} /></div>
      <div class="tools" style="justify-content:center">${item.opts.map(k => html`<button class=${'lt' + (tried.includes(k) ? ' dim' : '')} style="width:90px" onClick=${() => k === item.k ? ok() : (setTried(tried.concat(k)), SPL.Audio.again())}>${k}</button>`)}</div>`;
    return html`<main class="hp"><header class="phead"><button class="tbtn" onClick=${() => act ? setAct(null) : go('home')}><${I} n=${act ? 'left' : 'home'} /><span class="lbl">${act ? 'Back' : 'Home'}</span></button>
      <h1>Home Practice</h1>${act && act !== 'song' && n < N && html`<span class="tbtn">${n + 1}/${N} ${'★'.repeat(stars)}</span>`}</header><div class="hpbody">${body}</div></main>`;
  };

  /* ================= Teacher window ================= */
  SPL.TeacherWindow = function TeacherWindow() {
    const [st, setSt] = useState(null); const [ko, setKo] = useState(true); const ch = useRef(null);
    useEffect(() => {
      if (!('BroadcastChannel' in window)) return;
      const c = ch.current = new BroadcastChannel('stella-phonics');
      c.onmessage = e => { if (e.data && e.data.type === 'state') setSt(e.data); };
      c.postMessage({ type: 'hello' }); return () => c.close();
    }, []);
    const send = dir => ch.current && ch.current.postMessage({ type: 'nav', dir });
    return html`<main class="dash"><header class="phead"><h1>Teacher Window</h1><button class="tbtn" onClick=${() => setKo(!ko)}>${ko ? '한글 ON' : '한글 OFF'}</button></header>
      <div class="dwrap">${!st ? html`<div class="panel ko">수업 화면과 연결을 기다리는 중입니다. 수업 화면의 Teacher Guide → 새 창 버튼으로 열면 자동 연결됩니다.</div>` : html`
        <div class="panel"><div class="counter">${st.lesson} · ${st.index + 1} / ${st.total}</div><h2>${st.title}</h2>
          <div class="tools"><${Btn} icon="left" onClick=${() => send(-1)}>Prev</${Btn}><${Btn} cls="gold" icon="right" onClick=${() => send(1)}>Next</${Btn}></div></div>
        <div class="panel"><${SPL.GuideBody} gid=${st.gid} talk=${st.talk} extraKo=${st.ko} showKo=${ko} /></div>`}</div></main>`;
  };
})();
