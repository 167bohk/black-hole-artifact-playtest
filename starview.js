/* Seat-local camera. Keep the chart, hit paths and all game input in SVG coordinates. */
(() => {
  'use strict';
  const map = $('map'), port = map?.closest('.artViewport');
  if (!port || !window.helm11 || window.starview) return;
  const mobile = matchMedia('(max-width: 780px)');
  const orbit = () => map.classList.contains('pickOrbit');
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const controls = document.createElement('div');
  controls.className = 'map-camera';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', '星图视图');
  controls.innerHTML = `
    <button type="button" data-map-zoom="out" title="缩小星图" aria-label="缩小星图">−</button>
    <button type="button" data-map-zoom="reset" title="查看全图 · 滚轮缩放，拖动或 WASD 平移" aria-label="全图"><span>100%</span> 全图</button>
    <button type="button" data-map-zoom="in" title="放大星图" aria-label="放大星图">＋</button>
    <button type="button" data-map-zoom="home" title="定位当前操控的舰船">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/>
        <path d="M10 0v5M0 10h5M10 20v-5M20 10h-5"/><circle cx="10" cy="10" r="1.5"/></svg>
      定位我舰</button>`;
  port.append(controls);
  const [minus, reset, plus, locate] = controls.querySelectorAll('button');
  const percent = reset.querySelector('span');
  const box = map.viewBox.baseVal;
  const maxZoom = 4;
  let mine, drag, suppressClick = false;
  let cx = 0, cy = 0, zoom = 1, follow = true;
  let originX, originY, width, height, base, fitScale, normal;

  // The old Beta's dashed circuit follows the actual relays after an orbit turns.
  const circuit = document.createElementNS(map.namespaceURI, 'polygon');
  circuit.id = 'starCircuit';
  $('objects').before(circuit);
  // Draw seat labels above adjacent movement outlines, without intercepting a click.
  map.append($('objects'));
  const ship = vessel;
  vessel = (p, active) => `<g data-star-hull="${p.id}">${ship(p, active)}</g>`;
  const mark = document.createElementNS(map.namespaceURI, 'g');
  mark.id = 'starMark';
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = `
    <defs><path id="starCorners" vector-effect="non-scaling-stroke" d="M-16-8v-6h6 M10-14h6v6 M16 10v6h-4 M-12 16h-4v-6"/></defs>
    <use href="#starCorners"/><use href="#starCorners"/>
    <g><path d="M-10-21H10V-5H4L0 0 -4-5H-10Z"/><text y="-8" text-anchor="middle">你</text></g>`;
  map.append(mark);
  function highlight() {
    const hull = mine && map.querySelector(`[data-star-hull="${mine.id}"]`);
    mark.style.display = hull ? '' : 'none';
    if (!hull) return;
    // Use the renderer's real offset and size, including stacked Hive hulls.
    mark.setAttribute('transform', hull.parentNode.getAttribute('transform'));
    const pose = hull.parentNode.transform.baseVal;
    const k = pose.getItem(pose.numberOfItems - 1).matrix.a * (mobile.matches ? base : fitScale * (orbit() ? 1 : zoom));
    const badge = clamp(1 / k, .5, 1.7);
    mark.querySelector('g').setAttribute('transform', `translate(0 -16) scale(${badge})`);
  }

  function measure() {
    width = port.clientWidth;
    height = port.clientHeight;
    base = Math.min(map.clientWidth / box.width, map.clientHeight / box.height);
    if (!width || !height || !base || mobile.matches) return;
    const css = getComputedStyle(port);
    const inset = (side, fallback) => {
      const px = parseFloat(css.getPropertyValue('--star-' + side));
      return Number.isFinite(px) ? px : fallback;
    };
    const wide = width > innerWidth * .95;
    const left = inset('left', wide ? clamp(width * .18, 218, 338) : 0);
    const right = inset('right', wide ? clamp(width * .21, 248, 356) : 0);
    const top = inset('top', wide ? (width >= 2120 ? 174 : 144) : 54);
    const bottom = inset('bottom', wide ? (width >= 2120 ? 286 : clamp(height * .23 + 14, 170, 265)) : 0);
    originX = (left + width - right) / 2;
    originY = (top + height - bottom) / 2;
    fitScale = Math.min(Math.max(180, width - left - right) / box.width, Math.max(180, height - top - bottom) / box.height);
    normal = clamp(Math.round(clamp(height / 11, 56, 114) / (32 * fitScale) * 10) / 10, 1, maxZoom);
  }
  function paint(smooth = false) {
    locate.disabled = !mine || orbit();
    if (mobile.matches) {
      map.style.removeProperty('transform');
      highlight();
      return;
    }
    if (!base) return;
    // Temporarily show the entire board for orbit input, without losing the player's view.
    const z = orbit() ? 1 : zoom, scale = fitScale * z;
    map.classList.toggle('tactical',scale >= 1.75);
    const x = originX - width / 2 - (z === 1 ? 0 : cx * scale);
    const y = originY - height / 2 - (z === 1 ? 0 : cy * scale);
    map.classList.toggle('starFollow', smooth);
    map.style.transform = `translate(${x}px,${y}px) scale(${scale / base})`;
    minus.disabled = reset.disabled = z === 1;
    plus.disabled = z === maxZoom || orbit();
    percent.textContent = Math.round(z * 100) + '%';
    highlight();
  }
  function centre(x, y, smooth = false) {
    // Leave room in front of a ship on the outer ring, on all four spawns.
    cx = x - clamp(x / 192, -1, 1) * width * .115 / (zoom * fitScale);
    cy = y - clamp(y / 332, -1, 1) * height * .14 / (zoom * fitScale);
    paint(smooth);
  }
  function focus(pos) {
    if (orbit()) return;
    const [x, y] = xy(pos);
    if (mobile.matches) {
      if (!port.classList.contains('artZoomed')) $('artZoom').click();
      measure();
      port.scrollTo((map.clientWidth - port.clientWidth) / 2 + x * base,
                    (map.clientHeight - port.clientHeight) / 2 + y * base);
      return;
    }
    measure();
    if (!base) return;
    zoom = Math.max(zoom, normal);
    follow = false;
    centre(x, y);
  }
  function home() {
    if (mine) focus(mine.pos);
    follow = true;
  }
  function fit() {
    if (mobile.matches) {
      if (port.classList.contains('artZoomed')) $('artZoom').click();
      return;
    }
    follow = false;
    cx = cy = 0;
    zoom = 1;
    paint();
  }
  window.starview = {focus, home, fit};
  locate.onclick = home;
  reset.onclick = fit;
  function pan(x, y) {
    follow = false;
    cy = clamp(y, -box.height / 2, box.height / 2);
    const limit = box.width / 2 - Math.abs(cy) / Math.sqrt(3);
    cx = clamp(x, -limit, limit);
    paint();
    $('tip').style.display = 'none';
  }
  function magnify(ratio, x = 0, y = 0) {
    const next = clamp(zoom * ratio, 1, maxZoom);
    if (next === zoom) return;
    if (next === 1) return fit();
    const delta = (1 / zoom - 1 / next) / fitScale;
    zoom = next;
    pan(cx + x * delta, cy + y * delta);
  }
  plus.onclick = () => magnify(1.25);
  minus.onclick = () => magnify(.8);
  port.addEventListener('wheel', e => {
    if (mobile.matches || orbit() || drag || controls.contains(e.target)) return;
    e.preventDefault();
    const rect = port.getBoundingClientRect();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
    magnify(Math.exp(-e.deltaY * unit * .002), e.clientX - rect.left - originX, e.clientY - rect.top - originY);
  }, {passive: false});
  port.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    if (mobile.matches || orbit() || controls.contains(e.target)) return;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, cx, cy};
  });
  window.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    if (!(e.buttons & 1)) return release(e);
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!suppressClick && Math.hypot(dx, dy) < 5) return;
    if (!suppressClick) {
      suppressClick = true;
      port.setPointerCapture(e.pointerId);
      port.classList.add('starPanning');
    }
    if (zoom > 1) pan(drag.cx - dx / (zoom * fitScale), drag.cy - dy / (zoom * fitScale));
  });
  function release(e) {
    if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
    drag = null;
    port.classList.remove('starPanning');
  }
  for (const event of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(event, release);
  port.addEventListener('click', e => {
    if (!suppressClick || !e.detail) return;
    suppressClick = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  window.addEventListener('keydown', e => {
    const step = {KeyW:[0,-1], KeyA:[-1,0], KeyS:[0,1], KeyD:[1,0]}[e.code];
    if (!step || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing ||
        drag || orbit() || mobile.matches || zoom === 1 || document.querySelector('dialog[open]') ||
        e.target.closest?.('input,select,textarea,[contenteditable]')) return;
    e.preventDefault();
    pan(cx + step[0] * 28 / (zoom * fitScale), cy + step[1] * 28 / (zoom * fitScale));
  });

  const helm = window.helm11;
  window.helm11 = (f, p) => {
    helm(f, p);
    const previous = mine;
    mine = f.players.find(q => q.id === f.active && q.seat === f.me && q.hp > 0)
        || f.players.find(q => q.seat === f.me && q.hp > 0)
        || f.players.find(q => q.seat === f.me && q.pendingBackup);
    const relays = f.terrain.filter(([,t]) => t === 'relay').map(([pos]) => xy(pos));
    const angle = ([x,y]) => Math.atan2(y,x);
    circuit.setAttribute('points', relays.sort((a,b) => angle(a) - angle(b)).join(' '));
    if (!mobile.matches && mine && !previous && follow) return home();
    if (!mobile.matches && mine && zoom > 1 && !drag &&
        (previous?.id !== mine.id || String(previous?.pos) !== String(mine.pos))) {
      const [x, y] = xy(mine.pos), scale = fitScale * zoom;
      if (follow || Math.abs(x - cx) * scale > width * .28 || Math.abs(y - cy) * scale > height * .22) {
        return centre(x, y, true);
      }
    }
    paint();
  };
  let inOrbit = orbit();
  new MutationObserver(() => {
    if (inOrbit === orbit()) return;
    inOrbit = orbit();
    paint();
  }).observe(map, {attributes:true, attributeFilter:['class']});
  const resize = new ResizeObserver(() => {
    measure();
    if (follow && mine && !mobile.matches) home();
    else paint();
  });
  resize.observe(port);
  resize.observe(map);
  measure();
  if (typeof state !== 'undefined' && state) render();
})();
