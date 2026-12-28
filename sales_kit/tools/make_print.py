import pymupdf as fitz, base64, os, asyncio, json
from playwright.async_api import async_playwright
MM = 72 / 25.4
SRC = '/home/claude/english-quiz/phonics_lab/books/'
OUT = '/home/claude/print/out/'; os.makedirs(OUT, exist_ok=True)
BL = 3.0  # bleed mm
SHEET = 0.11  # mm per sheet (백색모조 100g 기준, 인쇄소 값으로 바꾸기)
LUMI = base64.b64encode(open('/home/claude/english-quiz/phonics_lab/assets/images/lumi/lumi.png', 'rb').read()).decode()
def ff(p): return base64.b64encode(open(p, 'rb').read()).decode()
LEX8 = ff('/home/claude/book/lexend-latin-800-normal.woff2'); LEX6 = ff('/home/claude/book/lexend-latin-600-normal.woff2')
BOOKS = {
 'stella_phonics_1a_listen_speak': dict(lv='1A', toz='A to Z', kind='LISTEN & SPEAK', bg='#16264a', acc='#f2b134', title='SAY & SHINE PHONICS 1A 학생책'),
 'stella_phonics_1a_read_write':   dict(lv='1A', toz='A to Z', kind='READ & WRITE', bg='#14775a', acc='#f2b134', title='SAY & SHINE PHONICS 1A 워크북'),
 'stella_phonics_1b_listen_speak': dict(lv='1B', toz='B to Z', kind='LISTEN & SPEAK', bg='#16264a', acc='#f2b134', title='SAY & SHINE PHONICS 1B 학생책'),
 'stella_phonics_1b_read_write':   dict(lv='1B', toz='B to Z', kind='READ & WRITE', bg='#14775a', acc='#f2b134', title='SAY & SHINE PHONICS 1B 워크북'),
 'stella_phonics_2a_listen_speak': dict(lv='2A', toz='Short a · e · i', kind='LISTEN & SPEAK', bg='#16264a', acc='#f2b134', title='SAY & SHINE PHONICS 2A 학생책'),
 'stella_phonics_2a_read_write':   dict(lv='2A', toz='Short a · e · i', kind='READ & WRITE', bg='#14775a', acc='#f2b134', title='SAY & SHINE PHONICS 2A 워크북'),
 'stella_phonics_2b_listen_speak': dict(lv='2B', toz='Short o · u', kind='LISTEN & SPEAK', bg='#16264a', acc='#f2b134', title='SAY & SHINE PHONICS 2B 학생책'),
 'stella_phonics_2b_read_write':   dict(lv='2B', toz='Short o · u', kind='READ & WRITE', bg='#14775a', acc='#f2b134', title='SAY & SHINE PHONICS 2B 워크북'),
}
for _n, _t in [(1, 'A–L'), (2, 'M–Z')]:
    BOOKS[f'sayshine_kids_{_n}'] = dict(lv=f'K{_n}', label=f'KIDS {_n}', toz=_t, kind='LISTEN · SAY · TRACE', bg='#16264a', acc='#f2b134', title=f'SAY & SHINE PHONICS KIDS {_n}')
