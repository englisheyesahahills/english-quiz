# SAY & SHINE PHONICS 2B — whiteboard lab data (data/qv2b.json) · 제작: 스텔라원장
import json, os
from PIL import Image
_n={}; exec(open('/home/claude/qv2a/words_2a.py').read(),_n); W2A={w[0]:w for w in _n['W']}; CL2A=_n['CLUE']; ART2A=_n['ART']
exec(open('/home/claude/qv2b/lab_2b.py').read().replace("print(len(fams))", ""))
R = '/home/claude/english-quiz/phonics_lab/'
B = json.load(open(R + 'data/qv1b.json'))
VIPA = {'a': 'æ', 'e': 'ɛ', 'i': 'ɪ', 'o': 'ɑ', 'u': 'ʌ'}
CIPA = {'t': 't', 'n': 'n', 'g': 'g', 'd': 'd', 'p': 'p', 'm': 'm', 'll': 'l', 'ck': 'k', 'x': 'ks', 'b': 'b'}
MOUTH = {'o': 'Open your mouth tall and round, like a doctor says Ahh. /ɑ/', 'u': 'Relax your mouth, a short grunt sound. /ʌ/', 'a': 'Open your mouth wide, like a big smile. /æ/', 'e': 'Open a little, lips relaxed. /ɛ/', 'i': 'Small smile, mouth almost closed. /ɪ/'}
ACTION = {'o': 'Make an O with your hands and say /ɑ/ like at the doctor.', 'u': 'Point up and say /ʌ/ like Up!', 'a': 'Hands on cheeks, say /æ/ like a surprised face.', 'e': 'Hand at the ear, say /ɛ/ like "Eh? What?"', 'i': 'Wiggle your fingers like an itchy bug: /ɪ/'}
TIPKO = {'o': "단모음 o /ɑ/는 '아'에 가까워요. 입을 위아래로 크게 벌려요. '오'로 읽지 않게 해 주세요.", 'u': "단모음 u /ʌ/는 짧고 힘을 뺀 '어'예요. '우'로 읽지 않게 해 주세요.", 'a': "단모음 a /æ/는 '애'보다 입을 더 크게 벌려요. 끝소리와 붙여 /æt/처럼 한 번에 읽게 해 주세요.",
         'e': "단모음 e /ɛ/는 '에'에 가까워요. a /æ/보다 입을 덜 벌려요. 끝소리와 붙여 /ɛt/처럼 한 번에.",
         'i': "단모음 i /ɪ/는 짧은 '이'예요. '이-'로 길게 끌지 않게 짧게 끊어 주세요."}
cap = lambda t: t[0].upper() + t[1:]
def ipa(rime): v = rime[0]; c = rime[1:]; return VIPA[v] + CIPA[c]
LS = {l[0]: l for l in LESSONS}
letters = {}
for f, F in fams.items():
    v = F['vowel']; lid = F['lesson']
    letters[f] = dict(key=f, upper='-' + f, lower='', ipa=ipa(f), kind='family', vowel=v, rime=f, words=F['words'], bonus=F['bonus'], bonusSentence=F['bonusSentence'],
                      action=ACTION[v], mouth=MOUTH[v], tipKo=TIPKO[v], chant=F['chant'], qa=F['qa'], sightWords=LS[lid][5], scene=f"read_{lid.lower()}.jpg")
PK = {'U3L1': 'ao', 'U3L2': 'ou', 'U3L3': 'iu'}
for lid, k in PK.items():
    a, b = k[0], k[1]; prs = PAIRS[lid]
    letters[k] = dict(key=k, upper=f'{a} · {b}', lower='', ipa=f'{VIPA[a]} · {VIPA[b]}', kind='pair', vowel=k, rime=None, words=[w for p in prs for w in p], pairs=prs,
                      action=ACTION[a] + ' / ' + ACTION[b], mouth=MOUTH[a] + ' / ' + MOUTH[b], tipKo=TIPKO[a] + ' ' + TIPKO[b], chant=PAIRLINES[lid],
                      qa=[[WD[w][14], (OVR[w][0] if w in OVR else f"This is {ART.get(w,'a')} {w}.")] for p in prs for w in p if w in WD][:3], sightWords=LS[lid][5], scene=f"read_{lid.lower()}.jpg")
for f, ws_ in {'at':['hat','cat','pat'],'ap':['map'],'it':['hit'],'ig':['pig'],'in':['bin'],'ick':['lick'],'en':['hen']}.items():
    v=f[0]; letters[f]=dict(key=f, upper='-'+f, lower='', ipa=ipa(f), kind='family', vowel=v, rime=f, words=ws_, bonus=None, bonusSentence=None, hidden=True,
        action=ACTION[v], mouth=MOUTH[v], tipKo=TIPKO[v], chant=[], qa=[], sightWords=[], scene=None)
