'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const art = race => './assets/civ-' + (race === 'devoted' ? 'devout' : race) + '.webp';
  const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  const races = {
    machine: ['智械文明', '能源调配', '用 1 点生命换 1 点能量，至少保留 1 点生命。', 'M12 2 21 7v10l-9 5-9-5V7Zm0 5 5 3v4l-5 3-5-3v-4ZM12 2v5m9 10-4-3M3 17l4-3'],
    cloud: ['云海生命', '星海浮游', '离开轨道面储存能量，归轨时可免费横移。', 'M3 8q4-5 9-1t9-1M3 13q4-5 9-1t9-1M3 18q4-5 9-1t9-1'],
    hive: ['蜂巢意识', '万众一心', '指挥两艘共享科技的飞船。同格可以合体，损失一舰后可以再生。', 'M12 2 17 5v6l-5 3-5-3V5ZM7 11l-5 3v5l5 3 5-3v-5m0 5 5 3 5-3v-5l-5-3'],
    planar: ['二维生命', '双面世界', '翻面切换装备，或在回合末布置维度壁垒，阻挡对手。', 'M12 3 22 9 12 15 2 9Zm-10 11 10 6 10-6'],
    devoted: ['奉神者', '斗转星移', '转动一圈轨道，让舰船和设施随之移位。', 'M12 2v5m0 10v5M2 12h5m10 0h5M12 5l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1']
  };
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
  for (const [id, [name,,,glyph]] of Object.entries(races)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'race';
    button.dataset.race = id;
    button.innerHTML = '<img alt="" src="' + art(id) + '"><span class="race-name">' +
      icon(glyph) + name + '</span><span class="badge" aria-hidden="true"></span>';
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
      button.setAttribute('aria-label', races[id][0] + (taken ? '，已选走' : ''));
      const badge = button.querySelector('.badge');
      badge.classList.toggle('taken',taken);
      badge.innerHTML = taken ? '已选走' : chosen ? icon('M4 12l5 5L20 6') : '';
    }
    if (!selected) return;
    $('ability').textContent = races[selected][1];
    $('description').textContent = races[selected][2];
    $('join').textContent = '以' + races[selected][0] + '加入房间';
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
      panel.append(title,race ? races[race][0] : '等待加入');
      if (race) box.innerHTML = '<img src="' + art(race) + '" alt="">' + icon(races[race][3]);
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
    const quick=$('home');
    quick.style.gridTemplateColumns='minmax(0,1fr)';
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
    $('back').hidden = $('room').hidden = $('join').hidden = false;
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
