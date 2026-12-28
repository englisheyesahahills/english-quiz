import os, sys, re
BK = sys.argv[1]
_src = open(f'gen_{BK}.py').read().split("def build_book(kind):")[0]
exec(_src)
gen2.filler = lambda *a, **k: None
LV = BK.upper()
QCSS = """
.hp .hero{position:relative;padding:2mm 7mm}.hp .hero .lumi{height:30mm}.hp .big{font-size:42pt;margin:1mm 0}
.hp .match .clue{padding-top:1.5mm;padding-bottom:1.5mm}
.qrb{position:absolute;right:5mm;top:50%;transform:translateY(-50%);background:#fff;border-radius:3mm;padding:1.5mm 1.5mm .8mm;text-align:center;width:25mm}
.qrb img{width:22mm;height:22mm;display:block;margin:auto}.qrb span,.qrm span,.qrs span{display:block;font:700 7pt Lexend;color:#16264a;line-height:1.15;margin-top:.6mm}
.qrfl{float:right;width:24mm;text-align:center;background:#fff;border:.4mm solid #e8dcc0;border-radius:3mm;padding:1mm;margin:0 0 2mm 3mm}.qrfl img{width:20mm;height:20mm;display:block;margin:auto}.qrfl span{display:block;font:700 7pt Lexend;color:#16264a}
.fhero{position:relative}.fhero.hasqr{padding-right:30mm}.qrm{position:absolute;right:3mm;top:3mm;width:24mm;text-align:center;background:#fff;border-radius:3mm;padding:1mm}
.qrm img{width:21mm;height:21mm;display:block;margin:auto}
.qrs{width:22mm;background:#fff;text-align:center;border:.4mm solid #e8dcc0;border-radius:3mm;padding:.6mm}.qrs img,.clumi .qrs img{width:16mm;height:16mm;display:block;margin:auto}
.rvs{display:flex;align-items:center;gap:4mm;background:#16264a;color:#fbf5e6;border-radius:4mm;padding:1mm 6mm;margin-bottom:1mm}.rvs b{font:800 10pt Lexend;color:#e7b23c}.rvs span{font:800 13pt Lexend}
.tocp .t_row{padding:.45mm 4mm}.tocp .t_unit{margin-bottom:1.8mm}
.cpy{margin-top:auto;font:500 10pt 'Noto Sans KR',sans-serif;color:#16264a;line-height:1.9;border-top:.6mm solid #16264a;padding-top:5mm}.cpy h2{font:800 15pt Lexend;margin:0 0 3mm}.cpy .c2{font-size:8.5pt;color:#6b7390;margin-top:3mm;line-height:1.6}.cpage{display:flex;flex-direction:column;height:100%}
"""
def ttl(p): return p.split("<div class='ttl'><b>")[1].split('</b>')[0] if "<div class='ttl'><b>" in p else ''
def main(p): return p.split('<main>')[1].split('</main>')[0]
def set_main(p, m): return p.split('<main>')[0] + '<main>' + m + '</main>' + p.split('</main>')[1]
def block(h, mark):
    i = h.find(mark)
    if i < 0: return ''
    d = 0; j = i
    for m in re.finditer(r'<div\b|</div>', h[i:]):
        d += 1 if m.group(0).startswith('<div') else -1
        if d == 0: return h[i:i + m.end()]
    return h[i:]
def qrimg(n): return f"qr{BK}/{n}.png"
QRK = set(f[:-4] for f in os.listdir(f'qr{BK}'))

