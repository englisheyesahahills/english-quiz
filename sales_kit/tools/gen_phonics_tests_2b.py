#!/usr/bin/env python3
"""SAY & SHINE PHONICS 2B - Shine Check U1~U4 + SHINE STAR TEST (short o·u word families). 제작: 스텔라원장"""
import json, random, os, sys
sys.path.insert(0, '/home/claude/tests')
import gen_tests as G

G.PARTS.update({
 'A': ('단어 듣기', 'Listen and circle.', '단어를 듣고 알맞은 그림에 ○ 하세요.'),
 'B2': ('라임 듣기', 'Listen. Find the rhyme.', '단어를 듣고, 끝소리가 같은 그림에 ○ 하세요.'),
 'C2': ('끝소리', 'Look and circle the ending.', '그림 단어의 끝소리에 ○ 하세요.'),
 'C3': ('모음', 'Look and circle the vowel.', '그림 단어의 가운데 모음에 ○ 하세요.'),
 'D2': ('단어 읽기', 'Read and circle.', '그림에 알맞은 단어에 ○ 하세요.'),
})
D = G.load('2b'); LT = D['letters']; WD = D['words']
def rimeOf(w):
    for k, L in LT.items():
        if L.get('rime') and w in L['words']: return L['rime']
    for k, L in LT.items():
        if L.get('rime') and w.endswith(L['rime']): return L['rime']
CORE = [w for w in WD if not WD[w]['extra'] and rimeOf(w)]
ALLR = [w for w in WD if rimeOf(w)]

def build(tid, kind, unit, words, counts, fams, vowel_mode):
    rng = random.Random(f'sayshine-{tid}')
    total = sum(counts.values()); pos = ([1, 2, 3] * total)[:total]; rng.shuffle(pos)
    for _ in range(200):
        bad = [i for i in range(2, total) if pos[i] == pos[i-1] == pos[i-2]]
        if not bad: break
        i = bad[0]; j = rng.randrange(total); pos[i], pos[j] = pos[j], pos[i]
    qs = []; st = dict(no=0)
    def place(ans, distr):
        p = pos[st['no']]; ch = distr[:]; ch.insert(p - 1, ans); st['no'] += 1; return ch, p
    used = set()
    # A: hear word -> picture (distractors: same rime / same onset)
    for w in G.pick(rng, words, counts['A']):
        used.add(w); r = rimeOf(w)
        same_r = [x for x in CORE if x != w and rimeOf(x) == r]; same_o = [x for x in CORE if x != w and x[0] == w[0] and rimeOf(x) != r]
        other = [x for x in words if x != w and x not in same_r + same_o]
        rng.shuffle(same_r); rng.shuffle(same_o); rng.shuffle(other)
        d = (same_r[:1] + same_o[:1] + other)[:2]
        ch, p = place(w, d)
        qs.append(dict(no=st['no'], part='A', audio=f'{w}.mp3', say=w, choices=[{'img': c, 'name': c} for c in ch], answer=p, exp=f'들려준 단어는 {w}예요.'))
    # B2: hear word -> rhyming picture
    for w in G.pick(rng, [x for x in words if any(y != x and rimeOf(y) == rimeOf(x) for y in ALLR)], counts['B2'], avoid=used):
        used.add(w); r = rimeOf(w)
        rh = [x for x in CORE if x != w and rimeOf(x) == r]
        if not rh: rh = [x for x in ALLR if x != w and rimeOf(x) == r]
        ans = rng.choice(rh)
        no_r = [x for x in CORE if rimeOf(x) != r and (x[0] == w[0] or rimeOf(x)[0] == r[0])]; rng.shuffle(no_r)
        d = [x for x in no_r if x != ans][:2]
        ch, p = place(ans, d)
        qs.append(dict(no=st['no'], part='B2', audio=f'{w}.mp3', say=f'{w} (→ {ans})', choices=[{'img': c, 'name': c} for c in ch], answer=p,
                       exp=f'{w}와(과) {ans}는 끝소리 -{r}이(가) 같아요.'))
    # C: ending (unit) or vowel (book/U4)
    cw = G.pick(rng, words, counts['C'], avoid=used)
    for w in cw:
        used.add(w); r = rimeOf(w)
        if vowel_mode:
            v = r[0]; d = [x for x in 'aeiou' if x != v]; rng.shuffle(d); d = d[:2]
            ch, p = place(v, d)
            qs.append(dict(no=st['no'], part='C3', img=w, name=w[:len(w)-len(r)] + '_' + r[1:], choices=[{'t': c} for c in ch], answer=p, exp=f'{w}의 가운데 모음은 {v}예요.'))
        else:
            others = [f for f in fams if f != r]; rng.shuffle(others)
            if len(others) < 2:
                extra = [k for k in LT if LT[k].get('rime') and k != r and k not in others and k[0] == r[0]]; rng.shuffle(extra); others += extra
            ch, p = place(r, others[:2])
            qs.append(dict(no=st['no'], part='C2', img=w, name=w, choices=[{'t': c} for c in ch], answer=p, exp=f'{w}의 끝소리는 -{r}이에요.'))
    # D2: picture -> word
    dw = G.pick(rng, words, counts['D2'], avoid=used)
    for w in dw:
        r = rimeOf(w); on = w[:len(w)-len(r)]
        cands = [on + x[0] + r[1:] for x in 'aeiou' if x != r[0]]  # vowel swap (pat -> pet, pit)
        rh = [x for x in CORE if x != w and rimeOf(x) == r]
        rng.shuffle(cands); rng.shuffle(rh)
        d = []
        if cands: d.append(cands[0])
        if rh: d.append(rh[0])
        while len(d) < 2: d.append(cands[len(d)] if len(cands) > len(d) else rng.choice([x for x in CORE if x != w and x not in d]))
        ch, p = place(w, d[:2])
        qs.append(dict(no=st['no'], part='D2', img=w, name=w, choices=[{'w': c} for c in ch], answer=p, exp=f'그림은 {w}예요. ({"-".join(w)})'))
    for q in qs: q['type'] = G.PARTS[q['part']][0]
    return qs

