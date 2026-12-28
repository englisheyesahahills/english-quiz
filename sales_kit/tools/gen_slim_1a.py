import sys, os, random
src = open('gen3.py').read().split("args = sys.argv[1:]")[0]
exec(src)
EXTRA_CSS = """
.hp .hero{padding:2mm 7mm}.hp .hero .lumi{height:30mm}.hp .big{font-size:42pt;margin:1mm 0}
.hp .match .clue{padding-top:1.5mm;padding-bottom:1.5mm}
.ynm{margin-top:1mm}.ynm .bh{margin-bottom:2mm}
.ynm .yn{grid-template-columns:repeat(3,1fr)}.ynm .ync{padding:2mm}.ynm .ync img{width:36mm;height:36mm}
.ynm.n2 .yn{grid-template-columns:repeat(2,1fr)}
"""
def yn_cards(ls, rnd):
    ks = ls['letters']; per = 3 if len(ks) == 2 else 2
    pool = []
    for l in D['lessons']:
        if l['type'] == 'lesson': pool += l['words']
    out = {}
    for k in ks:
        own = [w for w in ls['words'] if disp(w).lower().startswith(k)]
        others = [w for w in pool if not disp(w).lower().startswith(k) and w not in out.get(k, [])]
        pick = own[:2] if per == 3 else own[:1]
        need = per - len(pick); oth = rnd.sample(others, need)
        cs = pick + oth; rnd.shuffle(cs); out[k] = cs
    return out

def sb_lesson(B, ls):
    rnd = random.Random(ls['id']); ks, words, lab, col = ctx(ls)
    tmp = gen2.Book(); gen2.lesson(tmp, ls)
    byt = {}
    for p in tmp.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]; byt.setdefault(t, []).append(p)
    body = lambda t: byt[t][0].split('<main>')[1].split('</main>')[0]
    # 1 Hello & Peekaboo
    hb = body('Hello!'); hero = hb.split("<div class='words4'>")[0]
    pb = body('Peekaboo Pictures')
    B.page('1·2', 'Hello! · Peekaboo Pictures', "Today's Mission · Listen · Guess · Match",
           "<div class='hp'>" + hero + pb + "</div>",
           "그림을 가리고 단서 문장만 읽어 주세요. 아이가 'Is it a ___?'로 맞혀 봅니다.", lab)
    cards = yn_cards(ls, rnd)
    for k in ks:
        L = LT[k]; U = k.upper(); c = col[k]; lw = L['words']
        cs = cards[k]
        yn = ''.join(f"<div class='ync'><img src='{img(w)}'><div class='q'>Does it start with <b style='color:{c}'>{snd(k)}</b>?</div><div class='yb'><span>👍 Yes, it does!</span><span>👎 No, it doesn't.</span></div></div>" for w in cs)
        yw = next((w for w in cs if disp(w).lower().startswith(k)), cs[0])
        B.page('3·4', f'Meet the Letter {U}{k}', f'{U} says {snd(k)} · Yes or No?', f"""
<div class='meet big2' style='--c:{c}'><div class='ml'><span>{U}</span><span class='lo'>{k}</span></div>
 <div class='mi'><div class='snd'>{snd(k)} {snd(k)} {disp(lw[0])}!</div>
 <div class='tip'><b>👄 Mouth</b> {L['mouth']}</div><div class='tip'><b>🙌 Action</b> {L['action']}</div></div></div>
<div class='mw2{" many" if len(lw) > 2 else ""}'>{''.join(f"<div><img src='{img(w)}'><b>{disp(w)}</b><span>{snd(k)} {snd(k)} {disp(w)}!</span></div>" for w in lw)}<div class='bn'><img src='{img(BW[k]['word'])}'><b>⭐ {BW[k]['word']}</b><span>Lumi's Bonus Word</span></div></div>
<div class='bsen'><img src='lumi/f1_s.png'><span>{BW[k]['sentence']}</span></div>
<div class='box ynm{" n2" if len(cs) == 2 else ""}'><div class='bh'>👍👎 Yes or No? Listen to the first sound. <span class='kr'>첫소리를 듣고 Yes/No에 동그라미 해요.</span></div>
<div class='yn'>{yn}</div></div>
{talk("What's this letter?", f"It's {U}! {U} says {snd(k)}.")}
""", f"'{U} says {snd(k)}' 를 함께 말하고, 물건을 가리키며 'Does it start with {snd(k)}?' 하고 물어봐 주세요.", lab)
    # Letter Pop, Sing & Say, Spin & Goodbye: same as current book
    tmpB = Book2('sb'); gen3_sb(tmpB, ls)
    for p in tmpB.pages:
        t = p.split("<div class='ttl'><b>")[1].split('</b>')[0]
        if t in ('Letter Pop', 'Sing & Say', "Let's Read", 'Spin & Say · Goodbye'):
            B.pages.append(p.replace(f"<span class='pn'>{tmpB.pages.index(p)+1}</span>", f"<span class='pn'>{len(B.pages)+1}</span>"))

import types
g3 = {}; exec(src, g3); gen3_sb = g3['sb_lesson']

import re
ids = sys.argv[1:] or ['U1L1', 'U4L2']
B = Book2('sb')
for ls in D['lessons']:
    if ls['id'] in ids: sb_lesson(B, ls)
B.pages=[re.sub(r"<div class='clumi [^']*'><div class='cbub'>Say it with me!</div><img src='lumi/b0_s.png'></div>",'',p) for p in B.pages]
css = open('book.css').read() + EXTRA_CSS; js = open('rows.js').read()
open('slim_sample.html', 'w').write(f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{''.join(B.pages)}<script>{js}</script></body></html>")
print('pages', len(B.pages))