import sys as _s
if len(_s.argv)>1: BOOKS={k:v for k,v in BOOKS.items() if any(a in k for a in _s.argv[1:])}
BLURB = {
 'LISTEN & SPEAK': ("파닉스는 글자를 외우는 시간이 아닙니다.",
   "아이는 질문을 듣고, 문장으로 대답하며, 소리를 자기 말로 만들어 갑니다. 매 레슨 그림 단어, 노래, 다양한 문장 말하기와 Let's Read로 소리에서 문장까지 자연스럽게 이어집니다.",
   ["Meet the Letter · 소리와 단어 만나기", "Sing & Say · 노래로 익히는 문장", "Talk Time · 문장으로 대답하기", "Lumi's Bonus Words · 보너스 단어"]),
 'READ & WRITE': ("소리를 손으로 확인하는 워크북",
   "LISTEN & SPEAK에서 듣고 말한 소리를 읽고, 고르고, 따라 쓰며 한 번 더 확인합니다. 첫소리 찾기, 단어 쓰기, 문장 완성까지 한 레슨씩 차근차근 쌓아 갑니다.",
   ["Trace & Write · 따라 쓰기", "First Letter · 첫소리 찾기", "Read & Match · 읽고 연결하기", "Unit Check · 단원 확인"]),
}
BLURB[('2A', 'LISTEN & SPEAK')] = ("파닉스는 글자를 외우는 시간이 아닙니다.", "아이는 첫소리와 끝소리를 붙여 단어를 읽고, 라임을 듣고, 문장으로 대답합니다. 매 레슨 단어 가족, 노래, Let's Read 이야기로 소리에서 문장까지 이어 갑니다.", ["Meet the Word Family · 단어 가족 만나기", "Word Builder · 단어 만들기", "Rhyme Time · 라임 듣기", "Let's Read · 그림 이야기 읽기"])
BLURB[('2A', 'READ & WRITE')] = ("소리를 손으로 확인하는 워크북", "LISTEN & SPEAK에서 읽은 단어 가족을 따라 쓰고, 첫소리를 채우고, 이야기 문장을 쓰며 한 번 더 확인합니다.", ["Write the Family · 끝소리 묶음 쓰기", "Blend & Write · 첫소리 쓰기", "Missing Vowel · 모음 채우기", "Let's Read · Write · 문장 쓰기"])
BLURB[('2A', 'LISTEN & SPEAK')] = (BLURB[('2A', 'LISTEN & SPEAK')][0], BLURB[('2A', 'LISTEN & SPEAK')][1].replace('노래', '그림 보고 말하기') + ' 쪽마다 QR로 루미 목소리를 들을 수 있어요.', [x.replace('Sing & Say · 노래로 익히는 문장', 'Look & Say · 그림 보고 문장 말하기') for x in BLURB[('2A', 'LISTEN & SPEAK')][2]])
BLURB[('2B', 'LISTEN & SPEAK')] = BLURB[('2A', 'LISTEN & SPEAK')]
BLURB[('2B', 'READ & WRITE')] = BLURB[('2A', 'READ & WRITE')]
BLURB[('1A', 'LISTEN & SPEAK')] = ("파닉스는 글자를 외우는 시간이 아닙니다.", "아이는 질문을 듣고, 문장으로 대답하며, 소리를 자기 말로 만들어 갑니다. 매 레슨 그림 단어, 첫소리 듣기, 그림 보고 말하기와 다양한 문장 말하기로 소리에서 문장까지 자연스럽게 이어집니다. 쪽마다 QR로 루미 목소리를 들을 수 있어요.", ["Meet the Letter · 소리와 단어 만나기", "Look & Say · 그림 보고 문장 말하기", "Talk Time · 문장으로 대답하기", "📱 QR · 집에서 소리 듣기"])
BLURB[('1B', 'LISTEN & SPEAK')] = BLURB[('1A', 'LISTEN & SPEAK')]
SERIES_K = [('K1', 'A–L'), ('K2', 'M–Z')]
BLURB['LISTEN · SAY · TRACE'] = ("한 번에 한 글자, 소리부터 즐겁게.", "유치부 아이가 주 2회 짧은 수업(두 달 16번)에서 한 글자씩 소리·입 모양·동작으로 만나고, 그림 단어를 말하며, 크레용으로 따라 그립니다. 큰 그림과 짧은 문장, QR 소리 듣기로 집에서도 이어집니다.", ["Meet the Letter · 소리·동작·단어", "Listen & Find · 첫소리 듣고 찾기", "Look & Say · 그림 보고 말하기", "Trace · 크레용으로 따라 그리기"])
SERIES = [('1A', 'A to Z'), ('1B', 'Consonants'), ('2A', 'Short a·e·i'), ('2B', 'Short o·u'), ('3A', 'Long Vowels'), ('3B', 'Blends')]

