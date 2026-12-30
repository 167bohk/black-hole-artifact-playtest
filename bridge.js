/* Beta battle view. Frontier still owns all commands, choices and seat visibility. */
(() => {
  'use strict';
  const ui = window.BetaUI;
  const main = document.querySelector('main');
  const side = $('sidebar');
  const scene = $('stage');
  const left = main.querySelector('aside');
  const header = document.querySelector('header');
  const place = (parent, tag, cls, html) => {
    const el = document.createElement(tag);
    el.className = cls;
    el.innerHTML = html || '';
    parent.append(el);
    return el;
  };
  document.body.classList.add('app-shell', 'battle-screen');
  main.className = 'battlefield';
  scene.classList.add('table');
  main.style.setProperty('--sector-sky', 'url("' + ui.createStarfield() + '")');
  header.className = 'hud-bar';
  const brand = header.querySelector('.title');
  brand.replaceChildren($('station'));
  brand.insertAdjacentHTML('afterbegin', '<a href="./" aria-label="返回大厅" title="回到大厅，可重返本局">' +
    ui.orbitMark + '<strong>黑洞神器</strong></a>');
  const guide = place(document.body,'dialog','manual',
    '<div class="row"><h2>操作说明</h2><button>关闭</button></div>' +
    '<h3>如何取胜</h3><div id="goalCopy"></div><h3>星图与手牌</h3>' +
    '<p>点绿色格移动，点橙框目标射击，点蓝框格跃迁。击毁野怪后，驶入掉落格拾取战利品。经过问号会触发事件。</p>' +
    '<p>桌面可用滚轮缩放、拖动星图或按 WASD 平移。点上方席位名定位舰船。指向手牌查看效果，点选或拖到高亮目标，按 Esc 取消选牌。</p>' +
    '<h3>响应设置</h3><div id="guardOptions"></div>');
  guide.querySelector('button').onclick = () => guide.close();
  $('goalCopy').append($('objectives'));
  $('guardOptions').append($('scope'));
  $('guardOptions').insertAdjacentHTML('afterend','<p>顶栏的「自选防御」默认开启。关闭后，系统代你应对单发射击、部分技能和野怪攻击。切换只影响后续响应。</p>');
  guide.append($('notice'), $('shieldNote'));
  const openGuide = place(header.querySelector('.meta'),'button','guide-button','操作说明');
  openGuide.onclick = () => guide.showModal();
  openGuide.after($('restart'));
  const pilots = place(main,'section','pilots sidebar');
  pilots.setAttribute('aria-label','四席舰队');
  let deck = place(main,'section','draw-piles');
  const feed = place(main,'section','sidebar log',
    '<div class="log-toolbar"><button aria-expanded="true">战斗日志 ▾</button></div>');
  $('log').previousElementSibling.remove();
  feed.firstChild.append($('recordPlay'));
  feed.append($('log'));
  feed.querySelector('button').onclick = e => {
    $('log').hidden = !$('log').hidden;
    e.currentTarget.textContent = '战斗日志 ' + ($('log').hidden ? '▸' : '▾');
    e.currentTarget.setAttribute('aria-expanded', String(!$('log').hidden));
  };
  const hand = $('hand').parentElement;
  hand.classList.add('hand-zone');
  main.append(hand);
  const energy = place(main,'section','hand-energy meter-energy');
  const rail = place(main,'div','battle-rail');
  rail.append(side);
  side.className = 'decision-dock';
  const head = place(side,'div','turn-line',
    '<span class="round-stamp"><b id="roundNumber"></b>轮次</span>' +
    '<div><span id="phaseText"></span><strong id="pilotName"></strong></div><div id="finish"></div>');
  side.prepend(head, $('message'));
  const gear = $('gear').parentElement;
  gear.classList.add('loadout');
  side.append(gear, $('orders'));
  const vitals = $('self').parentElement;
  vitals.classList.add('fleet-state');
  side.insertBefore(vitals, $('availableOrders'));
  side.insertBefore($('allies'), $('availableOrders'));
  const mission = place(main,'section','mission',
    '<button id="objective" title="定位目标"></button>' +
    '<div class="map-key"><span>移动</span><span>射击</span><span>跃迁</span></div>');
  mission.append($('warnings'));
  left.remove();
  const key = place(scene, 'details', 'map-symbols','<summary>图例</summary>');
  scene.append($('artZoom'));
  key.append(scene.querySelector('.legend'));
  key.querySelector('.legend span:nth-child(5) b').innerHTML =
    '<svg width="18" height="18" viewBox="-10 -10 20 20"><use href="#beta-question"/></svg>';
  key.querySelector('.legend span:nth-child(6)').lastChild.textContent = '野怪血量';
  key.querySelector('.legend span:nth-child(6) b').textContent = '矿2';
  document.querySelector('footer').hidden = true;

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
    if (q.artifact) return '持有神器';
    if (q.shield) return '护盾 '+q.shield;
    if (q.protected) return '受保护';
    if (q.race === 'cloud') return '第 '+q.altitude+' 层';
    return '';
  }
  function hull(q) {
    const body = document.createElement('span');
    body.innerHTML = ui.hullMeters({hp:q.hp, maxHp:q.max_hp, energy:q.energy, maxEnergy:q.max_energy}) +
      ui.damageMeter(q.damage_points);
    if (q.energy > q.max_energy) {
      const track = body.querySelector('.meter-energy .token-track');
      track.innerHTML = ui.energyTokens(q.energy,q.energy);
      Array.from(track.children).slice(q.max_energy).forEach(t => t.classList.add('artOverflow'));
    }
    if (q.damage_points > 4) body.querySelector('.meter-damage b').firstChild.nodeValue = q.damage_points;
    return body.innerHTML;
  }
  function renderSeat(f, i, p) {
    const crew = seat(f,i), mine = i === f.me;
    const q = crew.find(x => x.hp) || crew[0];
    const active = i === f.actor && !f.done;
    const role = mine ? '你' : f.humans.includes(i) ? '玩家' : '电脑';
    const status = crew.length === 1 ? statusOf(q) : '';
    const select = '<button class="pilot-select" data-locate="'+q.id+'" title="定位舰船"><strong>' +
      pad(i+1) + ' ' + races[q.race] + '</strong></button>';
    const top = '<span class="pilot-head">' + select + '<span class="pilot-role">' +
      [role,status].filter(Boolean).join(' · ') + '</span></span>';
    const summary = mine ? p.hand.length + ' 张手牌　' + $('slots').textContent :
      (q.tech || []).join(' · ') || '尚未学习科技';
    const stores = '<span class="pilot-sub" title="' + esc(summary) + '">' + esc(summary) + '</span>';
    let readout;
    if (crew.length === 2) {
      readout = crew.map(h => {
        const swap = mine && h.id !== p.id && f.options.some(o => o.key === 'next');
        const cmd = swap ? 'data-command="next"' : 'data-locate="'+h.id+'"';
        return '<button '+cmd+' class="hull-row'+(mine && h.id === p.id ? ' chosen' : '')+
          '" title="'+(swap?'切换控制':'定位')+'"><b>'+(h.id===4?'B':'A')+'</b>' +
          meter('生命',h.hp,h.max_hp,'#75e8cc') + meter('能量',h.energy,h.max_energy,'#75e8cc') +
          '<span>'+(statusOf(h) || (mine ? '牌 '+h.hand.length : ''))+'</span></button>';
      }).join('') + '<span class="hive-foot">' +
        (mine ? (p.connected ? '已连接' : '未连接') : stores) +
        '<span>伤害点 ' + q.damage_points + '/4</span></span>';
    } else {
      readout = '<span class="pilot-meters">'+hull(q)+
        (mine ? ui.rangeMeter(p.reach) : '<span class="public-tech">科技　'+(q.tech || []).length+'</span>') +
        '</span>' + stores;
    }
    return '<article class="pilot'+(active?' active':'')+(q.hp?'':' eliminated')+
      '" style="--pilot:'+colors[q.race]+'">' + (active?'<b class="turn-flag">当前回合</b>':'') +
      top + readout + '</article>';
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
    const task = f.done ? $('phase').textContent : p.bound ? '成为最后的幸存者' : carrier ?
      (carrier.seat === f.me ? '携神器前往最外圈' : '拦截 '+who(carrier)+' 舰') :
      sealed ? '击毁中央守护者' : f.artifact === 'deck' ? '抽高级牌寻找神器' : '拾取掉落的神器';
    const detail = p.bound ? '已锚定，无法获得神器' : sealed ? $('boss').textContent.split(' · ')[0] :
      carrier?.seat === f.me ? (carrier.syncing?'同步中，留 1 能量撤离':'已同步，留 1 能量撤离') : $('core').textContent;
    target.innerHTML = '<strong>'+esc(task)+'</strong><span>'+esc(detail)+'</span>';
    target.onclick = () => carrier ? window.starview.focus(carrier.pos) :
       sealed ? window.starview.focus([0,0]) : window.starview.fit();
    target.title = carrier ? '定位携带者' : sealed ? '定位守护者' : '查看全图';
    mission.classList.toggle('danger',!!$('alerts').querySelector(':scope > :not(details)'));
  }
  function turn(f,p) {
    const acting = f.actor < 0 ? null : seat(f, f.actor)[0];
    $('roundNumber').textContent = pad(f.round);
    $('phaseText').textContent = f.done ? '对局结束' : f.locked ? '等待揭晓' :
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
    energy.innerHTML = '<div>' + (pooled.length>1?'共享能量':'剩余能量') +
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
        walk ? '点绿色格移动，进入问号格探索事件。' : '查看手牌和可用技能，或结束回合。';
      $('orderHelp').firstChild.textContent = aiming ? '点选高亮格确定范围。' : advice;
    }
  }
  const defaultMessage = tableMessage;
  tableMessage = f => {
    if (f.done || f.locked || f.prompt || standby(f) || f.options.some(o=>o.key==='draw:cards')) {
      defaultMessage(f);
    } else if (aiming) {
      message('点高亮目标发动技能，或取消瞄准。');
    } else {
      message('');
    }
  };
  window.renderBattle = (f,p) => {
    pilots.innerHTML = [0,1,2,3].map(i=>renderSeat(f,i,p)).join('');
    piles(f,p);
    turn(f,p);
    goal(f,p);
    window.fanTurn(f,p);
    window.reportTurn(f,p);
    window.renderResponses?.(f,p);
    window.renderMotion?.(f,p);
  };
})();
