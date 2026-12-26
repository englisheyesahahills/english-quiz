# SAY & SHINE PHONICS 2B books (LISTEN & SPEAK + READ & WRITE) · 제작: 스텔라원장
import os, sys, math, random
os.environ['BOOK'] = '2b'
src = open('/home/claude/book/gen3.py').read().split('# ---------------- STUDENT BOOK')[0]
exec(src)  # gen2 helpers (row, talk, img, disp, art...) + Book2 with Lumi decorations
LEVEL = 'Level 2B'; TOZ = 'Short o · u'
VIPA = {'a': 'æ', 'e': 'ɛ', 'i': 'ɪ', 'o': 'ɑ', 'u': 'ʌ'}
def mouthOf(v): return next(L['mouth'] for L in LT.values() if L.get('rime') and L['rime'][0] == v)
for _k, _L in LT.items():
    if _L.get('rime') and not _L.get('hidden'): _L['words'] = [w for w in _L['words'] if w not in ('cot', 'pop', 'hut', 'dug', 'pug', 'bun')]
def rime(k): return LT[k].get('rime')
def rimeOf(w):
    for k, L in LT.items():
        if L.get('rime') and w in L['words']: return L['rime']
    for k, L in LT.items():
        if L.get('rime') and w.endswith(L['rime']): return L['rime']
    return None
def R(r, c=CORAL): return f"<span class='rm'><b style='color:{c}'>{r[0]}</b>{r[1:]}</span>"
def split(w): r = rimeOf(w) or w[1:]; return w[:len(w) - len(r)], r
def lab_of(ls): return f"Unit {ls['unit']} · Lesson {ls['lesson']} · {ls['title']}"
EXTRA = """
.fhero .fbig{white-space:nowrap;font-size:50pt}
.rm b{display:inline!important}.hero+.words4 .wc img{width:27mm;height:27mm}.hero+.words4 .wc{padding:1mm}
.rm{font-weight:800}.fbig{font:800 58pt Lexend;color:#16264a;line-height:1}
.fhero{display:flex;gap:6mm;align-items:center;background:#fff8e6;border-radius:5mm;padding:4mm 6mm}
.fhero .fbig{min-width:52mm;text-align:center;background:#fff;border:1.2mm solid var(--c);border-radius:5mm;padding:2mm 4mm}
.eqs{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.eqs .eq{font-size:16pt;gap:1.6mm;padding:1.5mm 2mm}.eqs .eq img{width:17mm;height:17mm}.eqs .eq .t{min-width:8mm;padding:0 1.5mm}.eqs .eq .bx{min-width:16mm}
.eq{display:flex;align-items:center;gap:2.5mm;background:#fff;border:.5mm solid #e8dcc0;border-radius:4mm;padding:2mm 3mm;font:800 22pt Lexend;color:#16264a}
.eq img{width:22mm;height:22mm;object-fit:cover;border-radius:3mm}.eq .t{border:.6mm solid #2f9be8;border-radius:2.5mm;padding:0 2.5mm;min-width:11mm;text-align:center}
.eq .t.r{border-color:#ff6f59}.eq .op{color:#9aa1b2;font-size:16pt}
.eq .bx{display:inline-block;border-bottom:.6mm solid #16264a;min-width:26mm;height:9mm}
.onsets{display:flex;gap:2.5mm;flex-wrap:wrap;justify-content:center;margin:2mm 0}.onsets span{font:800 20pt Lexend;color:#2f9be8;border:.6mm solid #2f9be8;border-radius:2.5mm;padding:0 3mm;background:#fff}
.mk{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}
.mk>div{background:#fff;border:.5mm solid #e8dcc0;border-radius:4mm;padding:2mm 3mm;display:grid;gap:1.5mm;font:700 15pt Lexend;color:#16264a}
.mk .rs{display:flex;gap:4mm;font-size:11pt;color:#5d6a85}
.rhy{display:grid;grid-template-columns:1fr 1fr;gap:2mm}
.rhy>div{background:#fff;border:.5mm solid #e8dcc0;border-radius:4mm;padding:2mm;display:grid;grid-template-columns:1fr 8mm 1fr;align-items:center;justify-items:center;gap:1.5mm}.rhy .yb{grid-column:1/-1;display:flex!important;gap:3mm}
.rhy img{width:20mm;height:20mm;object-fit:cover;border-radius:3mm}.rhy .yb{display:grid;gap:1.5mm;font:600 10pt Lexend}.rhy .yb span{border:.4mm solid #e8dcc0;border-radius:99px;padding:1mm 2mm}
.rhy small{display:block;font:700 11pt Lexend;color:#16264a;text-align:center}
.houses{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:3mm;margin-top:3mm}
.houses>div{border:.7mm solid #16264a;border-radius:3mm;min-height:34mm;background:#fff;position:relative;padding-top:11mm}
.houses>div b{position:absolute;top:0;left:0;right:0;background:#16264a;color:#fbf5e6;font:800 15pt Lexend;text-align:center;padding:1mm}
.houses .dot{position:absolute;top:-3mm;left:50%;width:4mm;height:4mm;border-radius:50%;background:#16264a;transform:translateX(-50%)}
.pics{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:3mm}.pics>div{text-align:center;position:relative}.pics img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:3mm;border:.4mm solid #e8dcc0}
.pics .dot{display:block;margin:1mm auto 0;width:3.5mm;height:3.5mm;border-radius:50%;background:#16264a}
.pp{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.pp>div{display:flex;align-items:center;gap:3mm;background:#fff;border:.5mm solid #e8dcc0;border-radius:4mm;padding:2mm}
.pp img{width:23mm;height:23mm;object-fit:cover;border-radius:3mm}.pp .cw{display:flex;gap:2mm;font:800 17pt Lexend;color:#16264a}.pp .cw span{border:.5mm solid #c9cfdb;border-radius:99px;padding:0 3mm}
.mv{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}.mv>div{text-align:center;background:#fff;border:.5mm solid #e8dcc0;border-radius:4mm;padding:2mm}
.mv img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:3mm}.mv .w{font:800 19pt Lexend;color:#16264a}.mv .vb{display:inline-block;width:8mm;height:9mm;border:.6mm solid #ff6f59;border-radius:2mm;vertical-align:middle;margin:0 .5mm}
.mv .ch{font:600 10pt Lexend;color:#5d6a85}
"""
def peek(B, ls, step, lab):
    rnd = random.Random(ls['id']); words = ls['words'][:4]; pics = words[:]; rnd.shuffle(pics)
    if pics == words: pics = pics[1:] + pics[:1]
    w0 = words[0]
    B.page(step, 'Peekaboo Pictures', 'Listen · Guess · Match', f"""
<p class='inst'>👂 Listen to the clue. Guess! Draw a line. <span class='kr'>단서를 듣고(읽고) 알맞은 그림과 선으로 이어요.</span></p>
<div class='match'><div class='mcol'>{''.join(f"<div class='clue'><span class='cn'>{i+1}</span><div><div class='c1'>{WD[w]['clue']}</div><div class='c2'>{WD[w]['q']}</div></div><span class='dot'></span></div>" for i, w in enumerate(words))}</div>
<div class='pcol'>{''.join(f"<div class='mpic'><span class='dot'></span><img src='{img(p)}'></div>" for p in pics)}</div></div>
<div class='box'><div class='bh'>💬 Guess and say! <span class='kr'>문을 열기 전에 영어로 추측해요.</span></div>
 {talk(WD[w0]['clue'], f"Is it {art(w0)} {disp(w0)}?".replace('  ', ' '))}{talk('Knock, knock! Peek!', f"Yes! It's {art(w0)} {disp(w0)}!".replace('  ', ' '))}</div>
""", "그림을 가리고 단서 문장만 읽어 주세요. 아이가 'Is it a ___?'로 맞혀 봅니다.", lab)

