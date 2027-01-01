/* Present the public tail of a decision through the same map, effects, cards and
 * roster as a regular turn. A playback frame never advances the room revision. */
(() => {
  'use strict';
  const ui=window.BetaUI, dock=$('sidebar');
  window.botTail=new WeakMap();
  const box=document.createElement('section');
  box.id='botPlayback';
  box.hidden=true;
  box.innerHTML='<div class="botLine"><strong aria-live="polite"></strong><small></small></div>'+
    '<progress max="1" value="0" aria-label="电脑行动进度"></progress>'+
    '<div class="botButtons"><button type="button" id="botPause">暂停</button>'+
    '<select id="botPace" aria-label="电脑行动速度"></select>'+
    '<button type="button" id="botSkip" title="直接显示下一次需要操作的局面">跳过播放</button></div>';
  dock.querySelector('.command-centre').after(box);
  const pause=$('botPause'), pace=$('botPace'), skip=$('botSkip'), bar=box.querySelector('progress');
  const setting='frontier.botStepMs';
  ui.botStepOptionsMs.forEach((ms,i)=>pace.add(new Option(['快速','标准','慢速','细看'][i]+' '+ms/1000+'s',ms)));
  let saved;
  try{saved=Number(localStorage.getItem(setting))}catch{}
  pace.value=String(ui.botStepOptionsMs.includes(saved)?saved:2000);
  let paused=false, skipped=false, wake, follow, movedCamera;
  pace.onchange=()=>{
    try{localStorage.setItem(setting,pace.value)}catch{}
    wake?.();
  };
  function toggle(hold) {
    paused=hold;
    window.holdPlayedCard?.(hold);
    pause.textContent=hold?'继续':'暂停';
    pause.setAttribute('aria-pressed',String(hold));
    wake?.();
  }
  pause.onclick=()=>toggle(!paused);
  skip.onclick=()=>{skipped=true;wake?.()};
  for(const event of ['pointerdown','wheel','keydown']) document.addEventListener(event,e=>{
    if(!box.hidden && !box.contains(e.target))follow=false;
  },true);

  function label(f,step) {
    const play=step.plays[0], row=step.logs[0], move=step.moves[0];
    const pilot=id=>name(f,id);
    const parts=[];
    if(play)parts.push(pilot(play[2])+' · '+(cards[play[1]] || '使用技能'));
    if(move)parts.push(pilot(move[3])+' '+({jump:'跃迁',forced:'被推移',remote:'被遥控',sling:'引力弹弓'}[move[4]]||'移动')+'至 '+point(move[6]));
    if(step.crafted.length)parts.push(pilot(step.crafted[0])+' 制造装备');
    if(row) {
      const [,,tag,a,b,c,d,h]=row;
      if(tag==='野怪')parts.push(b+' −'+d+(h>0?'　剩 '+h:'　击毁'));
      else if(tag==='承伤')parts.push(pilot(a)+' 生命 −'+b);
      else if(tag==='event')parts.push(pilot(a)+' 触发「'+events[c]+'」');
      else if(tag==='科技')parts.push(pilot(a)+' 学会「'+b+'」');
      else if(tag==='沉没')parts.push(pilot(a)+' 被击毁');
      else if(tag==='wake')parts.push('世界维持系统苏醒');
      else if(tag==='斗转星移')parts.push('第 '+b+' 圈'+(c>0?'顺':'逆')+'时针转动 '+Math.abs(c)+' 格');
      else if(!parts.length)parts.push(tag);
    }
    return parts.join('\n');
  }
  // Follow an off-screen action once. Dragging or zooming hands the camera back.
  function track(f,step) {
    if(!follow)return;
    const [,,tag,a,,c]=step.logs[0]||[];
    const play=step.plays[0];
    const pos=step.moves[0]?.[6] || (tag==='野怪'?c:tag==='承伤'?ship(f,a)?.pos:null)
      || play?.[5] || play?.[4] || ship(f,step.crafted[0])?.pos;
    if(!pos)return;
    const cell=$('map').querySelector('.hit[data-cell="'+pos+'"]');
    if(!cell)return;
    const r=cell.getBoundingClientRect();
    const top=document.querySelector('.pilots').getBoundingClientRect().bottom;
    if(r.left<80 || r.right>dock.getBoundingClientRect().left || r.top<top || r.bottom>innerHeight*.81) {
      window.starview.focus(pos,'current');
      movedCamera=true;
    }
  }
  async function read(f,step){
    let progress=0;
    while(progress<1 && !skipped){
      const ms=Number(pace.value);
      const basic=step.plays.length?ms:step.moves.length?ui.moveEffectMs:900;
      const duration=Math.max(f.effectMs||0,step.plays.length?basic:basic*Math.sqrt(ms/2000));
      const start=performance.now(), running=!paused;
      await new Promise(resolve=>{
        const timer=running?setTimeout(resolve,Math.ceil(duration*(1-progress))):null;
        wake=()=>{clearTimeout(timer);resolve()};
      });
      wake=null;
      if(running)progress+=(performance.now()-start)/duration;
    }
  }
  window.playBots=async (before,next)=>{
    const frames=next.timeline;
    delete next.timeline;
    if(!frames?.length)return;
    if(!before && next.revision===0 && frames[0].opening && frames.length>1){
      const key='frontier.opening.'+frontierRoom+'.'+next.me;
      try{
        if(sessionStorage.getItem(key))return;
        sessionStorage.setItem(key,'1');
      }catch{}
      const opening=frames.shift();
      before={...next,...opening,revision:0,done:false,options:[],prompt:null,
        players:next.players.map((p,i)=>({...p,...opening.players[i]})),eventReports:[]};
    }else if(!before || before.me!==next.me || before.revision+1!==next.revision)return;
    let prev=before;
    // Pending response cards belong to Beta's live response panel.
    const z=next.prompt, last=frames.at(-1).plays.at(-1);
    const responding=z && last && (['area','counter','defense','bid'].includes(z.event) &&
      last[2]===z.actor && last[1]===(z.event==='bid'?'standoff':z.skill) ||
      next.options.some(o=>o.key.startsWith('evade:')) && last[3]===z.actor);
    const count=frames.length-Number(!!responding);
    if(!count)return;
    if(before.opening){
      state={...before,playStep:-1};
      render();
    }
    skipped=false; follow=true; movedCamera=false;toggle(false);
    box.hidden=false;
    dock.scrollTop=0;
    bar.max=count;
    message('');aiming=false;
    const tail={moves:[...next.moves],logs:window.freshBattleLines(before.logs,next.logs)};
    function consume(rows,played) {
      for(const line of played) {
        const key=JSON.stringify(line);
        const match=rows.findIndex(r=>JSON.stringify(r)===key);
        if(match>=0)rows.splice(match,1);
      }
    }
    try {
      for(let i=0;i<count && !skipped;i++) {
        const step=frames[i];
        const players=prev.players.map((p,j)=>({...p,...step.players[j]}));
        const f={...prev,...step,players,playStep:i+1,readMs:Number(pace.value),
          fxScale:Math.min(1,Number(pace.value)/2000),stepLogs:step.logs,options:[],prompt:null,
          result:null,peek:null,locked:false,returned:false,alerts:[],
          plays:prev.plays.concat(step.plays).slice(-12),logs:prev.logs.concat(step.logs).slice(-40)};
        const own=seat(f,f.me);
        for(const p of own){
          p.connected=own.length===2 && own.every(q=>q.hp && ring([p.pos[0]-q.pos[0],p.pos[1]-q.pos[1]])<=5);
          p.energy_pool=own.reduce((n,q)=>n+(p.id===q.id||p.connected?q.energy:0),0);
        }
        consume(tail.moves,step.moves);
        consume(tail.logs,step.logs);
        state=f;
        render();
        box.querySelector('strong').textContent=label(f,step);
        box.querySelector('small').textContent=(i+1)+' / '+count;
        bar.value=i+1;
        track(f,step);
        prev=f;
        await read(f,step);
      }
    } catch(error) {
      console.error('电脑行动播放失败',error);
      skipped=true;
    } finally {
      window.holdPlayedCard(false);
      window.botTail.set(next,{...tail,skipped});
      box.hidden=true;
      if(movedCamera && follow)window.starview.focus(ship(next,next.active)?.pos,'current');
    }
  };
})();
