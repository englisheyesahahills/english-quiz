/* SAY & SHINE PHONICS — LEVEL 2A·2B scenes (short vowel word families)
   Loaded after scenes.js; only used when ?book=2a. 제작: 스텔라원장 */
(function () {
  const SPL = window.SPL, html = SPL.html, I = SPL.Icon, Btn = SPL.Btn, Card = SPL.Card, Act = SPL.Act, S = SPL.S;
  const { useState, useEffect, useMemo, useRef } = React;
  const W = id => SPL.W(id), Lt = k => SPL.Lt(k);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const rimeOf = id => { const k = SPL.letterOfWord(id); const L = SPL.D.letters[k]; return L && L.rime ? L.rime : null; };
  const onsetOf = (id, r) => id.slice(0, id.length - r.length);
  const famKo = ls => ls.letters.map(k => `${Lt(k).upper} /${Lt(k).ipa}/: ${Lt(k).tipKo}`);
  const VOW = { a: 'æ', e: 'ɛ', i: 'ɪ', o: 'ɑ', u: 'ʌ' };
  const Rime = ({ r, big }) => html`<span class=${'rime' + (big ? ' big' : '')}><b class="v">${r[0]}</b>${r.slice(1)}</span>`;
  const allFamilies = () => Object.keys(SPL.D.letters).filter(k => SPL.D.letters[k].rime);

  /* ================= Meet the Word Family ================= */
  S.meetFamily = function MeetFamily({ ls }) {
    const fams = ls.letters.filter(k => Lt(k).rime);
    const [ti, setTi] = useState(0); const k = fams[ti] || fams[0]; const L = Lt(k); const r = L.rime;
    const [cur, setCur] = useState(null); const [step, setStep] = useState(3); const run = useRef(0);
    useEffect(() => { run.current++; setCur(null); setStep(3); }, [ti]);
    useEffect(() => () => { run.current++; SPL.Audio.stop(); }, []);
    const one = async (id, t) => {
      setCur(id); setStep(0); await SPL.wait(900); if (run.current !== t) return false; setStep(1);
      await SPL.wait(900); if (run.current !== t) return false; setStep(2); await SPL.Audio.word(id); if (run.current !== t) return false; setStep(3); return true;
    };
    const blend = id => { SPL.Audio.stop(); one(id, ++run.current); };
    const blendAll = async () => { SPL.Audio.stop(); const t = ++run.current; for (const id of L.words) { if (!(await one(id, t))) return; await SPL.wait(600); } };
    const c = cur || L.words[0]; const on = onsetOf(c, r);
    const talk = [[`This is the ${L.upper} family. Say it with me!`, `${L.upper}! /${L.ipa}/!`], [`${on}... ${r}... What word is it?`, `${cap(c)}!`],
      [`${cap(L.words[0])} and ${L.words[1]}. Do they rhyme?`, `Yes! ${cap(L.words[0])}, ${L.words[1]}!`], ...L.qa.map(([q, a]) => [q, a])];
    return html`<${Act} gid="meetFamily" tabs=${fams.map(x => Lt(x).upper + ' family')} tab=${ti} onTab=${setTi} talk=${talk} ko=${famKo(ls)}
        tools=${html`<${Btn} cls="gold" icon="play" onClick=${blendAll}>Blend all</${Btn}><${Btn} cls="sm" icon="speaker" onClick=${() => SPL.Audio.sound(k)}>/${L.ipa}/</${Btn}>`}>
      <div class="fam">
        <div class="fam-eq">
          <span class=${'tile on' + (cur && step >= 0 ? ' show' : '')}>${cur ? on : '?'}</span><span class="op">+</span>
          <span class=${'tile ri' + (step >= 1 || !cur ? ' show' : '')}><${Rime} r=${r} /></span><span class="op">=</span>
          <span class=${'tile wd' + (cur && step >= 2 ? ' show' : '')}>${cur && step >= 2 ? html`${on}<${Rime} r=${r} />` : '?'}</span>
        </div>
        <div class="fam-row">${L.words.map(id => html`<button key=${id} class=${'fam-w' + (cur === id ? ' on' : '')} onClick=${() => blend(id)}>
            <${SPL.Photo} id=${id} reveal=${true} /><span class="fw">${onsetOf(id, r)}<${Rime} r=${r} /></span></button>`)}
          ${L.bonus && html`<button class="fam-w bonus" onClick=${() => SPL.Audio.text(L.bonusSentence)}><${SPL.Photo} id=${L.bonus} reveal=${true} /><span class="fw">${onsetOf(L.bonus, r)}<${Rime} r=${r} /></span><small>Bonus</small></button>`}</div>
        <div class="fam-chant">${L.chant.map((x, i) => html`<button key=${i} class="songline sm" onClick=${() => SPL.Audio.text(x)}>${x}</button>`)}</div>
      </div>
    </${Act}>`;
  };

  /* ================= Word Builder (real word or silly word?) ================= */
  S.wordBuilder = function WordBuilder({ ls }) {
    const fams = ls.letters.filter(k => Lt(k).rime);
    const onsets = useMemo(() => {
      const o = []; ls.words.forEach(id => { const r = rimeOf(id); if (r) { const x = onsetOf(id, r); if (!o.includes(x)) o.push(x); } });
      SPL.shuffle(['b', 'd', 'f', 'h', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'w', 'z']).forEach(x => { if (o.length < 9 && !o.includes(x)) o.push(x); });
      return o.sort();
    }, [ls]);
    const [on, setOn] = useState(onsets[0]); const [fk, setFk] = useState(fams[0]); const [score, setScore] = useState({ real: 0, silly: 0 });
    const r = Lt(fk).rime; const word = on + r; const real = SPL.D.words[word] ? word : null;
    const say = () => { if (real) { SPL.Audio.word(real); setScore(s => Object.assign({}, s, { real: s.real + 1 })); } else { SPL.Audio.text('Silly word!'); setScore(s => Object.assign({}, s, { silly: s.silly + 1 })); } };
    const talk = [[`Let's make a word! ${on} plus ${r}. What word is it?`, `${cap(word)}!`], [real ? `Is ${word} a real word?` : `Is ${word} a real word?`, real ? `Yes! It's ${SPL.withArt(real)}!` : 'No! Silly word!'],
      ["Change the first sound. What's the new word?", '...']];
    return html`<${Act} gid="wordBuilder" talk=${talk} ko=${famKo(ls)} tools=${html`<span class="counter">Real ${score.real} · Silly ${score.silly}</span>
        <${Btn} cls="gold" icon="check" onClick=${say}>Read it!</${Btn}><${Btn} cls="sm" icon="dice" onClick=${() => { setOn(SPL.pick(onsets)); setFk(SPL.pick(fams)); }}>Mix</${Btn}>`}>
      <div class="wb">
        <div class="wb-col"><div class="sub">First sound</div><div class="wb-tiles">${onsets.map(x => html`<button key=${x} class=${'tile sm on' + (x === on ? ' sel' : '')} onClick=${() => setOn(x)}>${x}</button>`)}</div></div>
        <div class="wb-mid">
          <div class="fam-eq"><span class="tile on show">${on}</span><span class="op">+</span><span class="tile ri show"><${Rime} r=${r} /></span></div>
          <div class="wb-word">${on}<${Rime} r=${r} /></div>
          <div class="wb-res">${real ? html`<div style="width:min(26vh,230px)"><${Card} id=${real} showWord=${false} /></div><span class="chip ok">Real word!</span>`
            : html`<div class="silly">?</div><span class="chip">Silly word!</span>`}</div>
        </div>
        <div class="wb-col"><div class="sub">Ending</div><div class="wb-tiles">${fams.map(x => html`<button key=${x} class=${'tile sm ri' + (x === fk ? ' sel' : '')} onClick=${() => setFk(x)}><${Rime} r=${Lt(x).rime} /></button>`)}</div></div>
      </div>
    </${Act}>`;
  };

  /* ================= Rhyme Time ================= */
  S.rhymeTime = function RhymeTime({ ls }) {
    const pool = useMemo(() => ls.words.filter(id => rimeOf(id)), [ls]);
    const others = useMemo(() => Object.keys(SPL.D.words).filter(id => !SPL.D.words[id].extra && rimeOf(id)), []);
    const make = () => {
      const a = SPL.pick(pool); const ra = rimeOf(a); const yes = Math.random() < .5;
      const same = pool.concat(others).filter(id => id !== a && rimeOf(id) === ra);
      const diff = pool.concat(others).filter(id => rimeOf(id) !== ra && (id[0] === a[0] || rimeOf(id)[0] === ra[0]));
      const b = yes && same.length ? SPL.pick(same) : SPL.pick(diff.length ? diff : others.filter(id => rimeOf(id) !== ra));
      return { a, b, yes: rimeOf(b) === ra };
    };
    const [q, setQ] = useState(make); const [ans, setAns] = useState(null); const [n, setN] = useState(1);
    const play = async () => { await SPL.Audio.word(q.a); await SPL.wait(350); await SPL.Audio.word(q.b); };
    const choose = v => { setAns(v); if (v === q.yes) SPL.Audio.praise(); else SPL.Audio.again(); };
    const talk = [[`Listen! ${q.a}, ${q.b}.`, `${cap(q.a)}, ${q.b}.`], ['Do they rhyme?', q.yes ? 'Yes, they rhyme!' : "No, they don't!"],
      q.yes ? ['What is the ending?', `-${rimeOf(q.a)}!`] : ['What are the endings?', `-${rimeOf(q.a)} and -${rimeOf(q.b)}!`]];
    return html`<${Act} gid="rhymeTime" talk=${talk} tools=${html`<span class="counter">#${n}</span><${Btn} icon="speaker" onClick=${play}>Listen</${Btn}>
        <${Btn} cls="solid" icon="next" onClick=${() => { setQ(make()); setAns(null); setN(n + 1); }}>Next</${Btn}>`}>
      <div class="rh">
        <div class="rh-pair"><div><${Card} id=${q.a} showWord=${ans != null} /></div><div class="rh-q">?</div><div><${Card} id=${q.b} showWord=${ans != null} /></div></div>
        <div class="prompt">Do they rhyme?</div>
        <div class="tools" style="justify-content:center">
          <button class=${'btn thumb' + (ans === true ? (q.yes ? ' good' : ' try') : '')} onClick=${() => choose(true)}><${I} n="up" />Yes, they rhyme!</button>
          <button class=${'btn thumb' + (ans === false ? (!q.yes ? ' good' : ' try') : '')} onClick=${() => choose(false)}><${I} n="down" />No, they don't!</button></div>
        ${ans != null && html`<div class="sub">${q.a}: <${Rime} r=${rimeOf(q.a)} /> · ${q.b}: <${Rime} r=${rimeOf(q.b)} /></div>`}
      </div>
    </${Act}>`;
  };

  /* ================= Sort (by family or by vowel) ================= */
  function Sorter({ ls, gid, groups, groupOf, label }) {
    const deck = useMemo(() => SPL.shuffle(ls.words.filter(id => groupOf(id))).slice(0, 12), [ls]);
    const [sel, setSel] = useState(null); const [put, setPut] = useState({}); const [fb, setFb] = useState(null);
    const drop = g => {
      if (!sel) return;
      if (groupOf(sel) === g) { setPut(Object.assign({}, put, { [sel]: g })); SPL.Audio.word(sel); setFb({ kind: 'good', text: `${cap(sel)}! ${label(g)}` }); setSel(null); }
      else { SPL.tryAgain(setFb, 'Read it again!'); }
    };
    const left = deck.filter(id => !put[id]);
    const talk = [['Pick a picture. What is it?', sel ? `It's ${SPL.withArt(sel)}!` : "It's ..."], ['Which house does it go in?', sel ? label(groupOf(sel)) : '...'], ['Read the words in the house!', '...']];
    return html`<${Act} gid=${gid} talk=${talk} tools=${html`<span class="counter">${deck.length - left.length} / ${deck.length}</span><${Btn} cls="sm" icon="reset" onClick=${() => { setPut({}); setSel(null); setFb(null); }}>Again</${Btn}>`}>
      <div class="sort">
        <div class="sort-deck">${left.map(id => html`<button key=${id} class=${'sort-card' + (sel === id ? ' sel' : '')} onClick=${() => { setSel(id); SPL.Audio.word(id); }}><${SPL.Photo} id=${id} reveal=${true} /><span>${id}</span></button>`)}
          ${!left.length && html`<div class="prompt">All done! Great job!</div>`}</div>
        <div class="sort-houses">${groups.map(g => html`<button key=${g} class="house" onClick=${() => drop(g)}><div class="roof">${label(g)}</div>
          <div class="in">${deck.filter(id => put[id] === g).map(id => html`<span class="chip">${id}</span>`)}</div></button>`)}</div>
      </div>
      <${SPL.Feedback} fb=${fb} />
    </${Act}>`;
  }
  S.familySort = ({ ls }) => {
    const groups = Array.from(new Set(ls.words.map(rimeOf).filter(Boolean))).slice(0, 6);
    return html`<${Sorter} ls=${Object.assign({}, ls, { words: ls.words.filter(id => groups.includes(rimeOf(id))) })} gid="familySort" groups=${groups} groupOf=${rimeOf} label=${g => '-' + g} />`;
  };
  S.vowelSort = ({ ls }) => {
    const vOf = id => { const vm = SPL.D.vowels || {}; if (vm[id]) return vm[id]; const r = rimeOf(id); return r ? r[0] : null; };
    const words = Array.from(new Set(ls.words.concat(SPL.prevWords(ls)))).filter(vOf);
    const groups = ['a', 'e', 'i', 'o', 'u'].filter(v => words.some(id => vOf(id) === v));
    return html`<${Sorter} ls=${Object.assign({}, ls, { words })} gid="vowelSort" groups=${groups} groupOf=${vOf} label=${v => `short ${v} /${VOW[v]}/`} />`;
  };

  /* ================= Which One? (minimal pairs) ================= */
  S.pairPick = function PairPick({ ls }) {
    const prs = ls.pairs || [];
    const [pi, setPi] = useState(0); const [said, setSaid] = useState(null); const [ans, setAns] = useState(null); const [n, setN] = useState(0);
    const p = prs[pi] || prs[0];
    const lumi = () => { const w = SPL.pick(p); setSaid(w); setAns(null); SPL.Audio.word(w); };
    const tap = w => { if (!said) return SPL.Audio.word(w); setAns(w); if (w === said) { SPL.Audio.praise(); setN(n + 1); } else SPL.Audio.again(); };
    const talk = [[`Listen! ${p[0]}, ${p[1]}. ${cap(p[0])}, ${p[1]}.`, `${cap(p[0])}, ${p[1]}!`], ['Lumi says one word. Which one?', said ? `${cap(said)}! This one!` : 'This one!'],
      ['Show me your mouth for /' + VOW[(rimeOf(p[0]) || 'a')[0]] + '/ and /' + VOW[(rimeOf(p[1]) || 'e')[0]] + '/!', '(mouth shapes)']];
    return html`<${Act} gid="pairPick" tabs=${prs.map(x => x.join(' / '))} tab=${pi} onTab=${i => { setPi(i); setSaid(null); setAns(null); }} talk=${talk}
        tools=${html`<span class="counter">★ ${n}</span><${Btn} cls="gold" icon="speaker" onClick=${lumi}>Lumi says!</${Btn}>${said && html`<${Btn} icon="repeat" onClick=${() => SPL.Audio.word(said)}>Again</${Btn}>`}`}>
      <div class="rh">
        <div class="rh-pair">${p.map(w => html`<div key=${w}><${Card} id=${w} showWord=${true} speak=${false} state=${ans === w ? (w === said ? 'good' : 'try') : ''} onClick=${() => tap(w)} /></div>`)}</div>
        <div class="prompt">${said ? 'Which one did Lumi say?' : 'Press “Lumi says!”'}</div>
        <div class="sub">${p.map(w => html`<span style="margin:0 14px">${w.slice(0, w.length - (rimeOf(w) || '').length)}<${Rime} r=${rimeOf(w) || w.slice(1)} /></span>`)}</div>
      </div>
    </${Act}>`;
  };

  /* ================= Family Check (individual) ================= */
  S.familyCheck = function FamilyCheck({ ls }) {
    const ctx = SPL.useCtx(); const cls = SPL.currentClass(ctx.settings);
    const fams = Array.from(new Set(ls.words.map(id => SPL.letterOfWord(id)))).filter(k => Lt(k) && Lt(k).rime);
    const [sid, setSid] = useState(cls.students[0] && cls.students[0].id); const [sc, setSc] = useState({}); const [cur, setCur] = useState(fams[0]); const [saved, setSaved] = useState(false);
    const s = cls.students.find(x => x.id === sid);
    const F = [['name', 'Read'], ['sound', 'Blend'], ['word', 'Spell']];
    const cyc = (k, f) => { const v = (sc[k] || {})[f]; const nv = v === 2 ? 1 : v === 1 ? null : 2; setSc(Object.assign({}, sc, { [k]: Object.assign({}, sc[k], { [f]: nv }) })); setSaved(false); };
    const pct = f => { const v = fams.map(k => (sc[k] || {})[f]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / (fams.length * 2) * 100) : null; };
    const save = () => { if (!s) return; const all = SPL.Store.get('results', []); all.push({ id: SPL.uid(), date: SPL.today(), lesson: ls.id, title: ls.title, classId: cls.id, className: cls.name, studentId: s.id, name: s.name, scores: sc, pct: { name: pct('name'), sound: pct('sound'), word: pct('word') } }); SPL.Store.set('results', all); setSaved(true); SPL.toast(s.name + ' 평가 저장 완료'); };
    const L = Lt(cur) || Lt(fams[0]); const w0 = L.words[0];
    const talk = [['Read the ending!', `${L.upper}! /${L.ipa}/`], [`${onsetOf(w0, L.rime)} + ${L.rime}. What word?`, `${cap(w0)}!`], [`Spell ${w0}!`, w0.toUpperCase().split('').join(', ') + '. ' + cap(w0) + '!']];
    return html`<${Act} gid="familyCheck" talk=${talk} tools=${html`
        <select class="inp" value=${sid} onChange=${e => { setSid(e.target.value); setSc({}); setSaved(false); }} aria-label="student">${cls.students.map(x => html`<option value=${x.id}>${x.name}</option>`)}</select>
        <${Btn} cls="mint" icon="check" onClick=${save}>${saved ? 'Saved' : 'Save'}</${Btn}>`}>
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:18px;min-height:0;flex:1">
        <div style="display:grid;gap:10px;justify-items:center;align-content:center">
          <div class="wb-word" style="font-size:clamp(80px,16vh,180px)">-<${Rime} r=${L.rime} /></div>
          <div class="tools">${L.words.map(id => html`<div style="width:clamp(140px,22vh,230px)" key=${id}><${Card} id=${id} speak=${true} /></div>`)}</div>
        </div>
        <div style="overflow:auto;background:#fff;border-radius:18px;padding:10px 14px">
          <table class="t"><thead><tr><th>Family</th>${F.map(([, l]) => html`<th>${l}</th>`)}</tr></thead><tbody>
            ${fams.map(k => html`<tr key=${k} style=${cur === k ? 'background:#fff4cf' : ''}><td><button class="tab" style="min-height:40px;font-size:20px" onClick=${() => setCur(k)}>-${k}</button></td>
              ${F.map(([f]) => { const v = (sc[k] || {})[f]; return html`<td><button class="tab" style=${'min-height:40px;min-width:56px;' + (v === 2 ? 'background:var(--mint);color:#fff' : v === 1 ? 'background:var(--sun)' : '')} onClick=${() => { setCur(k); cyc(k, f); }}>${v === 2 ? '✓' : v === 1 ? '△' : '·'}</button></td>`; })}</tr>`)}
          </tbody></table>
          <p class="ko" style="font-size:13px;color:var(--muted)">눌러서 ✓(혼자 성공) → △(도움 받아) → ·(아직) · Read ${pct('name') ?? '—'}% · Blend ${pct('sound') ?? '—'}% · Spell ${pct('word') ?? '—'}%</p>
        </div>
      </div>
    </${Act}>`;
  };
})();
