/* Write It Right app · Say it again! (record + Speak It! check) · Created by Stella */
window.WIR_SPEAK=function(u,el,esc,say){
  var card=el('<div class="card"><h3>🗣 Say it again!</h3><div class="small">Read your sentences out loud. Record and listen to yourself!</div><div class="rec" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0"></div><h3 style="margin-top:14px">⭐ Speak It!</h3><div class="small">Tap 🔊 to listen. Then tap 🎤 and say the sentence.</div><div class="sp"></div></div>');
  var rec=card.querySelector('.rec'),sp=card.querySelector('.sp');
  /* recorder */
  var btn=el('<button type="button" class="opt">🎤 Record</button>'),out=el('<span class="small"></span>');rec.appendChild(btn);rec.appendChild(out);
  var mr=null,chunks=[];
  btn.onclick=function(){
    if(mr&&mr.state==='recording'){mr.stop();return}
    if(!navigator.mediaDevices||!window.MediaRecorder){out.textContent='이 기기에서는 녹음이 안 돼요. 소리 내어 읽어 보세요!';return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){chunks=[];mr=new MediaRecorder(st);mr.ondataavailable=function(e){chunks.push(e.data)};
      mr.onstop=function(){st.getTracks().forEach(function(t){t.stop()});btn.textContent='🎤 Record again';out.innerHTML='';var a=document.createElement('audio');a.controls=true;a.src=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||'audio/webm'}));out.appendChild(a)};
      mr.start();btn.textContent='⏹ Stop';out.textContent='Recording…'}).catch(function(){out.textContent='마이크 사용을 허용해 주세요.'})};
  /* speak it */
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  function norm(s){return String(s).toLowerCase().replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim()}
  function score(target,heard){var t=norm(target).split(' '),h=norm(heard).split(' '),hit=0;t.forEach(function(w){var k=h.indexOf(w);if(k>=0){hit++;h.splice(k,1)}});return t.length?hit/t.length:0}
  var list=[];(u.build||[]).forEach(function(b){var s=b.join(' ');if(list.indexOf(s)<0)list.push(s)});list=list.slice(0,3);
  list.forEach(function(s){
    var row=el('<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px"><button type="button" class="play" aria-label="Listen">🔊</button><button type="button" class="play" aria-label="Speak">🎤</button><span class="sent" style="flex:1;min-width:200px"></span><span class="fb"></span></div>');
    row.querySelector('.sent').textContent=s;var fb=row.querySelector('.fb');
    row.children[0].onclick=function(){say(s)};
    row.children[1].onclick=function(){
      if(!SR){fb.className='fb';fb.textContent='소리 내어 3번 읽어 보세요!';return}
      try{var r=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=3;fb.className='fb';fb.textContent='Listening…';
        r.onresult=function(e){var best=0,heard='';for(var i=0;i<e.results[0].length;i++){var sc=score(s,e.results[0][i].transcript);if(sc>best){best=sc;heard=e.results[0][i].transcript}}
          if(best>=0.8){fb.className='fb ok';fb.textContent='✓ Great speaking!';say('Great job!')}else{fb.className='fb no';fb.textContent='Try again! I heard: “'+heard+'”'}};
        r.onerror=function(){fb.className='fb no';fb.textContent='Try again!'};r.start()}catch(e){fb.textContent='소리 내어 3번 읽어 보세요!'}};
    sp.appendChild(row)});
  return card};