def build_all():
    tests = []
    for u in (1, 2, 3, 4):
        les = [l for l in D['lessons'] if l['unit'] == u and l['type'] == 'lesson']
        words = list(dict.fromkeys(w for l in les for w in l['words'] if w in CORE))
        if u == 4: words = list(dict.fromkeys(words + [w for w in CORE]))
        fams = [k for l in les for k in l['letters'] if LT[k].get('rime')]
        sub = ' · '.join(l['title'] for l in les) if u != 4 else 'a · e · i · o · u'
        qs = build(f'2b_u{u}', 'check', u, words, dict(A=5, B2=5, C=5, D2=5), fams, vowel_mode=(u >= 3))
        tests.append(dict(id=f'2b_u{u}', book='2B', kind='check', unit=u, exam=f'SS_Phonics2B_ShineCheck_U{u}', title=f'Shine Check · Unit {u}', sub=sub, letters=fams, questions=qs, parts=['A', 'B2', 'C3' if u >= 3 else 'C2', 'D2']))
    allw = [w for w in CORE]
    qs = build('2b_star', 'star', 0, allw, dict(A=6, B2=8, C=8, D2=8), [], vowel_mode=True)
    tests.append(dict(id='2b_star', book='2B', kind='star', unit=0, exam='SS_Phonics2B_StarTest', title='SHINE STAR TEST', sub='Short o · u', letters=[], questions=qs, parts=['A', 'B2', 'C3', 'D2']))
    return tests

def student_html(t):
    qs = t['questions']; n = len(qs); body = [G.head_html(t, n)]
    for part in t['parts']:
        pq = [q for q in qs if q['part'] == part]; _, en, ko = G.PARTS[part]
        body.append(f'<section class="part"><div class="ph"><span class="pl">{part[0]}</span><b>{en}</b><span class="ko">{ko}</span>'
                    f'{"<span class=lis>🎧 듣기</span>" if part in ("A","B2") else ""}</div><div class="grid">{"".join(q_html(q) for q in pq)}</div></section>')
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{G.CSS}</style></head><body data-ready>{"".join(body)}</body></html>'

def q_html(q):
    if q['part'] in ('A', 'B2'): stim = f'<div class="stim spk">{G.SPK}</div>'
    else: stim = f'<div class="stim pic"><img src="{G.img_uri(q["img"])}"></div>'
    wide = ' wide' if q['part'] in ('A', 'B2') else ''
    pc = {'A': 'B', 'B2': 'B', 'C2': 'C', 'C3': 'C', 'D2': 'D1B'}[q['part']]
    return (f'<div class="q{wide} p{pc}"><div class="qn">{q["no"]}</div>{stim}'
            f'<div class="opts">{"".join(G.opt_html(c, i) for i, c in enumerate(q["choices"]))}</div></div>')

def qbank(t):
    b = G.qbank(dict(t, questions=[dict(q, part={'A': 'B', 'B2': 'B', 'C2': 'D1B', 'C3': 'D1B', 'D2': 'D1B'}[q['part']]) for q in t['questions']]))
    T = {'A': ('단어를 듣고 알맞은 그림을 고르세요.', lambda q: f'[듣기] {q["say"]}'), 'B2': ('단어를 듣고 끝소리가 같은 그림을 고르세요.', lambda q: f'[듣기] {q["say"]}'),
         'C2': ('그림 단어의 끝소리를 고르세요.', lambda q: f'[그림] {q["name"]}'), 'C3': ('그림 단어의 가운데 모음을 고르세요.', lambda q: f'[그림] {q["name"]}'),
         'D2': ('그림에 알맞은 단어를 고르세요.', lambda q: f'[그림] {q["name"]}')}
    for x, q in zip(b['questions'], t['questions']):
        x['q'], f = T[q['part']]; x['context'] = f(q); x['unit'] = q['type']
    return b

if __name__ == '__main__':
    OUT = G.OUT; tests = build_all()
    json.dump(tests, open(f'{OUT}/tests_spec_2b.json', 'w'), ensure_ascii=False, indent=1)
    for t in tests:
        open(f'{OUT}/{t["id"]}_student.html', 'w').write(student_html(t))
        open(f'{OUT}/{t["id"]}_teacher.html', 'w').write(G.teacher_html(dict(t, questions=[dict(q, part='B' if q['part'] == 'B2' else q['part']) for q in t['questions']])))
        json.dump(qbank(t), open(f'{OUT}/{t["exam"]}.json', 'w'), ensure_ascii=False, indent=1)
    lis = [dict(id=t['id'], book=t['book'], title=t['title'], sub=t['sub'], kind=t['kind'],
                items=[dict(no=q['no'], part=q['part'][0], audio=q['audio'], say=q['say']) for q in t['questions'] if q['part'] in ('A', 'B2')]) for t in tests]
    json.dump(lis, open(f'{OUT}/listen_tests_2b.json', 'w'), ensure_ascii=False, indent=1)
    from collections import Counter
    for t in tests:
        print(t['id'], len(t['questions']), dict(Counter(q['answer'] for q in t['questions'])), [ (q['part'], q.get('say') or q.get('name'), [c.get('name') or c.get('t') or c.get('w') for c in q['choices']], q['answer']) for q in t['questions']][:3])
