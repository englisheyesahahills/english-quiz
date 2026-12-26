/* SAY & SHINE PHONICS — lesson scenes for PHONICS 1A
   Every scene = a game the teacher runs in English + a Teacher/Kids talk strip. */
(function () {
  const SPL = window.SPL, html = SPL.html, I = SPL.Icon, Btn = SPL.Btn, Card = SPL.Card, Act = SPL.Act;
  const { useState, useEffect, useMemo, useRef } = React;
  const S = (SPL.S = {});
  const W = id => SPL.W(id), Lt = k => SPL.Lt(k);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const soundLetters = ls => ls.letters.filter(k => k !== 'x');
  const startsWith = (id, k) => SPL.letterOfWord(id) === k && !(k === 'x');
  const gridCls = n => 'grid g' + Math.min(Math.max(n, 2), 6);
  const letterKo = ls => ls.letters.map(k => `${k.toUpperCase()}${k} ${SPL.ipa(k)}: ${Lt(k).tipKo}`);

  /* ================= Hello & Warm-up ================= */
  S.hello = function Hello({ ls }) {
    const [tab, setTab] = useState(0);
    const [mission, setMission] = useState(false);
    const prev = useMemo(() => SPL.shuffle(ls.type === 'review' ? ls.words : SPL.prevWords(ls)).slice(0, 8), [ls]);
    const [fi, setFi] = useState(0); const [phase, setPhase] = useState('ready');
    const flash = async () => { setPhase('show'); await SPL.wait(900); setPhase('hide'); };
    const fw = prev[fi];
    const talks = [SPL.D.classroom.hello,
      [["Today we have a mission!", "What is it?"], ["Can you guess the letters?", "Is it ...?"], ["Let's say the letters together!", ls.letters.map(k => k.toUpperCase()).join(', ') + '!']],
      fw ? [["What did you see?", `I saw ${SPL.withArt(fw)}!`], ["What sound does it start with?", fw === 'x_ray' ? 'X-ray!' : `${SPL.ipa(SPL.letterOfWord(fw))} ${SPL.ipa(SPL.letterOfWord(fw))} ${W(fw).word}!`], ["Do you like " + SPL.plural(fw) + "?", "Yes, I do! / No, I don't."]] : [["Is this our first phonics class?", "Yes!"]]];
    return html`<${Act} gid="hello" tabs=${['Hello', "Today's mission", 'Quick Flash']} tab=${tab} onTab=${setTab} talk=${talks[tab]}>
      ${tab === 0 && html`<div style="display:grid;gap:18px;justify-items:center">
        <div style="width:min(900px,100%)"><${SPL.Lumi} msg=${'Hello, everyone! I\'m Lumi. Are you ready for phonics?'} /></div>
        <div class="tools" style="justify-content:center">${SPL.D.classroom.hello.map(([t]) => html`<button class="btn" style="font-size:var(--fs-m)" onClick=${() => SPL.Audio.text(t)}><${I} n="speaker" />${t}</button>`)}</div></div>`}
      ${tab === 1 && html`<div style="display:grid;gap:18px;justify-items:center">
        <div class="prompt">Today's mission: ${ls.type === 'review' ? 'Review!' : (/^2/.test(SPL.bookId) ? 'New word families!' : 'Two new letters!')}</div>
        <button class="mission" onClick=${() => setMission(!mission)} aria-label="reveal today's letters">
          ${mission ? ls.letters.map(k => html`<span>${k.toUpperCase()}${k}</span>`) : html`<span style="font-size:.5em">Tap to open!</span>`}</button>
        <div class="sub">${SPL.D.book} · ${ls.title}${ls.page ? ' · p.' + ls.page : ''}</div></div>`}
      ${tab === 2 && (fw ? html`<div style="display:grid;gap:14px;justify-items:center">
        <div class="flash">${phase === 'show' || phase === 'answer' ? html`<${SPL.Photo} id=${fw} reveal=${phase === 'answer'} />` : html`<div class="flashcover">${phase === 'ready' ? 'Ready?' : '?'}</div>`}</div>
        <div class="tools" style="justify-content:center">
          ${phase === 'ready' && html`<${Btn} cls="gold" icon="play" onClick=${flash}>Flash!</${Btn}>`}
          ${phase === 'hide' && html`<${Btn} icon="repeat" onClick=${flash}>Again</${Btn}><${Btn} cls="gold" icon="eye" onClick=${() => { setPhase('answer'); SPL.Audio.word(fw); }}>Show</${Btn}>`}
          ${phase === 'answer' && html`<span class="prompt">${W(fw).word}</span><${Btn} cls="solid" icon="next" onClick=${() => { setFi((fi + 1) % prev.length); setPhase('ready'); }}>Next (${fi + 1}/${prev.length})</${Btn}>`}
        </div></div>` : html`<div class="prompt">First lesson! No review yet.<div class="sub">Let's start our phonics adventure.</div></div>`)}
    </${Act}>`;
  };

  /* ================= Peekaboo Pictures (sound before print) ================= */
  S.peekaboo = function Peekaboo({ ls }) {
    const words = useMemo(() => SPL.lessonWords(ls), [ls]);
    /* per door: 0 closed · 1 clue shown · 2 peek · 3 open */
    const [open, setOpen] = useState({}); const [focus, setFocus] = useState(null); const [print, setPrint] = useState(false);
    const st = id => open[id] || 0;
    const knock = id => {
      const v = Math.min(st(id) + 1, 3); const w = W(id);
      setOpen(Object.assign({}, open, { [id]: v })); setFocus(id);
      if (v === 1) SPL.Audio.text(w.clue);
      else if (v === 2) SPL.Audio.text('Knock, knock!');
      else SPL.Audio.word(id);
    };
    const f = focus && W(focus); const fv = focus ? st(focus) : 0;
    const talk = !f ? [["Knock, knock! What's behind the door?", "Is it a ...?"], ["Let's knock together!", "Knock, knock!"]]
      : fv === 1 ? [["Listen to the clue. " + f.clue, "Is it ...?"], [f.q, "I think it's " + SPL.withArt(f) + "!"], ["Any other ideas?", "Is it a ...?"]]
      : fv === 2 ? [["Look! What do you think it is?", "I think it's " + SPL.withArt(f) + "!"], ["What color can you see?", "I can see ..."]]
      : [["What is it?", "It's " + SPL.withArt(f) + "!"], ["Were you right?", "Yes! / No!"], [f.q, (f.art === 'my' ? 'My ' : 'The ') + f.word + '!'], ["Can you say it three times?", `${f.word}, ${f.word}, ${f.word}!`]];
    const lbl = ['Knock!', 'Peek!', 'Open!'];
    return html`<${Act} gid="peekaboo" talk=${talk} tools=${html`
        <${Btn} icon=${print ? 'eyeoff' : 'eye'} onClick=${() => setPrint(!print)}>${print ? 'Hide words' : 'Show words'}</${Btn}>
        <${Btn} icon="reset" onClick=${() => { setOpen({}); setFocus(null); }}>Close all</${Btn}>`}>
      <div class=${gridCls(words.length)}>${words.map(id => html`<div key=${id} class=${'door ' + ['shut', 'shut', 'peek', 'open'][st(id)] + (focus === id ? ' focus' : '')}>
        <${Card} id=${id} showWord=${st(id) === 3 ? print : undefined} speak=${st(id) === 3} onClick=${() => SPL.Audio.word(id)} />
        ${st(id) < 3 && html`<button class="doorpanel" onClick=${() => knock(id)} aria-label="knock on the door"><span>${lbl[st(id)]}</span></button>`}
      </div>`)}</div>
      ${f && html`<div class="cluebox">
        <button class="cl-clue" onClick=${() => SPL.Audio.text(f.clue)}><${I} n="speaker" /><span><small>Clue</small>${f.clue}</span></button>
        <button class="cl-q" onClick=${() => SPL.Audio.text(f.q)}><${I} n="speaker" /><span><small>Question</small>${f.q}</span></button>
        ${fv < 3 && html`<span class="sub" style="text-align:left">Guess first! Then knock again.</span>`}
      </div>`}
    </${Act}>`;
  };

  /* ================= Meet the Letter ================= */
  S.meetLetter = function MeetLetter({ ls }) {
    const [ti, setTi] = useState(0); const k = ls.letters[ti]; const L = Lt(k);
    const [line, setLine] = useState(-1); const [voice, setVoice] = useState(null); const [ns, setNs] = useState(null);
    useEffect(() => { setLine(-1); setVoice(null); }, [ti]);
    const w1 = W(L.words[0]), w2 = W(L.words[1]);
    const chant = k === 'x'
      ? [`${L.upper} says ${SPL.ipa(k)}, ${SPL.ipa(k)}, ${SPL.ipa(k)}!`, `${w1.word}, ${w2.word} — ${SPL.ipa(k)} at the end!`, (w1.word === 'fox' ? `${L.upper} is for X-ray!` : `${SPL.ipa(k)} ${SPL.ipa(k)} ${w2.word}!`)]
      : [`${L.upper} says ${SPL.ipa(k)}, ${SPL.ipa(k)}, ${SPL.ipa(k)}!`, `${SPL.ipa(k)} ${SPL.ipa(k)} ${w1.word}!`, `${SPL.ipa(k)} ${SPL.ipa(k)} ${w2.word}!`];
    const voices = ['in a whisper', 'loud', 'like a robot', 'like a tiny mouse', 'like a big lion', 'very slowly', 'very fast'];
    const talk = [["What's this letter?", `It's ${L.upper}!`], ["What's the letter name?", `${L.upper}!`], ["What sound does it make?", `${SPL.ipa(k)} ${SPL.ipa(k)} ${SPL.ipa(k)}!`], ["Show me the action!", `(action) ${SPL.ipa(k)} ${SPL.ipa(k)}!`], [`What starts with ${SPL.ipa(k)}?`, `${cap(w1.word)}! ${cap(w2.word)}!`]];
    return html`<${Act} gid="meetLetter" tabs=${ls.letters.map(x => x.toUpperCase() + x)} tab=${ti} onTab=${setTi} talk=${talk} ko=${letterKo(ls)}
        tools=${html`<${Btn} cls="gold" icon="dice" onClick=${() => setNs(SPL.pick(['Name!', 'Sound!']))}>Name or Sound?</${Btn}>`}>
      <div class="ml">
        <div style="display:grid;gap:12px;justify-items:center">
          <div class="bigletter"><span>${L.upper}</span><span class="lo">${L.lower}</span></div>
          <div class="tools" style="justify-content:center">
            <button class="btn solid big" onClick=${() => SPL.Audio.name(k)}><${I} n="speaker" />Name: ${L.upper}</button>
            <button class="btn coral big" onClick=${() => SPL.Audio.sound(k)}><${I} n="speaker" />Sound: ${SPL.ipa(k)}</button>
          </div>
          ${ns && html`<div class="prompt" style="color:var(--coral)">${ns} <button class="btn sm" onClick=${() => setNs(null)}>OK</button></div>`}
        </div>
        <div style="display:grid;gap:10px;align-content:center">
          <div class="actioncard"><b>Action</b>${L.action}</div>
          <div class="actioncard" style="background:#fff"><b>Mouth</b>${L.mouth}</div>
          <div class="chant">${chant.map((c, i) => html`<button key=${i} class=${'cl' + (line === i ? ' on' : '')} onClick=${() => setLine(i)}>${c}</button>`)}</div>
          <div class="tools">
            <${Btn} cls="gold sm" icon="next" onClick=${() => setLine((line + 1) % chant.length)}>Echo: next line</${Btn}>
            <${Btn} cls="sm" icon="dice" onClick=${() => setVoice(SPL.pick(voices))}>Say it ...</${Btn}>
            ${voice && html`<span class="chip" style="font-size:var(--fs-s);background:var(--sun)">Say it ${voice}!</span>`}
          </div>
          <div class="tools">${L.words.map(id => html`<div style="width:clamp(90px,13vh,130px)" key=${id}><${Card} id=${id} speak=${false} onClick=${() => SPL.Audio.word(id)} /></div>`)}
            ${L.bonus && html`<div class="bonuscard" style="width:clamp(90px,13vh,130px)" key="bonus"><${Card} id=${L.bonus} speak=${false} onClick=${() => SPL.Audio.word(L.bonus)} /><span class="bstar">⭐ Lumi's word</span></div>`}
            ${L.bonusSentence && html`<button class="bonussen" onClick=${() => SPL.Audio.text(L.bonusSentence)}><img src=${SPL.D.assets.lumi} alt="" /><span>${L.bonusSentence}</span></button>`}</div>
        </div>
      </div>
    </${Act}>`;
  };

  /* ================= Yes or No? ================= */
  S.yesNo = function YesNo({ ls }) {
    const make = () => {
      const k = SPL.pick(soundLetters(ls).length ? soundLetters(ls) : ['a']);
      const own = SPL.lessonWords(ls).filter(id => startsWith(id, k));
      const other = Object.keys(SPL.D.words).filter(id => !SPL.D.words[id].extra && SPL.letterOfWord(id) !== k && SPL.letterOfWord(id) !== 'x' && !(['c', 'k'].includes(k) && ['c', 'k'].includes(SPL.letterOfWord(id))));
      const yes = Math.random() < .5 && own.length;
      return { k, id: yes ? SPL.pick(own) : SPL.pick(SPL.shuffle(SPL.prevWords(ls).concat(SPL.lessonWords(ls))).filter(x => other.includes(x)).concat(other).slice(0, 12)), yes: !!yes };
    };
    const [q, setQ] = useState(make); const [ans, setAns] = useState(null); const [n, setN] = useState(1);
    const first = SPL.letterOfWord(q.id);
    const choose = v => { setAns(v); if (v === q.yes) SPL.Audio.text(v ? 'Yes, it does!' : "No, it doesn't!"); else SPL.Audio.again(); };
    const talk = [["Look! What is it?", `It's ${SPL.withArt(q.id)}.`], [`Does ${W(q.id).word} start with ${SPL.ipa(q.k)}?`, q.yes ? 'Yes, it does!' : "No, it doesn't!"],
      ...(q.yes ? [["Show me the action!", `${SPL.ipa(q.k)} ${SPL.ipa(q.k)} ${W(q.id).word}!`]] : [["What sound does it start with?", `${SPL.ipa(first)} ${SPL.ipa(first)} ${W(q.id).word}!`]])];
    return html`<${Act} gid="yesNo" talk=${talk} tools=${html`<span class="counter">#${n}</span><${Btn} cls="solid" icon="next" onClick=${() => { setQ(make()); setAns(null); setN(n + 1); }}>Next</${Btn}>`}>
      <div class="yn">
        <div style="width:min(44vh,400px)"><${Card} id=${q.id} showWord=${ans != null} /></div>
        <div style="display:grid;gap:16px;justify-items:center">
          <div class="prompt">Does it start with<br/><span class="snd">${SPL.ipa(q.k)}</span> <span class="lt" style="display:inline-grid;width:1.6em;font-size:.9em;vertical-align:middle">${q.k}</span>?</div>
          <div class="tools" style="justify-content:center">
            <button class=${'btn thumb' + (ans === true ? (q.yes ? ' good' : ' try') : '')} onClick=${() => choose(true)}><${I} n="up" />Yes, it does!</button>
            <button class=${'btn thumb' + (ans === false ? (!q.yes ? ' good' : ' try') : '')} onClick=${() => choose(false)}><${I} n="down" />No, it doesn't!</button>
          </div>
          <${Btn} cls="sm" icon="speaker" onClick=${() => SPL.Audio.sound(q.k)}>${SPL.ipa(q.k)}</${Btn}>
        </div>
      </div>
    </${Act}>`;
  };

  /* ================= Hide & Seek (kids ask: Is it a ...?) ================= */
  S.hideSeek = function HideSeek({ ls }) {
    const [pool, setPool] = useState(() => SPL.shuffle(ls.type === 'review' ? ls.words : SPL.lessonWords(ls)).slice(0, 6));
    /* phase: look → eyes (close your eyes) → ask (card is gone, kids ask) → found */
    const [phase, setPhase] = useState('look'); const [hidden, setHidden] = useState(null); const [secret, setSecret] = useState(false); const [picker, setPicker] = useState(false); const [tries, setTries] = useState(0);
    const hide = id => { setHidden(id || SPL.pick(pool)); setPool(p => SPL.shuffle(p)); setPhase('eyes'); setTries(0); SPL.Audio.text('Close your eyes!'); };
    const open = () => { setPhase('found'); SPL.Audio.text('Yes, it is!'); };
    const again = () => { setPhase('look'); setHidden(null); };
    const h = hidden && W(hidden);
    const talk = phase === 'look' ? [["Look! What can you see?", `I see ${SPL.withArt(pool[0])}.`], ["Let's say them all!", pool.map(id => W(id).word).join(', ') + '!'], ["Lumi wants to hide one. Ready?", "Ready!"]]
      : phase === 'eyes' ? [["Close your eyes!", "(eyes closed)"], ["Open your eyes!", "Wow!"]]
      : phase === 'ask' ? [["What's missing? Which one is in the box?", `Is it ${SPL.withArt(hidden)}?`], ["Ask me! Is it ...?", "Is it ...?"], ["No, it isn't. Try again!", "Is it ...?"]]
      : [["Yes, it is! Who found it?", "Me!"], ["What's in the box?", `It's ${SPL.withArt(hidden)}!`], ["Let's play again!", "Yay!"]];
    const shown = phase === 'look' || phase === 'found' ? pool : pool;
    return html`<${Act} gid="hideSeek" talk=${talk} tools=${html`
        ${phase === 'look' || phase === 'found' ? html`<${Btn} cls="gold" icon="eyeoff" onClick=${() => hide()}>Hide!</${Btn}>` : null}
        <${Btn} icon="dice" onClick=${() => setPicker(true)}>Who asks?</${Btn}>
        ${(phase === 'look' || phase === 'found') && html`<${Btn} cls="sm" onClick=${() => setSecret(!secret)}>Teacher: choose</${Btn}>`}`}>
      ${secret && html`<div class="note">숨길 그림을 직접 고르세요 (술래 학생이 몰래 고르게 해도 좋아요): ${pool.map(id => html`<button class="btn sm" style="margin:2px" onClick=${() => { hide(id); setSecret(false); }}>${W(id).word}</button>`)}</div>`}
      ${phase === 'eyes' ? html`<div class="eyes"><div class="prompt" style="color:var(--gold)">Close your eyes!</div>
          <div class="sub" style="color:var(--cream)">Lumi is hiding one picture in the box...</div>
          <${Btn} cls="gold big" icon="eye" onClick=${() => { setPhase('ask'); SPL.Audio.text('Open your eyes! What is missing?'); }}>Open your eyes!</${Btn}></div>`
      : html`<div class="hs">
        <div class=${gridCls(Math.min(pool.length, 3))}>${shown.map(id => (phase === 'ask' && id === hidden)
          ? html`<div key=${id} class="card" style="background:var(--cream2);box-shadow:none;border:4px dashed var(--line)"><div class="ph" style="background:transparent;font-size:clamp(60px,10vh,110px);color:var(--line);font-weight:800">?</div></div>`
          : html`<div key=${id}><${Card} id=${id} speak=${true} onClick=${() => SPL.Audio.word(id)} state=${phase === 'found' && id === hidden ? 'good' : ''} showWord=${phase === 'found' && id === hidden ? true : undefined} /></div>`)}</div>
        <div class="box">${phase === 'found' ? html`<div style="width:80%"><${SPL.Photo} id=${hidden} reveal=${true} /></div>` : html`<div class="boxlid">${phase === 'ask' ? '?' : 'Box'}</div>`}
          <div class="sub">${phase === 'look' ? 'Press Hide!' : phase === 'found' ? `Yes! It's ${SPL.withArt(hidden)}!` : 'Is it a ...?'}</div>
          ${phase === 'ask' && html`<div class="tools" style="justify-content:center">
            <${Btn} cls="coral" onClick=${() => { setTries(tries + 1); SPL.Audio.text("No, it isn't!"); }}>No, it isn't!</${Btn}>
            <${Btn} cls="mint" icon="check" onClick=${open}>Yes, it is! Open</${Btn}></div>
            ${tries > 0 && html`<span class="counter">Tries: ${tries}</span>`}`}
          ${phase === 'found' && html`<${Btn} icon="repeat" onClick=${again}>Play again</${Btn}>`}
        </div>
      </div>`}
      ${picker && html`<${SPL.RandomPicker} onClose=${() => setPicker(false)} />`}
    </${Act}>`;
  };

  /* ================= Bubble Pop ================= */
  S.letterPop = function LetterPop({ ls }) {
    const ctx = SPL.useCtx();
    const letters = useMemo(() => ls.letters.length > 6 ? SPL.shuffle(ls.letters).slice(0, 6) : ls.letters, [ls]);
    const build = () => {
      const extra = SPL.shuffle(SPL.prevLetters(ls).concat('abcdefghijklmnopqrstuvwxyz'.split('').filter(x => !ls.letters.includes(x)))).slice(0, Math.max(2, 8 - letters.length * 2));
      const chars = letters.flatMap(k => [k.toUpperCase(), k, Math.random() < .5 ? k : k.toUpperCase()]).concat(extra.map(k => Math.random() < .5 ? k : k.toUpperCase()));
      return SPL.shuffle(chars).slice(0, 12).map((c, i) => ({ c, i, x: 6 + (i % 4) * 23 + Math.random() * 6, y: 8 + Math.floor(i / 4) * 30 + Math.random() * 8, d: (Math.random() * 3).toFixed(1), col: ['#ff6f59', '#2f9be8', '#20b486', '#c2477a', '#e7b23c', '#7a5cff'][i % 6] }));
    };
    const [bub, setBub] = useState(build); const [popped, setPopped] = useState([]); const [wob, setWob] = useState(null);
    const [mode, setMode] = useState('sound'); const [target, setTarget] = useState(() => SPL.pick(letters));
    const left = bub.filter(b => b.c.toLowerCase() === target && !popped.includes(b.i)).length;
    const call = (t = target, m = mode) => m === 'sound' ? SPL.Audio.sound(t) : SPL.Audio.name(t);
    const next = () => { const m = SPL.pick(['sound', 'name']); const t = SPL.pick(letters.filter(x => bub.some(b => b.c.toLowerCase() === x && !popped.includes(b.i))).concat([])); if (!t) { setBub(build()); setPopped([]); } setMode(m); setTarget(t || SPL.pick(letters)); call(t || target, m); };
    const pop = b => {
      if (b.c.toLowerCase() === target) { setPopped(popped.concat(b.i)); SPL.Audio.sound(target); }
      else { setWob(b.i); setTimeout(() => setWob(null), 500); SPL.Audio.text('Oops! Not this one.'); }
    };
    const prompt = mode === 'sound' ? SPL.ipa(target) : target.toUpperCase();
    const talk = [[mode === 'sound' ? `Pop the letter that says ${SPL.ipa(target)}!` : `Pop the letter ${target.toUpperCase()}!`, 'Pop!'], ["What sound does it make?", `${SPL.ipa(target)} ${SPL.ipa(target)}!`], ["Big letter or little letter?", `Big ${target.toUpperCase()}! / Little ${target}!`]];
    return html`<${Act} gid="letterPop" talk=${talk} tools=${html`
        <span class="prompt" style="font-size:var(--fs-l)">Pop: <span class="snd">${prompt}</span></span>
        <${Btn} cls="gold" icon="speaker" onClick=${() => call()}>Again</${Btn}>
        <${Btn} cls="solid" icon="next" onClick=${next}>${left ? 'Next call' : 'Next call!'}</${Btn}>
        <${Btn} cls="sm" icon="reset" onClick=${() => { setBub(build()); setPopped([]); }}>New bubbles</${Btn}>`}>
      <div class="pond">${bub.map(b => html`<button key=${b.i} class=${'pb' + (popped.includes(b.i) ? ' popped' : '') + (wob === b.i ? ' wob' : '')}
          style=${`left:${b.x}%;top:${b.y}%;animation-delay:-${b.d}s;--bc:${b.col}`} onClick=${() => pop(b)} aria-label=${'bubble ' + b.c}>${b.c}</button>`)}
        ${!left && html`<div class="poptxt">All popped! ${SPL.ipa(target)}</div>`}
      </div>
    </${Act}>`;
  };

  /* ================= First Sound, First Letter (book: Say and write) ================= */
  S.firstLetter = function FirstLetter({ ls }) {
    const items = useMemo(() => SPL.shuffle(ls.words), [ls]);
    const [i, setI] = useState(0); const id = items[i % items.length]; const w = W(id); const k = SPL.letterOfWord(id);
    const opts = useMemo(() => {
      const pool = ls.letters.length > 3 ? SPL.shuffle(ls.letters.filter(x => x !== k)).slice(0, 2) : ls.letters.filter(x => x !== k);
      const ex = SPL.shuffle(SPL.prevLetters(ls).concat('mstbdp'.split('')).filter(x => x !== k && !pool.includes(x))).slice(0, 4 - pool.length - 1);
      return SPL.shuffle([k].concat(pool, ex)).slice(0, 4);
    }, [id]);
    const [got, setGot] = useState(null); const [tried, setTried] = useState([]);
    useEffect(() => { setGot(null); setTried([]); }, [id]);
    const endX = k === 'x' && !/^x/.test(w.word); const rest = endX ? w.word.slice(0, -1) : w.word.slice(1);
    const tap = x => { if (x === k) { setGot(x); SPL.Audio.sound(k).then(() => SPL.Audio.word(id)); } else { setTried(tried.concat(x)); SPL.Audio.again(); } };
    const talk = [["What is it?", `It's ${SPL.withArt(id)}.`], k === 'x' && !/^x/.test(w.word) ? ["Where is the X sound?", `At the end! ${SPL.ipa(k)}`] : ["What's the first sound?", k === 'x' ? 'X! (X-ray)' : `${SPL.ipa(k)}!`], [`Which letter says ${SPL.ipa(k)}?`, `${k.toUpperCase()}!`], ["Let's say it together!", `${k.toUpperCase()} says ${SPL.ipa(k)}. ${cap(w.word)}!`]];
    return html`<${Act} gid="firstLetter" talk=${talk} tools=${html`<span class="counter">${(i % items.length) + 1} / ${items.length}</span><${Btn} cls="solid" icon="next" onClick=${() => setI(i + 1)}>Next</${Btn}>`}>
      <div class="yn">
        <div style="width:min(42vh,380px)"><${Card} id=${id} /></div>
        <div style="display:grid;gap:18px;justify-items:center">
          <div class="spell">${endX ? rest : ''}<span class=${'blank' + (got ? ' filled' : '')}>${got || '?'}</span>${endX ? '' : rest}</div>
          <div class="tools" style="justify-content:center">${opts.map(x => html`<button key=${x} class=${'lt' + (got === x ? ' good' : tried.includes(x) ? ' dim' : '')} style="width:clamp(90px,14vh,150px)" onClick=${() => tap(x)}>${x}</button>`)}</div>
        </div>
      </div>
    </${Act}>`;
  };

  /* ================= Sing & Say (book Phonics Song + picture talk) ================= */
  S.singSay = function SingSay({ ls }) {
    const [ti, setTi] = useState(0); const isRead = !!(ls.read && ti >= ls.letters.length); const k = ls.letters[isRead ? 0 : ti]; const L = Lt(k);
    const lines = isRead ? ls.read : L.chant; const pic = isRead ? SPL.D.assets.sceneImages + 'read_' + ls.id.toLowerCase() + '.jpg' : SPL.sceneImg(k);
    const [hl, setHl] = useState(-1); const [turn, setTurn] = useState(null); const run = useRef(0);
    useEffect(() => { run.current++; setHl(-1); setTurn(null); }, [ti]);
    useEffect(() => () => { run.current++; SPL.Audio.stop(); }, []);
    const playAll = async (echo) => {
      const id = ++run.current;
      for (let i = 0; i < lines.length; i++) {
        if (run.current !== id) return;
        setHl(i); setTurn(null); await SPL.Audio.text(lines[i]);
        if (echo && run.current === id) { setTurn('Your turn!'); await SPL.wait(2600); }
        await SPL.wait(250);
      }
      if (run.current === id) { setHl(-1); setTurn(null); }
    };
    const talk = isRead ? [["What do you see?", ls.read[0]], ["Let's read together!", ls.read[ls.read.length - 1]], ["Read it again, louder!", ls.read[1] || ls.read[0]]] : L.qa.map(([q, a]) => [q, a]).concat([[SPL.D.scenes.singSay.title === 'Look & Say' ? "Let's read it again, louder!" : "Let's sing it again, louder!", L.chant[2]]]);
    return html`<${Act} gid="singSay" tabs=${ls.letters.map(x => (/^2/.test(SPL.bookId) ? Lt(x).upper : x.toUpperCase() + x) + (SPL.D.scenes.singSay.title === 'Look & Say' ? ' talk' : ' song')).concat(ls.read ? ["Let's Read"] : [])} tab=${ti} onTab=${setTi} talk=${talk} ko=${letterKo(ls)}
        tools=${html`<${Btn} cls="gold" icon="play" onClick=${() => playAll(false)}>${SPL.D.scenes.singSay.title === 'Look & Say' ? 'Read' : 'Sing'}</${Btn}><${Btn} icon="repeat" onClick=${() => playAll(true)}>Echo</${Btn}><${Btn} cls="sm" icon="close" onClick=${() => { run.current++; SPL.Audio.stop(); setHl(-1); setTurn(null); }}>Stop</${Btn}>`}>
      <div class="story">
        <div style="height:100%;display:flex;align-items:center;justify-content:center;min-height:0"><div style="width:min(52vh,100%)"><${SPL.Photo} src=${pic} entry=${{ word: lines[2] || lines[0] }} reveal=${true} label=${isRead ? "Let's Read" : L.chant[2]} /></div></div>
        <div style="display:grid;gap:12px;align-content:center">
          ${lines.map((c, i) => html`<button key=${i} class=${'songline' + (hl === i ? ' on' : '')} onClick=${() => { run.current++; setHl(i); SPL.Audio.text(c).then(() => setHl(-1)); }}>${c}</button>`)}
          <div class="tools">${turn && html`<span class="chip" style="font-size:var(--fs-m);background:var(--sun)">${turn}</span>`}
            <span class="counter">Sight words:</span>${((isRead ? ls.sightWords : L.sightWords) || []).map(s => html`<span class="chip">${s}</span>`)}</div>
        </div>
      </div>
    </${Act}>`;
  };

  /* ================= Trace & Write ================= */
  S.traceWrite = function TraceWrite({ ls }) {
    const cv = useRef(null), wrap = useRef(null);
    const list = ls.letters.flatMap(k => [k.toUpperCase(), k]).slice(0, 12);
    const [letter, setLetter] = useState(list[0]); const [color, setColor] = useState('#16264a'); const [size, setSize] = useState(14); const [guide, setGuide] = useState(true);
    const strokes = useRef([]); const drawing = useRef(null);
    const draw = () => {
      const c = cv.current, w = wrap.current; if (!c || !w) return;
      const dpr = window.devicePixelRatio || 1, Wd = w.clientWidth, H = w.clientHeight;
      if (c.width !== Wd * dpr || c.height !== H * dpr) { c.width = Wd * dpr; c.height = H * dpr; }
      const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, Wd, H);
      if (guide) { x.save(); x.font = `600 ${H * 0.78}px Lexend, sans-serif`; x.textAlign = 'center'; x.setLineDash([10, 12]); x.lineWidth = 5; x.strokeStyle = '#c9b98f'; x.strokeText(letter, Wd / 2, H * 0.75); x.fillStyle = 'rgba(231,178,60,.12)'; x.fillText(letter, Wd / 2, H * 0.75); x.restore(); }
      x.lineCap = 'round'; x.lineJoin = 'round';
      for (const s of strokes.current) { x.strokeStyle = s.c; x.lineWidth = s.w; x.beginPath(); s.p.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (s.p.length === 1) x.lineTo(s.p[0][0] + .1, s.p[0][1]); x.stroke(); }
    };
    useEffect(() => { draw(); const ro = new ResizeObserver(draw); ro.observe(wrap.current); return () => ro.disconnect(); });
    const pt = e => { const r = cv.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = e => { e.preventDefault(); cv.current.setPointerCapture(e.pointerId); drawing.current = { c: color, w: size, p: [pt(e)] }; strokes.current.push(drawing.current); draw(); };
    const move = e => { if (!drawing.current) return; drawing.current.p.push(pt(e)); draw(); };
    const up = () => { drawing.current = null; };
    const clear = () => { strokes.current = []; draw(); };
    const k = letter.toLowerCase();
    const talk = [["Watch me. Where do we start?", "At the top!"], [`Let's write big ${k.toUpperCase()} in the air!`, `${k.toUpperCase()} says ${SPL.ipa(k)}!`], ["Your turn! Come to the board.", `${k.toUpperCase()}, ${SPL.ipa(k)}, ${W(Lt(k).words[0]).word}!`]];
    return html`<${Act} gid="traceWrite" talk=${talk} tools=${html`
      ${list.map(l => html`<button class=${'tab' + (letter === l ? ' on' : '')} style="font-size:26px;min-width:56px" onClick=${() => { setLetter(l); clear(); }}>${l}</button>`)}
      ${['#16264a', '#ff6f59', '#2f9be8', '#20b486'].map(c => html`<button aria-label=${'pen ' + c} onClick=${() => setColor(c)} style=${`width:44px;height:44px;border-radius:50%;background:${c};border:5px solid ${color === c ? '#e7b23c' : '#fff'}`}></button>`)}
      <button class="btn sm" onClick=${() => setSize(size === 14 ? 26 : 14)}><${I} n="pen" />${size === 14 ? 'Thin' : 'Thick'}</button>
      <${Btn} cls="sm" icon=${guide ? 'eyeoff' : 'eye'} onClick=${() => setGuide(!guide)}>Guide</${Btn}>
      <${Btn} cls="coral sm" icon="eraser" onClick=${clear}>Clear</${Btn}>
      <${Btn} cls="gold sm" icon="speaker" onClick=${() => SPL.Audio.sound(k)}>${SPL.ipa(k)}</${Btn}>`}>
      <div class="canvasWrap" ref=${wrap}><div class="lines"></div><canvas ref=${cv} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up} aria-label="writing board"></canvas></div>
    </${Act}>`;
  };

  /* ================= Spin & Say ================= */
  S.spinSay = function SpinSay({ ls }) {
    const ctx = SPL.useCtx(); const cls = SPL.currentClass(ctx.settings);
    const N = Math.max(8, Math.min(10, cls.students.length || 9));
    const words = useMemo(() => {
      const today = SPL.shuffle(ls.type === 'review' ? ls.words : SPL.lessonWords(ls));
      const prev = SPL.shuffle(ls.type === 'review' ? [] : SPL.prevWords(ls));
      const out = today.slice(0, N);
      prev.forEach(w => { if (out.length < N) out.push(w); });
      let i = 0; while (out.length < N) out.push(today[i++ % today.length]);
      return SPL.shuffle(out);
    }, [ls, N]);
    const [mode, setMode] = useState('words');
    const kids = useMemo(() => SPL.shuffle(cls.students).slice(0, 12), [cls.id]);
    const segs = mode === 'words' ? words : kids.map(k => k.name);
    const [rot, setRot] = useState(0); const [res, setRes] = useState(null); const [kid, setKid] = useState(null); const [frame, setFrame] = useState(0); const [spinning, setSpinning] = useState(false); const [show, setShow] = useState(false);
    const n = segs.length || 1, seg = 360 / n;
    const spin = () => {
      if (spinning || !segs.length) return;
      const idx = Math.floor(Math.random() * n); const target = 360 * 5 + (360 - (idx * seg + seg / 2));
      setSpinning(true); setShow(false);
      if (mode === 'words') { setRes(null); setFrame(Math.floor(Math.random() * SPL.D.frames.length)); }
      setRot(r => r - (r % 360) + target);
      setTimeout(() => {
        setSpinning(false);
        if (mode === 'words') { setRes(words[idx]); SPL.Audio.word(words[idx]); }
        else { setKid(segs[idx]); SPL.Audio.text(segs[idx] + ', your turn!'); }
      }, 2600);
    };
    const blank = f => f.replace(/\{A\} \{w\}|\{a\} \{w\}|\{ws\}/, '___');
    const fill = (f, id) => { const p = id === 'four' ? 'four frogs' : SPL.withArt(id); return f.replace('{A} {w}', cap(p)).replace('{a} {w}', p).replace('{ws}', SPL.plural(id)); };
    const f = SPL.D.frames[frame];
    const sent = res ? fill(f, res) : blank(f);
    const answers = res && { basic: cap(W(res).word) + '.', standard: sent, advanced: sent + ' ' + W(res).clue };
    const cols = ['#ff6f59', '#2f9be8', '#20b486', '#e7b23c', '#c2477a', '#7a5cff', '#16264a', '#ff9f1c', '#0fa3b1', '#8c5e3c'];
    const talk = mode === 'students' ? [["Who's next? Let's spin!", kid ? `Me! (${kid})` : 'Me! Me!'], [kid ? `${kid}, stand up, please!` : 'Stand up, please!', 'Okay!'], ["Now spin the picture wheel!", "Spin!"]]
      : [["Who wants to spin?", "Me! Me!"], ["What is it?", res ? `It's ${SPL.withArt(res)}!` : "It's a ...!"], [kid ? `${kid}, say the sentence!` : "Stand up and say the sentence!", res ? sent : '...'], ["Everybody, say it together!", res ? sent : '...']];
    return html`<${Act} gid="spinSay" talk=${talk} tools=${html`
        <button class=${'tab' + (mode === 'words' ? ' on' : '')} onClick=${() => !spinning && setMode('words')}>Picture wheel</button>
        <button class=${'tab' + (mode === 'students' ? ' on' : '')} onClick=${() => !spinning && setMode('students')}>Student wheel</button>`}>
      <div class="spinwrap">
        <div class="wheelbox">
          <svg viewBox="-110 -110 220 220" class="wheel" style=${`transform:rotate(${rot}deg)`} aria-label="spinner">
            ${segs.map((lab, i) => { const a0 = (i * seg - 90) * Math.PI / 180, a1 = ((i + 1) * seg - 90) * Math.PI / 180, mid = (a0 + a1) / 2; const r = 100;
              const tx = Math.cos(mid) * 66, ty = Math.sin(mid) * 66; const sz = Math.min(34, 140 / n + 14);
              return html`<g key=${i}><path d=${`M0 0 L${Math.cos(a0) * r} ${Math.sin(a0) * r} A${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill=${cols[i % cols.length]} stroke="#fff" stroke-width="2"/>
                ${mode === 'words'
                  ? html`<g transform=${`rotate(${(i + .5) * seg} ${tx} ${ty})`}><circle cx=${tx} cy=${ty} r=${sz / 2 + 2} fill="#fff"/>
                      <image href=${SPL.img(W(lab))} x=${tx - sz / 2} y=${ty - sz / 2} width=${sz} height=${sz} preserveAspectRatio="xMidYMid meet"/></g>`
                  : html`<text x=${tx} y=${ty} fill="#fff" font-size=${n > 9 ? 9 : 11} font-weight="700" text-anchor="middle" dominant-baseline="middle" font-family="Lexend" transform=${`rotate(${(i + .5) * seg - 90} ${tx} ${ty})`}>${lab}</text>`}</g>`; })}
            <circle r="15" fill="#fff" stroke="#16264a" stroke-width="4"/>
          </svg>
          <div class="pointer" aria-hidden="true"></div>
          <button class="btn gold big" style="justify-content:center" disabled=${spinning} onClick=${spin}><${I} n="play" />Spin!</button>
        </div>
        <div style="display:grid;gap:12px;align-content:center">
          ${kid && html`<div class="chip" style="font-size:var(--fs-m);background:var(--mint);color:#fff;justify-self:start;padding:6px 18px">${kid}, your turn!</div>`}
          ${mode === 'students' ? html`<div class="sub" style="text-align:left">${kid ? 'Now switch to the picture wheel and spin!' : 'Spin to choose who speaks.'}</div>
              <div class="tools"><${Btn} cls="solid" icon="next" disabled=${!kid} onClick=${() => setMode('words')}>Picture wheel</${Btn}></div>`
          : html`
          ${res ? html`<div style="width:min(28vh,250px)"><${Card} id=${res} showWord=${show} /></div>` : html`<div class="sub" style="text-align:left">Spin the wheel!</div>`}
          <div class="chips">${SPL.D.frames.map((x, i) => html`<button class=${'tab' + (i === frame ? ' on' : '')} onClick=${() => setFrame(i)}>${blank(x)}</button>`)}</div>
          <div class="prompt" style="text-align:left;background:#fff;border-radius:18px;padding:10px 18px">${show || !res ? sent : blank(f)}</div>
          ${res && html`<div class="tools"><${SPL.ThinkTimer} sec=${3} /><${Btn} cls="gold" icon="eye" onClick=${() => { setShow(true); SPL.Audio.text(sent); }}>Show sentence</${Btn}></div><${SPL.Answers} answers=${answers} />`}`}
        </div>
      </div>
    </${Act}>`;
  };

  /* ================= Exit Ticket & Goodbye ================= */
  S.goodbye = function Goodbye({ ls }) {
    const ctx = SPL.useCtx(); const cls = SPL.currentClass(ctx.settings);
    const [tab, setTab] = useState(0); const [st, setSt] = useState(null); const [w, setW] = useState(null); const [done, setDone] = useState({}); const [saved, setSaved] = useState(false);
    const words = ls.words;
    const nextKid = () => { const s = SPL.pickStudent(cls); setSt(s); setW(SPL.pick(words)); };
    const mark = ok => { if (!st) return; const log = SPL.Store.get('exitLog', []); log.push({ date: SPL.today(), lesson: ls.id, classId: cls.id, studentId: st.id, name: st.name, word: w, ok }); SPL.Store.set('exitLog', log.slice(-3000)); setDone(Object.assign({}, done, { [st.id]: ok ? 'ok' : 'try' })); if (ok) SPL.Audio.praise(); };
    const save = () => { const log = SPL.Store.get('lessonLog', []); log.push({ id: SPL.uid(), date: SPL.today(), classId: cls.id, className: cls.name, lesson: ls.id, title: ls.title, teams: (ctx.settings.teams || []).map(t => t.name + ' ' + t.n).join(' / '), exit: Object.keys(done).length + '/' + cls.students.length }); SPL.Store.set('lessonLog', log); setSaved(true); SPL.toast(cls.name + ' 수업 기록 저장 완료'); };
    const k = w && SPL.letterOfWord(w);
    const talk = tab === 0 ? [[st ? `${st.name}, your turn! What is it?` : "Who's next?", w ? `It's ${SPL.withArt(w)}.` : 'Me!'], ["What's the first sound?", w ? (k === 'x' ? 'X!' : `${SPL.ipa(k)} ${SPL.ipa(k)} ${W(w).word}!`) : '...'], ["Great job! High five!", "High five!"]] : SPL.D.classroom.goodbye;
    return html`<${Act} gid="goodbye" tabs=${['Exit Ticket', 'Goodbye']} tab=${tab} onTab=${setTab} talk=${talk}>
      ${tab === 0 ? html`<div class="yn">
          <div style="width:min(40vh,360px)">${w ? html`<${Card} id=${w} showWord=${false} />` : html`<div class="card"><div class="ph" style="font-size:80px;color:var(--line)">?</div></div>`}</div>
          <div style="display:grid;gap:14px">
            <div class="prompt" style="text-align:left">${st ? st.name : 'Exit Ticket'}</div>
            <div class="tools"><${Btn} cls="gold" icon="dice" onClick=${nextKid}>Next student</${Btn}>
              <${Btn} cls="mint" icon="check" disabled=${!st} onClick=${() => mark(true)}>Got it!</${Btn}><${Btn} icon="repeat" disabled=${!st} onClick=${() => mark(false)}>Needs help</${Btn}></div>
            <div class="roster">${cls.students.map(s => html`<button class=${'rchip' + (done[s.id] === 'ok' ? ' on' : '')} style=${done[s.id] === 'try' ? 'background:var(--sun)' : ''} onClick=${() => { setSt(s); setW(SPL.pick(words)); }}>${s.name}</button>`)}</div>
            <div class="counter">${Object.keys(done).length} / ${cls.students.length} students</div>
          </div></div>`
      : html`<div style="display:grid;gap:18px;justify-items:center">
          <div style="width:min(900px,100%)"><${SPL.Lumi} msg=${`Great job, everyone! Today we learned ${ls.letters.map(x => x.toUpperCase()).join(', ')}. See you next time!`} /></div>
          ${(ctx.settings.teams || []).length > 0 && html`<div class="tools">${ctx.settings.teams.map(t => html`<span class="chip" style="font-size:var(--fs-m);padding:8px 18px">${t.name} ★ ${t.n}</span>`)}</div>`}
          <div class="tools" style="justify-content:center"><${Btn} cls="gold" icon="check" disabled=${saved} onClick=${save}>${saved ? 'Saved' : 'Save lesson record'}</${Btn}>
            <${Btn} icon="book" onClick=${() => ctx.go('homepractice')}>Home Practice</${Btn}><${Btn} cls="solid" icon="home" onClick=${() => ctx.go('home')}>Home</${Btn}></div></div>`}
    </${Act}>`;
  };

  /* ================= Review: Sound Baskets ================= */
  S.soundBaskets = function SoundBaskets({ ls }) {
    const build = () => { const ks = SPL.shuffle(soundLetters(ls)).slice(0, 3); const items = SPL.shuffle(ls.words.filter(id => ks.includes(SPL.letterOfWord(id)))); return { ks, items }; };
    const [r, setR] = useState(build); const [left, setLeft] = useState(r.items); const [bins, setBins] = useState({}); const [sel, setSel] = useState(null); const [fb, setFb] = useState(null);
    useEffect(() => { setLeft(r.items); setBins({}); setSel(null); setFb(null); }, [r]);
    const drop = (id, k) => { if (!id) return; if (SPL.letterOfWord(id) === k) { setLeft(left.filter(x => x !== id)); setBins(Object.assign({}, bins, { [k]: (bins[k] || []).concat(id) })); setFb({ kind: 'good', text: `${cap(W(id).word)} — ${SPL.ipa(k)}!` }); SPL.Audio.word(id); } else { setFb({ kind: 'try', text: 'Say it again. Listen to the first sound.' }); SPL.Audio.again(); } setSel(null); };
    const talk = [["Pick a picture. What is it?", sel ? `It's ${SPL.withArt(sel)}.` : "It's a ...!"], ["What's the first sound?", sel ? `${SPL.ipa(SPL.letterOfWord(sel))}!` : '...'], ["Which basket?", sel ? `The ${SPL.letterOfWord(sel).toUpperCase()} basket!` : 'The ... basket!']];
    return html`<${Act} gid="soundBaskets" talk=${talk} tools=${html`<${Btn} icon="reset" onClick=${() => setR(build())}>New round</${Btn}>`}>
      <div class="tools" style="justify-content:center;gap:12px">${left.map(id => html`<div key=${id} class="mini" draggable="true" onDragStart=${e => { e.dataTransfer.setData('text/plain', id); setSel(id); }}>
          <${Card} id=${id} speak=${false} state=${sel === id ? 'sel' : ''} onClick=${x => { setSel(x); SPL.Audio.word(x); }} /></div>`)}
        ${!left.length && html`<div class="prompt">All sorted! Great job!</div>`}</div>
      <div class="grid" style=${`grid-template-columns:repeat(${r.ks.length},minmax(0,1fr));flex:1;min-height:0;align-content:stretch`}>
        ${r.ks.map(k => html`<div key=${k} class=${'basket' + (sel ? ' target' : '')} role="button" tabindex="0" aria-label=${'basket ' + k} onClick=${() => drop(sel, k)}
            onDragOver=${e => e.preventDefault()} onDrop=${e => { e.preventDefault(); drop(e.dataTransfer.getData('text/plain'), k); }}>
          <h3><span style="font-size:1.6em">${k.toUpperCase()}${k}</span> ${SPL.ipa(k)}</h3>
          <div class="in">${(bins[k] || []).map(id => html`<div class="mini" key=${id}><${SPL.Photo} id=${id} /></div>`)}</div></div>`)}
      </div>
      <${SPL.Feedback} fb=${fb} />
    </${Act}>`;
  };

  /* ================= Review: What's Missing? (alphabet order) ================= */
  S.alphabetOrder = function AlphabetOrder({ ls }) {
    const AZ = 'abcdefghijklmnopqrstuvwxyz'.split('');
    const build = () => {
      const lo = AZ.indexOf(ls.letters[0]), hi = AZ.indexOf(ls.letters[ls.letters.length - 1]);
      const start = Math.max(0, Math.min(lo + Math.floor(Math.random() * Math.max(1, hi - lo - 3)), 21));
      const seq = AZ.slice(start, start + 5); const miss = SPL.shuffle([1, 2, 3]).slice(0, ls.letters.length > 6 ? 2 : 1);
      return { seq, miss, up: Math.random() < .5 };
    };
    const [r, setR] = useState(build); const [fill, setFill] = useState({}); const [sel, setSel] = useState(r.miss[0]);
    useEffect(() => { setFill({}); setSel(r.miss[0]); }, [r]);
    const cs = c => r.up ? c.toUpperCase() : c;
    const opts = useMemo(() => SPL.shuffle(r.miss.map(i => r.seq[i]).concat(SPL.shuffle(AZ.filter(x => !r.seq.includes(x))).slice(0, 4 - r.miss.length))), [r]);
    const tap = c => { if (sel == null) return; if (r.seq[sel] === c) { const f = Object.assign({}, fill, { [sel]: c }); setFill(f); SPL.Audio.name(c); setSel(r.miss.find(i => !f[i])); } else SPL.Audio.again(); };
    const m = r.miss[0];
    const talk = [[`What comes after ${cs(r.seq[m - 1])}?`, `${cs(r.seq[m])}!`], [`What sound does ${cs(r.seq[m])} make?`, r.seq[m] === 'x' ? '/ks/!' : `${SPL.ipa(r.seq[m])}!`], ["Let's sing the letters!", r.seq.map(cs).join(', ') + '!']];
    return html`<${Act} gid="alphabetOrder" talk=${talk} tools=${html`<${Btn} icon=${r.up ? 'eye' : 'eye'} onClick=${() => setR(Object.assign({}, r, { up: !r.up }))}>${r.up ? 'abc' : 'ABC'}</${Btn}><${Btn} cls="solid" icon="next" onClick=${() => setR(build())}>Next</${Btn}>`}>
      <div class="prompt">What's missing?</div>
      <div class="tools" style="justify-content:center;gap:14px">${r.seq.map((c, i) => r.miss.includes(i)
        ? html`<button class=${'lt' + (fill[i] ? ' good' : sel === i ? ' sel' : '')} style="width:clamp(90px,15vh,160px);border-style:dashed" onClick=${() => setSel(i)}>${fill[i] ? cs(fill[i]) : '?'}</button>`
        : html`<button class="lt" style="width:clamp(90px,15vh,160px)" onClick=${() => SPL.Audio.name(c)}>${cs(c)}</button>`)}</div>
      <div class="tools" style="justify-content:center;gap:12px">${opts.map(c => html`<button key=${c} class="tile small" onClick=${() => tap(c)}>${cs(c)}</button>`)}</div>
    </${Act}>`;
  };

  /* ================= Review: Sound Bingo ================= */
  S.bingo = function Bingo({ ls }) {
    const cols = 4;
    const build = () => { const b = SPL.shuffle(SPL.lessonWords(ls).filter(id => SPL.letterOfWord(id) !== 'x')).slice(0, 12); return b.slice(0, Math.max(cols, Math.floor(b.length / cols) * cols)); };
    const [board, setBoard] = useState(build); const [marked, setMarked] = useState([]); const [call, setCall] = useState(null); const [calls, setCalls] = useState([]); const [fb, setFb] = useState(null);
    const ipaOf = id => Lt(SPL.letterOfWord(id)).ipa;
    const doCall = () => {
      const open = board.filter(id => !marked.includes(id) && !calls.includes(SPL.letterOfWord(id)));
      const src = open.length ? open : board.filter(id => !marked.includes(id));
      if (!src.length) return;
      const k = SPL.letterOfWord(SPL.pick(src)); setCall(k); setCalls(calls.concat(k)); setFb(null); SPL.Audio.sound(k);
    };
    const tap = id => {
      if (!call) return SPL.Audio.word(id);
      if (Lt(call).ipa === ipaOf(id) && !marked.includes(id)) { const m = marked.concat(id); setMarked(m); SPL.Audio.word(id); setFb({ kind: 'good', text: `${cap(W(id).word)} starts with ${SPL.ipa(call)}!` }); if (lines(m)) setTimeout(() => SPL.Audio.text('Bingo!'), 900); }
      else { setFb({ kind: 'try', text: 'Listen again!' }); SPL.Audio.again(); }
    };
    const lines = m => { const at = i => m.includes(board[i]); const rows = Math.floor(board.length / cols);
      for (let r = 0; r < rows; r++) if ([0, 1, 2, 3].every(c => at(r * cols + c))) return true;
      for (let c = 0; c < cols; c++) if ([...Array(rows).keys()].every(r => at(r * cols + c))) return true; return false; };
    const bingo = lines(marked);
    const talk = [["Listen to Lumi. What sound is it?", call ? `${SPL.ipa(call)}!` : '...'], ["Which picture starts with that sound?", call ? (board.filter(id => Lt(call).ipa === ipaOf(id)).map(id => cap(W(id).word)).join('! ') + '!') : '...'], ["Do we have a line?", bingo ? 'BINGO!' : 'Not yet!']];
    return html`<${Act} gid="bingo" talk=${talk} tools=${html`
        ${call && html`<span class="prompt" style="font-size:var(--fs-l)">Call: <span class="snd">${SPL.ipa(call)}</span></span>`}
        <${Btn} cls="gold" icon="speaker" onClick=${doCall}>Lumi calls!</${Btn}>
        ${call && html`<${Btn} icon="repeat" onClick=${() => SPL.Audio.sound(call)}>Again</${Btn}>`}
        <${Btn} cls="sm" icon="reset" onClick=${() => { setBoard(build()); setMarked([]); setCalls([]); setCall(null); }}>New board</${Btn}>`}>
      <div class="bingo" style=${`grid-template-columns:repeat(${cols},minmax(0,1fr))`}>${board.map(id => html`<button key=${id} class=${'bcell' + (marked.includes(id) ? ' on' : '')} onClick=${() => tap(id)}>
          <${SPL.Photo} id=${id} reveal=${marked.includes(id)} />${marked.includes(id) && html`<span class="stamp">★</span>`}</button>`)}</div>
      ${bingo ? html`<div class="poptxt" style="position:static">BINGO!</div>` : html`<${SPL.Feedback} fb=${fb} />`}
    </${Act}>`;
  };

  /* ================= Review: Unit Check (individual) ================= */
  S.unitCheck = function UnitCheck({ ls }) {
    const ctx = SPL.useCtx(); const cls = SPL.currentClass(ctx.settings);
    const [sid, setSid] = useState(cls.students[0] && cls.students[0].id); const [sc, setSc] = useState({}); const [cur, setCur] = useState(ls.letters[0]); const [saved, setSaved] = useState(false);
    const s = cls.students.find(x => x.id === sid);
    const cyc = (k, f) => { const v = (sc[k] || {})[f]; const nv = v === 2 ? 1 : v === 1 ? null : 2; setSc(Object.assign({}, sc, { [k]: Object.assign({}, sc[k], { [f]: nv }) })); setSaved(false); };
    const F = [['name', 'Name'], ['sound', 'Sound'], ['word', 'Word']];
    const pct = f => { const v = ls.letters.map(k => (sc[k] || {})[f]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / (ls.letters.length * 2) * 100) : null; };
    const save = () => { if (!s) return; const all = SPL.Store.get('results', []); all.push({ id: SPL.uid(), date: SPL.today(), lesson: ls.id, title: ls.title, classId: cls.id, className: cls.name, studentId: s.id, name: s.name, scores: sc, pct: { name: pct('name'), sound: pct('sound'), word: pct('word') } }); SPL.Store.set('results', all); setSaved(true); SPL.toast(s.name + ' 평가 저장 완료'); };
    const L = Lt(cur);
    const talk = [["What's the letter name?", `${L.upper}!`], ["What sound does it make?", `${SPL.ipa(cur)}!`], ["What is it?", `It's ${SPL.withArt(L.words[0])}.`]];
    return html`<${Act} gid="unitCheck" talk=${talk} tools=${html`
        <select class="inp" value=${sid} onChange=${e => { setSid(e.target.value); setSc({}); setSaved(false); }} aria-label="student">${cls.students.map(x => html`<option value=${x.id}>${x.name}</option>`)}</select>
        <${Btn} cls="mint" icon="check" onClick=${save}>${saved ? 'Saved' : 'Save'}</${Btn}>`}>
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:18px;min-height:0;flex:1">
        <div style="display:grid;gap:10px;justify-items:center;align-content:center">
          <div class="bigletter" style="font-size:clamp(90px,20vh,220px)"><span>${L.upper}</span><span class="lo">${L.lower}</span></div>
          <div class="tools">${L.words.map(id => html`<div style="width:clamp(100px,16vh,170px)" key=${id}><${Card} id=${id} speak=${false} /></div>`)}</div>
        </div>
        <div style="overflow:auto;background:#fff;border-radius:18px;padding:10px 14px">
          <table class="t"><thead><tr><th>Letter</th>${F.map(([, l]) => html`<th>${l}</th>`)}</tr></thead><tbody>
            ${ls.letters.map(k => html`<tr key=${k} style=${cur === k ? 'background:#fff4cf' : ''}><td><button class="tab" style="min-height:40px;font-size:20px" onClick=${() => setCur(k)}>${k.toUpperCase()}${k}</button></td>
              ${F.map(([f]) => { const v = (sc[k] || {})[f]; return html`<td><button class="tab" style=${'min-height:40px;min-width:56px;' + (v === 2 ? 'background:var(--mint);color:#fff' : v === 1 ? 'background:var(--sun)' : '')} onClick=${() => { setCur(k); cyc(k, f); }}>${v === 2 ? '✓' : v === 1 ? '△' : '·'}</button></td>`; })}</tr>`)}
          </tbody></table>
          <p class="ko" style="font-size:13px;color:var(--muted)">눌러서 ✓(혼자 성공) → △(도움 받아) → ·(아직) · Name ${pct('name') ?? '—'}% · Sound ${pct('sound') ?? '—'}% · Word ${pct('word') ?? '—'}%</p>
        </div>
      </div>
    </${Act}>`;
  };
})();
