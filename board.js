/* Visual layer only. Data comes from the current seat's projection. */
(() => {
  'use strict';
  if (typeof chart !== 'function' || typeof renderHand !== 'function' || !$('map')) return;
  const map = $('map');
  if (map.hasAttribute('data-art')) return;
  map.dataset.art = 'true';

  // Same four 64px faces and alternating energy triangles as pilot-meters.ts.
  map.querySelector('defs').insertAdjacentHTML('beforeend',
    '<image id="resource-token-plate" href="assets/resource-tokens.png" width="384" height="64"/>');
  const plainMeter=meter;
  meter=(mark,value,maximum,color)=>{
    const energy=mark==='能量';
    if(!energy&&mark!=='生命')return plainMeter(mark,value,maximum,color);
    const count=Math.max(maximum,value), extra=value>maximum;
    const pieces=Array.from({length:count},(_,i)=>{
      const id=(energy?'energy':'hp')+(i<value?'Blue':'Red');
      const x=(energy?128:0)+(i<value?0:64);
      return `<svg class="resource-token${i>=maximum?' artOverflow':''}" data-token="${id}" viewBox="${x} 0 64 64" focusable="false"><use href="#resource-token-plate"/></svg>`;
    });
    const wide=count>(energy?7:5)||extra;
    const classes='meter artMeter '+(energy?'artEnergy':'artHealth')+(wide?' artWide':'');
    return `<div class="${classes}" style="--shade:${color}"><strong>${mark}</strong>
      <span class="artTrack" aria-hidden="true">${pieces.join('')}</span>
      <span class="${extra?'artExcess':''}">${value}/${maximum}</span></div>`;
  };

  // A native scrollport keeps the same 469 hit paths and their listeners.
  // Position it once when entering zoom, not on each incoming turn update.
  const small=matchMedia('(max-width: 780px)');
  const port=document.createElement('div');
  port.className='artViewport map-overview';
  map.before(port);
  const frame=document.createElement('div');
  frame.className='map-frame';
  port.append(frame);
  frame.append(map);
  map.classList.add('map');
  map.setAttribute('aria-label','对战地图');
  const zoom=document.createElement('button');
  zoom.type='button';
  zoom.id='artZoom';
  zoom.textContent='放大星图';
  zoom.setAttribute('aria-controls','map');
  zoom.setAttribute('aria-pressed','false');
  document.querySelector('#stage .legend').append(zoom);
  function magnify(on){
    port.classList.toggle('artZoomed',on);
    zoom.textContent=on?'还原星图':'放大星图';
    zoom.setAttribute('aria-pressed',String(on));
    if(!on){port.scrollTo(0,0);return}
    const mine=state?.players?.filter(p=>p.seat===state.me&&p.hp>0)||[];
    const p=mine.find(q=>q.id===state.active)||mine[0];
    const [x,y]=xy(p?.pos||[0,0]);
    const box=map.viewBox.baseVal,k=Math.min(port.scrollWidth/box.width,port.scrollHeight/box.height);
    port.scrollTo((port.scrollWidth-port.clientWidth)/2+x*k,(port.scrollHeight-port.clientHeight)/2+y*k);
  }
  zoom.onclick=()=>magnify(!port.classList.contains('artZoomed'));
  small.addEventListener('change',()=>magnify(false));

  // Original crops, masks and filters from web_client/index.html.
  map.querySelector('defs').insertAdjacentHTML('beforeend', `
<!-- BHA masks -->
<image id="sector-objects" href="./assets/sector-objects.webp" width="1024" height="768" style="image-rendering:pixelated" />
      <!-- Hive D. Preserve the eye cutouts and raise the midtones on both sides of the joint. -->
      <filter id="hive-light" color-interpolation-filters="sRGB">
        <feColorMatrix values=".96 0 0 0 0  0 1.52 0 0 0  0 0 .98 0 0  0 0 0 1 0"/>
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.14" exponent=".7"/>
          <feFuncG type="gamma" amplitude="1.14" exponent=".7"/>
          <feFuncB type="gamma" amplitude="1.14" exponent=".7"/>
        </feComponentTransfer>
      </filter>
      <filter id="hive-violet" color-interpolation-filters="sRGB">
        <feColorMatrix values="1 0 0 0 0  0 .97 0 0 0  .5 0 1 0 0  0 0 0 1 0"/>
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.14" exponent=".7"/>
          <feFuncG type="gamma" amplitude="1.14" exponent=".7"/>
          <feFuncB type="gamma" amplitude="1.14" exponent=".7"/>
        </feComponentTransfer>
      </filter>
      <!-- Devoted I. Repaint the ochre armor independently of the pale metal spine. -->
      <filter id="vermilion" color-interpolation-filters="sRGB">
        <feColorMatrix values="1.13 0 0 0 -.025  .07 1.16 0 0 -.02  .125 .10 1 0 .055  0 0 0 1 0" result="spine"/>
        <feColorMatrix in="SourceGraphic" values="1.46 0 0 0 -.233  -.24 1.82 .08 0 -.359  -.24 1.25 .32 0 -.18  0 0 0 1 0" result="paint"/>
        <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 -7 0 -1.12" result="mask"/>
        <feComposite in="paint" in2="mask" operator="in"/>
        <feComposite in2="spine" operator="over"/>
      </filter>
      <clipPath id="hive-a"><path d="M618 44 C616 70 620 92 630 113 C643 140 632 150 612 165 C595 174 588 186 603 197 C614 204 635 208 644 226 C648 237 649 243 646 254 C644 261 645 273 646 283 C648 303 647 321 640 333 C634 344 618 348 622 352 C636 364 649 378 649 399 C649 418 619 392 610 395 C604 397 615 404 621 412 C627 419 631 430 628 435 Q627 437 625 438 C614 438 599 439 598 445 C596 455 619 465 634 481 C642 490 639 499 627 502 C609 506 596 510 599 528 C600 544 621 548 630 569 C640 582 606 575 599 586 C592 601 597 625 608 650 C620 677 643 721 624 743 C615 753 598 762 599 777 Q600 783 601 788 L605 812 L618 928 H0 V0 H618Z"/></clipPath>
      <clipPath id="hive-b"><path d="M618 44 C616 70 620 92 630 113 C643 140 632 150 612 165 C595 174 588 186 603 197 C614 204 635 208 644 226 C648 237 649 243 646 254 C644 261 645 273 646 283 C648 303 647 321 640 333 C634 344 618 348 622 352 C636 364 649 378 649 399 C649 418 619 392 610 395 C604 397 615 404 621 412 C627 419 631 430 628 435 Q627 437 625 438 C614 438 599 439 598 445 C596 455 619 465 634 481 C642 490 639 499 627 502 C609 506 596 510 599 528 C600 544 621 548 630 569 C640 582 606 575 599 586 C592 601 597 625 608 650 C620 677 643 721 624 743 C615 753 598 762 599 777 Q600 783 601 788 L605 812 L618 928 H1232 V0 H618Z"/></clipPath>
      <clipPath id="hive-eye-a"><ellipse cx="617" cy="295" rx="19" ry="38"/></clipPath>
      <clipPath id="hive-eye-b"><ellipse cx="809" cy="681" rx="15" ry="33" transform="rotate(-44 809 681)"/></clipPath>
      <clipPath id="hive-hull">
        <path d="M618 44 L690 207 L733 269 L777 351 L841 482 L858 532 L976 617 L1067 683 L1185 825 Q1072 769 817 862 L745 801 L665 876 L616 779 L566 877 L514 793 L416 862 Q168 761 51 826 L162 696 L267 612 L360 523 L421 445 L486 321 L564 141Z"/>
      </clipPath>
      <image id="vessel-hive" href="./assets/vessel-hive.webp" width="1232" height="928" clip-path="url(#hive-hull)"/>
      <image id="vessel-planar" href="./assets/section-a.png" width="1024" height="1024"/>
      <image id="vessel-planar-b" href="./assets/section-b.png" width="1024" height="1024"/>
      <image id="vessel-cloud" href="./assets/vessel-cloud.webp" width="256" height="256"/>
      <image id="wreck-sprite" href="./assets/ship-wreck.webp" width="96" height="96" style="image-rendering:pixelated" />
<!-- end masks -->
`);
  function sprite(view, picture, size, y=0) {
    return `<svg class="artSprite" x="${-size/2}" y="${y-size/2}" width="${size}" height="${size}" style="--sprite-size:${size}px"
      viewBox="${view}" overflow="hidden" aria-hidden="true">${picture}</svg>`;
  }
  const use=(name,filter='')=>`<use href="#${name}"${filter ? ' filter="url(#'+filter+')"' : ''}/>`;
  const tile=(i,size,filter='',y=0)=>sprite([i%4*256,Math.floor(i/4)*256,256,256].join(' '),use('sector-objects',filter),size,y);
  // Reuse Beta's 469-cell board, including the core silhouette, dashed rim,
  // and exact chart proportions. Keep Frontier's hit paths in their original
  // coordinates. The orbit renderer moves features inside #objects, so put
  // the original sprites there, leaving only the stationary grid in this SVG.
  const ui=window.BetaUI, image=ui.MAP_IMAGE;
  const scale=xy([1,0])[0]/image.columnStep;
  const width=image.width*scale, height=image.height*scale;
  map.setAttribute('viewBox',[-width/2,-height/2,width,height].join(' '));
  const features={station:'station',relay:'orbital',industry:'geological',research:'ruin'};
  const board={hexes:{}};
  for(const cell of map.querySelectorAll('.hit')){
    const [q,r]=cell.dataset.cell.split(',').map(Number);
    board.hexes[cell.dataset.cell]={q,r,terrain:!q&&!r?'blackHoleCore':ring([q,r])===1?'blackHole':'space'};
  }
  let core, gridReady=false;
  function sector(f){
    for(const [pos,t] of f.terrain)board.hexes[pos].terrain=features[t];
    const art=ui.createSectorBoard(board);
    art.id='sector-grid';
    for(const [k,v] of Object.entries({x:-width/2,y:-height/2,width,height}))art.setAttribute(k,v);
    art.setAttribute('pointer-events','none');
    for(const sprite of art.querySelectorAll('[data-feature-hex]')){
      const kind=board.hexes[sprite.dataset.featureHex].terrain;
      const drawing='<g class="sector-feature" transform="scale('+scale+')">'+sprite.innerHTML+'</g>';
      if(kind==='blackHoleCore')core=drawing;
      else symbols[Object.keys(features).find(k=>features[k]===kind)]=drawing;
      sprite.remove();
    }
    art.querySelector('polygon').remove(); // Relays turn with their orbit.
    map.querySelectorAll(':scope > circle').forEach(el=>el.remove());
    map.querySelectorAll(':scope > g > path[fill-opacity=".83"]').forEach(el=>el.parentNode.remove());
    map.querySelector('defs').after(art);
    gridReady=true;
  }
  const legends = document.querySelectorAll('.stage .legend b');
  [3,4,0,1].forEach((index,i)=>{
    if (legends[i]) legends[i].innerHTML=`<svg width="18" height="18" viewBox="-15 -15 30 30" aria-hidden="true">${tile(index,30)}</svg>`;
  });
  // Both faces are renders of Fleet-18's SECTION. Keep the inactive face
  // loaded, and continue a flip across redraws without replaying it.
  let lastSide, flippedAt=-Infinity;
  function planarShip(p){
    const side=p.planarSide || 'A';
    const now=performance.now();
    if(lastSide && lastSide!==side)flippedAt=now;
    lastSide=side;
    const elapsed=now-flippedAt;
    const image=id=>`<image class="${id===side?'section-front':'section-back'}" href="./assets/section-${id.toLowerCase()}.png" x="-17" y="-17" width="34" height="34"/>`;
    return `<g data-planar-side="${side}" transform="translate(0 -1)"${elapsed<600?' class="section-flip" style="--flip-delay:-'+elapsed+'ms"':''}>
      <title>二维生命 · ${side} 面</title>${image(side)}${image(side==='A'?'B':'A')}
      <g class="section-mark" transform="translate(6.5 9.5)" fill="${side==='A'?'#c9bcff':'#79ffe6'}">
        <circle r="4.3" stroke="currentColor" stroke-width=".6" fill="#0c1532"/>
        <text text-anchor="middle" y="2.25">${side}</text>
      </g></g>`;
  }
  const shipIcon = p => {
    if (p.race==='machine') return tile(5,26,'',-2);
    if (p.race==='devoted') return tile(8,26,'vermilion',-2);
    if (p.race==='hive') {
      const side=p.id===4?'b':'a', tone=side==='a'?'violet':'light';
      const image=`<g clip-path="url(#hive-${side})">${use("vessel-hive","hive-"+tone)}<use href="#vessel-hive" clip-path="url(#hive-eye-${side})"/></g>`;
      return sprite(side==='a'?'0 -45 824 1050':'408 -45 824 1050',image,30,-2);
    }
    if (p.race==='planar') return planarShip(p);
    return sprite('0 0 256 256',use('vessel-cloud'),24,-2);
  };
  vessel=(p,active)=>{
    const color=p.race==='hive'?(p.id===4?'#87ee98':'#d3a3ff'):colors[p.race];
    const border=p.artifact?'#ffd279':color;
    const tag=p.race==='hive'?'<g class="hive-label" transform="translate(10 10)"><circle r="6.5" stroke="#131a35" fill="'+border+'"/>'+
      text(p.id===4?'B':'A',3.2,10,'#061832')+'</g>':'';
    return `<g class="artShip">
      ${active?'<circle r="14" fill="'+border+'" fill-opacity=".20"/>':''}
      ${shipIcon(p)}${tag}${p.artifact?'<g transform="translate(11 -10) scale(.7)">'+symbols.relic+'</g>':""}</g>`;
  };

  // Full map uses one glyph. The tactical view has room for a name and HP.
  const names = {
    自律采集蜂群:'采集蜂群',游离蓄能单元:'蓄能单元',自律深核采掘机:'采掘机',轨道运输舰:'运输舰',失控维修舰:'维修舰',
    轨道肃清者:'肃清者',行星戍卫机:'戍卫机',星门封锁者:'封锁者',战场回收者:'回收者',自律维修母舰:'维修母舰',自律布雷舰:'布雷舰',
    恒星采掘阵列:'采掘阵列',战争铸造母舰:'铸造母舰',因果校正装置:'因果校正',永航号战略运输舰:'永航号',铸造无人机:'无人机',追踪机:'追踪机'
  };
  const glyph={
    自律采集蜂群:'蜂',游离蓄能单元:'能',自律深核采掘机:'矿',轨道运输舰:'运',失控维修舰:'修',
    轨道肃清者:'扫',行星戍卫机:'卫',星门封锁者:'锁',战场回收者:'收',自律维修母舰:'医',自律布雷舰:'雷',
    恒星采掘阵列:'星',战争铸造母舰:'铸',因果校正装置:'因',永航号战略运输舰:'航',铸造无人机:'机',追踪机:'追'
  };
  // Fixed to the chart, outside the object layer moved by orbit effects.
  const gates=document.createElementNS(map.namespaceURI,'g');
  gates.id='homeGates';
  gates.setAttribute('pointer-events','none');
  map.append(gates);
  const spiral=[0,120,240].map(angle=>`<g transform="rotate(${angle})">
    <path fill="currentColor" d="M-14 3C-16-10-3-15 4-9C10-4 6 3 2 4C8-4-7-13-14 3Z"/>
    <path fill="#f0ffff" d="M-14 3Q-13-11-1-10Q-11-8-14 3Z"/></g>`).join('');
  map.querySelector('defs').insertAdjacentHTML('beforeend',`<g id="gate-swirl">
    <circle r="15" fill="#06112b"/>${spiral}
    <circle r="3.6" fill="#020716" stroke="#dafaff" stroke-width="1"/>
  </g>`);
  function drawGates(f){
    const carrier=f.players.find(p=>p.artifact);
    gates.innerHTML=(f.homeGates||[]).map((pos,seat)=>{
      const [x,y]=xy(pos),owner=f.players.find(p=>p.seat===seat);
      const target=carrier?.seat===seat,number=pad(seat+1);
      const name=number+' 席出生虫洞'+(target?' · 神器返航目标':'');
      (descriptions[pos]??=[]).push(name);
      // A monster's intent sits above its cell. On the two north gates
      // move the tag into the empty corner, clear of the damage number.
      const offset=y<0 && f.mobs.some(([cell])=>String(cell)===String(pos))?Math.sign(x)*62:0;
      // Reserve the outward margin for the tag. The local hull's pointer
      // occupies the horizontal margin, and the ship can cover the vortex.
      return `<g class="home-gate${target?' gate-target':''}" data-seat="${seat}"
          role="img" aria-label="${name}" color="${colors[owner.race]}" transform="translate(${x} ${y})">
        <use href="#gate-swirl"/>
        <circle class="gate-rim" r="15" fill="none" stroke="currentColor" stroke-width="1.5"/>
        ${offset?`<path d="M0 0L${offset} -26" stroke="currentColor" stroke-width="1.5"/>`:''}
        <g transform="translate(${offset} ${Math.sign(y)*26})">
          <rect class="gate-tag" x="-26" y="-10" width="52" height="20" rx="10"
                fill="#06112b" stroke="currentColor" stroke-width="1.5"/>
          <use href="#gate-swirl" transform="translate(-14 0) scale(.6)"/>
          <text x="9" y="6.5" text-anchor="middle">${number}</text>
          ${target?'<path fill="#ffda76" d="M-39-7L-29 0 -39 7Z M39-7L29 0 39 7Z"/>':''}
        </g></g>`;
    }).join('');
  }
  const draw=chart;
  // The same event token as web_client/src/main.ts. Keep path coordinates
  // inside the existing SVG group so dragging and click targets do not move.
  map.querySelector('defs').insertAdjacentHTML('beforeend',`<g id="beta-question" transform="translate(-10 -10)" shape-rendering="crispEdges">
    <path fill="#2a1745" d="M6 1h8v2h3v3h2v8h-2v3h-3v2H6v-2H3v-3H1V6h2V3h3Z"/>
    <path fill="#ffdb6d" d="M7 3h6v1h2v6h-2v1h-2v2H8v-3h2V9h2V6H8v2H5V5h2ZM8 14h3v3H8Z"/>
  </g>`);
  chart=f=>{
    if(!gridReady)sector(f);
    draw(f);
    drawGates(f);
    const objects=$('objects');
    // The generic stack spreads ships across the edges of the hex. Two
    // Hive halves instead sit side by side, with both labels inside it.
    const pair=f.players.filter(p=>p.race==='hive' && (p.hp>0 || p.pendingBackup));
    if(pair.length===2 && String(pair[0].pos)===String(pair[1].pos) &&
       !f.players.some(q=>q.race!=='hive' && (q.hp>0 || q.pendingBackup) && String(q.pos)===String(pair[0].pos))){
      const [x,y]=xy(pair[0].pos);
      for(const p of pair){
        const hull=objects.querySelector('[data-star-hull="'+p.id+'"]');
        if(!hull)continue;
        const sign=p.id===4?1:-1;
        hull.parentNode.setAttribute('transform',`translate(${x+6.5*sign} ${y-2}) scale(.82)`);
        hull.dataset.joined='true';
        hull.querySelector('.hive-label').setAttribute('transform',`translate(${sign*3.5} 13)`);
        if(p.id===f.active && f.me===p.seat)hull.querySelector('.hive-label circle').setAttribute('stroke','#00fff5');
      }
    }
    for(const mark of objects.querySelectorAll('text[fill="#a7c4df"]')){
      if(mark.textContent==='?') mark.outerHTML='<use href="#beta-question" class="question-marker"/>';
    }
    const center=objects.querySelector('circle[fill="url(#halo)"]');
    if(center) center.parentNode.innerHTML=core;
    const all=f.mobs.filter(m=>m[2]!=='boss');
    const indices=new Map(f.mobs.map((m,i)=>[m,i]));
    f.mobs.forEach(([pos],i)=>{
      if (f.mob_info[i]) descriptions[pos].push(f.mob_info[i]);
      if (f.plans[i]) descriptions[pos].push(f.plans[i]);
    });
    const cells=Array.from(objects.querySelectorAll('path[d="M0-14 13 0 0 14 -13 0Z"]'));
    if(cells.length!==all.length) return;
    const counts=new Map(),drawn=new Set();
    for(const [pos] of all)counts.set(String(pos),(counts.get(String(pos))||0)+1);
    const occupied=new Set(f.players.filter(p=>p.hp>0||p.pendingBackup).map(p=>String(p.pos)));
    for(const [pos] of f.terrain){
      if(!occupied.has(String(pos)))continue;
      const [x,y]=xy(pos);
      objects.querySelector('g[transform="translate('+x+' '+y+') scale(1)"] > .sector-feature')?.setAttribute('opacity','.22');
    }
    cells.forEach((path,i)=>{
      const [pos,name,tier,hp]=all[i], key=String(pos), count=counts.get(key);
      const node=path.parentNode;
      if(drawn.has(key)){node.remove();return}
      drawn.add(key);
      const outline=({small:'#d99563',medium:'#ffaf70',large:'#ffdd9a',summon:'#ffa4c6'})[tier]||'#ffbd7d';
      const label=count>1?count+'只':(glyph[name]||name.slice(0,1))+hp;
      const [x,y]=xy(pos), above=occupied.has(key);
      node.setAttribute('transform',`translate(${x} ${y-(above?16:0)}) scale(${above?.76:tier==="large"?1.08:1})`);
      const detailed=!above && count===1;
      const plan=count===1 && f.mob_intents?.[indices.get(all[i])];
      if(plan)node.dataset.order=plan.kind;
      node.innerHTML=`<rect x="-14" y="-10.5" width="28" height="21" rx="4" stroke="${outline}" stroke-width="${tier==="large"?1.6:1}" fill="${tier==="large"?"#733524":"#351d22"}"/>
      <text class="artMob${detailed?' compact-mob':''}${label.length===2?' short-name':''}" fill="#fff3d8" y="4.8" text-anchor="middle">${esc(label)}</text>`;
      if(detailed) node.insertAdjacentHTML('beforeend',`<g class="mob-label" text-anchor="middle">
        <text y="-1.4" fill="#fff4e0">${esc(names[name]||name.slice(0,4))}</text>
        <text y="6.7" fill="#ffcb88">生命 ${hp}</text></g>`);
    });
  };

  // Face order follows web_client/src/table-art.ts. New prototypes are text.
  const art={
    shoot:0,free:0,dodge:1,repair:2,signalInterference:3,voidPhase:4,breacherMissile:5,hack:6,
    plunder:7,magneticTether:8,droneSwarm:9,standoff:10,ancientDefenseBeam:11,harvestDay:12,
    穿甲弹:13,虫群导弹模块:14,fuelTank:15,加厚装甲:16,粒子束偏折力场:17,enhancedShoot:18,freeBig:18,
    enhancedDodge:19,enhancedRepair:20,energyDrain:21,remoteControl:22,反冲推进模块:23,supplyCrate:24,
    快子光矛:25,聚能电弧发射器:26,逆向工程模块:27,能量衰减护盾:28,资源回收器:29,量子传送装置:30,artifact:31,foresight:32
  };
  const labelFor=key=>({freeBig:'免费强化射击',artifact:'神器'})[key]||cards[key]||key;
  function face(raw){
    const clean=raw.replace(/^~/,'');
    const key=clean.replace(/^(eq|adv):/,'');
    const title=labelFor(key), index=art[key], transient=raw.startsWith('~');
    const type=clean.startsWith('adv:')?'高级装备':clean.startsWith('eq:')?'装备':key==='clone'?'高级牌':'基础牌';
    const node=document.createElement('span');
    node.className='artFace'+(title.length>5?' artLong':'');
    if(Number.isInteger(index)){
      const image=document.createElement('img');
      image.alt='';image.draggable=false;
      image.src='assets/cards/'+String(index).padStart(2,'0')+'.webp';
      image.onerror=()=>{node.classList.add('artMissing');image.remove()};
      node.append(image);
    }else node.classList.add('artMissing');
    const caption=document.createElement('span');
    caption.className='artName'; caption.textContent=title;
    if(key==='jump') caption.replaceChildren('跃迁',document.createElement('br'),'复现实验');
    if(key==='ancientDefenseBeam') caption.replaceChildren('上古防御',document.createElement('br'),'射线');
    node.append(caption);
    const badge=document.createElement('small');
    badge.textContent=transient?'亚稳态':type;
    badge.className='artType'+(transient?' artEphemeral':'');
    node.append(badge);
    return node;
  }

  window.legacyFace=face;
  window.legacyLabel=labelFor;
  const handBase=renderHand;
  renderHand=(f,p)=>{
    handBase(f,p);
    if (window.fanTurn) return;
    const hand=$('hand');
    const chips=hand.querySelectorAll('.tech');
    if(chips.length!==p.hand.length)return;
    chips.forEach((chip,i)=>{
      const raw=p.hand[i], key=raw.replace(/^~/,'');
      const choice=f.options.find(o=>o.skill===key);
      const fit=chip.tagName==='BUTTON';
      let target=chip;
      if(choice&&!fit&&!f.done){
        target=document.createElement('button');
        target.type='button';
        target.dataset.artPlay=key;
        target.addEventListener('click',()=>{
          const action=Array.from($('skills').querySelectorAll('[data-command]')).find(el=>el.dataset.command==='select:'+key);
          if(action)action.click();
        });
        target.className='tech artPlayable';
        chip.replaceWith(target);
      }
      const name=chip.textContent.replace(/freeBig/g,'免费强化射击');
      target.title=name;
      target.setAttribute('aria-label',name);
      target.classList.add('artCard');
      target.replaceChildren(face(raw));
      if(fit){
        const badge=document.createElement('i');
        badge.textContent=chip.classList.contains('fit')?'安装':'查看';
        target.append(badge);
      }
    });
  };
  // Rotation input only proposes a command. Movement and payment are both
  // resolved by the authoritative session, including in the offline worker.
  let orbit=null;
  const circuits=new Map();
  function circuit(r){
    if(circuits.has(r))return circuits.get(r);
    const cells=[];
    let q=0,t=-r;
    for(const [a,b] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){
      for(let i=0;i<r;i++){cells.push([q,t]);q+=a;t+=b}
    }
    circuits.set(r,cells);
    return cells;
  }
  function resetOrbit(){
    orbit=null;
    map.classList.remove('pickOrbit');
    $('guideOrbit')?.remove();
  }
  function orbitPanel(){
    const root=$('orbit11');
    if(!root)return;
    if(!orbit){
      root.innerHTML='<button type="button" data-plan="begin">斗转星移 · 选择轨道</button>';
      return;
    }
    const o=orbit;
    const choices=state.options.map(a=>a.key);
    const key=n=>'orbit:'+o.r+':'+n;
    const dual=choices.includes(key(1)+':dual');
    const command=key(o.n)+(dual&&o.dual?':dual':'');
    root.innerHTML='<div class="orbit-title">斗转星移<button data-plan="off">取消</button></div>'+
      '<p class="sbox">在星图上沿同一圈拖动，或点选轨道后选择格数。</p>'+
      '<div class="turnSteps">'+[-3,-2,-1,1,2,3].map(n=>
       '<button data-plan="'+n+'" aria-pressed="'+(n===o.n)+'" '+(choices.includes(key(n))?'':'disabled')+'>'+(n<0?'↶':'↷')+Math.abs(n)+'</button>').join('')+'</div>'+
      (dual?'<label><input type="checkbox" id="twinOrbit" '+(o.dual?'checked':'')+'> 诸天逆行 · 本舰轨道反转</label>':'')+
      button(command,'转动第 '+o.r+' 圈 · '+(o.n>0?'顺':'逆')+'时针 '+Math.abs(o.n)+' 格 · '+Math.abs(o.n)+' 能量','bright');
    if(dual)$('twinOrbit').onchange=e=>{o.dual=e.target.checked;orbitPanel()};
    const path=(radius,i,n,color)=>{
      const loop=circuit(radius), len=loop.length, points=[];
      for(let j=0;j<=Math.abs(n);j++)points.push(xy(loop[(len+i+j*Math.sign(n))%len]));
      const [x,y]=points.at(-1), [a,b]=points.at(-2);
      const angle=Math.atan2(y-b,x-a)*180/Math.PI;
      return '<polygon points="'+loop.map(xy).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="21" opacity=".22"/>'+
        '<polyline points="'+points.join(' ')+'" fill="none" stroke="#0a1527" stroke-width="9"/>'+
        '<polyline points="'+points.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="5"/>'+
        '<path transform="translate('+x+' '+y+') rotate('+angle+')" fill="'+color+'" stroke="#091323" d="M8 0 -8 -9 -6 0 -8 9 Z"/>';
    };
    const own=state.players.find(p=>p.id===state.active).pos;
    $('guideOrbit')?.remove();
    map.insertAdjacentHTML('beforeend','<g id="guideOrbit" pointer-events="none">'+path(o.r,o.i,o.n,'#ffe18f')+
      (dual&&o.dual?path(ring(own),circuit(ring(own)).findIndex(v=>String(v)===String(own)),-o.n,'#72ebff'):'')+'</g>');
  }
  window.helm11=(f,p)=>{
    resetOrbit();
    $('orbit11')?.remove();
    $('nextEcho')?.remove();
    if(p.pendingEcho?.length){
      const note=document.createElement('p');
      note.id='nextEcho';
      note.className='sbox';
      note.textContent='下回合复现 · '+p.pendingEcho.map(c=>labelFor(c.replace(/^~/,''))).join('、');
      $('gear').after(note);
    }
    if(aiming)return;
    if(f.options.some(a=>a.key.startsWith('climb:'))){
      $('plane').innerHTML='<div class="heading">云海生命<small>当前 '+p.altitude+' 层</small></div>'+
        '<div class="turnSteps">'+['保持高度','升 1 层','尽量升高'].map((label,i)=>
          p.climb===i?'<button disabled aria-pressed="true">'+label+'</button>':button('climb:'+i,label)).join('')+'</div>'+
        '<p class="sbox">回合结束时按剩余能量升高，每层消耗 1 能量，最高 2 层。</p>';
    }else if(f.options.some(a=>a.key.startsWith('orbit:'))){
      $('plane').innerHTML='<div id="orbit11"></div>';
      $('orbit11').onclick=e=>{
        const pick=e.target.dataset.plan;
        if(!pick)return;
        if(pick==='off')resetOrbit();
        else if(pick==='begin'){
          const r=Math.max(2,ring(p.pos));
          const i=circuit(r).findIndex(v=>String(v)===String(p.pos));
          orbit={r,i:Math.max(0,i),n:1,dual:false};
          map.classList.add('pickOrbit');
        }else orbit.n=Number(pick);
        orbitPanel();
      };
      orbitPanel();
    }
  };
  map.addEventListener('pointerdown',e=>{
    if(!orbit||!e.target.dataset.cell)return;
    const r=ring(e.target.dataset.cell.split(',').map(Number));
    if(r<2){message('请选择第 2 至 12 圈。');return}
    orbit.r=r;
    orbit.i=circuit(r).findIndex(v=>String(v)===e.target.dataset.cell);
    orbit.drag=e.pointerId;
    orbitPanel();
  });
  map.addEventListener('pointermove',e=>{
    if(!orbit||orbit.drag!==e.pointerId)return;
    const cell=document.elementFromPoint(e.clientX,e.clientY)?.dataset.cell;
    if(!cell)return;
    const loop=circuit(orbit.r), j=loop.findIndex(v=>String(v)===cell);
    if(j<0)return;
    const d=loop.length, offset=(j-orbit.i+d*1.5)%d-d/2;
    if(!offset)return;
    const n=Math.sign(offset)*Math.min(Math.abs(offset),3);
    if(orbit.n!==n&&state.options.some(a=>a.key==='orbit:'+orbit.r+':'+n)){
      orbit.n=n;orbitPanel();
    }
  });
  for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>{if(orbit)delete orbit.drag});
  map.addEventListener('click',e=>{if(orbit)e.stopImmediatePropagation()},true);
  document.addEventListener('keydown',e=>{if(orbit&&e.key==='Escape'){resetOrbit();orbitPanel()}});
  if(typeof state!=='undefined'&&state)render();
})();