def post_lesson(pages, ls):
    k = ls['id'].lower(); out = []
    i = 0
    while i < len(pages):
        p = pages[i]; t = ttl(p)
        if t == 'Hello!' and i + 1 < len(pages) and ttl(pages[i + 1]) != 'Peekaboo Pictures':
            nx = pages[i + 1]
            if k in QRK:
                nx = set_main(nx, f"<div class='qrfl'><img src='{qrimg(k)}'><span>📱 단어 소리 듣기</span></div>" + main(nx))
            out.append(nx); i += 2; continue
        if t == 'Hello!' and i + 1 < len(pages) and ttl(pages[i + 1]) == 'Peekaboo Pictures':
            hero = block(main(p), "<div class='hero'>")
            if k in QRK:
                hero = hero.replace("<div class='hero'>", f"<div class='hero'><div class='qrb'><img src='{qrimg(k)}'><span>📱 단어 소리<br>듣기</span></div>", 1)
            nx = pages[i + 1]; t2 = ttl(nx)
            nx = set_main(nx, "<div class='hp'>" + hero + main(nx) + "</div>")
            nx = nx.replace(f"<div class='ttl'><b>{t2}</b>", f"<div class='ttl'><b>Hello! · {t2}</b>", 1)
            nx = re.sub(r"<div class='stepb'>(\d+)</div>", lambda m: f"<div class='stepb'>1·{m.group(1)}</div>", nx, count=1)
            out.append(nx); i += 2; continue
        m = re.match(r'Meet the -(\w+) Family', t)
        if m:
            fam = next((x for x in ls['letters'] if LT.get(x, {}).get('rime') == m.group(1)), None)
            if fam and f'{k}-{fam}' in QRK:
                p = p.replace("<div class='fhero'", f"<div class='fhero hasqr'", 1)
                p = re.sub(r"(<div class='fhero hasqr'[^>]*>)", lambda mm: mm.group(1) + f"<div class='qrm'><img src='{qrimg(k + '-' + fam)}'><span>📱 -{m.group(1)} 단어 듣기</span></div>", p, count=1)
            p = re.sub(r"<div class='clumi [^']*'><div class='cbub'>Say it with me!</div><img src='lumi/b0_s.png'></div>", '', p)
        if t in ('Sing & Say', "Sing & Let's Read", 'Sing &amp; Say', "Sing &amp; Let's Read"):
            p = p.replace("<b>Sing & Say</b>", "<b>Look &amp; Say</b>").replace("<b>Sing &amp; Say</b>", "<b>Look &amp; Say</b>")
            p = p.replace("<b>Sing & Let's Read</b>", "<b>Look &amp; Read</b>").replace("<b>Sing &amp; Let's Read</b>", "<b>Look &amp; Read</b>")
            p = p.replace('Sing the song · Answer the question', 'Look · Read · Answer').replace('Sing · Read · Say', 'Look · Read · Say')
            p = p.replace('🎵 Sing. Answer the question.', '🖼️ Look and read. Answer the question.').replace('노래하고 그림을 보며 질문에 대답해요.', '그림을 보며 문장을 읽고 질문에 대답해요.')
            p = re.sub(r" Song</div>", " Picture Talk</div>", p).replace(' Chant</div>', ' Picture Talk</div>')
            p = p.replace('노래를 함께 부르고', '문장을 함께 읽고').replace("Let's sing together!", "Let's read together!")
            if f'{k}-song' in QRK:
                q = f"<div class='qrs'><img src='{qrimg(k + '-song')}'><span>📱 문장 듣기</span></div>"
                if "<div class='clumi sm'>" in p:
                    p = re.sub(r"(<div class='clumi sm'><div class='cbub'>[^<]*</div>)<img src='lumi/[^']*'></div>", lambda mm: mm.group(1) + q + "</div>", p, count=1)
                else:
                    p = set_main(p, f"<div class='qrfl'><img src='{qrimg(k + '-song')}'><span>📱 문장 듣기</span></div>" + main(p))
        out.append(p); i += 1
    return out

def post_review(pages, ls):
    out = []; strip = None
    ks = ls['letters']
    for p in pages:
        t = ttl(p)
        if ls['id'] == 'WRAP' and BK == '2a' and t == 'Bingo!': continue
        if t == 'Hello! Review Time':
            strip = f"<div class='rvs'><b>UNIT {ls['unit']} · REVIEW</b><span>{' '.join('-' + rime(x) for x in ks if rime(x))}</span></div>"; continue
        if strip and t == 'Family Sort':
            p = set_main(p, strip + main(p)); strip = None
        out.append(p)
    return out

