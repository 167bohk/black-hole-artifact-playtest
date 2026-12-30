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
    HandHover: () => HandHover,
    MAP_IMAGE: () => MAP_IMAGE,
    PlayedCards: () => PlayedCards,
    animateHandDeal: () => animateHandDeal,
    beamHexes: () => beamHexes,
    bindHandDrag: () => bindHandDrag,
    clearEffects: () => clearEffects,
    clearOrbitTransition: () => clearOrbitTransition,
    compass: () => compass,
    createStarfield: () => createStarfield,
    damageMeter: () => damageMeter,
    drawPiles: () => drawPiles,
    energyTokens: () => energyTokens,
    foresightChoices: () => foresightChoices,
    hullMeters: () => hullMeters,
    mapHexToImagePoint: () => mapHexToImagePoint,
    orbitMark: () => orbitMark,
    pendingPanel: () => pendingPanel,
    pilotMeters: () => pilotMeters,
    playEffects: () => playEffects,
    rangeMeter: () => rangeMeter,
    relayJumpRoute: () => relayJumpRoute,
    renderOrbitTransition: () => renderOrbitTransition,
    reopenForesight: () => reopenForesight,
    resourceIcon: () => resourceIcon,
    showBids: () => showBids,
    syncForesight: () => syncForesight,
    syncTurnBanner: () => syncTurnBanner,
    tetherOverlay: () => tetherOverlay
  });

  // fixed:zh
  var t = (zh) => zh;
  var isEnglish = () => false;
  var languageButton = () => "";

  // beta-work/source/web_client/src/pilot-meters.ts
  var tokenX = { hpBlue: 0, hpRed: 64, energyBlue: 128, energyRed: 192, expLeft: 256, expRight: 320 };
  function effectToken(face, size) {
    return `<svg class="effect-token" data-token="${face}" aria-hidden="true" focusable="false" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" viewBox="${tokenX[face]} 0 64 64" overflow="hidden"><use href="#resource-token-plate"/></svg>`;
  }
  function resourceIcon(face) {
    return `<span class="resource-icon" aria-hidden="true">${token(face)}</span>`;
  }
  function selectionCost(cost) {
    return `<span class="operation-kicker">${t("\u5DF2\u9009\u724C \xB7 ", "Selected \xB7 ")}${cost} ${resourceIcon("energyBlue")}<span class="sr-only">${t("\u80FD\u91CF", "energy")}</span></span>`;
  }
  function token(face, dim = false) {
    const half = face === "expLeft" || face === "expRight";
    return `<svg class="resource-token${half ? " half-token" : ""}${dim ? " unlit" : ""}" data-token="${face}" viewBox="${tokenX[face]} 0 ${half ? 32 : 64} 64" focusable="false"><use href="#resource-token-plate"/></svg>`;
  }
  function capacityTokens(value, maximum, active3, missing) {
    return Array.from({ length: maximum }, (_, i) => token(i < value ? active3 : missing)).join("");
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

  // beta-work/source/game_engine/src/cards.ts
  var standard = (id2, name, copies, cost, category, description, range) => ({ id: id2, name, deck: "standard", copies, cost, range, category, description });
  var premium = (id2, name, copies, cost, category, description, range) => ({ id: id2, name, deck: "premium", copies, cost, range, category, description });
  var CARD_DEFINITIONS = {
    shoot: standard("shoot", "Shoot", 26, 1, "attack", "Deal 1 damage to a target within attack range."),
    dodge: standard("dodge", "Dodge", 12, 0, "reaction", "Cancel one targeted attack damage."),
    repair: standard("repair", "Repair", 7, 0, "repair", "Restore 1 HP to yourself during your action phase, or to a dying pilot at any distance during rescue."),
    signalInterference: standard("signalInterference", "Signal Interference", 2, 1, "skill", "Target skips next draw phase.", 2),
    voidPhase: standard("voidPhase", "Void Phase", 2, 1, "skill", "Target becomes immune to next damage.", 3),
    breacherMissile: standard("breacherMissile", "Breacher Missile", 6, 1, "skill", "Target discards one random card.", 3),
    hack: standard("hack", "Hack", 7, 0, "reaction", "Counter a skill or the last Hack played. An advanced skill requires two successful Hacks."),
    plunder: standard("plunder", "Plunder", 5, 2, "skill", "Steal one random card and 1 energy.", 1),
    magneticTether: standard("magneticTether", "Magnetic Tether", 2, 1, "skill", "Tether a pilot to another pilot, planet or space station within 5 hexes of the bound pilot. Moving the ends more than 5 hexes apart breaks the tether. The mover takes 2 unreflectable terrain damage at range 0, credited to the pilot who placed the tether.", 5),
    droneSwarm: { ...standard("droneSwarm", "Drone Swarm", 3, 2, "skill", "Choose a hex within 4; all pilots within 2 hexes of it, including the caster, Dodge or take 2 skill damage at range 0. Deflection only hits a caster inside the swarm. Self-hits do not trigger deflection.", 4), areaRadius: 2 },
    standoff: standard("standoff", "Standoff", 3, 0, "skill", "Both pilots secretly bid 0\u20132 available energy. Reveal and pay both bids. The lower bidder takes the difference as skill damage. On a tie, both take 1 skill damage.", 5),
    ancientDefenseBeam: standard("ancientDefenseBeam", "Ancient Defense Beam", 3, 1, "skill", "Connect two space stations. Every hex the beam touches is hit, including both sides of a shared edge. Each pilot hit discards one Shoot or Enhanced Shoot for free or takes 1 unreflectable terrain damage. Both stations fire. Measure from the nearer station to each target."),
    harvestDay: standard("harvestDay", "Harvest Day", 2, 0, "skill", "Reveal one card per surviving player; each picks one."),
    armorPiercingRounds: { ...standard("armorPiercingRounds", "Armor-Piercing Rounds", 1, 0, "equipment", "+1 attack range; Shoot ignores target equipment."), equipment: true },
    swarmMissiles: { ...standard("swarmMissiles", "Swarm Missiles", 1, 0, "equipment", "-1 attack range; Shoot costs 1 less."), equipment: true },
    fuelTank: standard("fuelTank", "Fuel Tank", 2, 0, "utility", "Gain 2 energy."),
    reinforcedPlating: { ...standard("reinforcedPlating", "Reinforced Plating", 1, 0, "equipment", "Skill damage received -1."), equipment: true },
    particleDeflector: { ...standard("particleDeflector", "Particle Deflector", 1, 0, "equipment", "After reductions, reflect remaining non-terrain damage back to its pilot source and discard this equipment. Measure the return from the deflecting ship."), equipment: true },
    enhancedShoot: premium("enhancedShoot", "Enhanced Shoot", 2, 1, "attack", "Ignore attack range. The target must play two Dodges or one Enhanced Dodge to avoid 2 damage. Against Ancient Defense Beam, this counts as one free Shoot with no attack effect."),
    enhancedDodge: premium("enhancedDodge", "Enhanced Dodge", 2, 0, "reaction", "Evade Shoot, Enhanced Shoot or Drone Swarm. The attacker discards two non-Artifact hand cards, or as many as they have. With Recoil Thruster, this can also count as one free Shoot against Ancient Defense Beam without forcing a discard."),
    enhancedRepair: premium("enhancedRepair", "Enhanced Repair", 2, 0, "repair", "Restore 2 HP and 1 energy."),
    energyDrain: { ...premium("energyDrain", "Energy Drain", 1, 2, "skill", "Target begins next turn with 0 energy.", 2), advancedSkill: true },
    remoteControl: { ...premium("remoteControl", "Remote Control", 1, 0, "skill", "Immediately after damaging a target, spend its remaining energy to move it one adjacent hex per energy. Entering the central black hole ends the effect."), advancedSkill: true },
    recoilThruster: { ...premium("recoilThruster", "Recoil Thruster Module", 1, 0, "equipment", "Play Dodge as Shoot or Enhanced Dodge as Enhanced Shoot. When evading, use Shoot as Dodge or Enhanced Shoot as Enhanced Dodge for free, including the attacker discard for Enhanced Dodge. Against Ancient Defense Beam, either Dodge counts as one free Shoot with no extra effects."), equipment: true },
    supplyCrate: premium("supplyCrate", "Supply Crate", 1, 0, "utility", "Draw one premium or three standard cards."),
    tachyonLance: { ...premium("tachyonLance", "Tachyon Lance", 1, 0, "equipment", "+4 attack range; Shoot costs +1."), equipment: true },
    focusedArcEmitter: { ...premium("focusedArcEmitter", "Focused Arc Emitter", 1, 0, "equipment", "+2 attack range; may force dodged Shoot to hit."), equipment: true },
    reverseEngineering: { ...premium("reverseEngineering", "Reverse Engineering Module", 1, 0, "equipment", "When you lose HP, you may take the exact non-equipment card that caused the damage if it is still in its discard pile, including your own reflected card."), equipment: true },
    energyDampeningField: { ...premium("energyDampeningField", "Energy Dampening Field", 1, 0, "equipment", "Damage from distance >1 is reduced by 1."), equipment: true },
    resourceRecycler: { ...premium("resourceRecycler", "Resource Recycler", 1, 0, "equipment", "Once per turn discard cards, then draw same number of standard cards."), equipment: true },
    quantumTeleporter: { ...premium("quantumTeleporter", "Quantum Teleporter", 1, 0, "equipment", "+2 skill range."), equipment: true },
    artifact: premium("artifact", "Artifact", 1, 0, "artifact", "Lose all energy when you obtain the Artifact. While carrying it, you are immune to damage from the black-hole core and rim. Leave the map with it to win."),
    foresight: standard("foresight", "Foresight", 2, 0, "skill", "Privately look at the top premium card or up to three standard cards. Leave them in the same order.")
  };
  var card = (id2) => CARD_DEFINITIONS[id2];

  // beta-work/source/web_client/src/table-art.ts
  var orbitMark = '<svg class="orbit-mark" aria-hidden="true" viewBox="0 0 66 55"><path fill="currentColor" d="M6 40c-8-7 7-22 27-28C52 6 61 8 60 13c-2 7-12 12-18 15 7-6 12-11 11-13-2-3-15 0-27 6-12 7-18 13-15 16 4 4 19-1 33-9C31 40 12 46 6 40Z"/><path fill="currentColor" d="M18 26c-1-11 8-20 19-21 9 0 17 5 20 12-7 9-21 18-34 21-3-2-5-7-5-12Zm11 14c10-3 20-9 29-16 0 10-9 20-20 20-4 0-7-1-9-4Z"/><path fill="#ff594a" d="m54 42 3-5 1 5 5 1-5 2-1 5-2-5-4-1Z"/></svg>';
  var compass = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5m-5-5-2.7 6-5.3 3 2.7-6Z"/></svg>';

  // beta-work/source/game_engine/src/hex.ts
  var hexKey = ({ q, r }) => `${q},${r}`;
  var hexDistance = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(-a.q - a.r - (-b.q - b.r))) / 2;
  var getHex = (board, id2) => {
    const hex = board.hexes[id2];
    if (!hex) throw new Error(`Unknown hex '${id2}'`);
    return hex;
  };
  var MAX_TETHER_LENGTH = 5;
  var DIRECTIONS = [
    { q: 1, r: 0 },
    { q: 1, r: -1 },
    { q: 0, r: -1 },
    { q: -1, r: 0 },
    { q: -1, r: 1 },
    { q: 0, r: 1 }
  ];
  var adjacentHexIds = (hex) => DIRECTIONS.map((direction) => hexKey({ q: hex.q + direction.q, r: hex.r + direction.r }));
  var sideCoordinates = ({ q, r }) => [2 * q + r, q + 2 * r, q - r];
  var beamHexes = (board, startId, endId) => {
    const start = sideCoordinates(getHex(board, startId));
    const end = sideCoordinates(getHex(board, endId));
    const delta = end.map((value, i) => value - start[i]);
    const hits = [];
    for (const [id2, hex] of Object.entries(board.hexes)) {
      let entry = 0;
      let exit = 1;
      const centre2 = sideCoordinates(hex);
      for (let i = 0; i < centre2.length; i++) {
        const offset = centre2[i] - start[i];
        const step = delta[i];
        if (step === 0) {
          if (Math.abs(offset) > 1) {
            exit = -1;
            break;
          }
          continue;
        }
        const a = (offset - 1) / step;
        const b = (offset + 1) / step;
        entry = Math.max(entry, Math.min(a, b));
        exit = Math.min(exit, Math.max(a, b));
        if (entry > exit) break;
      }
      if (entry <= exit) hits.push({ id: id2, entry });
    }
    return hits.sort((a, b) => a.entry - b.entry || a.id.localeCompare(b.id)).map((hit) => hit.id);
  };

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
  var mapHexToImagePoint = ({ q, r }) => ({
    x: MAP_IMAGE.origin.x + MAP_IMAGE.columnStep * (q + r / 2),
    y: MAP_IMAGE.origin.y + MAP_IMAGE.rowStep * r
  });

  // beta-work/source/web_client/src/sector-board.ts
  function shipSpriteViewBox(seat) {
    const tile = seat + 4;
    return `${tile % 4 * 256} ${Math.floor(tile / 4) * 256} 256 256`;
  }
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

  // beta-work/source/web_client/src/hand-aim.ts
  function startAim(root, zone, label, spec, x0, y0) {
    zone.dataset.aim = spec.kind;
    zone.insertAdjacentHTML("afterbegin", `<svg class="aim-guide" aria-hidden="true">
    <path class="aim-edge"/><path class="aim-line"/>
    <path class="aim-tip" d="M-6 0 -24 -8 -20 0 -24 8Z"/></svg>`);
    const guide = zone.querySelector(".aim-guide");
    const edge = guide.querySelector(".aim-edge");
    const line = guide.querySelector(".aim-line");
    const tip = guide.querySelector(".aim-tip");
    const cells2 = /* @__PURE__ */ new Map();
    const panels = /* @__PURE__ */ new Map();
    const restore = [];
    let paintedMap = null;
    let hovered;
    let target;
    let highlights = [];
    function paintRange() {
      paintedMap = root.querySelector(".map");
      cells2.clear();
      panels.clear();
      restore.length = 0;
      hovered = void 0;
      const legend = root.querySelector(".map-legend");
      if (legend) {
        const previous = legend.innerHTML;
        legend.innerHTML = spec.legend;
        restore.push(() => {
          legend.innerHTML = previous;
        });
      }
      for (const cell of root.querySelectorAll(".map .hex[data-hex]")) {
        const id2 = cell.dataset.hex;
        cells2.set(id2, cell);
        const previous = cell.getAttribute("class");
        cell.classList.remove("move-range", "planned-step", "core-impact", "selected-hex", "effect-range", "beam-range");
        cell.classList.toggle("attack-range", spec.range.has(id2));
        restore.push(() => {
          cell.setAttribute("class", previous);
        });
      }
      for (const panel of root.querySelectorAll(".pilots .pilot[data-player]")) {
        const id2 = panel.dataset.player;
        panels.set(id2, panel);
        const units = Array.from(panel.querySelectorAll("[data-unit]"));
        for (const unit of units) panels.set(unit.dataset.unit, unit);
        const previous = panel.className;
        panel.classList.remove("candidate", "target");
        panel.classList.toggle("drag-target", spec.pilots.some((p) => p.id === id2 || units.some((unit) => unit.dataset.unit === p.id)));
        restore.push(() => {
          panel.className = previous;
        });
      }
    }
    function highlight(el, cls) {
      if (!el) return;
      highlights.push(el);
      el.classList.add(cls);
    }
    function resolve(hit) {
      for (const el of highlights) el.classList.remove("selected-hex", "effect-range", "drag-focus");
      highlights = [];
      const panel = hit?.dataset.unit ?? hit?.dataset.gearShip ?? hit?.dataset.player;
      const seat = panel && spec.pilots.find((p) => p.id === panel);
      const hexId = seat ? seat.position : hit?.dataset.hex;
      const targeted = spec.kind === "player";
      const players = targeted && seat ? [seat] : spec.pilots.filter((p) => p.position === hexId);
      const valid = hexId && spec.range.has(hexId) && (!targeted || players.length > 0);
      let hint = targeted ? t("\u62D6\u5230\u76EE\u6807\u683C\u6216\u4E0A\u65B9\u73A9\u5BB6\u9762\u677F", "Drag to a hex or pilot panel") : spec.kind === "beam" ? t("\u62D6\u5230\u7EFF\u8272\u7A7A\u95F4\u7AD9", "Drag to a green station") : t("\u62D6\u5230\u8303\u56F4\u5185\u7684\u5730\u683C", "Drag to a hex in range");
      if (hit && !valid) {
        const self = spec.excludedCaster && (panel ? panel === spec.excludedCaster.id : hexId === spec.excludedCaster.position);
        hint = self ? t("\u4E0D\u80FD\u5BF9\u81EA\u5DF1\u4F7F\u7528", "Cannot target yourself") : panel ? t("\u65E0\u6CD5\u6307\u5B9A\u8FD9\u540D\u73A9\u5BB6", "Invalid target") : spec.kind === "beam" ? t("\u8BF7\u9009\u62E9\u7EFF\u8272\u7A7A\u95F4\u7AD9", "Choose a green station") : hexId && spec.range.has(hexId) ? t("\u683C\u5185\u6CA1\u6709\u53EF\u9009\u76EE\u6807", "No valid target here") : t("\u8D85\u51FA\u5C04\u7A0B", "Out of range");
      } else if (valid) {
        hint = targeted ? players.length > 1 ? t("\u677E\u5F00\u9009\u62E9\u540C\u683C\u73A9\u5BB6", "Release to choose a pilot") : t(`\u677E\u5F00\u5BF9 ${players[0].name} \u4F7F\u7528`, `Release to target ${players[0].name}`) : spec.kind === "beam" ? t("\u677E\u5F00\u9009\u62E9\u7B2C\u4E00\u5EA7\u7A7A\u95F4\u7AD9", "Release to choose the first station") : seat ? t(`\u4EE5 ${seat.name} \u6240\u5728\u683C\u4E3A\u7206\u533A\u4E2D\u5FC3`, `Center on ${seat.name}`) : t("\u677E\u5F00\u4EE5\u6B64\u683C\u4E3A\u4E2D\u5FC3\u91CA\u653E", "Release to center here");
      }
      label.textContent = spec.title + " \xB7 " + hint;
      zone.dataset.active = String(!!valid);
      if (!valid) return;
      highlight(cells2.get(hexId), "selected-hex");
      for (const p of players) highlight(panels.get(p.id), "drag-focus");
      spec.area?.(hexId).forEach((id2) => highlight(cells2.get(id2), "effect-range"));
      return { hexId, players: players.map((p) => p.id) };
    }
    function point(x, y) {
      if (!paintedMap?.isConnected) paintRange();
      const hit = document.elementFromPoint(x, y)?.closest(
        ".map .hex[data-hex], .pilots .pilot[data-player], .pilots [data-unit], .pilots .hive-inventory[data-gear-ship]"
      ) ?? null;
      if (hit !== hovered) {
        hovered = hit;
        target = resolve(hit);
      }
      const cx = x0 + (x - x0) * 0.4;
      const cy = y0 + (y - y0) * 0.72;
      const path = `M${x0} ${y0} Q${cx} ${cy} ${x} ${y}`;
      edge.setAttribute("d", path);
      line.setAttribute("d", path);
      tip.setAttribute("transform", `translate(${x} ${y}) rotate(${Math.atan2(y - cy, x - cx) * 180 / Math.PI})`);
      label.style.left = Math.max(8, Math.min(x - label.offsetWidth / 2, innerWidth - label.offsetWidth - 8)) + "px";
      label.style.top = (hit?.dataset.player ? hit.getBoundingClientRect().bottom + 8 : y < 80 ? y + 36 : y - 66) + "px";
      return target;
    }
    return { point, refreshLabel() {
      target = resolve(hovered ?? null);
    }, clear() {
      guide.remove();
      label.removeAttribute("style");
      for (const reset of restore) reset();
    } };
  }

  // beta-work/source/web_client/src/hand-drag.ts
  function bindHandDrag(root, options) {
    const selector = ".hand-options > button[data-card]:enabled";
    const zone = document.createElement("div");
    zone.dataset.cardDropZone = "";
    zone.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    zone.append(label);
    const ghost = document.createElement("div");
    ghost.className = "hand-drag-ghost";
    ghost.setAttribute("aria-hidden", "true");
    let gesture;
    let aim;
    let consumeClick = false;
    const destination = (button) => options.canTransfer(button) ? button.dataset.hiveSide === "a" ? "b" : "a" : void 0;
    function currentCard(g) {
      if (document.querySelector("dialog[open]") || options.context?.() !== g.context) return;
      const button = root.querySelector(selector + '[data-card="' + CSS.escape(g.card) + '"]');
      if (button?.closest("fieldset")?.dataset.view === g.hand && options.intent(button) === g.intent && destination(button) === g.destination) return button;
    }
    function overPartner(g) {
      if (!g.destination) return false;
      const hit = document.elementFromPoint(g.x, g.y)?.closest("[data-hive-side], [data-hive-count]");
      return !!hit && root.contains(hit) && (hit.dataset.hiveSide ?? hit.dataset.hiveCount) === g.destination;
    }
    function feedback(g) {
      const transfer = overPartner(g);
      const hand = root.querySelector(".hive-hand");
      if (transfer && hand) hand.dataset.receiving = g.destination;
      else hand?.removeAttribute("data-receiving");
      const note = g.destination ? t("\u62D6\u5230\u53E6\u4E00\u4FA7\u79FB\u4EA4\u7ED9 ", "Drag across to transfer to ") + g.destination.toUpperCase() : "";
      if (aim) aim.point(g.x, g.y);
      else {
        zone.dataset.active = String(!!g.intent && atDropZone(g));
        label.textContent = g.intent ?? note;
      }
      if (transfer) {
        zone.dataset.transfer = g.destination;
        label.textContent = t("\u677E\u5F00\u79FB\u4EA4\u7ED9 ", "Release to transfer to ") + g.destination.toUpperCase();
      } else {
        if (zone.dataset.transfer && aim) aim.refreshLabel();
        zone.removeAttribute("data-transfer");
      }
    }
    function atDropZone(g) {
      const bounds = zone.getBoundingClientRect();
      if (g.x < bounds.left || g.x > bounds.right || g.y < bounds.top || g.y > bounds.bottom) return false;
      const hit = document.elementFromPoint(g.x, g.y);
      return !!hit?.closest(".battlefield > .table, [data-discard-tray]") && !hit.closest(".map-camera");
    }
    function finish() {
      const g = gesture;
      gesture = void 0;
      aim?.clear();
      aim = void 0;
      zone.removeAttribute("data-aim");
      zone.removeAttribute("data-transfer");
      root.querySelector("[data-receiving]")?.removeAttribute("data-receiving");
      zone.remove();
      ghost.remove();
      root.querySelector("[data-drag-source]")?.removeAttribute("data-drag-source");
      if (g && root.hasPointerCapture(g.id)) root.releasePointerCapture(g.id);
    }
    function refresh() {
      if (!gesture) return;
      const button = currentCard(gesture);
      if (!button) {
        finish();
        return;
      }
      if (zone.isConnected) button.setAttribute("data-drag-source", "");
      if (zone.isConnected) feedback(gesture);
    }
    window.addEventListener("pointerdown", (event) => {
      if (event.isPrimary && event.button === 0) consumeClick = false;
    }, true);
    root.addEventListener("pointerdown", (event) => {
      if (gesture || !event.isPrimary || event.button !== 0 || event.pointerType === "touch") return;
      const button = event.target instanceof Element && event.target.closest(selector);
      if (!button || document.querySelector("dialog[open]")) return;
      const hand = button.closest("fieldset")?.dataset.view;
      const intent = options.intent(button);
      const side = destination(button);
      if (!hand || !intent && !side) return;
      gesture = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        faceWidth: (button.querySelector(".print-face") ?? button).getBoundingClientRect().width,
        x: event.clientX,
        y: event.clientY,
        card: button.dataset.card,
        hand,
        intent,
        destination: side,
        context: options.context?.()
      };
    });
    window.addEventListener("pointermove", (event) => {
      const g = gesture;
      if (!g || event.pointerId !== g.id) return;
      if (!(event.buttons & 1)) {
        finish();
        return;
      }
      g.x = event.clientX;
      g.y = event.clientY;
      if (!zone.isConnected) {
        if (Math.hypot(g.x - g.startX, g.y - g.startY) < 8) return;
        consumeClick = true;
        const button = currentCard(g);
        if (!button) {
          finish();
          return;
        }
        root.setPointerCapture(g.id);
        label.textContent = g.intent ?? "";
        document.body.append(zone);
        const spec = g.intent && options.aim(button);
        if (spec) aim = startAim(root, zone, label, spec, g.startX, g.startY);
        ghost.dataset.face = button.dataset.face;
        ghost.style.width = g.faceWidth + "px";
        const face = button.querySelector(".print-face");
        if (face) ghost.replaceChildren(face.cloneNode(true));
        else ghost.textContent = button.dataset.handTitle ?? "";
        button.setAttribute("data-drag-source", "");
        document.body.append(ghost);
      }
      event.preventDefault();
      feedback(g);
      const gap = aim ? Math.max(58, label.offsetWidth / 2 + 10) : 18;
      const room = gap + g.faceWidth + 4;
      if (innerWidth - g.x < room) g.onLeft = true;
      else if (g.x < room) g.onLeft = false;
      const x = g.onLeft ? g.x - gap - g.faceWidth : g.x + gap;
      const y = Math.max(4, Math.min(g.y - ghost.offsetHeight / 2, innerHeight - ghost.offsetHeight - 4));
      ghost.style.transform = `translate(${x}px, ${y}px)`;
    }, true);
    window.addEventListener("pointerup", (event) => {
      const g = gesture;
      if (!g || event.pointerId !== g.id) return;
      g.x = event.clientX;
      g.y = event.clientY;
      const transfer = overPartner(g);
      const target = transfer ? void 0 : aim?.point(g.x, g.y);
      const button = zone.isConnected && (transfer || g.intent && (aim ? target : atDropZone(g))) ? currentCard(g) : void 0;
      finish();
      if (button && transfer) options.transfer(button);
      else if (button) options.drop(button, target);
    }, true);
    const cancelPointer = (event) => {
      if (gesture?.id === event.pointerId) finish();
    };
    window.addEventListener("pointercancel", cancelPointer, true);
    root.addEventListener("lostpointercapture", cancelPointer);
    window.addEventListener("blur", finish);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) finish();
    });
    window.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !gesture) return;
      consumeClick = true;
      finish();
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    root.addEventListener("dragstart", (event) => {
      if (gesture) event.preventDefault();
    });
    window.addEventListener("click", (event) => {
      if (!consumeClick || event.detail === 0) return;
      consumeClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    return { refresh, holding: () => !!gesture };
  }

  // beta-work/source/web_client/src/hand-hover.ts
  var slotSelector = ".hand-options > [data-card]";
  function slotAt(target) {
    return target instanceof Element ? target.closest(slotSelector) ?? void 0 : void 0;
  }
  var HandHover = class {
    constructor(root) {
      this.root = root;
      const follow = (event) => {
        if (event.pointerType === "touch") return;
        this.pointer = { x: event.clientX, y: event.clientY };
        if (event.type === "pointermove" && event.buttons & 1) {
          if (this.button?.hasAttribute("data-drag-source")) this.set(void 0);
          return;
        }
        this.set(slotAt(event.target));
      };
      root.addEventListener("pointermove", follow, true);
      root.addEventListener("pointerdown", follow, true);
      root.addEventListener("pointerleave", () => {
        this.pointer = void 0;
        this.set(void 0);
      });
      root.addEventListener("scroll", (event) => {
        if (event.target instanceof Element && event.target.matches(".hand-options")) this.refreshPointer();
      }, true);
      document.addEventListener("keydown", (event) => {
        if (event.key === "Tab") {
          this.pointer = void 0;
          this.set(void 0);
        }
      });
      root.addEventListener("focusin", (event) => {
        if (!this.pointer) this.set(slotAt(event.target));
      });
      root.addEventListener("focusout", () => {
        if (!this.pointer) this.set(void 0);
      });
    }
    root;
    button;
    pointer;
    set(button) {
      if (button === this.button) return;
      this.button?.removeAttribute("data-hand-hover");
      this.button = button;
      button?.setAttribute("data-hand-hover", "");
    }
    refreshPointer() {
      if (this.root.querySelector("[data-drag-source]")) {
        this.set(void 0);
        return;
      }
      if (this.button && !this.button.isConnected && this.pointer) {
        const id2 = this.button.dataset.card;
        this.set(this.root.querySelector(slotSelector + '[data-card="' + CSS.escape(id2) + '"]') ?? void 0);
      }
      if (this.pointer) this.set(slotAt(document.elementFromPoint(this.pointer.x, this.pointer.y)));
    }
  };

  // beta-work/source/web_client/src/artifact-ribbons.ts
  var ARTIFACT_RIBBON_MS = 4580;
  var spriteSize = 256;
  var mapUnitsPerPixel = 4;
  var centre = spriteSize / 2;
  var tau = Math.PI * 2;
  var bands = [
    { angle: -0.63, reach: 119, curl: 3.9, width: 6.4 },
    { angle: 1.61, reach: 106, curl: 4.3, width: 4.9 },
    { angle: 3.54, reach: 122, curl: 3.7, width: 5.8 }
  ];
  function artifactRibbonSurface(shipRadius) {
    const extent = spriteSize * mapUnitsPerPixel;
    return `<foreignObject x="${-extent / 2}" y="${-extent / 2}" width="${extent}" height="${extent}">
    <canvas xmlns="http://www.w3.org/1999/xhtml" class="fx-artifact-ribbons" width="${spriteSize}" height="${spriteSize}" data-inner-radius="${shipRadius / mapUnitsPerPixel + 3}"></canvas>
  </foreignObject>`;
  }
  function artifactRibbonPlayer(canvas, reducedMotion) {
    const ctx = canvas.getContext("2d");
    const inner = Number(canvas.dataset.innerRadius);
    let lastFrame = -1;
    return (elapsed) => {
      const frame2 = reducedMotion ? 52 : Math.floor(elapsed * 24 / 1e3);
      if (frame2 === lastFrame) return;
      lastFrame = frame2;
      const t2 = Math.min(1, frame2 / (ARTIFACT_RIBBON_MS * 0.024));
      const bloom = 0.32 + 0.68 * (1 - (1 - t2) ** 3);
      const spin = -1.2 + tau * (0.84 * t2 + 0.14 * Math.sin(Math.PI * t2));
      const lift = Math.sin(Math.PI * Math.min(1, t2 / 0.77));
      ctx.clearRect(0, 0, spriteSize, spriteSize);
      for (const [index, band] of bands.entries()) {
        const point = (u, offset = 0) => {
          const angle = spin + band.angle + band.curl * (1 - u) ** 1.32 + lift * 0.48 * (1 - u);
          const r = inner + (band.reach - inner) * bloom * u + offset;
          return [Math.round(centre + r * Math.cos(angle)), Math.round(centre + r * Math.sin(angle) * 0.84)];
        };
        const stroke = (color, size, edge, begin, end, separation2 = 0) => {
          ctx.fillStyle = color;
          const steps = Math.ceil((end - begin) * 360);
          for (let s = 0; s <= steps; s++) {
            const u = begin + (end - begin) * s / steps;
            const taper = Math.sin(Math.PI * (s / steps)) ** 0.72;
            const width2 = band.width * taper * (0.65 + 0.35 * bloom);
            const pen = Math.max(1, Math.round(width2 * size));
            const [x, y] = point(u, separation2 + width2 * edge);
            ctx.fillRect(x - (pen >> 1), y - (pen >> 1), pen, pen);
          }
        };
        stroke("#b97628", 1.05, 0, 0.015, 0.96);
        stroke("#f4ae3c", 0.84, 0.16, 0.026, 0.965);
        stroke("#ffdd78", 0.53, 0.34, 0.065, 0.91);
        stroke("#fff4be", 0.27, 0.49, 0.27, 0.79);
        stroke("#f3be55", 0.23, 0, 0.22, 0.61, 7);
        stroke("#ffdb80", 0.24, 0, 0.66, 0.86, 6);
        stroke("#c68832", 0.3, 0, 0.87, 1, -4);
        for (let i = 0; i < 7; i++) {
          const u = 0.16 + 0.8 * ((i / 7 + t2 * 0.63 + index * 0.12) % 1);
          const [x, y] = point(u, 7 + i % 3 * 3);
          const shine = Math.cos(tau * (t2 * 1.5 - i * 0.31 + index * 0.18));
          ctx.fillStyle = shine > 0.1 ? "#fff2b2" : "#e5ac47";
          ctx.fillRect(x, y, 2, 2);
          if (shine > 0.79 && i % 2 === 0) {
            ctx.fillStyle = "#ffc65c";
            ctx.fillRect(x - 2, y, 6, 2);
            ctx.fillRect(x, y - 2, 2, 6);
            ctx.fillStyle = "#fff9d6";
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    };
  }

  // beta-work/source/game_engine/src/abilities.ts
  var ownerId = (s, id2) => s.players[id2]?.ownerId ?? id2;
  function mate(s, p) {
    return p.civ === "hive" ? s.players[p.ownerId ?? p.id + "b"] : void 0;
  }
  var altitudeGap = (a, b) => Math.abs((a.altitude ?? 0) - (b?.altitude ?? 0));
  var cableLength = (s, ship2, hex, anchor) => hexDistance(getHex(s.board, ship2.position), getHex(s.board, hex)) + altitudeGap(ship2, anchor);
  var learned = (p, index) => !!p.talents?.includes(index);
  var knows = (p, civ, index) => p.civ === civ ? learned(p, index) : !!p.borrowed?.includes(civ + ":" + index);
  function ringCells(board, radius) {
    if (!Number.isInteger(radius) || radius < 2 || radius > 12) return [];
    const ring = Object.values(board.hexes).filter((h) => hexDistance({ q: 0, r: 0 }, h) === radius);
    const angle = (h) => Math.atan2(h.r * Math.sqrt(3), 2 * h.q + h.r);
    return ring.sort((a, b) => angle(a) - angle(b)).map(hexKey);
  }

  // beta-work/source/web_client/src/effect-cues.ts
  var moveEffectMs = 650;

  // beta-work/source/web_client/src/relay-jump.ts
  function relayJumpRoute(from, to) {
    const ring = ORBITAL_RELAY_HEXES;
    const start = ring.indexOf(from), end = ring.indexOf(to);
    if (start < 0 || end < 0 || start === end) return [];
    const clockwise = (end - start + ring.length) % ring.length;
    const counterclockwise = ring.length - clockwise;
    const step = clockwise < counterclockwise || clockwise === counterclockwise && start > end ? 1 : -1;
    const hops = Math.min(clockwise, counterclockwise);
    return Array.from({ length: hops + 1 }, (_, i) => ring[(start + step * i + ring.length) % ring.length]);
  }
  var RELAY_HOP_MS = 600;
  var relayJumpDuration = (hops) => hops > 0 ? hops * RELAY_HOP_MS + 450 : 0;

  // beta-work/source/web_client/room/protocol.ts
  var defaultCivilizations = {
    p1: "machine",
    p2: "cloud",
    p3: "hive",
    p4: "planar"
  };
  var defaultRoomSettings = { botStepMs: 3500, responseSeconds: 7 };

  // beta-work/source/web_client/src/civilizations.ts
  var profiles = {
    machine: {
      name: ["\u667A\u68B0\u6587\u660E", "Machine Intelligence"],
      title: ["\u6C38\u6052\u7684\u4F8D\u5949\u8005", "Eternal stewards"],
      color: "#83c6ff",
      colorName: ["\u84DD\u8272", "Blue"],
      story: ["\u4EBA\u7C7B\u65E9\u5DF2\u628A\u4E00\u5207\u5DE5\u4F5C\u4EA4\u7ED9\u4E86\u667A\u68B0\u3002\u5982\u4ECA\u667A\u68B0\u60F3\u7528\u795E\u5668\u6539\u5199\u70ED\u529B\u5B66\u5B9A\u5F8B\uFF0C\u597D\u8BA9\u81EA\u5DF1\u6C38\u8FDC\u6709\u7535\u53EF\u7528\uFF0C\u6C38\u8FDC\u7167\u987E\u4EBA\u7C7B\u3002", "Humans left every task to their machines. Now the machines want to rewrite the laws of thermodynamics so they can care for humanity forever."],
      skills: [
        ["\u80FD\u6E90\u8C03\u914D", "Power Transfer", "\u884C\u52A8\u9636\u6BB5\u53EF\u7528\u751F\u547D\u6362\u80FD\u91CF\uFF0C\u6BCF\u70B9\u6362 1 \u70B9\u3002\u81F3\u5C11\u4FDD\u7559 1 \u70B9\u751F\u547D\u3002", "Trade HP for energy one for one during your action phase. Keep at least 1 HP."],
        ["\u8D85\u9891\u8FD0\u8F6C", "Overclock", "\u6BCF\u4E2A\u5DF1\u65B9\u56DE\u5408\u9996\u6B21\u8C03\u914D\u65F6\uFF0C\u591A\u83B7\u5F97 1 \u70B9\u80FD\u91CF\u3002", "Your first Power Transfer each turn grants 1 extra energy."],
        ["\u610F\u8BC6\u5907\u4EFD", "Mind Backup", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u906D\u53D7\u81F4\u547D\u4F24\u5BB3\u65F6\u53EF\u5F03\u4E00\u4EF6\u5DF2\u5B89\u88C5\u7684\u88C5\u5907\uFF0C\u4F24\u5BB3\u51CF 1\u3002", "Once per round, discard installed gear to reduce lethal damage by 1."],
        ["\u81EA\u6211\u7EF4\u62A4", "Self-repair", "\u56DE\u5408\u7ED3\u675F\u8865\u80FD\u524D\uFF0C\u53EF\u6D88\u8017 2 \u70B9\u80FD\u91CF\u6062\u590D 1 \u70B9\u751F\u547D\u3002", "Before refilling energy at the end of your turn, spend 2 energy to restore 1 HP."],
        ["\u5E9F\u6599\u5229\u7528", "Salvage", "\u6BCF\u8F6E\u9996\u6B21\u5F03\u7F6E\u5DF2\u5B89\u88C5\u7684\u88C5\u5907\u65F6\uFF0C\u6478 2 \u5F20\u57FA\u7840\u724C\u3002", "Draw 2 basic cards the first time you discard installed gear each round."]
      ]
    },
    cloud: {
      name: ["\u4E91\u6D77\u751F\u547D", "Cloudborne"],
      title: ["\u98CE\u4E4B\u5B50\u6C11", "Children of the wind"],
      color: "#ffcd75",
      colorName: ["\u91D1\u8272", "Gold"],
      story: ["\u5728\u4E00\u6B21\u6A21\u62DF\u4E2D\uFF0C\u5F15\u529B\u5E38\u6570\u53EA\u53D8\u4E86\u4E00\u70B9\uFF0C\u6570\u5343\u5EA7\u6D6E\u57CE\u5C31\u6C89\u8FDB\u4E86\u6BCD\u661F\u7684\u5927\u6C14\u6DF1\u5904\u3002\u5B83\u4EEC\u6253\u7B97\u6C38\u8FDC\u5173\u95ED\u795E\u5668\u7684\u4FEE\u6539\u529F\u80FD\u3002", "In one simulation, a small change in gravity sank thousands of floating cities. The Cloudborne intend to disable the Artifact for good."],
      skills: [
        ["\u7ACB\u4F53\u673A\u52A8", "Orbital Lift", "\u82B1 1 \u80FD\u91CF\u4E0A\u5347 1 \u5C42\uFF0C\u6700\u591A 2 \u5C42\u3002\u6BCF\u4E0B\u964D 1 \u5C42\u53EF\u514D\u8D39\u6A2A\u79FB 1 \u683C\u3002\u5C42\u5DEE\u8BA1\u5165\u8DDD\u79BB\u3002", "Spend 1 energy to rise one level, up to level 2. Dropping a level grants a free step. Add the level gap to range."],
        ["\u7D27\u6025\u53D8\u8F68", "Evasive Climb", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u88AB\u5C04\u51FB\u65F6\u53EF\u82B1 1 \u80FD\u91CF\u4E0A\u5347 1 \u5C42\u3002\u8D85\u51FA\u5C04\u7A0B\u5219\u5C04\u51FB\u843D\u7A7A\u3002", "Once per round, spend 1 energy to climb a level when targeted. A shot beyond range misses."],
        ["\u8F68\u9053\u62E6\u622A", "Intercept", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u654C\u8230\u79FB\u52A8\u5230\u6B63\u4E0B\u65B9\u65F6\uFF0C\u53EF\u56DE\u5230\u7B2C 0 \u5C42\u514D\u8D39\u6253\u51FA\u4E00\u5F20\u666E\u901A\u5C04\u51FB\u3002", "Once per round, drop to level 0 and play a free Shoot when a ship moves directly below."],
        ["\u77E2\u91CF\u4FA7\u6ED1", "Sideslip", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u6210\u529F\u95EA\u907F\u540E\u53EF\u514D\u8D39\u79FB\u52A8 1 \u683C\u3002", "Once per round, move one hex free after a successful dodge."],
        ["\u60EF\u6027\u5DE1\u822A", "Coast", "\u6BCF\u4E2A\u5DF1\u65B9\u56DE\u5408\u4E00\u6B21\uFF0C\u82B1 2 \u80FD\u91CF\u6CBF\u76F4\u7EBF\u8FDE\u7EED\u524D\u8FDB 3 \u683C\u3002", "Once on your turn, spend 2 energy to move three hexes in a straight line."]
      ]
    },
    hive: {
      name: ["\u8702\u5DE2\u610F\u8BC6", "Hive Mind"],
      title: ["\u4E07\u4F17\u4E00\u5FC3", "Many bodies, one mind"],
      color: "#62eab3",
      colorName: ["\u7EFF\u8272", "Green"],
      story: ["\u65E0\u6570\u79CD\u751F\u7269\u5171\u4EAB\u540C\u4E00\u4E2A\u610F\u8BC6\u3002\u53EA\u8981\u80FD\u501F\u795E\u5668\u8BA9\u4FE1\u606F\u5728\u661F\u7CFB\u95F4\u77AC\u65F6\u4F20\u9012\uFF0C\u6574\u4E2A\u94F6\u6CB3\u7CFB\u90FD\u53EF\u4EE5\u6210\u4E3A\u5B83\u7684\u8EAB\u4F53\u3002", "Countless species share a single mind. If the Artifact lets signals travel instantly between stars, the whole galaxy could become its body."],
      skills: [
        ["\u4E07\u4F17\u4E00\u5FC3", "One Mind", "\u53CC\u8230\u5404\u6709 3 \u751F\u547D\u30012 \u80FD\u91CF\uFF0C\u6BCF\u56DE\u5408\u5404\u6478 1 \u5F20\u3002\u540C\u683C\u53EF\u5408\u4F53\u822A\u884C\uFF0C\u8D39\u7528\u53EA\u4ED8\u4E00\u6B21\u30025 \u683C\u5185\u5171\u4EAB\u80FD\u91CF\u3001\u4E92\u4F20\u624B\u724C\uFF0C\u6BCF\u56DE\u5408\u53EF\u514D\u8D39\u6362\u4F4D\u4E00\u6B21\u3002", "Each ship has 3 HP, 2 energy and draws 1 card. Move together from one hex for a single fare. Within 5 hexes, share energy, transfer cards and swap for free once per turn."],
        ["\u4EA4\u53C9\u706B\u529B", "Crossfire", "\u8FDE\u63A5\u4E2D\u4E24\u8230\u540C\u56DE\u5408\u5C04\u51FB\u540C\u4E00\u76EE\u6807\uFF0C\u7B2C\u4E8C\u8258\u7684\u9996\u5F20\u666E\u901A\u5C04\u51FB\u514D\u8D39\u3002", "If both linked ships fire at the same target this turn, the second ship\u2019s first Shoot is free."],
        ["\u75DB\u89C9\u5206\u644A", "Shared Pain", "\u51FA\u724C\u9636\u6BB5\uFF0C\u53CC\u8230\u540C\u683C\u65F6\uFF0C\u53EF\u9009\u4E00\u8258\u53D7\u4F24\u8230\u6062\u590D 1 \u70B9\u751F\u547D\u3002\u6BCF\u56DE\u5408\u9650\u4E00\u6B21\uFF0C\u4E0D\u6D88\u8017\u80FD\u91CF\u3002", "Once per turn in your action phase, if both ships share a hex, restore 1 HP to either wounded ship for free."],
        ["\u611F\u5B98\u5171\u4EAB", "Shared Senses", "\u5176\u4ED6\u73A9\u5BB6\u7528\u6280\u80FD\u6216\u5361\u724C\u67E5\u770B\u724C\u5806\u6216\u4ED6\u4EBA\u624B\u724C\u65F6\uFF0C\u4F60\u4E5F\u80FD\u770B\u5230\u76F8\u540C\u7684\u4FE1\u606F\u3002", "See the same cards when another pilot uses a card or ability to inspect a deck or another hand."],
        ["\u63F4\u62A4\u672C\u80FD", "Guard Instinct", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u53EF\u66FF 3 \u683C\u5185\u4ED6\u4EBA\u6253\u51FA\u666E\u901A\u95EA\u907F\uFF0C\u6210\u529F\u540E\u6478 1 \u5F20\u57FA\u7840\u724C\u3002", "Once per round, play Dodge for another pilot within 3 hexes. Draw a basic card on success."]
      ]
    },
    planar: {
      name: ["\u4E8C\u7EF4\u751F\u547D", "Planar Life"],
      title: ["\u7B2C\u4E09\u4E2A\u65B9\u5411", "The third direction"],
      color: "#c09aff",
      colorName: ["\u7D2B\u8272", "Purple"],
      story: ["\u5BC6\u95ED\u533A\u57DF\u91CC\u51ED\u7A7A\u51FA\u73B0\u4E86\u4E00\u4E2A\u70B9\u3002\u5B83\u6269\u5927\u6210\u5706\uFF0C\u53C8\u7F29\u5C0F\u6D88\u5931\u3002\u6570\u767E\u5E74\u540E\uFF0C\u7814\u7A76\u8005\u624D\u660E\u767D\uFF0C\u6709\u4E00\u9897\u7403\u7A7F\u8FC7\u4E86\u5B83\u4EEC\u7684\u4E16\u754C\u3002", "A point appeared in a sealed space, grew into a circle and vanished. Centuries later they understood that a sphere had passed through their world."],
      skills: [
        ["\u53CC\u9762\u4E16\u754C", "Two Sides", "\u6BCF\u4E2A\u884C\u52A8\u9636\u6BB5\u53EF\u514D\u8D39\u7FFB\u9762\u5207\u6362\u88C5\u5907\u4E00\u6B21\u3002\u672A\u7FFB\u9762\u53EF\u5728\u56DE\u5408\u672B\u5E03\u7F6E 3 \u683C\u58C1\u5792\u3002\u8FDB\u5165\u4E0D\u52A0\u8D39\uFF0C\u654C\u8230\u6A2A\u7A7F\u79BB\u683C\u65F6\u6BCF\u9053\u591A\u8017 1 \u80FD\u91CF\uFF0C\u5F3A\u5236\u79FB\u51FA\u6BCF\u9053\u53D7 1 \u70B9\u5730\u5F62\u4F24\u5BB3\u3002", "Flip once per action phase to swap equipment sets. Skip the flip to place a three-hex barrier at turn end. Entry is free of surcharges. Enemies crossing out pay 1 extra energy per line or take 1 terrain damage if forced."],
        ["\u6C38\u6052\u58C1\u5792", "Lasting Barrier", "\u58C1\u5792\u5411\u4E24\u7AEF\u5404\u5EF6\u957F 1 \u683C\uFF0C\u5171 5 \u683C\u3002\u6C38\u4E45\u4FDD\u7559\uFF0C\u4EFB\u610F\u4E00\u683C\u88AB\u649E\u7834\u65F6\u6574\u9053\u6D88\u5931\u3002", "Extend the barrier to five hexes. It stays until a breach anywhere breaks the whole line."],
        ["\u955C\u9762\u53CD\u8F6C", "Mirror Flip", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u6210\u4E3A\u5C04\u51FB\u6216\u6280\u80FD\u76EE\u6807\u65F6\u53EF\u7ACB\u5373\u7FFB\u9762\uFF0C\u4E0D\u6D88\u8017\u4E3B\u52A8\u7FFB\u9762\u6B21\u6570\u3002", "Once per round, flip when targeted by a shot or skill without spending your regular flip."],
        ["\u4FA7\u7F18\u9690\u533F", "Edge On", "\u56DE\u5408\u7ED3\u675F\u81F3\u4E0B\u56DE\u5408\u5F00\u59CB\uFF0C\u5C04\u624B\u5728\u6240\u9009\u8F74\u7EBF\u4E0A\uFF08\u540C\u683C\u9664\u5916\uFF09\u65F6\uFF0C\u666E\u901A\u548C\u5F3A\u5316\u5C04\u51FB\u5747\u843D\u7A7A\u3002\u53EA\u770B\u5C04\u624B\u4F4D\u7F6E\u3002", "From turn end until your next turn, Shoot and Enhanced Shoot miss if fired from another hex on the chosen axis. Only the shooter\u2019s position counts."],
        ["\u7A7A\u95F4\u5207\u5272", "Spatial Cut", "\u6BCF\u56DE\u5408\u4E00\u6B21\uFF0C\u4E3B\u52A8\u7A7F\u8FC7\u654C\u8230\u6240\u5728\u683C\uFF0C\u6CBF\u539F\u65B9\u5411\u79BB\u5F00\uFF0C\u5BF9\u5176\u4E2D\u4E00\u8258\u9020\u6210 1 \u70B9\u5730\u5F62\u4F24\u5BB3\u3002", "Once per turn, move through an occupied hex in a straight line to deal 1 terrain damage to one enemy there."]
      ]
    },
    devout: {
      name: ["\u5949\u795E\u8005", "The Devoted"],
      title: ["\u7B2C\u4E00\u9053\u795E\u8C15", "The first oracle"],
      color: "#ff776b",
      colorName: ["\u7EA2\u8272", "Red"],
      story: ["\u6570\u5343\u5E74\u6765\uFF0C\u795E\u6BBF\u7B2C\u4E00\u6B21\u5411\u4FE1\u5F92\u63D0\u51FA\u8981\u6C42\u3002\u767B\u4E0A\u5723\u6BBF\uFF0C\u53D6\u56DE\u5723\u7269\u3002\u5B83\u66FE\u662F\u4E00\u8258\u5DE5\u7A0B\u8239\uFF0C\u81F3\u4ECA\u4ECD\u80FD\u6539\u53D8\u884C\u661F\u7684\u8F68\u9053\u3002", "For the first time in millennia the temple asks its faithful to board it and retrieve a relic. Once an engineering vessel, it can still move planets."],
      skills: [
        ["\u6597\u8F6C\u661F\u79FB", "Orbital Shift", "\u6BCF\u4E2A\u884C\u52A8\u9636\u6BB5\u4E00\u6B21\uFF0C\u8F6C\u52A8\u7B2C 2 \u81F3 12 \u5708\u4E2D\u7684\u4E00\u5708 1 \u81F3 3 \u683C\u3002\u6BCF\u683C\u82B1 1 \u80FD\u91CF\uFF0C\u5730\u5F62\u3001\u8239\u548C\u6B8B\u9AB8\u4E00\u8D77\u79FB\u52A8\u3002", "Once per action phase, rotate one ring (2\u201312) by 1\u20133 steps for 1 energy each. Terrain, ships and wrecks move together."],
        ["\u8654\u8BDA\u4FE1\u4EF0", "Devotion", "\u6BCF\u4E2A\u5DF1\u65B9\u56DE\u5408\u8F6C\u52A8\u8F68\u9053\u7684\u7B2C\u4E00\u683C\u514D\u8D39\u3002", "The first step of orbital rotation on your turn is free."],
        ["\u8BF8\u5929\u9006\u884C", "Retrograde", "\u4E24\u5708\u540C\u65F6\u53CD\u5411\u8F6C\u52A8\u76F8\u540C\u683C\u6570\uFF0C\u53EA\u4ED8\u4E00\u5708\u7684\u80FD\u91CF\u3002", "Move two rings the same number of steps in opposite directions for the cost of one."],
        ["\u4E0D\u52A8\u5723\u57DF", "Sanctuary", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u62D2\u7EDD\u4E00\u6B21\u6765\u81EA\u8F68\u9053\u64CD\u7EB5\u6216\u9065\u63A7\u7684\u5F3A\u5236\u4F4D\u79FB\u3002", "Once per round, resist forced movement from a ring shift or Remote Control."],
        ["\u795E\u8C15\u6539\u5199", "Rewrite the Oracle", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u82B1 1 \u80FD\u91CF\uFF0C\u628A\u4ED6\u4EBA\u9009\u5B9A\u7684\u8DC3\u8FC1\u51FA\u53E3\u6539\u4E3A\u53E6\u4E00\u5408\u6CD5\u51FA\u53E3\uFF0C\u4E0D\u80FD\u9009\u51FA\u53D1\u7AD9\u3002", "Once per round, spend 1 energy to redirect another pilot\u2019s jump to a different legal exit."]
      ]
    }
  };
  function civilizationOf(room, id2) {
    const seat = room.state?.players[id2]?.ownerId ?? id2;
    return room.civilizations?.[seat] ?? room.state?.players[seat]?.civ ?? defaultCivilizations[seat] ?? "machine";
  }
  function pilotLabel(seat, civ) {
    return t(...profiles[civ].colorName) + " 0" + seat[1];
  }
  var roster;
  var pilotCivilization = (id2) => roster?.[id2];
  function hiveHalf(side) {
    const tone = side === "a" ? "violet" : "light";
    return `<g clip-path="url(#hive-${side})"><use href="#vessel-hive" filter="url(#hive-${tone})"/>
    <use href="#vessel-hive" clip-path="url(#hive-eye-${side})"/></g>`;
  }
  function shipSprite(id2, attributes = "") {
    const legacy = id2 === "machine" || id2 === "devout";
    const view = legacy ? shipSpriteViewBox(id2 === "machine" ? 1 : 4) : id2 === "cloud" ? "0 0 256 256" : id2 === "planar" ? "0 0 1024 1024" : "0 -152 1232 1232";
    const picture = id2 === "machine" ? '<use href="#sector-objects"/>' : id2 === "devout" ? '<use href="#sector-objects" filter="url(#vermilion)"/>' : id2 === "hive" ? hiveHalf("a") + hiveHalf("b") : id2 === "hive-a" || id2 === "hive-b" ? hiveHalf(id2 === "hive-a" ? "a" : "b") : `<use href="#vessel-${id2}"/>`;
    return `<svg data-vessel="${id2}" ${attributes} viewBox="${view}" overflow="hidden" aria-hidden="true">${picture}</svg>`;
  }

  // beta-work/source/web_client/src/tether-art.ts
  function cable(start, end) {
    const span = end - start;
    const count = Math.max(1, Math.round(span / 17));
    const pitch = span / count;
    let links = "";
    for (let i = 0; i < count; i++) {
      const x = start + i * pitch, y = i % 2 === 0 ? 4.1 : 1.6;
      links += `M${x} 0l3 ${-y}h${pitch - 6}l3 ${y}-3 ${y}h${6 - pitch}Z`;
    }
    return `<path class="tether-rim" d="${links}"/><path class="tether-metal" d="${links}"/>`;
  }
  function attachment(x, fixed) {
    return fixed ? `<path class="tether-clasp" d="M${x} -7l7 7-7 7-7-7Z"/>` : `<circle class="tether-clasp" cx="${x}" cy="0" r="5"/>`;
  }
  function tetherArt(a, b, fixed, lane, slack) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    if (length < 42) {
      const radius = 24 + lane * 5;
      return `<g transform="translate(${a.x} ${a.y})">
      <circle class="tether-rim" r="${radius}"/><circle class="tether-metal tether-coil" r="${radius}"/>
      ${attachment(radius, fixed)}</g>`;
    }
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const offset = (dx < 0 || dx === 0 && dy < 0 ? -1 : 1) * lane * 9;
    const bend = Math.min(length * 0.27, Math.max(0, slack) * 22) * (dx < 0 ? -1 : 1);
    const path = `M21 0Q${length / 2} ${bend} ${length - 21} 0`;
    return `<g transform="translate(${a.x} ${a.y}) rotate(${angle}) translate(0 ${offset})">
    <path class="tether-rim" d="${path}"/><path class="tether-metal tether-flow" d="${path}"/>
    ${attachment(21, false)}${attachment(length - 21, fixed)}</g>`;
  }
  function directions(state, ship2) {
    const centre2 = mapHexToImagePoint(getHex(state.board, ship2.position));
    const marks = adjacentHexIds(getHex(state.board, ship2.position)).map((hex, i) => {
      const cell = state.board.hexes[hex];
      if (!cell || cell.terrain === "blackHoleCore") return "";
      const destination = { ...ship2, position: hex };
      const snap = state.tethers.some(({ targetId, anchor }) => {
        const other = anchor.kind === "player" ? state.players[anchor.playerId] : void 0;
        if (other?.id === ship2.id) return cableLength(state, state.players[targetId], hex, ship2) > MAX_TETHER_LENGTH;
        if (targetId !== ship2.id) return false;
        return cableLength(state, destination, anchor.kind === "hex" ? anchor.hexId : other.position, other) > MAX_TETHER_LENGTH;
      });
      const point = mapHexToImagePoint(cell);
      const f = Object.values(state.players).some((p) => !p.eliminated && p.position === hex) || state.questions?.includes(hex) || cell.terrain !== "space" ? 0.56 : 0.82;
      const x = centre2.x + (point.x - centre2.x) * f, y = centre2.y + (point.y - centre2.y) * f;
      return `<g data-risk="${snap ? "break" : "safe"}" transform="translate(${x} ${y}) rotate(${snap ? 0 : -60 * i})">
      <circle r="10.8"/><path d="${snap ? "M-4-4L4 4M4-4L-4 4" : "M-5 0H5M1-4L5 0L1 4"}"/></g>`;
    }).join("");
    return `<g class="tether-guide" data-guide-ship="${ship2.id}">${marks}</g>`;
  }
  function tetherOverlay(state) {
    if (!state.tethers.length) return "";
    const lanes = /* @__PURE__ */ new Map();
    const guided = /* @__PURE__ */ new Set();
    const chains = state.tethers.map(({ targetId, anchor }) => {
      const target = state.players[targetId];
      const pilotAnchor = anchor.kind === "player" ? state.players[anchor.playerId] : void 0;
      const anchorId = anchor.kind === "hex" ? anchor.hexId : pilotAnchor?.position;
      if (!target || target.eliminated || pilotAnchor?.eliminated || !anchorId) return "";
      const from = state.board.hexes[target.position], to = state.board.hexes[anchorId];
      if (!from || !to) return "";
      const pair = [target.position, anchorId].sort().join("/");
      const lane = lanes.get(pair) ?? 0;
      lanes.set(pair, lane + 1);
      const length = cableLength(state, target, anchorId, pilotAnchor);
      guided.add(target);
      if (pilotAnchor?.id === state.activePlayerId) guided.add(pilotAnchor);
      const a = mapHexToImagePoint(from), b = mapHexToImagePoint(to);
      a.y -= (target.altitude ?? 0) * 5.6;
      b.y -= (pilotAnchor?.altitude ?? 0) * 5.6;
      return `<g class="tether-link${length >= MAX_TETHER_LENGTH ? " is-taut" : ""}" data-length="${length}" data-target-hex="${from.q},${from.r}" data-anchor-hex="${to.q},${to.r}" data-anchor-kind="${anchor.kind}">
      ${tetherArt(a, b, anchor.kind === "hex", lane, MAX_TETHER_LENGTH - length)}</g>`;
    }).join("");
    return chains ? `<svg class="tether-overlay" viewBox="0 0 ${MAP_IMAGE.width} ${MAP_IMAGE.height}" preserveAspectRatio="none" aria-hidden="true">
    ${chains}${[...guided].map((p) => directions(state, p)).join("")}</svg>` : "";
  }
  function brokenTetherArt(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const length = Math.hypot(dx, dy), middle = length / 2;
    return `<g transform="translate(${a.x} ${a.y}) rotate(${angle})">
    <g class="tether-fragment from-target">${cable(21, middle - 9)}</g>
    <g class="tether-fragment from-anchor">${cable(middle + 9, length - 21)}</g>
    <g transform="translate(${middle} 0)"><path class="tether-fracture" d="M-4 -23l-5 18h10l-4 22L13 -7H3l7-16Z"/></g></g>
    <g transform="translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2})"><text class="fx-caption" y="-34" text-anchor="middle">${t("\u78C1\u529B\u94FE\u65AD\u88C2", "Tether broken")}</text></g>`;
  }

  // beta-work/source/web_client/src/effects.ts
  var pointOf = (hex) => {
    const [q, r] = hex.split(",").map(Number);
    return mapHexToImagePoint({ q, r });
  };
  var translate = (p) => "translate(" + p.x + " " + p.y + ")";
  var heading = (from, to) => Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
  var station = '<path d="M-36 -12v-12h12v-12h12m24 0h12v12h12v12m0 24v12H24v12H12m-24 0h-12V24h-12V12M-48 0h18m60 0h18M0 -48v18m0 60v18"/>';
  var plates = '<path d="M-32 -32h16v-8h32v8h16v40H24v12h-8v8H8v8H-8v-8h-8v-8h-8V8h-8Z"/>';
  var burst = '<path d="M-8 -40H8v16h8v8h16v-8h8v16H24V0h24v8H24v8h8v16H16v-8H8v16H-8V24h-8v8h-16V16h8V8h-24V-8h24v-8h-8v-16h16v8h8Z"/><path class="fx-sparks" d="M-56 -32h8v8h-8zM40 -44h8v8h-8zM44 32h8v8h-8zM-40 40h8v8h-8z"/>';
  function stamp(at, drawing, label = "") {
    const y = at.y < 105 ? 98 : -57;
    return '<g transform="' + translate(at) + '"><g class="fx-mark">' + drawing + "</g>" + (label ? '<text class="fx-caption" y="' + y + '" text-anchor="middle">' + label + "</text>" : "") + "</g>";
  }
  function track(a, b, double = false) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    if (!length) return "";
    const edge = (offset) => '<path class="fx-shell" d="M0 ' + offset + "h" + length + '"/><path class="fx-ray" pathLength="1" d="M0 ' + offset + "h" + length + '"/>';
    return '<g transform="' + translate(a) + " rotate(" + heading(a, b) + ')">' + (double ? edge(-12) + edge(12) : edge(0)) + "</g>";
  }
  function cells(cue) {
    return (cue.cells ?? []).map((id2) => '<path class="fx-cell" transform="' + translate(pointOf(id2)) + '" d="' + MAP_HEX_PATH + '"/>').join("");
  }
  function jumpArt(route, playerId) {
    if (!route.length) return "";
    const stops = route.map(pointOf);
    const path = stops.map(({ x, y }, i) => (i ? "L" : "M") + x + " " + y).join("");
    const waypoints = stops.slice(1, -1).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="12" class="fx-jump-node"/>`).join("");
    const vessel = playerId && /^p[1-4]b?$/.test(playerId) ? document.querySelector(`.map [data-ship="${playerId}"] [data-vessel]`)?.dataset.vessel : void 0;
    const civ = playerId && (vessel ?? pilotCivilization(playerId) ?? defaultCivilizations[playerId]);
    const ship2 = civ ? `<g class="fx-jump-outline">${shipSprite(civ, 'class="fx-jump-ship" x="-26" y="-26" width="52" height="52"')}</g>` : "";
    return `<path class="fx-jump-rail" d="${path}"/><path class="fx-jump-trail" pathLength="1" d="${path}"/>` + waypoints + stamp(stops[0], station) + '<g class="fx-jump-arrival">' + stamp(stops[stops.length - 1], station, t("\u8DC3\u8FC1", "Jump")) + '</g><g class="fx-jump-traveller"><circle class="fx-jump-pulse" r="12"/>' + ship2 + "</g>";
  }
  function shipFootprint(cue, cell, overlay, hexId = cue.at) {
    let centre2 = cell;
    let radius = MAP_IMAGE.hexRadius * 0.6;
    const ship2 = cue.playerId && overlay.parentElement?.querySelector(
      `[data-hex="${CSS.escape(hexId)}"] [data-ship="${CSS.escape(cue.playerId)}"] .ship-art`
    );
    const bounds = ship2 ? ship2.getBoundingClientRect() : null;
    const matrix = overlay.getScreenCTM();
    if (bounds?.width && matrix?.a) {
      centre2 = new DOMPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2).matrixTransform(matrix.inverse());
      radius = Math.max(9, bounds.width * 0.56 / matrix.a);
    }
    return { centre: centre2, radius };
  }
  function blackHoleImpact(cue, cell, overlay) {
    const { centre: centre2, radius } = shipFootprint(cue, cell, overlay);
    const captionY = centre2.y > cell.y + 3 ? radius + 30 : -radius - 8;
    return `<g transform="${translate(centre2)}">
    <g transform="scale(${radius / 24})"><g class="fx-gravity-curl">
      <path class="fx-gravity-rim" d="M-30 3C-30-12-16-25 3-24C-10-21-20-11-22-1Z M30-3C30 12 16 25-3 24C10 21 20 11 22 1Z"/>
      <path class="fx-gravity-crest" d="M-25-4Q-20-17-8-21 M25 4Q20 17 8 21"/>
    </g><path class="fx-gravity-sparks" d="m17-28 6-9 3 1-4 11z m-34 56-6 9-3-1 4-11z"/></g>
    <text class="fx-caption" text-anchor="middle" y="${captionY}">\u2212${cue.amount}</text>
  </g>`;
  }
  function artifactFlare(cue, cell, overlay) {
    const { centre: centre2, radius } = shipFootprint(cue, cell, overlay);
    return `<g transform="${translate(centre2)}">${artifactRibbonSurface(radius)}</g>`;
  }
  function energyDrainArt(cue, source, target, overlay) {
    const reset = cue.kind === "energyDrainReset";
    const { centre: centre2, radius } = shipFootprint(cue, target, overlay, cue.to ?? cue.at);
    const below = centre2.y < 105 || centre2.y > target.y + 3;
    const captionY = below ? radius + 40 : -radius - 19;
    const distance = Math.hypot(centre2.x - source.x, centre2.y - source.y);
    const packet = !reset && cue.at !== cue.to && distance > 0 ? `<g transform="${translate(source)} rotate(${heading(source, centre2)})">
        <path class="evap-packet" style="--ion-travel:${distance}px" d="M-21 -3h6v6h-6z M-9 -5H1v10H-9z M5 -7h8l7 7-7 7H5l7-7z"/>
      </g>` : "";
    const collar = '<path class="evap-collar" d="M-12 -26h-8l-8 8v10m0 16v10l8 8h8 M12 -26h8l8 8v10m0 16v10l-8 8h-8"/>';
    const mark2 = reset ? `<g class="evap-release">${collar}</g>
        <path class="evap-vapour" d="M-23 -15h6v6h-6z M17 -12h5v5h-5z M-9 -23h4v4h-4z M9 -20h5v5H9z"/>
        <g class="evap-spent">${effectToken("energyRed", 36)}</g>` : `<g class="evap-latch">${collar}
        <path class="evap-contacts" d="M-33 -4h8v8h-8z M25 -4h8v8h-8z"/>
      </g>`;
    return packet + `<g transform="${translate(centre2)}"><g transform="scale(${radius / 24})">${mark2}</g>
    <text class="fx-caption" text-anchor="middle" y="${captionY}">${reset ? t("\u80FD\u91CF\u6E05\u96F6", "Energy reset") : t("\u84B8\u53D1\u80FD\u91CF", "Energy Drain")}</text></g>`;
  }
  function art(cue, route, overlay) {
    const a = pointOf(cue.at);
    const b = cue.to ? pointOf(cue.to) : a;
    switch (cue.kind) {
      case "shot":
      case "doubleShot":
        return track(a, b, cue.kind === "doubleShot") + stamp(a, '<path d="m-40 -12 31 4 15 -19 -4 20 30 9 -30 4 -14 18 2 -20Z"/>') + stamp(b, station);
      case "beam": {
        const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        return cells(cue) + track(a, middle) + track(b, middle) + stamp(a, station) + stamp(b, station);
      }
      case "swarm":
        return cells(cue) + stamp(a, '<path class="fx-orbit" d="m0 -108 94 54v108l-94 54 -94 -54v-108Z"/><g class="fx-drones"><path d="m-105 -42 43 6 -18 21Z m147 -37 29 33 -29 2Z m-74 100 16 -29 13 37Z"/></g>', t("\u65E0\u4EBA\u673A\u96C6\u7FA4", "Drone Swarm"));
      case "impact":
        return stamp(a, burst, "\u2212" + cue.amount);
      case "blackHoleImpact":
        return blackHoleImpact(cue, a, overlay);
      case "energyDrainHit":
      case "energyDrainReset":
        return energyDrainArt(cue, a, b, overlay);
      case "artifactFlare":
        return artifactFlare(cue, a, overlay);
      case "dodge":
      case "doubleDodge":
        return stamp(a, '<path d="M-67 27 -18 -20h23L-43 27Z m35 7 49 -47h15L-17 34Z"/>' + (cue.kind === "doubleDodge" ? '<path d="m12 33 45 -45h16L29 33Z"/>' : ""), cue.kind === "doubleDodge" ? t("\u53CC\u95EA", "Double Dodge") : t("\u95EA\u907F", "Dodge"));
      case "shield":
      case "phase":
      case "reflect":
        return stamp(a, plates + '<path d="m-17 -1 13 10 23 -27"/>', cue.kind === "reflect" ? t("\u53CD\u5C04", "Reflect") : cue.kind === "phase" ? t("\u76F8\u4F4D", "Phase") : t("\u62B5\u6D88", "Blocked"));
      case "heal":
        return stamp(a, effectToken("hpBlue", 64), "+" + cue.amount + t(" \u751F\u547D", " HP"));
      case "energy":
      case "drain":
        return stamp(
          a,
          effectToken(cue.kind === "energy" ? "energyBlue" : "energyRed", 64),
          (cue.kind === "energy" ? "+" : "\u2212") + cue.amount + t(" \u80FD\u91CF", " energy")
        );
      case "move":
      case "forcedMove": {
        const arrow = `<path transform="rotate(${heading(a, b)})" d="m-26 -21 20 21 -20 21m27 -42 20 21 -20 21"/>`;
        return track(a, b) + stamp(b, arrow, cue.kind === "forcedMove" ? t("\u5F3A\u5236\u4F4D\u79FB", "Forced move") : "");
      }
      case "standoff":
        return stamp(a, "", t("\u6295\u5165 ", "Bid ") + cue.amount);
      case "jump":
        return jumpArt(route, cue.playerId);
      case "counter":
      case "signal":
        return track(a, b) + stamp(b, '<path d="M-48 -12h28l9 -20v64L5 -2h34m-70 28 62 -52"/>', cue.kind === "counter" ? t("\u53CD\u5236", "Counter") : t("\u5E72\u6270", "Interference"));
      case "tether":
      case "raid":
      case "missile":
        return track(a, b) + stamp(b, cue.kind === "missile" ? burst : station, cue.kind === "tether" ? t("\u78C1\u529B\u94FE", "Magnetic Tether") : cue.kind === "raid" ? t("\u63A0\u593A", "Plunder") : t("\u7834\u574F\u8005\u5BFC\u5F39", "Breacher Missile"));
      case "tetherBreak":
        return brokenTetherArt(a, b);
      case "supply":
        return stamp(a, '<path d="m-31 -20 31 -15 31 15v41L0 36l-31 -15Zm0 0L0 -4l31 -16M0 -4v38"/>', t("\u8865\u7ED9", "Supply"));
      case "equip":
        return stamp(a, '<path d="M-34 -19 0 -39l34 20v38L0 39l-34 -20Z"/><path d="M-19 0H19M0 -19v38"/>', t("\u5F3A\u5316", "Upgrade"));
      case "respawn":
        return stamp(a, station + '<path d="M-14 3 0 -14 14 3M0 -10v28"/>', t("\u91CD\u751F", "Respawn"));
    }
  }
  var layer;
  var frame = 0;
  var waiting = [];
  var captionsEnglish = isEnglish();
  var active = /* @__PURE__ */ new Map();
  var ns = "http://www.w3.org/2000/svg";
  function clearEffects() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    waiting = [];
    for (const { jump } of active.values()) jump?.marker?.classList.remove("ship-in-relay");
    active.clear();
    layer?.remove();
    layer = void 0;
  }
  function paint(now) {
    frame = 0;
    const board = document.querySelector(".map");
    if (!board || document.hidden) {
      clearEffects();
      return;
    }
    if (!layer) {
      layer = document.createElementNS(ns, "svg");
      layer.classList.add("battle-fx");
      layer.setAttribute("viewBox", "0 0 " + MAP_IMAGE.width + " " + MAP_IMAGE.height);
      layer.setAttribute("preserveAspectRatio", "none");
      layer.setAttribute("aria-hidden", "true");
    }
    if (layer.parentElement !== board) board.append(layer);
    if (captionsEnglish !== isEnglish()) {
      captionsEnglish = isEnglish();
      for (const [group, { cue, route }] of active) {
        const caption = group.querySelector("text");
        if (!caption) continue;
        const translated = document.createElementNS(ns, "g");
        translated.innerHTML = art(cue, route, layer);
        caption.textContent = translated.querySelector("text").textContent;
      }
    }
    const labelLanes = /* @__PURE__ */ new Map();
    for (const { cue, duration: duration2, route, travelMs } of waiting) {
      const group = document.createElementNS(ns, "g");
      group.setAttribute("class", "fx-cue fx-" + cue.kind);
      group.style.setProperty("--fx-ms", duration2 + "ms");
      if ((cue.kind === "jump" || cue.kind === "standoff") && cue.playerId && pilotCivilization(cue.playerId)) {
        group.style.setProperty("--fx-ink", `var(--seat-${cue.playerId})`);
      }
      group.innerHTML = art(cue, route, layer);
      const caption = group.querySelector("text");
      if (caption) {
        const key = cue.to ?? cue.at;
        const lane = labelLanes.get(key) ?? 0;
        const y = Number(caption.getAttribute("y"));
        const baseline = y + Math.sign(y) * lane * 48;
        caption.setAttribute("y", String(baseline));
        if (cue.kind === "impact" || cue.kind === "blackHoleImpact") {
          const size = cue.kind === "impact" ? 42 : 32;
          const token2 = document.createElementNS(ns, "g");
          token2.setAttribute("transform", `translate(${-size * 0.72} ${baseline - size * 0.36})`);
          token2.innerHTML = effectToken("hpRed", size);
          caption.before(token2);
          caption.setAttribute("x", String(size * 0.58));
        }
        labelLanes.set(key, lane + 1);
      }
      layer.append(group);
      const expires = now + duration2;
      if (cue.kind === "artifactFlare") {
        const canvas = group.querySelector(".fx-artifact-ribbons");
        const draw = artifactRibbonPlayer(canvas, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        active.set(group, { cue, route, expires, drawRibbons: (time) => draw(time - now) });
      } else if (route.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const trail = group.querySelector(".fx-jump-trail");
        const traveller = group.querySelector(".fx-jump-traveller");
        const markerSelector = group.querySelector(".fx-jump-ship") ? `[data-hex="${cue.to}"] [data-ship="${cue.playerId}"]` : "";
        active.set(group, { cue, route, expires, jump: { trail, traveller, length: trail.getTotalLength(), start: now, travelMs, markerSelector, marker: null } });
      } else {
        active.set(group, { cue, route, expires });
      }
    }
    waiting = [];
    for (const [group, { expires, jump, drawRibbons }] of active) {
      if (expires <= now) {
        jump?.marker?.classList.remove("ship-in-relay");
        group.remove();
        active.delete(group);
        continue;
      }
      drawRibbons?.(now);
      if (jump) {
        const progress = Math.min(1, (now - jump.start) / jump.travelMs);
        const point = jump.trail.getPointAtLength(jump.length * progress);
        jump.trail.style.strokeDashoffset = String(1 - progress);
        jump.traveller.setAttribute("transform", translate(point));
        group.classList.toggle("jump-in-transit", progress < 1);
        if (jump.markerSelector && progress < 1 && !jump.marker?.isConnected) {
          jump.marker = board.querySelector(jump.markerSelector);
          jump.marker?.classList.add("ship-in-relay");
        } else if (progress === 1) {
          jump.marker?.classList.remove("ship-in-relay");
        }
      }
    }
    if (active.size) frame = requestAnimationFrame(paint);
    else clearEffects();
  }
  function playEffects(cues, timeScale = 1) {
    if (!cues.length || document.hidden) return 0;
    const timed = cues.map((cue) => {
      const route = cue.kind === "jump" && cue.to ? relayJumpRoute(cue.at, cue.to) : [];
      const hops = route.length - 1;
      const longCue = cue.kind === "swarm" || cue.kind === "beam" || cue.kind === "energyDrainHit" || cue.kind === "energyDrainReset";
      const base = hops > 0 ? relayJumpDuration(hops) : cue.kind === "move" ? moveEffectMs : longCue ? 2100 : 1550;
      const duration2 = cue.kind === "artifactFlare" ? ARTIFACT_RIBBON_MS : Math.round(base * timeScale);
      return { cue, duration: duration2, route, travelMs: Math.max(1, hops * RELAY_HOP_MS * timeScale) };
    });
    waiting.push(...timed);
    if (!frame) frame = requestAnimationFrame(paint);
    return Math.max(...timed.map((item) => item.duration));
  }

  // beta-work/source/web_client/src/hive-hand.ts
  function hiveCardSource(room, active3, card2) {
    const other = mate(room.state, active3);
    if (!other || (active3.ownerId ?? active3.id) !== room.seat) return active3;
    const index = active3.hand.findIndex((c) => c.instanceId === card2.instanceId);
    if (index >= 0 && index < room.handCounts[active3.id]) return active3;
    if (index < 0) return other;
    return { ...other, energy: active3.energy, maxEnergy: active3.maxEnergy };
  }

  // beta-work/source/web_client/src/hand-deal.ts
  function animateHandDeal(hand, previousHand, room) {
    hand.dataset.dealRevision = String(room.revision);
    if (!previousHand || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const previous = Number(previousHand.dataset.dealRevision ?? room.revision);
    if (room.revision <= previous) return;
    const draws = room.state.log.filter((event) => event.type === "cardDrawn" && event.playerId && ownerId(room.state, event.playerId) === room.seat && (event.revision ?? 0) > previous);
    const count = draws.length;
    if (!count) return;
    const screen = hand.closest(".battle-screen");
    const bounds = hand.getBoundingClientRect();
    const held = new Set(Array.from(previousHand.querySelectorAll("[data-card]"), (slot) => slot.dataset.card));
    previousHand.closest(".battlefield")?.querySelectorAll("[data-return-card]").forEach((slot) => held.add(slot.dataset.returnCard));
    const active3 = room.state.players[room.shipId ?? room.seat];
    const received = Object.values(room.state.players).filter((p) => ownerId(room.state, p.id) === room.seat).flatMap((p) => p.hand).filter((card2) => !held.has(card2.instanceId));
    const drawn = draws.flatMap((event) => {
      const i = received.findIndex((card2) => hiveCardSource(room, active3, card2).id === event.playerId);
      return i < 0 ? [] : received.splice(i, 1);
    });
    drawn.forEach(({ instanceId, deck }, index) => {
      const origin = deck === "premium" ? "advanced" : "standard";
      const pile2 = screen.querySelector(`[data-draw-pile="${origin}"]`);
      const slot = hand.querySelector(`[data-card="${CSS.escape(instanceId)}"]`);
      const face = slot?.querySelector(".print-face");
      if (!pile2 || !slot || !face || slot.hasAttribute("data-hand-hover") || !face.offsetWidth) return;
      const from = pile2.getBoundingClientRect();
      const to = face.getBoundingClientRect();
      const x = Math.max(bounds.left, Math.min(bounds.right, to.left + to.width / 2));
      const y = to.top + to.height / 2;
      const flight = document.createElement("div");
      flight.className = "hand-deal";
      flight.setAttribute("aria-hidden", "true");
      flight.dataset.dealFrom = origin;
      if (slot.dataset.hiveSide) flight.dataset.dealSide = slot.dataset.hiveSide;
      flight.style.left = `${x - face.offsetWidth / 2}px`;
      flight.style.top = `${y - face.offsetHeight / 2}px`;
      flight.style.width = `${face.offsetWidth}px`;
      flight.style.setProperty("--deal-x", `${from.left + from.width / 2 - x}px`);
      flight.style.setProperty("--deal-y", `${from.top + from.height / 2 - y}px`);
      flight.style.setProperty("--deal-scale", String(from.width / face.offsetWidth));
      const tilt = new DOMMatrixReadOnly(getComputedStyle(face).transform);
      flight.style.setProperty("--deal-tilt", `${Math.atan2(tilt.b, tilt.a)}rad`);
      flight.style.animationDelay = `${index * Math.min(125, 480 / Math.max(1, count - 1))}ms`;
      const back = pile2.cloneNode(true);
      delete back.dataset.drawPile;
      flight.append(back, face.cloneNode(true));
      const finish = () => {
        flight.remove();
        delete slot.dataset.dealing;
      };
      flight.addEventListener("animationend", finish);
      flight.addEventListener("animationcancel", finish);
      slot.dataset.dealing = "";
      screen.append(flight);
    });
  }

  // beta-work/source/web_client/src/orbit-transition.ts
  var duration = 1320;
  var svg = "http://www.w3.org/2000/svg";
  var active2;
  var detach;
  function clearOrbitTransition() {
    detach?.();
    active2 = void 0;
  }
  function rider(cell, stationary) {
    const shell = document.createElement("div");
    shell.className = "hex orbit-rider" + (cell.classList.contains("occupied") ? " occupied" : "");
    shell.setAttribute("aria-hidden", "true");
    shell.style.left = cell.style.left;
    shell.style.top = cell.style.top;
    let moving = false;
    for (const marker of cell.querySelectorAll(":scope > :is(.fleet,.question-marker,.wreck-marker,.spawn-marker)")) {
      const copy = marker.cloneNode(true);
      shell.append(copy);
      if (marker.classList.contains("spawn-marker")) {
        copy.removeAttribute("data-respawn-seat");
        copy.classList.add("orbit-hidden");
      } else if (marker.classList.contains("fleet")) {
        const ships = marker.querySelectorAll("[data-ship]");
        copy.querySelectorAll("[data-ship]").forEach((ship2, i) => {
          if (stationary.includes(ship2.dataset.ship)) ship2.classList.add("orbit-hidden");
          else {
            ships[i].classList.add("orbit-hidden");
            moving = true;
          }
          delete ship2.dataset.ship;
        });
      } else {
        copy.removeAttribute("data-wreck-count");
        marker.classList.add("orbit-hidden");
        moving = true;
      }
    }
    return moving ? shell : void 0;
  }
  function renderOrbitTransition(map, board, cue) {
    detach?.();
    if (cue) active2 = { cue, start: performance.now(), reduced: matchMedia("(prefers-reduced-motion: reduce)").matches };
    if (!active2) return;
    const { start, reduced, cue: { rings, amount, stationary = [] } } = active2;
    const total = reduced ? 360 : duration;
    const elapsed = performance.now() - start;
    const steps = Math.abs(amount);
    const art2 = map.querySelector("#board-art");
    if (!art2 || elapsed >= total || !Number.isInteger(steps) || steps < 1 || steps > 3) return clearOrbitTransition();
    const animations = [];
    const animate = (el, frames, easing = "linear") => {
      animations.push(el.animate(frames, { duration: total, delay: -elapsed, easing, fill: "both" }));
    };
    const layer2 = document.createElementNS(svg, "g");
    layer2.classList.add("orbit-track");
    art2.insertBefore(layer2, art2.querySelector(":scope > polygon"));
    const cells2 = new Map(Array.from(map.querySelectorAll(".hex[data-hex]"), (el) => [el.dataset.hex, el]));
    const features = new Map(Array.from(art2.querySelectorAll("[data-feature-hex]"), (el) => [el.dataset.featureHex, el]));
    for (const [index, radius] of rings.entries()) {
      const ids = ringCells(board, radius);
      if (!ids.length) continue;
      if ((index ? -amount : amount) < 0) ids.reverse();
      const points = ids.map((id2) => mapHexToImagePoint(board.hexes[id2]));
      const at = (i) => points[(i + points.length) % points.length];
      const path = "M" + points.map((p) => `${p.x},${p.y}`).join("L") + "Z";
      const arrows = points.map(({ x, y }, i) => {
        const dx = at(i + 1).x - x, dy = at(i + 1).y - y;
        return `<path transform="translate(${x + dx / 2} ${y + dy / 2}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})" d="M-12 -16L4 0L-12 16H2L18 0L2 -16Z"/>`;
      }).join("");
      const ring = document.createElementNS(svg, "g");
      ring.innerHTML = `<path class="orbit-band" d="${path}"/><path class="orbit-current" d="${path}" pathLength="${ids.length}"/><g class="orbit-arrows">${arrows}</g>`;
      layer2.append(ring);
      if (!reduced) animate(ring.querySelector(".orbit-current"), [
        { strokeDashoffset: "0", offset: 0 },
        { strokeDashoffset: "0", offset: 0.15 },
        { strokeDashoffset: String(-steps), offset: 0.8 },
        { strokeDashoffset: String(-steps), offset: 1 }
      ], "ease-in-out");
      ids.forEach((id2, i) => {
        const cell = cells2.get(id2);
        if (!cell) return;
        cell.dataset.orbitStep = String(radius);
        if (reduced) return;
        const feature = features.get(id2);
        const shell = cell.childElementCount ? rider(cell, stationary) : void 0;
        if (!feature && !shell) return;
        const frames = (html) => Array.from({ length: steps + 3 }, (_, frame2) => {
          const k = Math.max(0, Math.min(steps, frame2 - 1));
          const point = at(i - steps + k);
          const dx = point.x - at(i).x, dy = point.y - at(i).y;
          return {
            offset: frame2 === 0 ? 0 : frame2 === steps + 2 ? 1 : 0.15 + 0.65 * k / steps,
            translate: html ? `${100 * dx / MAP_IMAGE.columnStep}% ${50 * dy / MAP_IMAGE.hexRadius}%` : `${dx}px ${dy}px`
          };
        });
        if (feature) animate(feature, frames(false), "ease-in-out");
        if (shell) {
          map.append(shell);
          animate(shell, frames(true), "ease-in-out");
        }
      });
    }
    animate(layer2, reduced ? [{ opacity: 0.75 }, { opacity: 0 }] : [
      { opacity: 0.35 },
      { opacity: 1, offset: 0.13 },
      { opacity: 0.78, offset: 0.55 },
      { opacity: 1, offset: 0.83 },
      { opacity: 0 }
    ]);
    const timer = window.setTimeout(clearOrbitTransition, total - elapsed);
    detach = () => {
      clearTimeout(timer);
      for (const animation of animations) animation.cancel();
      layer2.remove();
      map.querySelectorAll(".orbit-rider").forEach((el) => el.remove());
      map.querySelectorAll(".orbit-hidden").forEach((el) => el.classList.remove("orbit-hidden"));
      map.querySelectorAll("[data-orbit-step]").forEach((el) => el.removeAttribute("data-orbit-step"));
      detach = void 0;
    };
  }

  // beta-work/source/game_engine/src/pilot-names.ts
  var defaultPilotNames = ["\u84DD\u8272 01", "\u7D2B\u8272 02", "\u7EA2\u8272 03", "\u9EC4\u8272 04"];

  // beta-work/source/web_client/src/en.ts
  var englishPilotNames = ["Blue 01", "Purple 02", "Red 03", "Yellow 04"];

  // beta-work/source/web_client/src/zh.ts
  var cards = {
    shoot: ["\u5C04\u51FB", "\u5BF9\u5C04\u7A0B\u5185\u7684\u53E6\u4E00\u540D\u73A9\u5BB6\u9020\u6210 1 \u70B9\u4F24\u5BB3\u3002"],
    dodge: ["\u95EA\u907F", "\u62B5\u6D88\u4E00\u6B21\u666E\u901A\u5C04\u51FB\u3002\u5E94\u5BF9\u5F3A\u5316\u5C04\u51FB\u65F6\uFF0C\u9700\u8981\u540C\u65F6\u6253\u51FA\u4E24\u5F20\u95EA\u907F\u3002"],
    repair: ["\u4FEE\u590D", "\u884C\u52A8\u9636\u6BB5\u53EF\u4E3A\u81EA\u5DF1\u6062\u590D 1 \u70B9\u751F\u547D\u3002\u6551\u63F4\u65F6\u53EF\u4E3A\u4EFB\u610F\u8DDD\u79BB\u7684\u6FD2\u6B7B\u73A9\u5BB6\u6062\u590D 1 \u70B9\u751F\u547D\uFF0C\u5305\u62EC\u81EA\u5DF1\u3002"],
    signalInterference: ["\u4FE1\u53F7\u5E72\u6270", "\u4EE4\u4E00\u540D\u73A9\u5BB6\u8DF3\u8FC7\u4E0B\u6B21\u6478\u724C\u9636\u6BB5\u3002"],
    voidPhase: ["\u9041\u5165\u865A\u5883", "\u9009\u62E9\u81EA\u5DF1\u6216\u4E00\u540D\u76EE\u6807\uFF0C\u4F7F\u5176\u514D\u75AB\u4E0B\u4E00\u6B21\u4F24\u5BB3\u3002"],
    breacherMissile: ["\u7834\u574F\u8005\u5BFC\u5F39", "\u968F\u673A\u5F03\u7F6E\u76EE\u6807\u7684\u4E00\u5F20\u624B\u724C\u3002\u795E\u5668\u65E0\u6CD5\u5F03\u7F6E\u3002"],
    hack: ["\u9ED1\u5BA2\u653B\u51FB", "\u62B5\u6D88\u521A\u6253\u51FA\u7684\u6280\u80FD\u6216\u9ED1\u5BA2\u653B\u51FB\u3002\u62B5\u6D88\u9AD8\u7EA7\u6280\u80FD\u9700\u8981\u4E24\u5F20\u9ED1\u5BA2\u653B\u51FB\uFF0C\u53EF\u7531\u4E0D\u540C\u73A9\u5BB6\u6253\u51FA\u3002"],
    plunder: ["\u63A0\u593A", "\u968F\u673A\u593A\u53D6\u76EE\u6807\u7684\u4E00\u5F20\u624B\u724C\uFF0C\u5E76\u593A\u53D6\u5176 1 \u70B9\u80FD\u91CF\u3002\u795E\u5668\u4E5F\u53EF\u88AB\u593A\u53D6\u3002"],
    magneticTether: ["\u78C1\u529B\u94FE", "\u5C06\u5BF9\u624B\u7684\u8239\u62F4\u5728\u8DDD\u5176 5 \u683C\u5185\u7684\u661F\u7403\u3001\u7A7A\u95F4\u7AD9\u6216\u53E6\u4E00\u8258\u8239\u4E0A\uFF08\u542B\u4F60\u7684\u8239\u6216\u8702\u5DE2\u53E6\u4E00\u8230\uFF09\u3002\u4E24\u7AEF\u76F8\u8DDD\u8D85\u8FC7 5 \u683C\u65F6\u65AD\u94FE\uFF0C\u79FB\u52A8\u8005\u53D7\u5230 2 \u70B9\u5730\u5F62\u4F24\u5BB3\u3002"],
    droneSwarm: ["\u65E0\u4EBA\u673A\u96C6\u7FA4", "\u9009 4 \u683C\u5185\u7684\u4E00\u683C\u3002\u8BE5\u683C\u53CA\u5468\u56F4 2 \u683C\u5185\u7684\u6BCF\u8258\u8239\uFF08\u5305\u62EC\u4F60\uFF09\u90FD\u987B\u6253\u51FA\u95EA\u907F\uFF0C\u5426\u5219\u53D7\u5230 2 \u70B9\u6280\u80FD\u4F24\u5BB3\u3002"],
    standoff: ["\u5BF9\u5CD9", "\u53CC\u65B9\u6697\u4E2D\u5404\u51FA 0 \u81F3 2 \u70B9\u80FD\u91CF\uFF0C\u63ED\u6653\u65F6\u6263\u9664\u3002\u51FA\u4EF7\u4F4E\u8005\u53D7\u5230\u5DEE\u503C\u7B49\u91CF\u7684\u6280\u80FD\u4F24\u5BB3\u3002\u5E73\u5C40\u5219\u5404\u53D7 1 \u70B9\u3002"],
    ancientDefenseBeam: ["\u4E0A\u53E4\u9632\u5FA1\u5C04\u7EBF", "\u9009\u4E24\u5EA7\u7A7A\u95F4\u7AD9\uFF0C\u6CBF\u8FDE\u7EBF\u53D1\u5C04\u5149\u675F\u3002\u6BCF\u8258\u88AB\u51FB\u4E2D\u7684\u8239\u5F03\u4E00\u5F20\u5C04\u51FB\u6216\u5F3A\u5316\u5C04\u51FB\uFF0C\u5426\u5219\u53D7\u5230 1 \u70B9\u5730\u5F62\u4F24\u5BB3\u3002"],
    harvestDay: ["\u4E30\u6536\u65E5", "\u6BCF\u6709\u4E00\u540D\u5B58\u6D3B\u73A9\u5BB6\uFF0C\u968F\u673A\u7FFB\u5F00\u4E00\u5F20\u57FA\u7840\u724C\u3002\u4ECE\u4F60\u5F00\u59CB\uFF0C\u6309\u5EA7\u6B21\u5404\u9009\u4E00\u5F20\u52A0\u5165\u624B\u724C\u3002"],
    foresight: ["\u9884\u89C1", "\u79C1\u4E0B\u67E5\u770B\u724C\u5806\u9876\u7684 1 \u5F20\u9AD8\u7EA7\u724C\u6216 3 \u5F20\u57FA\u7840\u724C\u3002\u724C\u5E8F\u4E0D\u53D8\u3002"],
    armorPiercingRounds: ["\u7A7F\u7532\u5F39", "\u653B\u51FB\u8DDD\u79BB\u589E\u52A0 1 \u683C\u3002\u5C04\u51FB\u65E0\u89C6\u76EE\u6807\u7684\u88C5\u5907\u6548\u679C\u3002"],
    swarmMissiles: ["\u866B\u7FA4\u5BFC\u5F39\u6A21\u5757", "\u653B\u51FB\u8DDD\u79BB\u51CF\u5C11 1 \u683C\uFF0C\u5C04\u51FB\u7684\u80FD\u91CF\u6D88\u8017\u51CF\u5C11 1 \u70B9\u3002"],
    fuelTank: ["\u71C3\u6599\u7BB1", "\u83B7\u5F97 2 \u70B9\u80FD\u91CF\u3002"],
    reinforcedPlating: ["\u52A0\u539A\u88C5\u7532", "\u53D7\u5230\u7684\u6280\u80FD\u4F24\u5BB3\u51CF\u5C11 1 \u70B9\u3002"],
    particleDeflector: ["\u7C92\u5B50\u675F\u504F\u6298\u529B\u573A", "\u4E0B\u4E00\u6B21\u53D7\u5230\u975E\u5730\u5F62\u4F24\u5BB3\u65F6\uFF0C\u81EA\u52A8\u5F03\u7F6E\u6B64\u88C5\u5907\uFF1A\u4F60\u514D\u53D7\u8FD9\u6B21\u4F24\u5BB3\uFF0C\u5E76\u5C06\u4F24\u5BB3\u5F39\u56DE\u7ED9\u6765\u6E90\u3002"],
    enhancedShoot: ["\u5F3A\u5316\u5C04\u51FB", "\u65E0\u89C6\u8DDD\u79BB\uFF0C\u5BF9\u53E6\u4E00\u540D\u73A9\u5BB6\u9020\u6210 2 \u70B9\u4F24\u5BB3\u3002\u76EE\u6807\u987B\u540C\u65F6\u6253\u51FA\u4E24\u5F20\u95EA\u907F\u6216\u4E00\u5F20\u5F3A\u5316\u95EA\u907F\uFF0C\u624D\u80FD\u907F\u5F00\u653B\u51FB\u3002"],
    enhancedDodge: ["\u5F3A\u5316\u95EA\u907F", "\u907F\u5F00\u5C04\u51FB\u3001\u5F3A\u5316\u5C04\u51FB\u6216\u65E0\u4EBA\u673A\u96C6\u7FA4\u5BF9\u4F60\u7684\u4F24\u5BB3\u3002\u653B\u51FB\u8005\u987B\u5F03\u4E24\u5F20\u624B\u724C\u3002"],
    enhancedRepair: ["\u5F3A\u5316\u4FEE\u590D", "\u4E3A\u81EA\u5DF1\u6062\u590D 2 \u70B9\u751F\u547D\u548C 1 \u70B9\u80FD\u91CF\u3002"],
    energyDrain: ["\u84B8\u53D1\u80FD\u91CF", "\u4F7F\u76EE\u6807\u5728\u4E0B\u4E2A\u56DE\u5408\u5F00\u59CB\u65F6\u80FD\u91CF\u964D\u4E3A 0\u3002"],
    remoteControl: ["\u9065\u63A7", "\u4F60\u5BF9\u76EE\u6807\u9020\u6210\u4F24\u5BB3\u540E\uFF0C\u53EF\u7ACB\u5373\u64CD\u63A7\u5B83\u79FB\u52A8\u3002\u6BCF\u4E00\u6B65\u7531\u4F60\u9009\u65B9\u5411\uFF0C\u6D88\u8017\u76EE\u6807 1 \u70B9\u80FD\u91CF\uFF0C\u76F4\u5230\u8017\u5C3D\u3002"],
    recoilThruster: ["\u53CD\u51B2\u63A8\u8FDB\u6A21\u5757", "\u540C\u7EA7\u5C04\u51FB\u4E0E\u95EA\u907F\u53EF\u4E92\u6362\u3002\u5F3A\u5316\u95EA\u907F\u6210\u529F\uFF0C\u653B\u51FB\u8005\u5F03\u4E24\u5F20\u624B\u724C\u3002\u5E94\u5BF9\u5C04\u7EBF\u65F6\uFF0C\u4E24\u79CD\u95EA\u907F\u90FD\u7B97\u5C04\u51FB\u3002"],
    supplyCrate: ["\u8865\u7ED9\u7BB1", "\u6478\u4E00\u5F20\u9AD8\u7EA7\u724C\uFF0C\u6216\u6478\u4E09\u5F20\u57FA\u7840\u724C\u3002"],
    tachyonLance: ["\u5FEB\u5B50\u5149\u77DB", "\u653B\u51FB\u8DDD\u79BB\u589E\u52A0 4 \u683C\uFF0C\u5C04\u51FB\u7684\u80FD\u91CF\u6D88\u8017\u589E\u52A0 1 \u70B9\u3002"],
    focusedArcEmitter: ["\u805A\u80FD\u7535\u5F27\u53D1\u5C04\u5668", "\u653B\u51FB\u8DDD\u79BB\u589E\u52A0 2 \u683C\u3002\u666E\u901A\u5C04\u51FB\u88AB\u95EA\u907F\u540E\uFF0C\u53EF\u5F03\u7F6E\u4E00\u5F20\u724C\u4EE4\u5176\u5F3A\u5236\u547D\u4E2D\uFF0C\u9020\u6210 2 \u70B9\u4F24\u5BB3\u3002"],
    reverseEngineering: ["\u9006\u5411\u5DE5\u7A0B\u6A21\u5757", "\u4F60\u56E0\u4E00\u5F20\u975E\u88C5\u5907\u724C\u635F\u5931\u751F\u547D\u65F6\uFF0C\u82E5\u90A3\u5F20\u724C\u8FD8\u5728\u5F03\u724C\u5806\uFF0C\u5C31\u628A\u5B83\u6536\u5165\u624B\u724C\u3002"],
    energyDampeningField: ["\u80FD\u91CF\u8870\u51CF\u62A4\u76FE", "\u4F24\u5BB3\u6765\u6E90\u8DDD\u4F60\u8D85\u8FC7 1 \u683C\u65F6\uFF0C\u53D7\u5230\u7684\u4F24\u5BB3\u51CF\u5C11 1 \u70B9\u3002"],
    resourceRecycler: ["\u8D44\u6E90\u56DE\u6536\u5668", "\u4F60\u7684\u56DE\u5408\u9650\u4E00\u6B21\u3002\u5F03\u7F6E\u81F3\u5C11\u4E00\u5F20\u624B\u724C\uFF0C\u53EF\u5F03\u9AD8\u7EA7\u724C\uFF0C\u795E\u5668\u9664\u5916\u3002\u6BCF\u5F03\u4E00\u5F20\uFF0C\u6478\u4E00\u5F20\u57FA\u7840\u724C\u3002"],
    quantumTeleporter: ["\u91CF\u5B50\u4F20\u9001\u88C5\u7F6E", "\u6280\u80FD\u7684\u76EE\u6807\u8DDD\u79BB\u589E\u52A0 2 \u683C\u3002"],
    artifact: ["\u795E\u5668", "\u83B7\u5F97\u65F6\u80FD\u91CF\u6E05\u96F6\u3002\u6301\u6709\u65F6\u514D\u53D7\u9ED1\u6D1E\u4F24\u5BB3\uFF0C\u4ECE\u4EFB\u610F\u8FB9\u7F18\u683C\u5411\u5916\u79FB\u52A8\u4E00\u6B65\u5373\u53EF\u83B7\u80DC\u3002\u795E\u5668\u65E0\u6CD5\u5F03\u7F6E\u3002"]
  };
  var cardName = (id2) => t(cards[id2][0], CARD_DEFINITIONS[id2].name);
  var legacyPilotName = /^(?:Pilot|驾驶员) 0([1-4])$/;
  function pilotName2(name) {
    if (name.endsWith(" B")) return pilotName2(name.slice(0, -2)) + " B";
    const seat = legacyPilotName.exec(name)?.[1];
    const index = seat ? Number(seat) - 1 : defaultPilotNames.findIndex((raw, i) => raw === name || englishPilotNames[i] === name);
    if (index < 0) return name;
    const id2 = "p" + (index + 1);
    const civ = pilotCivilization(id2);
    return civ ? pilotLabel(id2, civ) : t(defaultPilotNames[index], englishPilotNames[index]);
  }
  var cardNames = new Map(Object.entries(CARD_DEFINITIONS).map(([id2, definition]) => [definition.name, cards[id2][0]]));

  // beta-work/source/web_client/src/played-cards.ts
  var escape = (value) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function nameOf(played) {
    if (played.cardId === "hiddenEquipment") return t("\u672A\u516C\u5F00\u88C5\u5907", "Hidden equipment");
    const name = cardName(played.cardId);
    const source = played.source?.cardId;
    if (played.response && (source === "standoff" || source === "ancientDefenseBeam") && (played.cardId === "enhancedShoot" || played.cardId === "enhancedDodge" || played.cardId === "dodge")) {
      return name + t("\u5F53\u5C04\u51FB", " as Shoot");
    }
    return name;
  }
  function samePilots(a, b) {
    return a.casterId === b.casterId && a.targetIds.length === b.targetIds.length && a.targetIds.every((id2, index) => b.targetIds[index] === id2);
  }
  function sameCard(a, b) {
    return a.cardId === b.cardId && samePilots(a, b);
  }
  function hackBy(casterId, targetId, depth) {
    return { cardId: "hack", casterId, targetIds: [targetId], hackDepth: depth, response: true };
  }
  function unpairedHack(room) {
    const pending = room.state.pending;
    const chain = pending?.kind === "hackWindow" ? pending.data.hackChain : void 0;
    return chain && chain.length % 2 === 1 ? chain : void 0;
  }
  function priorityResponse(room) {
    const pending = room.state.pending;
    if (room.simultaneous) return room.simultaneous.status === "choose" ? room.responseCard : void 0;
    if (!pending || ownerId(room.state, pending.actorId) !== room.seat) return;
    if (pending.kind === "beamDodge" || pending.kind === "standoffShoot" || pending.kind === "standoffBid") return room.responseCard;
    if (pending.kind === "damageResponse") return incomingSkill(room);
  }
  function pendingScene(room) {
    const source = room.responseCard;
    if (!source) return;
    const chain = unpairedHack(room);
    if (chain) {
      const last = chain.length - 1;
      return { kind: "hack", source, cards: [hackBy(chain[last], chain[last - 1] ?? source.casterId, chain.length)] };
    }
    return { kind: "pending", cards: [source] };
  }
  var harmfulSkills = /* @__PURE__ */ new Set([
    "signalInterference",
    "breacherMissile",
    "plunder",
    "magneticTether",
    "droneSwarm",
    "standoff",
    "ancientDefenseBeam",
    "energyDrain",
    "remoteControl"
  ]);
  function incomingSkill(room) {
    const pending = room.state.pending;
    const cast = room.responseCard;
    if (room.simultaneous && room.simultaneous.status !== "choose") return;
    if (!pending || !cast?.targetIds.some((id2) => ownerId(room.state, id2) === room.seat)) return;
    if (pending.kind === "damageResponse") {
      return ownerId(room.state, pending.actorId) === room.seat && (cast.cardId === "shoot" || cast.cardId === "enhancedShoot") ? cast : void 0;
    }
    if (!harmfulSkills.has(cast.cardId)) return;
    if (pending.kind === "hackWindow") return unpairedHack(room) ? void 0 : cast;
    if (ownerId(room.state, pending.actorId) === room.seat && ["droneDodge", "beamDodge", "standoffShoot", "standoffBid"].includes(pending.kind)) return cast;
  }
  function ship(room, id2, role, locked = false) {
    const pilot = room.state.players[id2];
    if (!pilot || !/^p[1-4]b?$/.test(id2)) return "";
    const seat = ownerId(room.state, id2);
    const name = escape(pilotName2(pilot.name)) + (pilot.civ === "hive" && !pilot.ownerId ? " A" : "");
    const counterRole = room.state.pending?.kind === "hackWindow" && !role.startsWith("origin-") ? ` data-counter-${role}="${id2}"` : "";
    const sprite = shipSprite(pilot.civ === "hive" ? pilot.ownerId ? "hive-b" : "hive-a" : civilizationOf(room, seat));
    return `<span class="played-ship" data-played-ship="${id2}" data-role="${role}"${counterRole} style="--ship-ink:var(--seat-${seat})" title="${name}${seat === room.seat ? t("\uFF08\u4F60\uFF09", " (you)") : ""}">
    ${locked ? `<span class="locked-portrait">${sprite}</span>` : sprite}<b class="seat-name" data-seat="${seat}">${name}${locked ? t("\uFF08\u4F60\uFF09", " (you)") : ""}</b></span>`;
  }
  function parties(room, played, compact, role = t("\u65BD\u653E\u8005", "Caster")) {
    const prefix = compact ? "origin-" : "";
    const actor = `<div class="played-party"><small>${role}</small>${ship(room, played.casterId, prefix + "caster")}</div>`;
    if (played.discard) return `<div class="played-parties">${actor}</div>`;
    const incoming = incomingSkill(room);
    if (incoming && sameCard(played, incoming)) {
      const ownTarget = room.shipId && played.targetIds.includes(room.shipId) ? room.shipId : played.targetIds.find((id2) => ownerId(room.state, id2) === room.seat);
      const others = played.targetIds.filter((id2) => id2 !== ownTarget).map((id2) => ship(room, id2, prefix + "target")).join("");
      return `<div class="played-parties locked-parties${compact ? " compact-parties" : ""}">
      ${actor}<span class="lock-arrows" aria-hidden="true"><i></i><i></i><i></i></span>
      <div class="played-party lock-target"><small>${t("\u76EE\u6807\u662F\u4F60", "Targeting you")}</small>${ship(room, ownTarget, prefix + "target", true)}</div>
      ${others ? `<div class="other-targets"><small>${t("\u5176\u4ED6\u76EE\u6807", "Other targets")}</small>${others}</div>` : ""}
    </div>`;
    }
    const targets = played.targetIds.map((id2) => ship(room, id2, prefix + "target")).join("");
    const self = played.targetIds.length === 1 && played.targetIds[0] === played.casterId;
    return `<div class="played-parties${compact ? " compact-parties" : ""}">
    ${actor}
    ${targets ? `<i class="played-arrow" aria-hidden="true">\u2192</i><div class="played-party"><small>${self ? t("\u76EE\u6807 \xB7 \u81EA\u5DF1", "Self") : t("\u4F5C\u7528\u5BF9\u8C61", "Target")}</small><div class="played-fleet">${targets}</div></div>` : `<div class="played-party played-no-target"><small>${t("\u4F5C\u7528\u5BF9\u8C61", "Target")}</small><b>${t("\u65E0\u76EE\u6807\u98DE\u8239", "No ship targeted")}</b></div>`}</div>`;
  }
  var PlayedCards = class {
    constructor(face) {
      this.face = face;
      this.display.className = "played-display";
      this.display.setAttribute("aria-live", "polite");
      this.display.setAttribute("aria-atomic", "true");
    }
    face;
    display = document.createElement("section");
    queue = [];
    host;
    room;
    match = "";
    revision = -1;
    current;
    timer;
    started = 0;
    rendered = "";
    reset() {
      clearTimeout(this.timer);
      this.queue.length = 0;
      this.current = void 0;
      this.room = void 0;
      this.match = "";
      this.revision = -1;
      this.rendered = "";
      this.display.remove();
      if (this.host) this.host.hidden = true;
      this.host = void 0;
    }
    attach(host, room) {
      this.display.setAttribute("aria-label", t("\u516C\u5F00\u51FA\u724C", "Public plays"));
      const match = [room.code, room.matchNumber, room.seat].join("/");
      const first = this.match !== match;
      if (first) this.reset();
      const previous = this.room;
      this.host = host;
      this.room = room;
      this.match = match;
      if (this.display.parentElement !== host) {
        const actions = host.querySelector(".hack-actions");
        host.insertBefore(this.display, actions);
      }
      const displayMs = (room.settings ?? defaultRoomSettings).botStepMs;
      const activeCast = room.state.pending?.kind === "hackWindow" ? room.responseCard : priorityResponse(room);
      let source = previous?.responseCard;
      for (const frame2 of room.cardPlays ?? []) {
        if (frame2.revision <= this.revision) continue;
        this.revision = frame2.revision;
        if (first && room.roomMusic.serverNow - frame2.at >= displayMs) continue;
        let previousScene;
        for (const play of frame2.plays) {
          if (play.hackDepth) {
            const origin2 = play.source ?? source ?? room.responseCard;
            if (room.state.pending?.kind === "hackWindow" && activeCast && origin2 && sameCard(activeCast, origin2)) {
              if (play.hackDepth % 2 === 0) {
                const chain = room.state.pending.data.hackChain;
                const prior = chain[play.hackDepth - 2];
                if (prior && play.hackDepth === chain.length) {
                  clearTimeout(this.timer);
                  this.current = void 0;
                  this.queue.unshift({ kind: "hack", source: origin2, pair: true, cards: [
                    hackBy(prior, chain[play.hackDepth - 3] ?? origin2.casterId, play.hackDepth - 1),
                    play
                  ] });
                }
              }
            } else this.enqueueHack(play, origin2);
            previousScene = void 0;
            continue;
          }
          if (activeCast && sameCard(play, activeCast)) {
            source = play;
            previousScene = void 0;
            continue;
          }
          const kind = play.discard ? "discard" : play.response ? "response" : "play";
          const origin = play.response ? play.source ?? source : void 0;
          const sameOrigin = previousScene?.source === origin || previousScene?.source && origin && sameCard(previousScene.source, origin);
          if (previousScene?.kind === kind && sameOrigin && samePilots(previousScene.cards[0], play)) {
            previousScene.cards.push(play);
          } else {
            previousScene = { kind, cards: [play], source: origin };
            this.queue.push(previousScene);
          }
          if (!play.response || play.cardId === "remoteControl") source = play;
        }
      }
      this.revision = Math.max(this.revision, room.revision);
      this.advance();
    }
    enqueueHack(play, source) {
      const depth = play.hackDepth;
      const pair = depth % 2 === 0;
      const cards2 = [play];
      if (pair && play.targetIds[0]) {
        const odd = this.queue.at(-1) ?? this.current;
        const previousHack = odd?.kind === "hack" && !odd.pair ? odd.cards[0] : void 0;
        if (previousHack?.hackDepth === depth - 1 && previousHack.casterId === play.targetIds[0]) {
          cards2.unshift(previousHack);
          if (this.queue.at(-1) === odd) this.queue.pop();
          else {
            clearTimeout(this.timer);
            this.current = void 0;
          }
        } else {
          cards2.unshift(hackBy(play.targetIds[0], source?.casterId ?? play.casterId, depth - 1));
        }
      }
      this.queue.push({ kind: "hack", source, cards: cards2, pair });
    }
    advance() {
      if (this.room && priorityResponse(this.room)) {
        if (this.current) {
          clearTimeout(this.timer);
          this.current.remaining = Math.max(0, this.current.remaining - (performance.now() - this.started));
          if (this.current.remaining > 0) this.queue.unshift(this.current);
          this.current = void 0;
        }
        this.paint();
        return;
      }
      if (!this.current) {
        const next = this.queue.shift();
        if (next) {
          this.current = next;
          this.started = performance.now();
          const duration2 = next.remaining ??= (this.room.settings ?? defaultRoomSettings).botStepMs;
          this.display.style.setProperty("--played-duration", duration2 + "ms");
          this.timer = window.setTimeout(() => {
            this.current = void 0;
            this.advance();
          }, duration2);
        }
      }
      this.paint();
    }
    paint() {
      const { room, host } = this;
      if (!room || !host) return;
      const live = pendingScene(room);
      const countering = room.state.pending?.kind === "hackWindow";
      const pair = this.current?.pair && this.current.source && room.responseCard && sameCard(this.current.source, room.responseCard) && live?.kind !== "hack";
      const scene = countering && live && !pair ? live : this.current ?? live;
      host.hidden = !scene && !countering;
      if (!scene) {
        this.display.replaceChildren();
        this.rendered = "";
        return;
      }
      const last = scene.cards.at(-1);
      const activeSource = room.responseCard;
      const pendingAlongside = activeSource && !scene.cards.some((played) => sameCard(played, activeSource)) && !(scene.source && sameCard(scene.source, activeSource)) ? activeSource : void 0;
      const heading2 = scene.pair ? t("\u4E24\u5F20\u9ED1\u5BA2\u76F8\u4E92\u62B5\u6D88", "Hacks cancel out") : scene.kind === "hack" ? t("\u9ED1\u5BA2\u53CD\u5236", "Hack counter") : scene.kind === "pending" || scene.kind === "play" && activeSource && sameCard(last, activeSource) ? t("\u7B49\u5F85\u54CD\u5E94", "Awaiting response") : scene.kind === "discard" ? t("\u54CD\u5E94\u5F03\u724C", "Discarded in response") : scene.kind === "response" ? t("\u54CD\u5E94\u51FA\u724C", "Played in response") : t("\u51FA\u724C", "Card played");
      const signature = JSON.stringify([scene, heading2, pendingAlongside, countering, incomingSkill(room), room.shipId, scene === this.current ? this.started : 0]);
      this.display.style.setProperty("--played-elapsed", `${-Math.max(0, performance.now() - this.started)}ms`);
      if (signature === this.rendered) return;
      this.rendered = signature;
      this.display.dataset.playKind = scene.kind;
      this.display.toggleAttribute("data-hack-pair", !!scene.pair);
      const art2 = (played, captionPrefix = "") => {
        const name = nameOf(played);
        const front = played.cardId === "hiddenEquipment" ? '<span class="played-back" aria-hidden="true"><i>\u25C7</i></span>' : this.face(played.cardId);
        return `<figure class="played-face${captionPrefix ? " played-source" : ""}" data-played-card="${played.cardId}" data-face="${played.cardId}" aria-label="${name}">
        ${front}<figcaption>${captionPrefix}${name}</figcaption></figure>`;
      };
      const role = scene.kind === "discard" ? t("\u5F03\u724C\u8005", "Discarded by") : scene.kind === "response" || scene.kind === "hack" ? t("\u54CD\u5E94\u8005", "Responder") : t("\u65BD\u653E\u8005", "Caster");
      const origin = scene.source ?? pendingAlongside;
      const liveNotice = scene.source && pendingAlongside ? `<div class="played-live">${art2(pendingAlongside, t("\u5F85\u54CD\u5E94 \xB7 ", "Pending \xB7 "))}${parties(room, pendingAlongside, true)}</div>` : "";
      this.display.innerHTML = `${liveNotice}${origin ? `<div class="played-origin">${art2(origin, scene.source ? t("\u539F\u724C \xB7 ", "Original \xB7 ") : t("\u5F85\u54CD\u5E94 \xB7 ", "Pending \xB7 "))}${parties(room, origin, true)}</div>` : ""}
      ${countering && !scene.pair ? "" : `<header class="played-heading">${heading2}</header>`}<div class="played-art">${scene.cards.map((item) => art2(item)).join("")}</div>
      ${parties(room, last, false, role)}`;
    }
  };

  // beta-work/source/web_client/src/turn-banner.ts
  var announcement = document.querySelector("#turn-announcement");
  var lastMatch;
  var ownTurn;
  var autoStartNotice = false;
  var dismissal;
  function dismiss() {
    window.clearTimeout(dismissal);
    if (announcement.firstChild) announcement.replaceChildren();
  }
  function syncTurnBanner(room, menuOpen) {
    const match = room && [room.code, room.matchNumber ?? 1, room.seat].join("/");
    const state = room?.state;
    const pilot = state?.players[state.activePlayerId];
    const turn = room && state && pilot && room.occupied.length === 4 && (pilot.ownerId ?? pilot.id) === room.seat && state.phase !== "setup" && state.phase !== "finished" && !pilot.eliminated && pilot.hp > 0 ? match + "/" + state.round : void 0;
    if (turn !== ownTurn || match !== lastMatch) {
      dismiss();
      autoStartNotice = !!turn && (state?.phase === "draw" || match === lastMatch);
      ownTurn = turn;
      lastMatch = match;
    }
    if (!turn || state?.pending || room?.waitingFor) {
      autoStartNotice = false;
      dismiss();
      return;
    }
    if (menuOpen || document.hidden) {
      dismiss();
      return;
    }
    if (announcement.firstChild || !autoStartNotice) return;
    autoStartNotice = false;
    const label = document.createElement("span");
    label.dataset.yourTurn = "";
    label.style.setProperty("--turn-color", `var(--seat-${room.seat})`);
    label.lang = "en";
    label.textContent = "YOUR TURN";
    announcement.append(label);
    dismissal = window.setTimeout(dismiss, 1650);
  }

  // beta-work/source/web_client/src/foresight.ts
  function foresightChoices(room, cost) {
    const standard2 = Math.min(3, room.standardRemaining);
    const premium2 = room.premiumPile.remaining > 0;
    const sharing = sharesPeek(room);
    return `<section class="operation-tray foresight-choice">
    ${selectionCost(cost)}
    <strong>${t("\u9884\u89C1", "Foresight")}</strong>
    <p>${sharing ? t("\u62E5\u6709\u611F\u5B98\u5171\u4EAB\u7684\u73A9\u5BB6\u4E5F\u53EF\u89C1\u3002\u724C\u5E8F\u4E0D\u53D8\u3002", "Shared Senses also sees these cards. Order unchanged.") : t("\u4EC5\u4F60\u53EF\u89C1\u3002\u67E5\u770B\u540E\uFF0C\u724C\u7559\u5728\u539F\u4F4D\u3002", "Only you see the cards. They stay in place.")}</p>
    <div class="operation-actions">
      <button type="button" data-foresight-deck="standard" ${standard2 ? "" : "disabled"}>
        ${standard2 ? t(`\u67E5\u770B ${standard2} \u5F20\u57FA\u7840\u724C`, `View ${standard2} Standard ${standard2 === 1 ? "card" : "cards"}`) : t("\u57FA\u7840\u724C\u5806\u5DF2\u7A7A", "Standard deck empty")}
      </button>
      <button type="button" data-foresight-deck="premium" ${premium2 ? "" : "disabled"}>
        ${premium2 ? t("\u67E5\u770B 1 \u5F20\u9AD8\u7EA7\u724C", "View 1 Premium card") : t("\u9AD8\u7EA7\u724C\u5806\u5DF2\u7A7A", "Premium deck empty")}
      </button>
      <button type="button" class="subtle" data-clear>${t("\u53D6\u6D88", "Cancel")}</button>
    </div>
  </section>`;
  }
  var dialog;
  var shownKey;
  function reopenForesight() {
    if (dialog && !dialog.open) dialog.showModal();
  }
  function sharesPeek(room) {
    return Object.values(room.state.players).some((pilot) => !pilot.eliminated && knows(pilot, "hive", 3) && ownerId(room.state, pilot.id) !== room.seat);
  }
  function syncForesight(room, lobby, face) {
    const peek = room?.state.foresight;
    if (!room || !peek || room.state.phase !== "action" || lobby) {
      dialog?.close();
      dialog?.remove();
      dialog = void 0;
      shownKey = void 0;
      return;
    }
    const key = [room.code, room.matchNumber, room.seat, peek.instanceId].join("/");
    const reveal = shownKey !== key;
    if (!reveal && dialog?.lang === document.documentElement.lang) return;
    shownKey = key;
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "foresight-result";
      dialog.setAttribute("aria-labelledby", "foresight-title");
      dialog.setAttribute("aria-describedby", "foresight-note");
      dialog.addEventListener("close", () => document.querySelector("[data-review-foresight]")?.focus({ preventScroll: true }));
      document.body.append(dialog);
    }
    const observer = ownerId(room.state, peek.actorId) !== room.seat;
    const shared = observer || sharesPeek(room);
    const premium2 = peek.deck === "premium";
    dialog.lang = document.documentElement.lang;
    dialog.dataset.deck = peek.deck;
    dialog.innerHTML = `<header>
    <div><span class="foresight-private">${shared ? t("\u9884\u89C1 \xB7 \u611F\u5B98\u5171\u4EAB", "Foresight \xB7 Shared Senses") : t("\u9884\u89C1 \xB7 \u4EC5\u4F60\u53EF\u89C1", "Foresight \xB7 Only you can see this")}</span>
      <h2 id="foresight-title">${premium2 ? t("\u9AD8\u7EA7\u724C\u5806", "Premium deck") : t("\u57FA\u7840\u724C\u5806", "Standard deck")}</h2>
    </div>
    ${languageButton()}
  </header>
  <ol>${peek.cards.map((id2, i) => `<li data-face="${id2}" class="${peek.deck}">
    <span class="foresight-order">${i === 0 ? t("01 \xB7 \u4E0B\u4E00\u5F20", "01 \xB7 Next") : "0" + (i + 1)}</span>
    ${face(id2)}
  </li>`).join("")}</ol>
  <footer>
    <p id="foresight-note">${observer ? t("\u724C\u5E8F\u4E0D\u53D8\u3002\u5BF9\u65B9\u4E0B\u6B21\u884C\u52A8\u524D\u53EF\u4EE5\u56DE\u770B\u3002", "Review until the caster\u2019s next action.") : t("\u724C\u5E8F\u4E0D\u53D8\u3002\u4E0B\u6B21\u884C\u52A8\u524D\u53EF\u4EE5\u56DE\u770B\u3002", "Order unchanged. Review until your next action.")}</p>
    <form method="dialog"><button type="submit" autofocus>${t("\u8FD4\u56DE\u5BF9\u5C40", "Back to game")}</button></form>
  </footer>`;
    if (reveal) reopenForesight();
  }

  // <stdin>
  function showBids(state, revealedBids) {
    const seatName = (p) => p.name;
    function standoffResult() {
      if (!revealedBids.length) return "";
      const bids = revealedBids.map((cue) => `<span>${seatName(state.players[cue.playerId])} <b>${resourceIcon("energyRed")}${cue.amount}</b></span>`);
      return `<div class="standoff-result" data-standoff-result role="status">
    <strong>${t("\u5BF9\u5CD9 \xB7 \u80FD\u91CF\u6295\u5165", "Standoff \xB7 Energy spent")}</strong>
    ${bids.join("<i>VS</i>")}</div>`;
    }
    return standoffResult();
  }
  function pendingPanel({ state, seat, groupStatus, choices, summary, caption, skill }) {
    const online = { busy: false, view: { simultaneous: groupStatus } };
    const waitingForDecision = () => false, canControl = () => true, viewerSeat = () => seat;
    const seatName = (p) => p.name, unitOwner = (_, id2) => id2, cardName2 = (id2) => caption[id2] || id2;
    const pendingCardChoices = () => [{ instanceId: "hack" }], mine = () => false, selfCounter = null, handContext = () => "";
    const escaping = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const defenceOptions = () => choices, selectedDiscardIds = /* @__PURE__ */ new Set(), defendingEnhancedShoot = () => false;
    const pendingPrompt = () => summary, formatPilotMentions = escaping;
    if (waitingForDecision()) return "";
    const pending = state.pending;
    if (!pending) return "";
    const owner = state.players[pending.actorId];
    const pendingLabels = {
      ability: t("\u6280\u80FD\u54CD\u5E94", "Ability response"),
      damageResponse: t("\u54CD\u5E94\u5C04\u51FB", "Incoming shot"),
      harvestPick: cardName2("harvestDay"),
      tetherAnchor: cardName2("magneticTether"),
      tetherBreaks: t("\u78C1\u529B\u94FE\u65AD\u88C2", "Tether snapped"),
      remoteFollowup: t("\u8FFD\u52A0\u9065\u63A7", "Remote Control"),
      remoteMove: cardName2("remoteControl"),
      droneDodge: cardName2("droneSwarm"),
      beamDodge: cardName2("ancientDefenseBeam"),
      standoffBid: cardName2("standoff"),
      standoffShoot: cardName2("standoff"),
      hackWindow: t("\u53CD\u5236\u6280\u80FD", "Counter skill"),
      focusedArcFollowup: cardName2("focusedArcEmitter"),
      enhancedDodgePenalty: t("\u5F3A\u5316\u95EA\u907F \xB7 \u5F03\u724C", "Enhanced Dodge \xB7 Discard"),
      handLimitDiscard: t("\u624B\u724C\u4E0A\u9650", "Hand limit"),
      rescue: t("\u6FD2\u6B7B\u6551\u63F4", "Rescue"),
      equipmentOverflow: t("\u88C5\u5907\u5BB9\u91CF", "Equipment limit"),
      damageUpgrade: t("\u4F24\u5BB3\u70B9\u5347\u7EA7", "Upgrade")
    };
    const title = `${escaping(pendingLabels[pending.kind])} \xB7 ${seatName(owner)}`;
    const group = online.view?.simultaneous;
    if (group && group.status !== "choose") {
      const bid = group.kind === "standoffBid";
      const locked = bid ? t("\u51FA\u4EF7\u5DF2\u9501\u5B9A", "Bid locked in") : t("\u54CD\u5E94\u5DF2\u9501\u5B9A", "Response locked in");
      const waiting2 = bid ? t("\u53CC\u65B9\u540C\u65F6\u6697\u9009\uFF0C\u9009\u5B9A\u540E\u4E00\u8D77\u63ED\u6653\u3002", "Both pilots bid in secret. Bids are revealed together.") : t("\u6240\u6709\u53D7\u5F71\u54CD\u7684\u98DE\u8239\u540C\u65F6\u54CD\u5E94\uFF0C\u9009\u5B9A\u540E\u7EDF\u4E00\u7ED3\u7B97\u3002", "All affected ships respond together. Results follow once choices are in.");
      return `<section class="pending${bid ? " standoff-window" : ""}" data-simultaneous-status="${group.status}" role="status">
      <h3>${group.status === "locked" ? locked : escaping(pendingLabels[group.kind])}</h3><p>${waiting2}</p></section>`;
    }
    if (pending.kind === "standoffBid") {
      if (!canControl(owner.id)) {
        const locked = mine(String(pending.data.targetId)) && owner.id === pending.data.sourceId;
        return `<section class="pending standoff-window" data-standoff-wait="${escaping(owner.id)}" role="status">
        <h3>${locked ? t("\u51FA\u4EF7\u5DF2\u9501\u5B9A", "Bid locked in") : t("\u5BF9\u5CD9 \xB7 \u79D8\u5BC6\u51FA\u4EF7", "Standoff \xB7 Secret bids")}</h3>
        <p>${t("\u7B49\u5F85", "Waiting for ")}${seatName(owner)}${t("\u51FA\u4EF7\u3002\u53CC\u65B9\u9009\u5B9A\u540E\u540C\u65F6\u63ED\u6653\u3002", " to bid. Both bids will be revealed together.")}</p></section>`;
      }
      const options = [0, 1, 2].map((bid) => {
        const affordable = bid <= owner.energy;
        const label = t(`\u6295\u5165 ${bid} \u70B9\u80FD\u91CF`, `Bid ${bid} energy`);
        return `<button type="button" data-standoff-bid="${bid}" aria-label="${label}"
        title="${affordable ? label : t("\u5269\u4F59\u80FD\u91CF\u4E0D\u8DB3", "Not enough energy")}" ${online.busy || !affordable ? "disabled" : ""}>
        <b>${resourceIcon("energyBlue")}${bid}</b><span>${t("\u80FD\u91CF", "energy")}</span></button>`;
      }).join("");
      return `<section class="pending response-window standoff-window" aria-label="${t("\u5BF9\u5CD9\u51FA\u4EF7", "Standoff bid")}">
      <h3>${group ? t("\u53CC\u65B9\u540C\u65F6\u79D8\u5BC6\u51FA\u4EF7", "Simultaneous secret bids") : t("\u79D8\u5BC6\u51FA\u4EF7", "Secret bid")}</h3>
      <p>${t("\u63ED\u6653\u65F6\u53CC\u65B9\u5404\u4ED8\u6240\u9009\u80FD\u91CF\u3002\u51FA\u4EF7\u4F4E\u8005\u53D7\u5230\u5DEE\u503C\u4F24\u5BB3\uFF0C\u5E73\u5C40\u5404\u53D7 1 \u70B9\u3002", "Both pay on reveal. The lower bidder takes the difference in damage. Ties deal 1 to each.")}</p>
      <div class="standoff-options">${options}</div>
      <small>${t(`\u53EF\u7528 ${owner.energy} \u70B9\u80FD\u91CF \xB7 \u8D85\u65F6\u6309 0 \u70B9`, `${owner.energy} available \xB7 No reply = 0`)}</small>
    </section>`;
    }
    if (pending.kind === "rescue") {
      const target = state.players[pending.data.targetId];
      const control = canControl(owner.id);
      const instruction = control ? t("\u70B9\u51FB\u4E0B\u65B9\u7684\u300C\u4FEE\u590D\u300D\u6062\u590D 1 \u70B9\u751F\u547D\u3002\u53EF\u8FDE\u7EED\u51FA\u724C\uFF0C\u4E5F\u53EF\u653E\u5F03\u6551\u63F4\u3002", "Play Repair to restore 1 HP. You can play another Repair or pass.") : isEnglish() ? `Waiting for ${pilotName(owner.name)} to decide whether to play Repair.` : `\u7B49\u5F85${pilotName(owner.name)}\u51B3\u5B9A\u662F\u5426\u6253\u51FA\u300C\u4FEE\u590D\u300D\u3002`;
      return `<section class="pending response-window" data-rescue-target="${escaping(target.id)}"><span class="pending-kicker">${t("\u6FD2\u6B7B\u6551\u63F4", "Rescue")}</span>
      <h3>${seatName(target)}${t(" \xB7 \u751F\u547D ", " \xB7 HP ")}${resourceIcon("hpRed")}${target.hp}</h3><p>${t("\u8FD8\u9700\u6062\u590D ", "Recover ")}${1 - target.hp}${t(" \u70B9\u751F\u547D\u624D\u80FD\u8131\u79BB\u6FD2\u6B7B\u3002", " HP to survive.")}</p>
      <p>${formatPilotMentions(instruction)}</p>${control ? `<button class="subtle" data-accept-pending>${t("\u653E\u5F03\u6551\u63F4", "Pass")}</button>` : ""}</section>`;
    }
    if (pending.kind !== "hackWindow" && !canControl(owner.id)) {
      return `<section class="pending"><h3>${title}</h3><p>${t("\u7B49\u5F85", "Waiting for ")}${seatName(owner)}${t("\u54CD\u5E94\u3002", " to respond.")}</p></section>`;
    }
    if (pending.kind === "remoteFollowup") {
      return `<section class="pending response-window"><h3>${t("\u8FFD\u52A0\u9065\u63A7", "Remote Control")}</h3><p>${formatPilotMentions(pendingPrompt())}</p><button class="subtle" data-accept-pending>${t("\u653E\u5F03\u8FFD\u52A0", "Pass")}</button></section>`;
    }
    if (pending.kind === "damageResponse" || pending.kind === "droneDodge" || pending.kind === "beamDodge" || pending.kind === "standoffShoot") {
      const beam = pending.kind === "beamDodge";
      const standoff = pending.kind === "standoffShoot";
      const pair = defendingEnhancedShoot();
      const damage = pending.data.attackKind === "enhancedShoot" || pending.kind === "droneDodge" ? 2 : 1;
      const decline = beam ? t("\u4E0D\u5F03\u724C\uFF0C\u7ED3\u7B97\u5C04\u7EBF", "Take the beam hit") : standoff ? t("\u653E\u5F03\u5C04\u51FB\uFF0C\u627F\u53D7 1 \u70B9\u4F24\u5BB3", "Pass and take 1 damage") : isEnglish() ? `Take ${damage} damage` : `\u627F\u53D7 ${damage} \u70B9\u4F24\u5BB3`;
      const shortcuts = defenceOptions(owner).map(
        ({ label, ids }, i) => `<button type="button" data-quick-dodge="${i}" ${ids.length === 2 ? "data-confirm-dodges" : ""} ${online.busy ? "disabled" : ""}>${label}</button>`
      ).join("");
      const heading2 = pending.data.attackKind === "enhancedShoot" ? isEnglish() ? `Enhanced Shoot \xB7 ${seatName(owner)}` : `\u5F3A\u5316\u5C04\u51FB \xB7 ${seatName(owner)}` : title;
      return `<section class="pending response-window" aria-label="${beam ? t("\u54CD\u5E94\u4E0A\u53E4\u9632\u5FA1\u5C04\u7EBF", "Respond to Ancient Defense Beam") : standoff ? t("\u54CD\u5E94\u5BF9\u5CD9", "Respond to Standoff") : t("\u9009\u62E9\u95EA\u907F\u65B9\u5F0F", "Choose a defense")}">${online.view?.responseCard ? "" : `<h3>${heading2}</h3>`}
      ${beam || standoff || pending.data.guardId ? `<p>${formatPilotMentions(pendingPrompt())}</p>` : ""}
      ${pair && selectedDiscardIds.size ? `<p>${t("\u5DF2\u9009\u95EA\u907F ", "Dodges selected: ")}${selectedDiscardIds.size} / 2</p>` : ""}
      <div class="dodge-actions">${shortcuts}<button class="danger" data-accept-pending ${online.busy ? "disabled" : ""}>${decline}</button></div>
    </section>`;
    }
    if (pending.kind === "hackWindow") {
      let counterHint = function() {
        if (own && hack) return t("\u518D\u51FA\u4E00\u5F20\u4F1A\u62B5\u6D88\u81EA\u5DF1\u7684\u9ED1\u5BA2\u3002", "Another Hack will cancel your own.");
        if (chain.length % 2) return remaining === 1 ? isEnglish() ? `If everyone passes, ${skillName} will be canceled.` : `\u82E5\u65E0\u4EBA\u518D\u51FA\u724C\uFF0C${skillName}\u5C06\u88AB\u62B5\u6D88\u3002` : t("\u8FD9\u5F20\u9ED1\u5BA2\u751F\u6548\u540E\uFF0C\u8FD8\u9700 1 \u6B21\u53CD\u5236\u3002", "Once this Hack resolves, one more is needed.");
        if (latest) return isEnglish() ? `If everyone passes, ${skillName} will take effect.` : `\u82E5\u65E0\u4EBA\u518D\u51FA\u724C\uFF0C${skillName}\u5C06\u751F\u6548\u3002`;
        if (!hack) return canPass ? t("\u4F60\u6CA1\u6709\u9ED1\u5BA2\u653B\u51FB\uFF0C\u53EF\u4EE5\u653E\u5F03\u6216\u7B49\u5F85\u3002", "No Hack in hand. Pass or wait.") : isEnglish() ? `Hacks still needed: ${remaining}.` : `\u8FD8\u9700 ${remaining} \u6B21\u53CD\u5236\u3002`;
        if (needed === 1) return t("\u6253\u51FA 1 \u5F20\u9ED1\u5BA2\u653B\u51FB\u53EF\u62B5\u6D88\u8FD9\u4E2A\u6280\u80FD\u3002", "Play one Hack to cancel this skill.");
        return remaining === 1 ? t("\u8FD8\u9700 1 \u6B21\u53CD\u5236\uFF0C\u73B0\u5728\u53EF\u4EE5\u51FA\u7B2C\u4E8C\u5F20\u3002", "One more Hack needed. You can play it now.") : t("\u9700\u8981\u4E24\u6B21\u53CD\u5236\u3002\u5148\u51FA\u4E00\u5F20\uFF0C\u7B49\u5B83\u751F\u6548\u3002", "Two Hacks needed. Play one and wait for it to resolve.");
      };
      const sourceCard = pending.data.sourceCard;
      const needed = pending.data.requiredHacks;
      const played = pending.data.hacks;
      const passed = new Set(pending.data.passed);
      const chain = pending.data.hackChain ?? [];
      const latest = chain.at(-1);
      const seat2 = viewerSeat();
      const viewer = state.players[seat2];
      const hack = pendingCardChoices(viewer)?.[0];
      const canPass = !viewer.eliminated && !passed.has(unitOwner(state, seat2));
      const skillName = isEnglish() ? `${escaping(cardName2(sourceCard.cardId))}` : `\u300C${escaping(cardName2(sourceCard.cardId))}\u300D`;
      const own = !!latest && mine(latest);
      const armed = own && hack && selfCounter?.context === handContext() ? selfCounter.cardId : void 0;
      const disabled = online.busy ? "disabled" : "";
      const label = own ? t("\u53CD\u5236\u81EA\u5DF1\u7684\u9ED1\u5BA2\u2026", "Counter my Hack\u2026") : latest ? t("\u53CD\u5236\u8FD9\u5F20\u9ED1\u5BA2", "Counter this Hack") : isEnglish() ? `Counter ${skillName}` : `\u53CD\u5236${skillName}`;
      const counterButton = armed ? `<button class="subtle" data-hack-cancel ${disabled}>${t("\u53D6\u6D88", "Cancel")}</button>` : hack ? `<button data-hack="${hack.instanceId}" data-hack-owner="${seat2}" ${disabled}>${label}</button>` : "";
      const detail = skill?.centreHex ? isEnglish() ? `Center (${skill.centreHex}) \xB7 Radius ${card(skill.cardId).areaRadius} hexes` : `\u4E2D\u5FC3\u683C\uFF08${skill.centreHex}\uFF09\xB7 \u534A\u5F84 ${card(skill.cardId).areaRadius} \u683C` : skill?.endpoints ? isEnglish() ? `Stations (${skill.endpoints[0]}) \u2192 (${skill.endpoints[1]})` : `\u7A7A\u95F4\u7AD9\uFF08${skill.endpoints[0]}\uFF09\u2192\uFF08${skill.endpoints[1]}\uFF09` : "";
      const target = latest ? isEnglish() ? `${seatName(state.players[latest])}\u2019s Hack` : `${seatName(state.players[latest])} \u7684\u9ED1\u5BA2` : skillName;
      const remaining = needed - played;
      return `<div class="hack-bar">
      <span${latest ? " data-hack-chain" : ""}>${target}</span>
      <span class="hack-progress" title="${t("\u5DF2\u751F\u6548\u7684\u53CD\u5236\u6B21\u6570 / \u6240\u9700\u6B21\u6570", "Successful Hacks / required")}" aria-label="${t("\u53CD\u5236\u8FDB\u5EA6", "Hack progress")}">${t("\u5DF2\u751F\u6548 ", "Resolved ")}<strong>${played} / ${needed}</strong></span>
    </div><div class="hack-actions">
      ${detail ? `<small>${escaping(detail)}</small>` : ""}
      <small class="hack-hint"${own && hack ? " data-self-hack" : ""}>${counterHint()}</small>
      ${armed ? `<button data-hack-confirm="${armed}" ${disabled}>${t("\u786E\u8BA4\u62B5\u6D88\u81EA\u5DF1\u7684\u9ED1\u5BA2", "Yes, cancel my Hack")}</button>` : ""}
      ${canPass ? `<div class="controls">${counterButton}<button class="subtle" data-pass="${seat2}" title="${t("\u6240\u6709\u5B58\u6D3B\u73A9\u5BB6\u653E\u5F03\u540E\u7ACB\u5373\u7ED3\u7B97", "Resolves when all surviving pilots pass")}" ${online.busy ? "disabled" : ""}>${t("\u653E\u5F03", "Pass")}</button></div>` : passed.has(unitOwner(state, seat2)) ? `<small>${t("\u5DF2\u653E\u5F03", "Passed")}</small>` : ""}
    </div>`;
    }
    return "";
  }
  return __toCommonJS(stdin_exports);
})();