def exit_box(lines, title='🎟️ Exit Ticket · Goodbye!', kr='오늘 할 수 있게 된 것에 색칠해요.'):
    return f"""<div class='exit'><div class='bh'>{title} <span class='kr'>{kr}</span></div>
<div class='ex'>{''.join(f"<div>{x} <span>☆☆☆</span></div>" for x in lines)}</div>
<div class='sign'><div>Teacher ⭐ stamp<div class='stamp'></div></div><div>Parent sign<div class='line'></div></div><div class='by'>{talk('Goodbye, everyone!', 'Goodbye! See you!')}</div></div></div>"""

def spin_page(B, ls, step, lab, lines):
    words = ls['words'][:4]; seg = ''; cols4 = [CORAL, GOLD, BLUE, GREEN]
    for i, w in enumerate(words):
        a0 = math.radians(i * 90 - 90); a1 = math.radians((i + 1) * 90 - 90); am = (a0 + a1) / 2
        x0, y0 = 50 + 48 * math.cos(a0), 50 + 48 * math.sin(a0); x1, y1 = 50 + 48 * math.cos(a1), 50 + 48 * math.sin(a1)
        cx, cy = 50 + 27 * math.cos(am), 50 + 27 * math.sin(am)
        seg += f"<path d='M50 50 L{x0:.1f} {y0:.1f} A48 48 0 0 1 {x1:.1f} {y1:.1f}Z' fill='{cols4[i]}'/><circle cx='{cx:.1f}' cy='{cy:.1f}' r='14' fill='#fff'/><image href='{img(w)}' x='{cx-11:.1f}' y='{cy-11:.1f}' width='22' height='22'/>"
    s1 = f"{cap((art(words[0]) + ' ' + words[0]).strip())}. I can read it!"
    B.page(step, 'Spin & Say · Goodbye', 'Stand up and say it!', f"""
<div class='spin'><svg viewBox='0 0 100 100'>{seg}<circle cx='50' cy='50' r='6' fill='#fff' stroke='{NAVY}' stroke-width='2'/><path d='M50 0 l-5 -0 l5 9 l5 -9z' fill='{NAVY}'/></svg>
<div><p class='inst'>🎡 Spin with a pencil and a clip! Say a sentence. <span class='kr'>연필+클립으로 돌려서 나온 그림으로 문장을 말해요.</span></p>
<div class='frames'><span>___. I can read it!</span><span>Look! A(n) ___!</span><span>Show me a(n) ___!</span></div>
{talk('Stand up and say it!', s1)}</div></div>
<div class='box'><div class='bh'>✏️ Trace the sentence.</div>{row([['t', s1]], 18, 182)}</div>
{exit_box(lines)}
""", "오늘 배운 단어를 하나 골라 'Show me a ___!' 하고 말해 보세요. 아이가 그림을 가리키며 단어를 말합니다.", lab)

def bonusline(ks):
    b = [LT[k]['bonus'] for k in ks if LT[k].get('bonus') and LT[k]['bonus'] in WD]
    return f"<div class='bonusl'>⭐ Lumi's Bonus Words: {' · '.join(f"<span><img src='{img(x)}'>{x}</span>" for x in b)}</div>" if b else ''
