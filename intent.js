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
  // Original 20-unit silhouettes, shared by the map, legend and inspector.
  // A dark keyline keeps the same symbol legible on ice, fog and stars.
  const symbols={
    attack:['攻击','#ff5344','M2 18 3 15 6 12 3 9 5 8 8 10 14 3 19 1 17 7 10 13 12 16 11 18 8 15 5 18Z','M8 11 17 3 10 12Z M4 16 6 13 7 14Z'],
    counter:['近防或反击','#ffb637','M2 8 10 1V5H12Q19 5 19 12Q19 18 12 19L9 16Q15 16 15 12Q15 9 10 10V14Z','M4 8 9 4V6L14 7H9V6Z'],
    missile:['条件导弹','#ffb637','M2 18 4 13 6 15 9 17ZM2 11 5 7 8 7Q12 1 19 1Q19 8 13 12L13 15 9 18 9 14 6 11Z','M10 7 15 4 12 9Z'],
    pull:['牵引','#bb94ff','M1 3 8 10 1 17V12L3 10 1 8ZM19 3 12 10 19 17V12L17 10 19 8ZM10 5 13 10 10 15 7 10Z','M10 7 11 10 10 13 9 10Z'],
    rotate:['轨道旋转','#bb94ff','M1 3 4 5A8 8 0 0 1 18 9H14A5 5 0 0 0 7 7L10 9H1ZM19 17 16 15A8 8 0 0 1 2 11H6A5 5 0 0 0 13 13L10 11H19Z'],
    mark:['标记','#ce94ff','M8 1H12V4L16 4V8H19V12H16V16H12V19H8V16H4V12H1V8H4V4H8ZM7 7V13H13V7Z','M9 9H11V11H9Z'],
    mine:['布雷','#d69aff','M9 1H11L12 5 17 3 15 8 19 9V11L15 12 17 17 12 15 11 19H9L8 15 3 17 5 12 1 11V9L5 8 3 3 8 5Z','M7 10 10 7 13 10 10 13Z'],
    summon:['召唤','#32e6ad','M1 4 8 1 12 5 9 11 2 10ZM11 15V12H14V9H17V12H20V15H17V18H14V15Z','M3 5 8 3 10 5 7 7Z'],
    repair:['维修或回收','#36e3a3','M7 2H13V7H18V13H13V18H7V13H2V7H7Z','M8 3H10V8H3V10H8Z'],
    shield:['护盾','#58d7ff','M2 3 10 1 18 3V8Q18 14 10 19Q2 14 2 8Z','M4 5 10 3V16Q4 12 4 7Z'],
    move:['受伤转移','#ffbb46','M1 3H5L11 10 5 17H1L7 10ZM10 3H14L20 10 14 17H10L16 10Z'],
    harvest:['采矿','#73c7fe','M2 3Q10 0 14 5L16 3 18 5 16 7Q20 11 17 18L14 12 12 10 4 19 1 16 10 8Z','M5 3 10 4 12 6Z'],
    loot:['物资','#85b7e8','M2 5 10 1 18 5V15L10 19 2 15Z','M4 6 10 3 16 6 10 9Z'],
    idle:['待命','#a7bcd1','M3 4H17V7L9 13H17V16H3V13L11 7H3Z']
  };
  function symbol(icon){
    const [,color,shape,light]=symbols[icon];
    return '<path d="'+shape+'" fill="'+color+'" fill-rule="evenodd" stroke="#071628" stroke-width="2.9" '+
      'stroke-linejoin="round" paint-order="stroke"/>'+(light?'<path d="'+light+'" fill="#effcff"/>':'');
  }
  function pictogram(icon){
    if(!symbols[icon])return '';
    return '<svg class="intent-symbol" width="19" height="19" viewBox="-1 -1 22 22" aria-hidden="true">'+symbol(icon)+'</svg>';
  }
  const badges=document.createElementNS(map.namespaceURI,'g');
  badges.id='intentBadges';
  badges.setAttribute('pointer-events','none');
  $('objects').after(badges);
  const legend=document.querySelector('.map-symbols');
  legend.insertAdjacentHTML('beforeend','<div class="intent-key"><b>野怪意图 · 数字为单次伤害</b>'+
    Object.entries(symbols).map(([icon,[name]])=>'<span>'+pictogram(icon)+name+'</span>').join('')+'</div>');

  // Keep small icons readable in overview without letting them fill a whole
  // hex at 400%. Panning changes the map transform, not the badge geometry.
  let markers=[],lastScale=0;
  function sizeBadges(scale){
    if(!scale || Math.abs(scale-lastScale)<.001)return;
    lastScale=scale;
    const width=Math.min(1.12,Math.max(.75,.91/scale),2/scale);
    for(const mark of markers){
      const {node,x,y,dx,lift,index,damage,small,stack}=mark;
      const step=width*(stack>1 ? .8 : 1);
      const size=step*(damage ? 1 : small ? .73 : .92);
      const top=y-lift-11*size-index*(21*step);
      mark.cx=x+dx;
      mark.cy=top;
      mark.halfWidth=(damage?16:10)*size;
      mark.halfHeight=10*size;
      node.setAttribute('transform','translate('+mark.cx+' '+top+') scale('+size+')');
    }
  }
  window.sizeIntentBadges=sizeBadges;
  function drawBadges(f){
    markers=[];
    lastScale=0;
    const occupied=new Set(f.players.filter(p=>p.hp>0||p.pendingBackup).map(p=>String(p.pos)));
    const busy=new Set([...occupied,...byCell.keys(),...f.events.map(String),...f.terrain.map(([p])=>String(p))]);
    let markup='';
    for(const [key,group] of byCell){
      const pos=f.mobs[group[0]][0],[q,r]=pos,[x,y]=xy(pos);
      const offset=Number(busy.has(String([q,r-1])))-Number(busy.has(String([q+1,r-1])));
      for(const [index,i] of group.entries()){
        const [,name,tier]=f.mobs[i],plan=f.mob_intents[i],{icon,damage}=plan;
        if(!symbols[icon])continue;
        const lift=occupied.has(key)?25:tier==='boss'?15:tier==='large'?12.5:11.5;
        const dx=offset*(damage?10:6);
        markers.push({x,y,dx,lift,index,i,damage,stack:group.length,small:tier==='small'||icon==='idle'});
        const label=esc(name+' · '+plan.intent+(damage?' · 每次 '+damage+' 点伤害':''));
        markup+='<g class="intent-badge" data-mob="'+i+'" data-icon="'+icon+'" role="img" aria-label="'+label+'">'+
          '<g transform="translate('+(damage?-16:-10)+' -10)">'+symbol(icon)+'</g>'+
          (damage?'<text class="intent-damage" x="10" y="7" text-anchor="middle">'+damage+'</text>':'')+'</g>';
      }
    }
    badges.innerHTML=markup;
    markers.forEach((m,k)=>m.node=badges.children[k]);
    sizeBadges(map.getScreenCTM()?.a);
  }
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
      '<div class="scan-move"><div><strong>'+pictogram(plan.icon)+esc(plan.intent)+'</strong><span>'+esc(plan.timing)+'</span></div>'+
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
  // Only inspection follows the floating symbol. The actual pointer target
  // stays on the grid for plotting a move, dragging a card or aiming a shot.
  function inspectIndex(e){
    if(!markers.length)return;
    const transform=badges.getScreenCTM();
    if(transform){
      const x=(e.clientX-transform.e)/transform.a,y=(e.clientY-transform.f)/transform.d;
      for(let j=markers.length-1;j>=0;j--){
        const mark=markers[j];
        if(Math.abs(x-mark.cx)<=mark.halfWidth && Math.abs(y-mark.cy)<=mark.halfHeight)return mark.i;
      }
    }
    return byCell.get(e.target.dataset.cell)?.[0];
  }
  function hover(e){
    const i=e.buttons?undefined:inspectIndex(e);
    if(i===undefined || blocked()){
      if(pinned===null && shown!==null)dismiss();
      return;
    }
    if(!list.hidden || pinned!==null){
      if(i===pinned)$('tip').style.display='none';
      return;
    }
    $('tip').style.display='none';
    show(i,false,e.clientX<385);
  }
  map.addEventListener('pointermove',hover);
  const clearHover=()=>{if(shown!==null && pinned===null)dismiss()};
  map.addEventListener('pointerleave',clearHover);
  map.addEventListener('wheel',clearHover);
  map.addEventListener('contextmenu',e=>{
    const i=inspectIndex(e);
    if(i===undefined || blocked())return;
    e.preventDefault();
    $('tip').style.display='none';
    closeList();
    if(i===pinned)dismiss();
    else show(i,true,e.clientX<385);
  });
  card.onclick=e=>{
    if(e.target.closest('[data-release]'))dismiss();
    if(e.target.closest('[data-more]')){
      const same=byCell.get(String(frame.mobs[pinned][0]));
      show(same[(same.indexOf(pinned)+1)%same.length],true,card.classList.contains('opposite'));
    }
  };
  function openList(){
    legend.open=false;
    dismiss();
    const fleet=own(frame);
    const entries=frame.mobs.map(([pos,name,tier,hp],i)=>{
      const plan=frame.mob_intents[i];
      const d=Math.min(...fleet.map(p=>distance(pos,p.pos)));
      const risk=exposure(fleet,plan);
      const priority=risk ? -1 : order.indexOf(plan.kind);
      const range=Number.isFinite(d)?'距我 '+d+' 格':point(pos);
      return {priority,d,html:'<button type="button" data-intent="'+i+'" data-order="'+plan.kind+'">'+
        '<strong>'+esc(name)+'</strong><em>'+pictogram(plan.icon)+esc(plan.short)+'</em>'+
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
    legend.open=false;closeList();dismiss();
  });
  document.addEventListener('pointerdown',e=>{
    if(legend.open && !legend.contains(e.target))legend.open=false;
    if(e.target.closest('#intentCard,#intentList,#intentToggle'))return;
    if(!list.hidden)closeList();
    if(shown!==null && (pinned===null || e.target.closest('#hand,.map-camera,[data-plan],[data-command],.pilot,[data-map-ping-toggle]')))dismiss();
  },true);
  window.renderIntents=f=>{
    frame=f;
    closeList();dismiss();
    byCell=new Map();
    toggle.hidden=!f.mob_intents?.length || f.done;
    if(toggle.hidden){markers=[];badges.replaceChildren();return}
    for(const [i,[pos]] of f.mobs.entries()){
      const key=String(pos);
      if(!byCell.has(key))byCell.set(key,[]);
      byCell.get(key).push(i);
    }
    drawBadges(f);
    toggle.querySelector('span').textContent=f.mobs.length;
    const bossIndex=f.mobs.findIndex(m=>m[2]==='boss');
    if(bossIndex>=0 && f.artifact==='sealed' && !ship(f,f.active)?.bound){
      const plan=f.mob_intents[bossIndex];
      $('objective').querySelector('span').append(' · '+plan.short);
    }
  };
})();
