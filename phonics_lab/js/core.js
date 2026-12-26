/* SAY & SHINE PHONICS — core: storage, audio, data, helpers
   React + htm (no build step). Everything hangs on window.SPL. */
(function () {
  const SPL = (window.SPL = window.SPL || {});
  /* htm → React: accept plain HTML attributes (class, style strings) */
  const styleCache = new Map();
  const parseStyle = s => {
    if (styleCache.has(s)) return styleCache.get(s);
    const o = {};
    s.split(';').forEach(d => {
      const i = d.indexOf(':'); if (i < 0) return;
      const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim(); if (!k) return;
      o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
    });
    if (styleCache.size < 2000) styleCache.set(s, o);
    return o;
  };
  const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', autofocus: 'autoFocus', inputmode: 'inputMode', readonly: 'readOnly' };
  const h = (type, props, ...kids) => {
    if (props) {
      for (const k in RENAME) if (k in props) { props[RENAME[k]] = props[k]; delete props[k]; }
      if (typeof props.style === 'string') props.style = parseStyle(props.style);
    }
    return React.createElement(type, props, ...kids);
  };
  const html = htm.bind(h);
  SPL.html = html;

  /* ---------------- Storage ----------------
     The app only talks to SPL.Store. To move to a real server later,
     replace the adapter (get/set/remove) with API calls + auth; screens do not change. */
  const LocalAdapter = {
    get(k) { try { const v = localStorage.getItem(k); return v == null ? undefined : JSON.parse(v); } catch (e) { return undefined; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    remove(k) { try { localStorage.removeItem(k); } catch (e) {} },
    keys() { try { return Object.keys(localStorage); } catch (e) { return []; } }
  };
  const mem = {};
  const MemAdapter = { get: k => mem[k], set: (k, v) => { mem[k] = v; return true; }, remove: k => { delete mem[k]; }, keys: () => Object.keys(mem) };
  let adapter = LocalAdapter;
  try { localStorage.setItem('spl:test', '1'); localStorage.removeItem('spl:test'); } catch (e) { adapter = MemAdapter; }
  SPL.bookId = (() => { try { const b = (new URLSearchParams(location.search).get('book') || '1a').toLowerCase(); return /^(1[ab]|2[ab])$/.test(b) ? b : '1a'; } catch (e) { return '1a'; } })();
  const P = SPL.bookId === '1a' ? 'spl:' : 'spl' + SPL.bookId + ':';
  SPL.Store = {
    get(k, d) { const v = adapter.get(P + k); return v === undefined ? d : v; },
    set(k, v) { return adapter.set(P + k, v); },
    remove(k) { adapter.remove(P + k); },
    keys() { return adapter.keys().filter(k => k.startsWith(P)).map(k => k.slice(P.length)); },
    persistent: adapter === LocalAdapter,
    setAdapter(a) { adapter = a; }
  };

  /* ---------------- Toast bus ---------------- */
  const listeners = new Set();
  SPL.toast = (msg) => listeners.forEach(f => f(msg));
  SPL.onToast = (f) => { listeners.add(f); return () => listeners.delete(f); };

  /* ---------------- Helpers ---------------- */
  SPL.shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  SPL.pick = (a) => a[Math.floor(Math.random() * a.length)];
  SPL.uid = () => Math.random().toString(36).slice(2, 9);
  SPL.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  SPL.esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- Data helpers ---------------- */
  SPL.D = null;
  SPL.setData = d => { SPL.D = d; };
  SPL.slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
  SPL.W = id => (SPL.D.words[id] || { id, word: id, art: 'a', image: id + '.png', audio: id + '.mp3', clue: '', q: '' });
  SPL.Lt = k => SPL.D.letters[k];
  SPL.letterOfWord = id => { const L = SPL.D.letters; for (const k in L) if (L[k].words.includes(id)) return k; return String(id)[0]; };
  SPL.lessonIndex = id => SPL.D.lessons.findIndex(l => l.id === id);
  SPL.lesson = id => SPL.D.lessons.find(l => l.id === id) || SPL.D.lessons[0];
  /* every word of the lesson's letters (book words first, then song extras) */
  SPL.lessonWords = (ls) => { const o = ls.words.slice(); ls.letters.forEach(k => (SPL.Lt(k).words || []).forEach(w => { if (!o.includes(w)) o.push(w); })); return o; };
  SPL.prevLetters = (ls) => { const i = SPL.lessonIndex(ls.id); const o = []; SPL.D.lessons.slice(0, Math.max(0, i)).forEach(l => l.letters.forEach(k => { if (!o.includes(k) && !ls.letters.includes(k)) o.push(k); })); return o; };
  SPL.prevWords = (ls) => { const i = SPL.lessonIndex(ls.id); const o = []; SPL.D.lessons.slice(0, Math.max(0, i)).forEach(l => l.words.forEach(w => { if (!o.includes(w) && !ls.words.includes(w)) o.push(w); })); return o; };
  SPL.img = (w) => w && w.image ? SPL.D.assets.wordImages + w.image : '';
  SPL.sceneImg = (k) => SPL.D.assets.sceneImages + SPL.Lt(k).scene;
  SPL.withArt = (w) => { const W = typeof w === 'string' ? SPL.W(w) : w; return (W.art ? W.art + ' ' : '') + W.word; };
  SPL.plural = (w) => {
    const W = typeof w === 'string' ? SPL.W(w) : w;
    if (W.id === 'four') return 'four frogs';
    if (W.art === 'the' || W.art === 'my') return W.art + ' ' + W.word;
    if (!W.art) return W.word;
    if (/(ch|sh|x|s)$/.test(W.word)) return W.word + 'es';
    return W.word + 's';
  };
  SPL.ipa = k => '/' + SPL.Lt(k).ipa + '/';

  /* ---------------- Audio ----------------
     One sound at a time. Words: assets/audio/words/<id>.mp3, else TTS.
     Sentences: assets/audio/sentences/<slug>.mp3 (e.g. it_says_meow.mp3), else TTS.
     Letter sounds: assets/audio/phonemes/<letter>.mp3 ONLY (never TTS, so /b/ is never 'buh'). */
  const missing = new Set(), warned = new Set();
  let token = 0, cur = null, voice = null;
  function pickVoice() {
    try {
      const vs = speechSynthesis.getVoices();
      voice = vs.find(v => /en-US/i.test(v.lang) && /Samantha|Google US|Jenny|Aria|Female/i.test(v.name)) || vs.find(v => /en-US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
    } catch (e) { voice = null; }
  }
  try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
  const wait = ms => new Promise(r => setTimeout(r, ms));
  SPL.wait = wait;
  function warnOnce(k, msg) { if (warned.has(k)) return; warned.add(k); SPL.toast(msg); }
  const A = SPL.Audio = {
    stop() { token++; if (cur) { try { cur.pause(); } catch (e) {} cur = null; } try { speechSynthesis.cancel(); } catch (e) {} },
    file(src, rate = 1) {
      return new Promise(res => {
        if (!src || missing.has(src)) return res(false);
        let done = false; const fin = v => { if (!done) { done = true; res(v); } };
        const a = new Audio(src); a.playbackRate = rate; cur = a;
        a.onended = () => fin(true); a.onerror = () => { missing.add(src); fin(false); };
        const p = a.play(); if (p && p.catch) p.catch(() => fin(false));
      });
    },
    say(text, opt = {}) {
      return new Promise(res => {
        try {
          if (!('speechSynthesis' in window)) { warnOnce('tts', '이 브라우저는 음성 합성(TTS)을 지원하지 않습니다. 음원 파일을 연결해 주세요.'); return res(false); }
          const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; if (voice) u.voice = voice;
          u.rate = opt.rate || 0.9; u.pitch = 1.05;
          let done = false; const fin = () => { if (!done) { done = true; res(true); } };
          u.onend = fin; u.onerror = fin; setTimeout(fin, 1200 + String(text).length * 160);
          speechSynthesis.speak(u);
        } catch (e) { res(false); }
      });
    },
    async word(id, opt = {}) {
      const W = typeof id === 'string' ? SPL.W(id) : id; if (!W) return;
      A.stop(); const t = token;
      const ok = await A.file(SPL.D.assets.wordAudio + W.audio, opt.slow ? 0.75 : 1);
      if (ok || t !== token) return;
      await A.say(W.word.replace('_', '-'), { rate: opt.slow ? 0.55 : 0.85 });
    },
    async text(text, opt = {}) {
      if (!text) return;
      A.stop(); const t = token;
      const clean = String(text).replace(/\/[^/]+\//g, '').trim();
      const ok = await A.file(SPL.D.assets.sentenceAudio + SPL.slug(clean) + '.mp3', opt.slow ? 0.8 : 1);
      if (ok || t !== token) return;
      await A.say(clean, { rate: opt.slow ? 0.6 : 0.9 });
    },
    async sound(k, keep) {
      if (!keep) A.stop();
      const base = SPL.D.assets.phonemeAudio;
      const ok = base ? await A.file(base + k + '.mp3') : false;
      if (!ok) { SPL.onSoundCard && SPL.onSoundCard(k); await wait(900); }
      return ok;
    },
    async name(k) {
      A.stop(); const t = token;
      const ok = await A.file(SPL.D.assets.letterNameAudio + k + '_name.mp3');
      if (!ok && t === token) await A.say(k.toUpperCase() + '.', { rate: 0.8 });
    },
    praise() { return A.text(SPL.pick(['Great job!', 'Super!', 'Wonderful!', 'Well done!', 'Awesome!', 'You did it!'])); },
    again() { return A.text(SPL.pick(["Hmm, let's listen again.", 'Almost!', 'Try one more time.'])); },
    get token() { return token; }
  };

  SPL.loadJSON = async (url) => { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url + ' (' + r.status + ')'); return r.json(); };
  SPL.loadData = async () => {
    const base = await SPL.loadJSON('data/qv' + SPL.bookId + '.json');
    const ov = SPL.Store.get('data:qv' + SPL.bookId);
    const d = ov ? Object.assign({}, base, ov) : base;
    d._base = base; d._edited = !!ov;
    return d;
  };
  SPL.PARTICIPATION = ['Everybody Say', 'Pair Talk', 'Think & Say', 'Individual Turn', 'Team Challenge', 'Show Me', 'Stand Up & Speak'];
})();
