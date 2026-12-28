import sys, random, re
_s = open('gen3.py').read().split("args = sys.argv[1:]")[0]
exec(_s)
KCSS = """
.kmeet{display:flex;gap:6mm;align-items:center;border:.8mm solid var(--c);border-radius:6mm;padding:4mm 6mm;position:relative;background:#fff}
.kmeet .kl{font:800 92pt Lexend;color:var(--c);line-height:1}.kmeet .kl .lo{font-size:80pt;margin-left:2mm}
.kmeet .ks{font:800 26pt Lexend;color:#16264a}.kmeet .kt{font:600 12pt Andika;color:#16264a;margin-top:2mm}.kmeet .kt b{color:var(--c)}
.kqr{position:absolute;right:4mm;top:4mm;text-align:center;width:24mm}.kqr img{width:21mm;height:21mm;display:block;margin:auto}.kqr span{font:700 7pt Lexend;display:block}
.kw2{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin:5mm 0}
.kw2 div{border:.6mm solid #e8dcc0;border-radius:6mm;text-align:center;padding:4mm;background:#fff}
.kw2 img{width:62mm;height:62mm;object-fit:contain;display:block;margin:auto}.kw2 b{display:block;font:800 26pt Andika;color:#16264a}.kw2 span{font:700 14pt Lexend;color:var(--c)}
.kyn{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin:3mm 0 5mm}
.kyn div{border:.6mm solid #e8dcc0;border-radius:5mm;text-align:center;padding:3mm;background:#fff}
.kyn img{width:44mm;height:44mm;object-fit:contain;display:block;margin:auto}
.kyb{display:flex;justify-content:center;gap:4mm;margin-top:2mm;font:800 18pt Lexend}.kyb span{border:.6mm solid #cfd6e4;border-radius:50%;width:15mm;height:15mm;display:grid;place-items:center}
.kpop{display:grid;grid-template-columns:repeat(6,1fr);gap:4mm;justify-items:center;margin:3mm 4mm}
.kpop span{width:25mm;height:25mm;border-radius:50%;border:.6mm solid #9fb3d6;display:grid;place-items:center;font:700 38pt Andika;color:#16264a;background:radial-gradient(circle at 30% 30%,#fff,#eef3fb)}
.klook{display:flex;gap:5mm;align-items:center;border:.8mm solid var(--c);border-radius:6mm;padding:4mm;background:#fff}
.klook img{width:72mm;height:72mm;object-fit:cover;border-radius:4mm}.klook .ln{font:800 17pt Andika;color:#16264a;margin:2mm 0}
.klook .qa{background:#fbf5e6;border-radius:3mm;padding:2mm 3mm;font:600 13pt Andika;margin-top:3mm}
.ktr{display:flex;justify-content:space-around;align-items:center;border:.6mm dashed #cfd6e4;border-radius:6mm;margin:5mm 0 3mm;padding:2mm}
.ktr span{font:800 150pt Andika;color:transparent;-webkit-text-stroke:1.2mm #c7cfde;line-height:1.05;position:relative}

.kst{display:flex;gap:6mm;justify-content:center;align-items:center;font:700 13pt Andika;color:#16264a}
.kst i{display:inline-block;width:20mm;height:20mm;border:.6mm dashed var(--c);border-radius:50%}
"""
KCONF = {'a': 'oe', 'b': 'dp', 'c': 'eo', 'd': 'bq', 'e': 'ca', 'f': 'tl', 'g': 'qy', 'h': 'nk', 'i': 'lj', 'j': 'ig', 'k': 'hx', 'l': 'it', 'm': 'nw', 'n': 'mu', 'o': 'ca', 'p': 'qb', 'q': 'pg', 'r': 'nf', 's': 'zc', 't': 'fl', 'u': 'nv', 'v': 'wy', 'w': 'mv', 'x': 'kz', 'y': 'vg', 'z': 'sx'}
UCOL = '#ff6f59'
def kids_letter(B, k, unit_lab, qrname):
    L = LT[k]; U = k.upper(); c = CUR['c']; ws = L['words'][:2]; rnd = random.Random('kids' + k)
    lab = f'{unit_lab} · {U}{k}'
    B.page('3', f'Meet the Letter {U}{k}', f'{U} says {snd(k)}', f"""
<div class='kmeet' style='--c:{c}'><div class='kqr'><img src='qr1a/{qrname}.png'><span>📱 소리 듣기</span></div>
<div class='kl'>{U}<span class='lo'>{k}</span></div>
<div><div class='ks'>{snd(k)} {snd(k)} {disp(ws[0])}!</div>
<div class='kt'><b>👄</b> {L['mouth']}</div><div class='kt'><b>🙌</b> {L['action']}</div></div></div>
<div class='kw2' style='--c:{c}'>{''.join(f"<div><img src='{img(w)}'><b>{disp(w)}</b><span>{snd(k)} {snd(k)} {disp(w)}!</span></div>" for w in ws)}</div>
{talk("What's this letter?", f"It's {U}! {U} says {snd(k)}.")}{talk(f"What's this?", f"It's {art(ws[0])} {disp(ws[0])}!")}
""", f"아이와 '{U} says {snd(k)}'를 동작과 함께 말해 보세요. 📱 QR로 소리를 들을 수 있어요.", lab)
    pool = [w for l in D['lessons'] if l['type'] == 'lesson' for w in l['words'] if not disp(w).lower().startswith(k)]
    cs = ws[:]; cs.append(rnd.choice(pool)); rnd.shuffle(cs)
    yn = ''.join(f"<div><img src='{img(w)}'><div class='kyb'><span>👍</span><span>👎</span></div></div>" for w in cs)
    conf = [x for x in KCONF.get(k, '') if x != k][:3] or ['b', 'd', 'e']
    letters = [U, k, U, k, U, k] + [x for x in conf for _ in (0, 1)] + [x.upper() for x in conf[:2]]
    letters = letters[:12]; rnd.shuffle(letters)
    B.page('4·6', 'Listen & Find', 'Listen · Look · Color', f"""
<p class='inst'>👂 Does it start with {snd(k)}? Circle 👍 or 👎. <span class='kr'>첫소리가 {snd(k)}이면 👍, 아니면 👎에 동그라미 해요.</span></p>
<div class='kyn'>{yn}</div>
<p class='inst'>🫧 Find <b style='color:{c}'>{U}</b> and <b style='color:{c}'>{k}</b>. Color them! <span class='kr'>{U}와 {k}를 찾아 색칠해요.</span></p>
<div class='kpop'>{''.join(f'<span>{x}</span>' for x in letters)}</div>
{talk(f"Does {disp(ws[0])} start with {snd(k)}?", "Yes, it does!")}
""", f"집에 있는 물건을 가리키며 'Does it start with {snd(k)}?' 하고 물어봐 주세요.", lab)
    ch = L['chant']; qa = L['qa'][0]
    B.page('8', 'Look & Say · Trace', 'Look · Say · Trace', f"""
<p class='inst'>🖼️ Look and say. <span class='kr'>그림을 보며 따라 말해요.</span></p>
<div class='klook' style='--c:{c}'><img src='{songimg(k)}'><div><div class='ln'>{ch[2]}</div><div class='ln'>{ch[3]}</div>
<div class='qa'><b>Q</b> {qa[0]}<br><b>A</b> {qa[1]}</div></div></div>
<p class='inst' style='margin-top:4mm'>🖍️ Trace with a crayon. Then write in the air! <span class='kr'>크레용으로 따라 그리고, 공중에도 크게 써 봐요.</span></p>
<div class='ktr'><span>{U}</span><span>{k}</span></div>
<div class='kst' style='--c:{c}'>I can say {U} {snd(k)}! <i></i> I can find {U} and {k}! <i></i></div>
""", f"그림을 보며 '{qa[0]}' 하고 물어봐 주세요. 스티커 칸은 다 하면 붙여 줘요.", lab)