# ---------------- LISTEN & SPEAK ----------------
def sb_lesson(B, ls):
    rnd = random.Random(ls['id']); ks = ls['letters']; words = ls['words']; lab = lab_of(ls)
    col = {k: PAL[i % 3] for i, k in enumerate(ks)}
    big = ' '.join(f"<span style='color:{col[k]}'>-{rime(k)}</span>" for k in ks)
    B.page('1', 'Hello!', "Today's Mission", f"""
<div class='hero'><img class='lumi' src='{IMG}lumi.png'>
 <div><div class='u'>UNIT {ls['unit']} · LESSON {ls['lesson']}</div><div class='big'>{big}</div><div class='hk'>오늘은 {' · '.join('-' + rime(k) for k in ks)} 단어 가족! 첫소리와 끝소리를 붙여 읽어요.</div></div></div>
<div class='words4'>{''.join(f"<div class='wc'><img src='{img(w)}'><b>{w[:len(w)-len(rimeOf(w))]}{R(rimeOf(w))}</b></div>" for w in words)}</div>
{bonusline(ks)}
<div class='box'><div class='bh'>👋 Say hello! <span class='kr'>영어로 인사하고 내 이름을 써요.</span></div>
 {talk("What's your name?", "I'm ________.")}<div class='namerow'><span>My name is</span>{row([['b', 120]], 18, 125)}</div></div>
<div class='box'><div class='bh'>⭐ Today I will… <span class='kr'>수업이 끝나면 별을 색칠해요.</span></div>
 <ul class='mission'><li>☆ blend and read <b>{' · '.join(words)}</b></li><li>☆ hear the rhyme: <b>{words[0]}, {words[1]}</b></li><li>☆ read the story: <i>{ls['read'][0]}</i></li></ul></div>
""", f"오늘 배울 단어 {', '.join(words)}를 아이와 함께 소리 내어 읽어 주세요.", lab)
    peek(B, ls, '2', lab)
    for k in ks:
        L = LT[k]; r = rime(k); c = col[k]
        eqs = ''.join(f"<div class='eq'><img src='{img(w)}'><span class='t'>{w[:len(w)-len(r)]}</span><span class='op'>+</span><span class='t r'>{R(r)}</span><span class='op'>=</span><span>{w[:len(w)-len(r)]}{R(r)}</span></div>" for w in L['words'])
        bon = f"<div class='eq'><img src='{img(L['bonus'])}'><span class='t'>{L['bonus'][:len(L['bonus'])-len(r)]}</span><span class='op'>+</span><span class='t r'>{R(r)}</span><span class='op'>=</span><span class='bx'></span> <small style='font:600 9pt Lexend;color:#c2477a'>⭐ Bonus</small></div>" if L.get('bonus') and L['bonus'] in WD else ''
        B.page('3', f'Meet the -{r} Family', f'-{r} says /{L["ipa"]}/', f"""
<div class='fhero' style='--c:{c}'><div class='fbig'>-{R(r)}</div><div><div class='snd' style='font:800 20pt Lexend;color:{c}'>/{L['ipa']}/ /{L['ipa']}/ {L['words'][0]}!</div>
<div class='tip'><b>👄 Mouth</b> {L['mouth']}</div><div class='tip'><b>🙌 Action</b> {L['action']}</div></div></div>
<p class='inst'>🔗 Blend! First sound + ending = word. <span class='kr'>첫소리와 끝소리를 붙여 읽어요. 보너스 단어는 빈칸에 써 봐요.</span></p>
<div class='eqs'>{eqs}{bon}</div>
<div class='box'><div class='bh'>🎵 Say the chant. <span class='kr'>칠판 노래를 따라 말해요.</span></div><ol style='margin:0;padding-left:6mm;font:600 13pt Lexend;color:#16264a'>{''.join(f'<li>{x}</li>' for x in L['chant'][:3])}</ol></div>
{talk(f"{L['words'][0][:len(L['words'][0])-len(r)]}... {r}... What word?", f"{cap(L['words'][0])}!")}{talk(f"{cap(L['words'][0])} and {L['words'][1]}. Do they rhyme?", f"Yes! {cap(L['words'][0])}, {L['words'][1]}!")}
""", f"'{L['words'][0][:len(L['words'][0])-len(r)]}… {r}… {L['words'][0]}!'처럼 천천히 끊었다가 붙여 읽는 놀이를 해 보세요.", lab)
    # 4 Word builder
    ons = []
    for w in words:
        o = split(w)[0]
        if o not in ons: ons.append(o)
    for x in 'bdfhlmnprstw':
        if len(ons) < 9 and x not in ons: ons.append(x)
    ons = sorted(ons)
    cards = []
    for k in ks:
        r = rime(k)
        for o in rnd.sample(ons, 3): cards.append((o, r))
    cards = cards[:9]
    B.page('4', 'Word Builder', 'Real word or silly word?', f"""
<p class='inst'>🧱 Put a first sound in front of the ending. Read it! Real word or silly word? <span class='kr'>첫소리를 붙여 읽고, 진짜 단어(Real)인지 없는 단어(Silly)인지 동그라미 해요.</span></p>
<div class='onsets'>{''.join(f'<span>{o}</span>' for o in ons)}</div>
<div class='mk'>{''.join(f"<div><div>{o} + {R(r)} = <span class='bx' style='display:inline-block;border-bottom:.6mm solid #16264a;min-width:20mm'></span></div><div class='rs'><span>○ Real word</span><span>○ Silly word</span></div></div>" for o, r in cards)}</div>
<div class='box'><div class='bh'>✏️ Make your own words! <span class='kr'>빈칸에 첫소리를 써서 단어를 만들어요.</span></div>{''.join(row([['b', 30], ['s', rime(k)], ['b', 30], ['s', rime(k)], ['b', 30], ['s', rime(k)]], 17, 182) for k in ks)}</div>
{talk(f"{split(words[0])[0]} plus {split(words[0])[1]}. What word is it?", f"{cap(words[0])}! It's a real word!")}{talk(f"z plus {split(words[0])[1]}?", f"Z{split(words[0])[1]}! Silly word!")}
""", "첫소리만 바꿔 가며 'bat, cat, fat, zat…' 처럼 말해 보세요. 없는 단어가 나오면 함께 웃어요!", lab)
    # 5 Rhyme time
    allr = [w for w in WD if rimeOf(w) and not WD[w].get('extra')]
    prs = []
    for i in range(6):
        a = words[i % len(words)]; ra = rimeOf(a)
        if i % 2 == 0: b = rnd.choice([w for w in allr if rimeOf(w) == ra and w != a])
        else: b = rnd.choice([w for w in allr if rimeOf(w) != ra and rimeOf(w)[0] == ra[0]] or [w for w in allr if rimeOf(w) != ra])
        prs.append((a, b))
    rnd.shuffle(prs)
    B.page('5', 'Rhyme Time', 'Do they rhyme?', f"""
<p class='inst'>🎶 Say the two words. Do they rhyme? Circle! <span class='kr'>두 단어를 말해 보고 끝소리가 같으면 Yes, 다르면 No에 동그라미 해요.</span></p>
<div class='rhy'>{''.join(f"<div><div><img src='{img(a)}'><small>{a}</small></div><b style='font:800 16pt Lexend;color:{GOLD};text-align:center'>?</b><div><img src='{img(b)}'><small>{b}</small></div><div class='yb'><span>👍 Yes, they rhyme!</span><span>👎 No, they don't.</span></div></div>" for a, b in prs)}</div>
<div class='box'><div class='bh'>✏️ Write a rhyming word. <span class='kr'>끝소리가 같은 단어를 하나 더 써요.</span></div>{''.join(row([['s', w + ','], ['b', 60]], 13, 90) for w in words[:2])}</div>
{talk(f"{cap(prs[0][0])}, {prs[0][1]}. Do they rhyme?", 'Yes, they rhyme!' if rimeOf(prs[0][0]) == rimeOf(prs[0][1]) else "No, they don't.")}
""", "두 단어를 말해 주고 아이가 엄지 위/아래로 답하게 해 보세요.", lab)
    # 7 Sing & Say + Let's Read
    sws = ls['sightWords']
    def song(k):
        L = LT[k]; ch = L['chant']
        lines = [f"<div class='sl'>{x}</div>" for x in ch[:3]]
        q, a = L['qa'][0]; last = a.rstrip('.!').split(' ')[-1]; a2 = a[:a.rfind(last)] + "<span class='blank'>&nbsp;</span>" + a[a.rfind(last) + len(last):]
        return f"""<div class='song sm' style='--c:{col[k]}'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><div><div class='sh'>-{rime(k)} Song</div>{''.join(lines)}<div class='qa'><b>Q</b> {q}<br><b>A</b> {a2}</div></div></div>"""
    B.page('7', 'Sing & Say', 'Sing the song · Answer the question', f"""
<p class='inst'>🎵 Sing. Answer the question. <span class='kr'>노래하고 그림을 보며 질문에 대답해요.</span></p>
{''.join(song(k) for k in ks[:2])}
<div class='bank'>Word Bank: {' · '.join(f'<b>{w}</b>' for w in words)}</div>
<div class='box'><div class='bh'>✏️ Trace the answers.</div>{''.join(row([['t', LT[k]['qa'][0][1]]], 16, 182) for k in ks[:2])}</div>
""", f"노래를 함께 부르고 '{LT[ks[0]]['qa'][0][0]}' 하고 물어봐 주세요.", lab)
    B.page('7', "Let's Read", 'Look · Read · Say', f"""
<p class='inst'>📖 Look at the picture. Read with your teacher. Circle the sight words <b>{' · '.join(sws)}</b>. <span class='kr'>그림을 보고 선생님과 읽은 뒤, 사이트워드에 동그라미!</span></p>
<div class='lread'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><ol>{''.join(f'<li>{x}</li>' for x in ls['read'])}</ol></div>
<div class='box'><div class='bh'>💬 Find and say! <span class='kr'>그림에서 찾아 가리키며 말해요.</span></div>
<div class='words4'>{''.join(f"<div class='wc'><img src='{img(w)}'><b>{w}</b></div>" for w in words[:4])}</div></div>
{talk('What do you see?', ls['read'][0])}{talk("Let's read it together!", ls['read'][-1])}
""", "아이가 문장을 손가락으로 짚으며 읽게 해 주세요.", lab)
    spin_page(B, ls, '8·9', lab, [f"I can read <b>{' '.join('-' + rime(k) for k in ks)}</b> words", f"I can blend <b>{' '.join(words)}</b>", "I can hear a rhyme"])