letters['ot']['words']=letters['ot']['words']+['cot']; letters['op']['words']=letters['op']['words']+['pop']; letters['ut']['words']=letters['ut']['words']+['hut']
letters['ug']['words']=letters['ug']['words']+['dug','pug']; letters['un']['words']=letters['un']['words']+['bun']
words = {}
def addw(w, extra=False):
    if w in words: return
    t = WD.get(w) or W2A.get(w)
    words[w] = dict(id=w, word=w, art=ART.get(w, ART2A.get(w, 'an' if w[0] in 'aeiou' else 'a')), image=f"{w}.png", audio=f"{w}.mp3",
                    clue=CLUE.get(w, CL2A.get(w, '')), q=(t[14] if t else ''), extra=extra)
for w in W: addw(w[0])
for lid, prs in PAIRS.items():
    for p in prs:
        for w in p: addw(w)
for w in ['cat','hen','pig','dog','bug']: addw(w)
for _, b, _ in BONUS:
    if b.lower() in ('bob',): continue
    addw(b, True)
FLOW_L = ["hello", "peekaboo", "meetFamily", "wordBuilder", "rhymeTime", "hideSeek", "singSay", "spinSay", "goodbye"]
FLOW_R = ["hello", "familySort", "rhymeTime", "wordBuilder", "hideSeek", "spinSay", "familyCheck", "goodbye"]
FLOW_P = ["hello", "peekaboo", "pairPick", "vowelSort", "singSay", "hideSeek", "spinSay", "familyCheck", "goodbye"]
FLOW_5 = ["hello", "peekaboo", "vowelSort", "singSay", "hideSeek", "spinSay", "familyCheck", "goodbye"]
lessons = []
for lid, u, l, fs, ws, sw, read in LESSONS:
    if u < 3:
        lessons.append(dict(id=lid, unit=u, lesson=l, type='lesson', title=' '.join('-' + f for f in fs), letters=fs, words=ws, read=read, sightWords=sw, flow=FLOW_L, minutes=40))
        if l == 3:
            U = [x for x in lessons if x['unit'] == u]
            kk = [k for x in U for k in x['letters']]; ww = [w for x in U for w in x['words']]
            lessons.append(dict(id=f'U{u}L4', unit=u, lesson=4, type='review', title=f"Review short {kk[0][0]}", letters=kk, words=ww, flow=FLOW_R, minutes=40))
    elif u == 3:
        k = PK[lid]
        lessons.append(dict(id=lid, unit=u, lesson=l, type='lesson', title=f"{k[0]} or {k[1]}?", letters=[k], words=ws, read=read, sightWords=sw, pairs=PAIRS[lid], flow=FLOW_P, minutes=40))
        if l == 3:
            U = [x for x in lessons if x['unit'] == 3]
            lessons.append(dict(id='U3L4', unit=3, lesson=4, type='review', title='Review vowel pairs', letters=[x['letters'][0] for x in U], words=[w for x in U for w in x['words']], flow=FLOW_R, minutes=40))
    else:
        lessons.append(dict(id=lid, unit=u, lesson=l, type='lesson', title='a · e · i · o · u', letters=['aeiou'], words=ws, read=read, sightWords=sw, flow=FLOW_5, minutes=40))
