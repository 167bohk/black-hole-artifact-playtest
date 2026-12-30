/* Frontier adapter for Beta's stable hand slots, enlarged faces and pointer drag.
   The current seat projection supplies every command, including Hive transfers. */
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
  const preview = make('div', 'fan-preview');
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
    ancientDefenseBeam: '连接两座空间站。沿线舰船须弃一张射击，否则受到 1 点地形伤害。',
    harvestDay: '从本席开始，每个仍有舰船的席位各摸 1 张基础牌。',
    foresight: '查看基础牌堆顶至多 3 张牌或高级牌堆顶 1 张牌。',
    fuelTank: '获得 2 点能量。每个燃料增效器额外提供 2 点。',
    jump: '掷骰决定跃迁方向与距离。装备跃迁校准器可调整落点。',
    clone: '标记一件已安装的基础装备，之后可弃两张基础牌启动复制。',
    energyDrain: '令目标下回合开始时能量归零。受到连续压制时会保留 1 点。',
    remoteControl: '射伤敌舰后，可用对方剩余的能量与移动额度逐格操纵它。',
    supplyCrate: '选择摸 3 张基础牌或 1 张高级牌。'
  };
  const reactions = {
    dodge: '响应牌 · 受到可闪避的攻击时使用',
    enhancedDodge: '响应牌 · 受到可闪避的攻击时使用',
    hack: '响应牌 · 可反制时使用',
    remoteControl: '追击牌 · 射伤仍能移动的敌舰后使用'
  };
  const premium = new Set(['enhancedShoot','enhancedDodge','enhancedRepair',
    'energyDrain','remoteControl','supplyCrate','clone']);
  const details = new WeakMap();
  let hover, aim, drag, suppressClick = false;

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
      raw, key, cost, shots, name:window.legacyLabel(key),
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
    if (f.done) info.hint = '对局已结束';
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
      info.hint = info.fit ? '选择安装位置' : '暂时无法安装 · 点击查看条件';
    } else if (shots.length) {
      info.hint = direct ? '点击瞄准，或拖到高亮目标' : '可免费清雷 · 选择高亮水雷';
    } else if (f.options.some(o => o.skill === key)) {
      info.command = 'select:' + key;
      info.hint = f.options.some(o => o.key === 'skill:' + key) ? '点击立即使用' : '点击选择目标或效果';
    } else if (cost > p.energy_pool) {
      info.hint = '能量不足 · 当前可用 ' + p.energy_pool;
    } else if (key === 'repair' && p.hp >= p.max_hp) info.hint = '本舰生命已满';
    else if (key === 'clone') info.hint = '没有可标记的基础装备';
    else if (key === 'jump' && p.anchored) info.hint = '本舰已锚定，无法跃迁';
    else info.hint = '当前没有符合条件的目标';
    return info;
  }

  function face(info) {
    const node = window.legacyFace(info.raw);
    node.classList.add('print-face');
    node.append(make('b', 'fan-cost', info.cost));
    return node;
  }
  function row(f, p, active, split, payment) {
    const section = make('section', 'hand-row');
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
      const slot = make('div', 'fan-slot'), button = make('button', 'card artCard');
      const center = (p.hand.length - 1) / 2;
      slot.style.setProperty('--fan-position', (i - center) / Math.max(3, center));
      button.type = 'button';
      button.dataset.card = p.id + '-' + i;
      button.dataset.face = info.key;
      button.dataset.handTitle = info.name;
      button.classList.toggle('premium', info.deck.startsWith('高级'));
      button.setAttribute('aria-label', [info.name, info.cost + ' 能量', info.text, info.hint].join('。'));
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
      slot.append(button);
      if (split && can('pass:' + i)) {
        const send = make('button', 'send', side === 'a' ? '→' : '←');
        send.type = 'button';
        send.dataset.command = 'pass:' + i;
        send.title = '转交「' + info.name + '」给 ' + mate + ' 舰';
        send.setAttribute('aria-label', send.title);
        slot.append(send);
      }
      cards.append(slot);
    });
    section.append(cards);
    return section;
  }

  function inspectCard(button, touch = false) {
    if (button === hover) return;
    hover?.removeAttribute('data-hand-hover');
    hover = button;
    preview.remove();
    if (!button) return;
    const info = details.get(button);
    button.setAttribute('data-hand-hover', '');
    const note = make('div', 'fan-note');
    note.append(make('b', '', info.deck + ' · ' + info.cost + ' 能量'),
      make('div', '', info.text), make('strong', '', info.hint));
    if (touch && (info.command || info.shots.length)) note.append(make('small', '', '再点一次手牌确认'));
    preview.replaceChildren(face(info), note);
    document.body.append(preview);
    const box = button.getBoundingClientRect();
    preview.style.left = Math.max(5, Math.min(innerWidth - preview.offsetWidth - 5,
      box.left + box.width / 2 - preview.offsetWidth / 2)) + 'px';
    preview.style.top = Math.max(5, Math.min(innerHeight - preview.offsetHeight - 5,
      (touch ? box.top - 4 : box.bottom - 29) - preview.offsetHeight)) + 'px';
  }
  hand.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' && !e.buttons) inspectCard(e.target.closest('[data-card]'));
  });
  hand.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') inspectCard(null); });
  hand.addEventListener('focusin', e => {
    if (e.target.matches(':focus-visible')) inspectCard(e.target.closest('[data-card]'));
  });
  hand.addEventListener('focusout', () => inspectCard(null));
  window.addEventListener('scroll', () => inspectCard(null), true);
  window.addEventListener('resize', () => inspectCard(null));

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
    hint.textContent = info.name + ' · 选择橙色格';
    map.classList.add('fan-aim');
    const cells = new Set(info.shots.map(o => String(o.pos)));
    for (const cell of map.querySelectorAll('.hit')) {
      if (cells.has(cell.dataset.cell)) cell.classList.add('fan-target');
    }
  }
  function shoot(cell) {
    if (!aim) return;
    const {info, frame} = aim;
    clearAim();
    if (busy || frame !== state || document.querySelector('dialog[open]')) return;
    const choices = info.shots.filter(o => String(o.pos) === cell);
    if (choices.length === 1) act(choices[0].key);
    else if (choices.length > 1) {
      $('cellTitle').textContent = info.name + ' · 选择目标';
      $('cellChoices').innerHTML = choices.map(target).join('');
      $('cellMenu').showModal();
    }
  }
  map.addEventListener('click', e => {
    if (!aim) return;
    e.stopImmediatePropagation();
    shoot(e.target.dataset.cell);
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
    if (busy || e.repeat || e.ctrlKey || e.altKey || e.metaKey || !/^[1-9]$/.test(e.key) ||
        e.target.closest('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
    const button = hand.querySelector('[aria-keyshortcuts="' + e.key + '"]');
    if (button) { e.preventDefault(); button.click(); }
  });

  // As in hand-drag.ts, capture only after crossing 8 px. A rejected drop
  // must never turn into a click on the map or an unrelated action.
  const ghost = make('div', 'fan-ghost');
  function finishDrag() {
    if (!drag) return;
    if (hand.hasPointerCapture(drag.id)) hand.releasePointerCapture(drag.id);
    drag = null;
    ghost.remove();
    clearAim();
  }
  window.addEventListener('pointerdown', () => { suppressClick = false; }, true);
  hand.addEventListener('pointerdown', e => {
    const button = e.target.closest('[data-card]');
    if (!e.isPrimary || e.button || e.pointerType === 'touch' || !details.get(button)?.shots.length) return;
    drag = {id:e.pointerId, button, x:e.clientX, y:e.clientY};
  });
  window.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!(e.buttons & 1)) { finishDrag(); return; }
    if (!ghost.isConnected) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      suppressClick = true;
      startAim(drag.button);
      if (!aim) { finishDrag(); return; }
      hand.setPointerCapture(drag.id);
      document.body.append(ghost);
    }
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('.fan-target');
    ghost.textContent = cell ? '松开确认' : '拖到橙色格';
    ghost.classList.toggle('valid', !!cell);
    ghost.style.transform = 'translate(' + (e.clientX - 43) + 'px,' + (e.clientY + 20) + 'px)';
  }, true);
  window.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    if (!ghost.isConnected) { drag = null; return; }
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('.fan-target');
    if (cell) shoot(cell.dataset.cell);
    finishDrag();
  }, true);
  window.addEventListener('click', e => {
    if (!suppressClick || !e.detail) return;
    suppressClick = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  window.addEventListener('pointercancel', finishDrag);
  window.addEventListener('blur', finishDrag);
  window.addEventListener('keydown', e => { if (e.key === 'Escape') finishDrag(); });

  window.fanTurn = (f, p) => {
    finishDrag();
    clearAim();
    inspectCard(null);
    const payment = f.options.find(o => o.material != null);
    const crew = seat(f, f.me);
    if (p.seat !== f.me) { hand.replaceChildren(); return; }
    const split = crew.length === 2 && !payment;
    hand.classList.toggle('hands', split);
    zone.classList.toggle('hive-hand', split);
    hint.textContent = payment ? '在 ' + point(payment.dest) + ' 再生 · 2 能量' : '';
    hand.replaceChildren(...(split ? crew : [p]).map(q => row(f, q, q.id === p.id, split, payment)));
  };
})();
