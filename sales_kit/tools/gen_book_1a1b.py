import os
import sys, math, random
from gen2 import *
import gen2

class Book2(gen2.Book):
    def __init__(self, kind): super().__init__(); self.kind = kind; self.hw = 0
    def page(self, steps, title, sub, body, home, label):
        n = len(self.pages) + 1
        if self.kind == 'wb':
            badge = "<div class='stepb hwb'>HW</div>"; board = "<div class='board hwt'>📗 Homework</div>"
        else:
            badge = f"<div class='stepb'>{steps or '★'}</div>"; board = f"<div class='board'>🖥️ Board Step {steps}</div>" if steps else ""
        face = lumi_face(title); tail = f"<img class='ptail t{n%4}' src='lumi/f{4+n%4}_s.png'>"
        body = lumi_body(title, body, n)
        self.pages.append(f"""<section class='page {self.kind}'>{tail}
<header>{badge}<div class='ttl'><b>{title}</b><span>{sub}</span></div><img class='hface' src='lumi/{face}_s.png'>{board}</header>
<main>{body}</main>
<footer><div class='home'>👪 <b>집에서</b> {home}</div>
<div class='fmeta'><span>SAY &amp; SHINE PHONICS · {'Read & Write' if self.kind=='wb' else 'Listen & Speak'} · {label}</span><span>제작: 스텔라원장</span><span class='pn'>{n}</span></div></footer>
</section>""")

def ctx(ls):
    ks = ls['letters']; words = ls['words']
    return ks, words, f"Unit {ls['unit']} · Lesson {ls['lesson']} · {ls['title']}", {k: PAL[i] for i, k in enumerate(ks)}

def spin_svg(words):
    seg = ''; cols4 = [CORAL, GOLD, BLUE, GREEN]
    for i, w in enumerate(words):
        a0 = math.radians(i * 90 - 90); a1 = math.radians((i + 1) * 90 - 90); am = (a0 + a1) / 2
        x0, y0 = 50 + 48 * math.cos(a0), 50 + 48 * math.sin(a0); x1, y1 = 50 + 48 * math.cos(a1), 50 + 48 * math.sin(a1)
        seg += f"<path d='M50 50 L{x0:.1f} {y0:.1f} A48 48 0 0 1 {x1:.1f} {y1:.1f}Z' fill='{cols4[i]}'/><circle cx='{50+27*math.cos(am):.1f}' cy='{50+27*math.sin(am):.1f}' r='14' fill='#fff'/><image href='{img(w)}' x='{50+27*math.cos(am)-12:.1f}' y='{50+27*math.sin(am)-12:.1f}' width='24' height='24'/>"
    return f"<svg viewBox='0 0 100 100'>{seg}<circle cx='50' cy='50' r='6' fill='#fff' stroke='{NAVY}' stroke-width='2'/><path d='M50 0 l-5 -0 l5 9 l5 -9z' fill='{NAVY}'/></svg>"


def lumi_face(title):
    t = title.lower()
    if any(k in t for k in ('hello', 'goodbye', 'check', 'certificate', 'a to z', 'how to')): return 'f3'
    if any(k in t for k in ('peekaboo', 'yes or no', 'letter pop', 'unit check', 'sound baskets', 'first letter', 'look and')): return 'f2'
    if any(k in t for k in ('sing', 'song', 'spin', 'bingo', 'picture')): return 'f1'
    return 'f0'

def lumi_body(title, body, n):
    body = body.replace("<img class='lumi' src='img2/lumi.png'>", "<img class='lumi' src='lumi/b0_s.png'>")
    if "<div class='exit'>" in body:
        pose = "<img class='exlumi' src='lumi/b1_s.png'><div class='exbub'>Bye-bye! See you!</div>" if 'Goodbye' in title else "<img class='exlumi jump' src='lumi/b0_s.png'><div class='exbub'>Great job!</div>"
        body = body.replace("<div class='exit'>", "<div class='exit'>" + pose, 1)
    if "<div class='draw'" in body:
        import re as _re
        body = _re.sub(r"<div class='draw'([^>]*)></div>", r"<div class='draw'\1><img class='drlumi' src='lumi/b2_s.png'><div class='drbub'>What will you draw?</div></div>", body, count=1)
    CORNER = {'Meet the Letter': ('b0', "Say it with me!", ''),
              'Letter Pop': ('b0', "Pop, pop, pop!", 'tilt'), 'Sing & Say': ('b1', "Let's sing together!", 'sm'),
              'Alphabet Order': ('b0', "A, B, C... what's next?", 'flip'), 'Bingo!': ('b0', "Bingo!", 'tilt')}
    for k, (img, say, cls) in CORNER.items():
        if title.startswith(k):
            body += f"<div class='clumi {cls}'><div class='cbub'>{say}</div><img src='lumi/{img}_s.png'></div>"
            break
    if "class='howto'" in body:
        body += "<div class='howlumi'><div class='hbub'>Let's learn together! 같이 해 볼까요?</div><img src='lumi/b0_s.png'></div>"
    return body

