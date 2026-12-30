/* Static distribution only. All rules and bots run off the main thread. */
(function () {
  'use strict';
  const params=new URLSearchParams(location.search);
  const race=params.get('race'),seed=params.get('seed');
  const valid=['machine','cloud','hive','planar','devoted'].includes(race)&&/^\d{1,10}$/.test(seed||'');
  const url='./game.html?race='+race+'&seed='+seed;
  // The old action transcript may include mandatory replacements that would
  // be illegal with more slots. Resume it with the original rules.
  const currentKey='frontier.solo.15.'+race+'.'+seed, oldKey='frontier.solo.12.'+race+'.'+seed;
  let key=currentKey;
  const overlay=document.createElement('div');
  overlay.id='loadingGame';
  overlay.innerHTML='<div><b>黑洞神器</b><p role="status">正在载入星图与舰队…</p><a href="./">返回大厅</a></div>';
  document.body.append(overlay);
  const title=overlay.querySelector('p');
  const worker=new Worker('./engine.js');
  let waiting, failed;
  function fail(){
    failed=true;
    title.textContent='未能载入对局。请刷新重试，或返回大厅重新开局。';
    if(waiting)waiting(new Response(JSON.stringify({error:'无法载入对局。'}),{status:500}));
    waiting=null;
  }
  worker.onerror=fail;
  worker.onmessage=({data})=>{
    if(data.error){fail();return}
    if(data.ready){
      overlay.remove();
      try{localStorage.setItem('frontier.solo.12.last',url)}catch{}
      return;
    }
    if(data.history){
      try{localStorage.setItem(key,JSON.stringify(data.history))}catch{}
    }
    const done=waiting;
    waiting=null;
    if(done)done(new Response(data.payload,{status:data.status,headers:{'Content-Type':data.type}}));
  };
  let history=[];
  try{
    if(!localStorage.getItem(currentKey) && localStorage.getItem(oldKey)) key=oldKey;
    history=JSON.parse(localStorage.getItem(key)||'[]');
  }catch{}
  if(valid)worker.postMessage({race,seed:Number(seed),history,legacySlots:key===oldKey});else fail();
  window.soloTurn=({body})=>new Promise(resolve=>{
    if(failed||waiting){resolve(new Response('{"error":"操作尚未完成。"}',{status:409}));return}
    waiting=resolve;
    worker.postMessage({body});
  });
})();
