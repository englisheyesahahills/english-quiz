import json, re, sys, qrcode, os
B = sys.argv[1]
D = json.load(open(f'/home/claude/spl2/data/qv{B}.json'))
LT, WD = D['letters'], D['words']
bwf = {'1a': '/home/claude/bonus/bonus_words.json', '1b': '/home/claude/bonus1b/bonus_words_1b.json'}.get(B)
bw = {b['letter']: b for b in json.load(open(bwf))} if bwf else {k: {'word': L['bonus'], 'sentence': L.get('bonusSentence', '')} for k, L in LT.items() if L.get('bonus')}
HAVE = set(f[:-4] for f in os.listdir('vocab_media/audio'))
slug = lambda t: re.sub(r'[^a-z0-9]+', '_', t.lower()).strip('_')[:80]
disp = lambda w: WD[w]['word'] if w in WD else w
out = {}
for l in D['lessons']:
    if l['type'] != 'lesson': continue
    let = []
    for k in l['letters']:
        if k not in LT: continue
        L = LT[k]
        let.append({'k': k, 'label': ('-' + L['rime']) if L.get('rime') else None, 'ipa': L['ipa'], 'words': [{'w': w, 't': disp(w), 'a': slug(disp(w))} for w in L['words']],
            'bonus': {'w': bw[k]['word'], 't': bw[k]['word'], 'a': slug(bw[k]['word']), 's': bw[k]['sentence'], 'sa': slug(bw[k]['sentence'])} if k in bw else None,
            'chant': [{'t': c, 'a': slug(c)} for c in L['chant']],
            'qa': [{'q': q, 'qa': slug(q), 'a': a, 'aa': slug(a)} for q, a in L['qa'][:2]]})
    out[l['id'].lower()] = {'id': l['id'], 'unit': l['unit'], 'lesson': l['lesson'], 'title': l['title'], 'letters': let,
        'peek': [{'w': w, 't': disp(w), 'c': WD[w]['clue'], 'ca': slug(WD[w]['clue']), 'q': WD[w]['q'] if slug(WD[w]['q']) in HAVE else '', 'qa': slug(WD[w]['q'])} for w in l['words'] if WD[w].get('clue')]}
    if not let:
        out[l['id'].lower()]['words'] = [{'w': w, 't': disp(w), 'a': slug(disp(w))} for w in l['words']]
json.dump(out, open(f'sayshine_words/{B}.json', 'w'), ensure_ascii=False)
def red(name, q):
    open(f'qr/{B}-{name}.html', 'w').write(f"<!DOCTYPE html><meta charset='utf-8'><title>SAY &amp; SHINE</title><meta http-equiv='refresh' content='0;url=../sayshine_words.html?book={B}&amp;{q.replace('&','&amp;')}'><script>location.replace('../sayshine_words.html?book={B}&{q}')</script>")
os.makedirs(f'/home/claude/book/qr{B}', exist_ok=True); n = 0
for k, v in out.items():
    names = [(k, f'l={k}&s=words')] + ([(f'{k}-song', f'l={k}&s=song')] if v['letters'] else []) + [(f"{k}-{L['k']}", f"l={k}&s={L['k']}") for L in v['letters']]
    for nm, q in names:
        red(nm, q); qrcode.make(f'https://englisheyesahahills.github.io/english-quiz/qr/{B}-{nm}.html', box_size=10, border=2).save(f'/home/claude/book/qr{B}/{nm}.png'); n += 1
print(B, len(out), 'lessons', n, 'qr')
