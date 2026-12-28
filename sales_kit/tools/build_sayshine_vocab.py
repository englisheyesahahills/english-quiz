# stella_vocab_lab.html -> phonics_vocab.html (판매 학원용, ?k=학원코드)
import sys
import os
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
s=open(R+'stella_vocab_lab.html',encoding='utf-8').read()
def rep(a,b,n=None):
    global s
    c=s.count(a)
    assert c and (n is None or c==n),(a[:60],c)
    s=s.replace(a,b)
K='window.__KIT'
# 0) 학원 코드 → 설정
boot='''<script src="academies.js?v=3"></script><script src="kit_resolve.js?v=3"></script>
<script>/* 판매 학원용 설정 · 제작: 스텔라원장 */
document.addEventListener('DOMContentLoaded',function(){kitResolve(function(c,why){
if(!c){document.body.innerHTML=kitStopPage(why);return;}
var t=[];(c.levels||['1A']).forEach(function(l){l=String(l).toUpperCase();var id=l==='2B'?'qv2b':l==='2A'?'qv2a':l==='1B'?'qv1b':'qv1a';if(t.indexOf(id)<0)t.push(id);});
window.__KIT={code:String(c.code).replace(/[^a-zA-Z0-9]/g,''),name:c.name||'',api:c.api||'',sheet:c.sheet||'#',title:c.title||'SAY & SHINE VOCABULARY',topics:t};
document.title=window.__KIT.title+(c.name?' · '+c.name:'');
var first=true;kitMedia(c.code,function(b){window.__KIT.media=b;if(!first)return;first=false;
var s=document.createElement('script');s.textContent=document.getElementById('kitapp').textContent;document.body.appendChild(s);});});});</script>
'''
rep('<script>"use strict";(()=>{var','\n'+boot+'<script type="text/plain" id="kitapp">"use strict";(()=>{var',1)
rep('<title>SAY &amp; SHINE VOCABULARY</title>','<title>SAY &amp; SHINE VOCABULARY</title>',1)
rep('SAY & SHINE VOCABULARY 불러오는 중…','불러오는 중…',1)
# 1) 서버 주소
import re
s,n=re.subn(r'var sr="https://script\.google\.com/macros/s/[^"]*"','var sr='+K+'.api',s); assert n==1
# 1-2) 그림·소리는 잠긴 주소에서 (kitMedia가 열쇠를 새로 받으면 바로 바뀜)
rep('fetch(Fs+"manifest.json"','fetch('+K+'.media+"manifest.json"',1)
rep('$n.has(n)?Fs+n:null','$n.has(n)?'+K+'.media+n:null',1)
# 2) 저장 키 분리
rep('"stella_vocab_','('+K+'.code+"_vocab_")+"')
# 3) 레벨 제한 (Sf 마이그레이션 끝)
a='e.topics.some(o=>o.id===_s4.id)||(e.topics.push(_s4),e.words.push(...Ms4.filter(o=>!e.words.some(r=>r.id===o.id))));'
rep(a,a+'{let T='+K+'.topics;e.topics=e.topics.filter(o=>T.includes(o.id)),e.words=e.words.filter(o=>T.includes(o.topicId)),e.assignments=e.assignments.filter(o=>T.includes(o.topicId))}',1)
rep('topics:[Pi,_s,_s2,_s3,_s4],words:[...Fo,...Ms,...Ms2,...Ms3,...Ms4]','topics:[Pi,_s,_s2,_s3,_s4].filter(o=>'+K+'.topics.includes(o.id)),words:[...Fo,...Ms,...Ms2,...Ms3,...Ms4].filter(o=>'+K+'.topics.includes(o.topicId))',1)
rep('{id:"demo_class",name:"DEMO \\uC720\\uCE58\\uBD80 7\\uC138\\uBC18",isDemo:!0},','',1)
rep('name:"DEMO \\uD30C\\uB2C9\\uC2A4 1A\\uBC18"','name:"\\uCCB4\\uD5D8\\uBC18"',1)
rep('{classId:"demo_phonics",topicId:"qv1a",week:1,wordIds:Ms.filter','{classId:"demo_phonics",topicId:'+K+'.topics[0],week:1,wordIds:({qv1b:Ms2,qv2a:Ms3,qv2b:Ms4}['+K+'.topics[0]]||Ms).filter',1)
rep('DEMO \\uD559\\uC0DD PIN: \\uD558\\uB298 1111 \\xB7 \\uBC14\\uB2E4 2222 \\xB7 \\uBCC4\\uC774 3333"','\\uCCB4\\uD5D8 PIN: 4444"',1)
# 4) 반이 생기면 기본 과제 자동 배정
a='for(let i of s)e.classes.some(l=>l.id===Xi(i))||e.classes.push({id:Xi(i),name:i,remote:!0});'
rep(a,a+'for(let i of s){let id=Xi(i),T='+K+'.topics;e.assignments.some(x=>x.classId===id)||e.assignments.push({classId:id,topicId:T[0],week:1,wordIds:e.words.filter(w=>T.includes(w.topicId)).map(w=>w.id),weeklyTarget:8,missionEnabled:!0,testDate:null,newRatio:70})}',1)
# 5) 브랜드·노션 문구
rep('"SAY & SHINE VOCABULARY"',K+'.title',3)
rep('"SAY & SHINE VOCABULARY REPORT"',K+'.title+" REPORT"',1)
rep(' SAY & SHINE VOCABULARY"',' "+'+K+'.name+" \\xB7 "+'+K+'.title',1)
rep('Ch="https://app.notion.com/p/431f4df01d56814a80c2c6c3efaa5d87"','Ch='+K+'.sheet',1)
SHEET='\\uAD6C\\uAE00 \\uC2DC\\uD2B8'
rep('\\uB178\\uC158 \\u300CVOCABULARY \\uB370\\uC774\\uD130\\u300D','\\uD559\\uC6D0 '+SHEET,1)
rep('\\uB178\\uC158 \\uC6CC\\uD06C\\uC2A4\\uD398\\uC774\\uC2A4',SHEET,1)
rep('\\u300CVOCAB \\uD559\\uC0DD\\u300D','\\u300C\\uD559\\uC0DD\\u300D \\uD0ED')
rep('\\uB178\\uC158',SHEET)
open(R+'phonics_vocab.html','w',encoding='utf-8').write(s)
print('left STELLA:',s.count('STELLA'),' notion:',s.count('notion'))
