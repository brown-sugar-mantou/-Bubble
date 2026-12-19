// src/pinball/pinball_catalog.js
// 層級 1：靜態規格目錄（v2：四大職能模組分類、4 種碰撞原語、Lv.5/Lv.10 質變詞條、三層 3D 結構規範）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  /** 模組四大職能分類（供商店分組與規格檢索） */
  const MODULE_CATEGORIES = Object.freeze([
    { id: "scoring_hole", name: "🕳️ A. 得分結算洞", color: "#f59e0b", desc: "吃球計分並使彈珠消失，涵蓋成長、電容爆發、貝殼開關與雙向回流" },
    { id: "relay_hole",   name: "🚀 B. 繁殖與接力洞", color: "#ec4899", desc: "進洞得分後觸發分裂、跨洞傳送或精準砲射接力，延長球海懸念" },
    { id: "routing_gadget", name: "⚡ C. 軌跡與乘區機關", color: "#0ea5e9", desc: "不吃球！專職斜板導向、拱門疊乘、漩渦穩球與水車撥球淘金" },
  ]);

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

  /** A & B 類：分數洞與繁殖接力洞（collider: "hole"） */
  const HOLE_CATALOG = Object.freeze({
    // --- A. 得分結算洞 ---
    hole_mid_score: {
      id: "hole_mid_score", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_mid"], emoji: "🔵", name: "蘇打懸賞洞",
      desc: "中段標準分數洞，點亮全部中段洞即觸發 BINGO 大獎！",
      buyCost: 40, maxLv: 10, upgradeBaseCost: 25, upgradeCostScale: 1.55,
      baseScore: 260, scorePerLv: 90, baseCoins: 2, coinsPerLv: 0.6,
      baseRadius: 0.56, magnetRange: 1.18, magnetPull: 4.8, feverGain: 7,
      color: 0x38bdf8, effect: "score", shortTag: "",
      perks: {
        5: "Lv.5 詞條：每次落洞額外 +3% Fever 能量",
        10: "Lv.10 覺醒：本洞落洞成長步幅 ×1.5",
      },
    },
    hole_mid_shell_jackpot: {
      id: "hole_mid_shell_jackpot", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_core"], emoji: "👑", name: "珍珠貝殼大獎洞",
      desc: "開關狀態洞：左側連擊或 Fever 時貝殼全開並暴增磁吸！",
      buyCost: 130, maxLv: 10, upgradeBaseCost: 55, upgradeCostScale: 1.68,
      baseScore: 950, scorePerLv: 300, baseCoins: 5, coinsPerLv: 1.4,
      baseRadius: 0.62, magnetRange: 1.45, magnetPull: 6.5, feverGain: 15,
      color: 0xfde047, effect: "jackpot", shortTag: "👑",
      perks: {
        5: "Lv.5 詞條：貝殼開蓋持續時間額外 +2.5 秒",
        10: "Lv.10 覺醒：開蓋期間落洞分數額外 ×1.5",
      },
    },
    hole_mid_ammo: {
      id: "hole_mid_ammo", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_mid"], emoji: "🫧", name: "回充氣泡洞",
      desc: "每落入 2 顆彈珠，透過回流管返還左側 +1 發射球（限時 +2s）",
      buyCost: 95, maxLv: 10, upgradeBaseCost: 45, upgradeCostScale: 1.6,
      baseScore: 220, scorePerLv: 75, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.56, magnetRange: 1.20, magnetPull: 5.0, feverGain: 8,
      triggerEvery: 2, color: 0x34d399, effect: "ammo", shortTag: "🫧+1",
      perks: {
        5: "Lv.5 詞條：觸發回充時額外獲得 +250 獎勵分",
        10: "Lv.10 覺醒：回充門檻縮短為每 1 顆即返還（單關最多回 10 球）",
      },
    },
    hole_bottom_basic: {
      id: "hole_bottom_basic", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "🌊", name: "海岸保底洞",
      desc: "底層標準結算洞，穩定累積分數與金幣",
      buyCost: 30, maxLv: 10, upgradeBaseCost: 20, upgradeCostScale: 1.5,
      baseScore: 150, scorePerLv: 55, baseCoins: 1, coinsPerLv: 0.4,
      baseRadius: 0.66, magnetRange: 1.15, magnetPull: 5.6, feverGain: 5,
      color: 0x2dd4bf, effect: "score", shortTag: "",
      perks: {
        5: "Lv.5 詞條：捕獲半徑額外 +12%",
        10: "Lv.10 覺醒：每次落洞額外附帶 +2 金幣",
      },
    },
    hole_bottom_capacitor: {
      id: "hole_bottom_capacitor", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "🔋", name: "蓄能電容洞",
      desc: "前 4 球各給 50% 分並存進電容；第 5 球觸發 ×3.2 全場光柱大爆發！",
      buyCost: 110, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.66,
      baseScore: 340, scorePerLv: 115, baseCoins: 2, coinsPerLv: 0.7,
      baseRadius: 0.68, magnetRange: 1.28, magnetPull: 6.2, feverGain: 10,
      chargeMax: 5, burstMult: 3.2,
      color: 0x06b6d4, effect: "capacitor", shortTag: "🔋",
      perks: {
        5: "Lv.5 詞條：蓄能爆發門檻從 5 球縮短為 4 球！",
        10: "Lv.10 覺醒：爆發倍率升至 ×4.2 並額外震響相鄰底層洞",
      },
    },
    hole_bottom_fever: {
      id: "hole_bottom_fever", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "🔥", name: "狂熱能量洞",
      desc: "落洞提供 +22% 大量 Fever 能量，快速點燃雙機台彩虹彈簧床",
      buyCost: 70, maxLv: 10, upgradeBaseCost: 35, upgradeCostScale: 1.6,
      baseScore: 200, scorePerLv: 65, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.66, magnetRange: 1.22, magnetPull: 5.8, feverGain: 22,
      color: 0xa855f7, effect: "fever", shortTag: "🔥",
      perks: {
        5: "Lv.5 詞條：Fever 能量獲得量提升至 +30%",
        10: "Lv.10 覺醒：Fever 期間本洞落洞分數額外 ×1.6",
      },
    },
    hole_bottom_gold: {
      id: "hole_bottom_gold", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom", "hole_gold"], emoji: "💰", name: "黃金大獎洞",
      desc: "底層中央黃金洞，超高分數倍率與金幣回饋",
      buyCost: 115, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.68,
      baseScore: 850, scorePerLv: 280, baseCoins: 5, coinsPerLv: 1.5,
      baseRadius: 0.72, magnetRange: 1.38, magnetPull: 6.8, feverGain: 12,
      color: 0xf59e0b, effect: "gold", shortTag: "👑",
      perks: {
        5: "Lv.5 詞條：落洞有 22% 機率透過回流管返還 +1 發射球",
        10: "Lv.10 覺醒：本洞最終結算分數額外 ×1.45",
      },
    },
    hole_bottom_bomb_feed: {
      id: "hole_bottom_bomb_feed", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "💣", name: "炸彈補給洞",
      desc: "每落入 2 顆彈珠，透過回流管把左盤面 1 顆泡泡變成炸彈！",
      buyCost: 100, maxLv: 10, upgradeBaseCost: 45, upgradeCostScale: 1.62,
      baseScore: 220, scorePerLv: 75, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.66, magnetRange: 1.20, magnetPull: 5.8, feverGain: 7,
      triggerEvery: 2, color: 0xf97316, effect: "bomb_feed", shortTag: "💣",
      perks: {
        5: "Lv.5 詞條：每次落洞額外波及鄰近洞口 30% 基礎分",
        10: "Lv.10 覺醒：補給門檻縮短為每 1 球即送 1 顆左盤炸彈",
      },
    },

    // --- B. 繁殖與接力洞 ---
    hole_mid_split: {
      id: "hole_mid_split", kind: "hole", category: "relay_hole", collider: "hole",
      tags: ["hole_mid", "hole_core"], emoji: "🐚", name: "貝殼分裂洞",
      desc: "落洞得分消失後，立刻從洞口兩側噴出 2 顆高速子球！",
      buyCost: 85, maxLv: 10, upgradeBaseCost: 45, upgradeCostScale: 1.65,
      baseScore: 320, scorePerLv: 110, baseCoins: 2, coinsPerLv: 0.6,
      baseRadius: 0.60, magnetRange: 1.28, magnetPull: 5.5, feverGain: 10,
      splitCount: 2, color: 0xf472b6, effect: "split", shortTag: "⚡×2",
      perks: {
        5: "Lv.5 詞條：每次分裂改為噴出 3 顆子球！",
        10: "Lv.10 覺醒：子球繼承母球 100% 倍率且獲得 0.55s 穿釘無阻",
      },
    },
    hole_mid_portal: {
      id: "hole_mid_portal", kind: "hole", category: "relay_hole", collider: "hole",
      tags: ["hole_mid", "hole_core"], emoji: "🌀", name: "雙子傳送洞",
      desc: "進洞得分並 ×1.35 倍率，隨後從配對的另一個傳送洞高速射出（單顆則高彈再戰）",
      buyCost: 115, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.66,
      baseScore: 360, scorePerLv: 120, baseCoins: 3, coinsPerLv: 0.7,
      baseRadius: 0.58, magnetRange: 1.30, magnetPull: 5.6, feverGain: 10,
      portalMult: 1.35, color: 0x8b5cf6, effect: "portal", shortTag: "🌀",
      perks: {
        5: "Lv.5 詞條：傳送出來時彈珠倍率強化至 ×1.75",
        10: "Lv.10 覺醒：傳送瞬間額外從出口多噴 1 顆雪崩珠",
      },
    },
    hole_mid_cannon: {
      id: "hole_mid_cannon", kind: "hole", category: "relay_hole", collider: "hole",
      tags: ["hole_mid", "hole_core"], emoji: "🎯", name: "迷你大砲洞",
      desc: "吞球得分後 3D 砲管自動鎖定場上「最高分洞」，將 ×1.6 倍率球精準砲射過去！",
      buyCost: 135, maxLv: 10, upgradeBaseCost: 55, upgradeCostScale: 1.68,
      baseScore: 420, scorePerLv: 135, baseCoins: 3, coinsPerLv: 0.8,
      baseRadius: 0.60, magnetRange: 1.32, magnetPull: 5.8, feverGain: 12,
      cannonMult: 1.6, aimDuration: 0.32,
      color: 0xef4444, effect: "cannon", shortTag: "🎯",
      perks: {
        5: "Lv.5 詞條：砲射彈珠倍率強化至 ×2.1",
        10: "Lv.10 覺醒：砲射球獲得 0.65s 穿釘無阻，直貫目標超級洞！",
      },
    },
  });

  /** C 類：軌跡與乘區機關（不吃球；含 segment / sensor / rotor 三種碰撞原語） */
  const GADGET_CATALOG = Object.freeze({
    gadget_crystal_ramp: {
      id: "gadget_crystal_ramp", kind: "gadget", category: "routing_gadget", collider: "segment",
      tags: ["gadget_top", "gadget_mid", "gadget_any"], rotatable: true,
      emoji: "⚡", name: "可調角度水晶斜板",
      desc: "實體線段反彈斜板！編輯模式可旋轉 -30°／0°／+30° 精準控球導流並 ×1.25 倍率",
      buyCost: 65, maxLv: 10, upgradeBaseCost: 30, upgradeCostScale: 1.55,
      triggerRadius: 0.82, segLen: 1.65, segHalfThick: 0.14, cooldown: 0.14,
      kickForce: 9.8, kickPerLv: 0.8, baseMult: 1.25, multPerLv: 0.08,
      effect: "segment_ramp", color: 0x38bdf8,
      perks: {
        5: "Lv.5 詞條：反彈倍率提升 +0.25× 並附帶微幅加速",
        10: "Lv.10 覺醒：撞擊有 30% 機率把彈珠鍍成金色強化屬性！",
      },
    },
    gadget_rainbow_arch: {
      id: "gadget_rainbow_arch", kind: "gadget", category: "routing_gadget", collider: "sensor",
      tags: ["gadget_top", "gadget_any"], rotatable: false,
      emoji: "🌈", name: "彩虹倍率拱門",
      desc: "純感應無阻力穿過！不干擾彈道，直接將經過的彈珠落洞倍率 ×2",
      buyCost: 75, maxLv: 10, upgradeBaseCost: 40, upgradeCostScale: 1.65,
      triggerRadius: 0.88, cooldown: 0.45, baseMult: 2.0, multPerLv: 0.35,
      effect: "multiply", color: 0xf472b6,
      perks: {
        5: "Lv.5 詞條：穿過後 1.5 秒內該球受洞口磁吸力 ×1.6",
        10: "Lv.10 覺醒：拱門基礎倍率額外 +0.8×",
      },
    },
    gadget_soda_vortex: {
      id: "gadget_soda_vortex", kind: "gadget", category: "routing_gadget", collider: "sensor",
      tags: ["gadget_mid", "gadget_any"], rotatable: false,
      emoji: "🌀", name: "蘇打漩渦力場",
      desc: "連續切線＋向心穩球力場，穩住高速彈珠並柔和導入中下層高分洞",
      buyCost: 65, maxLv: 10, upgradeBaseCost: 35, upgradeCostScale: 1.6,
      triggerRadius: 1.15, cooldown: 0.25, pullStrength: 7.5, pullPerLv: 1.3,
      effect: "vortex_center", color: 0x06b6d4,
      perks: {
        5: "Lv.5 詞條：經過穩球力場額外賦予 +0.35× 彈珠倍率",
        10: "Lv.10 覺醒：力場半徑擴大 +22%",
      },
    },
    gadget_coin_wheel: {
      id: "gadget_coin_wheel", kind: "gadget", category: "routing_gadget", collider: "rotor",
      tags: ["gadget_top", "gadget_mid", "gadget_any"], rotatable: false,
      emoji: "🪙", name: "黃金水車轉輪",
      desc: "持續旋轉的 3D 實體葉片！撞擊時注入切線撥球力並噴出金幣與 +0.25× 倍率",
      buyCost: 80, maxLv: 10, upgradeBaseCost: 40, upgradeCostScale: 1.62,
      triggerRadius: 0.82, rotorOmega: 3.4, cooldown: 0.28,
      baseCoins: 2, coinsPerLv: 0.6,
      effect: "coin_spin", color: 0xfbbf24,
      perks: {
        5: "Lv.5 詞條：每次撥球金幣 +1 且水車轉速加快 35%",
        10: "Lv.10 覺醒：每撥球 4 次自動從水車額外噴出 1 顆金色強化珠！",
      },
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
   * 視覺工廠註冊表（三層標準拆件 + 外觀熱切換：procedural | sprite25d | glb）
   */
  const VISUAL_REGISTRY = {
    hole_mid_score:         { mode: "procedural", scale: 1.0 },
    hole_mid_split:         { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_shell_splitter.png", glbPath: null, scale: 0.95, crestOffsetZ: -0.50 },
    hole_mid_shell_jackpot: { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_shell_splitter.png", glbPath: null, scale: 1.05, crestOffsetZ: -0.52 },
    hole_mid_portal:        { mode: "procedural", scale: 1.0 },
    hole_mid_cannon:        { mode: "procedural", scale: 1.0 },
    hole_mid_ammo:          { mode: "procedural", scale: 1.0 },
    hole_bottom_basic:      { mode: "procedural", scale: 1.0 },
    hole_bottom_capacitor:  { mode: "procedural", scale: 1.0 },
    hole_bottom_fever:      { mode: "procedural", scale: 1.0 },
    hole_bottom_gold:       { mode: "procedural", scale: 1.06 },
    hole_bottom_bomb_feed:  { mode: "procedural", scale: 1.0 },
    gadget_rainbow_arch:    { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_rainbow_arch.png", glbPath: null, scale: 1.25 },
    gadget_soda_vortex:     { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_vortex.png", glbPath: null, scale: 1.20 },
    gadget_coin_wheel:      { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_coin_wheel.png", glbPath: null, scale: 1.15 },
    gadget_crystal_ramp:    { mode: "procedural", spritePath: "assets/sliced/pinball/gadget_lightning_pin.png", glbPath: null, scale: 1.0 },
  };

  const THEME_SKINS = Object.freeze({
    light: {
      id: "light", name: "蘇打海灘白晝",
      frameHex: 0xe6c896, trimHex: 0xc28334, outlineHex: 0x5c3d28,
      pegHex: 0xfde08a, jellyHex: 0xf472b6, pipeHex: 0x38bdf8,
      ambientIntensity: 0.56, dirIntensity: 0.64, emissiveBoost: 0.26,
    },
    dark: {
      id: "dark", name: "星夜藍晶極光",
      frameHex: 0x1b2644, trimHex: 0xc2a878, outlineHex: 0x0b1024,
      pegHex: 0x93c5fd, jellyHex: 0xec4899, pipeHex: 0x22d3ee,
      ambientIntensity: 0.58, dirIntensity: 0.72, emissiveBoost: 0.80,
    },
  });

  Pinball.MODULE_CATEGORIES = MODULE_CATEGORIES;
  Pinball.BALL_TYPES = BALL_TYPES;
  Pinball.BALL_ALIAS = BALL_ALIAS;
  Pinball.HOLE_CATALOG = HOLE_CATALOG;
  Pinball.GADGET_CATALOG = GADGET_CATALOG;
  Pinball.ITEM_CATALOG = ITEM_CATALOG;
  Pinball.GLOBAL_UPGRADES = GLOBAL_UPGRADES;
  Pinball.VISUAL_REGISTRY = VISUAL_REGISTRY;
  Pinball.THEME_SKINS = THEME_SKINS;

  /** 3 組構築藍圖預設名稱與說明 */
  const BLUEPRINT_META = Object.freeze({
    A: { id: "A", name: "藍圖 A", tag: "均衡協同", emoji: "🅰️", desc: "預設全方位盤面：兼具分裂、大砲、電容與多組協同連線" },
    B: { id: "B", name: "藍圖 B", tag: "球海賓果", emoji: "🅱️", desc: "專為高速點亮中段 5 洞賓果與球海分裂打造的刷分流派" },
    C: { id: "C", name: "藍圖 C", tag: "重砲極限", emoji: "🇨", desc: "集中導流向黃金洞與電容洞，適合 Boss 戰與單球核爆流" },
  });

  /** 機台外觀皮膚（4 款：支援金幣購買或星數達成免費解鎖） */
  const CABINET_SKINS = Object.freeze({
    default: {
      id: "default", name: "🌊 蘇打海灘（預設）", emoji: "🌊",
      desc: "隨白晝／星夜主題自動切換經典海灘與藍晶配色",
      unlockCost: 0, unlockStars: 0,
      previewGrad: "linear-gradient(135deg, #38bdf8, #fde68a)",
      override: null,
    },
    coral_candy: {
      id: "coral_candy", name: "🍬 珊瑚糖果派對", emoji: "🍬",
      desc: "蜜桃粉機台外框＋珍珠白金飾條＋馬卡龍珊瑚造景",
      unlockCost: 160, unlockStars: 6,
      previewGrad: "linear-gradient(135deg, #fb7185, #fbcfe8)",
      override: {
        frameHex: 0xfda4af, trimHex: 0xfff1f2, outlineHex: 0x881337,
        pipeHex: 0xf472b6, gemHex: 0xfde047,
        castleHex: 0xfce7f3, roofHex: 0xec4899, palmHex: 0x34d399, coralHex: 0xc084fc,
      },
    },
    aurora_crystal: {
      id: "aurora_crystal", name: "🌌 極光藍晶殿堂", emoji: "🌌",
      desc: "深邃極光靛藍機框＋電青霓虹鑲邊＋冰晶透明導管",
      unlockCost: 220, unlockStars: 12,
      previewGrad: "linear-gradient(135deg, #312e81, #22d3ee)",
      override: {
        frameHex: 0x1e1b4b, trimHex: 0x22d3ee, outlineHex: 0x090d24,
        pipeHex: 0xa855f7, gemHex: 0x38bdf8,
        castleHex: 0x312e81, roofHex: 0x22d3ee, palmHex: 0x818cf8, coralHex: 0xe879f9,
      },
    },
    deep_gold: {
      id: "deep_gold", name: "👑 深海黃金皇冠", emoji: "👑",
      desc: "曜石黑金奢華外框＋純金鑲邊＋黃金沙堡與紅寶石頂尖",
      unlockCost: 300, unlockStars: 18,
      previewGrad: "linear-gradient(135deg, #1e293b, #f59e0b)",
      override: {
        frameHex: 0x1e293b, trimHex: 0xfbbf24, outlineHex: 0x020617,
        pipeHex: 0xf59e0b, gemHex: 0xf43f5e,
        castleHex: 0xfbbf24, roofHex: 0xdc2626, palmHex: 0xfde047, coralHex: 0xfb923c,
      },
    },
  });

  /** 落洞光柱與拖尾特效風格（4 款） */
  const VFX_STYLES = Object.freeze({
    classic: {
      id: "classic", name: "✨ 經典蘇打光柱", emoji: "✨",
      desc: "依各洞口原色呈現清脆光柱、衝擊波與星塵粒子",
      unlockCost: 0, unlockStars: 0,
      previewGrad: "linear-gradient(135deg, #38bdf8, #fde047)",
      beamScale: 1.0, sparkBonus: 0,
    },
    prism_rainbow: {
      id: "prism_rainbow", name: "🌈 彩虹稜鏡光柱", emoji: "🌈",
      desc: "每次落洞迸發七彩輪轉光柱與彩色稜鏡粒子噴泉",
      unlockCost: 150, unlockStars: 9,
      previewGrad: "linear-gradient(135deg, #f472b6, #38bdf8, #fde047)",
      beamScale: 1.15, sparkBonus: 4,
    },
    solar_flare: {
      id: "solar_flare", name: "🔥 熾金烈日爆發", emoji: "🔥",
      desc: "耀眼熾金橘紅衝擊波與倍增火花，大獎臨場感拉滿",
      unlockCost: 200, unlockStars: 15,
      previewGrad: "linear-gradient(135deg, #f97316, #fde047)",
      beamScale: 1.25, sparkBonus: 6,
    },
    cyber_neon: {
      id: "cyber_neon", name: "⚡ 電音霓虹脈衝", emoji: "⚡",
      desc: "霓虹紫青雙層電弧光柱與高亮度脈衝拖尾",
      unlockCost: 250, unlockStars: 21,
      previewGrad: "linear-gradient(135deg, #a855f7, #06b6d4)",
      beamScale: 1.2, sparkBonus: 5,
    },
  });

  Pinball.BLUEPRINT_META = BLUEPRINT_META;
  Pinball.CABINET_SKINS = CABINET_SKINS;
  Pinball.VFX_STYLES = VFX_STYLES;

})(window);