def sb_review(B, ls):
    rnd = random.Random(ls['id']); ks = ls['letters']; words = ls['words']
    lab = f"Unit {ls['unit']} · Review" if ls['id'] != 'WRAP' else 'Wrap-up · Short o · u'
    B.page('1', 'Hello! Review Time', ' '.join('-' + rime(k) for k in ks[:9]), f"""
<div class='hero'><img class='lumi' src='{IMG}lumi.png'><div><div class='u'>UNIT {ls['unit']} · REVIEW</div><div class='big' style='font-size:30pt'>{' '.join(f"<span style='color:{PAL[i%3]}'>-{rime(k)}</span>" for i, k in enumerate(ks))}</div><div class='hk'>배운 단어 가족을 모두 읽어 봐요!</div></div></div>
<div class='grid12'>{''.join(f"<div class='g'><img src='{img(w)}'><b>{w}</b></div>" for w in words[:16])}</div>
<div class='box'><div class='bh'>💬 Say it! <span class='kr'>그림을 하나 골라 문장으로 말해요.</span></div>{talk('What do you see?', f"I see {art(words[1])} {words[1]}!".replace('  ', ' '))}</div>
""", "그림을 가리키며 'What's this?' 하고 물어봐 주세요.", lab)
    fams = ks[:6] if ls['id'] != 'WRAP' else rnd.sample(ks, 4)
    fw = [w for w in words if rimeOf(w) in [rime(k) for k in fams]]
    fw = rnd.sample(fw, min(len(fw), 12))
    B.page('2', 'Family Sort', 'Which house?', f"""
<p class='inst'>🏠 Read the word. Draw a line to its family house. <span class='kr'>단어를 읽고 같은 끝소리 집으로 선을 이어요.</span></p>
<div class='pics' style='--n:6'>{''.join(f"<div><img src='{img(w)}'><b style='font:700 12pt Lexend'>{w}</b><span class='dot'></span></div>" for w in fw)}</div>
<div class='houses' style='--n:{len(fams)}'>{''.join(f"<div><span class='dot'></span><b>-{rime(k)}</b></div>" for k in fams)}</div>
{talk(f"Which house does {fw[0]} go in?", f"The -{rimeOf(fw[0])} house!")}
""", "단어를 읽어 주고 아이가 '-at 집!'처럼 끝소리로 대답하게 해 보세요.", lab)
    B.page('4', 'Bingo!', 'Write your own bingo board', f"""
<p class='inst'>🎲 Write a word in each box. Listen and color! <span class='kr'>Word Bank에서 단어를 골라 빈칸에 쓰고, 선생님이 부르는 단어에 색칠해요.</span></p>
<div class='bank'>Word Bank: {' · '.join(f'<b>{w}</b>' for w in words[:18])}</div>
<div class='bingo3'>{''.join("<div><span class='bl'></span><span class='bl'></span></div>" for _ in range(9))}</div>
{talk(f"{cap(words[0])}! Do you have {words[0]}?", "Yes! Bingo!")}
""", "단어를 하나씩 불러 주고 아이가 쓴 빙고판에서 찾게 해 보세요.", lab)
    if ls['id'] == 'WRAP':
        B.page('', 'I can read short o · u!', 'Certificate', f"""
<div class='cert'><img class='lumi' src='{IMG}lumi.png'><div class='ct'>CERTIFICATE</div>
<div class='cn2'>This is to certify that</div><div class='nl'>{row([['b', 140]], 22, 140)}</div>
<div class='cn2'>can read short <b style='color:{CORAL}'>o</b> · <b style='color:{BLUE}'>u</b> words!</div>
<div class='words4'>{''.join(f"<div class='wc'><img src='{img(w)}'><b>{w}</b></div>" for w in ['pot', 'fox', 'bug', 'sun'])}</div>
<div class='sign'><div>Date<div class='line'></div></div><div>Teacher<div class='line'></div></div></div></div>
""", "2B를 모두 마쳤어요! 아이를 크게 칭찬해 주세요.", lab)
        return
    spin_page(B, ls, '6·8', lab, [f"I can read <b>{' '.join('-' + rime(k) for k in ks)}</b>", "I can sort words by family", "I can find rhyming words"])

