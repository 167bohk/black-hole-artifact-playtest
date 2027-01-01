/* Read-only targeting aid. Use the same hex space, camera and live projection
 * as the Beta board. Never queue an action or roll a future target here. */
(() => {
  'use strict';
  const map=$('map'), heading=document.querySelector('.board-heading');
  const tiers={small:'小型',medium:'中型',large:'大型',summon:'召唤物',boss:'守护者'};
  const order=['attack','control','reaction','support','idle','passive'];
  const radar='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>'+
    '<path d="M12 6a6 6 0 1 0 6 6M12 12l8-8"/><circle cx="12" cy="12" r="1"/></svg>';
  heading.querySelector('.mission').insertAdjacentHTML('beforebegin',
    '<button id="intentToggle" type="button" aria-expanded="false" aria-controls="intentList" hidden>'+
    radar+'野怪意图 <span></span><i></i></button>');
  const toggle=$('intentToggle');
  document.querySelector('.battlefield').insertAdjacentHTML('beforeend',
    '<section id="intentList" aria-label="在场野怪" hidden><div class="scan-head">'+
    '<strong>野怪意图</strong><span>点击定位并固定</span><button type="button" aria-label="关闭野怪列表">×</button>'+
    '</div><div class="scan-rows"></div></section>'+
    '<aside id="intentCard" aria-label="野怪详情" hidden></aside>');
  const list=$('intentList'), rows=list.querySelector('.scan-rows'), card=$('intentCard');
  const layer=document.createElementNS(map.namespaceURI,'g');
  layer.id='intentRange';
  layer.setAttribute('pointer-events','none');
  $('objects').before(layer);
  let frame, pinned=null, shown=null, byCell=new Map();
  const distance=(a,b)=>ring([a[0]-b[0],a[1]-b[1]]);
  const locked=(plan,p)=>plan.locks?.includes(p.id);
  function exposure(fleet,plan){
    const hits=fleet.filter(p=>locked(plan,p) || (!plan.locks?.length &&
      ['attack','control'].includes(plan.kind) && plan.cells.some(pos=>String(pos)===String(p.pos))));
    return !hits.length?'':hits.map(who).join('、')+(plan.locks?.length?' 被锁定':' 在范围内');
  }
  const own=f=>f.players.filter(p=>p.hp>0 && p.seat===f.me);
  const health=(hp,max)=>'<span class="scan-hp">'+window.BetaUI.resourceIcon('hpBlue')+
    '<span class="sr-only">生命</span>'+hp+'/'+max+'</span>';

  // The click inspector and the non-blocking map card share the same text.
  function detail(f,i) {
    const [pos,name,tier,hp]=f.mobs[i], plan=f.mob_intents[i];
    const loot=(f.mob_info[i]||'无').replace(/^(现有护盾 \d+\s*)?掉落 · /,'');
    const danger=exposure(own(f),plan);
    const line=(label,value)=>value?'<div class="scan-line"><span>'+label+'</span><div>'+esc(value)+'</div></div>':'';
    return '<section class="mob-detail" data-order="'+plan.kind+'">'+
      '<div class="scan-title"><strong>'+esc(name)+'</strong>'+health(hp,plan.max_hp)+'</div>'+
      '<div class="scan-position">'+tiers[tier]+'　'+point(pos)+' · 第 '+ring(pos)+' 圈'+
        (danger?'<em>'+esc(danger)+'</em>':'')+'</div>'+
      '<div class="scan-move"><div><strong>'+esc(plan.intent)+'</strong><span>'+esc(plan.timing)+'</span></div>'+
        esc(plan.action)+'</div>'+
      line('应对',plan.counter)+line('机制',plan.mechanic)+line('后续',plan.cycle)+line('掉落',loot)+'</section>';
  }
  window.mobDetail=detail;

  function arrow(a,b,step='') {
    const [x,y]=xy(a),[u,v]=xy(b);
    const angle=Math.atan2(v-y,u-x)*180/Math.PI;
    return '<g transform="translate('+u+' '+v+') rotate('+angle+')" '+step+'>'+
      '<path class="scan-arrow" d="M-22 -2H-7V-6L3 0 -7 6V2H-22Z"/></g>';
  }
  function highlight(i) {
    if(i===null){layer.replaceChildren();return}
    const [pos]=frame.mobs[i], plan=frame.mob_intents[i];
    layer.dataset.order=plan.kind;
    const marks=plan.cells.map(c=>at(c,'<path class="scan-cell" data-intent-cell="'+c+'" d="'+hex+'"/>',0,0,.91));
    const steps=plan.path;
    steps.forEach((c,j)=>marks.push(arrow(j?steps[j-1]:pos,c,'data-intent-step="'+c+'"')));
    if(plan.intent==='肃清'||plan.intent==='六向贯穿'){
      for(const c of plan.cells)marks.push(arrow(pos,c));
    }
    for(const id of new Set(plan.locks)){
      const p=ship(frame,id);
      if(p?.hp)marks.push(at(p.pos,'<path class="scan-lock" d="'+hex+'"/>'));
    }
    marks.push(at(pos,'<path class="scan-origin" d="'+hex+'"/>'));
    layer.innerHTML=marks.join('');
  }
  function dismiss() {
    shown=pinned=null;
    card.hidden=true;
    card.replaceChildren();
    highlight(null);
  }
  function show(i, fixed, leftEdge=false) {
    if(shown===i && fixed===card.classList.contains('fixed') && leftEdge===card.classList.contains('opposite'))return;
    shown=i;
    pinned=fixed?i:null;
    const same=byCell.get(String(frame.mobs[i][0]));
    const group=same.length>1 ? '<span>同格 '+(same.indexOf(i)+1)+' / '+same.length+'</span>' : '';
    card.classList.toggle('fixed',fixed);
    card.classList.toggle('opposite',leftEdge);
    card.innerHTML=detail(frame,i)+'<div class="scan-foot">'+group+
      (fixed ? (group?'<button type="button" data-more>下一只</button>':'')+
        '<button type="button" data-release>取消固定　Esc</button>' : '<span>右键固定'+(group?'后可切换':'')+'</span>')+'</div>';
    card.hidden=false;
    highlight(i);
  }
  function closeList() {
    list.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    if(shown===null)highlight(null);
  }
  function blocked(){
    return aiming || window.fanAiming?.() || map.classList.contains('pickOrbit') ||
      $('stage').classList.contains('is-marking') || document.querySelector('dialog[open],[data-card-drop-zone]');
  }
  function hover(e){
    const group=byCell.get(e.target.dataset.cell);
    if(!group || e.buttons || blocked()){
      if(pinned===null && shown!==null)dismiss();
      return;
    }
    if(!list.hidden || pinned!==null){
      if(group.includes(pinned))$('tip').style.display='none';
      return;
    }
    $('tip').style.display='none';
    show(group[0],false,e.clientX<385);
  }
  map.addEventListener('pointermove',hover);
  const clearHover=()=>{if(shown!==null && pinned===null)dismiss()};
  map.addEventListener('pointerleave',clearHover);
  map.addEventListener('wheel',clearHover);
  map.addEventListener('contextmenu',e=>{
    const group=byCell.get(e.target.dataset.cell);
    if(!group || blocked())return;
    e.preventDefault();
    $('tip').style.display='none';
    closeList();
    if(group.includes(pinned))dismiss();
    else show(group[0],true,e.clientX<385);
  });
  card.onclick=e=>{
    if(e.target.closest('[data-release]'))dismiss();
    if(e.target.closest('[data-more]')){
      const same=byCell.get(String(frame.mobs[pinned][0]));
      show(same[(same.indexOf(pinned)+1)%same.length],true,card.classList.contains('opposite'));
    }
  };
  function openList(){
    dismiss();
    const fleet=own(frame);
    const entries=frame.mobs.map(([pos,name,tier,hp],i)=>{
      const plan=frame.mob_intents[i];
      const d=Math.min(...fleet.map(p=>distance(pos,p.pos)));
      const risk=exposure(fleet,plan);
      const priority=risk ? -1 : order.indexOf(plan.kind);
      const range=Number.isFinite(d)?'距我 '+d+' 格':point(pos);
      return {priority,d,html:'<button type="button" data-intent="'+i+'" data-order="'+plan.kind+'">'+
        '<strong>'+esc(name)+'</strong><em>'+esc(plan.short)+'</em>'+
        '<small>'+tiers[tier]+' · '+range+' · 生命 '+hp+'</small>'+
        '<small>'+esc(plan.timing)+'</small>'+(risk?'<span>'+esc(risk)+'</span>':'')+'</button>'};
    });
    rows.innerHTML=entries.sort((a,b)=>a.priority-b.priority || a.d-b.d).map(x=>x.html).join('');
    list.hidden=false;
    rows.scrollTop=0;
    toggle.setAttribute('aria-expanded','true');
  }
  toggle.onclick=()=>list.hidden?openList():closeList();
  list.querySelector('.scan-head button').onclick=closeList;
  rows.onpointerover=e=>{
    const btn=e.target.closest('button');
    if(btn && !btn.contains(e.relatedTarget))highlight(+btn.dataset.intent);
  };
  rows.onpointerleave=()=>{if(!list.hidden)highlight(null)};
  rows.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const i=+btn.dataset.intent;
    closeList();
    const [pos]=frame.mobs[i];
    const {cells,path}=frame.mob_intents[i];
    const extent=Math.max(0,...cells.concat(path).map(c=>distance(pos,c)));
    if(extent>5 || frame.mobs[i][2]==='boss')window.starview.fit();
    else window.starview.focus(pos,extent>2?'artifact':'maximum');
    show(i,true);
  };
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
    closeList();dismiss();
  });
  document.addEventListener('pointerdown',e=>{
    if(e.target.closest('#intentCard,#intentList,#intentToggle'))return;
    if(!list.hidden)closeList();
    if(shown!==null && (pinned===null || e.target.closest('#hand,.map-camera,[data-plan],[data-command],.pilot,[data-map-ping-toggle]')))dismiss();
  },true);
  window.renderIntents=f=>{
    frame=f;
    closeList();dismiss();
    byCell=new Map();
    toggle.hidden=!f.mob_intents?.length || f.done;
    if(toggle.hidden)return;
    for(const [i,[pos]] of f.mobs.entries()){
      const key=String(pos);
      if(!byCell.has(key))byCell.set(key,[]);
      byCell.get(key).push(i);
    }
    toggle.querySelector('span').textContent=f.mobs.length;
    const bossIndex=f.mobs.findIndex(m=>m[2]==='boss');
    if(bossIndex>=0 && f.artifact==='sealed' && !ship(f,f.active)?.bound){
      const plan=f.mob_intents[bossIndex];
      $('objective').querySelector('span').append(' · '+plan.short);
    }
  };
})();
