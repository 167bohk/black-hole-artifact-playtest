/* Beta's camera and confirmation gestures, adapted to Frontier's SVG and
 * per-seat walk options. The server resolves each landing independently. */
(() => {
  'use strict';
  const map = $('map'), stage = $('stage'), main = document.querySelector('main');
  if (!map || !window.helm11 || window.starview) return;
  const ui = window.BetaUI;
  const mobile = matchMedia('(max-width: 780px)');
  const orbit = () => map.classList.contains('pickOrbit');
  const cells = new Map(Array.from(map.querySelectorAll('.hit'), el => [el.dataset.cell,el]));
  const coords = new Map(Array.from(cells.keys(), id => [id,id.split(',').map(Number)]));
  const neighbours = new Map();
  for (const [id,[q,r]] of coords) {
    neighbours.set(id, ui.adjacentHexIds({q,r}).filter(key => cells.has(key) && key !== '0,0'));
  }

  // Keep the fixed header controls outside the transformed map.
  const port = map.closest('.artViewport');
  port.insertAdjacentHTML('beforeend', ui.mapControls());
  const controls = port.querySelector('.map-camera');
  controls.insertAdjacentHTML('beforeend',
    '<button type="button" data-map-zoom="home" title="定位当前操控的舰船" aria-label="定位我舰">' +
    '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/>' +
    '<path d="M10 0v5M0 10h5M10 20v-5M20 10h-5"/><circle cx="10" cy="10" r="1.5"/></svg></button>');
  const locate = controls.querySelector('[data-map-zoom="home"]');
  let mine;
  const hideTip = () => { $('tip').style.display = 'none'; };
  function focus(pos, zoom = 'maximum') {
    const cell = cells.get(String(pos));
    if (!cell || orbit()) return;
    if (mobile.matches) {
      if (!port.classList.contains('artZoomed')) $('artZoom').click();
      cell.scrollIntoView({block:'center',inline:'center'});
    } else viewport.focusOn(cell,zoom);
  }
  function home() { if (mine) focus(mine.pos); }
  function fit() {
    if (mobile.matches && port.classList.contains('artZoomed')) $('artZoom').click();
    viewport.reset();
  }
  window.starview = {focus,home,fit};
  main.addEventListener('click', e => {
    if (locate.contains(e.target)) {
      e.stopImmediatePropagation();
      home();
    }
  },true);
  // An orbit drag belongs to the ship ability, never to the viewport.
  for (const name of ['pointerdown','wheel']) stage.addEventListener(name,e => {
    if (orbit() || mobile.matches) e.stopPropagation();
  });
  const viewport = new ui.MapViewport(main,hideTip);
  viewport.attach(stage);
  const circuit = document.createElementNS(map.namespaceURI,'polygon');
  circuit.id = 'starCircuit';
  $('objects').before(circuit);
  map.append($('objects'));
  const sprite = vessel;
  vessel = (p,active) => '<g data-star-hull="'+p.id+'">'+sprite(p,active)+'</g>';
  const mark = document.createElementNS(map.namespaceURI,'g');
  mark.id = 'starMark';
  mark.setAttribute('aria-hidden','true');
  mark.innerHTML = `
    <defs><path id="starCorners" vector-effect="non-scaling-stroke" d="M-16-8v-6h6 M10-14h6v6 M16 10v6h-4 M-12 16h-4v-6"/></defs>
    <use href="#starCorners"/><use href="#starCorners"/>
    <g><path d="M-10-21H10V-5H4L0 0 -4-5H-10Z"/><text y="-8" text-anchor="middle">你</text></g>`;
  map.append(mark);
  map.querySelector('defs').insertAdjacentHTML('beforeend',
    '<pattern id="helm-range" patternUnits="userSpaceOnUse" width="7" height="7">'+
    '<rect width="7" height="7" fill="#12bf965f"/><circle cx="3.5" cy="3.5" r=".85" fill="#076e6280"/></pattern>'+
    '<pattern id="helm-step" width="1" height="1" viewBox="-16 -18.47 32 36.94">'+
    '<rect x="-16" y="-18.47" width="32" height="36.94" fill="#0bb6a895"/>'+
    '<circle r="4" fill="#064f52"/></pattern>');
  // Point in from outside the chart at spawns. Elsewhere prefer a clear
  // neighbour so the label leaves monster names and the next step visible.
  let occupied = new Set();
  function badgeDirection() {
    const [q,r] = mine.pos;
    const free = (x,y) => !occupied.has(String([q+x,r+y])) && !plannedMove.includes(String([q+x,r+y]));
    if (Math.abs(r) === 12 && (q === 0 || q === -r)) return Math.sign(q+r/2);
    if (r > -12 && free(0,-1) && free(1,-1)) return 0;
    if (free(-1,0)) return -1;
    if (free(1,0)) return 1;
    if (free(-1,1) && free(0,1)) return 2;
    return 0;
  }
  function highlight() {
    const hull = mine && map.querySelector('[data-star-hull="'+mine.id+'"]');
    mark.style.display = hull ? '' : 'none';
    locate.disabled = !hull || orbit();
    const scale = map.getScreenCTM()?.a || 1;
    window.sizeIntentBadges?.(scale);
    map.classList.toggle('tactical',scale >= 1.75);
    map.classList.toggle('intent-zoom',scale >= 1.18 && scale < 1.75);
    map.classList.toggle('overview',scale < 1.05);
    if (!hull) return;
    const pose = hull.parentNode;
    mark.setAttribute('transform',hull.dataset.joined ? 'translate('+xy(mine.pos)+') scale(1.12)' : pose.getAttribute('transform'));
    const k = Math.max(.5,Math.min(1.7,1/(mark.getScreenCTM()?.a || 1)));
    const direction = badgeDirection();
    const dx = direction===2 ? 0 : direction, dy = direction===0 ? -1 : direction===2 ? 1 : 0;
    const badge = mark.querySelector('g');
    const offset = dx ? 18 + 5*k : 17;
    badge.setAttribute('transform','translate('+offset*dx+' '+offset*dy+') scale('+k+')');
    badge.querySelector('path').setAttribute('transform','rotate('+90*direction+')');
    badge.querySelector('text').setAttribute('x',13*dx);
    badge.querySelector('text').setAttribute('y',5+13*dy);
  }
  new MutationObserver(highlight).observe(map,{attributes:true,attributeFilter:['style','class']});
  new ResizeObserver(highlight).observe(map);

  // Like Beta movementPaths, search in step order and retain different
  // onward discounts. Only the first edges are executable options. Later
  // steps are estimates and never assume a reward or a successful defence.
  const delta = (from,to) => [coords.get(to)[0]-coords.get(from)[0],coords.get(to)[1]-coords.get(from)[1]];
  const adjacent = (from,to) => neighbours.get(from).includes(to);
  const itemCount = (p,item) => p.gear.filter(name => name.split(' · ')[0] === item).length;
  const canWalk = f => !f.done && !f.prompt && !f.locked && f.actor === f.me &&
    f.options.some(o => o.key.startsWith('walk:'));
  function movementPaths(f,p) {
    const best = new Map();
    if (!canWalk(f) || aiming) return best;
    const start = String(p.pos);
    const first = new Map(f.options.filter(o => o.key.startsWith('walk:')).map(o => [String(o.pos),o]));
    const questions = new Set(f.events.map(String)), mines = new Set(f.mines.map(String));
    const planets = new Set(f.terrain.filter(([,type]) => ['industry','research'].includes(type)).map(([pos])=>String(pos)));
    const walls = new Map(f.walls.map(w => [String(w.pos),new Map(w.exits.map(([pos,cost]) => [String(pos),cost]))]));
    const partner = seat(f,f.me).find(q => q.hp && q.id !== p.id);
    const free = itemCount(p,'永动推进引擎') > 0;
    const base = 1 + Number(itemCount(p,'微型恒星反应炉') > 0);
    const cruise = p.cruise ? 0 : itemCount(p,'惯性巡航器');
    const queue = [{at:start,path:[],cost:0,wall:0,sling:String(p.sling),slung:p.slung,boost:p.boost,
      altitude:p.altitude || 0,cruise,direction:String(p.lastStep),mate:partner && String(partner.pos),
      questions:0,mines:0}];
    const seen = new Map();
    // Prefer a mine-free route, then minimise energy, steps and event stops.
    const better = (a,b) => !b || (a.mines-b.mines || a.cost-b.cost ||
      a.path.length-b.path.length || a.questions-b.questions) < 0;
    for (let i=0; i<queue.length; i++) {
      const r = queue[i], n = r.path.length;
      if (p.moved+n >= 6) continue;
      const linked = partner && ring(delta(r.at,r.mate)) <= 5;
      const budget = p.energy + (linked ? partner.energy : 0);
      for (const to of neighbours.get(r.at)) {
        if (to === start || r.path.includes(to) || (!n && !first.has(to))) continue;
        const wall = walls.get(r.at)?.get(to) || 0;
        const sling = !r.slung && r.sling === to;
        const engine = free && p.moved+n < 3;
        const boost = !engine && !sling && r.boost > 0;
        const fall = !engine && !sling && !boost && r.altitude > 0;
        const fee = n ? base - Number(engine || sling || boost || fall) + wall : first.get(to).cost;
        if (fee > Math.max(0,budget-r.cost)) continue;
        const direction = String(delta(r.at,to));
        const gain = direction === r.direction ? r.cruise : 0;
        const next = {at:to,path:[...r.path,to],cost:r.cost+fee,wall:r.wall+wall,
          boost:r.boost-Number(boost)+gain,altitude:r.altitude-Number(fall),
          cruise:r.cruise-gain,direction,slung:r.slung || sling,
          mate:partner && !partner.anchored && !p.solo && r.mate===r.at && partner.moved+n<6 ? to : r.mate,
          stop:r.stop || (questions.has(to) ? {step:n+1,cost:r.cost+fee} : null),
          questions:r.questions+Number(questions.has(to)),mines:r.mines+Number(mines.has(to))};
        if (!next.slung && fee > wall) {
          for (const center of neighbours.get(r.at)) if (planets.has(center) && adjacent(to,center)) {
            next.sling = neighbours.get(to).find(id => id !== r.at && adjacent(id,center));
          }
        }
        const key = [to,next.sling,next.slung,next.boost,next.altitude,next.mate,
          next.cruise && direction,n].join('|');
        if (!better(next,seen.get(key))) continue;
        seen.set(key,next);
        if (better(next,best.get(to))) best.set(to,next);
        queue.push(next);
      }
    }
    return best;
  }

  let routes = new Map(), previewFrame;
  const plannedMove = [];
  function clearPlan() {
    for (const id of plannedMove) cells.get(id).classList.remove('planned-step','selected-hex');
    plannedMove.length = 0;
    previewFrame = undefined;
    document.querySelector('[data-helm]')?.remove();
  }
  function previewMove(id,choices) {
    clearPlan();
    const route = choices.get(id);
    if (!route) return;
    previewFrame = state;
    plannedMove.push(...route.path);
    for (const key of plannedMove) cells.get(key).classList.add('planned-step');
    cells.get(id).classList.add('selected-hex');
    highlight();
    const p = ship(state,state.active);
    const terrainType = state.terrain.find(([pos]) => String(pos) === id)?.[1];
    const kind = terrain[terrainType] || (ring(coords.get(id)) === 1 ? '黑洞边缘' : '空域');
    const together = !p.solo && seat(state,state.me).some(q => q.id !== p.id && q.hp && !q.anchored &&
      String(q.pos) === String(p.pos) && q.moved + plannedMove.length <= 6);
    const mode = p.race === 'hive' ? (together ? '双舰同行 · ' : (p.id===4?'B':'A')+' 舰 · ') : '';
    const stop = route.stop;
    const tray = document.createElement('section');
    tray.className = 'operation-tray';
    tray.dataset.helm = '';
    tray.setAttribute('aria-label','移动预览');
    tray.innerHTML = '<strong>'+mode+kind+'（'+id+'）</strong>'+
      '<p>'+plannedMove.length+' 格 · 预计消耗 '+route.cost+' 能量 '+ui.resourceIcon('energyBlue')+'</p>'+
      (route.wall ? '<p class="barrier-charge">含壁垒离格费用 +'+route.wall+'</p>' : '')+
      (route.slung && !p.slung ? '<p class="slingshot-saving">引力弹弓</p>' : '')+
      (!stop ? '' : '<p class="question-key"><b>?</b> 第 '+stop.step+' 格触发事件，'+
        (stop.step<plannedMove.length ? '先消耗 '+stop.cost+' 能量。' : '')+'停下后可重新规划。</p>')+
      (route.mines ? '<p class="barrier-charge">航线经过水雷，可先射击清雷。</p>' : '')+
      '<div class="operation-actions"><button type="button" data-move-confirm>确认移动</button>'+
      '<button type="button" class="subtle" data-clear>取消</button></div>';
    // A reachable cell can also hold a mob, a relay, or a Hive wreck.
    // Keep all actions available without opening a modal on the first click.
    const detail = inspect(id);
    const others = state.options.filter(o => o.pos && String(o.pos) === id && !o.key.startsWith('walk:'));
    if (detail || others.length) {
      const inspectCell = document.createElement('button');
      inspectCell.type = 'button';
      inspectCell.className = 'subtle helm-info';
      inspectCell.textContent = others.length ? '查看地格及其他行动' : '查看地格详情';
      inspectCell.onclick = () => {
        $('cellTitle').textContent = '第 '+ring(coords.get(id))+' 圈 · ('+id+')';
        $('cellChoices').innerHTML = detail+others.map(target).join('');
        $('cellMenu').showModal();
      };
      tray.append(inspectCell);
    }
    tray.querySelector('[data-move-confirm]').onclick = confirmMove;
    tray.querySelector('[data-clear]').onclick = clearPlan;
    const dock = $('sidebar');
    (dock.querySelector(':scope > .command-centre') || dock.firstElementChild).after(tray);
    dock.scrollTop = 0;
    hideTip();
  }
  const selecting = () => aiming || orbit() || stage.classList.contains('is-marking') || window.fanAiming?.() ||
    document.querySelector('dialog[open],[data-card-drop-zone][data-aim]');
  async function confirmMove() {
    if (busy || !plannedMove.length || state !== previewFrame || selecting()) return;
    const path = plannedMove.slice(), start = state;
    clearPlan();
    for (const id of path) {
      const before = state;
      if (busy || selecting() || !canWalk(before) || before.round !== start.round ||
          before.active !== start.active || before.me !== start.me) break;
      const option = before.options.find(o => o.key === 'walk:'+id);
      if (!option) break;
      const question = before.events.some(pos => String(pos)===id);
      const moved = await act(option.key);
      // Never retry a stale command, even if another tab took the same step.
      if (!moved || question || state.revision !== before.revision+1 ||
          state.active !== start.active || String(ship(state,start.active)?.pos) !== id) break;
    }
  }
  const clickMoveDestination = ui.moveClickController(previewMove,confirmMove);
  map.addEventListener('click',e => {
    const id = e.target.dataset.cell;
    if (!id || !state || selecting()) return;
    if (!routes.has(id)) {
      clearPlan();
      return;
    }
    e.stopImmediatePropagation();
    if (!busy) clickMoveDestination(e,id,routes,plannedMove);
  },true);
  document.addEventListener('keydown',e => {
    if (plannedMove.length && e.key === 'Escape' && !document.querySelector('dialog[open]')) clearPlan();
  });
  const cancelOther = e => {
    if (plannedMove.length && !e.target.closest('[data-helm]') &&
        e.target.closest('[data-command],[data-plan],[data-map-ping-toggle],#hand [data-card]')) clearPlan();
  };
  document.addEventListener('click',cancelOther,true);
  document.addEventListener('pointerdown',e => {
    if (e.target.closest('#hand [data-card]')) clearPlan();
  },true);

  const helm = window.helm11;
  window.helm11 = (f,p) => {
    clearPlan();
    helm(f,p);
    mine = f.players.find(q => q.id === f.active && q.seat === f.me && q.hp > 0)
        || f.players.find(q => q.seat === f.me && q.hp > 0)
        || f.players.find(q => q.seat === f.me && q.pendingBackup);
    occupied = new Set([...f.mobs,...f.terrain,...f.loot].map(([pos]) => String(pos))
      .concat(f.events.map(String),f.mines.map(String),f.players.filter(q=>q.hp).map(q=>String(q.pos))));
    const relays = f.terrain.filter(([,t]) => t === 'relay').map(([pos]) => xy(pos));
    const angle = ([x,y]) => Math.atan2(y,x);
    circuit.setAttribute('points',relays.sort((a,b) => angle(a)-angle(b)).join(' '));
    routes = movementPaths(f,p);
    // The legacy renderer resets every hit path after rendering the helm.
    // Decorate the same paths after it has restored attacks and warp options.
    queueMicrotask(() => {
      if (state !== f) return;
      for (const [id,route] of routes) {
        const cell = cells.get(id);
        cell.classList.add('move-range');
        if (String(p.sling) === id && !p.slung) cell.classList.add('slingshot');
        if (route.path.length > 1) (descriptions[id] ??= []).push(
          '移动 '+route.path.length+' 格 · 预计 '+route.cost+' 能量'+(route.questions?' · 问号处停航':''));
      }
    });
    highlight();
  };
  if (typeof state !== 'undefined' && state) render();
})();