# ---------------- STUDENT BOOK ----------------
def sb_lesson(B, ls):
    rnd = random.Random(ls['id']); ks, words, lab, col = ctx(ls)
    tmp = gen2.Book(); gen2.lesson(tmp, ls)          # reuse: Hello, Peekaboo, Yes/No pages unchanged
    byt = {}
    for p in tmp.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]; byt.setdefault(t, []).append(p)
    def reuse(title):
        for p in byt[title]:
            body = p.split('<main>')[1].split('</main>')[0]; home = p.split('<b>집에서</b> ')[1].split('</div>')[0]
            steps = p.split("<div class='stepb'>")[1].split('</div>')[0]; sub = p.split("<div class='ttl'><b>")[1].split('<span>')[1].split('</span>')[0]
            B.page(steps, title, sub, body, home, lab)
    reuse('Hello!'); reuse('Peekaboo Pictures')
    for k in ks:
        L = LT[k]; U = k.upper(); c = col[k]; lw = L['words']
        B.page('3', f'Meet the Letter {U}{k}', f'{U} says {snd(k)}', f"""
<div class='meet big2' style='--c:{c}'><div class='ml'><span>{U}</span><span class='lo'>{k}</span></div>
 <div class='mi'><div class='snd'>{snd(k)} {snd(k)} {disp(lw[0])}!</div>
 <div class='tip'><b>👄 Mouth</b> {L['mouth']}</div><div class='tip'><b>🙌 Action</b> {L['action']}</div></div></div>
<div class='mw2{" many" if len(lw) > 2 else ""}'>{''.join(f"<div><img src='{img(w)}'><b>{disp(w)}</b><span>{snd(k)} {snd(k)} {disp(w)}!</span></div>" for w in lw)}<div class='bn'><img src='{img(BW[k]['word'])}'><b>⭐ {BW[k]['word']}</b><span>Lumi's Bonus Word</span></div></div>
<div class='bsen'><img src='lumi/f1_s.png'><span>{BW[k]['sentence']}</span></div>
<p class='inst'>✏️ Watch and write with your teacher. <span class='kr'>선생님과 함께 획순을 보며 써요. (더 많은 쓰기는 Read &amp; Write 책에서!)</span></p>
<div class='rows' style='--c:{c}'>{row([["s", U]] + [["t", U]] * 4 + [["b", 60]], 22)}{row([["s", k]] + [["t", k]] * 4 + [["b", 60]], 22)}</div>
{talk("What's this letter?", f"It's {U}! {U} says {snd(k)}.")}{talk(f"What starts with {snd(k)}?", f"{cap(disp(lw[0]))}! {cap(disp(lw[1]))}!")}
""", f"'{U} says {snd(k)}' 를 함께 말하고, 소리를 낼 때 입 모양을 거울로 확인해 보세요.", lab)
    reuse('Yes or No?')
    # Letter pop (no writing)
    p = byt['Letter Pop'][0]; body = p.split('<main>')[1].split('</main>')[0]
    body = body.split("<div class='box'><div class='bh'>✏️ Trace and write the letters.")[0]
    body = body.replace("class='pop'", "class='pop popbig'")
    B.page('6', 'Letter Pop', 'Find the letters', body, f"책이나 간판에서 {', '.join(k.upper() for k in ks)} 글자를 찾아 손가락으로 짚고 소리를 말해 보세요.", lab)
    # Sing & Say (full lines, speaking)
    small = len(ks) == 3
    def song(k):
        L = LT[k]; c = col[k]
        qa = ''.join(f"<div class='qa2'><b>Q</b> {q}<br><b>A</b> {a}</div>" for q, a in L['qa'][:2])
        return f"""<div class='song{' sm' if small else ''}' style='--c:{c}'><img src='{songimg(k)}'><div><div class='sh'>{k.upper()}{k} Song 🎵</div>{''.join(f"<div class='sl'>{l}</div>" for l in L['chant'])}
<div class='qas'>{qa}</div></div></div>"""
    sws = []
    for k in ks:
        for s in LT[k]['sightWords']:
            if s not in sws: sws.append(s)
    B.page('8', 'Sing & Say', 'Sing · Look · Answer', f"""
<p class='inst'>🎵 Sing the song. Look at the picture and answer. Circle the sight words <b>{' · '.join(sws)}</b>. <span class='kr'>노래하고, 그림을 보며 질문에 영어로 대답해요.</span></p>
{''.join(song(k) for k in ks)}
{talk(LT[ks[0]]['qa'][0][0], LT[ks[0]]['qa'][0][1])}
""", f"노래를 함께 부르고 '{LT[ks[-1]]['qa'][0][0]}' 하고 물어봐 주세요.", lab)
    # Let's Read (1B)
    if ls.get('read'):
        rd = ls['read']
        B.page('8', "Let's Read", 'Look · Read · Say', f"""
<p class='inst'>📖 Look at the picture. Read with your teacher. Circle <b>{' · '.join(ls.get('sightWords', []))}</b>. <span class='kr'>그림을 보며 선생님과 함께 읽고, 사이트워드에 동그라미 해요.</span></p>
<div class='lread'><img src='{IMG}read_{ls['id'].lower()}.jpg'><ol>{''.join(f"<li>{x}</li>" for x in rd)}</ol></div>
<div class='box'><div class='bh'>💬 Find and say! <span class='kr'>그림 속에서 단어를 찾아 손가락으로 짚고 말해요.</span></div>
<div class='lrw'>{''.join(f"<div><img src='{img(w)}'><b>{disp(w)}</b></div>" for w in words)}</div></div>
{talk('What do you see?', rd[0])}{talk("Let's read it together!", rd[-1])}
""", "아이와 한 문장씩 번갈아 읽어 보세요. 그림 속 물건을 손가락으로 짚으며 말해요.", lab)
    # Spin & Goodbye (speaking)
    lw = next((w for w in words if w not in gen2.EXCL), words[0]); like = f"I like {plural(disp(lw))}."
    ex = ''.join(f"<div>I can say <b>{k.upper()} {k} {snd(k)}</b> <span>☆☆☆</span></div>" for k in ks)
    ex += f"<div>I can read <b>{' '.join(disp(w) for w in words)}</b> <span>☆☆☆</span></div><div>I can ask <b>Is it a ___?</b> <span>☆☆☆</span></div>"
    B.page('10·11', 'Spin & Say · Goodbye', 'Stand up and say it!', f"""
<div class='spin spinbig'>{spin_svg(words)}
<div><p class='inst'>🎡 Spin with a pencil and a clip! Stand up and say a sentence. <span class='kr'>연필+클립으로 돌려서 나온 그림으로 문장을 말해요.</span></p>
<div class='frames'><span>I see a(n) ___.</span><span>I like ___s.</span><span>It's a(n) ___.</span><span>I have a(n) ___.</span><span>Look! A(n) ___!</span></div>
{talk('Stand up and say it!', like)}{talk('Who wants to spin?', 'Me! Me!')}</div></div>
<div class='exit'><div class='bh'>🎟️ Exit Ticket · Goodbye! <span class='kr'>오늘 할 수 있게 된 것에 색칠해요.</span></div>
<div class='ex'>{ex}</div>
<div class='sign'><div>Teacher ⭐ stamp<div class='stamp'></div></div><div class='by'>{talk('Goodbye, everyone!', 'Goodbye! See you!')}</div></div></div>
<div class='hwnote'>📗 Homework: Read &amp; Write 책 {ls['title']} 쪽을 집에서 해 와요!</div>
""", "오늘 배운 문장 하나를 아이에게 물어보고 칭찬해 주세요. Read &amp; Write 숙제도 확인해 주세요.", lab)

