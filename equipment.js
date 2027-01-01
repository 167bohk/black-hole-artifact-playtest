/* One set of terms for manufacturing, the rack, installation and the hand. */
(() => {
  'use strict';
  const terms = Object.keys(glossary);
  const words = new RegExp(terms.slice().sort((a,b)=>b.length-a.length).join('|'), 'g');
  const split = name => name.split(' · ');
  function relevant(name, tags=[], temporary=false) {
    const keys = new Set(tags);
    if (temporary) keys.add('亚稳态');
    for (const part of split(name)) {
      if (Object.hasOwn(glossary,part)) keys.add(part);
      for (const word of (notes[part] || '').match(words) || []) keys.add(word);
      if (part === '战术复现仪') keys.add('复现');
      if (part === '量子纠缠接口') keys.add('亚稳态');
    }
    return [...keys];
  }
  const mark = text => esc(text).replace(words, word => '<em class="rule-term">'+word+'</em>');
  const definition = k => k==='基础技能牌' && state?.legacyDeck
    ? glossary[k]+'本局沿用旧牌堆，还包括丰收日。' : glossary[k];
  const definitions = keys => keys.length ? '<dl class="rule-defs">'+keys.map(k =>
    '<div><dt>'+esc(k)+'</dt><dd>'+esc(definition(k))+'</dd></div>').join('')+'</dl>' : '';
  function more(name) {
    const lines = split(name).map(n=>gearDetails[n]).filter(Boolean);
    return lines.length ? '<details class="rule-more"><summary>结算细节</summary>'+
      lines.map(s=>'<div>'+esc(s)+'</div>').join('')+'</details>' : '';
  }
  function explain(parent,name,tags=[],temporary=false) {
    parent.insertAdjacentHTML('beforeend',definitions(relevant(name,tags,temporary))+more(name));
  }
  function slot(p,i) {
    const name = p.gear[i], label = p.labels[i] || name;
    return '<button type="button" class="tech" data-inspect-equipment="'+p.id+'-'+i+'">'+esc(label)+'</button>';
  }
  const dlg = $('offers'), list = $('offerList');
  const panel = document.createElement('section');
  panel.className = 'offer-reference';
  panel.setAttribute('aria-label','装备词条');
  panel.id = 'offerHelp';
  dlg.append(panel);
  let current;
  function show(button) {
    if (!button?.dataset.gear || current===button) return;
    if (current) {
      current.removeAttribute('data-reading');
      current.removeAttribute('aria-describedby');
    }
    current = button;
    button.dataset.reading = '';
    button.setAttribute('aria-describedby',panel.id);
    const name = button.dataset.gear;
    panel.innerHTML = '<div class="rule-heading">词条说明</div><h3>'+esc(name)+'</h3>';
    explain(panel,name);
    if (!panel.querySelector('dl,details')) {
      panel.insertAdjacentHTML('beforeend','<span class="rule-empty">这件装备没有特殊词条。</span>');
    }
    panel.scrollTop = 0;
  }
  for (const event of ['pointerover','focusin']) {
    list.addEventListener(event,e=>show(e.target.closest('button[data-gear]')));
  }
  function offers(picks) {
    current = null;
    panel.replaceChildren();
    const hasHelp = picks.some(o => relevant(o.gear).length || gearDetails[o.gear]);
    dlg.classList.toggle('with-rules',hasHelp);
    panel.hidden = !hasHelp;
    if (!picks.length) return;
    dlg.querySelector('p').textContent = (hasHelp ? '悬停查看词条。' : '') +
      '点击一件加入手牌，想安装时再打出。';
    [...list.children].forEach((button,i)=>{
      const name = picks[i].gear;
      button.querySelector('small').innerHTML = mark(notes[name] || '');
      if (hasHelp) button.dataset.gear = name;
    });
    if (hasHelp) show(list.firstElementChild);
  }
  function rackInfo(p,i) {
    const name=p.gear[i], extra=split(p.labels[i]||name).filter(n=>Object.hasOwn(glossary,n));
    const title = extra.length ? '<div class="rack-tags">'+extra.map(k=>'<span>'+esc(k)+'</span>').join('')+'</div>' : '';
    return title+split(name).map(n=>'<p>'+mark(notes[n]||n)+'</p>').join('')+
      definitions(relevant(name,extra))+more(name);
  }
  function handInfo(info, note) {
    const tags = info.tags.slice();
    if (info.raw.startsWith('~')) tags.unshift('亚稳态');
    if (info.key === 'clone') tags.push('自复制');
    if (!tags.length && !info.equipment) return;
    const keys = relevant(info.key,tags);
    if (!keys.length) return;
    const help = document.createElement('span');
    help.className = 'hand-rules';
    for (const key of keys) {
      if (key==='基础技能牌') continue;
      const line = document.createElement('span');
      const title = document.createElement('b');
      title.textContent=key;
      line.append(title,document.createTextNode(glossary[key]));
      help.append(line);
    }
    note.after(help);
  }
  function guide(parent) {
    const fold = document.createElement('details');
    fold.className = 'rule-index';
    fold.innerHTML = '<summary>装备词条</summary>';
    fold.addEventListener('toggle',()=>{
      if (fold.open && !fold.querySelector('dl')) fold.insertAdjacentHTML('beforeend',definitions(terms));
    });
    parent.after(fold);
  }
  window.gearBook = {slot, offers, explain, rackInfo, handInfo, guide};
})();