KCSS += """
.kbask{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin:3mm 0}
.kbask div{border:.6mm solid #e8dcc0;border-radius:5mm;text-align:center;padding:3mm;background:#fff}.kbask img{width:44mm;height:44mm;object-fit:contain;display:block;margin:auto}
.kbask .dot{display:block;width:5mm;height:5mm;border-radius:50%;background:#16264a;margin:2mm auto 0}
.kbk{display:flex;justify-content:space-around;margin-top:8mm}.kbk div{width:44mm;height:36mm;border:.8mm solid var(--c);border-radius:4mm 4mm 14mm 14mm;display:grid;place-items:center;font:800 40pt Lexend;color:var(--c);background:#fff}
.kbk .dot{display:block;width:5mm;height:5mm;border-radius:50%;background:#16264a}
.kcirc{display:flex;flex-direction:column;gap:3.5mm;margin:3mm 0}
.kcirc>div{display:flex;align-items:center;gap:6mm;border:.6mm solid #e8dcc0;border-radius:5mm;padding:2mm 5mm;background:#fff}
.kcirc img{width:34mm;height:34mm;object-fit:contain}.kcirc .ch{display:flex;gap:6mm;flex:1;justify-content:center}
.kcirc .ch span{width:20mm;height:20mm;border:.6mm solid #cfd6e4;border-radius:50%;display:grid;place-items:center;font:800 26pt Lexend;color:#16264a}
.kbingo{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:3mm 6mm}
.kbingo div{border:.7mm solid #e8dcc0;border-radius:4mm;text-align:center;padding:2mm;font:700 15pt Andika;color:#16264a;background:#fff}.kbingo img{width:40mm;height:40mm;object-fit:contain;display:block;margin:auto}
.kcards{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:0;border:.5mm dashed #9aa0b4;margin-top:2mm}
.kcards div{border:.5mm dashed #9aa0b4;text-align:center;padding:2mm;font:800 18pt Andika;color:#16264a}.kcards img{width:34mm;height:34mm;object-fit:contain;display:block;margin:auto}
.kcards small{display:block;font:700 11pt Lexend;color:#ff6f59}
.kcon{display:grid;grid-template-columns:1fr 1fr;gap:1.8mm 3mm;margin:2mm 0}.kcon div{display:flex;align-items:center;gap:3mm;border:.6mm solid #e8dcc0;border-radius:4mm;padding:.9mm 4mm;background:#fff;font:700 13pt Andika;color:#16264a}
.kcon b{font:800 16pt Lexend;color:#ff6f59;width:18mm}.kcon i{margin-left:auto;font:800 12pt Lexend;font-style:normal;background:#16264a;color:#fff;border-radius:50%;width:9mm;height:9mm;display:grid;place-items:center}
.kht{font:500 10pt 'Noto Sans KR',sans-serif;color:#16264a;line-height:1.55}.kht p{margin:1.2mm 0}
.kcert{border:1.5mm solid #e7b23c;border-radius:8mm;padding:10mm;text-align:center;margin-top:6mm;background:#fffdf5}
.kcert h2{font:800 34pt Lexend;color:#16264a;margin:2mm 0}.kcert .lt{font:800 44pt Lexend;color:#ff6f59;letter-spacing:3mm}
.kcert img{height:70mm}.kcert .nm{font:700 16pt Andika;margin-top:6mm}
"""
KIDS = {1: dict(letters='abcdefghijkl', groups=[('abcdef', '#ff6f59'), ('ghijkl', '#2f9be8')], c='#ff6f59'), 2: dict(letters='mnopqrstuvwxyz', groups=[('mnopqr', '#20b486'), ('stuvwxyz', '#e0a21f')], c='#20b486')}
CUR = {'c': '#ff6f59'}
WL = {w: k for k in LT for w in LT[k]['words']}
def qrname_for(k):
    for l in D['lessons']:
        if l['type'] == 'lesson' and k in l['letters']: return f"{l['id'].lower()}-{k}"

