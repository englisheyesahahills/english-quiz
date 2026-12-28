import sys, os, random, re, json
_s = open('gen_slim.py').read().split("import re\nids = sys.argv")[0]
exec(_s)
OUTHTML = 'sb92.html' if BOOKID == '1a' else f'sb92_{BOOKID}.html'
LV = BOOKID.upper()
QRURL = 'englisheyesahahills.github.io/english-quiz/qr/1a-'
CSS2 = EXTRA_CSS + """
.hp .hero{position:relative}.qrb{position:absolute;right:5mm;top:50%;transform:translateY(-50%);background:#fff;border-radius:3mm;padding:1.5mm 1.5mm .8mm;text-align:center;width:25mm}
.qrb img{width:22mm;height:22mm;display:block;margin:auto}.qrb span{display:block;font:700 7pt Lexend;color:#16264a;line-height:1.15;margin-top:.6mm}
.meet.hasqr{position:relative}.meet.hasqr .mi{padding-right:27mm}
.qrm{position:absolute;right:3mm;top:3mm;width:24mm;text-align:center;background:#fff;border-radius:3mm;padding:1mm}
.qrm img{width:21mm;height:21mm;display:block;margin:auto}.qrs img,.clumi .qrs img{width:16mm;height:16mm;display:block;margin:auto}.qrm span,.qrs span{display:block;font:700 7pt Lexend;color:#16264a;line-height:1.15;margin-top:.5mm}
.qrrow{display:flex;align-items:center;gap:4mm}.qrrow .inst{flex:1}.qrs{width:22mm;flex:none;background:#fff;text-align:center;border:.4mm solid #e8dcc0;border-radius:3mm;padding:1mm}
.rvs{display:flex;align-items:center;gap:4mm;background:#16264a;color:#fbf5e6;border-radius:4mm;padding:1mm 6mm;margin-bottom:1mm}.rvs b{font:800 10pt Lexend;color:#e7b23c}.rvs span{font:800 15pt Lexend}
.rvh .hero{padding:2mm 7mm}.rvh .hero .lumi{height:30mm}.rvh .big{margin:1mm 0}
.pbingo{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:3mm 6mm}
.pbingo div{border:.7mm solid #e8dcc0;border-radius:4mm;text-align:center;padding:2mm;font:700 15pt Andika;color:#16264a}
.pbingo img{width:38mm;height:38mm;object-fit:contain;display:block;margin:auto}
.wlist{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm 6mm;margin-top:2mm}
.wl1{grid-template-columns:1fr!important;gap:3.2mm!important}.wl1 .wli img{width:15mm!important;height:15mm!important}.wl1 .wli .ws{font-size:13pt!important}
.wli{display:flex;align-items:center;gap:2mm;border-bottom:.3mm dashed #e8dcc0;padding:.6mm 0}
.wli .lt{font:800 18pt Lexend;color:var(--c);width:15mm}.wli .ip{font:600 9pt Lexend;color:#6b7390;width:11mm}
.wli img{width:11mm;height:11mm;object-fit:contain}.wli .ws{flex:1;font:700 11.5pt Andika;color:#16264a;line-height:1.2}.wli .ws i{color:#a8770a;font-style:normal}
.cpy{margin-top:auto;font:500 10pt 'Noto Sans KR',sans-serif;color:#16264a;line-height:1.9;border-top:.6mm solid #16264a;padding-top:5mm}
.cpy h2{font:800 15pt Lexend;margin:0 0 3mm}.cpy .c2{font-size:8.5pt;color:#6b7390;margin-top:3mm;line-height:1.6}
.cpage{display:flex;flex-direction:column;height:100%}
"""
def hp_page(B, ls):
    # replace first page of lesson with QR inside hero
    pass

