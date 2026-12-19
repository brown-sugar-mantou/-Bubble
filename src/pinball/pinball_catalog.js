// src/pinball/pinball_catalog.js
// 層級 1：靜態規格目錄（Catalog）
// 支援 2.5D 去背切圖立牌（sprite25d）、Toon+描邊程式化（procedural）、以及 .glb 3D 模型熱替換
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const BALL_TYPES = Object.freeze({
    soda: {
      id: "soda", name: "基礎蘇打珠", emoji: "🫧",
      radius: 0.29, scoreMult: 1.0, coinBonus: 0,
      color: 0x38e4d9, glowHex: "#38bdf8",
      spritePath: "assets/sliced/pinball/ball_soda.png",
    },
    gold: {
      id: "gold", name: "金色強化珠", emoji: "🌟",
      radius: 0.30, scoreMult: 2.0, coinBonus: 2,
      color: 0xfbbf24, glowHex: "#fbbf24",
      spritePath: "assets/sliced/pinball/ball_gold.png",
    },
    aqua: {
      id: "aqua", name: "雪崩瀑布珠", emoji: "🌊",
      radius: 0.28, scoreMult: 1.2, coinBonus: 1,
      color: 0x38bdf8, glowHex: "#22d3ee",
      spritePath: "assets/sliced/pinball/ball_aqua.png",
    },
    bomb: {
      id: "bomb", name: "爆裂彈珠", emoji: "💣",
      radius: 0.32, scoreMult: 1.6, coinBonus: 2,
      splashAdjacentHoles: true,
      color: 0x334155, glowHex: "#f97316",
      spritePath: "assets/sliced/pinball/ball_bomb.png",
    },
    rainbow: {
      id: "rainbow", name: "彩虹充能珠", emoji: "🌈",
      radius: 0.30, scoreMult: 1.6, coinBonus: 1,
      permanentCharge: 1,
      color: 0xf472b6, glowHex: "#f472b6",
      spritePath: "assets/sliced/pinball/ball_rainbow.png",
    },
    starfish: {
      id: "starfish", name: "海星大獎珠", emoji: "⭐",
      radius: 0.32, scoreMult: 2.6, coinBonus: 4,
      extraLivesInHole: 1, isJackpot: true,
      color: 0xfb7185, glowHex: "#fde047",
      spritePath: "assets/sliced/pinball/ball_starfish.png",
    },
  });

  // 左側 game.js 傳入的彈珠代稱對映
  const BALL_ALIAS = Object.freeze({
    basic: "soda",
    avalanche: "aqua",
    soda: "soda",
    gold: "gold",
    aqua: "aqua",
    bomb: "bomb",
    rainbow: "rainbow",
    starfish: "starfish",
  });

  /** 分數洞目錄（落洞螺旋吸入計分並消失） */
  const HOLE_CATALOG = Object.freeze({
    hole_mid_score: {
      id: "hole_mid_score", kind: "hole", tags: ["hole_mid"],
      emoji: "🔵", name: "蘇打懸賞洞",
      desc: "中段分數洞，點亮全部中段洞即觸發 BINGO 大獎！",
      buyCost: 40, maxLv: 10, upgradeBaseCost: 25, upgradeCostScale: 1.55,
      baseScore: 260, scorePerLv: 90, baseCoins: 2, coinsPerLv: 0.6,
      baseRadius: 0.56, magnetRange: 1.18, magnetPull: 4.8, feverGain: 7,
      color: 0x38bdf8, effect: "score", shortTag: "",
    },
    hole_mid_split: {
      id: "hole_mid_split", kind: "hole", tags: ["hole_mid", "hole_core"],
      emoji: "🐚", name: "貝殼分裂洞",
      desc: "落洞得分消失後，立刻從頂部蘇打管多噴 2 顆雪崩珠！",
      buyCost: 85, maxLv: 8, upgradeBaseCost: 45, upgradeCostScale: 1.65,
      baseScore: 320, scorePerLv: 110, baseCoins: 2, coinsPerLv: 0.6,
      baseRadius: 0.60, magnetRange: 1.28, magnetPull: 5.5, feverGain: 10,
      splitCount: 2, color: 0xf472b6, effect: "split", shortTag: "⚡×2",
    },
    hole_mid_shell_jackpot: {
      id: "hole_mid_shell_jackpot", kind: "hole", tags: ["hole_core"],
      emoji: "👑", name: "珍珠貝殼大獎洞",
      desc: "超高分核心洞！左側高連擊或 Fever 時貝殼全開、吸力暴增",
      buyCost: 130, maxLv: 10, upgradeBaseCost: 55, upgradeCostScale: 1.68,
      baseScore: 950, scorePerLv: 300, baseCoins: 5, coinsPerLv: 1.4,
      baseRadius: 0.62, magnetRange: 1.45, magnetPull: 6.5, feverGain: 15,
      color: 0xfde047, effect: "jackpot", shortTag: "👑",
    },
    hole_mid_ammo: {
      id: "hole_mid_ammo", kind: "hole", tags: ["hole_mid"],
      emoji: "🫧", name: "回充氣泡洞",
      desc: "每落入 2 顆彈珠，透過回流管返還左側 +1 發射球（限時 +2s）！",
      buyCost: 95, maxLv: 8, upgradeBaseCost: 45, upgradeCostScale: 1.6,
      baseScore: 220, scorePerLv: 75, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.56, magnetRange: 1.20, magnetPull: 5.0, feverGain: 8,
      triggerEvery: 2, color: 0x34d399, effect: "ammo", shortTag: "🫧+1",
    },
    hole_bottom_basic: {
      id: "hole_bottom_basic", kind: "hole", tags: ["hole_bottom"],
      emoji: "🌊", name: "海岸保底洞",
      desc: "底層標準結算洞，穩定累積分數與金幣",
      buyCost: 30, maxLv: 10, upgradeBaseCost: 20, upgradeCostScale: 1.5,
      baseScore: 150, scorePerLv: 55, baseCoins: 1, coinsPerLv: 0.4,
      baseRadius: 0.66, magnetRange: 1.15, magnetPull: 5.6, feverGain: 5,
      color: 0x2dd4bf, effect: "score", shortTag: "",
    },
    hole_bottom_fever: {
      id: "hole_bottom_fever", kind: "hole", tags: ["hole_bottom"],
      emoji: "🔥", name: "狂熱能量洞",
      desc: "落洞提供 +22% 大量 Fever 能量，快速點燃雙機台狂熱",
      buyCost: 70, maxLv: 8, upgradeBaseCost: 35, upgradeCostScale: 1.6,
      baseScore: 200, scorePerLv: 65, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.66, magnetRange: 1.22, magnetPull: 5.8, feverGain: 22,
      color: 0xa855f7, effect: "fever", shortTag: "🔥",
    },
    hole_bottom_gold: {
      id: "hole_bottom_gold", kind: "hole", tags: ["hole_bottom", "hole_gold"],
      emoji: "💰", name: "黃金大獎洞",
      desc: "底層中央黃金洞，超高分數倍率與金幣回饋",
      buyCost: 115, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.68,
      baseScore: 850, scorePerLv: 280, baseCoins: 5, coinsPerLv: 1.5,
      baseRadius: 0.72, magnetRange: 1.38, magnetPull: 6.8, feverGain: 12,
      color: 0xf59e0b, effect: "gold", shortTag: "👑",
    },
    hole_bottom_bomb_feed: {
      id: "hole_bottom_bomb_feed", kind: "hole", tags: ["hole_bottom"],
      emoji: "💣", name: "炸彈補給洞",
      desc: "每落入 2 顆彈珠，透過回流管把左盤面 1 顆泡泡變成炸彈！",
      buyCost: 100, maxLv: 8, upgradeBaseCost: 45, upgradeCostScale: 1.62,
      baseScore: 220, scorePerLv: 75, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.66, magnetRange: 1.20, magnetPull: 5.8, feverGain: 7,
      triggerEvery: 2, color: 0xf97316, effect: "bomb_feed", shortTag: "💣",
    },
  });

  /** 導流與倍率機關目錄（彈珠經過不消失，賦予倍率、金幣或往中央導流） */
  const GADGET_CATALOG = Object.freeze({
    gadget_rainbow_arch: {
      id: "gadget_rainbow_arch", kind: "gadget", tags: ["gadget_top", "gadget_any"],
      emoji: "🌈", name: "彩虹倍率拱門",
      desc: "彈珠穿過後，本次落洞分數倍率 ×2（隨等級提升）",
      buyCost: 75, maxLv: 8, upgradeBaseCost: 40, upgradeCostScale: 1.65,
      triggerRadius: 0.88, cooldown: 0.45, baseMult: 2.0, multPerLv: 0.4,
      effect: "multiply", color: 0xf472b6,
    },
    gadget_soda_vortex: {
      id: "gadget_soda_vortex", kind: "gadget", tags: ["gadget_mid", "gadget_any"],
      emoji: "🌀", name: "蘇打漩渦導流盤",
      desc: "將經過的彈珠往中央黃金洞路線彎曲導流並加速",
      buyCost: 65, maxLv: 8, upgradeBaseCost: 35, upgradeCostScale: 1.6,
      triggerRadius: 1.05, cooldown: 0.25, pullStrength: 9.5, pullPerLv: 1.8,
      effect: "vortex_center", color: 0x06b6d4,
    },
    gadget_coin_wheel: {
      id: "gadget_coin_wheel", kind: "gadget", tags: ["gadget_top", "gadget_mid", "gadget_any"],
      emoji: "🪙", name: "黃金水車轉輪",
      desc: "彈珠擦過即轉動水車並噴出金幣、同時使彈珠倍率 +0.25×",
      buyCost: 80, maxLv: 8, upgradeBaseCost: 40, upgradeCostScale: 1.62,
      triggerRadius: 0.80, cooldown: 0.35, baseCoins: 2, coinsPerLv: 1,
      effect: "coin_spin", color: 0xfbbf24,
    },
    gadget_crystal_ramp: {
      id: "gadget_crystal_ramp", kind: "gadget", tags: ["gadget_mid", "gadget_any"],
      emoji: "⚡", name: "水晶彈性斜板",
      desc: "將偏外側的彈珠強力彈回中央核心洞，並賦予 ×1.35 倍率",
      buyCost: 65, maxLv: 6, upgradeBaseCost: 30, upgradeCostScale: 1.55,
      triggerRadius: 0.76, cooldown: 0.22, kickForce: 9.5, kickPerLv: 1.2,
      effect: "redirect_center", color: 0x38bdf8,
    },
  });

  const ITEM_CATALOG = Object.freeze(Object.assign({}, HOLE_CATALOG, GADGET_CATALOG));

  const GLOBAL_UPGRADES = Object.freeze({
    holeRadius: {
      id: "holeRadius", name: "🕳️ 擴大洞口",
      maxLv: 10, baseCost: 30, costScale: 1.6, perLv: 0.04,
      desc: (lv) => `所有分數洞捕獲半徑 +${Math.round(lv * 4)}%`,
    },
    magnetForce: {
      id: "magnetForce", name: "🧲 洞口磁吸",
      maxLv: 10, baseCost: 35, costScale: 1.65, perLv: 0.14,
      desc: (lv) => `彈珠靠近洞口時的吸入引力 +${Math.round(lv * 14)}%`,
    },
    holeGrowth: {
      id: "holeGrowth", name: "📈 落洞疊加成長",
      maxLv: 10, baseCost: 40, costScale: 1.7, perLv: 30,
      desc: (lv) => `每落洞 1 球，該洞本關永久額外 +${40 + lv * 30} 基礎分`,
    },
    goalieAssist: {
      id: "goalieAssist", name: "🐾 寵物守門反彈",
      maxLv: 8, baseCost: 45, costScale: 1.72, perLv: 0.08,
      desc: (lv) => lv === 0 ? "解鎖底部夥伴自動救回偏向外側低分區的彈珠" : `夥伴底部守門觸發率 ${Math.min(88, 24 + lv * 8)}%`,
    },
    feverDuration: {
      id: "feverDuration", name: "🌈 彩虹彈簧床時長",
      maxLv: 8, baseCost: 50, costScale: 1.75, perLv: 1.2,
      desc: (lv) => `狂熱彩虹彈簧床持續 ${(7 + lv * 1.2).toFixed(1)} 秒`,
    },
  });

  /**
   * 視覺工廠註冊表（預設啟用已切好的 2.5D 手繪立牌去色塊化，日後可逐個切換 mode: "glb"）
   */
  const VISUAL_REGISTRY = {
    hole_mid_score:         { mode: "procedural", scale: 1.0 },
    hole_mid_split:         { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_shell_splitter.png", glbPath: null, scale: 0.95, crestOffsetZ: -0.52 },
    hole_mid_shell_jackpot: { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_shell_splitter.png", glbPath: null, scale: 1.05, crestOffsetZ: -0.55 },
    hole_mid_ammo:          { mode: "procedural", scale: 1.0 },
    hole_bottom_basic:      { mode: "procedural", scale: 1.0 },
    hole_bottom_fever:      { mode: "procedural", scale: 1.0 },
    hole_bottom_gold:       { mode: "procedural", scale: 1.06 },
    hole_bottom_bomb_feed:  { mode: "procedural", scale: 1.0 },
    gadget_rainbow_arch:    { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_rainbow_arch.png", glbPath: null, scale: 1.25 },
    gadget_soda_vortex:     { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_vortex.png", glbPath: null, scale: 1.20 },
    gadget_coin_wheel:      { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_coin_wheel.png", glbPath: null, scale: 1.15 },
    gadget_crystal_ramp:    { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_lightning_pin.png", glbPath: null, scale: 1.15 },
  };

  const THEME_SKINS = Object.freeze({
    light: {
      id: "light", name: "蘇打海灘白晝",
      frameHex: 0xf4e4c1, trimHex: 0xd9a85c, outlineHex: 0x5c3d28,
      pegHex: 0xfff3d6, pipeHex: 0x38bdf8,
      ambientIntensity: 1.0, dirIntensity: 1.05, emissiveBoost: 0.30,
    },
    dark: {
      id: "dark", name: "星夜藍晶極光",
      frameHex: 0x1b2644, trimHex: 0xc2a878, outlineHex: 0x0b1024,
      pegHex: 0x93c5fd, pipeHex: 0x22d3ee,
      ambientIntensity: 0.65, dirIntensity: 0.85, emissiveBoost: 0.85,
    },
  });

  Pinball.BALL_TYPES = BALL_TYPES;
  Pinball.BALL_ALIAS = BALL_ALIAS;
  Pinball.HOLE_CATALOG = HOLE_CATALOG;
  Pinball.GADGET_CATALOG = GADGET_CATALOG;
  Pinball.ITEM_CATALOG = ITEM_CATALOG;
  Pinball.GLOBAL_UPGRADES = GLOBAL_UPGRADES;
  Pinball.VISUAL_REGISTRY = VISUAL_REGISTRY;
  Pinball.THEME_SKINS = THEME_SKINS;
})(window);
