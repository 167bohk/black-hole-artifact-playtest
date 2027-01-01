/* Beta battle view. Frontier still owns all commands, choices and seat visibility. */
(() => {
  'use strict';
  const ui = window.BetaUI;
  const template=document.createElement('template');
  template.innerHTML=ui.battleScreen(frontierRoom || '单人');
  const shell=template.content.firstElementChild;
  const frame=shell.querySelector('.battlefield');
  const header=shell.querySelector('.topbar');
  const original=document.querySelector('header');
  const side=$('sidebar'), main=document.querySelector('main'), scene=$('stage');
  const hand=$('hand').parentElement, heading=$('size').parentElement;
  const gear=$('gear').parentElement, vitals=$('self').parentElement;
  const watch=$('scope'), guard=$('guardScope'), left=main.querySelector('aside');
  document.body.append(shell);
  const slot=(query)=>frame.querySelector(query);
  const place=(parent,tag,cls,html='')=>{
    const node=document.createElement(tag);
    node.className=cls;node.innerHTML=html;parent.append(node);return node;
  };
  // Keep the bound viewport, target buttons and drag anchors while mounting
  // them into the exact table, rail, log and hand slots used in Beta.
  const pilots=slot('.pilots'), rail=slot('.battle-rail');
  let deck=slot('.draw-piles');
  const feed=slot('.log'), toolbar=feed.querySelector('.test-controls');
  $('log').previousElementSibling.remove();
  $('recordPlay').textContent='保存记录';
  toolbar.append($('recordPlay'));
  feed.querySelector('ol').append($('log'));
  const history=feed.querySelector('ol');
  feed.querySelector('[data-toggle-log]').onclick=e=>{
    history.hidden=!history.hidden;
    e.currentTarget.setAttribute('aria-expanded',String(!history.hidden));
    e.currentTarget.querySelector('i').textContent=history.hidden?'▴':'▾';
  };
  async function copy(button,text,success) {
    const label=button.textContent;
    try{await navigator.clipboard.writeText(text);button.textContent=success;}
    catch {window.prompt('复制以下内容',text);return}
    setTimeout(()=>button.textContent=label,1800);
  }
  toolbar.querySelector('[data-copy-log]').onclick=e=>copy(e.currentTarget,$('log').innerText,'已复制');
  const nav=slot('.board-heading'), legend=slot('.map-legend');
  nav.append(scene.querySelector('.map-camera'));
  const mission=place(nav,'section','mission','<button id="objective" title="定位目标"></button>');
  const locateGate=place(mission,'button','locate-gate');
  locateGate.id='locateGate';
  locateGate.hidden=true;
  mission.append($('warnings'));
  const key=place(nav,'details','map-symbols','<summary>图例</summary>');
  scene.append($('artZoom'));
  const symbols=scene.querySelector('.legend');
  // Already running WEB-15 hosts keep the original inline renderer in memory.
  // It needs this exact node inside the stage for the duration of its draw.
  if (!symbols.id && window.renderReturn) {
    const draw=window.renderReturn;
    window.renderReturn=(...args)=>{
      scene.append(symbols);
      try { return draw(...args); }
      finally { key.append(symbols); }
    };
  }
  key.append(symbols);
  key.querySelector('.legend span:nth-child(5) b').innerHTML =
    '<svg width="18" height="18" viewBox="-10 -10 20 20"><use href="#beta-question"/></svg>';
  key.querySelector('.legend span:nth-child(6)').lastChild.textContent = '野怪血量';
  key.querySelector('.legend span:nth-child(6) b').textContent='矿2';
  const gateKey=place(symbols,'span','gate-key',
    '<b><svg viewBox="-16 -16 32 32" width="18" height="18" color="#69b5ff" aria-hidden="true"><use href="#gate-swirl"/></svg></b>出生虫洞');
  scene.classList.add('table');
  slot('.table').replaceWith(scene);
  side.className='decision-dock';
  rail.querySelector('.decision-dock').replaceWith(side);
  const turnTemplate=document.createElement('template');
  turnTemplate.innerHTML=ui.commandHeader(0,'','');
  const title=turnTemplate.content.firstElementChild;
  title.querySelector('.phase-label').id='phaseText';
  title.querySelector('.turn-line strong').id='pilotName';
  title.querySelector('.round-stamp b').id='roundNumber';
  side.prepend(title,$('message'));
  gear.classList.add('loadout');
  side.append(gear,$('orders'));
  vitals.classList.add('fleet-state');
  side.insertBefore(vitals, $('availableOrders'));
  side.insertBefore($('allies'), $('availableOrders'));
  $('availableOrders').classList.add('turn-actions');
  const zone=slot('.hand-zone'),fan=slot('.hand-row'),energy=slot('.hand-energy');
  slot('.hand-heading').replaceWith(heading);
  slot('.hand-options').replaceWith($('hand'));
  zone.append($('peek'));
  hand.className='hand-zone';
  hand.replaceChildren(...zone.childNodes);
  zone.replaceWith(hand);
  const guide=place(document.body,'dialog','manual',
    '<div class="row"><h2>试玩规则</h2><button>返回星图 ×</button></div>'+
    '<h3>如何取胜</h3><div id="goalCopy"></div><h3>星图与手牌</h3>'+
    '<p>单击预览航线，双击移动。经过问号会停航并触发事件。击毁野怪后，驶入掉落格拾取战利品。</p>'+
    '<p>用滚轮缩放、拖动星图或按 WASD 平移。点击席位名定位舰船，点击种族名查看技能。把手牌拖到目标格或角色面板，按 Esc 取消选牌。</p>'+
    '<p>悬停野怪查看机制和预告范围，右键固定，Esc 收起。左上「野怪意图」可定位全图任一单位。格子高亮表示影响范围或触发区域，箭头表示攻击方向或航线。锁定舰船的攻击不会因移动落空。</p>'+
    '<h3>装备栏</h3><p>制造的装备先加入手牌。点击装备牌选择安装，也可以留到以后。满栏时由你选择替换哪件装备。</p>'+
    '<p id="slotRule"></p><h3>响应设置</h3><div id="guardOptions"></div>');
  guide.querySelector('button').onclick=()=>guide.close();
  window.gearBook?.guide($('slotRule'));
  $('goalCopy').append($('objectives'));
  const oldGoal=$('objectives').firstChild.nodeValue;
  const newGoal='击毁中央守护者后，先将神器洗入剩余高级牌堆，再发放击杀奖励。每次取得神器都需同步一轮。携带舰回到本席出生虫洞，同步完成后自动消耗 1 能量，向母星上传权限并获胜。敌舰同格不阻止上传。最后的幸存者也能获胜。';
  $('guardOptions').append(watch);
  guide.append($('notice'),$('shieldNote'));
  header.querySelector('.guide-button').onclick=()=>guide.showModal();
  const controls=header.querySelector('.controls'), eyebrow=header.querySelector('.eyebrow');
  eyebrow.replaceChildren($('metaSeat'),document.createTextNode(' · '),$('station'));
  controls.insertBefore(guard,header.querySelector('.guide-button'));
  controls.append($('restart'),$('save'));
  const invite=controls.querySelector('[data-copy-room]');
  invite.hidden=!frontierRoom;
  const copyInvite=button=>copy(button,new URL('./?room='+encodeURIComponent(frontierRoom),location.href).href,'已复制链接');
  invite.onclick=()=>copyInvite(invite);
  // The lobby treats a valid seat on ?room=... as a request to rejoin.
  // Stay in this document until the player explicitly leaves the table.
  controls.querySelector('[data-lobby]').onclick=()=>{
    const f=state;
    const rows=f?.players?.filter(q=>q.id!==4).map(q=>{
      const i=q.seat, mine=i===f.me;
      const roles=[mine?'你':'',i===(f.hostSeat??0)&&frontierRoom?'房主':'',f.humans.includes(i)?'真人':'电脑'];
      return '<li style="--seat:'+colors[q.race]+'"><b>'+pad(i+1)+'　'+esc(races[q.race])+'</b><span>'+
        roles.filter(Boolean).join(' · ')+'</span></li>';
    }).join('')||'';
    const menu=details('room-lobby battle-menu','<section class="room-form">'+
      '<header class="room-form-heading"><h2 id="room-menu-title">房间菜单</h2><button data-close data-close-room>继续对局</button></header>'+
      '<div class="room-id">'+(frontierRoom?'房间码　<b data-room-code>'+esc(frontierRoom)+'</b>':'单人试玩')+
      (frontierRoom?'<button data-invite>复制邀请链接</button>':'')+'</div>'+
      (rows?'<ul>'+rows+'</ul>':'')+
      '<div class="controls"><button data-reload>重新连接</button><button data-home>返回大厅</button></div>'+
      '</section>');
    menu.setAttribute('aria-labelledby','room-menu-title');
    const send=menu.querySelector('[data-invite]');
    if(send)send.onclick=()=>copyInvite(send);
    menu.querySelector('[data-reload]').onclick=()=>location.reload();
    menu.querySelector('[data-home]').onclick=()=>location.assign('./');
  };
  header.querySelector('.brand').onclick=()=>location.href='./';
  original.remove();
  left.remove();
  document.querySelector('footer').remove();
  main.className='battlefield';
  main.replaceChildren(...frame.childNodes);
  frame.replaceWith(main);
  main.style.setProperty('--sector-sky','url("'+ui.createStarfield()+'")');
  document.documentElement.lang='zh-CN';
  ui.wireQuickControls(shell);
  ui.syncRoomMusic('local');
  ui.wireMusicControls(shell);
  ui.wireSoundControls(shell);
  window.addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.repeat||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||
       e.target.closest('button,input,textarea,select')||document.querySelector('dialog[open]')||busy||aiming)return;
    if(document.querySelector('[data-helm]')){e.preventDefault();return}
    const end=$('finish').querySelector('button:enabled');
    if(end){e.preventDefault();end.click();}
  });
  const overlay=scene.querySelector('.map-frame');
  overlay.style.setProperty('--hex-width',100*ui.MAP_IMAGE.columnStep/ui.MAP_IMAGE.width+'%');
  overlay.style.setProperty('--hex-height',200*ui.MAP_IMAGE.hexRadius/ui.MAP_IMAGE.height+'%');
  const board={hexes:Object.fromEntries(Array.from($('map').querySelectorAll('.hit'),cell=>{
    const id=cell.dataset.cell,[q,r]=id.split(',').map(Number);
    return [id,{q,r}];
  }))};
  const pings=new ui.MapPings(shell,()=>pings.draw(board));
  let wired=false;
  const syncLayer=()=>{
    const layer=overlay.querySelector('.map-pings');
    if(layer)layer.style.transform=$('map').style.transform;
  };
  new MutationObserver(syncLayer).observe($('map'),{attributes:true,attributeFilter:['style']});
  async function sendPing(id,hex){
    if(!frontierRoom){pings.placeLocal(id,hex);return}
    try{
      const res=await fetch('./turn?room='+encodeURIComponent(frontierRoom),{method:'POST',
        headers:{'Content-Type':'application/json','X-Game':token},body:JSON.stringify({action:'ping:'+hex,revision:state.revision})});
      if(res.ok)window.refreshPings((await res.json()).state);
    }catch{message('标点发送失败，请重试。',true)}
  }
  window.refreshPings=f=>{
    if(!wired){
      pings.attach(overlay,'p'+(f.me+1),true,sendPing);
      syncLayer();wired=true;
    }
    if(frontierRoom)pings.draw(board,(f.pings||[]).map(([i,q,r])=>({playerId:'p'+(i+1),hexId:q+','+r})));
  };
  shell.addEventListener('click',e=>{
    const cell=e.target.closest('[data-cell]');
    if(!cell)return;
    const marking=pings.takeArmedSeat();
    if(marking){e.preventDefault();e.stopImmediatePropagation();sendPing(marking,cell.dataset.cell);}
  },true);

  // Connect a shortcut to its actual hex, even if two targets share a name.
  const highlight = e => {
    const button = e.target.closest('[data-command]');
    const pos = button && state?.options.find(o => o.key === button.dataset.command)?.pos;
    $('map').querySelector('.target-preview')?.classList.remove('target-preview');
    if (pos) $('map').querySelector('[data-cell="'+pos+'"]')?.classList.add('target-preview');
  };
  for (const event of ['pointerover','focusin']) $('targets').addEventListener(event, highlight);
  for (const event of ['pointerleave','focusout']) $('targets').addEventListener(event, () => {
    $('map').querySelector('.target-preview')?.classList.remove('target-preview');
  });

  function statusOf(q) {
    if (q.pendingBackup) return '待救援';
    if (!q.hp) return '阵亡';
    // The Beta roster already labels the carrier, including Hive B.
    if (q.shield) return '护盾 '+q.shield;
    if (q.protected) return '受保护';
    if (q.race === 'cloud') return '第 '+q.altitude+' 层';
    return '';
  }
  const civ=q=>q.race==='devoted'?'devout':q.race;
  const idOf=q=>'p'+(q.seat+1)+(q.id===4?'b':'');
  function renderCrew(f,p) {
    const occupied=['p1','p2','p3','p4'], seatId=occupied[f.me];
    const room={seat:seatId,hostSeat:occupied[f.hostSeat??0],occupied,botSeats:occupied.filter((_,i)=>!f.humans.includes(i)),
      state:{players:{},activePlayerId:null},equipmentCounts:{},handCounts:{}};
    for(const q of f.players) {
      const id=idOf(q),mine=q.seat===f.me;
      const name=ui.profiles[civ(q)].colorName[0]+' '+pad(q.seat+1);
      room.state.players[id]={id,name,civ:civ(q),ownerId:q.id===4?occupied[q.seat]:undefined,
        hp:q.hp,maxHp:q.max_hp,energy:q.energy,maxEnergy:q.max_energy,reach:q.reach,
        status:q.planarSide?q.planarSide+' 面':statusOf(q),linked:q.connected??(seat(f,q.seat).every(h=>h.hp)&&ringDiff(seat(f,q.seat))<=5),
        damagePoints:q.id===4?0:q.damage_points,capacity:q.capacity,
        eliminated:!q.hp&&!q.pendingBackup,deathCountdown:f.reserves?.[q.seat]??'—',
        switchable:mine&&q.id!==p.id&&f.options.some(o=>o.key==='next'),
        equipment:(q.gear||[]).map((item,i)=>({instanceId:q.id+'-'+i,cardId:q.labels[i]||item}))};
      room.handCounts[id]=q.handCount;
      room.equipmentCounts[id]=q.gearCount;
      if(q.artifact)room.state.artifactCarrierId=id;
      if(!f.done&&f.actor===q.seat&&(q.id===f.active || (!mine&&q.id!==4)))room.state.activePlayerId=id;
    }
    pilots.innerHTML='<h2>驾驶员</h2>'+ui.roster(room);
    pilots.querySelectorAll('.pilot').forEach((panel,i)=>{
      const crew=seat(f,i), first=crew.find(x=>x.hp)||crew[0];
      panel.querySelector('.pilot-select').dataset.locate=first.id;
      panel.querySelector('.pilot-civ').dataset.fleet=i;
      panel.querySelectorAll('.hive-unit').forEach((button,j)=>{
        button.classList.add('hull-row');
        const q=crew[j];
        if(room.state.players[idOf(q)].switchable)button.dataset.command='next';
        else button.dataset.locate=q.id;
      });
      if(first.planarSide) {
        const role=panel.querySelector('.pilot-role');
        role.textContent=role.textContent.replace(/ · [AB] 面/,'');
        role.insertAdjacentHTML('beforeend',' <b class="face-state" data-side="'+first.planarSide+
          '"><img alt="" src="./assets/section-'+first.planarSide.toLowerCase()+'.png">'+first.planarSide+' 面</b>');
      }
      for(const q of crew){
        if(q.energy<=q.max_energy)continue;
        const el=panel.querySelector(crew.length===1?'.meter-energy .token-track':'[data-unit="'+idOf(q)+'"] .meter-unit-energy .token-track');
        if(el){el.innerHTML=ui.energyTokens(q.energy,q.energy);[...el.children].slice(q.max_energy).forEach(t=>t.classList.add('artOverflow'));}
      }
    });
  }
  function ringDiff([a,b]){
    if(!b)return 0;
    const [q,r]=a.pos.map((x,i)=>x-b.pos[i]);
    return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
  }
  function details(cls,html) {
    const dlg=place(document.body,'dialog',cls,html);
    dlg.querySelector('[data-close]').onclick=()=>dlg.close();
    dlg.onclose=()=>dlg.remove();
    dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
    dlg.showModal();
    return dlg;
  }
  function planarTabs(q) {
    const current=q.planarSide, opposite=current==='A'?'B':'A';
    return '<div class="face-pair">'+[current,opposite].map((s,i)=>
      '<div data-side="'+s+'" data-current="'+!i+'"><img alt="" src="./assets/section-'+s.toLowerCase()+'.png">'+
      '<div><b>'+s+' 面</b><small>'+(i?'翻面后':'当前')+'</small></div></div>').join('')+'</div>';
  }
  function showFleet(i){
    const crew=seat(state,i),q=crew[0],id=civ(q),profile=ui.profiles[id];
    const rows=profile.skills.map(([name,,rule],j)=>{
      const known=!j||q.tech.includes(name);
      return '<li data-talent="'+j+'" data-unlocked="'+known+'"><div><strong>'+esc(name)+'</strong><p>'+esc(rule)+'</p></div>'+
        '<span>'+(!j?'基础':known?'已学习':'未学习')+'</span></li>';
    }).join('');
    const dlg=details('ability-sheet','<article><aside><div class="ability-cover"><img alt="" src="./assets/civ-'+id+'.webp">'+
      '<div><small>'+pad(i+1)+' 席 · 种族技能</small><h2>'+races[q.race]+'</h2></div></div><div class="ability-tools">'+
      (q.planarSide?planarTabs(q):'')+crew.map(h=>'<p><b>'+who(h)+' 舰</b> · 装备 '+h.gearCount+'/'+h.capacity+
        '<br>'+esc(h.gear?.join(' · ')||(h.gearCount?'未公开':'空'))+
        (h.face?'<br>背面 · '+esc(h.face.join(' · ')||'空'):'')+'</p>').join('')+
      (id==='cloud'?'<button data-tether-demo>▷ 磁力链 · 高度演示</button>':'')+'</div></aside>'+
      '<div class="ability-list"><header><strong>技能与天赋</strong><button class="ability-close" data-close>返回 ×</button></header><ol>'+rows+'</ol></div></article>');
    dlg.style.setProperty('--civ',colors[q.race]);
    if(id==='cloud')dlg.querySelector('[data-tether-demo]').onclick=()=>ui.showTetherDemo();
  }
  pilots.addEventListener('click',e=>{
    const fleet=e.target.closest('[data-fleet]');
    if(fleet)return showFleet(+fleet.dataset.fleet);
    inspectEquipment(e);
  });
  $('gear').addEventListener('click',inspectEquipment);
  function inspectEquipment(e){
    const item=e.target.closest('[data-inspect-equipment]');
    if(item){
      const [id,i]=item.dataset.inspectEquipment.split('-').map(Number);
      const q=ship(state,id),name=q.gear[i];
      const dlg=details('equipment-detail','<div class="equipment-art"></div><div class="equipment-copy">'+
        '<p class="equipment-owner">'+who(q)+' 舰 · 装备 '+q.gearCount+'/'+q.capacity+'</p><h2>'+esc(name)+'</h2>'+
        (window.gearBook?.rackInfo(q,i) ?? '<p>'+esc(notes[name]||name)+'</p>')+'<button data-close>关闭</button></div>');
      dlg.querySelector('.equipment-art').append(window.legacyFace((i>=q.labels.length?'adv:':'eq:')+name.split(' · ')[0]));
    }
  }
  pilots.addEventListener('click', e => {
    const node = e.target.closest('[data-locate]');
    if (!node) return;
    const target = ship(state, Number(node.dataset.locate));
    if (target?.pos) window.starview.focus(target.pos);
  });
  function piles(f,p) {
    const wrap = document.createElement('template');
    wrap.innerHTML = ui.drawPiles({standardRemaining:f.basic_left, premiumPile:{
      remaining:f.advanced_left,artifactInPile:f.artifact === 'deck'
    }});
    deck.replaceWith(wrap.content.firstElementChild);
    deck = main.querySelector('.draw-piles');
    if (f.artifact !== 'deck') deck.querySelector('.premium-pile').textContent =
      f.artifact === 'sealed' ? '击毁守护者后，神器洗入高级牌堆' : $('core').textContent;
    else if (p.bound) deck.querySelector('.premium-pile').textContent='本席已锚定，摸牌时跳过神器';
  }
  function goal(f,p) {
    const carrier = f.players.find(x => x.artifact);
    const sealed = f.artifact === 'sealed';
    const target = $('objective');
    const owner = carrier || f.players.find(q=>q.seat===f.me);
    const gate = f.homeGates?.[owner.seat];
    const own = owner.seat === f.me;
    gateKey.hidden = !gate;
    $('objectives').firstChild.nodeValue = gate ? newGoal : oldGoal;
    ending.escape = gate ? '已向母星上传神器权限' : '携带神器撤离';
    locateGate.hidden = !gate || f.done;
    if (gate && !f.done) {
      const gap=ring([owner.pos[0]-gate[0],owner.pos[1]-gate[1]]);
      const name=pad(owner.seat+1)+' 席出生虫洞';
      locateGate.textContent=carrier ? '定位 '+pad(owner.seat+1)+' 虫洞 · '+(gap?'距 '+gap+' 格':'已抵达') : '定位 '+name;
      locateGate.title=carrier ? who(owner)+' 舰距本席虫洞 '+gap+' 格（直线距离）' : '定位我方出生虫洞';
      locateGate.style.color=colors[owner.race];
      locateGate.onclick=()=>window.starview.focus(gate);
    }
    const task = f.done ? $('phase').textContent : p.bound ? '成为最后的幸存者' : carrier ?
      (own ? (gate ? who(carrier)+' 舰返航上传权限' : '携神器前往最外圈') : '拦截 '+who(carrier)+' 舰') :
      sealed ? '击毁中央守护者' : f.artifact === 'deck' ? '抽高级牌寻找神器' : '拾取掉落的神器';
    const detail = f.done ? ending[f.ending] : carrier && gate ?
      (carrier.syncing?'神器同步中':'神器已同步')+(own?' · 预留 1 能量':' · 同格无法阻止上传') :
      p.bound ? '已锚定，无法获得神器' : sealed ? $('boss').textContent.split(' · ')[0] :
      carrier && own ? (carrier.syncing?'同步中，留 1 能量撤离':'已同步，留 1 能量撤离') : $('core').textContent;
    target.innerHTML = '<strong>'+esc(task)+'</strong><span>'+esc(detail)+'</span>';
    target.onclick = () => carrier ? window.starview.focus(carrier.pos) :
       sealed ? window.starview.focus([0,0]) : window.starview.fit();
    target.title = carrier ? '定位携带者' : sealed ? '定位守护者' : '查看全图';
    mission.classList.toggle('danger',!!$('alerts').querySelector(':scope > :not(details)'));
  }
  function turn(f,p) {
    const rule=f.slotsByHP?'每艘舰船的基础装备栏数等于生命上限。每提升 1 点上限，立即多 1 格。':
      '旧存档沿用原来的装备栏规则。生命上限升到 4、6、8 时各增加 1 格。新局的基础装备栏数等于生命上限。';
    $('slotRule').textContent=rule+'受伤不减格。蜂巢两舰分开计算。二维生命每面各有相同格数。智械每次机械飞升额外增加 1 格。';
    $('slots').title=rule;
    const acting = f.actor < 0 ? null : seat(f, f.actor)[0];
    $('roundNumber').textContent = pad(f.round);
    $('phaseText').textContent = f.playStep ? (acting?'电脑行动':'轮末结算') : f.done ? '对局结束' : f.locked ? '等待揭晓' :
      f.prompt && f.options.length ? '请响应' : standby(f) ? (acting ? '等待行动' : '轮末结算') :
      f.options.some(o=>o.key==='draw:cards') ? '摸牌阶段' : '你的行动';
    const shown = standby(f) ? acting : p;
    $('pilotName').textContent = shown ? (standby(f) ? pad(f.actor+1) : who(shown))+' '+races[shown.race] : '环境结算';
    $('pilotName').style.color = shown ? colors[shown.race] : '';
    const end = $('orders').querySelector('[data-command="end"]');
    $('finish').replaceChildren(...(end ? [end] : []));
    if (!$('machinePlan').hidden) {
      $('orders').querySelectorAll('[data-command^="draw:"]').forEach(el => {
        if ($('machinePlan').querySelector('[data-command="'+el.dataset.command+'"]')) el.remove();
      });
    }
    const auto = $('orders').querySelector('[data-command="auto"]');
    if (auto) {auto.textContent='托管本回合'; auto.title='让电脑处理本回合剩余操作并结束回合';}
    const pooled = p.connected ? seat(f,f.me).filter(x=>x.hp) : [p];
    const max = pooled.reduce((s,q)=>s+q.max_energy,0), n = p.energy_pool;
    energy.style.setProperty('--charge-count',Math.max(n,max));
    energy.dataset.empty=String(!n);
    energy.innerHTML = '<span>' + (pooled.length>1?'共享能量':'剩余能量') + '</span><div class="hand-energy-value">'+
      '<b>'+n+' <small>/ '+max+'</small></b></div><span class="token-track">'+
      ui.energyTokens(n, Math.max(n,max))+'</span>';
    energy.querySelectorAll('.resource-token').forEach((el,i)=>el.classList.toggle('artOverflow',i>=max));
    const movement = $('self').querySelector('.sbox');
    if (movement) movement.textContent = '剩余移动 '+Math.max(0,6-p.moved)+' / 6 格'+(p.boost?'　推进 '+p.boost:'');
    $('reach').textContent = '射程 '+p.reach;
    if (!standby(f)) {
      const shot = f.options.some(o=>o.hp);
      const walk = f.options.some(o=>o.key.startsWith('walk:'));
      const loot = f.loot.some(([pos])=>f.options.some(o=>o.key.startsWith('walk:') && String(o.pos)===String(pos)));
      const advice = loot ? '驶入掉落格拾取战利品。' : shot ? '点橙框目标射击。击毁野怪后驶入该格拾取掉落。' :
        walk ? '单击预览航线，双击移动。经过问号会停航。' : '查看手牌和可用技能，或结束回合。';
      $('orderHelp').firstChild.textContent = aiming ? '点选高亮格确定范围。' : advice;
    }
  }
  const defaultMessage = tableMessage;
  tableMessage = (f, action='') => {
    if (f.done || f.locked || f.prompt || standby(f) || f.options.some(o=>o.key==='draw:cards')) {
      defaultMessage(f);
    } else if (aiming) {
      message('点高亮目标发动技能，或取消瞄准。');
    } else if (action.startsWith('pick:')) {
      const hand = ship(f, f.active)?.hand, card = hand?.at(-1);
      const canFit = f.options.some(o=>o.install && o.index === hand?.length-1);
      message(/^(eq|adv):/.test(card) ? '「'+card.split(':')[1]+'」已加入手牌。'+
        (canFit ? '点击该牌安装，或留到以后。' : '暂时无法安装，点击该牌查看条件。') : '制造完成。');
    } else if (action.startsWith('install:')) {
      message('装备已安装。');
    } else {
      message('');
    }
  };
  window.renderBattle = (f,p) => {
    renderCrew(f,p);
    window.refreshPings(f);
    legend.innerHTML='<span class="question-key"><b>?</b> 事件 ×'+f.events.length+'</span><span>移动范围</span>';
    if(p.planarSide){
      const btn=$('plane').querySelector('[data-command="plane:flip"]');
      if(btn){
        btn.innerHTML=planarTabs(p)+'<span>翻面</span>';
        btn.title='当前 '+p.planarSide+' 面，翻面后启用 '+(p.face.join('、')||'空装备栏');
      }else if(!$('plane').querySelector('.face-pair'))$('plane').insertAdjacentHTML('afterbegin',planarTabs(p));
    }
    fan.style.setProperty('--hand-count',Math.max(p.hand.length,1));
    if(!p.connected && p.race!=='hive')heading.firstChild.textContent=races[p.race]+'的手牌';
    else heading.firstChild.textContent='手牌';
    piles(f,p);
    turn(f,p);
    goal(f,p);
    window.fanTurn(f,p);
    window.reportTurn(f,p);
    window.renderResponses?.(f,p);
    window.renderMotion?.(f,p);
    window.renderIntents?.(f,p);
  };
})();