def sb_pairs(B, ls):
    rnd = random.Random(ls['id']); words = ls['words']; lab = lab_of(ls); prs = ls['pairs']; k = ls['letters'][0]; L = LT[k]
    a, b = k[0], k[1]
    B.page('1', 'Hello!', "Today's Mission", f"""
<div class='hero'><img class='lumi' src='{IMG}lumi.png'><div><div class='u'>UNIT {ls['unit']} · LESSON {ls['lesson']}</div><div class='big'><span style='color:{CORAL}'>{a}</span><span style='color:#16264a;font-size:.6em'> or </span><span style='color:{BLUE}'>{b}</span></div><div class='hk'>모음 하나만 바뀌어요! /{VIPA[a]}/ 와 /{VIPA[b]}/ 를 잘 듣고 구별해요.</div></div></div>
<div class='pp'>{''.join(f"<div><img src='{img(x)}'><b style='font:800 17pt Lexend'>{x}</b><span style='margin:0 2mm;color:#9aa1b2'>·</span><img src='{img(y)}'><b style='font:800 17pt Lexend'>{y}</b></div>" for x, y in prs)}</div>
<div class='box'><div class='bh'>⭐ Today I will… <span class='kr'>수업이 끝나면 별을 색칠해요.</span></div><ul class='mission'><li>☆ hear /{VIPA[a]}/ and /{VIPA[b]}/</li><li>☆ read <b>{' · '.join(words)}</b></li><li>☆ read the story: <i>{ls['read'][0]}</i></li></ul></div>
""", "두 단어를 번갈아 천천히 말해 주세요. 입 모양 차이를 거울로 함께 봐요.", lab)
    peek(B, dict(ls, words=[w for w in words if WD[w]['clue']]), '2', lab)
    B.page('3', 'Which One?', 'Listen and circle', f"""
<p class='inst'>👂 Listen to your teacher. Circle the word you hear. <span class='kr'>선생님이 말하는 단어에 동그라미 해요.</span></p>
<div class='pp'>{''.join(f"<div><img src='{img(x)}'><img src='{img(y)}'><div class='cw'><span>{x}</span><span>{y}</span></div></div>" for x, y in prs + prs[::-1])}</div>
<div class='box'><div class='bh'>👄 Mouth check <span class='kr'>입 모양을 비교해요.</span></div><div class='tip'><b>{a} /{VIPA[a]}/</b> {mouthOf(a)}</div><div class='tip'><b>{b} /{VIPA[b]}/</b> {mouthOf(b)}</div></div>
{talk(f"{cap(prs[0][0])} or {prs[0][1]}? Listen! {cap(prs[0][0])}.", f"{cap(prs[0][0])}! This one!")}
""", f"'{prs[0][0]}, {prs[0][1]}' 중 하나를 말하고 아이가 그림을 가리키게 해 보세요.", lab)
    B.page('5', "Sing & Let's Read", 'Sing · Read · Say', f"""
<div class='song sm' style='--c:{CORAL}'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><div><div class='sh'>{a} · {b} Chant</div>{''.join(f"<div class='sl'>{x}</div>" for x in L['chant'])}</div></div>
<p class='inst'>📖 Read with your teacher. Circle <b>{' · '.join(ls['sightWords'])}</b>. <span class='kr'>문장을 읽고 사이트워드에 동그라미!</span></p>
<ol style='font:700 16pt Lexend;color:#16264a;display:grid;gap:3mm;margin:0'>{''.join(f'<li>{x}</li>' for x in ls['read'])}</ol>
{talk("Let's read it together!", ls['read'][0])}
""", "아이가 문장을 손가락으로 짚으며 읽게 해 주세요.", lab)
    spin_page(B, ls, '7·9', lab, [f"I can hear <b>{a}</b> and <b>{b}</b>", f"I can read <b>{' '.join(words[:4])}</b>", "I can read the story"])

# ---------------- READ & WRITE ----------------
def wb_lesson(B, ls):
    rnd = random.Random(ls['id'] + 'wb'); ks = ls['letters']; words = ls['words']; lab = lab_of(ls)
    col = {k: PAL[i % 3] for i, k in enumerate(ks)}
    for k in ks:
        L = LT[k]; r = rime(k); c = col[k]; lw = L['words']
        B.page('', f'Write -{r}', f'-{r} says /{L["ipa"]}/', f"""
<div class='fhero' style='--c:{c}'><div class='fbig'>-{R(r)}</div><div class='mw'>{''.join(f"<div><img src='{img(w)}'><b>{w}</b></div>" for w in lw)}</div><div class='chk'>Say it! <span>○ ○ ○</span></div></div>
<p class='inst'>✏️ Trace and write. <span class='kr'>진한 견본을 보고, 점선을 따라 쓴 뒤 빈칸에 혼자 써요.</span></p>
<div class='rows' style='--c:{c}'>{row([['s', r]] + [['t', r]] * 4 + [['b', 40]], 20)}{''.join(row([['s', w], ['t', w], ['t', w], ['b', 50]], 20) for w in lw)}</div>
{f"<div class='bh bnh'>⭐ Lumi's Bonus Word <span class='kr'>보너스 단어도 따라 써요.</span></div><div class='rows' style='--c:{GOLD}'>{row([['s', L['bonus']], ['t', L['bonus']], ['b', 60]], 18)}</div>" if L.get('bonus') and L['bonus'] in WD else ''}
""", f"아이가 '-{r}'을 먼저 읽고 단어를 쓰는지 봐 주세요. 가장 잘 쓴 단어에 ⭐!", lab)
    B.page('', 'Blend & Write', 'Write the first sound', f"""
<p class='inst'>🔗 Say the word. Write the first sound, then the whole word. <span class='kr'>그림 단어를 말하고 첫소리를 쓴 뒤, 단어 전체를 써요.</span></p>
<div class='fl{' fl12' if len(words) > 4 else ''}'>{''.join(f"<div class='flc'><img src='{img(w)}'><div class='flw'><span class='fbox'></span>{R(split(w)[1])}</div></div>" for w in rnd.sample(words, len(words)))}</div>
<div class='box'><div class='bh'>✏️ Write the words.</div>{row([['t', w] for w in words[:4]], 20, 182)}{row([['b', 180]], 20, 182)}</div>
<div class='box'><div class='bh'>🏠 Sort: write the words in the right house.</div><div class='houses' style='--n:{len(ks)}'>{''.join(f"<div><b>-{rime(k)}</b>{row([['b', 50]], 10, 55)}{row([['b', 50]], 10, 55)}</div>" for k in ks)}</div></div>
""", "첫 글자를 쓴 다음, 단어 전체를 소리 내어 읽어 보게 해 주세요.", lab)
    sents = ls['read']
    B.page('', "Let's Read · Write", 'Read and write the sentences', f"""
<div class='lread sm'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><ol>{''.join(f"<li>{x}</li>" for x in sents)}</ol></div>
<p class='inst'>✏️ Read. Trace the sentences. Then write by yourself. <span class='kr'>문장을 읽고 따라 쓴 뒤, 아래 줄에 혼자 써요.</span></p>
<div class='rows'>{''.join(row([['t', x]], 18, 182) + row([['b', 180]], 18, 182) for x in sents[:2])}</div>
<div class='chk2'>📖 I read it to my family. <span>○ ○ ○</span></div>
""", "아이가 문장을 소리 내어 읽으면 동그라미를 하나씩 칠해 주세요.", lab)
    B.page('', 'My Picture · Check', 'Draw · Write · Sign', f"""
<p class='inst'>🎨 Draw your favorite word. Write a sentence. <span class='kr'>오늘 배운 단어 중 좋아하는 것을 그리고 문장을 써요.</span></p>
<div class='draw' style='flex:0 0 80mm'></div>
<div class='box'>{row([['s', 'This is'], ['b', 150]], 20, 182)}{row([['b', 180]], 20, 182)}</div>
<div class='exit'><div class='bh'>✅ Homework Check <span class='kr'>다 했으면 색칠하고 부모님께 사인 받아요.</span></div>
<div class='ex'><div>I wrote <b>{' '.join('-' + rime(k) for k in ks)}</b> words <span>☆☆☆</span></div><div>I read the story <span>☆☆☆</span></div></div>
<div class='sign'><div>Parent sign<div class='line'></div></div><div>Teacher ⭐ check<div class='stamp'></div></div></div></div>
""", "아이가 쓴 문장을 소리 내어 읽게 하고, 칭찬과 함께 사인해 주세요.", lab)

