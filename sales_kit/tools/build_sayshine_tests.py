"""SAY & SHINE 테스트 만들기 · 제작: 스텔라원장
omr_questions/SS_Phonics1A_*.json(문제은행) + phonics_lab/tests/tests.json(듣기 음원)
+ 테스트지 PDF(그림) → sayshine_tests/<ID>.json, img/, catalog.json
정답은 공개 파일에 넣지 않고, 판매자 시트 「시험 정답」 탭에 붙일 줄을 따로 출력합니다.
사용: python3 build_sayshine_tests.py 테스트지.pdf 정답줄_출력.tsv
"""
import json, os, re, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'sayshine_tests')
TESTS = [  # (ID, 문제은행 이름, tests.json id, 테스트지 쪽(B 그림 쪽, C 그림 쪽), 종류, 부제)
    ('PH1A-U1', 'SS_Phonics1A_ShineCheck_U1', '1a_u1', (1, 2), 'unit', 'Shine Check · Aa–Ff'),
    ('PH1A-U2', 'SS_Phonics1A_ShineCheck_U2', '1a_u2', (3, 4), 'unit', 'Shine Check · Gg–Ll'),
    ('PH1A-U3', 'SS_Phonics1A_ShineCheck_U3', '1a_u3', (5, 6), 'unit', 'Shine Check · Mm–Rr'),
    ('PH1A-U4', 'SS_Phonics1A_ShineCheck_U4', '1a_u4', (7, 8), 'unit', 'Shine Check · Ss–Zz'),
    ('PH1A-BOOK', 'SS_Phonics1A_StarTest', '1a_star', (9, 10), 'book', 'SHINE STAR TEST · A to Z'),
]
TITLE = {'PH1A-BOOK': 'PHONICS 1A · 종합 테스트'}

def slug(w): return re.sub(r'[^a-z0-9]+', '-', w.lower()).strip('-')

def page_images(pdf):
    """쪽별 그림 파일 목록 (PDF에 나오는 순서)"""
    tmp = tempfile.mkdtemp()
    subprocess.run(['pdfimages', '-j', pdf, os.path.join(tmp, 'x')], check=True)
    lst = subprocess.run(['pdfimages', '-list', pdf], capture_output=True, text=True, check=True).stdout.splitlines()[2:]
    pages = {}
    for line in lst:
        f = line.split(); pages.setdefault(int(f[0]), []).append(os.path.join(tmp, 'x-%03d.jpg' % int(f[1])))
    return pages

def main(pdf, keys_out):
    pages = page_images(pdf)
    listen = {t['id']: t for t in json.load(open(os.path.join(ROOT, 'phonics_lab/tests/tests.json'), encoding='utf-8'))}
    os.makedirs(os.path.join(OUT, 'img'), exist_ok=True); os.makedirs(os.path.join(OUT, 'demo_keys'), exist_ok=True)
    saved, cat, rows = set(), [], []
    def save(word, src):
        name = slug(word)
        if name not in saved:
            Image.open(src).convert('RGB').resize((240, 240)).save(os.path.join(OUT, 'img', name + '.jpg'), quality=82)
            saved.add(name)
        return 'img/' + name + '.jpg'
    for tid, bank, lid, (pb, pc), kind, sub in TESTS:
        b = json.load(open(os.path.join(ROOT, 'omr_questions', bank + '.json'), encoding='utf-8'))
        au = {it['no']: it['audio'] for it in listen[lid]['items']}
        qs = b['questions']
        bq = [q for q in qs if q['unit'] == '단어 듣기']; cq = [q for q in qs if q['unit'] == '첫소리']
        bi, ci = pages[pb], pages[pc]
        assert len(bi) == 3 * len(bq) and len(ci) == len(cq), (tid, len(bi), len(ci))
        out = []
        for q in qs:
            o = {'no': q['no'], 'tag': q['unit'], 'choices': q['choices']}
            if q['unit'] == '소리 듣기':
                o['q'] = '소리를 듣고 알맞은 글자를 고르세요.'
            elif q['unit'] == '단어 듣기':
                k = bq.index(q); o['q'] = '단어를 듣고 알맞은 그림을 고르세요.'
                o['choices'] = ['pic:' + save(w, bi[3 * k + j]) for j, w in enumerate(q['choices'])]
            elif q['unit'] == '첫소리':
                o['q'] = '그림의 첫소리 글자를 고르세요.'; o['picf'] = save(re.sub(r'^\[그림\]\s*', '', q['context']), ci[cq.index(q)])
            else:
                o['q'] = '대문자와 짝이 되는 소문자를 고르세요.'; o['big'] = q['context']
            if q['no'] in au: o['audiof'] = 'vocab_media/audio/' + au[q['no']]
            out.append(o)
        title = TITLE.get(tid, 'PHONICS 1A · UNIT ' + tid[-1])
        json.dump({'id': tid, 'title': title, 'sub': sub, 'level': '1A', 'minutes': 15, 'questions': out},
                  open(os.path.join(OUT, tid + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        cat.append({'id': tid, 'series': 'PHONICS', 'level': '1A', 'kind': kind, 'title': title, 'sub': sub, 'n': len(out), 'demo': tid == 'PH1A-U1'})
        key = {'key': b['answerKey'], 'exp': {str(q['no']): q.get('exp', '') for q in qs}}
        rows.append('\t'.join([tid, '1A', json.dumps(key, ensure_ascii=False)]))
        if tid == 'PH1A-U1':
            json.dump(dict(note='체험용 정답 (Unit 1만)', **key), open(os.path.join(OUT, 'demo_keys', tid + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump({'note': 'SAY & SHINE 시험 목록 · 제작: 스텔라원장 · 정답은 여기에 넣지 않습니다 (판매자 시트 「시험 정답」 탭)', 'tests': cat},
              open(os.path.join(OUT, 'catalog.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(keys_out, 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
    print('시험', len(cat), '개 · 그림', len(saved), '개 · 정답 줄 →', keys_out)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
