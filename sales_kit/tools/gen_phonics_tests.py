#!/usr/bin/env python3
"""SAY & SHINE PHONICS 1A/1B  - Shine Check (unit review tests) + Shine Star Test (book final).
Builds: spec json, student/teacher HTML (-> PDF via render.py), OMR question banks, listening page data."""
import json, random, os, re, base64, io
from PIL import Image
import qrcode

REPO = '/home/claude/english-quiz'
OUT = '/home/claude/tests/out'
IMG = '/home/claude/tests/img'
os.makedirs(OUT, exist_ok=True); os.makedirs(IMG, exist_ok=True)
SITE = 'https://englisheyesahahills.github.io/english-quiz/'

CONF = {  # letter look-alikes / sound-alikes for distractors
 'b':'dp','d':'bp','p':'qb','q':'pg','m':'nw','n':'mh','u':'nv','w':'mv','i':'lj','l':'it','j':'ig','h':'nk',
 'g':'qj','a':'eo','e':'ac','c':'eo','o':'ca','f':'tv','t':'fl','k':'hx','r':'nv','s':'zc','v':'wf','x':'ky','y':'vj','z':'sx'}
PARTS = {
 'A': ('소리 듣기', 'Listen and circle.', '소리를 듣고 알맞은 글자에 ○ 하세요.'),
 'B': ('단어 듣기', 'Listen and circle.', '단어를 듣고 알맞은 그림에 ○ 하세요.'),
 'C': ('첫소리', 'Look and circle.', '그림의 첫소리 글자에 ○ 하세요.'),
 'D1A': ('대·소문자', 'Find the match.', '대문자와 짝이 되는 소문자에 ○ 하세요.'),
 'D1B': ('단어 읽기', 'Read and circle.', '그림에 알맞은 단어에 ○ 하세요.'),
}

def disp(w): return w.replace('_', '-')

def load(book):
    return json.load(open(f'{REPO}/phonics_lab/data/qv{book}.json'))

def pick(rng, pool, n, avoid=()):
    fresh = [p for p in pool if p not in avoid]
    if len(fresh) < n: fresh = fresh + [p for p in pool if p in avoid]
    out = []
    while len(out) < n:
        b = fresh[:]; rng.shuffle(b)
        out += b
    return out[:n]

def letter_distr(rng, ans, pool, wide=False):
    c = [x for x in CONF.get(ans, '') if x != ans and (wide or x in pool)]
    rest = [x for x in pool if x != ans and x not in c]
    rng.shuffle(c); rng.shuffle(rest)
    d = (c[:1] + rest + c[1:])[:2]
    if len(d) < 2:
        extra = [x for x in 'abcdefghijklmnopqrstuvwxyz' if x != ans and x not in d]; rng.shuffle(extra); d += extra[:2-len(d)]
    return d

def word_distr(rng, ans, pool):
    same = [w for w in pool if w != ans and w[0] == ans[0]]
    other = [w for w in pool if w[0] != ans[0]]
    rng.shuffle(same); rng.shuffle(other)
    d = (same[:1] + other)[:2]
    return d