allk = [k for x in lessons if x['type'] == 'lesson' and x['unit'] < 3 for k in x['letters']]
allw = [w[0] for w in W]
lessons.append(dict(id='WRAP', unit=5, lesson=1, type='review', title='Wrap-up Short o · u', letters=allk, words=allw, flow=FLOW_R, minutes=40))
SC2 = {
 'meetFamily': dict(title='Meet the Word Family', mode='Everybody Say', objective='Blend a first sound with a word-family ending (c + at = cat) and hear the rhyme.',
   tipsKo=["끝소리 묶음(-at)을 먼저 한 덩어리로 소리 내고, 첫소리를 붙여 읽게 하세요: /k/ … /æt/ → cat.", "Blend 버튼: 첫소리 → 끝소리 → 단어가 차례로 나와요. 아이들이 단어를 먼저 말하게 한 뒤 소리를 들려 주세요.", "Spell 줄(C, A, T. Cat!)은 알파벳 이름으로 읽어요."],
   errors=["끝소리 묶음을 글자마다 끊어 읽음 (c-a-t)", "단모음을 길게 읽음 (캐-앳)"], correction=["손바닥 두 개: 왼손 첫소리, 오른손 끝소리 → 두 손을 붙이며 단어 말하기", "짧게! 손뼉 한 번에 단어 하나"],
   extension="Family hands: teacher says a word, kids show the ending with their hands (-at / -an)."),
 'wordBuilder': dict(title='Word Builder', mode='Team Challenge', objective='Make real words and silly words by changing the first sound.',
   tipsKo=["첫소리 카드를 바꿔 가며 새 단어를 만들어요. 진짜 단어면 사진이 나오고, 없는 단어면 'Silly word!'가 나와요.", "없는 단어(zat, lan)도 소리 내어 읽기 연습이 됩니다. 웃으며 읽게 하세요."],
   errors=["첫소리만 바꾸면 되는데 끝소리까지 바꿔 읽음"], correction=["끝소리 카드를 손으로 가리고 첫소리만 바꿔 보여 주기"], extension="Teams take turns: make a real word = 1 point."),
 'rhymeTime': dict(title='Rhyme Time', mode='Show Me', objective='Hear whether two words rhyme (same ending).',
   tipsKo=["두 단어를 들려준 뒤 '끝소리가 같나요?'를 묻습니다. 엄지 위/아래로 답하게 하세요.", "같은 모음이라도 끝소리가 다르면 rhyme이 아니에요 (cat / cap)."],
   errors=["첫소리가 같으면 rhyme이라고 생각함 (cat / cap)"], correction=["끝부분만 다시 들려주기: -at / -ap"], extension="Kids say one more rhyming word."),
 'familySort': dict(title='Family Sort', mode='Team Challenge', objective='Sort words into their word-family houses.',
   tipsKo=["그림 카드를 눌러 고른 뒤, 맞는 집(-at, -an …)을 누르세요.", "아이가 단어를 소리 내어 읽은 뒤 집을 고르게 하세요."], errors=["모음만 보고 집을 고름"], correction=["끝소리 두 글자를 손가락으로 짚으며 읽기"], extension="Speed round: 30 seconds per team."),
 'vowelSort': dict(title='Vowel Sort', mode='Team Challenge', objective='Sort words by their short vowel sound.',
   tipsKo=["단어를 읽고 가운데 모음 소리(a /æ/, e /ɛ/, i /ɪ/)를 찾아 바구니에 넣어요."], errors=["a와 e 소리를 혼동"], correction=["입 모양 비교: a는 크게, e는 조금"], extension="Kids make the mouth shape before choosing."),
 'pairPick': dict(title='Which One?', mode='Everybody Say', objective='Hear the difference between minimal pairs (pan / pen).',
   tipsKo=["Lumi가 두 단어 중 하나를 말해요. 아이들이 손가락으로 왼쪽/오른쪽을 가리키게 하세요.", "모음 하나만 달라요. 입 모양을 크게 보여 주세요."], errors=["pan과 pen을 같은 소리로 들음"], correction=["두 단어를 번갈아 천천히, 입 모양을 과장해서"], extension="A kid becomes Lumi and says one word."),
 'familyCheck': dict(title='Family Check', mode='Individual Turn', objective='Check each child: read the ending, blend a word, spell it.',
   tipsKo=["Read: 끝소리 묶음 읽기 · Blend: 첫소리+끝소리로 단어 읽기 · Spell: 단어 철자 말하기", "누를 때마다 ✓(혼자) → △(도움) → ·(아직)"], errors=[], correction=[], extension=""),
}
letters['aeiou']=dict(key='aeiou', upper='a · e · i · o · u', lower='', ipa='æ · ɛ · ɪ · ɑ · ʌ', kind='pair', vowel='aeiou', rime=None, words=['cat','hen','pig','dog','bug'], pairs=[],
    action='Make each mouth shape: a, e, i, o, u!', mouth=' / '.join(MOUTH[v] for v in 'aeiou'), tipKo=' '.join(TIPKO[v] for v in 'aeiou'), chant=FIVE,
    qa=[["Which one is short a?","Cat! /æ/"],["Which one is short o?","Dog! /ɑ/"],["Which one is short u?","Bug! /ʌ/"]], sightWords=LS['U4L1'][5], scene='read_u4l1.jpg')
SC2['vowelSort']['tipsKo']=["단어를 읽고 가운데 모음 소리(a /æ/, e /ɛ/, i /ɪ/, o /ɑ/, u /ʌ/)를 찾아 바구니에 넣어요."]
SC2['vowelSort']['errors']=["o와 u 소리를 혼동 (hot / hut)"]; SC2['vowelSort']['correction']=["입 모양 비교: o는 위아래로 크게, u는 힘을 빼고 짧게"]
SC2['pairPick']['objective']='Hear the difference between minimal pairs (hot / hut).'
SC2['meetFamily']['objective']='Blend a first sound with a word-family ending (p + ot = pot) and hear the rhyme.'
SC2['meetFamily']['tipsKo']=["끝소리 묶음(-ot)을 먼저 한 덩어리로 소리 내고, 첫소리를 붙여 읽게 하세요: /p/ … /ɑt/ → pot.", "Blend 버튼: 첫소리 → 끝소리 → 단어가 차례로 나와요. 아이들이 단어를 먼저 말하게 한 뒤 소리를 들려 주세요.", "Spell 줄(P, O, T. Pot!)은 알파벳 이름으로 읽어요."]
scenes = dict(B['scenes']); scenes.update(SC2)
vowels = {}
for k,L in letters.items():
    if L.get('rime'):
        for w in L['words']: vowels[w]=L['rime'][0]
D = {k: v for k, v in B.items() if k not in ('letters', 'words', 'lessons', 'scenes', 'frames')}
D['assets'] = dict(B['assets'], sceneImages='assets/images/scenes2b/')
D['book'] = 'LEVEL 2B · Short o · u'
D['frames'] = ["{A} {w}. I can read it!", "Look! {A} {w}!", "Show me {a} {w}!"]
D.update(letters=letters, words=words, lessons=lessons, scenes=scenes, vowels=vowels)
json.dump(D, open(R + 'data/qv2b.json', 'w'), ensure_ascii=False, indent=1)
print(len(letters), len(words), len(lessons))