def kids_xy(B, unit_lab):
    c = CUR['c']; lab = f'{unit_lab} · Xx Yy'
    cards = ''
    for k in 'xy':
        L = LT[k]; w = L['words'][1] if k == 'x' else L['words'][0]
        cards += f"""<div class='kmeet' style='--c:{c};margin-bottom:4mm'><div class='kqr'><img src='qr1a/{qrname_for(k)}.png'><span>📱 소리 듣기</span></div>
<div class='kl' style='font-size:70pt'>{k.upper()}<span class='lo' style='font-size:60pt'>{k}</span></div>
<img src='{img(w)}' style='width:46mm;height:46mm;object-fit:contain'><div><div class='ks' style='font-size:20pt'>{snd(k)} {disp(w)}!</div><div class='kt'><b>🙌</b> {L['action']}</div></div></div>"""
    B.page('3', 'Meet the Letters Xx Yy', 'X says /ks/ · Y says /j/', cards + talk("What's this letter?", "It's X! X says /ks/.") + talk("What's this?", "It's a yo-yo!"),
           "fox의 끝소리 /ks/, yo-yo의 첫소리 /j/를 함께 말해 보세요. 📱 QR로 소리를 들을 수 있어요.", lab)
    L = LT['y']; ch = L['chant']; qa = L['qa'][0]
    B.page('8', 'Look & Say · Trace', 'Look · Say · Trace', f"""
<p class='inst'>🖼️ Look and say. <span class='kr'>그림을 보며 따라 말해요.</span></p>
<div class='klook' style='--c:{c}'><img src='{songimg('y')}'><div><div class='ln'>{ch[2]}</div><div class='ln'>{ch[3]}</div>
<div class='qa'><b>Q</b> {qa[0]}<br><b>A</b> {qa[1]}</div></div></div>
<p class='inst' style='margin-top:4mm'>🖍️ Trace with a crayon. Then write in the air! <span class='kr'>크레용으로 따라 그리고, 공중에도 크게 써 봐요.</span></p>
<div class='ktr'><span>X</span><span>x</span><span>Y</span><span>y</span></div>
<div class='kst' style='--c:{c}'>I can say X /ks/! <i></i> I can say Y /j/! <i></i></div>""", "그림을 보며 'Where do I play?' 하고 물어봐 주세요.", lab)

