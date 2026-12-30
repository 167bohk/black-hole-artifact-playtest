// Decorate the live decision dialog without replacing its command handlers or map.
(() => {
  'use strict';
  const dlg=$('protocol'), body=$('protocolBody'), result=$('protocolResult'), next=$('protocolContinue');
  const hero=document.createElement('div');
  hero.className='encounter-hero';
  result.before(hero);
  const art=[24,6,12,5,24,12,22,32,32,2,29,'hive',2,6];
  const image=r=>art[r.type]==='hive'?'./assets/civ-hive.webp':'./assets/cards/'+pad(art[r.type])+'.webp';
  const locationLine=(f,r)=>'第 '+r.round+' 轮　'+name(f,r.actor)+' · 第 '+ring(r.pos)+' 圈';
  const journal=document.createElement('dialog');
  journal.id='encounter-log';
  journal.setAttribute('aria-label','星域事件记录');
  journal.innerHTML='<div class="row"><h2>星域事件</h2><button>返回星图 ×</button></div><section></section>';
  document.body.append(journal);
  journal.querySelector('button').onclick=()=>journal.close();
  const log=document.createElement('button');
  $('guardScope').before(log);
  log.onclick=()=>{entries(state);journal.showModal();journal.scrollTop=0};
  const read=new Set();
  let current, lastRevision, lastRoom;
  function entries(f) {
    journal.querySelector('section').innerHTML=f.eventReports.slice().reverse().map(r=>
      '<details><summary><span>'+esc(r.title)+'</span><small>'+esc(locationLine(f,r))+'</small></summary>'+
      '<p>'+esc(r.story)+'</p><p>'+esc(r.rule)+'</p><b>'+esc(r.result||'等待选择')+'</b></details>'
    ).join('')||'<p>尚未探索问号地格。</p>';
    const first=journal.querySelector('details');
    if(first)first.open=true;
  }
  window.prepareEncounter=f=>{
    // Reconnects can review completed encounters in the log without replaying every pop-up.
    const room=frontierRoom+'-'+f.me;
    const reports=f.eventReports;
    if (lastRoom!==room || f.revision<lastRevision) {
      current=null;
      read.clear();
      for (const r of reports)if(!r.pending)read.add(r.id);
    }
    lastRevision=f.revision;
    lastRoom=room;
    log.textContent='事件记录'+(reports.length?' · '+reports.length:'');
    if(journal.open) {
      if(f.prompt || f.done || $('offers').open)journal.close();
      else entries(f);
    }
    hero.replaceChildren();
    dlg.classList.remove('encounter');
    next.textContent='继续';
    current=null;
  };
  const unread=f=>f.eventReports.filter(r=>!r.pending && r.involved && !read.has(r.id));
  function showScene(f,r,choice) {
    dlg.classList.add('encounter');
    hero.style.setProperty('--scene','url("'+image(r)+'")');
    hero.innerHTML='<div class="encounter-eyebrow">'+(r.followup?'事件后续':'星域事件')+
      '　/　'+esc(locationLine(f,r))+'</div><h2>'+esc(r.title)+'</h2><p>'+esc(r.story)+'</p>';
    $('protocolStatus').textContent='';
    if(choice) {
      // Keep the live payment, ballot, tech and direction descriptions.
      const title=body.querySelector('h2');
      if(f.prompt.event!=='route8')title?.nextElementSibling?.remove();
      title?.remove();
      if(f.prompt.invite)body.insertAdjacentHTML('afterbegin','<p class="scene-rule">'+esc(r.rule)+'</p>');
    } else {
      current=r.id;
      dlg.classList.remove('route8','routeMap');
      body.replaceChildren();
      result.innerHTML='<p class="scene-rule">'+esc(r.rule)+'</p><div class="scene-outcome"><strong>'+
        (r.followup?'后续结果':'事件结果')+'</strong><div>'+esc(r.result).replaceAll('。','。<wbr>')+'</div></div>';
      next.hidden=false;
      next.textContent=unread(f).length>1?'下一条事件':'返回星图';
      if(!dlg.open)dlg.showModal();
      next.focus({preventScroll:true});
    }
    dlg.scrollTop=0;
  }
  window.presentEncounter=f=>{
    if (f.prompt) {
      const event=f.prompt.event==='route8'?Number(f.options[0]?.key.match(/^event:(\d+):/)?.[1]):f.prompt.event;
      const row=f.eventReports.findLast(r=>r.pending && r.type===event && r.involved);
      if(row)showScene(f,row,true);
      return;
    }
    if (f.locked||f.done||$('offers').open||journal.open)return;
    const first=unread(f)[0];
    if(first)showScene(f,first,false);
  };
  function dismiss() {
    read.add(current);
    current=null;
    state.result=null;
    const upcoming=unread(state)[0];
    if(upcoming)showScene(state,upcoming,false);
    else dlg.close();
  }
  const original=next.onclick;
  next.onclick=()=>current?dismiss():original();
  dlg.addEventListener('cancel',e=>{
    if(current) {e.preventDefault();dismiss()}
  });
  journal.onclose=()=>{
    if(!state.prompt && !dlg.open)window.presentEncounter(state);
  };
})();