def missing_vowel(B, words, lab, title, rnd):
    ws = rnd.sample(words, min(8, len(words)))
    vs = [v for v in 'aeiou' if any(rimeOf(w)[0] == v for w in ws)]
    if len(vs) < 2: vs = ['o', 'u']
    VC = {'a': CORAL, 'e': BLUE, 'i': GREEN, 'o': CORAL, 'u': BLUE}
    vl = ', '.join(f"<b style='color:{VC[v]}'>{v}</b>" for v in vs[:-1]) + f" or <b style='color:{VC[vs[-1]]}'>{vs[-1]}</b>"
    B.page('', title, ', '.join(vs[:-1]) + ' or ' + vs[-1] + '?', f"""
<p class='inst'>🔤 Say the word. Write the missing vowel: {vl}. <span class='kr'>단어를 말하고 가운데 모음을 써요.</span></p>
<div class='mv'>{''.join(f"<div><img src='{img(w)}'><div class='w'>{w[:len(w)-len(rimeOf(w))]}<span class='vb'></span>{rimeOf(w)[1:]}</div></div>" for w in ws)}</div>
<div class='box'><div class='bh'>✏️ Write the words.</div>{row([['t', w] for w in ws[:4]], 20, 182)}{row([['b', 180]], 20, 182)}</div>
""", "모음 소리를 크게 말해 주세요: " + " ".join("/" + VIPA[v] + "/" for v in vs) + ". 아이가 듣고 고릅니다.", lab)

def wb_review(B, ls):
    rnd = random.Random(ls['id'] + 'wb'); words = ls['words']; lab = f"Unit {ls['unit']} · Review" if ls['id'] != 'WRAP' else 'Wrap-up · Short o · u'
    for pi in range(0, min(len(words), 12), 6):
        ws = words[pi:pi + 6]
        B.page('', 'Trace & Write', 'Review words', f"""
<p class='inst'>✏️ Read, trace and write. <span class='kr'>단어를 읽고 따라 쓴 뒤 혼자 써요.</span></p>
{''.join(f"<div class='wl' style='--c:{PAL[i%3]}'><img src='{img(w)}'>{row([['s', w], ['t', w], ['t', w], ['b', 60]], 17, 150)}</div>" for i, w in enumerate(ws))}
""", "아이가 쓴 단어로 'This is a ___.' 문장을 함께 말해 보세요.", lab)
    missing_vowel(B, words, lab, 'Missing Vowel', rnd)

def wb_pairs(B, ls):
    rnd = random.Random(ls['id'] + 'wb'); lab = lab_of(ls); prs = ls['pairs']
    B.page('', 'Look and Circle', 'Which word?', f"""
<p class='inst'>👀 Look at the picture. Circle the right word. Then write it. <span class='kr'>그림에 맞는 단어에 동그라미 하고 옆에 써요.</span></p>
<div class='pp'>{''.join(f"<div><img src='{img(w)}'><div style='display:grid;gap:2mm'><div class='cw'><span>{x}</span><span>{y}</span></div>{row([['b', 45]], 13, 50)}</div></div>" for x, y in prs for w in (x, y))}</div>
""", "두 단어를 소리 내어 비교하며 읽어 보게 해 주세요.", lab)
    pw = [w for p in prs for w in p if rimeOf(w)]
    missing_vowel(B, pw, lab, 'Missing Vowel', rnd)
    sents = ls['read']
    B.page('', "Let's Read · Write", 'Read and write the sentences', f"""
<div class='lread sm'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><ol>{''.join(f"<li>{x}</li>" for x in sents)}</ol></div>
<p class='inst'>✏️ Read. Trace the sentences. Then write by yourself. <span class='kr'>문장을 읽고 따라 쓴 뒤, 아래 줄에 혼자 써요.</span></p>
<div class='rows'>{''.join(row([['t', x]], 18, 182) + row([['b', 180]], 18, 182) for x in sents[:2])}</div>
<div class='exit'><div class='bh'>✅ Homework Check</div><div class='sign'><div>Parent sign<div class='line'></div></div><div>Teacher ⭐ check<div class='stamp'></div></div></div></div>
""", "아이가 문장을 소리 내어 읽으면 사인해 주세요.", lab)

def vowel_houses(words, vs):
    VC = {'a': CORAL, 'e': BLUE, 'i': GREEN, 'o': CORAL, 'u': BLUE}
    return f"""<div class='pics' style='--n:6'>{''.join(f"<div><img src='{img(w)}'><b style='font:700 12pt Lexend'>{w}</b><span class='dot'></span></div>" for w in words)}</div>
<div class='houses' style='--n:{len(vs)}'>{''.join(f"<div><span class='dot'></span><b>short {v} /{VIPA[v]}/</b></div>" for v in vs)}</div>"""