_old_sb = sb_lesson
def sb_lesson92(B, ls):
    n0 = len(B.pages)
    _old_sb(B, ls)
    k = ls['id'].lower()
    qr = f"<div class='qrb'><img src='qr{BOOKID}/{k}.png'><span>📱 단어 소리<br>듣기</span></div>"
    p = B.pages[n0]
    B.pages[n0] = p.replace("<div class='hero'>", "<div class='hero'>" + qr, 1)
    for i in range(n0 + 1, len(B.pages)):
        p = B.pages[i]
        m = re.search(r"<b>Meet the Letter [A-Z]([a-z])</b>", p)
        if m:
            L = m.group(1)
            q = f"<div class='qrm'><img src='qr{BOOKID}/{k}-{L}.png'><span>📱 {L.upper()}{L} 단어 듣기</span></div>"
            B.pages[i] = p.replace("<div class='meet big2'", "<div class='meet big2 hasqr'", 1).replace("<div class='ml'>", q + "<div class='ml'>", 1)
        elif "<b>Sing &amp; Say</b>" in p or "<b>Sing & Say</b>" in p:
            q = f"<div class='qrs'><img src='qr{BOOKID}/{k}-song.png'><span>📱 노래 듣기</span></div>"
            B.pages[i] = re.sub(r"(<div class='clumi sm'><div class='cbub'>[^<]*</div>)<img src='lumi/b1_s.png'></div>", lambda mm: mm.group(1) + q + "</div>", p, count=1)

def sb_review92(B, ls):
    tmp = gen2.Book(); gen2.review(tmp, ls)
    byt = {p.split("<div class='ttl'><b>")[1].split('</b>')[0]: p for p in tmp.pages}
    body = lambda t: byt[t].split('<main>')[1].split('</main>')[0]
    lab = f"Unit {ls['unit']} · Review"
    ks = ls['letters']; words = ls['words']; rng = f"{ks[0].upper()}~{ks[-1].upper()}"
    hero = body('Hello! Review Time').split("<div class='grid12'>")[0]
    B.page('1·2', 'Sound Baskets', f'Review · Letters {rng}',
           f"<div class='rvs'><b>UNIT {ls['unit']} · REVIEW</b><span>{' '.join(k.upper()+k for k in ks)}</span></div>" + body('Sound Baskets'),
           "그림 단어를 말할 때 첫소리를 크게, 길게 말해 보세요.", lab)
    rnd = random.Random(ls['id'] + 'bingo'); bw = rnd.sample(words, 9)
    B.page('5', 'Picture Bingo', 'Listen and color!', f"""
<p class='inst'>🎲 Listen to the teacher. Color the picture. Three in a row? Say "Bingo!" <span class='kr'>선생님이 부르는 단어 그림에 색칠해요. 한 줄이 되면 "Bingo!"</span></p>
<div class='pbingo'>{''.join(f"<div><img src='{img(w)}'>{disp(w)}</div>" for w in bw)}</div>
{talk(f"Is it {art(bw[0])} {disp(bw[0])}?", f"Yes! It's {art(bw[0])} {disp(bw[0])}!")}{talk('Who has three in a row?', 'Bingo!')}
""", "단어를 하나씩 불러 주고 아이가 그림을 찾아 색칠하게 해 보세요. 아이가 불러 주는 역할도 해 봐요.", lab)
    B.pages.append(byt['Unit Check · Goodbye'].replace("<span class='pn'>", "<span class='pn'>@@PN@@", 1))
    p = B.pages[-1]; B.pages[-1] = re.sub(r"<span class='pn'>@@PN@@\d+</span>", f"<span class='pn'>{len(B.pages)}</span>", p)

def wordlist_page(B):
    UC = ['#ff6f59', '#2f9be8', '#20b486', '#e7b23c']
    parts = [ALPHA] if len(ALPHA) <= 13 or BOOKID == '1a' else [ALPHA[:11], ALPHA[11:]]
    for pi, part in enumerate(parts):
        items = ''
        for k in part:
            L = LT[k]; u = next(l['unit'] for l in D['lessons'] if l['type'] == 'lesson' and k in l['letters'])
            ws = L['words']; b = BW[k]['word']
            items += f"<div class='wli' style='--c:{UC[u-1]}'><span class='lt'>{k.upper()}{k}</span><span class='ip'>{snd(k)}</span>{''.join(f'<img src={img(w)}>' for w in ws + [b])}<span class='ws'>{', '.join(disp(w) for w in ws)} <i>⭐{b}</i></span></div>"
        one = len(parts) == 1
        B.page('', 'A to Z Word List' if BOOKID == '1a' else f'Word List {pi+1}', 'Letters · Sounds · Words', f"""
<p class='inst'>📚 Point and say: letter → sound → word! <span class='kr'>글자, 소리, 단어 순서로 짚으며 말해요. ⭐는 루미의 보너스 단어예요.</span></p>
<div class='wlist{"" if one else " wl1"}'>{items}</div>""", "하루에 한 줄씩 'A says /æ/, ant!' 처럼 함께 말해 보세요. 📱 차시 첫 쪽의 QR로 소리를 들을 수 있어요.", f'Wrap-up · {TOZ}')

