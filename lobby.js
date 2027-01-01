'use strict';
(() => {
  const {syncRoomLobby, t, setLanguage, isEnglish, orbitMark, civilizationIds, civName, profiles, shipSprite} = BetaLobby;
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const standalone = document.documentElement.hasAttribute('data-static');
  const valid = id => /^[A-Z0-9]{8}$/.test(id || '');
  const key = code => 'frontier.room.' + code;
  const roomUrl = code => './?room=' + encodeURIComponent(code);
  const race = pick => pick === 'devout' ? 'devoted' : pick;
  const civ = race => race === 'devoted' ? 'devout' : race;
  const pilot = index => 'p' + (index+1);
  function read(k) {
    try { return localStorage.getItem(k); } catch { return null; }
  }
  function remember(code, token) {
    try {
      localStorage.setItem(key(code), token);
      localStorage.setItem('frontier.lastRoom', code);
    } catch { /* Restricted storage can still use a fragment in this tab. */ }
  }
  const requested = (params.get('room') || '').trim().toUpperCase();
  const code = !standalone && valid(requested) ? requested : '';
  let token = code && (read(key(code)) || location.hash.slice(1));
  const last = read('frontier.lastRoom');
  const solo = read('frontier.solo.12.last');
  const canResumeSolo = /^\.\/game\.html\?race=(machine|cloud|hive|planar|devoted)&seed=\d{1,10}$/.test(solo || '');
  let leaving = false, polling = false, waiting, previousDialog, failed = false;
  let version = 0;
  $('.brand').insertAdjacentHTML('afterbegin', orbitMark);

  async function request(action, body, auth) {
    const headers = {'Content-Type':'application/json'};
    if (auth) headers['X-Game'] = auth;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 12000);
    try {
      const resp = await fetch('./api/room', {method:'POST',headers,cache:'no-store',
        body:JSON.stringify({action,...body}),signal:abort.signal});
      const data = await resp.json();
      if (data.error || !resp.ok) throw new Error(data.error || t('房间暂时不可用。','Room unavailable.'));
      return data;
    } catch (e) {
      if (e.name === 'AbortError' || e instanceof TypeError || e instanceof SyntaxError)
        throw new Error(t('连接中断，请检查网络后重试。','Connection lost. Check your network and try again.'));
      throw e;
    } finally { clearTimeout(timer); }
  }

  function roster(data) {
    const seats = data.seats.map(civ);
    const free = civilizationIds.filter(c => !seats.includes(c));
    return {
      code:data.code, seat:pilot(data.me), hostSeat:pilot(data.hostSeat ?? 0),
      occupied:seats.flatMap((c,i) => c ? [pilot(i)] : []),
      civilizations:Object.fromEntries(seats.map((c,i) => [pilot(i),c || free.shift()]))
    };
  }
  function navigate(url) {
    leaving = true;
    location.assign(url);
  }
  function enterRoom(id, credential) {
    if (credential) remember(id, credential);
    const dest = roomUrl(id) + (credential && read(key(id))!==credential ? '#' + credential : '');
    if (code !== id) return navigate(dest);
    // The original invite page may be identical except for the credential.
    leaving = true;
    history.replaceState(null,'',dest);
    location.reload();
  }
  function show(data) {
    if (data.me != null && token) {
      remember(code,token);
      if (location.hash && read(key(code))===token) history.replaceState(null,'',roomUrl(code));
      if (data.started) {
        leaving = true;
        location.replace('./game?room=' + code + (read(key(code))===token ? '' : '#' + token));
        return;
      }
      room.view = roster(data);
      room.resumable = undefined;
    } else {
      room.view = undefined;
      if (token) {
        // Stale credentials must not permanently lock the picker in resume mode.
        try { localStorage.removeItem(key(code)); } catch { /* unavailable */ }
        room.resumable = undefined;
        token = '';
        history.replaceState(null,'',roomUrl(code));
      }
      if (data.started) room.notice = t('对局已开始，无法加入。','Match already started.');
    }
    waiting = data;
    render();
  }
  async function run(fn) {
    if (room.busy || leaving) return;
    version++;
    room.busy = true;
    room.notice = '';
    render();
    try { await fn(); }
    catch (e) { room.notice = e.message; }
    finally {
      room.busy = false;
      if (!leaving) render();
    }
  }
  function play(action, seat, choice, id) {
    if (action === 'join') {
      const saved = read(key(id));
      if (saved) return enterRoom(id,saved);
    }
    const input = $('#seed');
    if (action !== 'join' && !input.reportValidity()) return;
    const seed = input.disabled || input.value === '' ? undefined : input.valueAsNumber;
    return run(async () => {
      if (standalone) {
        if (location.protocol === 'file:') throw Error(t('请启动网页服务后再打开游戏。','Open this page through a web server.'));
        const value = seed ?? crypto.getRandomValues(new Uint32Array(1))[0];
        return navigate('./game.html?race='+race(choice)+'&seed='+value);
      }
      const data = await request(action, {code:id,seat:Number(seat.slice(1))-1,race:race(choice),
        seed:action === 'join' ? undefined : seed});
      if (!valid(data.code) || !data.token) throw Error(t('未能取得席位。','Could not take this seat.'));
      enterRoom(data.code,data.token);
    });
  }

  // OnlineRoom-shaped adapter. The only authoritative roster is the server's
  // four-slot projection. Draft picks and translated labels remain local.
  const room = {
    lobby:true, busy:false, lobbyCode:code, view:undefined,
    notice:!standalone && requested && !code ? t('请输入 8 位房间码。','Enter an 8-character room code.') : '',
    resumable:!standalone && valid(last) && read(key(last)) ? last : undefined,
    async seats(id) {
      const info = code === id && waiting ? waiting : await request('status',{code:id});
      if (id === code && $('#submit')) $('#submit').id = 'join';
      return roster(info);
    },
    savedSeatFor(id) {
      if (room.view && id === code) return room.view.seat;
      return valid(id) && read(key(id)) ? 'p1' : undefined;
    },
    join(seat,id,choice) { return play(id ? 'join' : 'create',seat,choice,id); },
    resume() {
      if (standalone && canResumeSolo) return navigate(solo);
      if (room.resumable) enterRoom(room.resumable,read(key(room.resumable)));
    },
    chooseCivilization(choice) {
      return run(async () => show(await request('choose',{code,race:race(choice)},token)));
    },
    // The waiting room itself stays open after a successful change.
    closeLobby() {}
  };

  function injectControls(dialog) {
    const form = $('[data-seating-form]');
    const field = form.elements.code;
    field.id = 'code';
    $('[data-create]').id = 'create';
    $('[data-resume]').id = 'resume';
    form.querySelector('[type=submit]').id = 'submit';
    if (room.view) {
      form.hidden = true;
      $('[data-close-room]').onclick = () => navigate('./');
      form.insertAdjacentHTML('beforebegin',`
        <p><b data-room-code id="roomCode"></b></p>
        <div id="seats"></div><p id="status" role="status"></p>
        <div class="controls">
          <button id="invite" data-copy-room></button>
          <button id="start" data-fill-bots></button>
        </div><input readonly id="link" hidden>`);
      $('#roomCode').textContent = code;
      $('#start').onclick = () => run(async () => show(await request('start',{code},token)));
      $('#invite').onclick = async () => {
        const url = new URL(roomUrl(code),location.href).href;
        try {
          await navigator.clipboard.writeText(url);
          $('#invite').textContent = t('已复制链接','Invite link copied');
          setTimeout(() => { $('#invite').textContent = t('复制邀请链接','Copy Invite'); },1800);
        } catch {
          $('#link').value = url;
          $('#link').hidden = false;
          $('#link').select();
        }
      };
    } else {
      form.hidden = standalone;
      form.insertAdjacentHTML('afterend',`
        <div class="solo-settings">
          <div class="controls"><button id="solo" type="button"></button></div>
          <label><span></span><input id="seed" type="number" min="0" max="4294967295" step="1" inputmode="numeric"></label>
        </div>`);
      if (/^\d{1,10}$/.test(params.get('seed') || '')) $('#seed').value = params.get('seed');
      $('#solo').onclick = () => play('solo',standalone ? 'p1' : form.elements.seat.value || 'p1',
        $('[data-pick][aria-pressed=true]').dataset.pick);
      field.oninput = () => {
        $('#solo').disabled = !!field.value.trim();
        $('#seed').disabled = !!field.value.trim();
      };
    }
    dialog.addEventListener('click',event => {
      if (event.target.closest('[data-language-toggle]')) {
        setLanguage(isEnglish()?'zh':'en');
        render();
      }
      if (event.target.closest('[data-planar-preview]')) inspectPlanar();
      if (event.target.closest('.rulebook-link')) {
        event.preventDefault();
        rules();
      }
    });
  }

  function inspectPlanar() {
    const panel = document.createElement('dialog');
    panel.className = 'room-lobby planar-inspect';
    panel.innerHTML = `<section class="room-form">
      <header class="room-form-heading"><h2>${civName('planar')}</h2><button type="button">${t('关闭','Close')}</button></header>
      <button type="button" data-flip-planar aria-pressed="false">
        <img src="./assets/section-a.png" alt=""><img src="./assets/section-b.png" alt="">
        <span></span>
      </button></section>`;
    const flip = panel.querySelector('[data-flip-planar]');
    const show = back => {
      flip.setAttribute('aria-pressed',String(back));
      flip.querySelector('span').textContent = back ? t('反面 B · 点击翻面','Side B · Flip') : t('正面 A · 点击翻面','Side A · Flip');
    };
    show(false);
    flip.onclick = () => show(flip.getAttribute('aria-pressed')!=='true');
    panel.querySelector('header button').onclick = () => panel.close();
    panel.onclose = () => panel.remove();
    document.body.append(panel);
    panel.showModal();
    flip.focus();
  }

  function rules() {
    const panel = document.createElement('dialog');
    panel.className = 'room-lobby quick-rules';
    panel.innerHTML = `<section class="room-form">
      <header class="room-form-heading"><h2>${t('试玩规则','Playtest Rules')}</h2><button>${t('关闭','Close')}</button></header>
      <p>${t('击毁中央守护者后，神器洗入高级牌堆。每次取得神器都需同步一轮。携带舰回到自己的出生虫洞，同步完成后自动花 1 能量向母星上传权限并获胜。敌舰同格不阻止上传。最后的幸存者也能获胜。','Defeat the Guardian to shuffle the Artifact into the premium deck. Each acquisition takes a full round to sync. Once synced, the carrier automatically spends 1 energy at its own starting wormhole to upload control to its homeworld and win. Enemies on that hex cannot block the upload. The last surviving pilot also wins.')}</p>
      <p>${t('点绿色格移动，经过问号会触发事件。指向野怪查看预告。击毁后驶入掉落格拾取战利品。','Click a green hex to move. Entering a question mark triggers an event. Inspect enemies for warnings. Move onto their wreckage to claim loot.')}</p>
      <p>${t('拖动手牌到目标出牌，按 Esc 取消。可用两张实体手牌制造装备。基础装备栏数等于生命上限，蜂巢每舰、二维生命每面各自计算。','Drag cards onto targets. Esc cancels. Craft equipment with two physical hand cards. Each ship or planar face has one base slot per point of maximum HP.')}</p>
      <p>${t('用滚轮缩放，拖动地图或按 WASD 平移。点顶部席位定位舰船。回合和响应操作在右侧。','Scroll to zoom. Drag or use WASD to pan. Click a pilot to find their ship. Turn actions and responses appear on the right.')}</p>
      </section>`;
    panel.querySelector('button').onclick = () => panel.close();
    panel.onclose = () => panel.remove();
    document.body.append(panel);
    panel.showModal();
  }

  function render() {
    syncRoomLobby(room);
    const dialog = $('.room-lobby');
    if (previousDialog !== dialog) {
      previousDialog = dialog;
      injectControls(dialog);
    }
    $('.wordmark h1').textContent = t('黑洞神器','Black Hole Artifact');
    document.title = $('.wordmark h1').textContent + ' · Frontier';
    $('.rulebook-link').removeAttribute('target');
    $('.rulebook-link').href = '#rules';
    $('.rulebook-link').title = t('查看试玩规则','View playtest rules');
    if (!room.view) {
      if (standalone) {
        $('#room-lobby-title').textContent = t('单人试玩','Solo Play');
        $('.room-form-heading + p').textContent = t('选择文明，与三名电脑对战。你坐 01 席。','Choose a civilization and play against three bots from seat 01.');
        $('#resume').hidden = !canResumeSolo;
        $('#resume').textContent = t('继续上局','Resume Game');
      }
      const disabled = room.busy || !!$('#code').value.trim();
      $('#solo').disabled = $('#seed').disabled = disabled;
      $('#solo').textContent = t('单人开局','Play Solo');
      $('#seed').previousElementSibling.textContent = t('地图种子（可选）','Seed (optional)');
      $('#seed').placeholder = t('随机','Random');
      return;
    }
    $('[data-close-room]').textContent = t('返回大厅','Lobby');
    $('#invite').textContent = t('复制邀请链接','Copy Invite');
    $('#start').hidden = !waiting.host;
    $('#start').disabled = room.busy;
    $('#start').textContent = t('用电脑补齐并开局','Fill with Bots');
    $('#status').textContent = waiting.host
      ? t('四人到齐自动开局。现在开始会用电脑补齐空位。','Start now with bots or wait for all four pilots.')
      : t('等待房主开局。四人到齐后会自动开始。','Waiting for the host or all four pilots.');
    $('#seats').replaceChildren(...waiting.seats.map((pick,i) => {
      const row = document.createElement('div');
      const own = i === waiting.me;
      row.className = 'seat' + (own?' me':'') + (pick?'':' empty');
      row.textContent = '0'+(i+1)+'　';
      if (pick) {
        const id = civ(pick);
        row.style.color = profiles[id].color;
        row.insertAdjacentHTML('beforeend',shipSprite(id));
      }
      row.append(pick ? civName(civ(pick)) : t('等待加入','Open'));
      if (own) row.append(t(' · 你',' · You'));
      if (pilot(i)===room.view.hostSeat) row.append(t(' · 房主',' · Host'));
      return row;
    }));
  }

  async function poll() {
    if (leaving || polling || room.busy) return;
    const started = version;
    polling = true;
    try {
      const data = await request('status',{code},token);
      if (leaving || room.busy || started!==version) return;
      if (!failed && JSON.stringify(data)===JSON.stringify(waiting)) return;
      failed = false;
      room.notice = '';
      show(data);
      if (!room.view && $('#code').value===code) $('#code').dispatchEvent(new Event('input'));
    } catch (e) {
      if (!leaving && !room.busy && started===version) {
        failed = true;
        room.notice = e.message;
        render();
      }
    } finally { polling = false; }
  }

  render();
  if (code) {
    poll();
    setInterval(() => { if (!document.hidden) poll(); },2200);
    document.addEventListener('visibilitychange',() => { if (!document.hidden) poll(); });
  }
  window.addEventListener('pageshow',e => { if (e.persisted) location.reload(); });
})();
