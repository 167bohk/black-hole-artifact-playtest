var BetaLobby = (() => {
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
    civName: () => civName,
    civilizationIds: () => civilizationIds,
    isEnglish: () => isEnglish,
    orbitMark: () => orbitMark,
    profiles: () => profiles,
    setLanguage: () => setLanguage,
    shipSprite: () => shipSprite,
    syncRoomLobby: () => syncRoomLobby,
    t: () => t
  });

  // beta-work/source/web_client/src/i18n.ts
  var storageKey = "frontier.lobby.language";
  function initialLanguage() {
    if (typeof document === "undefined") return "zh";
    try {
      return localStorage.getItem(storageKey) === "en" ? "en" : "zh";
    } catch {
      return "zh";
    }
  }
  var language = initialLanguage();
  var isEnglish = () => language === "en";
  var t = (zh, en) => isEnglish() ? en : zh;
  function syncDocument() {
    if (typeof document === "undefined") return;
    document.documentElement.lang = t("zh-CN", "en");
    const production = location.origin === "https://167bohk.github.io";
    document.title = t("\u9ED1\u6D1E\u795E\u5668", "Black Hole Artifact") + (production ? "" : t(" \xB7 Beta \u6D4B\u8BD5\u7248", " \xB7 Beta"));
  }
  syncDocument();
  function setLanguage(next) {
    language = next;
    syncDocument();
    try {
      localStorage.setItem(storageKey, next);
    } catch {
    }
  }
  function languageButton() {
    const label = t("Switch to English", "\u5207\u6362\u5230\u4E2D\u6587");
    return `<button type="button" data-language-toggle lang="${t("en", "zh-CN")}" title="${label}" aria-label="${label}">
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7">
      <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>
    </svg>${t("English", "\u4E2D\u6587")}</button>`;
  }

  // beta-work/source/web_client/room/protocol.ts
  var civilizationIds = ["machine", "cloud", "hive", "planar", "devout"];
  var defaultCivilizations = {
    p1: "machine",
    p2: "cloud",
    p3: "hive",
    p4: "planar"
  };
  var defaultRoomSettings = { botStepMs: 3500, responseSeconds: 7 };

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
  function shipSpriteViewBox(seat) {
    const tile2 = seat + 4;
    return `${tile2 % 4 * 256} ${Math.floor(tile2 / 4) * 256} 256 256`;
  }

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
  var civName = (id2) => t(...profiles[id2].name);
  function civilizationOf(room, id2) {
    const seat = room.state?.players[id2]?.ownerId ?? id2;
    return room.civilizations?.[seat] ?? room.state?.players[seat]?.civ ?? defaultCivilizations[seat] ?? "machine";
  }
  function pilotLabel(seat, civ) {
    return t(...profiles[civ].colorName) + " 0" + seat[1];
  }
  function civArt(id2) {
    return document.querySelector("#civ-art").content.querySelector(`[data-cg="${id2}"]`).getAttribute("src");
  }
  function hiveHalf(side) {
    const tone = side === "a" ? "violet" : "light";
    return `<g clip-path="url(#hive-${side})"><use href="#vessel-hive" filter="url(#hive-${tone})"/>
    <use href="#vessel-hive" clip-path="url(#hive-eye-${side})"/></g>`;
  }
  function shipSprite(id2, attributes = "", flipped = false) {
    const legacy = id2 === "machine" || id2 === "devout";
    const view = legacy ? shipSpriteViewBox(id2 === "machine" ? 1 : 4) : id2 === "cloud" ? "0 0 256 256" : id2 === "planar" ? "0 0 1024 1024" : "0 -152 1232 1232";
    const face = id2 === "planar" ? ' data-planar-face="' + (flipped ? "B" : "A") + '"' : "";
    const picture = id2 === "planar" && flipped ? '<use href="#vessel-planar-b"/>' : id2 === "machine" ? '<use href="#sector-objects"/>' : id2 === "devout" ? '<use href="#sector-objects" filter="url(#vermilion)"/>' : id2 === "hive" ? hiveHalf("a") + hiveHalf("b") : id2 === "hive-a" || id2 === "hive-b" ? hiveHalf(id2 === "hive-a" ? "a" : "b") : `<use href="#vessel-${id2}"/>`;
    return `<svg data-vessel="${id2}"${face} ${attributes} viewBox="${view}" overflow="hidden" aria-hidden="true">${picture}</svg>`;
  }

  // beta-work/source/tools/frontier/web/profiles.js
  var { machine, cloud, hive, planar, devout } = profiles;
  machine.skills = [
    machine.skills[0],
    ["\u706B\u63A7\u63A5\u7BA1", "Fire Control", "\u653E\u5F03\u5E38\u89C4\u6478\u724C\uFF0C\u6362\u53D6 3 \u6B21\u514D\u724C\u666E\u901A\u5C04\u51FB\u3002\u6BCF\u8258\u654C\u8230\u6700\u591A\u627F\u53D7\u5176\u4E2D\u4E24\u53D1\uFF0C\u4ECD\u9700\u652F\u4ED8\u80FD\u91CF\u3002", "Skip your draw for three card-free shots. Spend energy as usual. At most two shots per enemy ship."],
    ["\u673A\u68B0\u98DE\u5347", "Ascension", "\u6C38\u4E45\u964D\u4F4E 1 \u70B9\u80FD\u91CF\u4E0A\u9650\uFF0C\u589E\u52A0 1 \u4E2A\u88C5\u5907\u680F\u3002\u6700\u591A\u4E24\u6B21\uFF0C\u57FA\u7840\u80FD\u91CF\u4E0A\u9650\u81F3\u5C11\u7559 2\u3002", "Trade 1 maximum energy for one equipment slot. Up to twice. Keep at least 2 base energy."],
    ["\u610F\u8BC6\u5907\u4EFD", "Mind Backup", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u6FD2\u6B7B\u65F6\u53EF\u6467\u6BC1 1 \u4EF6\u5DF2\u5B89\u88C5\u7684\u5B9E\u4F53\u88C5\u5907\uFF0C\u6062\u590D\u5230 1 \u751F\u547D\u3002", "Once per round, destroy one installed physical item when dying to return to 1 HP."],
    ["\u81EA\u6211\u7EF4\u62A4", "Self-repair", "\u56DE\u5408\u7ED3\u675F\u8865\u80FD\u524D\uFF0C\u6BCF\u6D88\u8017 2 \u70B9\u5269\u4F59\u80FD\u91CF\u6062\u590D 1 \u751F\u547D\u3002", "Before refilling energy, spend 2 remaining energy for each HP restored."]
  ];
  cloud.skills = [
    ["\u661F\u6D77\u6D6E\u6E38", "Stellar Drift", "\u56DE\u5408\u672B\u53EF\u7528\u4F59\u80FD\u5347\u9AD8\uFF0C\u6BCF\u5C42 1 \u80FD\u91CF\uFF0C\u6700\u9AD8 2 \u5C42\u3002\u6BCF\u5F52\u8F68 1 \u5C42\u53EF\u514D\u8D39\u6A2A\u79FB 1 \u683C\u3002\u6301\u795E\u5668\u65F6\u4E0D\u80FD\u5347\u7A7A\u3002", "At turn end spend 1 energy per level to climb, up to level 2. Descend one level per free step. The Artifact grounds you."],
    ["\u60CA\u8DC3\u53CD\u5C04", "Reflex Climb", ...cloud.skills[1].slice(2)],
    ["\u661F\u6D77\u590D\u773C", "Compound Eyes", "\u5411\u8F83\u4F4E\u5904\u7684\u654C\u8230\u5C04\u51FB\u65F6\uFF0C\u5FFD\u7565\u53CC\u65B9\u5C42\u5DEE\u3002\u5BF9\u65B9\u53CD\u51FB\u4ECD\u8BA1\u5C42\u5DEE\u3002", "Ignore altitude when firing at a lower ship. Return fire still counts the level difference."],
    ["\u5F52\u8F68\u653E\u7535", "Discharge", "\u5F52\u8F68\u4E00\u5C42\uFF0C\u653E\u5F03\u6A2A\u79FB\uFF0C\u6539\u5411\u540C\u683C\u6216\u90BB\u683C\u7684\u654C\u8230\u514D\u8D39\u53D1\u52A8\u666E\u901A\u5C04\u51FB\u3002\u6BCF\u56DE\u5408\u6700\u591A\u4E24\u6B21\u3002", "Instead of moving, descend one level to shoot an enemy on or next to your hex for free. Twice per turn."],
    ["\u62A4\u7FA4\u672C\u80FD", "Flock Guard", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u654C\u8230\u4E3B\u52A8\u8FDB\u5165\u8B66\u6212\u533A\u65F6\uFF0C\u53EF\u8FD4\u56DE\u4E3B\u8F68\u9053\u9762\uFF0C\u514D\u80FD\u91CF\u6253\u51FA\u4E00\u5F20\u666E\u901A\u5C04\u51FB\u3002", "Once per round, when an enemy enters your watch zone, drop to level 0 and play Shoot for no energy."]
  ];
  hive.skills = [
    ["\u4E07\u4F17\u4E00\u5FC3", "One Mind", "\u53CC\u8230\u5404\u6709 3 \u751F\u547D\u30013 \u80FD\u91CF\uFF0C\u540C\u683C\u53EF\u5408\u4F53\u3002\u76F8\u8DDD 5 \u683C\u5185\u5171\u4EAB\u80FD\u91CF\u3001\u4E92\u4F20\u624B\u724C\u3002\u635F\u5931\u4E00\u8230\u53EF\u82B1 2 \u80FD\u91CF\u548C 2 \u5F20\u5B9E\u4F53\u724C\u518D\u751F\u3002", "Each ship has 3 HP and 3 energy. Dock to travel together. Share energy and cards within 5 hexes. Regrow for 2 energy and 2 physical cards."],
    ["\u57FA\u56E0\u91CD\u7EC4", "Recombine", "\u6BCF\u8F6E\u4E00\u6B21\uFF0C\u53CC\u8230\u540C\u683C\u65F6\uFF0C\u53EF\u628A\u4E24\u5F20\u540C\u540D\u666E\u901A\u5C04\u51FB\u3001\u95EA\u907F\u6216\u4FEE\u590D\u5F53\u4F5C\u5BF9\u5E94\u5F3A\u5316\u724C\u6253\u51FA\u3002", "Once per round when docked, combine two matching Shoot, Dodge or Repair cards into their enhanced version."],
    ["\u4EA4\u53C9\u730E\u6740", "Crossfire", "\u53CC\u8230\u8FDE\u63A5\u53C8\u4E0D\u5728\u540C\u683C\u65F6\uFF0C\u4E00\u8230\u666E\u901A\u5C04\u51FB\uFF0C\u53E6\u4E00\u8230\u53EF\u5411\u5C04\u7A0B\u5185\u7684\u540C\u4E00\u76EE\u6807\u8FFD\u52A0\u4E00\u53D1\u514D\u8D39\u5C04\u51FB\u3002", "When linked on different hexes, one ship\u2019s Shoot triggers a free follow-up from the other if in range."],
    ["\u7206\u88C2\u5B62\u5B50", "Burst Spores", "\u727A\u7272\u4E00\u8230\uFF0C\u5BF9\u540C\u683C\u53CA\u90BB\u683C\u5176\u4ED6\u8230\u8239\u9020\u6210 2 \u70B9\u6280\u80FD\u4F24\u5BB3\uFF0C\u53EF\u95EA\u907F\u3002\u672C\u56DE\u5408\u518D\u751F\u7684\u8230\u8239\u4E0D\u80FD\u81EA\u7206\u3002", "Sacrifice one ship to deal 2 dodgeable skill damage on and around its hex. A newly regrown ship cannot explode this turn."],
    ["\u5BC4\u751F\u5B75\u5316", "Incubate", "\u53EF\u5728\u5B58\u6D3B\u8230 5 \u683C\u5185\u7684\u8230\u8239\u6B8B\u9AB8\u4E0A\u518D\u751F\uFF0C\u7ACB\u5373\u62FE\u53D6\u5176\u4E2D\u7269\u8D44\u3002\u8D39\u7528\u4E0D\u53D8\u3002", "Regrow on a wreck within 5 hexes and collect its cargo. The usual regrowth cost applies."]
  ];
  planar.skills[2] = ["\u955C\u9762\u53CD\u8F6C", "Mirror Flip", "\u53D7\u5C04\u51FB\u65F6\u53EF\u7FFB\u9762\uFF0C\u542F\u7528\u80CC\u9762\u7684\u504F\u6298\u529B\u573A\u3002", "When shot, flip to activate the particle deflector on your other side."];
  planar.skills[3] = ["\u4FA7\u7F18\u9690\u533F", "Edge On", "\u6CBF\u9009\u5B9A\u7684\u8F74\u7EBF\u9690\u533F\uFF0C\u907F\u514D\u88AB\u654C\u8230\u76F4\u63A5\u5C04\u51FB\u3002\u6301\u6709\u795E\u5668\u65F6\u5931\u6548\u3002", "Hide along the selected axis to avoid direct shots. Disabled while carrying the Artifact."];
  devout.skills = [
    ["\u6597\u8F6C\u661F\u79FB", "Orbital Shift", "\u9009\u62E9\u7B2C 2 \u81F3 12 \u5708\u7684\u4E00\u5708\uFF0C\u8F6C\u52A8 1 \u81F3 3 \u683C\uFF0C\u6BCF\u683C\u82B1 1 \u80FD\u91CF\u3002\u6BCF\u56DE\u5408\u4E00\u6B21\uFF0C\u6301\u6709\u795E\u5668\u65F6\u4E0D\u80FD\u53D1\u52A8\u3002", "Once per turn, rotate ring 2\u201312 by up to three steps for 1 energy each. Disabled while carrying the Artifact."],
    ["\u8BF8\u5929\u9006\u884C", "Retrograde", "\u8F6C\u52A8\u5176\u4ED6\u8F68\u9053\u65F6\uFF0C\u53EF\u8BA9\u672C\u8230\u6240\u5728\u7684\u8F68\u9053\u540C\u65F6\u53CD\u5411\u8F6C\u52A8\u76F8\u540C\u683C\u6570\uFF0C\u53EA\u4ED8\u4E00\u5708\u8D39\u7528\u3002", "When shifting another ring, move your own ring the same distance in reverse at no extra cost."],
    devout.skills[3],
    ["\u795E\u7F5A\u964D\u4E34", "Divine Judgment", "\u53EF\u5C06\u666E\u901A\u5C04\u51FB\u4F5C\u4E3A\u4E0A\u53E4\u9632\u5FA1\u5C04\u7EBF\uFF0C\u9009\u4E24\u5EA7\u7A7A\u95F4\u7AD9\u6CBF\u7EBF\u5F00\u706B\u3002", "Use a Shoot card as an Ancient Defense Beam between two space stations."],
    ["\u5723\u5730\u5DE1\u793C", "Pilgrimage", "\u82B1 1 \u80FD\u91CF\uFF0C\u4ECE\u4E00\u5904\u8BBE\u65BD\u8DC3\u8FC1\u81F3\u540C\u5708\u6216\u66F4\u9760\u5185\u7684\u53E6\u4E00\u5904\u8BBE\u65BD\u3002", "Spend 1 energy to jump from one facility to another on the same ring or closer to the core."]
  ];

  // beta-work/source/web_client/src/edge-guide.ts
  var edgeHull = `<path fill="#371164" d="M-30-2h9v-2h13v-2H8v2h13v2h9v4h-9v2H8v2H-8V4h-13V2h-9Z"/>
  <path fill="#bc86ff" d="M-26-1h8v-2h13v-1H6v1h11v2h9v2h-9v2H6v1H-5V3h-13V1h-8Z"/>
  <path stroke="#b5ffff" stroke-width="2" d="M-24 0H24"/>`;

  // beta-work/source/web_client/src/pilot-meters.ts
  var tokenX = { hpBlue: 0, hpRed: 64, energyBlue: 128, energyRed: 192, expLeft: 256, expRight: 320 };
  function effectToken(face, size) {
    return `<svg class="effect-token" data-token="${face}" aria-hidden="true" focusable="false" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" viewBox="${tokenX[face]} 0 64 64" overflow="hidden"><use href="#resource-token-plate"/></svg>`;
  }

  // beta-work/source/web_client/src/civ-effects.ts
  var { columnStep: x, rowStep: y } = MAP_IMAGE;
  var hp = "#ff8291";
  var energy = "#72eaff";
  var gold = "#ffcf75";
  var ice = "#dffbff";
  var pos = (x2, y2, art) => `<g transform="translate(${x2} ${y2})">${art}</g>`;
  var scale = (s, art) => `<g transform="scale(${s})">${art}</g>`;
  var repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  var hex = (c, fill = 0.12) => `<path d="${MAP_HEX_PATH}" fill="${c}" fill-opacity="${fill}" stroke="${c}" stroke-opacity=".7" stroke-width="1.6"/>`;
  var text = (label, c = ice) => `<text fill="${c}" y="7">${label}</text>`;
  var line = (path, c, width2 = 2, extra = "") => `<path d="${path}" fill="none" stroke="${c}" stroke-width="${width2}" ${extra}/>`;
  var scan = (path, c = energy) => line(path, c, 2, 'class="fx-scan" stroke-dasharray="6 6"');
  var halo = (c, art) => `<g class="fx-halo" style="color:${c}">${art}</g>`;
  var ring = (r, c, extra = "") => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="2" ${extra}/>`;
  var pulse = (art) => `<g class="fx-pulse">${art}</g>`;
  var focus = (c) => hex(c) + pulse(ring(30, c, 'stroke-dasharray="22 9.416"'));
  var stage = (action, art, cls = "") => `<g class="fx-action ${cls}" style="--fx:civ-${action}">${art}</g>`;
  var move = (dx, dy, art, action = "first") => `<g class="fx-action fx-motion" style="--fx:civ-${action};--dx:${dx}px;--dy:${dy}px">${art}</g>`;
  var beam = (path, c, later = false) => line(path, c, 1, 'opacity=".28"') + halo(c, line(path, c, 4, `class="fx-action" style="--fx:civ-${later ? "later" : "shot"}" pathLength="1" stroke-dasharray="1 1"`));
  var arrow = (dx, dy, c) => `<g transform="rotate(${Math.atan2(dy, dx) * 180 / Math.PI})">${line("M-9 -8 L0 0 L-9 8", c, 3)}</g>`;
  var route = (dx, dy, c) => scan(`M0 0L${dx} ${dy}`, c) + pos(0.72 * dx, 0.72 * dy, arrow(dx, dy, c));
  var unit = (id2, size = 59, angle = 0, flipped = false) => `<g class="fx-unit" transform="rotate(${angle})">${shipSprite(
    id2,
    `x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"`,
    flipped
  )}</g>`;
  var tile = (n, size = 56) => `<svg x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" viewBox="${n % 4 * 256} ${Math.floor(n / 4) * 256} 256 256" overflow="hidden"><use href="#sector-objects"/></svg>`;
  var future = (x2, y2, art, early = false) => pos(x2, y2, stage(early ? "open" : "result", art));
  var shield = (c) => halo(c, `<path d="M0 -30L27 -21V1Q26 22 0 32 Q-26 22 -27 1 V-21Z" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="3"/>`);
  var glyph = {
    health: effectToken("hpBlue", 34),
    lostHealth: effectToken("hpRed", 34),
    energy: effectToken("energyBlue", 34),
    spentEnergy: effectToken("energyRed", 34),
    gear: ring(10, gold) + ring(15, gold, 'stroke-dasharray="6 5.78"'),
    card: '<rect x="-13" y="-18" width="26" height="36" rx="3" fill="#142946" stroke="#93dfff" stroke-width="2"/><path d="M0 -10L6 0L0 10L-6 0Z" fill="#9fdeff"/>',
    star: '<path fill="#fff3bf" d="M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z"/>',
    sight: line("M-20 0 Q0 -25 20 0 Q0 25 -20 0Z", energy, 2.5) + '<circle r="6" fill="#9cefff"/>'
  };
  var cost = (n, mark2 = n === "0" ? glyph.energy : glyph.spentEnergy) => pos(-13, 0, text(n)) + pos(15, 0, scale(0.78, mark2));
  var damage = (x2, y2, n = "\u22121") => future(x2, y2, cost(n, n === "0" ? glyph.health : glyph.lostHealth));
  var sky = repeat(160, (i) => {
    const x2 = (i * 163 + i * i * 17) % 487 - 240, y2 = (i * 89 + i * i * 23) % 271 - 135;
    return `M${x2} ${y2}h${i % 7 === 0 ? 2 : 1}`;
  });
  function grid(zoom) {
    const rows = Math.ceil(172 / (y * zoom)), columns = Math.ceil(256 / (x * zoom));
    return repeat(2 * rows + 1, (row) => repeat(2 * columns + 1, (col) => pos((col - columns + (row - rows) % 2 / 2) * x, (row - rows) * y, `<path d="${MAP_HEX_PATH}"/>`)));
  }
  function machine2(skill) {
    const c = profiles.machine.color;
    const hull = focus(c) + unit("machine");
    if (skill === 2) return pos(-2 * x, 0, unit("cloud", 50, 90)) + beam(`M${-2 * x} 0H-29`, hp) + hull + pos(x, 0, stage("out", glyph.gear, "fx-expired")) + pos(x, 0, beam(`M0 0H${-x}`, gold, true)) + stage("open", shield(energy)) + damage(0, 66, "0");
    const scrap = skill === 4, repair = skill === 3, extra = skill === 1;
    const left = scrap ? glyph.gear : repair ? glyph.spentEnergy : glyph.lostHealth;
    const right = scrap ? glyph.card : repair ? glyph.health : glyph.energy;
    const before = repair ? "\u22122" : "\u22121", after = extra || scrap ? "+2" : "+1";
    const first = repair ? energy : scrap ? gold : hp;
    const last = repair ? hp : energy;
    return pos(-2 * x, 0, focus(first) + scale(1.26, left)) + pos(-2 * x, 0, route(x * 2, 0, first) + beam(`M0 0H${2 * x}`, first)) + route(2 * x, 0, last) + beam(`M0 0H${2 * x}`, last, true) + pos(2 * x, 0, focus(last) + (extra || scrap ? pos(-11, 0, right) + pos(11, 0, right) : scale(1.26, right))) + hull + future(-2 * x, 59, text(before, first), true) + future(2 * x, 59, text(after, last)) + (extra ? future(0, -60, halo(gold, glyph.star), true) : "") + (repair ? stage("result", halo(hp, ring(34, hp))) : "");
  }
  function cloud2(skill) {
    const c = profiles.cloud.color;
    const pilot = unit("cloud", 59, 90), other = unit("machine", 50, 90);
    const fire = pos(-2 * x, 0, other) + beam(`M${-2 * x} 0H${1.9 * x}`, hp, true);
    if (skill === 4) {
      return pos(-x * 1.5, 0, repeat(4, (i) => pos(i * x, 0, hex(c))) + scan(`M0 0H${3 * x}`, c) + repeat(3, (i) => pos((i + 0.5) * x, 0, arrow(1, 0, c))) + move(3 * x, 0, pilot)) + pos(0, -70, cost("\u22122")) + future(0, 69, text("\xD73", c));
    }
    if (skill === 3) return fire + focus(c) + pos(0.5 * x, -y, hex(c)) + route(x / 2, -y, c) + move(x / 2, -y, pilot) + future(0, 66, cost("0"));
    if (skill === 2) {
      return focus(c) + pos(-x, 0, route(x, 0, profiles.machine.color) + move(x - 18, 0, unit("machine", 41, 90))) + pos(0, -74, move(19, 74, unit("cloud", 43, -78), "second")) + beam("M20 -68L-16 0", c, true) + future(0, 65, cost("0")) + future(58, -64, text("1\u21920", c));
    }
    const dodge = skill === 1;
    return (dodge ? fire : "") + pos(dodge ? x : 0, 0, focus(c) + scan("M0 0V-67", c) + pos(0, -67, ring(31, c, 'stroke-dasharray="6 4"')) + pos(-58, -66, text("1", c)) + pos(-58, 0, text("0", c)) + (dodge ? move(0, -67, pilot) : pos(x, 0, hex(c)) + route(x, 0, c) + move(x, 0, pilot, "raise")) + pos(0, 67, cost("\u22121")) + (dodge ? "" : future(x, 67, cost("0"))));
  }
  function hive2(skill) {
    const c = profiles.hive.color;
    const a = pos(15, 0, unit("hive-a", 72));
    const b = pos(-15, 0, unit("hive-b", 72));
    const pair = pos(-x, 0, focus(c) + a + pos(0, 55, text("A", c))) + pos(x, 0, focus(c) + b + pos(0, 55, text("B", c)));
    const connection = scan(`M${-x} 0H${x}`, c);
    if (skill === 0) return connection + pos(-x, 0, focus(c) + pos(0, 55, text("A", c))) + pos(x, 0, focus(c) + pos(0, 55, text("B", c))) + move(-x + 15, 0, unit("hive-a", 72)) + move(x - 15, 0, unit("hive-b", 72)) + future(0, 0, scale(0.77, glyph.card) + pos(0, 31, scale(0.62, glyph.energy))) + pos(0, -68, text("\u2264 5", c));
    if (skill === 1) return connection + pair + pos(0, -2 * y, hex(hp) + unit("cloud", 54, 180)) + beam(`M${-x} 0L0 ${-2 * y}`, c) + beam(`M${x} 0L0 ${-2 * y}`, gold, true) + future(x + 63, 0, cost("0")) + future(-x, -55, text("1", c), true) + future(x, -55, text("2", gold));
    if (skill === 2) return focus(c) + pos(-x, 0, move(x, 0, unit("hive-a", 72))) + pos(x, 0, move(-x, 0, unit("hive-b", 72))) + future(0, -60, halo(c, cost("+1", glyph.health))) + pos(-32, 52, text("A", c)) + pos(32, 52, text("B", c)) + future(32, 76, halo(c, line("M-10 0H10", c, 3)), true);
    const other = pos(x, 0, focus(profiles.machine.color) + unit("machine"));
    if (skill === 3) return other + pos(-x, 0, focus(c) + unit("hive")) + scan(`M${-x} 0H${x}`, energy) + halo(energy, glyph.sight) + [1, -1].map((side) => future(side * x, -y, repeat(3, (i) => pos((i - 1) * 31, 0, glyph.card)), side === 1)).join("");
    return other + pos(-x, 0, focus(c) + unit("hive")) + pos(2.5 * x, y, unit("cloud", 50, -60)) + beam(`M${2.5 * x} ${y} L${x} 0`, hp, true) + pos(-x, 0, move(x * 2, 0, shield(energy))) + future(-x, 66, cost("+1", glyph.card));
  }
  function planar2(skill) {
    const c = profiles.planar.color, ship = unit("planar", 57);
    const enemy = unit("machine", 48, 90);
    const curtain = (n) => stage(
      "spread",
      repeat(n, (i) => pos((i - (n - 1) / 2) * x, 0, hex(c, 0.18))) + halo(c, line(`M${-n * x / 2} 0H${n * x / 2}`, c, 5)) + repeat(n + 1, (i) => pos((i - n / 2) * x, 0, line("M0 -10V10", ice, 2)))
    );
    if (skill === 0 || skill === 2) {
      const react = skill === 2;
      return (react ? pos(-2 * x, 0, enemy) + beam(`M${-2 * x} 0H-30`, hp) : "") + focus(c) + stage("flip", ship + unit("planar", 57, 0, true), "fx-planar-turn") + pos(-x, -y, stage("out", glyph.gear + pos(-32, 0, text("A", gold)), "fx-expired")) + pos(x, -y, stage("result", shield(energy) + pos(37, 0, text("B", energy)))) + line("M-33 -24 Q0 -61 33 -24", c) + pos(33, -24, arrow(1, 1, c)) + (react ? stage("result", shield(energy)) : pos(0, 79, scale(0.68, curtain(3) + ship)));
    }
    if (skill === 1) return curtain(5) + ship + repeat(2, (i) => pos((i ? 2 : -2) * x, -56, stage("open", text("+1", c)))) + future(0, 65, scale(1.45, text("\u221E", ice)));
    if (skill === 3) {
      const axis = `M${-3 * x} 0H${3 * x}`;
      return scan(axis, c) + stage("open", line(axis, c, 3) + line(axis, energy, 1)) + pos(-3 * x, 0, arrow(-1, 0, c)) + pos(3 * x, 0, arrow(1, 0, c)) + pos(-2 * x, 0, enemy) + pos(2 * x, 0, unit("cloud", 50, -90)) + hex(c) + stage("edge", ship, "fx-narrow") + stage("open", edgeHull) + beam(`M${-2 * x} -9H${x * 1.6}`, hp, true) + beam(`M${2 * x} 9H${-x * 1.6}`, gold, true);
    }
    return pos(-x, 0, hex(c) + route(2 * x, 0, c)) + pos(x, 0, hex(c)) + hex(hp) + enemy + pos(-x, 0, move(2 * x, 0, unit("planar", 54, 90))) + halo(c, stage("open", line("M-20 32L20 -32", c, 3))) + damage(0, -62);
  }
  function orbit(radius, reverse, fixed, c) {
    const nodes = [];
    for (let i = 0; i < radius; i++) nodes.push([x * (i - radius / 2), -radius * y]);
    for (let i = 0; i < radius; i++) nodes.push([x * (radius + i) / 2, (i - radius) * y]);
    for (let i = 0; i < radius; i++) nodes.push([x * (radius - i / 2), i * y]);
    nodes.push(...nodes.map(([x2, y2]) => [-x2, -y2]));
    return repeat(nodes.length, (i) => {
      const [px, py] = nodes[i];
      const [nx, ny] = nodes[(i + (reverse ? -1 : 1) + nodes.length) % nodes.length];
      const dx = nx - px, dy = ny - py;
      const pinned = fixed && i === 0;
      const object = i === 0 ? unit(reverse ? "cloud" : "devout", 56) : i === radius * 2 ? tile(0) : i === radius * 4 ? tile(1) : i === radius * 5 ? unit(reverse ? "planar" : "machine", 50) : "";
      return pos(px, py, hex(c, 0.08) + (i % radius === 0 ? pos(dx * 0.52, dy * 0.52, arrow(dx, dy, c)) : "") + (object && (pinned ? object + shield(energy) : move(dx, dy, object))));
    });
  }
  function devout2(skill) {
    const c = profiles.devout.color;
    if (skill === 4) {
      const gate = focus(c) + tile(4, 53);
      return pos(-2 * x, 0, gate) + pos(1.5 * x, -y, gate) + pos(1.5 * x, y, gate) + stage("out", scan(`M${-2 * x} 0L${1.5 * x} ${-y}`, hp), "fx-expired") + pos(-2 * x, 0, stage("open", route(3.5 * x, y, energy))) + pos(-2 * x, 0, move(3.5 * x, y, unit("machine", 47, 107), "second")) + pos(-x * 0.5, -y, unit("devout", 55)) + future(0.37 * x, -y, cost("\u22121"), true) + future(1.5 * x, -y, text("\xD7", hp), true);
    }
    const two = skill === 2, free = skill === 1, hold = skill === 3;
    const core = tile(2, 69) + ring(64, hp, 'opacity=".36" stroke-dasharray="5 5"');
    return scale(orbitScale(skill), core + orbit(2, false, hold, c) + (two ? orbit(3, true, false, gold) : "")) + (!hold ? pos(162, 0, cost(free ? "0" : "\u22121")) : "") + (two ? pos(-163, 0, scale(1.2, text("\xD72", gold))) : "");
  }
  var scenes = { machine: machine2, cloud: cloud2, hive: hive2, planar: planar2, devout: devout2 };
  var orbitScale = (skill) => skill === 2 ? 0.48 : 0.66;
  function effectPreview(civ, skill) {
    const zoom = civ === "devout" && skill !== 4 ? orbitScale(skill) : 1;
    const shift = civ === "hive" && skill === 1 ? 25 : -24;
    const dx = civ === "cloud" && skill === 4 ? -x / 2 : 0;
    return `<svg class="civ-fx" viewBox="-256 -144 512 288" aria-hidden="true" focusable="false">
    <path d="${sky}" stroke="#bdd8ff" opacity=".57" stroke-width="1.5"/>
    <g stroke="#407295" stroke-opacity=".4" fill="none" stroke-width="1" transform="translate(${dx} ${shift}) scale(${zoom})">${grid(zoom)}</g>
    ${pos(0, shift, scenes[civ](skill))}
  </svg>`;
  }

  // beta-work/source/tools/frontier/web/lobby.effects.js
  var original = { ...scenes };
  var { machine: machine3, cloud: cloud3, hive: hive3 } = profiles;
  scenes.machine = (i) => {
    if (i === 0 || i >= 3) return original.machine(i ? i - 1 : 0);
    const pilot = focus(machine3.color) + unit("machine", 56, 90);
    if (i === 1) return pos(-x, 0, pilot) + pos(-2 * x, 0, stage("out", glyph.card, "fx-expired")) + repeat(3, (k) => pos(-x, 0, beam("M28 0L" + 2.4 * x + " " + (k - 1) * y, gold, k > 0))) + repeat(3, (k) => pos(1.4 * x, (k - 1) * y, unit(["cloud", "devout", "planar"][k], 46, -90))) + future(-x, 66, text("\xD73", gold));
    return pilot + pos(-2 * x, 0, focus(energy) + glyph.spentEnergy + route(x * 2, 0, energy)) + beam("M0 0H" + 2 * x, gold, true) + pos(2 * x, 0, focus(gold) + future(0, 0, scale(1.5, glyph.gear))) + future(-2 * x, 59, text("\u22121", hp), true) + future(2 * x, 59, text("+1", gold));
  };
  scenes.cloud = (i) => {
    if (i <= 1 || i === 4) return original.cloud(i === 4 ? 2 : i);
    const down = i === 3, origin = down ? -x : -2 * x;
    return pos(origin, 0, focus(cloud3.color) + scan("M0 0V-67") + pos(0, -67, down ? move(0, 67, unit("cloud", 55, 90)) : unit("cloud", 55, 90))) + pos(x, 0, hex(hp) + unit("machine", 50, -90)) + beam("M" + origin + " " + (down ? 0 : -67) + "L" + x + " 0", gold, true) + future(origin, 62, down ? cost("0") : glyph.sight) + damage(x, 60);
  };
  scenes.hive = (i) => {
    if (!i) return original.hive(0);
    if (i === 2) return pos(0, 47, original.hive(1));
    const c = hive3.color;
    if (i === 1) return pos(0, -40, focus(c) + unit("hive", 78)) + pos(-x, 39, move(x, 0, glyph.card)) + pos(x, 39, move(-x, 0, glyph.card)) + future(0, 39, scale(1.45, halo(gold, glyph.card) + scale(0.48, glyph.star)));
    if (i === 3) return stage("out", unit("hive-a", 72), "fx-expired") + hex(hp) + repeat(6, (k) => {
      const a = k * Math.PI / 3;
      return pos(x * Math.cos(a), x * Math.sin(a), stage("open", hex(hp, 0.35)));
    }) + stage("open", halo(hp, ring(x, hp))) + pos(x, 0, unit("machine", 48, -90)) + damage(x, 56, "\u22122");
    return pos(-x, 0, focus(c) + unit("hive-a", 72) + route(2 * x, 0, c)) + pos(0, -57, text("\u2264 5", c)) + pos(x, 0, hex(gold) + stage("out", '<use href="#wreck-sprite" x="-24" y="-24" width="48" height="48"/>', "fx-expired")) + future(x, 0, unit("hive-b", 72)) + future(x, 65, glyph.card);
  };
  scenes.devout = (i) => {
    if (i < 3) return original.devout(i ? i + 1 : 0);
    const gate = focus(gold) + tile(4, 50);
    if (i === 3) return pos(-2 * x, 0, gate) + pos(2 * x, 0, gate) + pos(-x, -65, unit("devout", 51) + glyph.card) + pos(0, 0, unit("cloud", 46)) + scan("M" + -2 * x + " 0H" + 2 * x) + beam("M" + -2 * x + " 0H" + 2 * x, hp, true) + damage(0, 64);
    return pos(-2 * x, 0, gate + route(3 * x, 0, energy) + move(3 * x, 0, unit("devout", 55, 90))) + pos(x, 0, hex(gold) + tile(0, 42)) + pos(2 * x, 0, tile(2, 59)) + future(-0.5 * x, 66, cost("\u22121"));
  };

  // beta-work/source/web_client/src/civ-picker.ts
  function makePicker(host, initial, onPick) {
    let id2 = initial;
    let showing = false;
    let skill = 0;
    let signature = "";
    let explicitlyChosen = false;
    let current;
    let reserved = /* @__PURE__ */ new Map();
    let locked = false;
    function draw() {
      const key = JSON.stringify([id2, showing, skill, isEnglish(), locked, Array.from(reserved), current?.civilizations?.[current.seat]]);
      if (key === signature) return;
      signature = key;
      const data = profiles[id2];
      const selected = data.skills[skill];
      const seq = civilizationIds.indexOf(id2) + 1;
      host.style.setProperty("--civ", data.color);
      const previewTitle = t("\u6280\u80FD\u6F14\u793A", "Ability preview");
      const skills = data.skills.map(([zh, en], i) => `<button type="button" data-skill="${i}" aria-pressed="${i === skill}">${t(zh, en)}</button>`);
      const focus2 = host.contains(document.activeElement) ? document.activeElement.dataset : void 0;
      host.innerHTML = `<header class="civ-heading"><h3>${t("\u9009\u62E9\u79CD\u65CF", "Choose a civilization")}</h3>
      <span>${locked ? t("\u5DF2\u9501\u5B9A", "Locked") : t("\u6BCF\u65CF\u9650\u4E00\u5E2D", "One pilot per civilization")}</span></header>
      <div class="civ-view ${showing ? "is-demo" : ""}">
        <button type="button" class="switch-demo" data-fx aria-pressed="${showing}">${showing ? t("\u2039 \u8FD4\u56DE\u539F\u753B", "\u2039 Back to artwork") : "\u25B7 &nbsp;" + previewTitle}</button>
        ${showing ? `<h2 class="skill-owner">${civName(id2)}</h2>
          <div class="skill-strip" role="group" aria-label="${civName(id2)} \xB7 ${previewTitle}">
            <small>${t("\u57FA\u7840\u6280\u80FD", "Base ability")}</small>${skills[0]}
            <small>${t("\u5929\u8D4B", "Talents")}</small>${skills.slice(1).join("")}
          </div>
          <div class="skill-stage">${effectPreview(id2, skill)}</div>
          <div class="skill-description" aria-live="polite"><b>${t(selected[0], selected[1])}</b>
          <span>${t(selected[2], selected[3])}</span></div>` : `<img class="civ-scene" alt="" src="${civArt(id2)}"/>
        ${id2 === "planar" ? '<button type="button" class="switch-demo planar-preview" data-planar-preview>' + t("\u67E5\u770B\u8230\u8239", "Inspect ship") + "</button>" : ""}
        <div class="civ-bio" aria-live="polite">
          <small>0${seq} &nbsp; / &nbsp; ${t(...data.title)}</small>
          <h2>${civName(id2)}</h2><p>${t(...data.story)}</p>
        </div>`}
      </div>
      <div class="civ-fleet" role="group" aria-label="${t("\u79CD\u65CF\u4E0E\u8230\u8239", "Civilizations and ships")}">
        ${civilizationIds.map((c) => {
        const holder = reserved.get(c);
        return `<button type="button" data-pick="${c}" data-race="${c === "devout" ? "devoted" : c}" style="--tint:${profiles[c].color}" aria-pressed="${c === id2}" ${holder || locked ? "disabled" : ""}>
            ${shipSprite(c)}<span>${civName(c)}</span>
            ${holder ? `<em>${t("\u5DF2\u9009", "Taken")} \xB7 0${holder[1]}</em>` : c === id2 ? '<i aria-hidden="true">\u2713</i>' : ""}
          </button>`;
      }).join("")}
      </div>
      <footer class="civ-foot"><span>${t("\u5F00\u5C40\u83B7\u5F97\u57FA\u7840\u6280\u80FD\u3002\u6BCF\u6512\u6EE1 4 \u70B9\u4F24\u5BB3\u70B9\u53EF\u5347\u7EA7\u4E00\u6B21\u3002", "Start with one ability. Earn an upgrade every 4 damage points.")}</span>
      ${current && !locked ? `<button type="button" data-apply-civ ${current.civilizations[current.seat] === id2 ? "disabled" : ""}>${current.civilizations[current.seat] === id2 ? t("\u5DF2\u9009\u7528", "Selected") : t("\u786E\u8BA4\u66F4\u6362", "Confirm change")}</button>` : ""}</footer>`;
      const query = focus2?.pick ? `[data-pick="${focus2.pick}"]` : focus2?.skill ? `[data-skill="${focus2.skill}"]` : focus2?.fx !== void 0 ? "[data-fx]" : "";
      if (query) host.querySelector(query)?.focus({ preventScroll: true });
    }
    host.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button || button.disabled) return;
      if (button.dataset.pick) {
        explicitlyChosen = true;
        id2 = button.dataset.pick;
        skill = 0;
        onPick();
      } else if ("fx" in button.dataset) showing = !showing;
      else if (button.dataset.skill !== void 0) {
        skill = Number(button.dataset.skill);
        signature = "";
      }
      draw();
    });
    return {
      get choice() {
        return id2;
      },
      sync(seat, roster, room, returning = false) {
        current = room;
        locked = !!room && room.occupied.length === 4 || !room && returning;
        const own = room?.seat;
        const source = room ?? roster;
        reserved = /* @__PURE__ */ new Map();
        for (const holder of source?.occupied ?? []) {
          const pick = source?.civilizations?.[holder];
          if (pick && holder !== own) reserved.set(pick, holder);
        }
        const suggested = source?.civilizations?.[own ?? seat] ?? defaultCivilizations[seat];
        if (locked || !explicitlyChosen || reserved.has(id2)) {
          const next = suggested && !reserved.has(suggested) ? suggested : civilizationIds.find((c) => !reserved.has(c));
          if (next !== id2) skill = 0;
          id2 = next;
        }
        draw();
      }
    };
  }

  // beta-work/source/game_engine/src/cards.ts
  var standard = (id2, name, copies, cost2, category, description, range) => ({ id: id2, name, deck: "standard", copies, cost: cost2, range, category, description });
  var premium = (id2, name, copies, cost2, category, description, range) => ({ id: id2, name, deck: "premium", copies, cost: cost2, range, category, description });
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
  var cardNames = new Map(Object.entries(CARD_DEFINITIONS).map(([id2, definition]) => [definition.name, cards[id2][0]]));

  // beta-work/source/web_client/src/room-lobby.ts
  var seats = ["p1", "p2", "p3", "p4"];
  var lastSeat = "p1";
  function rulebookLink() {
    return `<a class="rulebook-link" href="${t("https://github.com/167bohk/black-hole-artifact-playtest#readme", "./rules-en.html")}" target="_blank" rel="noopener noreferrer" title="${t("\u5728\u65B0\u6807\u7B7E\u9875\u6253\u5F00\u89C4\u5219\u4E66", "Open the rulebook in a new tab")}">
  <svg viewBox="0 0 20 18" width="16" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
    <path d="M10 4Q6 1 1 2v12q5-1 9 2 4-3 9-2V2q-5-1-9 2v12"/>
  </svg>${t("\u89C4\u5219\u4E66", "Rulebook")}</a>`;
  }
  function openRoomLobby(room) {
    const opener = document.activeElement instanceof HTMLButtonElement ? document.activeElement : void 0;
    const dialog = document.createElement("dialog");
    dialog.className = "room-lobby";
    dialog.setAttribute("aria-labelledby", "room-lobby-title");
    const labels = [];
    function label(zh, en) {
      return `<span data-room-label="${labels.push([zh, en]) - 1}">${t(zh, en)}</span>`;
    }
    let renderedEnglish = isEnglish();
    const choosing = !room.view || room.view.occupied.length < 4;
    dialog.classList.toggle("choosing-civ", choosing);
    dialog.innerHTML = `${choosing ? '<section class="civ-picker"></section>' : ""}<section class="room-form">
      <header class="room-form-heading">
        <h2 id="room-lobby-title">${room.view ? label("\u623F\u95F4\u83DC\u5355", "Room Menu") : label("\u8054\u673A\u623F\u95F4", "Play Online")}</h2>
        ${rulebookLink()}
        ${languageButton()}
        <button type="button" data-close-room aria-label="${t("\u5173\u95ED\u623F\u95F4\u83DC\u5355", "Close room menu")}">${label("\u5173\u95ED", "Close")}</button>
      </header>
      ${room.view ? "" : `<p>${label("\u521B\u5EFA\u623F\u95F4\u540E\uFF0C\u628A\u9080\u8BF7\u94FE\u63A5\u53D1\u7ED9\u670B\u53CB\u3002\u60F3\u4E00\u4E2A\u4EBA\u73A9\uFF0C\u4E5F\u53EF\u4EE5\u7528\u7535\u8111\u8865\u9F50\u5176\u4F59\u4E09\u4E2A\u5EA7\u4F4D\u3002", "Create a room and share the invite link with friends. To play solo, fill the other three seats with bots.")}</p>`}
      <form data-seating-form>
        <label>${label("\u623F\u95F4\u7801", "Room Code")}<input name="code" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>
        <label>${label("\u4F60\u7684\u5EA7\u4F4D", "Your Seat")}<select name="seat">${seats.map((seat2) => `<option value="${seat2}" ${lastSeat === seat2 ? "selected" : ""}></option>`).join("")}</select></label>
        <div class="controls">
          <button type="submit"></button>
          <button type="button" data-create>${label("\u521B\u5EFA\u623F\u95F4", "Create Room")}</button>
        </div>
      </form>
      <p class="room-notice" aria-live="polite"></p>
      <div class="controls"><button type="button" data-resume hidden></button></div>
    </section>`;
    const picker = choosing ? makePicker(dialog.querySelector(".civ-picker"), room.view ? civilizationOf(room.view, room.view.seat) : "machine", seatLabels) : void 0;
    dialog.addEventListener("click", async (event) => {
      if (!picker || !room.view || code.value.trim().toUpperCase() !== room.view.code || !event.target.closest("[data-apply-civ]") || room.busy) return;
      const requested = picker.choice;
      await room.chooseCivilization(requested);
      if (room.view && civilizationOf(room.view, room.view.seat) === requested) room.closeLobby();
    });
    const form = dialog.querySelector("[data-seating-form]");
    const code = form.elements.namedItem("code");
    const seat = form.elements.namedItem("seat");
    const notice = dialog.querySelector(".room-notice");
    const placeholder = () => t("\u8F93\u5165\u597D\u53CB\u5206\u4EAB\u7684\u623F\u95F4\u7801", "Enter the shared room code");
    code.placeholder = placeholder();
    code.value = room.lobbyCode;
    const join = form.querySelector('button[type="submit"]');
    const resume = dialog.querySelector("[data-resume]");
    const create = dialog.querySelector("[data-create]");
    const dismiss = dialog.querySelector("[data-close-room]");
    const settingsForm = dialog.querySelector("[data-room-settings]");
    const pace = settingsForm?.querySelector("[data-bot-step]");
    const seconds = settingsForm?.querySelector("[data-response-seconds]");
    const save = settingsForm?.querySelector("[data-save-settings]");
    const feedback = settingsForm?.querySelector("[data-settings-feedback]");
    let editingSettings = false;
    function updateSettings() {
      if (!settingsForm || !pace || !seconds || !save || !feedback) return;
      const view = room.view;
      settingsForm.hidden = !view;
      if (!view) return;
      const canEdit = view.hostSeat === view.seat;
      const current = view.settings ?? defaultRoomSettings;
      if (!editingSettings || !canEdit) {
        pace.value = String(current.botStepMs);
        seconds.value = String(current.responseSeconds);
      }
      pace.disabled = seconds.disabled = !canEdit || room.busy;
      save.hidden = !canEdit;
      settingsForm.querySelector("[data-settings-readonly]").hidden = canEdit;
      save.disabled = room.busy || Number(pace.value) === current.botStepMs && seconds.valueAsNumber === current.responseSeconds;
    }
    if (settingsForm && pace && seconds && feedback) {
      settingsForm.oninput = () => {
        editingSettings = true;
        feedback.textContent = "";
        updateSettings();
      };
      settingsForm.onsubmit = async (event) => {
        event.preventDefault();
        if (!settingsForm.reportValidity()) return;
        const accepted = await room.saveSettings({ botStepMs: Number(pace.value), responseSeconds: seconds.valueAsNumber });
        if (accepted) {
          editingSettings = false;
          feedback.textContent = t("\u5DF2\u4E3A\u5168\u623F\u95F4\u4FDD\u5B58", "Saved for everyone");
          updateSettings();
        }
      };
    }
    let lookup;
    let lookupVersion = 0;
    let seatInfo;
    let localNotice;
    function showNotice(local) {
      localNotice = local;
      notice.textContent = local ? local() : room.busy ? t("\u6B63\u5728\u8FDE\u63A5\u2026", "Connecting\u2026") : room.notice;
    }
    const currentRoom = () => room.view?.code === code.value.trim().toUpperCase() ? room.view : void 0;
    function seatLabels() {
      const current = currentRoom();
      const roster = current ?? seatInfo;
      const choices = { ...defaultCivilizations, ...roster?.civilizations };
      const draft = picker?.choice;
      if (draft && seat.value && (!returning || current)) {
        const vacant = seats.find((id2) => choices[id2] === draft && !roster?.occupied.includes(id2));
        if (vacant) choices[vacant] = choices[seat.value];
        choices[seat.value] = draft;
      }
      for (const option of Array.from(seat.options)) {
        const id2 = option.value;
        const civ = choices[id2];
        const name = pilotLabel(id2, civ);
        const occupied = roster?.occupied.includes(id2);
        option.disabled = !!occupied && current?.seat !== id2;
        const role = roster?.botSeats?.includes(id2) ? t("\u7535\u8111", "Bot") : occupied ? t("\u771F\u4EBA\u5DF2\u5165\u5EA7", "Player") : t("\u7A7A\u4F4D", "Open");
        option.textContent = roster ? `${name} \xB7 ${role}` : name;
        option.style.color = profiles[civ].color;
      }
      seat.style.color = seat.selectedOptions[0]?.style.color ?? "";
    }
    let returning = false;
    function syncPicker() {
      picker?.sync(seat.value, seatInfo, currentRoom(), returning);
      seatLabels();
      const container = dialog.querySelector(".civ-picker");
      if (container) container.inert = room.busy;
    }
    function joinLabel() {
      join.textContent = returning ? t("\u56DE\u5230\u6211\u7684\u5EA7\u4F4D", "Return to My Seat") : t("\u52A0\u5165\u623F\u95F4", "Join Room");
    }
    function refreshSeats() {
      clearTimeout(lookup);
      const version = ++lookupVersion;
      seatInfo = void 0;
      const requested = code.value.trim().toUpperCase();
      const savedSeat = room.savedSeatFor(requested);
      resume.hidden = !room.resumable || requested === room.resumable;
      returning = requested === room.resumable || !!savedSeat;
      joinLabel();
      if (returning) {
        join.disabled = room.busy;
        if (savedSeat) seat.value = savedSeat;
        syncPicker();
        seat.disabled = true;
        return;
      }
      syncPicker();
      join.disabled = room.busy || !requested;
      seat.disabled = room.busy;
      if (!/^[A-Z0-9]{8}$/.test(requested) || room.busy) return;
      join.disabled = true;
      lookup = window.setTimeout(async () => {
        try {
          const info = await room.seats(requested);
          if (!dialog.open || version !== lookupVersion) return;
          seatInfo = info;
          const { occupied } = info;
          if (occupied.includes(seat.value)) {
            seat.value = seats.find((id2) => !occupied.includes(id2)) ?? "";
            if (seat.value) lastSeat = seat.value;
          }
          syncPicker();
          join.disabled = occupied.length === seats.length;
          if (join.disabled) showNotice(() => t("\u56DB\u4E2A\u5EA7\u4F4D\u5DF2\u6EE1\u3002", "All four seats are taken."));
        } catch {
          if (dialog.open && version === lookupVersion) join.disabled = false;
        }
      }, 250);
    }
    code.addEventListener("input", () => {
      room.lobbyCode = code.value;
      showNotice(() => "");
      refreshSeats();
    });
    let priorBusy;
    let priorSession;
    let priorNotice;
    function updateLanguage() {
      if (renderedEnglish === isEnglish()) return;
      renderedEnglish = isEnglish();
      dialog.querySelectorAll("[data-room-label]").forEach((node) => {
        node.textContent = t(...labels[Number(node.dataset.roomLabel)]);
      });
      dialog.querySelector(".rulebook-link").outerHTML = rulebookLink();
      const toggle = dialog.querySelector("[data-language-toggle]");
      const focused = document.activeElement === toggle;
      toggle.outerHTML = languageButton();
      if (focused) dialog.querySelector("[data-language-toggle]").focus({ preventScroll: true });
      dismiss.setAttribute("aria-label", t("\u5173\u95ED\u623F\u95F4\u83DC\u5355", "Close room menu"));
      code.placeholder = placeholder();
      if (pace) for (const option of Array.from(pace.options)) {
        option.textContent = `${Number(option.value) / 1e3} ${t("\u79D2", "s")}`;
      }
      if (feedback?.textContent) feedback.textContent = t("\u5DF2\u4E3A\u5168\u623F\u95F4\u4FDD\u5B58", "Saved for everyone");
      joinLabel();
      showNotice(localNotice);
      priorNotice = room.notice;
    }
    function update() {
      updateLanguage();
      syncPicker();
      updateSettings();
      dialog.classList.toggle("room-entrance", !room.view);
      dismiss.hidden = !room.view;
      if (room.notice !== priorNotice || room.busy !== priorBusy) {
        showNotice();
        priorNotice = room.notice;
      }
      resume.textContent = room.resumable ? t(`\u8FD4\u56DE\u623F\u95F4 ${room.resumable} \u7684\u5EA7\u4F4D`, `Resume in ${room.resumable}`) : "";
      if (room.busy === priorBusy && room.resumable === priorSession) return;
      priorBusy = room.busy;
      priorSession = room.resumable;
      code.disabled = create.disabled = resume.disabled = dismiss.disabled = room.busy;
      refreshSeats();
    }
    seat.addEventListener("change", () => {
      lastSeat = seat.value;
      syncPicker();
    });
    form.onsubmit = (event) => {
      event.preventDefault();
      const value = code.value.trim().toUpperCase();
      if (!/^[A-Z0-9]{8}$/.test(value)) {
        showNotice(() => t("\u8BF7\u8F93\u5165\u597D\u53CB\u5206\u4EAB\u7684\u623F\u95F4\u7801\u3002", "Enter the room code your friend shared."));
        code.focus();
        return;
      }
      void room.join(seat.value, value, picker?.choice);
    };
    create.addEventListener("click", () => void room.join(seat.value || "p1", void 0, picker?.choice));
    resume.addEventListener("click", () => void room.resume());
    dismiss.addEventListener("click", () => room.closeLobby());
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      room.closeLobby();
    });
    let beganOnBackdrop = false;
    function outside(event) {
      const rect = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom);
    }
    dialog.onpointerdown = (event) => {
      beganOnBackdrop = outside(event);
    };
    dialog.onclick = (event) => {
      if (beganOnBackdrop && outside(event)) room.closeLobby();
    };
    document.body.append(dialog);
    update();
    dialog.showModal();
    if (!room.busy) (room.view ? dismiss : code.value ? seat : create).focus({ preventScroll: true });
    return {
      inRoom: !!room.view,
      update,
      close() {
        clearTimeout(lookup);
        dialog.close();
        dialog.remove();
        if (!document.querySelector("dialog:modal")) {
          const target = opener?.isConnected ? opener : document.querySelector("[data-lobby]");
          target?.focus({ preventScroll: true });
        }
      }
    };
  }
  var lobbyDialog;
  function syncRoomLobby(room) {
    if (!room.lobby) {
      lobbyDialog?.close();
      lobbyDialog = void 0;
    } else if (lobbyDialog && lobbyDialog.inRoom === !!room.view) {
      lobbyDialog.update();
    } else {
      lobbyDialog?.close();
      lobbyDialog = openRoomLobby(room);
    }
  }

  // beta-work/source/web_client/src/table-art.ts
  var orbitMark = '<svg class="orbit-mark" aria-hidden="true" viewBox="0 0 66 55"><path fill="currentColor" d="M6 40c-8-7 7-22 27-28C52 6 61 8 60 13c-2 7-12 12-18 15 7-6 12-11 11-13-2-3-15 0-27 6-12 7-18 13-15 16 4 4 19-1 33-9C31 40 12 46 6 40Z"/><path fill="currentColor" d="M18 26c-1-11 8-20 19-21 9 0 17 5 20 12-7 9-21 18-34 21-3-2-5-7-5-12Zm11 14c10-3 20-9 29-16 0 10-9 20-20 20-4 0-7-1-9-4Z"/><path fill="#ff594a" d="m54 42 3-5 1 5 5 1-5 2-1 5-2-5-4-1Z"/></svg>';
  return __toCommonJS(stdin_exports);
})();