def sb_review(B, ls):
    tmp = gen2.Book(); gen2.review(tmp, ls)
    lab = f"Unit {ls['unit']} · Review"
    for p in tmp.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]
        if t in ('First Letter', 'Trace & Write'): continue
        body = p.split('<main>')[1].split('</main>')[0]; home = p.split('<b>집에서</b> ')[1].split('</div>')[0]
        steps = p.split("<div class='stepb'>")[1].split('</div>')[0]; sub = p.split("<div class='ttl'><b>")[1].split('<span>')[1].split('</span>')[0]
        if t == 'Alphabet Order': body = body.split("<div class='box'><div class='bh'>✏️ Trace the letters.")[0] + body[body.rfind("<div class='talk'>"):]
        B.page(steps, t, sub, body, home, lab)

# ---------------- WORKBOOK ----------------
def wb_lesson(B, ls):
    rnd = random.Random(ls['id'] + 'wb'); ks, words, lab, col = ctx(ls)
    tmp = gen2.Book(); gen2.lesson(tmp, ls)
    byt = {}
    for p in tmp.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]; byt.setdefault(t, []).append(p)
    def reuse(title, newtitle=None):
        for p in byt[title]:
            body = p.split('<main>')[1].split('</main>')[0]; home = p.split('<b>집에서</b> ')[1].split('</div>')[0]
            sub = p.split("<div class='ttl'><b>")[1].split('<span>')[1].split('</span>')[0]
            B.page('', newtitle or title, sub, body, home, lab)
    def lblock(k):
        L = LT[k]; U = k.upper(); c = col[k]; lw = L['words']
        return f"""<div class='wl2' style='--c:{c}'><div class='wbh sm2' style='--c:{c}'><div class='ml sm'><span>{U}</span><span class='lo'>{k}</span></div>
<div><div class='snd'>{snd(k)} {snd(k)} {disp(lw[0])}!</div><div class='mw many'>{''.join(f"<div><img src='{img(w)}'><b>{disp(w)}</b></div>" for w in lw)}<div class='bn'><img src='{img(BW[k]['word'])}'><b>⭐ {BW[k]['word']}</b></div></div></div>
<div class='chk'>Say it! <span>○ ○ ○</span></div></div>
<div class='rows' style='--c:{c}'>{row([['s', U]] + [['t', U]] * 4 + [['b', 50]], 15)}{row([['s', k]] + [['t', k]] * 4 + [['b', 50]], 15)}{row([['s', U + k], ['t', U + k], ['t', U + k], ['b', 70]], 15)}</div>
<div class='rows' style='--c:{GOLD}'>{row([['s', BW[k]['word']], ['t', BW[k]['word']], ['b', 50]], 12)}</div></div>"""
    for gi in range(0, len(ks), 2):
        g = ks[gi:gi + 2]
        B.page('', 'Write ' + ' · '.join(f'{k.upper()} {k}' for k in g), ' · '.join(f'{k.upper()} says {snd(k)}' for k in g), f"""
<p class='inst'>✏️ Trace and write. <span class='kr'>진한 글자를 보고, 점선을 따라 쓴 뒤 빈칸에 혼자 써요. ⭐ 루미의 보너스 단어도 써요.</span></p>
{''.join(lblock(k) for k in g)}
""", f"아이가 '{g[0].upper()} says {snd(g[0])}'처럼 소리를 말하며 쓰는지 봐 주세요. 가장 잘 쓴 글자에 ⭐!", lab)
    reuse('First Letter')
    sf = [lambda w: f"I see {art(w)} {disp(w)}.", lambda w: f"It's {art(w)} {disp(w)}."]
    B.page('', 'Trace & Write', ' · '.join(disp(w) for w in words), f"""
<p class='inst'>✏️ Read, trace and write. <span class='kr'>단어를 3번 말하고, 따라 쓰고, 혼자 써요.</span></p>
{''.join(f"<div class='wl' style='--c:{col.get(w[0], NAVY)}'><img src='{img(w)}'>{row([['s', disp(w)], ['t', disp(w)], ['t', disp(w)], ['b', 60]], 17, 150)}</div>" for w in words)}
<div class='box'><div class='bh'>✏️ Write a sentence.</div>{row([['t', sf[0](words[0])]], 16, 182)}{row([['b', 180]], 16, 182)}</div>
""", "아이가 쓴 단어를 손가락으로 짚으며 소리 내어 읽게 해 주세요.", lab)
    B.page('', 'Look and Write', 'Write the words by yourself', f"""
<p class='inst'>👀 Look at the picture. Say the word. Write it by yourself! <span class='kr'>그림을 보고 단어를 말한 뒤, 첫 글자에 이어서 혼자 써요.</span></p>
{''.join(f"<div class='wl lw' style='--c:{col.get(w[0], NAVY)}'><img src='{img(w)}'>{row([['s', disp(w)[0]], ['b', 140]], 24, 150)}</div>" for w in words)}
<div class='box'><div class='bh'>✏️ Write a sentence. <span class='kr'>예) I see a cat.</span></div>{row([['s', 'I see'], ['b', 150]], 20, 182)}</div>
""", "아이가 그림만 보고 단어를 쓸 수 있는지 확인해 주세요. 틀린 글자는 다시 소리 내어 말하며 고쳐요.", lab)
    if ls.get('read'):
        rd = ls['read']
        B.page('', "Let's Read · Write", 'Read and write the sentences', f"""
<div class='lread sm'><img src='{IMG}read_{ls['id'].lower()}.jpg'><ol>{''.join(f"<li>{x}</li>" for x in rd)}</ol></div>
<p class='inst'>✏️ Read. Trace the sentences. Then write by yourself. <span class='kr'>문장을 읽고 따라 쓴 뒤, 아래 줄에 혼자 써요.</span></p>
<div class='rows'>{''.join(row([['t', x]], 18, 182) + row([['b', 180]], 18, 182) for x in rd[:2])}</div>
{"<div class='chk2'>📖 I read it to my family. <span>○ ○ ○</span></div>" if not os.environ.get('SLIMCHK') else f"<div class='exit'><div class='bh'>✅ Homework Check <span class='kr'>다 했으면 색칠하고 부모님께 사인 받아요.</span></div><div class='ex'>{''.join(f'<div>I wrote <b>{k.upper()} {k}</b> <span>☆☆☆</span></div>' for k in ks)}<div>📖 I read it to my family. <span>☆☆☆</span></div></div><div class='sign'><div>Parent sign<div class='line'></div></div><div>Teacher ⭐ check<div class='stamp'></div></div></div></div>"}
""", "아이가 문장을 소리 내어 읽으면 별을 칠해 주고, 다 하면 사인해 주세요.", lab)
    # picture + parent check
    if os.environ.get('SLIMCHK') and ls.get('read'): return
    B.page('', 'My Picture · Check', 'Draw · Write · Sign', f"""
<p class='inst'>🎨 Draw your favorite word. Write a sentence. <span class='kr'>오늘 배운 단어 중 좋아하는 것을 그리고 문장을 써요.</span></p>
<div class='draw' style='flex:0 0 86mm'></div>
<div class='box'>{row([['s', 'I like'], ['b', 150]], 20, 182)}{row([['b', 180]], 20, 182)}</div>
<div class='exit'><div class='bh'>✅ Homework Check <span class='kr'>다 했으면 색칠하고 부모님께 사인 받아요.</span></div>
<div class='ex'>{''.join(f"<div>I wrote <b>{k.upper()} {k}</b> <span>☆☆☆</span></div>" for k in ks)}<div>I wrote <b>{' '.join(disp(w) for w in words)}</b> <span>☆☆☆</span></div><div>I sang the song <span>☆☆☆</span></div></div>
<div class='sign'><div>Parent sign<div class='line'></div></div><div>Teacher ⭐ check<div class='stamp'></div></div></div></div>
""", "아이가 쓴 문장을 소리 내어 읽게 하고, 칭찬과 함께 사인해 주세요.", lab)

