/* Render only the seat's published events and its own resource totals. */
(() => {
  'use strict';
  const log = document.getElementById('log');
  if (!log) return;
  log.setAttribute('aria-label', '战况记录，最新在上');
  const impacts = {shoot:'射击', enhanced:'强化射击', skill:'技能', return:'反伤', terrain:'地形', monster:'野怪'};
  const directions = ['右','右上','左上','左','左下','右下'];
  const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
  const loss = n => `<strong>−${Number(n)} 生命</strong>`;
  const orbit = pos => ring(pos) === 1 ? '黑洞边缘' : `第 ${ring(pos)} 圈`;

  function entry(f, round, describe) {
    let mine = false;
    function pilot(id, fleet = false) {
      const q = ship(f, id);
      if (!q) return '舰船';
      const own = q.seat === f.me;
      mine ||= own;
      const hull = q.race === 'hive' ? (q.id === 4 ? 'B' : 'A') : '';
      const title = fleet ? (own ? '我方' : pad(q.seat + 1) + ' 席')
        : own ? (hull ? '我方 ' + hull + ' 舰' : '我舰') : who(q) + ' 舰';
      return `<b data-log-pilot style="color:${colors[q.race]}">${title}</b>`;
    }
    const text = describe(pilot);
    return text ? `<p class="reportLine${mine ? ' reportMine' : ''}"><small>${Number(round)}轮</small><span>${text}</span></p>` : '';
  }

  function describe([,,tag,a,b,c,d,h], pilot) {
    // Seat-wide events use the primary hull ID. Shots can come from hull 0,
    // a named enemy, or a hazard with no credited attacker.
    switch (tag) {
      case '承伤': {
        const source = Number.isInteger(d) ? pilot(d) : d ? esc(d) : '';
        const kind = impacts[c] || '伤害';
        const attack = source ? source + (c === 'monster' ? '攻击' : ' · ' + kind) : kind;
        return `${attack} → ${pilot(a)} ${loss(b)}`;
      }
      case '野怪': return `${pilot(a)} ${h ? '命中' : '击毁'}${esc(b)} · 造成 ${Number(d)} 伤害`;
      case '打捞': return `${pilot(a)} 在${orbit(b)}拾取战利品`;
      case '制造': return `${pilot(a)} 制造了${esc(b)}`;
      case '移': return `${pilot(a)} ${verb[b] || '移动'}至${orbit(d)}`;
      case '潮汐位移': return `${pilot(a)} 被潮汐推至${orbit(c)}`;
      case '折返': return `${pilot(a)} 因果折返至${orbit(c)}`;
      case '掷骰跃迁': return `${pilot(a)} 跃迁掷骰 · 向${directions[b-1]} ${Number(c)} 格`;
      case '斗转星移': return `${pilot(a)} 将第 ${Number(b)} 圈${c > 0 ? '顺' : '逆'}时针转 ${Math.abs(c)} 格${d ? '，第 ' + Number(d) + ' 圈反转' : ''}`;
      case '遥控开始': return `${pilot(a)} 遥控 ${pilot(b)}`;
      case '抵抗遥控': return `${pilot(a)} 用不动圣域抵消遥控`;
      case '科技': return `${pilot(a,true)} 学会${esc(b)}`;
      case '升级舰体': case '回收残骸': return `${pilot(a)} ${esc(b)}`;
      case '关停': return `${pilot(a)} 关闭${esc(b)}射线`;
      case '接力修复': return `${pilot(a)} 用 ${Number(c)} 张修复救回 ${pilot(b)}`;
      case '沉没': return `${pilot(a)} 沉没${c ? '，神器掉落' : ''}`;
      case '神器': return `${pilot(a)} 取得神器，能量清零`;
      case '神器同步': return `${pilot(a)} 正在同步神器，需要一整轮`;
      case '等待同步': return `${pilot(a)} 已抵达，等待神器同步完成`;
      case '应急推进': return `${pilot(a)} 获得应急推进`;
      case '能量衰减': return `${pilot(a)} 能量衰减，可用能量 ${Number(b)}`;
      case '跳摸': return `${pilot(a)} 本回合跳过摸牌`;
      case '施加压制': return `${pilot(a)} 对 ${pilot(b)} 使用${c === 'skip' ? '信号干扰' : '蒸发能量'}`;
      case '洗入': return '守护者被击毁，神器洗入高级牌堆';
      case '科研': return `${pilot(a,true)} 接到任务 · ${tasks[b]}`;
      case '科研进度': return `${pilot(a,true)} ${tasks[b]} ${Number(c)}/${Number(d)}`;
      case '追猎移交': return `${pilot(a)} 将追猎标记转给 ${pilot(b)}`;
      case '交叉猎杀': return `${pilot(a)} 接续 ${pilot(b)} 的射击`;
      case '截获补给': return `${pilot(a)} 截获 ${pilot(b,true)} 发现的补给`;
      case '领取补给': return `${pilot(a)} 领取补给`;
      case '再生': return `${pilot(a)} 在${orbit(b)}再生`;
      case '暗标': return `对峙耗能 · ${pilot(a)} ${Number(c)}，${pilot(b)} ${Number(d)}`;
      case '反制': return `${pilot(a)} 用黑客攻击${d % 2 ? '抵消' : '恢复'} ${pilot(c)} 的${cards[b] || '技能'}`;
      case '孢子': return `${pilot(a)} 发动爆裂孢子，自爆`;
      case 'event': return `${pilot(a)} 触发${events[c]}`;
      case '协议': return events[a] + ' · ' + c.map(([id,choice,n]) =>
        `${pilot(id,true)} ${esc(choice)}，获 ${Number(n)} 张${a === 1 ? '高级' : '基础'}牌`).join('。');
      case 'wake': return '世界维持系统苏醒';
      case '重返': return `${pilot(a)} 重返战场`;
      case '增援': return `${pilot(a,true)} 等待增援，跳过 ${Number(b)} 个回合`;
      case '撤离': return `${pilot(a)} 携神器撤离`;
      case '权限上传': return `${pilot(a)} 消耗 1 能量，通过出生虫洞向母星上传了神器权限`;
      default: return '';
    }
  }

  // Several AI actions may fit between views. Show net changes only, never
  // infer a draw, a cost, or a source of healing from two snapshots.
  let previous, html = '', scroll = 0;
  log.addEventListener('scroll', () => { scroll = log.scrollTop; });
  window.reportTurn = f => {
    if (!previous || previous.me !== f.me || previous.revision !== f.revision || previous.step !== f.playStep || f.revision == null) {
      const totals = new Map(seat(f,f.me).map(p => [p.id, [p.hp, p.energy, p.hand.length]]));
      html = '';
      if (previous?.me === f.me && f.revision > previous.revision) {
        for (const [id,values] of totals) {
          const before = previous.totals.get(id);
          if (!before) continue;
          const delta = ['生命','能量','手牌'].flatMap((key,i) =>
            values[i] === before[i] ? [] : [key + signed(values[i] - before[i])]);
          if (delta.length) html += entry(f, f.round, pilot => `${pilot(id)} 净变化 · ${delta.join(' ')}`);
        }
      }
      previous = {me:f.me, revision:f.revision, step:f.playStep, totals};
      html += f.logs.slice().reverse().map(line => entry(f,line[0],pilot => describe(line,pilot))).join('');
      if (!html) html = entry(f,f.round,() => '四方舰队已抵达。');
      scroll = 0;
    }
    // The base renderer writes its fallback feed after the helm hook.
    queueMicrotask(() => {
      log.innerHTML = html;
      log.scrollTop = scroll;
    });
  };
})();