def sb_review3(B, ls):
    rnd = random.Random(ls['id']); words = list(dict.fromkeys(ls['words'])); lab = f"Unit {ls['unit']} · Review"
    prs = [p for x in D['lessons'] if x.get('pairs') for p in x['pairs']]
    B.page('1', 'Hello! Review Time', 'a / o · o / u · i / u', f"""
<div class='hero'><img class='lumi' src='{IMG}lumi.png'><div><div class='u'>UNIT {ls['unit']} · REVIEW</div><div class='big' style='font-size:30pt'><span style='color:{CORAL}'>a/o</span> <span style='color:{BLUE}'>o/u</span> <span style='color:{GREEN}'>i/u</span></div><div class='hk'>모음 하나만 다른 짝 단어를 모두 읽어 봐요!</div></div></div>
<div class='grid12'>{''.join(f"<div class='g'><img src='{img(w)}'><b>{w}</b></div>" for w in words[:16])}</div>
<div class='box'><div class='bh'>💬 Say it! <span class='kr'>짝 단어를 번갈아 말해요.</span></div>{talk(f"{cap(prs[0][0])} or {prs[0][1]}?", f"{cap(prs[0][0])}!")}</div>
""", "짝 단어 두 개를 번갈아 말해 주고 아이가 그림을 가리키게 해 보세요.", lab)
    vw = rnd.sample(words, min(12, len(words))); vs = [v for v in 'aeiou' if any(rimeOf(w) and rimeOf(w)[0] == v for w in vw)]
    B.page('2', 'Vowel Sort', 'Which vowel?', f"""
<p class='inst'>🏠 Read the word. Draw a line to its vowel house. <span class='kr'>단어를 읽고 가운데 모음 집으로 선을 이어요.</span></p>
{vowel_houses(vw, vs)}
{talk(f"Which house does {vw[0]} go in?", f"Short {rimeOf(vw[0])[0]}!")}
""", "단어를 읽어 주고 아이가 'Short o!'처럼 모음으로 대답하게 해 보세요.", lab)
    B.page('3', 'Which One?', 'Listen and circle', f"""
<p class='inst'>👂 Listen to your teacher. Circle the word you hear. <span class='kr'>선생님이 말하는 단어에 동그라미 해요.</span></p>
<div class='pp'>{''.join(f"<div><img src='{img(x)}'><img src='{img(y)}'><div class='cw'><span>{x}</span><span>{y}</span></div></div>" for x, y in rnd.sample(prs, min(8, len(prs))))}</div>
""", "짝 단어 중 하나를 말하고 아이가 동그라미 하게 해 보세요.", lab)
    B.page('4', 'Bingo!', 'Write your own bingo board', f"""
<p class='inst'>🎲 Write a word in each box. Listen and color! <span class='kr'>Word Bank에서 단어를 골라 빈칸에 쓰고, 선생님이 부르는 단어에 색칠해요.</span></p>
<div class='bank'>Word Bank: {' · '.join(f'<b>{w}</b>' for w in words[:18])}</div>
<div class='bingo3'>{''.join("<div><span class='bl'></span><span class='bl'></span></div>" for _ in range(9))}</div>
{talk(f"{cap(words[0])}! Do you have {words[0]}?", "Yes! Bingo!")}
""", "단어를 하나씩 불러 주고 아이가 쓴 빙고판에서 찾게 해 보세요.", lab)
    spin_page(B, ls, '6·8', lab, ["I can hear <b>a/o</b>, <b>o/u</b>, <b>i/u</b>", "I can sort words by vowel", "I can read pair words"])

def sb_five(B, ls):
    rnd = random.Random(ls['id']); words = ls['words']; lab = lab_of(ls); L = LT['aeiou']
    VC = [CORAL, BLUE, GREEN, GOLD, '#8a5cd6']
    B.page('1', 'Hello!', "Today's Mission", f"""
<div class='hero'><img class='lumi' src='{IMG}lumi.png'><div><div class='u'>UNIT {ls['unit']} · LESSON {ls['lesson']}</div><div class='big'>{' '.join(f"<span style='color:{VC[i]}'>{v}</span>" for i, v in enumerate('aeiou'))}</div><div class='hk'>다섯 개 단모음을 모두 모아 읽어요!</div></div></div>
<div class='words4' style='grid-template-columns:repeat(5,1fr)'>{''.join(f"<div class='wc'><img src='{img(w)}'><b>{w[0]}<span style='color:{VC[i]}'>{w[1]}</span>{w[2:]}</b></div>" for i, w in enumerate(words))}</div>
<div class='box'><div class='bh'>👄 Five mouths <span class='kr'>입 모양을 하나씩 따라 해요.</span></div>{''.join(f"<div class='tip'><b>{v} /{VIPA[v]}/</b> {mouthOf(v)}</div>" for v in 'aeiou')}</div>
<div class='box'><div class='bh'>⭐ Today I will… <span class='kr'>수업이 끝나면 별을 색칠해요.</span></div><ul class='mission'><li>☆ say <b>a · e · i · o · u</b></li><li>☆ sort words by vowel</li><li>☆ read the story: <i>{ls['read'][0]}</i></li></ul></div>
""", "a, e, i, o, u 소리를 입 모양과 함께 크게 말해 주세요.", lab)
    peek(B, ls, '2', lab)
    pool = [w for w in WD if rimeOf(w) and not WD[w].get('extra')]
    vw = []
    for v in 'aeiou':
        c = [w for w in pool if rimeOf(w)[0] == v]; vw += rnd.sample(c, min(2, len(c)))
    rnd.shuffle(vw)
    B.page('3', 'Vowel Sort', 'a · e · i · o · u', f"""
<p class='inst'>🏠 Read the word. Draw a line to its vowel house. <span class='kr'>단어를 읽고 가운데 모음 집으로 선을 이어요.</span></p>
{vowel_houses(vw, list('aeiou'))}
{talk(f"{cap(vw[0])}. Which vowel?", f"Short {rimeOf(vw[0])[0]}!")}
""", "단어를 읽어 주고 아이가 'Short a!'처럼 모음으로 대답하게 해 보세요.", lab)
    B.page('4', "Sing & Let's Read", 'Sing · Read · Say', f"""
<div class='song sm' style='--c:{CORAL}'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><div><div class='sh'>a e i o u Chant</div>{''.join(f"<div class='sl'>{x}</div>" for x in L['chant'])}</div></div>
<p class='inst'>📖 Read with your teacher. Circle <b>{' · '.join(ls['sightWords'])}</b>. <span class='kr'>문장을 읽고 사이트워드에 동그라미!</span></p>
<ol style='font:700 16pt Lexend;color:#16264a;display:grid;gap:3mm;margin:0'>{''.join(f'<li>{x}</li>' for x in ls['read'])}</ol>
{talk("Let's read it together!", ls['read'][0])}
""", "아이가 문장을 손가락으로 짚으며 읽게 해 주세요.", lab)
    spin_page(B, ls, '6·8', lab, ["I can say <b>a e i o u</b>", "I can sort words by vowel", "I can read the story"])