def wb_review(B, ls):
    tmp = gen2.Book(); gen2.review(tmp, ls)
    lab = f"Unit {ls['unit']} · Review"; ks = ls['letters']
    pal = [CORAL, BLUE, GREEN, GOLD, '#c2477a', '#7a5cd6', '#ff9f1c', '#14a3a3']
    B.page('', 'Letter Review', f"{ks[0].upper()}~{ks[-1].upper()}", f"""
<p class='inst'>✏️ Trace and write the letters. <span class='kr'>배운 글자를 대문자·소문자로 따라 쓰고 혼자 써요.</span></p>
{''.join(f"<div style='--c:{pal[i%8]}'>{row([['s', k.upper()+k], ['t', k.upper()+k], ['t', k.upper()+k], ['b', 60]], 19, 182)}</div>" for i, k in enumerate(ks))}
""", "아이가 글자를 쓰면서 소리도 함께 말하게 해 주세요.", lab)
    for p in tmp.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]
        if t not in ('First Letter', 'Trace & Write'): continue
        body = p.split('<main>')[1].split('</main>')[0]; home = p.split('<b>집에서</b> ')[1].split('</div>')[0]
        sub = p.split("<div class='ttl'><b>")[1].split('<span>')[1].split('</span>')[0]
        B.page('', t, sub, body, home, lab)