def kids_review(B, ks, lab, final):
    rnd = random.Random('kr' + ks); ws = [w for k in ks for w in LT[k]['words'][:2] if w != 'fox']
    c = CUR['c']; Us = ' · '.join(k.upper() for k in ks)
    if len(ks) <= 3:
        pics = ws[:]; rnd.shuffle(pics); baskets = ks
    else:
        sub = ks[-3:]; pics = [w for k in sub for w in LT[k]['words'][:2] if w != 'fox']; rnd.shuffle(pics); baskets = sub
    B.page('★', 'Sound Baskets', f'Review · {Us}', f"""
<p class='inst'>🧺 Say the word. Draw a line to the right basket! <span class='kr'>단어를 말하고, 첫소리에 맞는 바구니로 선을 이어요.</span></p>
<div class='kbask'>{''.join(f"<div><img src='{img(w)}'><span class='dot'></span></div>" for w in pics)}</div>
<div class='kbk' style='--c:{c}'>{''.join(f"<div><span class='dot'></span>{k.upper()}{k}</div>" for k in baskets)}</div>
{talk(f"What's this?", f"It's {art(pics[0])} {disp(pics[0])}! {WL[pics[0]].upper()} says {snd(WL[pics[0]])}.")}
""", "집에서 물건을 보며 '첫소리가 뭘까?' 하고 물어봐 주세요.", lab)
    if final:
        bw = rnd.sample(ws, 9)
        B.page('★', 'Picture Bingo', 'Listen and color!', f"""
<p class='inst'>🎲 Listen and color the picture. Three in a row? "Bingo!" <span class='kr'>선생님이 부르는 그림에 색칠해요. 한 줄이 되면 "Bingo!"</span></p>
<div class='kbingo'>{''.join(f"<div><img src='{img(w)}'>{disp(w)}</div>" for w in bw)}</div>
{talk(f"Is it {art(bw[0])} {disp(bw[0])}?", "Yes! Bingo!")}
""", "단어를 불러 주고 아이가 그림을 찾게 해 보세요. 아이가 불러 주는 역할도 해 봐요.", lab)
    rows = ws[:]; rnd.shuffle(rows); rows = rows[:4]
    def choices(w):
        k = WL[w]; o = [x for x in ks if x != k]; ch = [k] + rnd.sample(o, 2); rnd.shuffle(ch); return ch
    B.page('★', 'Listen & Circle', 'Unit check' if final else 'Check', f"""
<p class='inst'>👂 Say the word. Circle the first letter! <span class='kr'>단어를 말하고, 첫 글자에 동그라미 해요.</span></p>
<div class='kcirc'>{''.join(f"<div><img src='{img(w)}'><div class='ch'>{''.join(f'<span>{x.upper()}{x}</span>' for x in choices(w))}</div></div>" for w in rows)}</div>
<div class='kst' style='--c:{c}'>I can say {Us}! <i></i> {'I did it! <i></i>' if final else ''}</div>
""", "아이가 맞힌 글자의 소리를 함께 말해 보세요.", lab)