def interior(name):
    src = fitz.open(SRC + name + '.pdf')
    out = fitz.open()
    W, H = (210 + 2 * BL) * MM, (297 + 2 * BL) * MM
    b = BL * MM; s = 0.6 * MM; pw, ph = 210 * MM, 297 * MM
    pages = list(range(1, len(src)))  # 표지(1쪽) 제외
    meta = BOOKS[name]
    tp = out.new_page(width=W, height=H)  # 속표지 (1쪽, 오른쪽 면) → 2쪽부터 원래 쪽번호와 맞음
    tp.insert_font(fontname='kr', fontfile='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', fontbuffer=None)
    def ctext(y, t, size, color=(0.09,0.15,0.29)):
        w = fitz.get_text_length(t, fontname='helv', fontsize=size)
        tp.insert_textbox(fitz.Rect(0, y, W, y + size * 2), t, fontsize=size, fontname='kr', align=1, color=color)
    ctext(H * 0.40, 'SAY & SHINE PHONICS', 30)
    ctext(H * 0.40 + 46, f"{meta.get('label', 'LEVEL ' + meta['lv'])} · {meta['toz']} · {meta['kind']}", 13, (0.85, 0.55, 0.1))
    ctext(H * 0.88, '제작: 스텔라원장', 10, (0.4, 0.45, 0.55))
    for i in pages:
        p = out.new_page(width=W, height=H)
        p.show_pdf_page(fitz.Rect(b, b, b + pw, b + ph), src, i)
        # 재단 여백: 가장자리 0.6mm를 바깥으로 늘려 채움
        strips = [((0, 0, pw, s), (b, 0, b + pw, b)), ((0, ph - s, pw, ph), (b, b + ph, b + pw, H)),
                  ((0, 0, s, ph), (0, b, b, b + ph)), ((pw - s, 0, pw, ph), (b + pw, b, W, b + ph)),
                  ((0, 0, s, s), (0, 0, b, b)), ((pw - s, 0, pw, s), (b + pw, 0, W, b)),
                  ((0, ph - s, s, ph), (0, b + ph, b, H)), ((pw - s, ph - s, pw, ph), (b + pw, b + ph, W, H))]
        for clip, dst in strips:
            p.show_pdf_page(fitz.Rect(*dst), src, i, clip=fitz.Rect(*clip), keep_proportion=False)
    while len(out) % 4: out.new_page(width=W, height=H)
    out.set_metadata({'title': meta['title'] + ' 본문 (인쇄용)', 'author': '스텔라원장'})
    fn = OUT + f"{meta['title'].replace(' ', '_')}_본문_A4_재단3mm.pdf"
    out.save(fn, garbage=3, deflate=True)
    return fn, len(out)

