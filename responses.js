/* Adapt the original Beta pendingPanel to the seat's legal Frontier menu.
   The menu, including exact card reservations, is private to this browser. */
(() => {
  'use strict';
  const ui = BetaUI, dock = $('sidebar'), promptBox = $('protocol');
  const instructions = document.createElement('div');
  instructions.id = 'incoming';
  instructions.setAttribute('aria-live','polite');
  const art = document.createElement('div');
  art.className = 'played-card-stage';
  $('message').before(art,instructions);
  const kindOf = (f) => {
    const z=f.prompt;
    if (!z) return;
    const kinds={counter:'hackWindow',area:'hackWindow',bid:'standoffBid',assist:'rescue',
      defense:z.skill==='ancientDefenseBeam'?'beamDodge':'droneDodge'};
    if (z.event==='route8') {
      const key=f.options[0]?.key.split(':')[0];
      return {evade:'damageResponse',remote:'remoteFollowup',guard:'guard'}[key];
    }
    return kinds[z.event];
  };
  const isPass = o => o.key.endsWith(':pass');
  function responseCard(o,unit,card) {
    if (isPass(o)) return false;
    if (o.respond) return o.respond.length===1 && o.respond[0][0]===unit && o.respond[0][1]===card;
    if (o.spend) return card==='repair' && o.spend.length===1 && o.spend[0][0]===unit && o.spend[0][1]===1;
    return o.ship===unit && ({'area:hack':'hack','counter:hack':'hack','remote:play':'remoteControl'})[o.key]===card;
  }
  window.handResponse=(f,p,card)=>{
    if(!kindOf(f)) return;
    const choices=f.options.filter(o=>responseCard(o,p.id,card));
    // No guessing which ship to protect or which volley to stop.
    if (choices.length===1) return {key:choices[0].key,hint:choices[0].label||'点击或拖出这张牌响应'};
  };

  function response(f,p,kind) {
    const z=f.prompt;
    const all=f.options, play=all.filter(o=>!isPass(o)), pass=all.find(isPass);
    const players=Object.fromEntries(f.players.map(q=>[q.id,{...q,name:name(f,q.id)}]));
    const shots=f.plays?.findLast(r=>['shoot','enhancedShoot'].includes(r[1]) && r[3]===z.actor);
    const isShot=kind==='damageResponse', isBid=kind==='standoffBid', isHack=kind==='hackWindow';
    const skill=isShot?(z.title==='强化射击'?'enhancedShoot':'shoot'):isBid?'standoff':z.skill;
    const caster=isShot?shots?.[2]:z.actor;
    const targets=isShot?[z.actor]:z.victims||[z.target];
    const restoring=z.restore||z.chain?.length%2===1;
    const chain=z.chain || (restoring?[z.target]:[]);
    const beam=skill==='ancientDefenseBeam';
    const affected=beam?beamTargets(f,z):targets.filter(id=>ship(f,id)).map(id=>name(f,id)).join('、');
    const route=beam&&z.pair?z.pair.map(point).join(' → ')+'。':'';
    const impact=route+'波及 '+affected+'。'+(z.wakesBoss?'命中将唤醒守护者。':'');
    const desc=z.event==='defense'?(impact+
        (kind==='beamDodge'?'弃 1 张射击仅抵消本舰的 1 点地形伤害。':'闪避抵消本舰 2 点伤害。')+'各席同时选择。'):
      kind==='rescue'?'合计还需要 '+z.deficit+' 张修复。凑够后才扣牌。':
      z.note||'';
    const connect=(node,option)=>{
      if (!node) return;
      if (!option) {node.disabled=true; return;}
      node.dataset.command=option.key;
      if (option.detail) node.title=option.detail;
    };
    art.hidden=!(skill && window.pendingArt(f,p,art,skill,caster,targets));
    if (kind==='guard') {
      instructions.innerHTML='<section class="pending response-window pve-response"><h3>'+esc(z.title)+'</h3><p>'+
        esc(z.note)+'</p>'+all.map(o=>button(o.key,'<b>'+esc(o.label)+'</b><small>'+esc(o.detail)+'</small>',
          isPass(o)?'danger':'')).join('')+'</section>';
      return;
    }
    const owner=players[p.id];
    if(isBid) owner.energy=z.energy;
    const data={targetId:z.event==='assist'?z.actor:z.target, attackKind:skill,
      sourceCard:{cardId:skill}, requiredHacks:1, hacks:0, passed:[], hackChain:chain};
    const html=ui.pendingPanel({state:{players,pending:{kind,actorId:p.id,data}},seat:p.id,
      groupStatus:isBid?{kind,status:'choose'}:null,caption:cards,summary:desc,
      choices:play.map(o=>({label:esc(o.label),ids:o.respond||[]})),
      skill:z.aim?{cardId:'droneSwarm',centreHex:z.aim.join(', ')}:null});
    instructions.innerHTML=html;
    const get=s=>instructions.querySelector(s);
    const add=(where,text,tag='p')=>{
      const el=document.createElement(tag);
      el.textContent=text;where.append(el);return el;
    };
    const section=get('section');
    if(isHack) {
      const info=get('.hack-bar span');
      info.textContent=(cards[skill]||'技能')+' · '+(restoring?'已被反制':'等待生效');
      get('.hack-progress').textContent=chain.length?'反制 '+chain.length+' 次':'';
      const intro=document.createElement('p');
      intro.className='hack-source';
      const source=name(f,z.actor);
      intro.textContent=beam?source+' · '+impact:source+(affected?' → '+affected:'');
      if(z.event==='area') intro.textContent+= (beam?'':'。')+'同时反制只消耗一张牌。';
      get('.hack-actions').prepend(intro);
      const counter=get('[data-hack]');
      counter.textContent='黑客攻击 · '+(restoring?'恢复':'抵消')+(beam?'整条射线':'技能');
      connect(counter,play[0]);
      connect(get('[data-pass]'),pass);
    }else if(isBid){
      get('small').textContent='可用 '+z.energy+' 点能量，选定后同时揭晓。';
      for(const node of instructions.querySelectorAll('[data-standoff-bid]')) {
        connect(node,play.find(o=>o.value===Number(node.dataset.standoffBid)));
      }
    }else if(kind==='rescue'){
      const paragraphs=section.querySelectorAll('p');
      paragraphs[0].textContent=(z.origin!=null?name(f,z.origin):z.cause||'环境')+' 造成致命伤害。';
      paragraphs[1].textContent=desc;
      const cancel=get('[data-accept-pending]');
      for(const o of play) {
        const choice=add(section,o.spend.map(([id,n])=>name(f,id)+' · 修复 ×'+n).join(' ＋ '),'button');
        connect(choice,o);
      }
      section.append(cancel);
      connect(cancel,pass);
    }else if(kind==='remoteFollowup'){
      const confirm=add(section,'打出遥控','button');
      connect(confirm,play[0]);
      connect(get('[data-accept-pending]'),pass);
    }else{
      const heading=get('h3');
      heading.textContent=isShot?z.title+' · 选择防御':(cards[skill]||'爆裂孢子')+' · 同时防御';
      if(!get('p'))heading.after(add(section,desc));
      for(const node of instructions.querySelectorAll('[data-quick-dodge]')) {
        const option=play[Number(node.dataset.quickDodge)];
        connect(node,option);
        if (option.detail && option.detail!=='抵消本次射击。') add(node,option.detail,'small');
      }
      const decline=get('[data-accept-pending]');
      if(!beam) decline.textContent=isShot?'保留手牌，结算伤害':'不出牌';
      connect(decline,pass);
    }
  }

  // Combat decisions live in the command dock so map and hand stay interactive.
  const show=showProtocol;
  showProtocol=f=>{
    const combat=kindOf(f);
    window.prepareEncounter?.(f);
    if(combat) {
      promptBox.close();
      $('protocolBody').replaceChildren();
      $('protocolResult').replaceChildren();
      return;
    }
    show({...f,result:null});
    window.presentEncounter?.(f);
  };
  // motion.js uses Beta's simultaneous reveal after the public bid log arrives.
  window.renderBids=undefined;
  const seatID=q=>'p'+(q.seat+1)+(q.id===4?'b':'');
  function asRoom(f,p) {
    const players={};
    for(const q of f.players){
      const id=seatID(q);
      players[id]={id,hp:q.hp,eliminated:!q.hp,ownerId:q.id===4?'p'+(q.seat+1):undefined};
      $('turn-announcement').style.setProperty('--seat-'+id,colors[q.race]);
    }
    return {code:frontierRoom,seat:'p'+(f.me+1),occupied:[0,1,2,3],standardRemaining:f.basic_left,
      premiumPile:{remaining:f.advanced_left},state:{round:f.round,players,pending:f.prompt,
        phase:f.done?'finished':'action',activePlayerId:'p'+(f.actor+1)}};
  }
  const menu=skillMenu;
  skillMenu=key=>{
    if(key!=='foresight')return menu(key);
    const p=ship(state,state.active);
    const options=state.options.filter(o=>o.skill===key);
    if(!options.length)return;
    $('cellTitle').textContent='选择牌堆';
    const host=$('cellChoices');
    host.innerHTML=ui.foresightChoices(asRoom(state,p),0);
    for(const b of host.querySelectorAll('[data-foresight-deck]')) {
      const opt=options.find(o=>!!o.level===(b.dataset.foresightDeck==='premium'));
      if (opt)b.dataset.command=opt.key;
      else b.disabled=true;
    }
    host.querySelector('[data-clear]').onclick=()=>$('cellMenu').close();
    $('cellMenu').showModal();
  };
  const review=document.createElement('button');
  review.dataset.reviewForesight='';
  review.textContent='回看预见';
  review.onclick=()=>ui.reopenForesight();
  $('guardScope').before(review);
  let lastRound, lastPeek;
  window.renderResponses=(f,p)=>{
    const kind=kindOf(f);
    dock.classList.toggle('responding',!!kind);
    dock.classList.toggle('hack-window',kind==='hackWindow');
    art.hidden=instructions.hidden=!kind;
    instructions.replaceChildren();
    art.replaceChildren();
    if (kind) {
      $('cellMenu').close();
      if(document.querySelector('.manual').open)document.querySelector('.manual').close();
      $('phaseText').textContent='请响应';
      $('pilotName').textContent=name(f,p.id)+' · '+races[p.race];
      response(f,p,kind);
      dock.scrollTop=0;
    }
    const room=asRoom(f,p);
    const active=f.actor===f.me && !f.done && !kind && !f.prompt && !f.locked;
    if (active && lastRound!==f.round) {
      lastRound=f.round;
      room.state.phase='draw';
    }
    ui.syncTurnBanner(room,!!document.querySelector('dialog[open]'));
    room.state.phase=f.done?'finished':'action';
    $('peek').hidden=true;
    review.hidden=!f.peek||!!kind;
    if(f.peek) {
      const cast=f.plays.findLast(a=>a[1]==='foresight' && ship(f,a[2])?.seat===f.me);
      if(!lastPeek||cast)lastPeek=cast?.[0]??f.revision;
      room.state.foresight={actorId:room.seat,instanceId:lastPeek,deck:f.peek[0]?'premium':'standard',cards:f.peek[1]};
    } else lastPeek=null;
    ui.syncForesight(room,false,id=>window.legacyFace(id).outerHTML);
    if(f.peek && $('foresight-note'))$('foresight-note').textContent='牌序不变。该牌堆被摸取或洗牌前，可在顶栏回看。';
  };
})();
