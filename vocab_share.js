/* SAY & SHINE 단어 평가 결과 → 학부모 전송 (이미지 + 링크) · 제작: 스텔라원장
   단어앱(stella_vocab_lab.html, phonics_vocab.html)과 결과 보기 페이지(vocab_result.html)가 함께 씁니다.
   결과는 서버에 저장하지 않고 링크(# 뒤)에 담깁니다. 링크를 받은 사람만 볼 수 있어요. */
(function(){
'use strict';
var NAVY='#16285A',GOLD='#F5C542',BLUE='#2F5BB7',INK='#263553',MUTE='#6B7590',CREAM='#FFF8EA',LINE='#E7DCC4';
var FONT='"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
var DEF_TITLE='SAY & SHINE VOCABULARY';

/* ---------- 링크 인코딩 ---------- */
function b64u(bytes){var s='';for(var i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64u(str){str=str.replace(/-/g,'+').replace(/_/g,'/');while(str.length%4)str+='=';var s=atob(str),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;}
function pipe(bytes,stream){return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function(a){return new Uint8Array(a);});}
function slim(o){ /* 링크 길이 줄이기 */
  return {v:1,n:o.n,d:o.d,tp:o.tp,wc:o.wc,sc:o.sc,pv:o.pv,dc:o.dc?1:0,pd:o.pd?1:0,ac:o.ac||'',ti:o.ti||'',
    sec:(o.sec||[]).map(function(x){return [x[0],x[1],x[2],x[3],x[4]];}),rw:o.rw||[],fb:o.fb||'',ha:o.ha||''};
}
function encode(o){
  var raw=new TextEncoder().encode(JSON.stringify(slim(o)));
  if(typeof CompressionStream!=='undefined'){
    return pipe(raw,new CompressionStream('deflate-raw')).then(function(z){return 'z'+b64u(z);}).catch(function(){return 'j'+b64u(raw);});
  }
  return Promise.resolve('j'+b64u(raw));
}
function decode(code){
  code=String(code||'').replace(/^#/,'');
  var k=code.charAt(0),body=code.slice(1);
  var p;
  if(k==='j')p=Promise.resolve(unb64u(body));
  else if(k==='z'){
    if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('old'));
    p=pipe(unb64u(body),new DecompressionStream('deflate-raw'));
  } else return Promise.reject(new Error('bad'));
  return p.then(function(b){return JSON.parse(new TextDecoder().decode(b));});
}
function viewUrl(o){
  return encode(o).then(function(c){return new URL('vocab_result.html',location.href).href.split('#')[0]+'#'+c;});
}
function fmtDate(d){var m=String(d||'').split('-');return m.length===3?m[0]+'.'+m[1]+'.'+m[2]:String(d||'');}
function strongWeak(o){
  var st=[],wk=[];(o.sec||[]).forEach(function(x){if(x[4]>=80)st.push(x);else if(x[4]<60)wk.push(x);});return {st:st,wk:wk};
}
function message(o,url){
  var head=o.ac?'['+o.ac+'] ':'';
  return head+(o.n||'')+' 학생의 단어 평가 결과입니다.\n'+
    '· 평가일: '+fmtDate(o.d)+(o.tp?'\n· 주제: '+o.tp:'')+'\n· 총점: '+o.sc+' / 100'+
    (o.pv!=null?' (지난 평가 '+o.pv+'점)':'')+'\n\n아래 링크에서 영역별 점수와 복습 단어를 보실 수 있어요.\n'+url;
}

/* ---------- 결과 이미지 (canvas) ---------- */
function fontsReady(){
  try{
    if(!document.fonts)return Promise.resolve();
    return Promise.all([document.fonts.load('700 40px "Noto Sans KR"'),document.fonts.load('400 30px "Noto Sans KR"')]).catch(function(){}).then(function(){return document.fonts.ready;});
  }catch(e){return Promise.resolve();}
}
function wrap(ctx,text,maxW){
  var out=[];String(text||'').split('\n').forEach(function(par){
    if(!par.trim()){out.push('');return;}
    var line='';
    for(var i=0;i<par.length;i++){
      var t=line+par[i];
      if(ctx.measureText(t).width>maxW&&line){
        var sp=line.lastIndexOf(' ');
        if(sp>line.length*0.6){out.push(line.slice(0,sp));line=line.slice(sp+1)+par[i];}
        else{out.push(line);line=par[i];}
      } else line=t;
    }
    if(line)out.push(line);
  });
  while(out.length&&out[out.length-1]==='')out.pop();
  return out;
}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function draw(o){
  return fontsReady().then(function(){
    var W=1080,P=64,IW=W-P*2;
    var c=document.createElement('canvas');c.width=W;c.height=4000;
    var x=c.getContext('2d');x.textBaseline='alphabetic';
    function f(w,s){x.font=w+' '+s+'px '+FONT;}
    x.fillStyle=CREAM;x.fillRect(0,0,W,4000);
    /* 머리 */
    x.fillStyle=NAVY;x.fillRect(0,0,W,300);
    x.fillStyle=GOLD;x.fillRect(0,300,W,10);
    f('700',28);x.fillStyle=GOLD;x.fillText(o.ac?o.ac:'SAY & SHINE',P,86);
    f('800',50);x.fillStyle='#fff';x.fillText('단어 평가 결과',P,158);
    f('400',28);x.fillStyle='#C9D3EE';x.fillText((o.ti||DEF_TITLE)+' REPORT',P,206);
    f('700',36);x.fillStyle='#fff';x.fillText((o.n||'')+' 학생',P,262);
    /* 점수 원 */
    var cx=W-P-110,cy=160;
    x.beginPath();x.arc(cx,cy,112,0,Math.PI*2);x.fillStyle='#fff';x.fill();
    x.lineWidth=16;x.strokeStyle='#E4E8F3';x.beginPath();x.arc(cx,cy,92,0,Math.PI*2);x.stroke();
    x.strokeStyle=GOLD;x.lineCap='round';x.beginPath();x.arc(cx,cy,92,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0.001,Math.min(1,(o.sc||0)/100)));x.stroke();
    x.textAlign='center';f('800',64);x.fillStyle=NAVY;x.fillText(String(o.sc),cx,cy+16);
    f('400',22);x.fillStyle=MUTE;x.fillText('/ 100',cx,cy+50);x.textAlign='left';
    var y=370;
    /* 정보 */
    var info=[['평가일',fmtDate(o.d)],['주제',o.tp||'-'],['평가 단어',(o.wc||0)+'개'],['지난 평가',o.pv!=null?(o.pv+'점 → '+(o.sc-o.pv>=0?'+':'')+(o.sc-o.pv)):'처음']];
    var cw=IW/4;
    rr(x,P,y-44,IW,104,18);x.fillStyle='#fff';x.fill();x.strokeStyle=LINE;x.lineWidth=2;x.stroke();
    info.forEach(function(it,i){var ix=P+cw*i+22;f('400',22);x.fillStyle=MUTE;x.fillText(it[0],ix,y-6);f('700',26);x.fillStyle=INK;
      var t=it[1];while(x.measureText(t).width>cw-30&&t.length>1)t=t.slice(0,-1);if(t!==it[1])t=t.slice(0,-1)+'…';x.fillText(t,ix,y+34);});
    y+=120;
    function h2(t){f('800',32);x.fillStyle=NAVY;x.fillRect(P,y-26,8,32);x.fillText(t,P+22,y+2);y+=48;}
    /* 영역별 */
    h2('영역별 점수');
    (o.sec||[]).forEach(function(s){
      f('700',28);x.fillStyle=INK;x.fillText(s[1],P,y+8);
      f('400',20);x.fillStyle=MUTE;x.fillText(s[0],P,y+38);
      var bx=P+340,bw=IW-340-150;
      rr(x,bx,y-8,bw,26,13);x.fillStyle='#E4E8F3';x.fill();
      if(s[4]>0){rr(x,bx,y-8,Math.max(26,bw*s[4]/100),26,13);x.fillStyle=s[4]>=80?BLUE:(s[4]>=60?'#5AA7E6':'#E8A33D');x.fill();}
      x.textAlign='right';f('700',28);x.fillStyle=INK;x.fillText(s[2]+' / '+s[3],W-P,y+14);x.textAlign='left';
      y+=74;
    });
    if(!o.dc){f('400',20);x.fillStyle=MUTE;x.fillText('* 소리와 문자 연결은 아직 글자 읽기 전 단계라 소리 듣기 중심으로 평가했어요.',P,y-10);y+=24;}
    y+=16;
    /* 잘하는 / 연습 */
    var sw=strongWeak(o),half=(IW-24)/2,top=y;
    function box(bx,title,col,items,empty){
      var h=70+Math.max(1,items.length)*42;
      rr(x,bx,top,half,h,18);x.fillStyle='#fff';x.fill();x.strokeStyle=LINE;x.lineWidth=2;x.stroke();
      f('800',26);x.fillStyle=col;x.fillText(title,bx+24,top+46);
      f('400',25);x.fillStyle=INK;
      if(!items.length){x.fillStyle=MUTE;x.fillText(empty,bx+24,top+92);}
      items.forEach(function(s,i){x.fillText((col===BLUE?'✓ ':'• ')+s[1]+' ('+s[4]+'%)',bx+24,top+92+i*42);});
      return h;
    }
    var h1=box(P,'잘하는 영역',BLUE,sw.st,'계속 성장 중이에요'),h2b=box(P+half+24,'더 연습할 영역','#D9822B',sw.wk,'고르게 잘했어요!');
    y=top+Math.max(h1,h2b)+50;
    /* 복습 단어 */
    h2('복습 추천 단어');
    if(!o.rw||!o.rw.length){f('400',26);x.fillStyle=MUTE;x.fillText('모든 문항을 해결했어요! 👏',P,y+8);y+=50;}
    else{
      var px=P,rowH=58;f('700',26);
      o.rw.slice(0,18).forEach(function(w){
        var t=(w[0]?w[0]+' ':'')+w[1]+(w[2]?' · '+w[2]:'');var tw=x.measureText(t).width+40;
        if(px+tw>W-P){px=P;y+=rowH;}
        rr(x,px,y-30,tw,46,23);x.fillStyle='#FFF1C7';x.fill();x.fillStyle=INK;x.fillText(t,px+20,y+2);px+=tw+12;
      });
      y+=rowH+10;
    }
    /* 피드백 · 가정학습 */
    function para(title,text,maxLines){
      if(!String(text||'').trim())return;
      h2(title);f('400',26);
      var lines=wrap(x,text,IW-48);if(lines.length>maxLines){lines=lines.slice(0,maxLines);lines[maxLines-1]=lines[maxLines-1].replace(/.{0,2}$/,'…');}
      var h=lines.length*42+40;
      rr(x,P,y-20,IW,h,18);x.fillStyle='#fff';x.fill();x.strokeStyle=LINE;x.lineWidth=2;x.stroke();
      x.fillStyle=INK;lines.forEach(function(l,i){x.fillText(l,P+24,y+24+i*42);});
      y+=h+40;
    }
    para('선생님 한마디',o.fb,14);
    para('집에서 이렇게 도와주세요',o.ha,8);
    /* 꼬리 */
    y+=10;x.fillStyle=NAVY;x.fillRect(0,y,W,110);
    f('700',26);x.fillStyle=GOLD;x.fillText('SAY & SHINE',P,y+48);
    f('400',22);x.fillStyle='#C9D3EE';x.fillText('Every sound becomes a sentence',P,y+82);
    x.textAlign='right';f('400',20);x.fillText(o.pd?'점수 확정 전 미리보기':'',W-P,y+66);x.textAlign='left';
    y+=110;
    var out=document.createElement('canvas');out.width=W;out.height=y;out.getContext('2d').drawImage(c,0,0);
    return out;
  });
}
function blob(o){return draw(o).then(function(cv){return new Promise(function(r){cv.toBlob(function(b){r(b);},'image/png');});});}
function fileName(o){return ((o.n||'student')+'_단어평가_'+String(o.d||'')).replace(/[\\\/:*?"<>|\s]+/g,'_')+'.png';}
function download(b,name){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);}
function copy(text){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(text).then(function(){return true;},function(){return fallbackCopy(text);});
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text){var t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}t.remove();return ok;}

/* ---------- 보내기 창 ---------- */
var CSS='.vrs-bg{position:fixed;inset:0;z-index:100000;background:rgba(14,22,48,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'+FONT+'}'+
'.vrs{background:#fff;border-radius:18px;max-width:440px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.3)}'+
'.vrs h3{margin:0;padding:16px 18px;background:'+NAVY+';color:#fff;font-size:18px;display:flex;justify-content:space-between;align-items:center}'+
'.vrs h3 button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}'+
'.vrs .pv{overflow:auto;background:#F3F1EA;padding:12px;flex:1;min-height:120px;text-align:center}.vrs .pv img{width:100%;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,.12)}'+
'.vrs .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px}.vrs .bt button{font:700 15px '+FONT+';padding:12px 8px;border-radius:12px;border:2px solid #DCE2F0;background:#fff;color:'+NAVY+';cursor:pointer}'+
'.vrs .bt button.main{grid-column:1/-1;background:'+GOLD+';border-color:'+GOLD+'}.vrs .bt button:disabled{opacity:.5}'+
'.vrs .ms{padding:0 14px 12px;font-size:13px;color:#56607A;min-height:18px;text-align:center}';
function css(){if(document.getElementById('vrs-css'))return;var s=document.createElement('style');s.id='vrs-css';s.textContent=CSS;document.head.appendChild(s);}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}

function open(o){
  css();
  var bg=el('div','vrs-bg'),box=el('div','vrs'),h=el('h3',null,'📤 학부모에게 보내기'),x=el('button',null,'×');
  h.appendChild(x);box.appendChild(h);
  var pv=el('div','pv','결과 이미지를 만드는 중…');box.appendChild(pv);
  var bt=el('div','bt');box.appendChild(bt);var ms=el('div','ms');box.appendChild(ms);
  bg.appendChild(box);document.body.appendChild(bg);
  function close(){bg.remove();}
  x.onclick=close;bg.onclick=function(e){if(e.target===bg)close();};
  function say(t){ms.textContent=t;}
  var b=null,url='',file=null;
  var bShare=el('button','main','카카오톡 등으로 보내기 (이미지+링크)'),bMsg=el('button',null,'안내문+링크 복사'),bLink=el('button',null,'링크만 복사'),bImg=el('button',null,'이미지 저장'),bOpen=el('button',null,'결과 페이지 열기');
  [bShare,bMsg,bLink,bImg,bOpen].forEach(function(k){k.disabled=true;bt.appendChild(k);});
  Promise.all([blob(o),viewUrl(o)]).then(function(r){
    b=r[0];url=r[1];
    var img=new Image();img.src=URL.createObjectURL(b);img.alt='결과 이미지';pv.textContent='';pv.appendChild(img);
    try{file=new File([b],fileName(o),{type:'image/png'});}catch(e){file=null;}
    var canFile=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}));
    bShare.disabled=!(canFile||navigator.share);
    if(bShare.disabled)bShare.textContent='이 기기는 바로 보내기가 안 돼요 → 아래 버튼 사용';
    [bMsg,bLink,bImg,bOpen].forEach(function(k){k.disabled=false;});
    if(o.pd)say('⚠️ 아직 점수 확정 전이에요. 확정 후 보내는 걸 권해요.');
    bShare.onclick=function(){
      var txt=message(o,url);
      var p=canFile?navigator.share({files:[file],text:txt}):navigator.share({title:'단어 평가 결과',text:txt});
      p.then(function(){say('보냈어요. (이미지와 함께 링크도 들어갔는지 확인해 주세요)');},function(e){if(e&&e.name!=='AbortError'){copy(txt);say('바로 보내기가 안 돼서 안내문을 복사했어요. 카톡에 붙여넣기 하세요.');}});
    };
    bMsg.onclick=function(){copy(message(o,url)).then(function(ok){say(ok?'안내문과 링크를 복사했어요. 카톡 대화창에 붙여넣기 하세요.':'복사가 안 됐어요. 결과 페이지를 열어 주소를 복사해 주세요.');});};
    bLink.onclick=function(){copy(url).then(function(ok){say(ok?'링크를 복사했어요.':'복사가 안 됐어요.');});};
    bImg.onclick=function(){download(b,fileName(o));say('이미지를 저장했어요. 카톡에서 사진으로 보내면 돼요.');};
    bOpen.onclick=function(){window.open(url,'_blank');};
  }).catch(function(e){pv.textContent='이미지를 만들지 못했어요: '+(e&&e.message||e);});
}
/* 여러 학생 링크를 한 번에 복사: list=[결과데이터...] */
function copyAll(list){
  return Promise.all(list.map(function(o){return viewUrl(o).then(function(u){return '■ '+o.n+' ('+o.sc+'점)\n'+u;});}))
    .then(function(rows){var t=rows.join('\n\n');return copy(t).then(function(ok){return {ok:ok,count:rows.length,text:t};});});
}
window.VRShare={open:open,draw:draw,blob:blob,decode:decode,encode:encode,viewUrl:viewUrl,message:message,copy:copy,copyAll:copyAll,download:download,fileName:fileName,strongWeak:strongWeak,fmtDate:fmtDate};
})();