def build_test(book, tid, kind, unit, letters, words, counts, lettermap):
    rng = random.Random(f'sayshine-{tid}')
    total = sum(counts.values())
    pos = ([1, 2, 3] * total)[:total]; rng.shuffle(pos)
    # avoid 3+ same answers in a row
    for _ in range(200):
        bad = [i for i in range(2, total) if pos[i] == pos[i-1] == pos[i-2]]
        if not bad: break
        i = bad[0]; j = rng.randrange(total); pos[i], pos[j] = pos[j], pos[i]
    qs = []; no = 0
    def place(ans, distr):
        nonlocal no
        p = pos[no]; ch = distr[:]; ch.insert(p-1, ans); return ch, p
    usedw = set(); cused = set()
    # A: sound -> letter
    for l in pick(rng, letters, counts['A']):
        ch, p = place(l, letter_distr(rng, l, letters))
        no += 1
        qs.append(dict(no=no, part='A', audio=f'{l}_{l}_{l}_{l}_{l}_{l}.mp3', say=f'/{l}/ 소리', choices=[{'t': c} for c in ch], answer=p,
                       exp=f'/{l}/ 소리는 {l}예요. ({", ".join(disp(w) for w in lettermap[l][:2])})'))
    # B: word -> picture
    for w in pick(rng, words, counts['B']):
        usedw.add(w); ch, p = place(w, word_distr(rng, w, words)); no += 1
        qs.append(dict(no=no, part='B', audio=f'{w}.mp3', say=disp(w), choices=[{'img': c, 'name': disp(c)} for c in ch], answer=p,
                       exp=f'들려준 단어는 {disp(w)}예요.'))
    # C: picture -> first letter
    cw = [w for w in words if w[0] in letters and w not in ('mix', 'tux', 'neck', 'gray', 'zero')]
    for w in pick(rng, cw, counts['C'], avoid=usedw):
        usedw.add(w); cused.add(w); l = w[0]; ch, p = place(l, letter_distr(rng, l, letters)); no += 1
        qs.append(dict(no=no, part='C', img=w, name=disp(w), choices=[{'t': c} for c in ch], answer=p,
                       exp=f'{disp(w)}은(는) {l} 소리로 시작해요.'))
    # D
    if book == '1a':
        for l in pick(rng, letters, counts['D']):
            ch, p = place(l, letter_distr(rng, l, letters, wide=True)); no += 1
            qs.append(dict(no=no, part='D1A', big=l.upper(), choices=[{'t': c} for c in ch], answer=p,
                           exp=f'대문자 {l.upper()}의 소문자는 {l}예요.'))
    else:
        dp = [x for x in words if x not in ('neck', 'zero') and x not in cused]
        dw = pick(rng, [x for x in dp if x not in usedw], min(counts['D'], len([x for x in dp if x not in usedw])))
        dw += pick(rng, [x for x in dp if x not in dw], counts['D'] - len(dw)) if counts['D'] > len(dw) else []
        for w in dw:
            ch, p = place(w, word_distr(rng, w, words)); no += 1
            qs.append(dict(no=no, part='D1B', img=w, name=disp(w), choices=[{'w': disp(c)} for c in ch], answer=p,
                           exp=f'그림은 {disp(w)}예요. ({"-".join(disp(w))})'))
    for q in qs:
        q['type'] = PARTS[q['part']][0]
    return qs

def build_all():
    tests = []
    for book in ('1a', '1b'):
        d = load(book); lm = {k: v['words'] for k, v in d['letters'].items()}
        reviews = [l for l in d['lessons'] if l['type'] == 'review' and l['id'] != 'WRAP']
        for r in reviews:
            tid = f'{book}_u{r["unit"]}'
            qs = build_test(book, tid, 'check', r['unit'], r['letters'], r['words'], dict(A=5, B=5, C=5, D=5), lm)
            tests.append(dict(id=tid, book=book.upper(), kind='check', unit=r['unit'],
                              exam=f'SS_Phonics{book.upper()}_ShineCheck_U{r["unit"]}',
                              title=f'Shine Check · Unit {r["unit"]}', sub=r['title'],
                              letters=r['letters'], questions=qs))
        allw = [w for l in d['lessons'] if l['type'] == 'lesson' for w in l['words']]
        alll = [l for l in d['letters'].keys() if any(l in x['letters'] for x in d['lessons'] if x['type'] == 'lesson')]
        tid = f'{book}_star'
        qs = build_test(book, tid, 'star', 0, alll, allw, dict(A=6, B=8, C=8, D=8), lm)
        tests.append(dict(id=tid, book=book.upper(), kind='star', unit=0,
                          exam=f'SS_Phonics{book.upper()}_StarTest',
                          title='SHINE STAR TEST', sub=('A to Z' if book == '1a' else 'Consonants B to Z'),
                          letters=alll, questions=qs))
    return tests