def wb_wrap(B):
    tmp = gen2.Book(); gen2.wrap(tmp)
    for p in tmp.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]
        if t == f'I can read {TOZ}!': continue
        body = p.split('<main>')[1].split('</main>')[0]; home = p.split('<b>집에서</b> ')[1].split('</div>')[0]
        sub = p.split("<div class='ttl'><b>")[1].split('<span>')[1].split('</span>')[0]
        B.page('', t, sub, body, home, f'Wrap-up · {TOZ}')

def sb_wrap(B):
    tmp = gen2.Book(); gen2.wrap(tmp)
    p = tmp.pages[-1]; body = p.split('<main>')[1].split('</main>')[0]
    B.page('', f'I can read {TOZ}!', 'Certificate', body, f"{BOOKID.upper()}를 모두 마쳤어요! 아이를 크게 칭찬해 주세요.", f'Wrap-up · {TOZ}')

HOWTO = {
'sb': """<p>📘 <b>LISTEN &amp; SPEAK (듣기·말하기)</b>는 전자칠판 <b>SAY &amp; SHINE PHONICS</b> 수업 순서 그대로 만든 책이에요. 각 쪽 오른쪽 위의 <b>🖥️ Board Step</b> 번호가 칠판 화면 단계와 같아요.</p>
<table><tr><th>Board Step</th><th>칠판 활동</th><th>LISTEN &amp; SPEAK 활동</th></tr>
<tr><td>1</td><td>Hello</td><td>오늘의 미션 · 영어로 인사하기</td></tr>
<tr><td>2</td><td>Peekaboo Pictures</td><td>단서 듣고 추측하기 · Is it a ___?</td></tr>
<tr><td>3</td><td>Meet the Letter</td><td>소리·입 모양·동작 · 선생님과 획순 보며 쓰기</td></tr>
<tr><td>4</td><td>Yes or No</td><td>첫소리 듣고 문장으로 대답하기</td></tr>
<tr><td>6</td><td>Letter Pop</td><td>비슷한 글자 사이에서 찾아 색칠하기</td></tr>
<tr><td>8</td><td>Sing &amp; Say</td><td>노래하고 그림 보며 질문에 대답하기</td></tr>
<tr><td>10·11</td><td>Spin &amp; Say · Goodbye</td><td>일어나서 문장 말하기 · 출구 티켓</td></tr></table>
<p>💬 수업 시간에는 <b>말하기</b>에 집중해요. 말풍선의 영어 문장을 선생님과 친구들과 주고받아요.</p>
<p>📗 읽고 쓰기는 <b>READ &amp; WRITE</b> 책에서 해요. 수업이 끝나면 같은 차시의 READ &amp; WRITE 쪽을 숙제로 해 와요.</p>""",
'wb': """<p>📗 <b>READ &amp; WRITE (읽기·쓰기)</b>는 수업에서 듣고 말한 글자·단어·문장을 집에서 <b>읽고 여러 번 쓰며</b> 익히는 책이에요. 차시 순서는 LISTEN &amp; SPEAK와 같아요.</p>
<table><tr><th>순서</th><th>READ &amp; WRITE 활동</th></tr>
<tr><td>1</td><td>대문자·소문자·보너스 단어 쓰기 (2글자 1쪽)</td></tr>
<tr><td>2</td><td>첫 글자 쓰기 · 소리 바구니 · 단어 쓰기</td></tr>
<tr><td>3</td><td>단어 따라 쓰기 · 문장 쓰기</td></tr>
<tr><td>4</td><td>그림 보고 혼자 쓰기 · 문장 읽고 쓰기</td></tr>
<tr><td>5</td><td>그림 그리고 문장 쓰기 · 숙제 확인 · 부모님 사인</td></tr></table>
<p>✏️ <b>쓰기 칸</b>: 진한 견본 → 점선 따라 쓰기 → 빈칸 혼자 쓰기 순서예요. 4줄 영어 공책의 빨간 줄이 기준선이에요.</p>
<p>👪 <b>집에서</b>: 쪽마다 아래에 1분 동안 해 볼 수 있는 활동을 적었어요. 쓰기 전에 아이가 단어를 소리 내어 말하게 해 주세요.</p>
<p>✅ 차시 마지막 쪽의 <b>Homework Check</b>에 부모님 사인을 해 주시면, 수업 때 선생님이 확인 도장을 찍어요.</p>"""}

