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
  const mapButton=document.createElement('button'), resume=document.createElement('button');
  mapButton.type=resume.type='button';
  mapButton.className='encounter-map';
  mapButton.textContent='查看星图';
  resume.id='resume-encounter';
  resume.hidden=true;
  resume.setAttribute('aria-controls',dlg.id);
  $('sidebar').querySelector('.command-centre').append(resume);
  const pending=f=>{
    if(!f.prompt || f.done || f.locked || !f.options.length)return;
    const type=f.prompt.event==='route8'?Number(f.options[0].key.match(/^event:(\d+):/)?.[1]):f.prompt.event;
    return f.eventReports.findLast(r=>r.pending && r.type===type && r.involved);
  };
  // Keep the actual dialog and its preview selection while inspecting the board.
  // A new ballot or an answer from another tab invalidates the suspended menu.
  const identity=(f,r)=>[frontierRoom,f.me,r.id,f.prompt.actor,f.prompt.event,...f.options.map(o=>o.key)].join('/');
  let suspended;
  function forget() {
    suspended=null;
    resume.hidden=true;
  }
  mapButton.onclick=()=>{
    const r=pending(state);
    if(!r || busy || !dlg.open)return;
    suspended=identity(state,r);
    resume.textContent='返回事件 · '+r.title;
    $('sidebar').scrollTop=0;
    resume.hidden=false;
    dlg.close();
    resume.focus({preventScroll:true});
  };
  resume.onclick=()=>{
    const r=pending(state);
    if(!r || suspended!==identity(state,r))return forget();
    if(busy || document.querySelector('dialog[open]'))return;
    forget();
    dlg.showModal();
    mapButton.focus({preventScroll:true});
  };
  const protocol=showProtocol;
  showProtocol=f=>{
    if(f.playStep){dlg.close();resume.hidden=true;return;}
    if(suspended){
      const r=pending(f);
      if(r && suspended===identity(f,r) && f.revision>=lastRevision){
        resume.hidden=false;
        return;
      }
      forget();
    }
    protocol(f);
  };

  const distance=(a,b)=>ring([a.pos[0]-b.pos[0],a.pos[1]-b.pos[1]]);
  function fleetInfo(f,target,pilot,invite) {
    const crew=seat(f,target.seat), hive=target.race==='hive';
    const linked=hive && crew.length===2 && crew.every(q=>q.hp>0) && distance(...crew)<=5;
    const intel=document.createElement('section');
    intel.className='opponent-info';
    intel.setAttribute('aria-label','对方舰队公开信息');
    intel.style.setProperty('--fleet',colors[target.race]);
    const tech=[...new Set(crew.flatMap(q=>q.tech))];
    // Read only the public counts. No equipment instances or cards enter the panel.
    intel.innerHTML='<div class="opponent-title"><strong>'+pad(target.seat+1)+' 席 · '+esc(races[target.race])+'</strong>'+
      (hive?'<span>'+(linked?'双舰已连接':'双舰未连接')+'</span>':'')+'</div>'+
      crew.map(q=>{
        const focused=q.id===target.id;
        const status=[q.artifact?'持有神器':'',q.shield?'护盾 '+q.shield:'',q.anchored?'已锚定':'',
          q.planarSide?q.planarSide+' 面':'',q.race==='cloud'?'第 '+q.altitude+' 层':''].filter(Boolean).join(' · ');
        const role=focused?(invite?'拟邀请':'发现舰'):'同席舰';
        const where=q.hp?'距你 '+distance(pilot,q)+' 格　'+point(q.pos):'已阵亡';
        return '<div class="opponent-hull" data-ship="'+q.id+'" data-primary="'+focused+'">'+
          '<div class="opponent-line"><b>'+who(q)+' 舰 · '+role+'</b><span>'+where+'</span></div>'+
          '<div class="opponent-meters">'+BetaUI.hullMeters({hp:q.hp,maxHp:q.max_hp,energy:q.energy,maxEnergy:q.max_energy})+'</div>'+
          '<div class="opponent-load">手牌 '+q.handCount+' 张　装备 '+q.gearCount+'/'+q.capacity+
          (status?'<strong>'+esc(status)+'</strong>':'')+'</div></div>';
      }).join('')+
      '<div class="opponent-tech">伤害点 <b>'+target.damage_points+'/4</b>　已学科技 <b>'+
      (tech.length?tech.map(esc).join('、'):'无')+'</b></div>';
    return intel;
  }
  function simulator(f) {
    const invite=f.prompt.event==='route8', source=ship(f,f.prompt.actor), pilot=ship(f,f.active);
    const note=body.querySelector('p');
    dlg.classList.add('simulation');
    if(invite){
      const desk=body.querySelector('.desk8');
      const buttons=desk.querySelectorAll('[data-row8]');
      if(!buttons.length || f.options.some(o=>o.targetId==null))return;
      const summary=document.createElement('div');
      summary.className='opponent-preview';
      desk.append(summary);
      note.textContent='选择一艘敌舰替你决定科技。受邀舰恢复 1 点生命，满血时改摸 1 张基础牌。';
      buttons.forEach((b,i)=>{
        const q=ship(f,f.options[i].targetId);
        b.querySelector('b').textContent='邀请 '+who(q)+' · '+races[q.race];
        b.querySelector('small').textContent='距你 '+distance(source,q)+' 格 · '+(q.hp<q.max_hp?'恢复 1 点生命':'摸 1 张基础牌');
        const preview=()=>summary.replaceChildren(fleetInfo(f,q,source,true));
        b.addEventListener('pointerenter',preview);
        b.addEventListener('focus',preview);
        if(!i)preview();
      });
    }else{
      const options=document.createElement('div');
      options.className='sim-options';
      options.append(...body.children);
      note.innerHTML='为 <b>'+who(source)+' 舰</b> 选择一项科技。'+(source.race==='hive'?'双舰共享科技。':'')+'<br>你的 '+who(pilot)+' 舰'+
        (pilot.hp<pilot.max_hp?'将恢复 1 点生命。':'已满血，将摸 1 张基础牌。');
      body.append(fleetInfo(f,source,pilot,false),options);
    }
  }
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
    dlg.classList.remove('encounter','simulation');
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
      hero.prepend(mapButton);
      if(r.type===8)simulator(f);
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
    if(f.playStep || suspended)return;
    if (f.prompt) {
      const row=pending(f);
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
    else if(mapButton.isConnected){e.preventDefault();mapButton.click()}
  });
  journal.onclose=()=>{
    if(!state.prompt && !dlg.open)window.presentEncounter(state);
  };
})();