# ---------------- images ----------------
def img_uri(w):
    p = f'{IMG}/{w}.jpg'
    if not os.path.exists(p):
        im = Image.open(f'{REPO}/vocab_media/img/{w}.png').convert('RGB').resize((300, 300), Image.LANCZOS)
        im.save(p, quality=86)
    return 'data:image/jpeg;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def qr_uri(url):
    q = qrcode.QRCode(border=1, box_size=6); q.add_data(url); q.make(fit=True)
    b = io.BytesIO(); q.make_image().save(b, format='PNG')
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

CIRC = '①②③④'
SPK = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'

CSS = open('/home/claude/tests/test.css').read() if os.path.exists('/home/claude/tests/test.css') else ''

def opt_html(c, i):
    if 'img' in c: inner = f'<img src="{img_uri(c["img"])}">'; cls = 'pic'
    elif 'w' in c: inner = f'<span>{c["w"]}</span>'; cls = 'word'
    else: inner = f'<span>{c["t"]}</span>'; cls = 'let'
    return f'<div class="opt {cls}"><div class="ob">{inner}</div><div class="ol">{CIRC[i]}</div></div>'

def q_html(q):
    if q['part'] in ('A', 'B'): stim = f'<div class="stim spk">{SPK}</div>'
    elif q['part'] == 'D1A': stim = f'<div class="stim big">{q["big"]}</div>'
    else: stim = f'<div class="stim pic"><img src="{img_uri(q["img"])}"></div>'
    wide = ' wide' if q['part'] == 'B' else ''
    return (f'<div class="q{wide} p{q["part"]}"><div class="qn">{q["no"]}</div>{stim}'
            f'<div class="opts">{"".join(opt_html(c, i) for i, c in enumerate(q["choices"]))}</div></div>')

def head_html(t, n):
    star = t['kind'] == 'star'
    badge = '★ BOOK TEST' if star else f'UNIT {t["unit"]} REVIEW'
    return f'''<header class="hd {'star' if star else ''}">
  <div class="brand">SAY &amp; SHINE PHONICS <b>{t["book"]}</b></div>
  <div class="ttl"><span class="badge">{badge}</span><h1>{t["title"]}</h1><div class="sub">{t["sub"]}</div></div>
  <div class="info"><div>Name <i></i></div><div>Date <i></i></div><div class="sc">Score <i></i><em>/ {n}</em></div></div>
  <div class="hqr"><img src="{qr_uri(SITE + 'phonics_lab/tests/listen.html?t=' + t['id'] + '&m=s')}"><span>🎧 듣기</span></div>
</header>'''

def student_html(t):
    qs = t['questions']; n = len(qs)
    body = [head_html(t, n)]
    for part in ['A', 'B', 'C', 'D1A' if t['book'] == '1A' else 'D1B']:
        pq = [q for q in qs if q['part'] == part]
        lab = part[0]; _, en, ko = PARTS[part]
        body.append(f'<section class="part"><div class="ph"><span class="pl">{lab}</span><b>{en}</b><span class="ko">{ko}</span>'
                    f'{"<span class=lis>🎧 듣기</span>" if part in ("A","B") else ""}</div>'
                    f'<div class="grid">{"".join(q_html(q) for q in pq)}</div></section>')
    foot = ''
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-ready>{"".join(body)}{foot}</body></html>'

