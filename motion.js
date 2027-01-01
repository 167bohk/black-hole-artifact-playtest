/* Adapt the seat's public history and private draw counts to Beta's renderers.
 * The old renderer handles animation, timers and reduced motion. No local rules. */
(() => {
  'use strict';
  const ui = window.BetaUI;
  const map = $('map'), objects = $('objects'), ns = map.namespaceURI;
  const idOf = p => 'p' + (p.seat + 1) + (p.id === 4 ? 'b' : '');
  const civOf = p => p.race === 'devoted' ? 'devout' : p.race;
  const premium = new Set(['enhancedShoot','enhancedDodge','enhancedRepair','energyDrain','remoteControl','supplyCrate','clone']);
  const face = id => {
    const el = window.legacyFace(id);
    el.classList.add('print-face');
    if (window.frontierTips?.[id]) {
      const text = document.createElement('span');
      text.className = 'face-text';
      text.textContent = window.frontierTips[id];
      el.querySelector('.artName').append(text);
    }
    return el.outerHTML;
  };
  // PlayedCards looks up the original language table. Frontier-only cards
  // stay in the hand / log instead of being given an unrelated legacy face.
  const printed = id => Object.hasOwn(cards,id) && !['jump','clone','free'].includes(id);
  const self = new Set(['repair','enhancedRepair','supplyCrate','fuelTank','foresight','dodge','enhancedDodge']);
  const reaction = new Set(['dodge','enhancedDodge','hack']);
  const roomView = (f,p) => {
    const players = {};
    for (const pilot of f.players) {
      const id = idOf(pilot);
      const owner = 'p' + (pilot.seat + 1);
      players[id] = {id, ownerId:id !== owner ? owner : undefined, civ:civOf(pilot),
        name:pad(pilot.seat+1)+' '+races[pilot.race]+(pilot.id===4?' B':''),
        position:String(pilot.pos), altitude:pilot.altitude || 0, flipped:pilot.planarSide==='B',
        eliminated:!pilot.hp, hand:[]};
    }
    return {seat:'p'+(f.me+1), shipId:idOf(p), revision:f.revision, handCounts:{},
      state:{players, log:[]}, settings:{botStepMs:f.readMs || 1550}, roomMusic:{serverNow:Date.now()}};
  };
  const playOf = (f,cardId,actor,target) => {
    const caster = ship(f,actor);
    if (!caster || !printed(cardId)) return;
    const targets = (Array.isArray(target) ? target : [target]).map(id=>ship(f,id)).filter(Boolean);
    if (!targets.length && self.has(cardId)) targets.push(caster);
    return {cardId, casterId:idOf(caster), targetIds:targets.map(idOf), response:reaction.has(cardId)};
  };
  function colorsFor(root,f) {
    for (const q of f.players) root.style.setProperty('--seat-' + idOf(q), colors[q.race]);
  }
  window.pendingArt = (f,p,root,cardId,actor,target) => {
    const cast = playOf(f,cardId,actor,target);
    if (!cast) return false;
    const room = roomView(f,p);
    room.responseCard = cast;
    room.state.pending = {kind:['shoot','enhancedShoot'].includes(cardId) ? 'damageResponse' :
      cardId === 'standoff' ? 'standoffBid' : 'hackWindow', actorId:room.shipId, data:{}};
    root.classList.add('beta-pending');
    colorsFor(root,f);
    root.replaceChildren();
    new ui.PlayedCards(face).attach(root,room);
    return true;
  };

  const stage = document.createElement('div');
  stage.className = 'played-card-stage last-play';
  stage.hidden = true;
  document.querySelector('.battlefield>.log').append(stage);
  const display = new ui.PlayedCards(face);
  // Beta's own card timer runs independently of paused presentation time.
  // Hold its painted face until the viewer advances to the next step.
  let held;
  window.holdPlayedCard=hold=>{
    if(!hold){held?.remove();held=null;stage.style.visibility='';return;}
    if(held||stage.hidden)return;
    held=stage.cloneNode(true);
    held.setAttribute('aria-hidden','true');
    held.classList.add('paused-card');
    stage.after(held);
    stage.style.visibility='hidden';
  };
  function showPlay(f,p,plays,prev) {
    if (f.prompt || f.done) {display.reset(); return;}
    if (!plays.length) return;
    const [seq,id,actor,target,,pos] = plays.at(-1);
    const play = playOf(f,id,actor,target);
    if (!play) return;
    const room = roomView(f,p);
    const origin = f.plays.find(([n]) => n === seq - 1);
    if (play.response && origin && origin[3] === actor && !reaction.has(origin[1])) {
      play.source = playOf(f,origin[1],origin[2],origin[3]);
    }
    colorsFor(stage,f);
    room.revision=seq;
    room.cardPlays = [{revision:seq, at:room.roomMusic.serverNow, plays:[play]}];
    display.attach(stage,room);
    // A PvE shot is public even though the target has no pilot portrait.
    const to = stage.querySelector('.played-no-target b');
    if (to && pos && (id === 'shoot' || id === 'enhancedShoot')) {
      const mob = prev.mobs.find(([cell]) => String(cell) === String(pos)) ||
                  f.mobs.find(([cell]) => String(cell) === String(pos));
      to.textContent = mob?.[1] || point(pos);
    }
  }

  function deal(f,p,prev) {
    if (!prev && f.revision > 0) return; // Refresh never replays an old hand.
    const room = roomView(f,p);
    for (const q of seat(f,f.me)) {
      const counts = f.deals?.[q.id] || [0,0];
      const last = prev?.deals?.[q.id] || [0,0];
      const count = counts.map((v,i)=>v-last[i]);
      const id = idOf(q);
      room.handCounts[id] = q.hand.length;
      // Frontier's visible cards have positional IDs. Match retained copies
      // first, then animate only the confirmed draw count for each pile.
      const held = [...(prev ? ship(prev,q.id).hand : [])];
      const next = room.state.players[id].hand;
      q.hand.forEach((raw,i) => {
        const kept = held.indexOf(raw);
        if (kept >= 0) {held.splice(kept,1); return;}
        if (raw.startsWith('~') || raw.includes(':')) return;
        const deck = premium.has(raw) ? 'premium' : 'standard';
        next.push({instanceId:q.id+'-'+i, deck});
      });
      room.state.players[id].hand = next.reverse().filter(c=>count[Number(c.deck==='premium')]-- > 0).reverse();
      for (let i=0; i<room.state.players[id].hand.length; i++) {
        room.state.log.push({type:'cardDrawn',playerId:id,revision:f.revision});
      }
    }
    if (!room.state.log.length) return;
    const prior = document.createElement('div');
    prior.dataset.dealRevision = String(prev?.revision ?? -1);
    ui.animateHandDeal($('hand'), prior, room);
  }

  // Both maps use pointy axial coordinates. Project the original FX surface
  // into our nested SVG once so pan, zoom and orbit planning stay in sync.
  const image = ui.MAP_IMAGE;
  const [sx,sy] = [xy([1,0])[0]/image.columnStep,xy([0,1])[1]/image.rowStep];
  const ox = image.origin.x*sx, oy = image.origin.y*sy;
  const toMap = 'translate('+(-ox)+' '+(-oy)+') scale('+sx+' '+sy+')';
  const fromMap = 'scale('+(1/sx)+' '+(1/sy)+') translate('+ox+' '+oy+')';
  map.classList.add('map');
  // Nested SVG uses viewport *attributes* in Chromium. Keep the original
  // Beta viewBox and set the destination only when playEffects adds a layer.
  const viewport = (layer,x,y,w,h) => {
    layer.setAttribute('x',x);
    layer.setAttribute('y',y);
    layer.setAttribute('width',w);
    layer.setAttribute('height',h);
  };
  new MutationObserver(records=>{
    for (const record of records) for (const el of record.addedNodes) {
      if (el.classList?.contains('battle-fx')) viewport(el,-ox,-oy,image.width*sx,image.height*sy);
    }
  }).observe(map,{childList:true});
  const overlay = document.createElementNS(ns,'g');
  overlay.id = 'board-art';
  overlay.setAttribute('transform',toMap);
  overlay.setAttribute('pointer-events','none');
  // Orbit transitions look for movable art underneath #board-art. Its child
  // cancels the projection for the chart's own paths and fresh object layers.
  const chartSpace = document.createElementNS(ns,'g');
  chartSpace.setAttribute('transform',fromMap);
  objects.before(overlay);
  overlay.append(chartSpace);
  chartSpace.append(objects);
  const board = {hexes:{}};
  for (const {dataset:{cell}} of map.querySelectorAll('[data-cell]')) {
    const [q,r] = cell.split(',').map(Number);
    board.hexes[cell] = {q,r,terrain:'space'};
  }
  function register(f) {
    for (const q of f.players) {
      const ship = map.querySelector('[data-star-hull="'+q.id+'"]');
      if (!ship) continue;
      ship.parentNode.dataset.hex = q.pos;
      ship.dataset.ship = idOf(q);
      const image = ship.querySelector('.artShip');
      image.classList.add('ship-art');
      image.dataset.vessel = q.race === 'hive' ? (q.id===4 ? 'hive-b' : 'hive-a') : civOf(q);
    }
    overlay.querySelector('.tether-overlay')?.remove();
    if (!f.links?.length) return;
    for (const cell of Object.values(board.hexes)) cell.terrain = 'space';
    for (const [pos,type] of f.terrain) board.hexes[pos].terrain = type;
    board.hexes['0,0'].terrain = 'blackHoleCore';
    const room = roomView(f,ship(f,f.active) || f.players[f.me]);
    const tethers = f.links.map(([a,b])=>({targetId:idOf(ship(f,b)),anchor:{kind:'player',playerId:idOf(ship(f,a))}}));
    const svg = ui.tetherOverlay({...room.state,board,activePlayerId:room.shipId,tethers,questions:f.events.map(String)});
    chartSpace.insertAdjacentHTML('beforebegin',svg);
    const layer = overlay.querySelector('.tether-overlay');
    if (layer) viewport(layer,0,0,image.width,image.height);
  }

  let turning;
  function orbit(f,prev,line) {
    if (line) turning = {rings:[line[4],line[6]].filter(Boolean),amount:line[5],prev,until:performance.now()+1350};
    if (!turning) return;
    if (performance.now() > turning.until || (prev && !line)) {
      turning = undefined;
      ui.clearOrbitTransition();
      return;
    }
    // Beta applies an animation to the feature of each hex. Group the art at
    // that hex, leaving hit paths and stationary ships in their real positions.
    const grouped = new Map();
    for (const node of Array.from(objects.children)) {
      if (node.tagName !== 'g' || !node.transform.baseVal.numberOfItems) continue;
      const hull = node.querySelector('[data-star-hull]');
      const m = node.transform.baseVal.getItem(0).matrix;
      const r = Math.round(m.f/xy([0,1])[1]), q = Math.round(m.e/xy([1,0])[0]-r/2);
      const target = hull && ship(f,Number(hull.dataset.starHull));
      const pos = target ? target.pos : [q,r];
      if (!turning.rings.includes(ring(pos))) continue;
      if (target && String(ship(turning.prev,target.id).pos) === String(pos)) continue;
      const id = String(pos);
      if (!grouped.has(id)) {
        const scale = document.createElementNS(ns,'g');
        const feature = document.createElementNS(ns,'g');
        const native = document.createElementNS(ns,'g');
        scale.setAttribute('transform',toMap);
        native.setAttribute('transform',fromMap);
        feature.dataset.featureHex = id;
        node.before(scale);
        scale.append(feature);
        feature.append(native);
        grouped.set(id,native);
      }
      grouped.get(id).append(node);
    }
    ui.renderOrbitTransition(map,board,line ? turning : undefined);
    const track = overlay.querySelector('.orbit-track');
    if (track) overlay.prepend(track);
  }

  // Public logs are a moving window. A render, camera change or a poll
  // without a new decision is not a second play of the same animation.
  function newLines(before,after) {
    const a = before.map(x=>JSON.stringify(x)), b = after.map(x=>JSON.stringify(x));
    let n = Math.min(a.length,b.length);
    while (n && !a.slice(-n).every((v,i)=>v===b[i])) n--;
    return after.slice(n);
  }
  const shots = {shoot:'shot',enhancedShoot:'doubleShot',hack:'counter',dodge:'dodge',
    enhancedDodge:'shield',breacherMissile:'missile',voidPhase:'phase',plunder:'raid',magneticTether:'tether',
    droneSwarm:'swarm',ancientDefenseBeam:'beam',signalInterference:'signal',remoteControl:'signal',
    energyDrain:'energyDrainHit',supplyCrate:'supply',harvestDay:'supply'};
  // Only the resolved public log carries both amounts. Locked ballots stay hidden.
  function showBids(f,a,b,c,d) {
    document.querySelector('[data-standoff-result]')?.remove();
    const players=Object.fromEntries([a,b].map(id=>[id,{name:name(f,id)}]));
    document.body.insertAdjacentHTML('beforeend',ui.showBids({players},[
      {playerId:a,amount:c},{playerId:b,amount:d}]));
    const banner=document.querySelector('[data-standoff-result]');
    banner.style.top=Math.ceil(document.querySelector('.pilots').getBoundingClientRect().bottom+8)+'px';
    const outcome=document.createElement('strong');
    outcome.textContent=c===d?'平手 · 双方各结算 1 点伤害':name(f,c<d?a:b)+' 结算 '+Math.abs(c-d)+' 点伤害';
    banner.append(outcome);
    setTimeout(()=>banner.remove(),4100);
  }
  function battle(f,prev,plays,logs) {
    const cues = [];
    const emit = (kind,at,to,amount,actor) => {
      const pilot = ship(f,actor);
      if (kind && at) cues.push({kind,at:String(at),to:to ? String(to) : undefined,amount,playerId:pilot && idOf(pilot)});
    };
    for (const [,id,a,b,from,to] of plays) {
      if (id === 'ancientDefenseBeam') {
        if (to) cues.push({kind:'beam',at:String(from),to:String(to),
          cells:ui.beamHexes(board,String(from),String(to))});
      } else if (id === 'droneSwarm') {
        if (to) cues.push({kind:'swarm',at:String(to),cells:Object.keys(board.hexes).filter(key => {
          const cell = board.hexes[key];
          return ring([cell.q-to[0],cell.r-to[1]]) <= 2;
        })});
      } else if (id === 'voidPhase') emit('phase',to || from);
      else if (id === 'plunder') emit('raid',to,from);
      else if (id !== 'shoot' || to) emit(shots[id],from,to,undefined,b);
    }
    for (const [,,tag,a,b,c,d] of logs) {
      const at = ship(f,a)?.pos;
      switch (tag) {
        case '野怪': emit('impact',c,null,d); break;
        case '承伤': emit('impact',at,null,b,a); break;
        case '打捞': case '领取补给': case '截获补给': emit('supply',at); break;
        case '能量衰减': if (!b) emit('energyDrainReset',at,null,0,a); break;
        case '暗标':
          showBids(f,a,b,c,d);
          break;
        case '重返': case '再生': emit('respawn',at); break;
        case '神器': emit('artifactFlare',b,null,0,a); break;
        case '升级舰体': case '制造': case '科技': emit('equip',at); break;
      }
    }
    for (const actor of f.crafted || []) emit('equip',ship(f,actor).pos);
    const moves = window.botTail?.get(f)?.moves || f.moves || [];
    for (const [,,,id,kind,a,b] of moves) {
      const jump = kind === 'jump' && ui.relayJumpRoute(String(a),String(b)).length;
      emit(jump ? 'jump' : ['forced','remote'].includes(kind) ? 'forcedMove' : 'move',a,b,0,id);
    }
    for (const q of f.players) {
      const before = ship(prev,q.id);
      if (q.hp > before.hp && before.hp > 0) emit('heal',q.pos,null,q.hp-before.hp);
      if (q.energy > before.energy && f.actor === prev.actor && f.round === prev.round) {
        emit('energy',q.pos,null,q.energy-before.energy);
      }
    }
    for (const [a,b] of prev.links || []) {
      if (f.links?.some(([i,j])=>i===a && j===b)) continue;
      const start = ship(f,a), end = ship(f,b);
      if (start.hp && end.hp) emit('tetherBreak',start.pos,end.pos);
    }
    const sounds = [];
    if (logs.some(line=>line[2]==='沉没')) sounds.push('death');
    if (f.done && !prev.done) sounds.push('victory');
    if (logs.some(line=>line[2]==='斗转星移') ||
        f.players.some(q=>q.planarSide && q.planarSide!==ship(prev,q.id).planarSide)) sounds.push('skill');
    if (Object.entries(f.deals||{}).some(([i,n])=>n.some((v,j)=>v>(prev.deals?.[i]?.[j]||0)))) sounds.push('draw');
    ui.soundAction(ui.soundsForFrame({cues,sounds}));
    return ui.playEffects(cues, f.fxScale || 1);
  }
  let last;
  window.renderMotion = (f,p) => {
    register(f);
    if (last && last.me === f.me && last.revision === f.revision && last.playStep === f.playStep) {
      orbit(f);
      return;
    }
    const prev = last && last.me === f.me && last.revision <= f.revision ? last : null;
    last = f;
    deal(f,p,prev);
    if (!prev) {
      ui.clearEffects();
      ui.clearOrbitTransition();
      display.reset();
      turning = undefined;
      return;
    }
    const plays = (f.plays || []).filter(([seq])=>seq>(prev.plays?.at(-1)?.[0] || 0));
    const tail=window.botTail?.get(f);
    const logs = tail?.logs || f.stepLogs || newLines(prev.logs,f.logs);
    ui.syncAttention(f.prompt && f.options.length ? {key:'response'+f.revision,sound:'responseNeeded'} :
      f.actor===f.me && prev.actor!==f.me ? {key:'turn'+f.round,sound:'yourTurn'} : undefined);
    if (tail?.skipped) {display.reset();ui.clearEffects();ui.clearOrbitTransition();turning=undefined;return;}
    orbit(f,prev,logs.findLast(line=>line[2]==='斗转星移'));
    showPlay(f,p,plays,prev);
    const duration=battle(f,prev,plays,logs);
    if(f.playStep)f.effectMs=duration;
  };
  window.freshBattleLines=newLines;
})();