def copyright_page(B):
    B.pages.append(f"""<section class='page sb'><div class='cpage'><div style='flex:1'></div><div class='cpy'>
<h2>SAY &amp; SHINE PHONICS {LV} · LISTEN &amp; SPEAK</h2>
초판 1쇄 발행 2027년 1월 18일<br>
지은이 김희정<br>펴낸이 김희정<br>펴낸곳 스텔라에듀랩<br>
출판등록 제2026-000029호 (2026년 12월 11일)<br>
주소 부산광역시 사하구 괴정로 166, 302동 201·202호 (괴정동, 힐스테이트 사하역)<br>
이메일 sodcowhrqkf1@naver.com
<div class='c2'>© 2026 스텔라에듀랩. 이 책의 내용·그림·캐릭터(루미)를 허락 없이 복제하거나 옮겨 쓸 수 없습니다.<br>잘못된 책은 구입하신 곳에서 바꾸어 드립니다.</div>
</div></div></section>""")

HOWTO92 = """<p>📘 <b>LISTEN &amp; SPEAK (듣기·말하기)</b>는 전자칠판 <b>SAY &amp; SHINE PHONICS</b> 수업 순서 그대로 만든 책이에요. 쪽 오른쪽 위 <b>🖥️ Board Step</b> 번호가 칠판 화면 단계와 같아요.</p>
<table><tr><th>Board Step</th><th>LISTEN &amp; SPEAK 활동</th></tr>
<tr><td>1·2</td><td>Hello &amp; Peekaboo · 오늘의 미션, 단서 듣고 추측하기 (Is it a ___?)</td></tr>
<tr><td>3·4</td><td>Meet the Letter + Yes or No · 소리·입 모양·동작, 첫소리 듣고 대답하기 (글자마다 1쪽)</td></tr>
<tr><td>6</td><td>Letter Pop · 비슷한 글자 사이에서 찾아 색칠하기</td></tr>
<tr><td>8</td><td>Look &amp; Say · 그림 보며 문장 읽고 질문에 대답하기</td></tr>
<tr><td>10·11</td><td>Spin &amp; Say · Goodbye · 일어나서 문장 말하기, 출구 티켓</td></tr>
<tr><td>복습</td><td>Sound Baskets → Picture Bingo → Unit Check (3쪽)</td></tr></table>
<p>📱 <b>QR 코드</b>: 차시 첫 쪽의 QR을 찍으면 그 쪽의 단어·문장·질문을 루미 목소리로 들을 수 있어요.</p>
<p>📗 쓰기는 <b>READ &amp; WRITE</b> 책에서 해요. 수업 끝에 READ &amp; WRITE 첫 쪽 첫 줄을 선생님과 획순 보며 함께 쓰고, 나머지는 숙제로 해 와요.</p>"""