def teacher_html(t):
    qs = t['questions']; n = len(qs)
    omr = SITE + 'stella_omr_v2.html?exam=' + t['exam']
    lis = SITE + 'phonics_lab/tests/listen.html?t=' + t['id']
    rows = []
    for q in qs:
        c = q['choices'][q['answer']-1]
        cont = c.get('t') or c.get('name') or c.get('w')
        prompt = q.get('say') or q.get('name') or q.get('big') or ''
        rows.append(f'<tr><td>{q["no"]}</td><td>{q["type"]}</td><td class="pr">{prompt}</td><td class="an">{CIRC[q["answer"]-1]}</td><td>{cont}</td></tr>')
    half = (len(rows)+1)//2
    tbl = lambda rs: f'<table><tr><th>번호</th><th>유형</th><th>문제</th><th>정답</th><th>답</th></tr>{"".join(rs)}</table>'
    key = ','.join(str(q['answer']) for q in qs)
    script = ''.join(f'<li><b>{q["no"]}.</b> {q["say"]}</li>' for q in qs if q['part'] in ('A', 'B'))
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body data-ready class="tch">
<header class="hd t"><div class="brand">SAY &amp; SHINE PHONICS <b>{t["book"]}</b> · 정답·듣기 대본 (지도용)</div>
<div class="ttl"><h1>{t["title"]}</h1><div class="sub">{t["sub"]} · {n}문항 · 3지선다</div></div></header>
<div class="tgrid"><div>{tbl(rows[:half])}</div><div>{tbl(rows[half:])}</div></div>
<div class="keyline">정답키: <code>{key}</code></div>
<div class="two">
 <div class="box"><h3>🎧 듣기 대본 (A·B)</h3><p>문항마다 두 번 들려주세요. 듣기 페이지(QR)에서 번호를 누르면 원어민 음성이 두 번 나와요.</p><ol class="scr">{script}</ol></div>
 <div><div class="box qrs"><div><img src="{qr_uri(lis)}"><b>듣기 페이지</b></div><div><img src="{qr_uri(omr)}"><b>OMR 입력</b></div></div>
 <div class="box"><h3>📝 OMR 입력</h3><ol><li>OMR 입력 QR을 엽니다.</li><li>학생 이름·반을 넣고, 학생이 ○ 한 번호를 그대로 누릅니다.</li><li>제출하면 자동 채점되고 유형별 결과가 리포트에 쌓입니다.</li></ol><p class="small">시험명: {t["exam"]}</p></div></div>
</div>
</body></html>'''

def qbank(t):
    qs = []
    for q in t['questions']:
        names = [c.get('t') or c.get('name') or c.get('w') for c in q['choices']]
        if q['part'] == 'A': text, ctx = '소리를 듣고 알맞은 글자를 고르세요.', f'[듣기] {q["say"]}'
        elif q['part'] == 'B': text, ctx = '단어를 듣고 알맞은 그림을 고르세요.', f'[듣기] {q["say"]}'
        elif q['part'] == 'C': text, ctx = '그림의 첫소리 글자를 고르세요.', f'[그림] {q["name"]}'
        elif q['part'] == 'D1A': text, ctx = '대문자와 짝이 되는 소문자를 고르세요.', q['big']
        else: text, ctx = '그림에 알맞은 단어를 고르세요.', f'[그림] {q["name"]}'
        qs.append(dict(no=q['no'], unit=q['type'], q=text, context=ctx, choices=names, answer=q['answer'], exp=q['exp']))
    return dict(examName=t['exam'], title=f'SAY & SHINE PHONICS {t["book"]} · {t["title"]}' + (f' ({t["sub"]})' if t['kind']=='star' else ''),
                totalQuestions=len(qs), numChoices=3, answerKey=[q['answer'] for q in qs], questions=qs)

if __name__ == '__main__':
    tests = build_all()
    json.dump(tests, open(f'{OUT}/tests_spec.json', 'w'), ensure_ascii=False, indent=1)
    for t in tests:
        open(f'{OUT}/{t["id"]}_student.html', 'w').write(student_html(t))
        open(f'{OUT}/{t["id"]}_teacher.html', 'w').write(teacher_html(t))
        json.dump(qbank(t), open(f'{OUT}/{t["exam"]}.json', 'w'), ensure_ascii=False, indent=1)
    # listening data for the web page
    lis = [dict(id=t['id'], book=t['book'], title=t['title'], sub=t['sub'], kind=t['kind'],
                items=[dict(no=q['no'], part=q['part'][0], audio=q['audio'], say=q['say']) for q in t['questions'] if q['part'] in ('A', 'B')])
           for t in tests]
    json.dump(lis, open(f'{OUT}/listen_tests.json', 'w'), ensure_ascii=False, indent=1)
    for t in tests:
        from collections import Counter
        print(t['id'], len(t['questions']), Counter(q['answer'] for q in t['questions']))
