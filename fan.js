/* Supply Frontier commands to Beta's HandHover, bindHandDrag and hand-aim.
   Never infer legal card targets or handoffs from terrain or another seat. */
(() => {
  'use strict';
  const hand = $('hand'), map = $('map');
  if (!hand || !map) return;
  const zone = hand.parentElement, heading = $('size').parentElement;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  // A manual popover stays a child of the real card for HandHover and drag.
  // Its paint escapes the horizontally scrollable fan, without a second handle.
  const preview = make('span', 'fan-preview');
  const popover = typeof preview.showPopover === 'function';
  if (popover) preview.popover = 'manual';
  preview.setAttribute('aria-hidden', 'true');
  const cancel = make('button', 'fan-cancel', '取消瞄准');
  cancel.type = 'button';
  const hint = make('span', 'fan-status');
  hint.setAttribute('role', 'status');
  heading.classList.add('hand-heading');
  heading.append(hint, cancel);
  cancel.hidden = true;

  const tips = {
    shoot: '对射程内的一艘敌舰或野怪造成 1 点基础伤害。',
    enhancedShoot: '无视普通射程，造成 2 点伤害。需要强化闪避或两张闪避抵消。',
    dodge: '抵消一次普通射击或可闪避的攻击。两张可抵消一次强化射击。',
    enhancedDodge: '可抵消强化射击。闪避舰船射击时还会令攻击者弃至多 2 张手牌。',
    repair: '本舰恢复 1 点生命。也可保留给濒死救援。',
    enhancedRepair: '本舰恢复 2 点生命并获得 1 点能量。',
    signalInterference: '令目标跳过下次摸牌。刚被干扰过的舰船受保护。',
    voidPhase: '为一艘舰船抵消下一次伤害，可选自己。',
    breacherMissile: '令目标随机弃 1 张手牌。',
    hack: '反制技能、反制对方的黑客攻击，或关停能源输送射线。',
    plunder: '随机掠夺目标的一张牌，并夺取 1 点能量。',
    magneticTether: '将目标与本舰锁定，距离超过 5 格时断裂。',
    droneSwarm: '指定中心格，半径 2 格内所有舰船与野怪受到 2 点伤害，舰船可闪避。',
    standoff: '双方暗付 0 至 2 能量。低者受到差值伤害，平手则各受 1 点伤害。',
    ancientDefenseBeam: '连接两座空间站。沿线野怪各受 1 点伤害。沿线舰船各弃 1 张射击，否则受 1 点地形伤害。',
    harvestDay: '从本席开始，每个仍有舰船的席位各摸 1 张基础牌。',
    foresight: '查看基础牌堆顶至多 3 张牌或高级牌堆顶 1 张牌。',
    fuelTank: '获得 2 点能量。',
    jump: '掷两枚六面骰，分别决定跃迁方向和距离。',
    clone: '使本舰已安装的 1 件基础装备获得自复制。',
    energyDrain: '令目标下回合开始时能量归零。受到连续压制时会保留 1 点。',
    remoteControl: '射伤敌舰后，可用对方剩余的能量与移动额度逐格操纵它。',
    supplyCrate: '选择摸 3 张基础牌或 1 张高级牌。'
  };
  window.frontierTips = tips;
  const reactions = {
    dodge: '响应牌 · 受到可闪避的攻击时使用',
    enhancedDodge: '响应牌 · 受到可闪避的攻击时使用',
    hack: '响应牌 · 可反制时使用',
    remoteControl: '追击牌 · 射伤仍能移动的敌舰后使用'
  };
  const premium = new Set(['enhancedShoot','enhancedDodge','enhancedRepair',
    'energyDrain','remoteControl','supplyCrate','clone']);
  const details = new WeakMap();
  let hover, aim;

  function describe(f, p, active, payment, raw, i) {
    const clean = raw.replace(/^~/, ''), key = clean.replace(/^(adv|eq):/, '');
    const type = ({free:'shoot', freeBig:'enhancedShoot'})[key] || key;
    const equipment = key !== clean, big = type === 'enhancedShoot';
    const shot = big || type === 'shoot';
    // Clear-mine spends ordinary ammunition first, including temporary shots.
    const clears = !big || !p.hand.some(c => ['shoot', '~shoot', '~free'].includes(c));
    const shots = active && shot ? f.options.filter(o =>
      o.key.startsWith(big ? 'big:' : 'shot:') || (clears && o.key.startsWith('clear:'))) : [];
    const direct = shots.find(o => o.hp);
    const free = p.zero || (!big && p.free) || p.hand.includes(big ? '~freeBig' : '~free');
    const cost = shot ? direct?.cost ?? Number(!free && !shots.length)
                      : p.zero ? 0 : costs[key] || 0;
    const info = {
      raw, key, cost, shots, equipment, tags:p.handTraits?.[i] || [], name:window.legacyLabel(key),
      text:equipment ? notes[key] || '安装到本舰的装备栏。' : tips[type] || '',
      deck:equipment ? (clean.startsWith('adv:') ? '高级装备' : '基础装备')
                     : premium.has(type) ? '高级牌' : '基础牌'
    };
    if (type === 'shoot') info.text = '射程 ' + p.reach + ' 格。' + info.text;
    if (shot && !raw.startsWith('~') && p.hand.some(c => c === '~' + key || c === (big ? '~freeBig' : '~free'))) {
      info.text += '优先消耗亚稳态射击。';
    }
    if (shots.some(o => o.control)) info.text += '火控目标优先用免牌次数。';
    if (shots.some(o => !o.hp)) info.text += '也可弃射击免费清雷。';
    if (raw.startsWith('~')) info.deck += ' · 亚稳态';
    if (info.tags.length) info.deck += ' · '+info.tags.join(' · ');
    const answer = window.handResponse?.(f, p, type);
    if (answer) {
      info.command = answer.key;
      info.cost = 0;
      info.hint = answer.hint;
      info.response = true;
    } else if (f.done) info.hint = '对局已结束';
    else if (payment) {
      if (payment.selected.includes(i)) info.hint = '已选作再生材料';
      else if (f.options.some(o => o.key === 'pay:' + i)) {
        info.command = 'pay:' + i;
        info.hint = payment.selected.length ? '选择并支付两张牌和 2 能量' : '选作再生材料';
      } else info.hint = '再生需要实体牌';
    } else if (reactions[key]) info.hint = reactions[key];
    else if (!active) info.hint = '切换到这艘舰船后再使用';
    else if (!f.options.some(o => o.key === 'end')) {
      info.hint = f.options.some(o => o.key === 'draw:cards') ? '请先完成摸牌选择' : '等待本舰行动阶段';
    } else if (equipment) {
      info.fit = f.options.some(o => o.install && o.index === i);
      info.command = 'fit:' + i;
      info.hint = info.fit ? '拖到星图中央安装，或点击查看可用栏位' : '暂时无法安装 · 点击查看条件';
    } else if (shots.length) {
      info.hint = direct ? '拖到目标格或上方玩家面板，或点击瞄准' : '可免费清雷 · 拖到高亮水雷';
    } else if (f.options.some(o => o.skill === key)) {
      info.skills = f.options.filter(o => o.skill === key);
      info.command = 'select:' + key;
      const first = info.skills[0];
      info.hint = first.victim != null ? '拖到目标格或上方玩家面板，或点击选择' :
        first.pair ? '拖到第一座空间站，再选择连线' : first.aim ? '拖到目标格预览范围，或点击瞄准' :
        first.key === 'skill:' + key ? '拖到星图中央或点击使用' : '拖到星图中央或点击选择效果';
    } else if (cost > p.energy_pool) {
      info.hint = '能量不足 · 当前可用 ' + p.energy_pool;
    } else if (key === 'repair' && p.hp >= p.max_hp) info.hint = '本舰生命已满';
    else if (key === 'ancientDefenseBeam') info.hint = '没有空间站连线能命中敌舰或野怪';
    else if (key === 'clone') info.hint = '没有可标记的基础装备';
    else if (key === 'jump' && p.anchored) info.hint = '本舰已锚定，无法跃迁';
    else info.hint = '当前没有符合条件的目标';
    return info;
  }

  function face(info) {
    const id=({free:'shoot',freeBig:'enhancedShoot'})[info.key]||info.key;
    if(Object.hasOwn(tips,id)&&id!=='jump'&&id!=='clone'){
      const template=document.createElement('template');
      template.innerHTML=BetaUI.printCard(id,info.cost,info.name,info.text);
      const print=template.content.firstElementChild;
      print.removeAttribute('title');
      if(info.raw.startsWith('~'))print.querySelector('.face-head small').textContent='亚稳态';
      return print;
    }
    const node = window.legacyFace(info.raw);
    node.classList.add('print-face');
    node.append(make('b', 'fan-cost', info.cost));
    return node;
  }
  function row(f, p, active, split, payment) {
    const section = make('fieldset', 'hand-row');
    section.dataset.view = 'hull-' + p.id;
    const side = p.id === 4 ? 'b' : 'a', mate = side === 'a' ? 'B' : 'A';
    const can = key => active && f.options.some(o => o.key === key);
    if (split) {
      section.dataset.hiveSide = side;
      const switchable = !active && f.options.some(o => o.key === 'next');
      const title = make(switchable ? 'button' : 'b', 'fan-hull', side.toUpperCase() + ' 舰 · ' +
        (p.hp ? p.hand.length + ' 张' : '阵亡') + (switchable ? '　切换' : active ? '　当前' : ''));
      if (switchable) title.dataset.command = 'next';
      section.append(title);
    }
    const cards = make('div', 'hand-options');
    cards.style.setProperty('--hand-count', p.hand.length);
    if (!p.hand.length) cards.append(make('span', 'hive-empty', '暂无手牌'));
    p.hand.forEach((raw, i) => {
      const info = describe(f, p, active, payment, raw, i);
      const button = make('button', 'card artCard fan-slot');
      const center = (p.hand.length - 1) / 2;
      button.style.setProperty('--fan-position', (i - center) / Math.max(3, center));
      if (i === p.hand.length - 1) button.classList.add('fan-last');
      if (split) button.dataset.hiveSide = side;
      button.type = 'button';
      button.dataset.card = p.id + '-' + i;
      button.dataset.face = info.key;
      button.dataset.handTitle = info.name;
      button.classList.toggle('premium', info.deck.startsWith('高级'));
      button.classList.toggle('ready-response', !!info.response);
      button.setAttribute('aria-label', [info.name, info.deck, info.cost + ' 能量', info.text, info.hint].join('。'));
      if (info.command) {
        button.dataset.command = info.command;
        if (info.command.startsWith('select:')) button.dataset.artPlay = info.key;
        if (info.fit) button.classList.add('fit');
      } else if (!info.shots.length) button.setAttribute('aria-disabled', 'true');
      const label = make('span', 'fan-caption');
      if (active && i < 9 && (info.command || info.shots.length)) {
        button.setAttribute('aria-keyshortcuts', i + 1);
        label.append(make('kbd', '', i + 1));
      }
      label.append(make('span', '', (payment?.selected.includes(i) ? '✓ ' : '') + info.name));
      button.append(face(info), label);
      details.set(button, info);
      cards.append(button);
      if (split && can('pass:' + i)) {
        info.pass = 'pass:' + i;
        const anchor = make('span', 'fan-transfer');
        const send = make('button', 'send', side === 'a' ? '→' : '←');
        send.type = 'button';
        send.dataset.command = info.pass;
        send.title = '转交「' + info.name + '」给 ' + mate + ' 舰';
        send.setAttribute('aria-label', send.title);
        anchor.append(send);
        cards.append(anchor);
      }
    });
    section.append(cards);
    return section;
  }

  function inspectCard(button, touch = false) {
    if (button && (aim || aiming || map.classList.contains('pickOrbit') ||
      document.querySelector('dialog[open]'))) button = null;
    if (button === hover) return;
    hover = button;
    preview.remove();
    if (!button) return;
    const info = details.get(button);
    if (!info) return;
    const note = make('span', 'fan-note');
    note.append(make('b', '', info.deck + ' · ' + info.cost + ' 能量'),
      make('span', '', info.text), make('strong', '', info.hint));
    if (info.pass) note.append(make('small', '', '拖到另一侧手牌区可转交'));
    if (touch && (info.command || info.shots.length)) note.append(make('small', '', '再点一次手牌确认'));
    preview.replaceChildren(face(info), note);
    window.gearBook?.handInfo(info,note);
    if (popover) {
      button.append(preview);
      preview.showPopover();
    } else document.body.append(preview);
    const box = button.getBoundingClientRect();
    preview.style.left = Math.max(5, Math.min(innerWidth - preview.offsetWidth - 5,
      box.left + box.width / 2 - preview.offsetWidth / 2)) + 'px';
    preview.style.top = Math.max(5, Math.min(innerHeight - preview.offsetHeight - 5,
      (touch ? box.top - 4 : box.bottom - 29) - preview.offsetHeight)) + 'px';
    // Only the active slot owns the lower region. Its neighbours stay grabbable.
    preview.style.setProperty('--fan-slot-width', box.width + 'px');
    preview.style.setProperty('--fan-cover', Math.max(0,
      preview.getBoundingClientRect().bottom - hand.getBoundingClientRect().top) + 'px');
    preview.style.setProperty('--fan-clear', Math.max(0, preview.getBoundingClientRect().bottom - box.top) + 'px');
  }
  const hoverSlots = new BetaUI.HandHover(hand);
  // Keep the enlarged art and the current rules text in sync with Beta's slot.
  new MutationObserver(() => inspectCard(hand.querySelector('[data-hand-hover]')))
    .observe(hand, {subtree:true, attributes:true, attributeFilter:['data-hand-hover']});
  // After Esc the same slot can still be selected by HandHover. Only show
  // its face again when the pointer actually moves back over it.
  hand.addEventListener('pointermove', event => {
    if (!hover && !event.buttons && event.pointerType !== 'touch') {
      inspectCard(event.target.closest('[data-hand-hover]'));
    }
  });
  window.addEventListener('scroll', () => inspectCard(null), true);
  window.addEventListener('resize', () => inspectCard(null));
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') inspectCard(null);
  }, true);

  function clearAim() {
    if (!aim) return;
    aim.button.classList.remove('selected');
    aim = null;
    map.classList.remove('fan-aim');
    for (const el of map.querySelectorAll('.fan-target')) el.classList.remove('fan-target');
    cancel.hidden = true;
    hint.textContent = '';
    zone.classList.remove('fan-aiming');
  }
  function startAim(button) {
    clearAim();
    inspectCard(null);
    if (busy || aiming || map.classList.contains('pickOrbit')) {
      if (!busy) message('请先取消当前瞄准或轨道选择。');
      return;
    }
    const info = details.get(button);
    aim = {button, info, frame:state};
    button.classList.add('selected');
    zone.classList.add('fan-aiming');
    cancel.hidden = false;
    hint.textContent = info.name + ' · 选择橙色格或玩家面板';
    map.classList.add('fan-aim');
    const cells = new Set(info.shots.map(o => String(o.pos)));
    for (const cell of map.querySelectorAll('.hit')) {
      if (cells.has(cell.dataset.cell)) cell.classList.add('fan-target');
    }
  }
  function shoot(info, choices) {
    clearAim();
    if (choices.length === 1) act(choices[0].key);
    else if (choices.length > 1) {
      $('cellTitle').textContent = info.name + ' · 选择目标';
      $('cellChoices').innerHTML = choices.map(target).join('');
      $('cellMenu').showModal();
    }
  }
  document.addEventListener('click', e => {
    if (!aim) return;
    const cell = e.target.closest('.hex[data-hex]')?.dataset.hex;
    const panel = e.target.closest('.pilots [data-unit],.pilots .pilot[data-player]');
    if (!cell && !panel) return;
    e.stopImmediatePropagation();
    if (busy || aim.frame !== state || document.querySelector('dialog[open]')) return;
    const {info} = aim;
    const choices = info.shots.filter(o => panel ?
      targetId(o) === (panel.dataset.unit ?? panel.dataset.player) :
      String(o.pos) === cell);
    if (choices.length) shoot(info, choices);
    else message('请选择橙色格或射程内的敌舰。');
  }, true);
  cancel.onclick = clearAim;
  window.fanAiming = () => !!aim;
  window.fanCancelAim = clearAim;
  document.addEventListener('click', e => {
    const button = e.target.closest('#hand [data-card]');
    if (!button) {
      inspectCard(null);
      if (e.target.closest('[data-command], [data-plan]')) clearAim();
      return;
    }
    const info = details.get(button);
    if (busy || !info) return;
    if (preview.contains(e.target)) {
      e.stopImmediatePropagation();
      inspectCard(null);
      button.click();
      return;
    }
    if (e.pointerType === 'touch' && hover !== button) {
      e.stopImmediatePropagation();
      inspectCard(button, true);
      return;
    }
    if (button.getAttribute('aria-disabled') === 'true') {
      inspectCard(button);
      return;
    }
    inspectCard(null);
    if (info.shots.length && aim?.button !== button) {
      startAim(button);
      if (aim && innerWidth <= 900) $('stage').scrollIntoView({block:'nearest'});
    } else clearAim();
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { clearAim(); inspectCard(null); return; }
    if (busy || handDrag.holding() || e.repeat || e.ctrlKey || e.altKey || e.metaKey || !/^[1-9]$/.test(e.key) ||
        e.target.closest('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
    const button = hand.querySelector('[aria-keyshortcuts="' + e.key + '"]');
    if (button) { e.preventDefault(); button.click(); }
  });

  // Bridge legal option addresses to the Beta target protocol. A monster or
  // mine has no pilot panel, but can share a hex with a ship or another mob.
  const targetId = o => o.victim != null ? String(o.victim) :
    o.ship != null && !o.target ? String(o.ship) : o.key;
  function aimSpec(info) {
    const first = info.skills?.[0];
    const spec = {title:info.name, legend:'', pilots:[], range:new Set()};
    if (info.shots.length || first?.victim != null) {
      spec.kind = 'player';
      const choices = info.shots.length ? info.shots : info.skills;
      const units = new Map();
      for (const o of choices) {
        const id = targetId(o);
        const q = ship(state, Number(id));
        const position = String(o.pos ?? q.pos);
        const name = q ? who(q)+' '+races[q.race] : o.target || '水雷';
        units.set(id, {id, name, position});
        spec.range.add(position);
      }
      spec.pilots = [...units.values()];
      if (info.key !== 'voidPhase') {
        const caster = ship(state, state.active);
        spec.excludedCaster = {id:String(caster.id), position:String(caster.pos)};
      }
    } else if (first?.aim) {
      spec.kind = 'hex';
      spec.range = new Set(info.skills.map(o => String(o.aim)));
      spec.pilots = state.players.filter(q => q.hp && spec.range.has(String(q.pos)))
        .map(q => ({id:String(q.id), name:who(q)+' 舰', position:String(q.pos)}));
      spec.area = hex => {
        const [a,b] = hex.split(',').map(Number);
        const cells = new Set();
        for (let q=-2;q<=2;q++) for (let r=-2;r<=2;r++) {
          if (ring([q,r]) <= 2) cells.add(String([a+q,b+r]));
        }
        return cells;
      };
    } else if (first?.pair) {
      spec.kind = 'beam';
      spec.range = new Set(info.skills.flatMap(o => o.pair.map(String)));
    } else return;
    return spec;
  }

  function release(button, spot) {
    const info = details.get(button);
    if (!info || busy) return;
    if (!spot) {
      // Reuse the same checks and dialogs as a normal click, including the
      // irreversible anchor confirmation and the choice of replacement slot.
      if (info.fit) {
        const options = state.options.filter(o => o.install && o.index === Number(info.command.slice(4)));
        if (options.length === 1 && options[0].replace == null && options[0].recipient == null &&
          !options[0].modify && options[0].install !== anchor) return act(options[0].key);
      }
      button.click();
      return;
    }
    if (info.shots.length) return shoot(info, info.shots.filter(o => spot.players.includes(targetId(o))));
    if (info.skills[0].aim) {
      const o = info.skills.find(o => String(o.aim) === spot.hexId);
      if (o) swarmMenu(o);
      return;
    }
    const beam = !!info.skills[0].pair;
    const choices = info.skills.filter(o => beam ? o.pair.some(pos => String(pos) === spot.hexId)
      : spot.players.includes(targetId(o)));
    if (!choices.length) return;
    if (!beam && choices.length === 1) return act(choices[0].key);
    $('cellTitle').textContent = info.name + (beam ? ' · 选择另一座空间站' : ' · 选择目标');
    $('cellChoices').innerHTML = (beam ? '<p>'+tips.ancientDefenseBeam+'</p>' : '')+choices.map(skillTarget).join('');
    $('cellMenu').showModal();
  }

  map.classList.add('map');
  const playReady = () => !busy && !aiming && !map.classList.contains('pickOrbit');
  const handDrag = BetaUI.bindHandDrag(document.querySelector('main'), {
    context: () => [state.revision,state.active,state.locked].join('/'),
    intent: button => {
      const info = details.get(button);
      if (!playReady() || !info || !(info.response || info.shots.length || info.skills || info.fit || info.command?.startsWith('pay:'))) return;
      return info.name + (info.response ? ' · 松开打出响应' : info.fit ? ' · 松开安装' : info.skills?.[0].level != null ?
        ' · 松开选择牌堆' : info.command?.startsWith('pay:') ? ' · 松开选作材料' : ' · 松开出牌');
    },
    canTransfer: button => playReady() && !!details.get(button)?.pass,
    transfer: button => act(details.get(button).pass),
    aim: button => {
      clearAim();
      return aimSpec(details.get(button));
    },
    drop: release
  });

  window.fanTurn = (f, p) => {
    handDrag.refresh();
    clearAim();
    inspectCard(null);
    for (const cell of map.querySelectorAll('.hit')) {
      cell.classList.add('hex');
      cell.dataset.hex = cell.dataset.cell;
    }
    document.querySelectorAll('.pilots .pilot').forEach((panel, i) => {
      const units = seat(f, i);
      panel.dataset.player = units.length === 1 ? units[0].id : 'pair-' + i;
      panel.querySelectorAll('.hull-row').forEach((row, j) => {
        row.dataset.unit = units[j].id;
        row.classList.add('hive-unit');
      });
    });
    const payment = f.options.find(o => o.material != null);
    const crew = seat(f, f.me);
    if (p.seat !== f.me) { hand.replaceChildren(); return; }
    const split = crew.length === 2 && !payment;
    hand.classList.toggle('hands', split);
    zone.classList.toggle('hive-hand', split);
    hint.textContent = payment ? '在 ' + point(payment.dest) + ' 再生 · 2 能量' : '';
    hand.replaceChildren(...(split ? crew : [p]).map(q => row(f, q, q.id === p.id, split, payment)));
    hoverSlots.refreshPointer();
  };
})();