def wb_five(B, ls):
    rnd = random.Random(ls['id'] + 'wb'); lab = lab_of(ls)
    pool = [w for w in WD if rimeOf(w) and not WD[w].get('extra')]
    vw = []
    for v in 'aeiou':
        c = [w for w in pool if rimeOf(w)[0] == v]; vw += rnd.sample(c, min(2, len(c)))
    missing_vowel(B, vw, lab, 'Missing Vowel', rnd)
    sents = ls['read']
    B.page('', "Let's Read · Write", 'Read and write the sentences', f"""
<div class='lread sm'><img src='{IMG}read2b_{ls['id'].lower()}.jpg'><ol>{''.join(f"<li>{x}</li>" for x in sents)}</ol></div>
<p class='inst'>✏️ Read. Trace the sentences. Then write by yourself. <span class='kr'>문장을 읽고 따라 쓴 뒤, 아래 줄에 혼자 써요.</span></p>
<div class='rows'>{''.join(row([['t', x]], 18, 182) + row([['b', 180]], 18, 182) for x in sents[:2])}</div>
<div class='exit'><div class='bh'>✅ Homework Check</div><div class='sign'><div>Parent sign<div class='line'></div></div><div>Teacher ⭐ check<div class='stamp'></div></div></div></div>
""", "아이가 문장을 소리 내어 읽으면 사인해 주세요.", lab)

HOWTO = {
'sb': """<p>📘 <b>LISTEN &amp; SPEAK</b>는 전자칠판 <b>SAY &amp; SHINE PHONICS 2B</b> 수업 순서 그대로 만든 책이에요. 각 쪽 위의 <b>🖥️ Board Step</b> 번호가 칠판 화면 단계와 같아요.</p>
<table><tr><th>Board Step</th><th>칠판 활동</th><th>LISTEN &amp; SPEAK 활동</th></tr>
<tr><td>1</td><td>Hello</td><td>오늘의 단어 가족 · 인사하기</td></tr><tr><td>2</td><td>Peekaboo Pictures</td><td>단서 듣고 추측하기</td></tr>
<tr><td>3</td><td>Meet the Word Family</td><td>첫소리 + 끝소리 붙여 읽기</td></tr><tr><td>4</td><td>Word Builder</td><td>진짜 단어 · 없는 단어 만들기</td></tr>
<tr><td>5</td><td>Rhyme Time</td><td>라임 듣고 고르기</td></tr><tr><td>7</td><td>Sing &amp; Say · Let's Read</td><td>노래 · 그림 이야기 읽기</td></tr>
<tr><td>8·9</td><td>Spin &amp; Say · Goodbye</td><td>문장 말하기 · 출구 티켓</td></tr></table>
<p>📗 쓰기는 <b>READ &amp; WRITE</b> 책에서 숙제로 해요.</p>""",
'wb': """<p>📗 <b>READ &amp; WRITE</b>는 수업에서 읽은 단어 가족과 문장을 집에서 <b>읽고 여러 번 쓰며</b> 익히는 책이에요. 차시 순서는 LISTEN &amp; SPEAK와 같아요.</p>
<table><tr><th>순서</th><th>READ &amp; WRITE 활동</th></tr><tr><td>1</td><td>끝소리 묶음(-ot)과 단어 쓰기 (가족마다 1쪽)</td></tr>
<tr><td>2</td><td>첫소리 쓰기 · 단어 쓰기 · 집으로 분류하기</td></tr><tr><td>3</td><td>Let's Read 문장 읽고 쓰기</td></tr><tr><td>4</td><td>그림 그리고 문장 쓰기 · 숙제 확인</td></tr></table>
<p>✏️ 진한 견본 → 점선 따라 쓰기 → 빈칸 혼자 쓰기 순서예요.</p><p>✅ 마지막 쪽 <b>Homework Check</b>에 부모님 사인을 해 주세요.</p>"""}

def build_book(kind):
    B = Book2(kind); toc = []; B.pages.append('__COVER__')
    B.page('', 'How to Use This Book', '교재 사용법', f"<div class='howto'>{HOWTO[kind]}{'<p>📖 각 차시는 항상 오른쪽 쪽에서 시작해요.</p>' if kind == 'sb' else ''}</div>", "아이와 함께 오늘 배울 쪽을 펼치고 차시 이름을 찾아 보세요.", f'{LEVEL} · {TOZ}')
    prev = f'{LEVEL} · {TOZ}'
    for ls in D['lessons']:
        name = 'Wrap-up · Short o · u' if ls['id'] == 'WRAP' else (f"U{ls['unit']} L{ls['lesson']} · {ls['title']}" if ls['type'] == 'lesson' else f"U{ls['unit']} Review · {ls['title']}")
        if kind == 'sb' and len(B.pages) % 2 == 1: gen2.filler(B, prev)
        toc.append((name, len(B.pages) + 1))
        if ls['letters'] == ['aeiou']: (wb_five if kind == 'wb' else sb_five)(B, ls)
        elif ls['type'] == 'review' and not rime(ls['letters'][0]): (wb_review if kind == 'wb' else sb_review3)(B, ls)
        elif ls['type'] == 'review': (wb_review if kind == 'wb' else sb_review)(B, ls)
        elif ls.get('pairs'): (wb_pairs if kind == 'wb' else sb_pairs)(B, ls)
        else: (wb_lesson if kind == 'wb' else sb_lesson)(B, ls)
        prev = name
    while len(B.pages) % 2: gen2.filler(B, prev)
    tocs = ''.join(f"<li><span>{t}</span><b>{p}</b></li>" for t, p in toc)
    nm = 'LISTEN &amp; SPEAK' if kind == 'sb' else 'READ &amp; WRITE'; tag = '📘 Listening &amp; Speaking' if kind == 'sb' else '📗 Reading &amp; Writing'
    B.pages[0] = f"""<section class='page cover'><div class='cv {kind}'>
<div class='cvt'>SAY &amp; SHINE<br>PHONICS</div><div class='cvs'>{LEVEL.upper()} · {TOZ}</div><div class='cvu'>{nm}</div><div class='cvtag'>{tag}</div>
<img class='cvl' style='height:46mm' src='lumi/b0_s.png'><ul class='toc toc2'>{tocs}</ul>
<div class='cvn'>Name {row([['b', 110]], 18, 120)}</div><div class='cvm'>전자칠판 SAY &amp; SHINE PHONICS 수업과 함께 쓰는 교재 · 제작: 스텔라원장</div></div></section>"""
    css = open('book.css').read() + EXTRA; js = open('rows.js').read()
    open(f'{kind}2b.html', 'w').write(f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{''.join(B.pages)}<script>{js}</script></body></html>")
    print(kind, 'pages', len(B.pages))

for k in sys.argv[1:] or ['sb', 'wb']: build_book(k)