def build_kids(n):
    cfg = KIDS[n]; ls = cfg['letters']; U0, U1 = ls[0].upper(), ls[-1].upper(); CUR['c'] = cfg['c']
    B = Book2('sb'); B.pages.append('__COVER__'); B.pages.append('__TOC__'); toc = []
    sess = 0
    for gl, gc in cfg['groups']:
        CUR['c'] = gc
        for i, k in enumerate(gl):
            if k == 'y': continue
            if k == 'x':
                sess += 1; toc.append((sess, 'XxYy', 'fox, yo-yo', len(B.pages) + 1)); kids_xy(B, f'KIDS {n} · Lesson {sess}'); continue
            sess += 1; toc.append((sess, f"{k.upper()}{k}", ', '.join(disp(w) for w in LT[k]['words'][:2]), len(B.pages) + 1))
            kids_letter(B, k, f'KIDS {n} · Lesson {sess}', qrname_for(k))
            if i == 2 and len(gl) == 6:
                sess += 1; toc.append((sess, 'Review', f"{gl[0].upper()} – {gl[2].upper()}", len(B.pages) + 1)); kids_review(B, gl[:3], f'KIDS {n} · Review', False)
        sess += 1; toc.append((sess, 'Review', f"{gl[0].upper()} – {gl[-1].upper()}", len(B.pages) + 1)); kids_review(B, gl, f'KIDS {n} · Review', True)
    CUR['c'] = cfg['c']
    cw = [w for k in ls for w in LT[k]['words'][:2]]
    per = 12 if len(cw) <= 24 else 16
    cardp = len(B.pages) + 1
    for j in range(0, len(cw), per):
        part = cw[j:j + per]
        B.page('✂️', 'Word Cards', 'Cut and play!', f"""
<p class='inst'>✂️ Cut out the cards. Play "What's this?" <span class='kr'>카드를 오려서 'What's this?' 놀이를 해요.</span></p>
<div class='kcards' style='{"grid-template-columns:repeat(4,1fr)" if per == 16 else ""}'>{''.join(f"<div><img src='{img(w)}'>{disp(w)}<small>{WL[w].upper()}{WL[w]} {snd(WL[w])}</small></div>" for w in part)}</div>""", "카드를 뒤집어 놓고 하나씩 뽑아 단어를 말해 보세요.", f'KIDS {n} · Cards')
    cert = len(B.pages) + 1
    B.page('🏅', f'I can say {U0} to {U1}!', 'Certificate', f"""
<div class='kcert'><div class='lt'>{' '.join(k.upper()+k for k in ls)}</div><img src='lumi/b0_s.png'><h2>Great job!</h2>
<div class='kht'>SAY &amp; SHINE PHONICS KIDS {n}을 모두 마쳤어요!</div><div class='nm'>Name ____________________ &nbsp; Date ________</div></div>""", "아이를 크게 칭찬해 주세요!", f'KIDS {n}')
    B.pages.append(f"""<section class='page sb'><div class='cpage'><div style='flex:1'></div><div class='cpy'>
<h2>SAY &amp; SHINE PHONICS KIDS {n} ({U0}–{U1})</h2>
초판 1쇄 발행 2027년 1월 18일<br>지은이 김희정<br>펴낸이 김희정<br>펴낸곳 스텔라에듀랩<br>
출판등록 제2026-000029호 (2026년 12월 11일)<br>주소 부산광역시 사하구 괴정로 166, 302동 201·202호 (괴정동, 힐스테이트 사하역)<br>이메일 sodcowhrqkf1@naver.com
<div class='c2'>© 2026 스텔라에듀랩. 이 책의 내용·그림·캐릭터(루미)를 허락 없이 복제하거나 옮겨 쓸 수 없습니다.<br>잘못된 책은 구입하신 곳에서 바꾸어 드립니다.</div></div></div></section>""")
    con = ''.join(f"<div><b>{t if t not in ('Review','XxYy') else ('★' if t=='Review' else 'Xx Yy')}</b>{('Lesson '+str(s)+' · ') if t!='Review' else 'Review · '}{w}<i>{p}</i></div>" for s, t, w, p in toc)
    B.pages[1] = f"""<section class='page sb'><main style='padding:12mm 13mm'>
<div class='tth' style='display:flex;align-items:center;gap:4mm'><img src='lumi/b0_s.png' style='height:22mm'><div><h1 style='font:800 28pt Lexend;color:#16264a;margin:0'>Contents</h1><p style='margin:0;font:600 11pt Lexend;color:#ff6f59'>SAY &amp; SHINE PHONICS KIDS {n} · {U0}–{U1} · 16 Lessons</p></div></div>
<div class='kcon'>{con}<div><b>✂️</b>Word Cards<i>{cardp}</i></div><div><b>🏅</b>Certificate<i>{cert}</i></div></div>
<div class='kht' style='margin-top:4mm'><p><b>📘 이 책은</b> 유치부 주 2회(20~30분) 수업용이에요. 한 번에 한 글자씩{' (X·Y는 한 번에)' if n == 2 else ''}, 두 달(16번 수업)에 {len(ls)}글자를 배워요.</p>
<p><b>한 글자 수업 3쪽</b>: ① Meet the Letter 소리·입 모양·동작·단어 → ② Listen &amp; Find 첫소리 듣기·글자 찾기 → ③ Look &amp; Say · Trace 그림 보고 말하기·크레용 따라 그리기</p>
<p><b>🖥️ 전자칠판</b>: 쪽 위의 Board Step 번호는 SAY &amp; SHINE PHONICS 1A 칠판 단계예요. 같은 글자 화면을 열어 함께 써요.</p>
<p><b>📱 QR</b>: Meet the Letter 쪽 QR을 찍으면 그 글자의 단어와 문장을 루미 목소리로 들을 수 있어요.</p>
<p><b>🌟 다음 단계</b>: KIDS 1~2를 마치면 초등 SAY &amp; SHINE PHONICS 1A로 이어져요.</p></div></main></section>"""
    B.pages[0] = f"""<section class='page cover'><div class='cv sb'>
<div class='cvt'>SAY &amp; SHINE<br>PHONICS KIDS</div><div class='cvs'>BOOK {n} · {U0} to {U1} · 16 Lessons</div><div class='cvu'>Little Stars · 유치부</div><div class='cvtag'>🖍️ Listen · Say · Trace</div>
<img class='cvl' style='height:90mm' src='lumi/b0_s.png'>
<div class='cvn'>Name {row([['b', 110]], 18, 120)}</div>
<div class='cvm'>전자칠판 SAY &amp; SHINE PHONICS 수업과 함께 쓰는 유치부 교재 · 스텔라에듀랩</div></div></section>"""
    B.pages = [p.replace('SAY &amp; SHINE PHONICS · Listen & Speak · KIDS', 'SAY &amp; SHINE PHONICS KIDS') for p in B.pages]
    css = open('book.css').read() + KCSS + ".cpy{margin-top:auto;font:500 10pt 'Noto Sans KR',sans-serif;color:#16264a;line-height:1.9;border-top:.6mm solid #16264a;padding-top:5mm}.cpy h2{font:800 15pt Lexend;margin:0 0 3mm}.cpy .c2{font-size:8.5pt;color:#6b7390;margin-top:3mm;line-height:1.6}.cpage{display:flex;flex-direction:column;height:100%}"
    open(f'kids{n}.html', 'w').write(f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{''.join(B.pages)}<script>{open('rows.js').read()}</script></body></html>")
    print('pages', len(B.pages), toc)

for n in (sys.argv[1:] or ['1']): build_kids(int(n))
