var BetaUI = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    compass: () => compass,
    createStarfield: () => createStarfield,
    damageMeter: () => damageMeter,
    drawPiles: () => drawPiles,
    energyTokens: () => energyTokens,
    hullMeters: () => hullMeters,
    orbitMark: () => orbitMark,
    pilotMeters: () => pilotMeters,
    rangeMeter: () => rangeMeter,
    resourceIcon: () => resourceIcon
  });

  // beta-work/source/web_client/src/table-art.ts
  var orbitMark = '<svg class="orbit-mark" aria-hidden="true" viewBox="0 0 66 55"><path fill="currentColor" d="M6 40c-8-7 7-22 27-28C52 6 61 8 60 13c-2 7-12 12-18 15 7-6 12-11 11-13-2-3-15 0-27 6-12 7-18 13-15 16 4 4 19-1 33-9C31 40 12 46 6 40Z"/><path fill="currentColor" d="M18 26c-1-11 8-20 19-21 9 0 17 5 20 12-7 9-21 18-34 21-3-2-5-7-5-12Zm11 14c10-3 20-9 29-16 0 10-9 20-20 20-4 0-7-1-9-4Z"/><path fill="#ff594a" d="m54 42 3-5 1 5 5 1-5 2-1 5-2-5-4-1Z"/></svg>';
  var compass = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5m-5-5-2.7 6-5.3 3 2.7-6Z"/></svg>';

  // beta-work/source/game_engine/src/hex.ts
  var hexKey = ({ q, r }) => `${q},${r}`;

  // beta-work/source/game_engine/src/map.ts
  var hexRadius = 42;
  var width = 2381;
  var height = 1684;
  var MAP_IMAGE = {
    width,
    height,
    hexRadius,
    origin: { x: width / 2, y: height / 2 },
    columnStep: Math.sqrt(3) * hexRadius,
    rowStep: 1.5 * hexRadius
  };
  var halfWidth = MAP_IMAGE.columnStep / 2;
  var halfRadius = hexRadius / 2;
  var MAP_HEX_PATH = `M0 ${-hexRadius} L${halfWidth} ${-halfRadius} V${halfRadius} L0 ${hexRadius} L${-halfWidth} ${halfRadius} V${-halfRadius} Z`;
  var id = (q, r) => hexKey({ q, r });
  var coordinates = (values) => values.map(({ q, r }) => id(q, r));
  var DEFAULT_START_HEXES = [id(0, -12), id(12, -12), id(0, 12), id(-12, 12)];
  var SPACE_STATION_HEXES = coordinates([
    { q: 6, r: -12 },
    { q: 12, r: -6 },
    { q: 6, r: 6 },
    { q: -6, r: 12 },
    { q: -12, r: 6 },
    { q: -6, r: -6 }
  ]);
  var ORBITAL_RELAY_HEXES = coordinates([
    { q: 0, r: -9 },
    { q: 9, r: -9 },
    { q: 9, r: 0 },
    { q: 0, r: 9 },
    { q: -9, r: 9 },
    { q: -9, r: 0 }
  ]);
  var GEOLOGICAL_HEXES = coordinates([{ q: 0, r: -6 }, { q: 6, r: 0 }, { q: -6, r: 6 }]);
  var RUIN_HEXES = coordinates([{ q: 6, r: -6 }, { q: 0, r: 6 }, { q: -6, r: 0 }]);
  var BLACK_HOLE_CORE_HEX = id(0, 0);
  var BLACK_HOLE_ZONE_HEXES = coordinates([
    { q: 1, r: 0 },
    { q: 1, r: -1 },
    { q: 0, r: -1 },
    { q: -1, r: 0 },
    { q: -1, r: 1 },
    { q: 0, r: 1 }
  ]);
  var specialTerrain = new Map([
    ...SPACE_STATION_HEXES.map((hexId) => [hexId, "station"]),
    ...ORBITAL_RELAY_HEXES.map((hexId) => [hexId, "orbital"]),
    ...GEOLOGICAL_HEXES.map((hexId) => [hexId, "geological"]),
    ...RUIN_HEXES.map((hexId) => [hexId, "ruin"]),
    ...BLACK_HOLE_ZONE_HEXES.map((hexId) => [hexId, "blackHole"]),
    [BLACK_HOLE_CORE_HEX, "blackHoleCore"]
  ]);

  // beta-work/source/web_client/src/sector-board.ts
  function createStarfield() {
    const canvas = document.createElement("canvas");
    canvas.width = 596;
    canvas.height = 421;
    const ctx = canvas.getContext("2d");
    let seed = 2701;
    const next = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
    const noise = Array.from({ length: 64 * 64 }, next);
    const cloud = (x, y) => {
      const col = Math.floor(x), row = Math.floor(y);
      const sample = (dx, dy) => noise[(row + dy & 63) * 64 + (col + dx & 63)];
      let u = x - col, v = y - row;
      u *= u * (3 - 2 * u);
      v *= v * (3 - 2 * v);
      return (sample(0, 0) * (1 - u) + sample(1, 0) * u) * (1 - v) + (sample(0, 1) * (1 - u) + sample(1, 1) * u) * v;
    };
    const beltY = (x) => 77 + 0.46 * (x - 82) + 14 * Math.sin((x - 82) / 78);
    const pixels = ctx.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const billows = cloud(x / 38, y / 38);
        const dust = 0.55 * billows + 0.3 * cloud(x / 13, y / 13) + 0.15 * cloud(x / 4, y / 4);
        const grain = next();
        const dx = x - 82, dy = y - 77;
        const major = 0.92 * dx + 0.39 * dy;
        const minor = (-0.39 * dx + 0.92 * dy) * 2.2;
        const radius = Math.hypot(major, minor);
        const phase = 2 * Math.atan2(minor, major) - 3.8 * Math.log1p(radius / 15) + 2.3 * (dust - 0.5);
        const arm = (0.5 + 0.5 * Math.cos(phase)) ** 3;
        const disc = Math.exp(-radius / 81);
        const core = Math.exp(-radius / 9.5);
        const lane = y - beltY(x) - 29 * (billows - 0.5);
        const belt = Math.exp(-lane * lane / 1850);
        const seam = Math.exp(-((lane + 3 + 12 * dust) ** 2) / 55);
        const gas = belt * Math.max(0, dust * 2.35 - 0.52) * (1 - 0.82 * seam);
        const starlight = disc * (0.16 + arm * (0.4 + dust)) * (0.75 + grain * 0.46);
        const copper = Math.max(0, (dust - 0.52) * 3.1) * gas;
        const i = (y * canvas.width + x) * 4;
        pixels.data[i] = 6 + 8 * dust + 39 * gas + 43 * copper + 118 * starlight + 218 * core;
        pixels.data[i + 1] = 12 + 13 * dust + 53 * gas + 8 * copper + 125 * starlight + 161 * core;
        pixels.data[i + 2] = 27 + 17 * dust + 91 * gas - 31 * copper + 154 * starlight + 89 * core;
        pixels.data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    const stars = ["#344364", "#50638b", "#768bb6", "#9cbae1", "#d0e7fb", "#fff1cd"];
    const star = (x, y) => {
      const strength = next();
      if (strength > 0.985) {
        ctx.fillStyle = "#4c6799";
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
        ctx.fillStyle = "#9fbedc";
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
      ctx.fillStyle = stars[Math.floor(strength ** 1.9 * stars.length)];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let i = 0; i < 2100; i++) {
      star(Math.floor(next() * canvas.width), Math.floor(next() * canvas.height));
    }
    for (let i = 0; i < 1600; i++) {
      const x = Math.floor(next() * canvas.width);
      const spread = (next() + next() + next() - 1.5) * (20 + 34 * cloud(x / 30, 4));
      star(x, Math.round(beltY(x) + spread));
    }
    return canvas.toDataURL();
  }

  // fixed:zh
  var t = (zh) => zh;

  // beta-work/source/web_client/src/draw-piles.ts
  var crystal = `<svg viewBox="0 0 32 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4">
  <path d="M16 2 29 18 16 34 3 18Z" opacity=".65"/>
  <path d="m16 5 4 9 8 4-8 4-4 9-4-9-8-4 8-4Z" fill="currentColor"/>
  <path d="m16 12 3 6-3 6-3-6Z" fill="#38205f" stroke="none"/>
</svg>`;
  function pile(deck, remaining) {
    const basic = deck === "standard";
    return `<div class="draw-pile" data-empty="${remaining === 0}">
    <span class="draw-pile-stack" aria-hidden="true">
      <span class="draw-pile-back ${deck}-back" data-draw-pile="${deck}">${basic ? orbitMark : crystal}</span>
    </span>
    <span class="draw-pile-label">${basic ? t("\u57FA\u7840\u724C\u5806", "Standard") : t("\u9AD8\u7EA7\u724C\u5806", "Premium")}
      <span><b data-pile-count="${deck}">${remaining ?? "\u2014"}</b> ${t("\u5F20", remaining === 1 ? "card" : "cards")}</span>
    </span>
  </div>`;
  }
  function drawPiles({ standardRemaining, premiumPile }) {
    const chance = t("\u4E0B\u5F20\u9AD8\u7EA7\u724C\u4E3A\u795E\u5668", "Next Premium is Artifact");
    let odds = chance + " \u2014";
    if (premiumPile) {
      odds = premiumPile.artifactInPile && premiumPile.remaining > 0 ? `${chance} <b>${Number((100 / premiumPile.remaining).toFixed(1))}%</b>` : t("\u795E\u5668\u5DF2\u51FA\u73B0", "Artifact drawn");
    }
    return `<section class="draw-piles" aria-label="${t("\u5269\u4F59\u724C\u6570", "Cards left")}">
    ${pile("standard", standardRemaining)}
    ${pile("advanced", premiumPile?.remaining)}
    <span class="premium-pile">${odds}</span>
  </section>`;
  }

  // beta-work/source/web_client/src/pilot-meters.ts
  var tokenX = { hpBlue: 0, hpRed: 64, energyBlue: 128, energyRed: 192, expLeft: 256, expRight: 320 };
  function resourceIcon(face) {
    return `<span class="resource-icon" aria-hidden="true">${token(face)}</span>`;
  }
  function token(face, dim = false) {
    const half = face === "expLeft" || face === "expRight";
    return `<svg class="resource-token${half ? " half-token" : ""}${dim ? " unlit" : ""}" data-token="${face}" viewBox="${tokenX[face]} 0 ${half ? 32 : 64} 64" focusable="false"><use href="#resource-token-plate"/></svg>`;
  }
  function capacityTokens(value, maximum, active, missing) {
    return Array.from({ length: maximum }, (_, i) => token(i < value ? active : missing)).join("");
  }
  function energyTokens(value, maximum) {
    return capacityTokens(value, maximum, "energyBlue", "energyRed");
  }
  function damageTokens(value) {
    const pairs = Array.from({ length: 2 }, (_, i) => `<span class="token-pair">${token("expLeft", i * 2 >= value)}${token("expRight", i * 2 + 1 >= value)}</span>`);
    return pairs.join("");
  }
  function meter(kind, label, value, maximum, tokens) {
    const critical = kind === "health" && value <= 0 ? " is-critical" : "";
    return `<span class="pilot-meter meter-${kind}${critical}">
    <span class="meter-label">${label}</span><span class="meter-reading"><b>${value}<small>/${maximum}</small></b></span>
    <span class="token-track" aria-hidden="true">${tokens}</span></span>`;
  }
  function hullMeters(pilot, hive = false) {
    const health = meter("health", t("\u751F\u547D", "HP"), pilot.hp, pilot.maxHp, capacityTokens(pilot.hp, pilot.maxHp, "hpBlue", "hpRed"));
    const energy = meter(hive ? "unit-energy" : "energy", t("\u80FD\u91CF", "Energy"), pilot.energy, pilot.maxEnergy, energyTokens(pilot.energy, pilot.maxEnergy));
    return health + energy;
  }
  function damageMeter(damagePoints) {
    const points = Math.min(damagePoints, 4);
    return meter("damage", t("\u4F24\u5BB3\u70B9", "DMG"), points, 4, damageTokens(points));
  }
  function rangeMeter(attackRange, knownRangeOnly = false) {
    return `<span class="pilot-meter meter-range"><span class="meter-label">${knownRangeOnly ? t("\u5DF2\u77E5\u5C04\u7A0B", "Known range") : t("\u5C04\u7A0B", "Range")}</span>
    <span class="meter-reading"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="5.6"/><path d="M10 1.3v4.8m0 7.8v4.8M1.3 10h4.8m7.8 0h4.8"/></svg><b>${attackRange}</b></span></span>`;
  }
  function pilotMeters(pilot, attackRange, knownRangeOnly = false) {
    return `<span class="pilot-meters">${hullMeters(pilot)}${damageMeter(pilot.damagePoints)}${rangeMeter(attackRange, knownRangeOnly)}</span>`;
  }
  return __toCommonJS(stdin_exports);
})();
