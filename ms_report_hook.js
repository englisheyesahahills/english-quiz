/* STELLA 중등 수업 리포트 연결 (제작: 스텔라원장 · 잉글리시아이 스텔라)
   이 파일을 넣은 앱은 결과 저장 서버(SAVE_URL)로 보내는 기록을 리포트 서버에도 똑같이 보냅니다.
   새 앱을 만들 때: <script src="ms_report_config.js"></script><script src="ms_report_hook.js"></script> 두 줄만 넣으면 됩니다. */
(function(){
 if(window.__msHook)return;window.__msHook=1;
 var API_FALLBACK="https://script.google.com/macros/s/AKfycbwJZ6f0nYuvOn5oApAfoOH_yhMoginksJwEvENU1afEhDeSyE6jE1J8NGNX6FDeC1U4/exec";
 var SAVE_KEY="AKfycbw0SDzVf8dPrc",Q="ms_rec_q";
 function api(){return window.MS_REPORT_API||API_FALLBACK}
 function load(){try{return JSON.parse(localStorage.getItem(Q)||"[]")}catch(e){return []}}
 function store(q){try{localStorage.setItem(Q,JSON.stringify(q.slice(-80)))}catch(e){}}
 var of=window.fetch&&window.fetch.bind(window);if(!of)return;
 function post(x){return of(api(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(x),mode:"no-cors"})}
 function send(x){post(x).catch(function(){var q=load();q.push(x);store(q)})}
 function flush(){var q=load();if(!q.length)return;store([]);q.forEach(send)}
 window.fetch=function(u,o){
  try{if(typeof u==="string"&&u.indexOf(SAVE_KEY)>=0&&o&&typeof o.body==="string"){
   var b=JSON.parse(o.body);
   if(b&&b.name&&b.score!=null&&!b.type&&String(b.cat||"").indexOf("수업OMR")<0){
    var r={kind:"rec",page:location.pathname.split("/").pop()};for(var k in b)r[k]=b[k];send(r)}}}catch(e){}
  return of(u,o)};
 setTimeout(flush,2000);
})();