def build():
    B = Book2('sb'); B.pages += ['__COVER__', '__TOC__']
    how = HOWTO['sb'].replace('Sing &amp; Say', 'Look &amp; Say').replace('Sing & Say', 'Look & Say').replace('노래하고', '그림 보며 문장 읽고').replace('노래', '문장')
    how += "<p>📱 <b>QR 코드</b>: 차시 첫 쪽, 단어 가족 쪽, Look &amp; Say 쪽의 QR을 찍으면 그 쪽의 단어와 문장을 루미 목소리로 들을 수 있어요.</p>"
    B.page('', 'How to Use This Book', '교재 사용법', f"<div class='howto'>{how}</div>", "아이와 함께 오늘 배울 쪽을 펼치고 차시 이름을 찾아 보세요.", f'{LEVEL} · {TOZ}')
    toc = {}
    for ls in D['lessons']:
        n0 = len(B.pages); toc[ls['id']] = n0 + 1
        if BK == '2b' and ls['letters'] == ['aeiou']: sb_five(B, ls)
        elif BK == '2b' and ls['type'] == 'review' and not rime(ls['letters'][0]): sb_review3(B, ls)
        elif ls['type'] == 'review': sb_review(B, ls)
        elif ls.get('pairs'): sb_pairs(B, ls)
        else: sb_lesson(B, ls)
        seg = B.pages[n0:]
        seg = post_review(seg, ls) if ls['type'] == 'review' else post_lesson(seg, ls)
        B.pages = B.pages[:n0] + seg
    B.pages.append(f"""<section class='page sb'><div class='cpage'><div style='flex:1'></div><div class='cpy'>
<h2>SAY &amp; SHINE PHONICS {LV} · LISTEN &amp; SPEAK</h2>
초판 1쇄 발행 2027년 1월 18일<br>지은이 김희정<br>펴낸이 김희정<br>펴낸곳 스텔라에듀랩<br>
출판등록 제2026-000029호 (2026년 12월 11일)<br>주소 부산광역시 사하구 괴정로 166, 302동 201·202호 (괴정동, 힐스테이트 사하역)<br>이메일 sodcowhrqkf1@naver.com
<div class='c2'>© 2026 스텔라에듀랩. 이 책의 내용·그림·캐릭터(루미)를 허락 없이 복제하거나 옮겨 쓸 수 없습니다.<br>잘못된 책은 구입하신 곳에서 바꾸어 드립니다.</div></div></div></section>""")
    # renumber page numbers
    for i, p in enumerate(B.pages):
        B.pages[i] = re.sub(r"<span class='pn'>\d+</span>", f"<span class='pn'>{i + 1}</span>", p)
    g = {}; exec(open('gen_toc.py').read().split("pg=f")[0], g)
    UC = g['UC']; tcss = g['css'].replace(open('book.css').read(), ''); units = ''
    for u in sorted(set(x['unit'] for x in D['lessons'])):
        L = [x for x in D['lessons'] if x['unit'] == u]
        if not L: continue
        rows = ''
        for l in L:
            if l['type'] == 'lesson':
                rows += f"<div class='t_row'><div class='t_ln'>L{l['lesson']}</div><div class='t_tiles'><span class='t_lt' style='font-size:13pt'>{l['title']}</span></div><div class='t_pics'>{''.join(f'<img src={img(w)}>' for w in l['words'][:4])}</div><div class='t_wd'>{', '.join(disp(w) for w in l['words'][:4])}</div><div class='t_pg'>{toc[l['id']]}</div></div>"
            else:
                rows += f"<div class='t_row t_rv'><div class='t_ln'>★</div><div class='t_tiles'><span class='t_rvb'>Review</span></div><div class='t_wd'>{l['title'].replace('Review ', '')}</div><div class='t_pg'>{toc[l['id']]}</div></div>"
        units += f"<div class='t_unit' style='--c:{UC[(u-1) % 4]}'><div class='t_uh'><b>{'UNIT ' + str(u) if u <= 4 else 'WRAP-UP'}</b><span>{TOZ}</span></div>{rows}</div>"
    B.pages[1] = f"""<section class='page tocp'><div class='tth'><img src='lumi/b0_s.png'><div><h1>Contents</h1><p>SAY &amp; SHINE PHONICS · Level {LV} · LISTEN &amp; SPEAK</p></div></div>
{units}<div class='tend'><div>How to Use <span>3</span></div><div>Copyright <span>{len(B.pages)}</span></div></div>
<div class='tfoot'><span>제작: 스텔라원장</span><span>2</span></div></section>"""
    B.pages[0] = f"""<section class='page cover'><div class='cv sb'>
<div class='cvt'>SAY &amp; SHINE<br>PHONICS</div><div class='cvs'>{LEVEL.upper()} · {TOZ}</div><div class='cvu'>LISTEN &amp; SPEAK</div><div class='cvtag'>📘 Listening &amp; Speaking</div>
<img class='cvl' style='height:80mm' src='lumi/b0_s.png'>
<div class='cvn'>Name {row([['b', 110]], 18, 120)}</div>
<div class='cvm'>전자칠판 SAY &amp; SHINE PHONICS 수업과 함께 쓰는 교재 · 스텔라에듀랩</div></div></section>"""
    css = open('book.css').read() + EXTRA + QCSS + tcss; js = open('rows.js').read()
    open(f'sb92_{BK}.html', 'w').write(f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{''.join(B.pages)}<script>{js}</script></body></html>")
    print(BK, 'pages', len(B.pages), toc)
build()