def build_book(kind, units=(1,2,3,4,5)):
    B = Book2(kind); toc = []; B.pages.append('__COVER__')
    B.page('', 'How to Use This Book', '교재 사용법', f"<div class='howto'>{HOWTO[kind]}{'<p>📖 각 차시는 항상 오른쪽 쪽에서 시작해요.</p>' if kind == 'sb' else ''}</div>", "아이와 함께 오늘 배울 쪽을 펼치고 차시 이름을 찾아 보세요.", f'{LEVEL} · {TOZ}')
    prev = f'{LEVEL} · {TOZ}'
    for ls in D['lessons']:
        if ls['unit'] not in units: continue
        if ls['id'] == 'WRAP' and kind == 'wb' and os.environ.get('NOWRAP'): continue
        name = (f'Wrap-up · {TOZ}' if ls['id'] == 'WRAP' else (f"U{ls['unit']} L{ls['lesson']} · {ls['title']}" if ls['type'] == 'lesson' else f"U{ls['unit']} Review · {ls['title'].replace('Review ', '')}"))
        if kind == 'sb' and len(B.pages) % 2 == 1: gen2.filler(B, prev)
        toc.append((name, len(B.pages) + 1))
        if ls['id'] == 'WRAP': (wb_wrap if kind == 'wb' else sb_wrap)(B); prev = f'Wrap-up · {TOZ}'
        elif ls['type'] == 'lesson': (wb_lesson if kind == 'wb' else sb_lesson)(B, ls); prev = f"Unit {ls['unit']} · Lesson {ls['lesson']} · {ls['title']}"
        else: (wb_review if kind == 'wb' else sb_review)(B, ls); prev = f"Unit {ls['unit']} · Review"
    while len(B.pages) % 2: gen2.filler(B, prev)
    tocs = ''.join(f"<li><span>{t}</span><b>{p}</b></li>" for t, p in toc)
    nm = 'LISTEN &amp; SPEAK' if kind == 'sb' else 'READ &amp; WRITE'
    tag = '📘 Listening &amp; Speaking' if kind == 'sb' else '📗 Reading &amp; Writing'
    B.pages[0] = f"""<section class='page cover'><div class='cv {kind}'>
<div class='cvt'>SAY &amp; SHINE<br>PHONICS</div><div class='cvs'>{LEVEL.upper()} · {TOZ}</div><div class='cvu'>{nm}</div><div class='cvtag'>{tag}</div>
<img class='cvl' style='height:52mm' src='lumi/b0_s.png'>
<ul class='toc toc2'>{tocs}</ul>
<div class='cvn'>Name {row([['b', 110]], 18, 120)}</div>
<div class='cvm'>전자칠판 SAY &amp; SHINE PHONICS 수업과 함께 쓰는 교재 · 제작: 스텔라원장</div></div></section>"""
    css = open('book.css').read(); js = open('rows.js').read()
    open(f'{kind}.html', 'w').write(f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{''.join(B.pages)}<script>{js}</script></body></html>")
    print(kind, 'pages', len(B.pages))

args = sys.argv[1:]
units = (1,) if 'u1' in args else (1,2,3,4,5)
for k in [a for a in args if a in ('sb','wb')] or ['sb', 'wb']: build_book(k, units)