def cover_html(name, spine):
    m = BOOKS[name]; bl = BLURB.get((m['lv'], m['kind']), BLURB[m['kind']])
    W = 210 * 2 + spine + 2 * BL; H = 297 + 2 * BL
    ser = ''.join(f'<div class="s{" on" if lv == m["lv"] else ""}"><b>{lv}</b><span>{t}</span></div>' for lv, t in (SERIES_K if m['lv'].startswith('K') else SERIES))
    feats = ''.join(f'<li>{x}</li>' for x in bl[2])
    sp = f'<div class="spine"><div class="st"><b>SAY &amp; SHINE PHONICS</b>&nbsp;&nbsp;{m["lv"]}&nbsp;·&nbsp;{m["kind"]}</div></div>' if spine >= 5 else ''
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Lex;font-weight:800;src:url(data:font/woff2;base64,{LEX8})}}@font-face{{font-family:Lex;font-weight:600;src:url(data:font/woff2;base64,{LEX6})}}
@page{{size:{W}mm {H}mm;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:{W}mm;height:{H}mm;background:{m['bg']};color:#fff;font-family:"Noto Sans CJK KR",sans-serif;position:relative;overflow:hidden}}
.back{{position:absolute;left:{BL}mm;top:{BL}mm;width:210mm;height:297mm;padding:22mm 20mm 18mm}}
.logo{{font-family:Lex;font-weight:800;font-size:26pt;letter-spacing:.5mm}}
.sub{{font-family:Lex;font-weight:600;font-size:12pt;color:{m['acc']};margin-top:2mm}}
h2{{font-size:19pt;font-weight:900;margin-top:16mm;line-height:1.35}}
p{{font-size:11.5pt;line-height:1.8;margin-top:6mm;color:#e9eefb;width:165mm}}
ul{{list-style:none;margin-top:9mm;display:grid;gap:3mm}}li{{font-size:11.5pt;font-weight:700;padding-left:7mm;position:relative}}
li:before{{content:"";position:absolute;left:0;top:2.2mm;width:3mm;height:3mm;border-radius:50%;background:{m['acc']}}}
.series{{position:absolute;left:20mm;right:20mm;bottom:40mm;display:flex;gap:2.5mm}}
.s{{flex:1;border:.4mm solid rgba(255,255,255,.35);border-radius:3mm;padding:2.5mm 1mm;text-align:center}}
.s b{{display:block;font-family:Lex;font-weight:800;font-size:14pt}}.s span{{font-family:Lex;font-weight:600;font-size:7pt;opacity:.85}}
.s.on{{background:{m['acc']};border-color:{m['acc']};color:#16264a}}
.lab{{position:absolute;left:20mm;bottom:56mm;font-family:Lex;font-weight:600;font-size:9pt;opacity:.8;letter-spacing:.4mm}}
.maker{{position:absolute;left:20mm;bottom:18mm;font-size:10pt;opacity:.9}}
.lumi{{position:absolute;right:18mm;bottom:62mm;width:46mm}}
.spine{{position:absolute;left:{BL + 210}mm;top:0;width:{spine}mm;height:{H}mm;background:rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center}}
.st{{transform:rotate(90deg);white-space:nowrap;font-family:Lex;font-weight:600;font-size:{min(11, spine * 1.45):.1f}pt;letter-spacing:.3mm}}.st b{{font-weight:800}}
</style></head><body>
<div class="back"><div class="logo">SAY &amp; SHINE PHONICS</div><div class="sub">{m.get('label', 'LEVEL ' + m['lv'])} · {m['toz']} · {m['kind']}</div>
<h2>{bl[0]}</h2><p>{bl[1]}</p><ul>{feats}</ul>
<img class="lumi" src="data:image/png;base64,{LUMI}">
<div class="lab">SERIES</div><div class="series">{ser}</div>
<div class="maker">제작: 스텔라원장</div></div>{sp}</body></html>''', W, H

async def covers(specs):
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await br.new_page()
        res = []
        for name, spine in specs:
            html, W, H = cover_html(name, spine)
            await pg.set_content(html); await pg.wait_for_timeout(300)
            tmp = f'/tmp/cov_{name}.pdf'
            await pg.pdf(path=tmp, width=f'{W}mm', height=f'{H}mm', print_background=True)
            c0 = fitz.open(tmp); d = fitz.open(); page = d.new_page(width=W * MM, height=H * MM)
            page.show_pdf_page(page.rect, c0, 0, keep_proportion=False)
            src = fitz.open(SRC + name + '.pdf')
            x0 = (BL + 210 + spine) * MM
            page.show_pdf_page(fitz.Rect(x0, BL * MM, x0 + 210 * MM, (BL + 297) * MM), src, 0)
            m = BOOKS[name]
            d.set_metadata({'title': m['title'] + ' 표지 (인쇄용)', 'author': '스텔라원장'})
            fn = OUT + f"{m['title'].replace(' ', '_')}_표지_책등{spine:.1f}mm.pdf"
            d.save(fn, garbage=3, deflate=True); res.append(fn)
        await br.close()
        return res

if __name__ == '__main__':
    info = {}
    for n in BOOKS:
        fn, cnt = interior(n); spine = round(cnt / 2 * SHEET, 1)
        info[n] = (fn, cnt, spine); print(n, cnt, 'pages, spine', spine)
    cv = asyncio.run(covers([(n, info[n][2]) for n in BOOKS]))
    json.dump({n: dict(interior=info[n][0], pages=info[n][1], spine=info[n][2], cover=c) for n, c in zip(BOOKS, cv)}, open(OUT + 'info.json', 'w'), ensure_ascii=False, indent=1)
    print(cv)