def build92():
    B = Book2('sb'); toc = {}
    B.pages.append('__COVER__'); B.pages.append('__TOC__')
    B.page('', 'How to Use This Book', '교재 사용법', f"<div class='howto'>{HOWTO92 if BOOKID == '1a' else HOWTO92.replace("<tr><td>10·11</td>", "<tr><td>8</td><td>Let's Read · 배운 소리로 짧은 글 함께 읽기</td></tr><tr><td>10·11</td>")}</div>", "아이와 함께 오늘 배울 쪽을 펼치고 차시 이름을 찾아 보세요.", f'{LEVEL} · {TOZ}')
    for ls in D['lessons']:
        if ls['id'] == 'WRAP': continue
        toc[ls['id']] = len(B.pages) + 1
        (sb_lesson92 if ls['type'] == 'lesson' else sb_review92)(B, ls)
    toc['WL'] = len(B.pages) + 1; wordlist_page(B)
    toc['CERT'] = len(B.pages) + 1; sb_wrap(B)
    copyright_page(B)
    # TOC page
    g = {}; exec(open('gen_toc.py').read().split("pg=f")[0], g)
    UC = g['UC']; dd = disp; units = ''
    RANGE = {}
    for u in range(1, 5):
        lets = [k for l in D['lessons'] if l['unit'] == u and l['type'] == 'lesson' for k in l['letters']]
        RANGE[u] = f"{lets[0].upper()} – {lets[-1].upper()}"
    for u in range(1, 5):
        rows = ''
        for l in [x for x in D['lessons'] if x['unit'] == u]:
            pid = l['id']
            if l['type'] == 'lesson':
                rows += f"<div class='t_row'><div class='t_ln'>L{l['lesson']}</div><div class='t_tiles'>{''.join(f'<span class=t_lt>{k.upper()}{k}</span>' for k in l['letters'])}</div><div class='t_pics'>{''.join(f'<img src=img2/{w}.jpg>' for w in l['words'])}</div><div class='t_wd'>{', '.join(dd(w) for w in l['words'])}</div><div class='t_pg'>{toc[pid]}</div></div>"
            else:
                rows += f"<div class='t_row t_rv'><div class='t_ln'>★</div><div class='t_tiles'><span class='t_rvb'>Review</span></div><div class='t_wd'>Letters {RANGE[u]} · Sound Baskets · Picture Bingo · Unit Check</div><div class='t_pg'>{toc[pid]}</div></div>"
        units += f"<div class='t_unit' style='--c:{UC[u-1]}'><div class='t_uh'><b>UNIT {u}</b><span>Letters {RANGE[u]}</span></div>{rows}</div>"
    tcss = g['css'].replace(open('book.css').read(), '')
    B.pages[1] = f"""<section class='page tocp'><div class='tth'><img src='lumi/b0_s.png'><div><h1>Contents</h1><p>SAY &amp; SHINE PHONICS · Level {LV} · LISTEN &amp; SPEAK</p></div></div>
{units}<div class='tend'><div>How to Use <span>3</span></div><div>{'A to Z Word List' if BOOKID == '1a' else 'Word List'} <span>{toc['WL']}</span></div><div>Certificate <span>{toc['CERT']}</span></div></div>
<div class='tfoot'><span>제작: 스텔라원장</span><span>2</span></div></section>"""
    B.pages[0] = f"""<section class='page cover'><div class='cv sb'>
<div class='cvt'>SAY &amp; SHINE<br>PHONICS</div><div class='cvs'>{LEVEL.upper()} · {TOZ}</div><div class='cvu'>LISTEN &amp; SPEAK</div><div class='cvtag'>📘 Listening &amp; Speaking</div>
<img class='cvl' style='height:80mm' src='lumi/b0_s.png'>
<div class='cvn'>Name {row([['b', 110]], 18, 120)}</div>
<div class='cvm'>전자칠판 SAY &amp; SHINE PHONICS 수업과 함께 쓰는 교재 · 스텔라에듀랩</div></div></section>"""
    B.pages = [re.sub(r"<div class='clumi [^']*'><div class='cbub'>Say it with me!</div><img src='lumi/b0_s.png'></div>", '', p) for p in B.pages]
    def looksay(p):
        if "<b>Sing &amp; Say</b>" not in p and "<b>Sing & Say</b>" not in p: return p
        p = p.replace("<b>Sing &amp; Say</b>", "<b>Look &amp; Say</b>").replace("<b>Sing & Say</b>", "<b>Look &amp; Say</b>")
        p = p.replace("Sing · Look · Answer", "Look · Read · Answer")
        p = re.sub(r" Song 🎵", " Picture Talk 🖼️", p)
        p = p.replace("🎵 Sing the song. Look at the picture and answer.", "🖼️ Look at the picture. Read and answer.")
        p = p.replace("노래하고, 그림을 보며 질문에 영어로 대답해요.", "그림을 보며 문장을 읽고, 질문에 영어로 대답해요.")
        p = p.replace("노래를 함께 부르고", "문장을 함께 읽고").replace("Let's sing together!", "Let's read together!").replace("📱 노래 듣기", "📱 문장 듣기")
        return p
    B.pages = [looksay(p) for p in B.pages]
    css = open('book.css').read() + CSS2 + tcss; js = open('rows.js').read()
    open(OUTHTML, 'w').write(f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{''.join(B.pages)}<script>{js}</script></body></html>")
    print('pages', len(B.pages), toc)
build92()
