'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const art = race => './assets/civ-' + (race === 'devoted' ? 'devout' : race) + '.webp';
  document.querySelector('.brand').insertAdjacentHTML('afterbegin', window.BetaUI.orbitMark);

  // Beta portraits and ship cutouts, with the current Frontier abilities.
  const races = {
    machine: {
      name:'智械文明', title:'永恒的侍奉者', color:'#83c6ff',
      story:'人类早已把一切工作交给了智械。如今智械想用神器改写热力学定律，好让自己永远有电可用，永远照顾人类。',
      ability:'能源调配', description:'行动时可用 1 点生命换 1 点能量，至少保留 1 点生命。'
    },
    cloud: {
      name:'云海生命', title:'风之子民', color:'#ffcd75',
      story:'在一次模拟中，引力常数只变了一点，数千座浮城就沉进了母星的大气深处。它们打算永远关闭神器的修改功能。',
      ability:'星海浮游', description:'回合结束时可用剩余能量升高，最多 2 层。归轨时可免费横移。'
    },
    hive: {
      name:'蜂巢意识', title:'万众一心', color:'#62eab3',
      story:'无数种生物共享同一个意识。只要能借神器让信息在星系间瞬时传递，整个银河系都可以成为它的身体。',
      ability:'万众一心', description:'两艘飞船共享科技，同格时可以合体，损失一舰后可以再生。'
    },
    planar: {
      name:'二维生命', title:'第三个方向', color:'#c09aff',
      story:'密闭区域里凭空出现了一个点。它扩大成圆，又缩小消失。数百年后，研究者才明白，有一颗球穿过了它们的世界。',
      ability:'双面世界', description:'翻面可切换装备，回合结束时可布置维度壁垒，阻挡对手。'
    },
    devoted: {
      name:'奉神者', title:'第一道神谕', color:'#ff776b',
      story:'数千年来，神殿第一次向信徒提出要求。登上圣殿，取回圣物。它曾是一艘工程船，至今仍能改变行星的轨道。',
      ability:'斗转星移', description:'选择一圈轨道，每花 1 点能量转动 1 格，最多 3 格。舰船和设施随之移动。'
    }
  };
  function shipSprite(id) {
    const view = {machine:'256 256 256 256', devoted:'0 512 256 256', cloud:'0 0 256 256',
      planar:'0 0 1024 1024', hive:'0 -152 1232 1232'};
    const half = (side, tone) => `<g clip-path="url(#hive-${side})">
      <use href="#vessel-hive" filter="url(#hive-${tone})"/>
      <use href="#vessel-hive" clip-path="url(#hive-eye-${side})"/></g>`;
    const picture = id === 'machine' ? '<use href="#sector-objects"/>'
      : id === 'devoted' ? '<use href="#sector-objects" filter="url(#vermilion)"/>'
      : id === 'hive' ? half('a','violet') + half('b','light') : `<use href="#vessel-${id}"/>`;
    return `<svg aria-hidden="true" viewBox="${view[id]}" overflow="hidden">${picture}</svg>`;
  }
  const valid = code => /^[A-Z0-9]{8}$/.test(code || '');
  const roomUrl = code => './?room=' + encodeURIComponent(code);
  const key = code => 'frontier.room.' + code;
  function read(k) {
    try { return localStorage.getItem(k); } catch { return null; }
  }
  function remember(code, token) {
    try {
      localStorage.setItem(key(code), token);
      localStorage.setItem('frontier.lastRoom', code);
    } catch { /* The current tab can still reconnect with its fragment. */ }
  }
  let code = (new URLSearchParams(location.search).get('room') || '').trim().toUpperCase();
  let token = location.hash.slice(1) || (valid(code) && read(key(code))) || '';
  let selected = 'machine', busy = false, loading = false, leaving = false, state;
  const cards = {};
  for (const [id, {name,color}] of Object.entries(races)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'race';
    button.dataset.race = id;
    button.style.setProperty('--tint',color);
    button.innerHTML = shipSprite(id) + '<span>' + name + '</span><i class="badge" aria-hidden="true"></i>';
    button.onclick = () => { selected = id; renderSelection(); };
    cards[id] = button;
    $('races').append(button);
  }
  function renderSelection() {
    const used = state?.seats || [];
    if (used.includes(selected)) selected = Object.keys(races).find(r => !used.includes(r));
    for (const [id, button] of Object.entries(cards)) {
      const chosen = id === selected, taken = used.includes(id);
      button.disabled = taken || busy;
      button.setAttribute('aria-pressed', chosen);
      button.setAttribute('aria-label', races[id].name + (taken ? '，已选走' : ''));
      const badge = button.querySelector('.badge');
      badge.classList.toggle('taken',taken);
      badge.textContent = taken ? '已选走' : chosen ? '✓' : '';
    }
    if (!selected) return;
    const {name,title,color,story,ability,description} = races[selected];
    const index = Object.keys(races).indexOf(selected) + 1;
    $('picker').style.setProperty('--civ',color);
    if ($('scene').getAttribute('src') !== art(selected)) $('scene').src = art(selected);
    $('subtitle').textContent = '0' + index + '　/　' + title;
    $('civilization').textContent = name;
    $('story').textContent = story;
    $('ability').textContent = ability;
    $('description').textContent = description;
    $('join').textContent = '以' + name + '加入房间';
  }
  function error(msg = '') {
    $('error').textContent = msg;
    $('error').hidden = !msg;
  }
  function lock(wait) {
    busy = wait;
    for (const id of ['solo','create','submit','join','start','code']) $(id).disabled = wait;
    renderSelection();
  }
  async function request(action, body, auth) {
    const headers = {'Content-Type':'application/json'};
    if (auth) headers['X-Game'] = auth;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 12000);
    try {
      const resp = await fetch('./api/room', {method:'POST',headers,cache:'no-store',
        body:JSON.stringify({action,...body}),signal:abort.signal});
      const data = await resp.json();
      if (data.error || !resp.ok) throw new Error(data.error || '房间暂时不可用。');
      return data;
    } catch (e) {
      if (e.name === 'AbortError' || e instanceof TypeError || e instanceof SyntaxError)
        throw new Error('连接中断，请检查网络后重试。');
      throw e;
    } finally { clearTimeout(timer); }
  }
  function enterRoom(id, credential) {
    if (credential) remember(id, credential);
    leaving = true;
    const destination = roomUrl(id) + (credential && read(key(id))!==credential ? '#' + credential : '');
    if (code === id) {
      // Invited guests remain on the same path. Changing a fragment alone
      // would keep the old unauthenticated polling state in this document.
      history.replaceState(null, '', destination);
      location.reload();
    } else location.assign(destination);
  }
  async function play(action, id) {
    if (busy || leaving) return;
    lock(true);
    error();
    try {
      if (document.documentElement.hasAttribute('data-static')) {
        if(location.protocol==='file:') throw Error('请启动文件夹中的网页服务后再打开游戏。');
        const seed=crypto.getRandomValues(new Uint32Array(1))[0];
        const url='./game.html?race='+selected+'&seed='+seed;
        location.assign(url);
        return;
      }
      if (action === 'start') {
        show(await request('start',{code},token));
      } else {
        const stored = id && read(key(id));
        if (stored && !code) return enterRoom(id,stored);
        if (id && !code) {
          const info = await request('status',{code:id});
          if (info.started || info.seats.includes(selected)) return enterRoom(id,null);
        }
        const data = await request(action,id ? {code:id,race:selected} : {race:selected});
        if (!valid(data.code) || !data.token) throw new Error('未能取得席位，请重新进入。');
        enterRoom(data.code,data.token);
      }
    } catch (e) { error(e.message); }
    finally { if (!leaving) lock(false); }
  }
  $('solo').onclick = () => play('solo');
  $('create').onclick = () => play('create');
  $('join').onclick = () => play('join',code);
  $('start').onclick = () => play('start');
  $('enter').onsubmit = e => {
    e.preventDefault();
    const id = $('code').value.trim().toUpperCase();
    if (valid(id)) play('join',id);
  };
  $('invite').onclick = async () => {
    const url = new URL(roomUrl(code),location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      $('invite').textContent = '已复制链接';
      setTimeout(() => { $('invite').textContent = '复制邀请链接'; },1800);
    } catch {
      $('link').value = url;
      $('link').hidden = false;
      $('link').select();
    }
  };
  function show(data) {
    if (data.started && data.me != null && token) {
      leaving = true;
      remember(code,token);
      location.replace('./game?room=' + encodeURIComponent(code) + (read(key(code))===token ? '' : '#' + token));
      return;
    }
    if (data.me != null && token) remember(code,token);
    const guest = data.me == null;
    const count = data.seats.filter(Boolean).length;
    $('picker').hidden = data.started || !guest || count === 4;
    $('join').hidden = $('picker').hidden;
    $('start').hidden = !data.host || data.started;
    $('invite').hidden = data.started;
    if (data.started) $('link').hidden = true;
    if (JSON.stringify(data) === JSON.stringify(state)) return;
    state = data;
    $('seats').replaceChildren(...data.seats.map((race,i) => {
      const box = document.createElement('div');
      const own = i === data.me;
      box.className = 'seat' + (own ? ' me' : '') + (race ? '' : ' empty');
      const panel = document.createElement('div');
      const title = document.createElement('small');
      title.textContent = '0' + (i+1) + ' 席' + (!i ? ' · 房主' : '') + (own ? ' · 你' : '');
      panel.append(title,race ? races[race].name : '等待加入');
      if (race) {
        box.style.setProperty('--tint',races[race].color);
        box.innerHTML = shipSprite(race);
      }
      box.append(panel);
      return box;
    }));
    $('status').textContent = data.started ? '对局已开始，无法加入。' :
      count === 4 ? '四席已满，即将进入对局。' :
      guest ? '选择一个尚未被选走的文明，加入这场对局。' :
      data.host ? '四人到齐自动开局。现在开始将由电脑补齐 ' + (4-count) + ' 个空位。' :
      '等待房主开始对局。四人到齐后将自动开始。';
    renderSelection();
  }
  let failed = false;
  async function poll() {
    if (leaving || busy || loading) return;
    loading = true;
    try {
      const data = await request('status',{code},token);
      if (busy || leaving) return;
      if (failed) error();
      failed = false;
      show(data);
    } catch (e) {
      if (!leaving && !busy) { failed = true; error(e.message); }
    } finally { loading = false; }
  }
  renderSelection();
  if(document.documentElement.hasAttribute('data-static')){
    $('create').hidden=$('enter').hidden=true;
    const last=read('frontier.solo.12.last');
    if (last && /^\.\/game\.html\?race=(machine|cloud|hive|planar|devoted)&seed=\d+$/.test(last)){
      $('resume').href=last;
      $('resume').textContent='继续上局 ↗';
      $('resume').hidden=false;
    }
    window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
    return;
  }
  if (code && !valid(code)) {
    error('房间号应为 8 位字母或数字，请重新输入。');
    code = '';
  }
  if (code) {
    document.body.classList.add('in-room');
    $('roomCode').textContent = code;
    $('back').hidden = $('room').hidden = false;
    $('home').hidden = $('picker').hidden = true;
    $('status').textContent = '正在连接房间…';
    poll();
    setInterval(() => { if (!document.hidden) poll(); },2200);
    document.addEventListener('visibilitychange',() => { if (!document.hidden) poll(); });
  } else {
    const last = read('frontier.lastRoom');
    if (valid(last) && read(key(last))) {
      $('resume').href = roomUrl(last);
      $('resume').textContent = '重返 ' + last + ' ↗';
      $('resume').hidden = false;
    }
  }
  window.addEventListener('pageshow',e => { if (e.persisted) location.reload(); });
})();
