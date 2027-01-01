/* Static distribution only. All rules and bots run off the main thread. */
(function () {
  'use strict';
  const params=new URLSearchParams(location.search);
  const race=params.get('race'),seed=params.get('seed');
  const valid=['machine','cloud','hive','planar','devoted'].includes(race)&&/^\d{1,10}$/.test(seed||'');
  const url='./game.html?race='+race+'&seed='+seed;
  const key=version=>'frontier.solo.'+version+'.'+race+'.'+seed;
  // Preserve both command boundaries. An unmarked WEB-16 transcript predates
  // PvE beams and manual fitting, but may already contain immediate echoes.
  function resume(){
    // Bot routes diverge before the final move, so never switch an existing
    // match to home gates halfway through its command history.
    for(const version of [17,16,15,12]){
      let raw;
      try{raw=localStorage.getItem(key(version))}catch{break}
      if(raw===null)continue;
      const saved=JSON.parse(raw);
      if(version>=16){
        const {history,legacyCount,legacySlots}=saved;
        if(!Array.isArray(history)||!Number.isInteger(legacyCount)||typeof legacySlots!=='boolean')throw Error('Invalid save');
        const {patchCount=history.length}=saved;
        if(!Number.isInteger(patchCount)||legacyCount<0||legacyCount>patchCount||patchCount>history.length)throw Error('Invalid save');
        return {history,legacyCount,legacySlots,patchCount,homeGate:version===17};
      }
      if(!Array.isArray(saved))throw Error('Invalid legacy save');
      return {history:saved,legacyCount:saved.length,legacySlots:version===12,patchCount:saved.length,homeGate:false};
    }
    return {history:[],legacyCount:0,legacySlots:false,patchCount:0,homeGate:true};
  }
  const overlay=document.createElement('div');
  overlay.id='loadingGame';
  overlay.innerHTML='<div><b>黑洞神器</b><p role="status">正在载入星图与舰队…</p><a href="./">返回大厅</a></div>';
  document.body.append(overlay);
  const title=overlay.querySelector('p');
  const worker=new Worker('./engine.js');
  let waiting, failed, save;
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
      try{localStorage.setItem(key(save.homeGate?17:16),JSON.stringify({...save,history:data.history}))}catch{}
    }
    const done=waiting;
    waiting=null;
    if(done)done(new Response(data.payload,{status:data.status,headers:{'Content-Type':data.type}}));
  };
  try{
    if(valid){
      save=resume();
      worker.postMessage({race,seed:Number(seed),...save});
    }else fail();
  }catch{fail()}
  window.soloTurn=({body})=>new Promise(resolve=>{
    if(failed||waiting){resolve(new Response('{"error":"操作尚未完成。"}',{status:409}));return}
    waiting=resolve;
    worker.postMessage({body});
  });
})();
